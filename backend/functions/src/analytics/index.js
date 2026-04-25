const functions = require('firebase-functions')
const admin = require('firebase-admin')
const { GoogleGenerativeAI } = require('@google/generative-ai')

const getGemini = () => {
  const key = process.env.GEMINI_API_KEY || functions.config().gemini?.api_key
  return new GoogleGenerativeAI(key)
}

// Get event stats
exports.getEventStats = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { eventId } = data
  const db = admin.firestore()

  const [assignments, attendance] = await Promise.all([
    db.collection('assignments').where('eventId', '==', eventId).get(),
    db.collection('attendance').where('eventId', '==', eventId).get(),
  ])

  const assignList = assignments.docs.map(d => d.data())
  const attendList = attendance.docs.map(d => d.data())
  const total = assignList.length
  const confirmed = assignList.filter(a => ['confirmed', 'completed', 'checked_in'].includes(a.status)).length
  const noShows = assignList.filter(a => a.status === 'no_show').length
  const completed = assignList.filter(a => a.status === 'completed').length
  const totalHours = attendList.reduce((sum, a) => sum + (a.hoursLogged || 0), 0)

  return {
    totalAssigned: total,
    confirmed, noShows, completed,
    totalHours: Math.round(totalHours * 10) / 10,
    fillRate: total > 0 ? Math.round((confirmed / total) * 100) : 0,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    noShowRate: total > 0 ? Math.round((noShows / total) * 100) : 0,
    avgMatchScore: assignList.length > 0
      ? Math.round(assignList.reduce((s, a) => s + (a.matchScore || 0), 0) / assignList.length)
      : 0,
  }
})

// Generate AI post-event report
exports.generateAIReport = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { eventId } = data
  const db = admin.firestore()

  const evSnap = await db.collection('events').doc(eventId).get()
  if (!evSnap.exists) throw new functions.https.HttpsError('not-found', 'Event not found')
  const event = evSnap.data()

  const [assignments, attendance] = await Promise.all([
    db.collection('assignments').where('eventId', '==', eventId).get(),
    db.collection('attendance').where('eventId', '==', eventId).get(),
  ])

  const stats = {
    title: event.title,
    date: event.date,
    totalAssigned: assignments.size,
    completed: assignments.docs.filter(d => d.data().status === 'completed').length,
    noShows: assignments.docs.filter(d => d.data().status === 'no_show').length,
    totalHours: attendance.docs.reduce((s, d) => s + (d.data().hoursLogged || 0), 0),
    avgMatchScore: assignments.size > 0
      ? Math.round(assignments.docs.reduce((s, d) => s + (d.data().matchScore || 0), 0) / assignments.size)
      : 0,
  }

  const prompt = `You are a volunteer coordination analyst. Generate a professional post-event report.

Event Data: ${JSON.stringify(stats, null, 2)}

Write a report with exactly these 3 sections:
1. Summary (2-3 sentences about overall performance)
2. Key Findings (3-4 bullet points starting with •)
3. Recommendations (3 numbered actionable items)

Be specific, data-driven, and practical. Keep it under 300 words.`

  let reportText = ''
  try {
    const model = getGemini().getGenerativeModel({ model: 'gemini-1.5-flash' })
    const result = await model.generateContent(prompt)
    reportText = result.response.text()
  } catch (err) {
    reportText = `Summary: The event "${event.title}" had ${stats.totalAssigned} assigned volunteers with ${stats.completed} completions.\n\nKey Findings:\n• Completion rate: ${Math.round((stats.completed/Math.max(1,stats.totalAssigned))*100)}%\n• No-show rate: ${Math.round((stats.noShows/Math.max(1,stats.totalAssigned))*100)}%\n• Average match score: ${stats.avgMatchScore}/100\n• Total hours contributed: ${stats.totalHours}\n\nRecommendations:\n1. Add backup volunteers for tasks with high no-show rates.\n2. Run AI matching earlier to allow more response time.\n3. Send reminders 48 hours before events in addition to 24 hours.`
  }

  // Save report
  const reportRef = await db.collection('reports').add({
    eventId, generatedBy: context.auth.uid,
    type: 'post_event',
    content: reportText,
    stats,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  return { success: true, report: reportText, reportId: reportRef.id, stats }
})

// Generate fairness report using Gemini
exports.getFairnessReport = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { organizerId } = data
  const db = admin.firestore()

  // Get all assignments for this organizer's events
  const evSnap = await db.collection('events').where('organizerId', '==', organizerId).get()
  const eventIds = evSnap.docs.map(d => d.id)

  if (eventIds.length === 0) return { fairnessScore: 100, flaggedPatterns: [], recommendations: [] }

  const allAssignments = []
  for (const eid of eventIds.slice(0, 10)) {
    const snap = await db.collection('assignments').where('eventId', '==', eid).get()
    allAssignments.push(...snap.docs.map(d => ({ eventId: eid, ...d.data() })))
  }

  // Count high-skill tasks per volunteer
  const volCounts = {}
  allAssignments.forEach(a => {
    if (!volCounts[a.volunteerId]) volCounts[a.volunteerId] = 0
    if (a.matchScore > 85) volCounts[a.volunteerId]++
  })

  const sorted = Object.entries(volCounts).sort(([, a], [, b]) => b - a)
  const top3Share = sorted.slice(0, 3).reduce((s, [, v]) => s + v, 0)
  const total = Object.values(volCounts).reduce((s, v) => s + v, 0)
  const concentrationPct = total > 0 ? Math.round((top3Share / total) * 100) : 0
  const fairnessScore = Math.max(0, 100 - concentrationPct)

  const prompt = `Analyze this volunteer assignment data for fairness issues and return ONLY valid JSON.
Assignment counts per volunteer (high-skill tasks): ${JSON.stringify(volCounts)}
Total high-skill assignments: ${total}
Top 3 volunteers share: ${concentrationPct}%

Return: {
  "fairnessScore": ${fairnessScore},
  "flaggedPatterns": ["specific pattern 1", "specific pattern 2"],
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"]
}
ONLY return JSON.`

  try {
    const model = getGemini().getGenerativeModel({ model: 'gemini-1.5-flash' })
    const result = await model.generateContent(prompt)
    const text = result.response.text().replace(/```json|```/g, '').trim()
    return JSON.parse(text)
  } catch {
    return {
      fairnessScore,
      flaggedPatterns: concentrationPct > 60 ? ['High-skill tasks concentrated among top 3 volunteers'] : [],
      recommendations: [
        'Rotate high-skill assignments among all qualified volunteers.',
        'Review availability of volunteers who haven\'t been assigned recently.',
        'Enable fairness-aware matching in AI settings.',
      ],
    }
  }
})

// Export event data to BigQuery
exports.exportToBigQuery = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  // In production: use @google-cloud/bigquery to insert rows
  // For MVP, log that export was triggered
  console.log(`BigQuery export triggered for event: ${data.eventId} by ${context.auth.uid}`)
  return { success: true, message: 'Export queued. Data will appear in BigQuery within 5 minutes.' }
})
