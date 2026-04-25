const functions = require('firebase-functions')
const admin = require('firebase-admin')
const { GoogleGenerativeAI } = require('@google/generative-ai')

const getGemini = () => {
  const key = process.env.GEMINI_API_KEY || functions.config().gemini?.api_key
  return new GoogleGenerativeAI(key)
}

// Trigger crisis mode - detect no-shows and suggest substitutes
exports.triggerCrisisMode = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { eventId, taskId } = data
  const db = admin.firestore()

  // Get the task that needs coverage
  const taskSnap = await db.collection('events').doc(eventId).collection('tasks').doc(taskId).get()
  if (!taskSnap.exists) throw new functions.https.HttpsError('not-found', 'Task not found')
  const task = { id: taskSnap.id, ...taskSnap.data() }

  // Get no-shows for this task
  const noShowSnap = await db.collection('assignments')
    .where('eventId', '==', eventId)
    .where('taskId', '==', taskId)
    .where('status', '==', 'no_show')
    .get()
  const noShows = noShowSnap.docs.map(d => ({ id: d.id, ...d.data() }))

  if (noShows.length === 0) return { success: true, substitutes: [], message: 'No no-shows detected' }

  // Get confirmed volunteers at the same event (for other tasks)
  const confirmedSnap = await db.collection('assignments')
    .where('eventId', '==', eventId)
    .where('status', 'in', ['confirmed', 'checked_in'])
    .get()

  const availableVolunteerIds = [...new Set(
    confirmedSnap.docs
      .filter(d => d.data().taskId !== taskId)
      .map(d => d.data().volunteerId)
  )]

  // Fetch volunteer profiles
  const availableVolunteers = []
  for (const vid of availableVolunteerIds) {
    const vSnap = await db.collection('volunteers').doc(vid).get()
    if (vSnap.exists) {
      const currentAssignment = confirmedSnap.docs.find(d => d.data().volunteerId === vid)
      availableVolunteers.push({
        id: vid,
        name: vSnap.data().displayName,
        skills: vSnap.data().skills || [],
        languages: vSnap.data().languages || [],
        reliabilityScore: vSnap.data().reliabilityScore || 80,
        currentTask: currentAssignment?.data()?.taskId || 'unknown',
      })
    }
  }

  // Call Gemini for crisis reallocation
  const prompt = `CRISIS MODE: Suggest emergency volunteer substitutes. Return ONLY valid JSON.

Task needing coverage: ${JSON.stringify({
  title: task.title,
  requiredSkills: task.requiredSkills || [],
  requiredLanguage: task.requiredLanguage || 'any',
})}

No-shows: ${noShows.length}

Available substitutes (already at event): ${JSON.stringify(availableVolunteers)}

Return top 5 substitutes ranked by suitability:
[{
  "volunteerId": "string",
  "score": number (0-100),
  "reason": "1-2 sentences why they are a good substitute",
  "currentTask": "their current task name"
}]
ONLY return JSON array.`

  let substitutes = []
  try {
    const model = getGemini().getGenerativeModel({ model: 'gemini-1.5-flash' })
    const result = await model.generateContent(prompt)
    const text = result.response.text().replace(/```json|```/g, '').trim()
    substitutes = JSON.parse(text)
  } catch (err) {
    // Fallback: sort by reliability score
    substitutes = availableVolunteers
      .sort((a, b) => b.reliabilityScore - a.reliabilityScore)
      .slice(0, 5)
      .map((v, i) => ({
        volunteerId: v.id,
        score: v.reliabilityScore,
        reason: `${v.name} has ${v.reliabilityScore}% reliability and is already at the event.`,
        currentTask: v.currentTask,
      }))
  }

  // Log crisis event
  await db.collection('ai_match_logs').add({
    eventId, taskId,
    type: 'crisis_mode',
    noShowCount: noShows.length,
    substitutesGenerated: substitutes.length,
    organizerId: context.auth.uid,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  return { success: true, substitutes, noShowCount: noShows.length }
})

// Reallocate volunteer to crisis task
exports.reallocateVolunteers = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { eventId, targetTaskId, volunteerIds } = data
  const db = admin.firestore()
  const batch = db.batch()
  const results = []

  for (const vid of volunteerIds) {
    try {
      // Create new assignment for crisis task
      const newRef = db.collection('assignments').doc()
      batch.set(newRef, {
        eventId,
        taskId: targetTaskId,
        volunteerId: vid,
        organizerId: context.auth.uid,
        status: 'confirmed',
        matchScore: 0,
        matchExplanation: 'Emergency reallocation via Crisis Mode',
        noShowRisk: 'low',
        isCrisisAssignment: true,
        assignedAt: admin.firestore.FieldValue.serverTimestamp(),
        confirmedAt: admin.firestore.FieldValue.serverTimestamp(),
      })

      // Notify volunteer
      const notifRef = db.collection('notifications').doc()
      batch.set(notifRef, {
        recipientId: vid,
        type: 'crisis',
        title: '🚨 Emergency Task Reassignment',
        body: 'You have been urgently reassigned to a different task due to an emergency. Please check the event dashboard.',
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      })

      results.push({ volunteerId: vid, success: true })
    } catch (e) {
      results.push({ volunteerId: vid, success: false, error: e.message })
    }
  }

  await batch.commit()

  // Send FCM to all reallocated volunteers
  for (const vid of volunteerIds) {
    const userDoc = await db.collection('users').doc(vid).get()
    if (userDoc.exists && userDoc.data().fcmToken) {
      try {
        await admin.messaging().send({
          token: userDoc.data().fcmToken,
          notification: { title: '🚨 Urgent: Task Reassignment', body: 'You have been urgently reassigned. Please check the app.' },
          android: { priority: 'high' },
        })
      } catch (e) { console.warn('FCM crisis error:', e.message) }
    }
  }

  return { success: true, results, reassigned: volunteerIds.length }
})
