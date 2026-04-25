const functions = require('firebase-functions')
const admin = require('firebase-admin')
const { GoogleGenerativeAI } = require('@google/generative-ai')

const getGemini = () => {
  const key = process.env.GEMINI_API_KEY || functions.config().gemini?.api_key
  return new GoogleGenerativeAI(key)
}

exports.runAIMatching = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated','Must be logged in')
  const { eventId, taskId } = data
  const db = admin.firestore()
  const startTime = Date.now()

  const taskSnap = await db.collection('events').doc(eventId).collection('tasks').doc(taskId).get()
  if (!taskSnap.exists) throw new functions.https.HttpsError('not-found','Task not found')
  const task = { id: taskSnap.id, ...taskSnap.data() }

  const volSnap = await db.collection('volunteers').get()
  const volunteers = volSnap.docs.map(d => ({
    id: d.id, name: d.data().displayName,
    skills: d.data().skills||[], languages: d.data().languages||[],
    city: d.data().city||'', reliabilityScore: d.data().reliabilityScore||100,
    totalHours: d.data().totalHours||0, noShowCount: d.data().noShowCount||0,
  }))

  const prompt = `You are an expert volunteer coordinator AI. Match volunteers to this task. Return ONLY valid JSON array.
TASK: ${JSON.stringify({title:task.title,requiredSkills:task.requiredSkills||[],requiredLanguage:task.requiredLanguage||'any',startTime:task.startTime,endTime:task.endTime})}
VOLUNTEERS: ${JSON.stringify(volunteers.slice(0,20))}
Return top 10 matches: [{"volunteerId":"string","matchScore":0-100,"explanation":"2-3 sentences","noShowRisk":"low|medium|high","recommendedRank":1}]
ONLY the JSON array.`

  let matches = []
  try {
    const model = getGemini().getGenerativeModel({ model: 'gemini-1.5-flash' })
    const result = await model.generateContent(prompt)
    const text = result.response.text().replace(/```json|```/g,'').trim()
    matches = JSON.parse(text)
  } catch (err) {
    console.error('Gemini error:', err.message)
    matches = volunteers.slice(0,5).map((v,i) => ({
      volunteerId:v.id, matchScore:Math.max(50,v.reliabilityScore-i*5),
      explanation:`${v.name} has ${v.reliabilityScore}% reliability and ${v.totalHours} hours.`,
      noShowRisk:v.reliabilityScore>80?'low':v.reliabilityScore>60?'medium':'high',
      recommendedRank:i+1,
    }))
  }

  await db.collection('ai_match_logs').add({
    eventId, taskId, matchesGenerated:matches.length,
    latencyMs: Date.now()-startTime,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })
  return { success:true, matches, latencyMs: Date.now()-startTime }
})

exports.approveMatch = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated','Must be logged in')
  const { eventId, taskId, volunteerId, matchScore, explanation, noShowRisk } = data
  const db = admin.firestore()

  const assignRef = await db.collection('assignments').add({
    eventId, taskId, volunteerId,
    organizerId: context.auth.uid,
    status: 'pending',
    matchScore: matchScore||0,
    matchExplanation: explanation||'',
    noShowRisk: noShowRisk||'low',
    assignedAt: admin.firestore.FieldValue.serverTimestamp(),
    confirmedAt: null, completedAt: null,
  })

  await db.collection('events').doc(eventId).collection('tasks').doc(taskId).update({
    currentAssigned: admin.firestore.FieldValue.increment(1),
  })

  const volUser = await db.collection('users').doc(volunteerId).get()
  if (volUser.exists && volUser.data().fcmToken) {
    try {
      await admin.messaging().send({
        token: volUser.data().fcmToken,
        notification: { title:'New Assignment!', body:`You have a new volunteer assignment. Score: ${matchScore}%` },
        data: { type:'assignment', assignmentId:assignRef.id, eventId, taskId },
      })
    } catch(e) { console.warn('FCM error:', e.message) }
  }

  await db.collection('notifications').add({
    recipientId: volunteerId, type:'assignment',
    title:'New Assignment Ready',
    body:`You've been matched to a task. Score: ${matchScore}%. Please accept or decline.`,
    data:{ assignmentId:assignRef.id, eventId, taskId },
    read:false, createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })
  return { success:true, assignmentId:assignRef.id }
})

exports.rejectMatch = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated','Must be logged in')
  await admin.firestore().collection('assignments').doc(data.assignmentId).update({
    status:'rejected', rejectionReason:data.reason||'',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  })
  return { success:true }
})

exports.bulkApproveMatches = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated','Must be logged in')
  const results = []
  for (const m of (data.matches||[])) {
    try {
      const ref = await admin.firestore().collection('assignments').add({
        ...m, organizerId:context.auth.uid, status:'pending',
        assignedAt: admin.firestore.FieldValue.serverTimestamp(),
      })
      results.push({ volunteerId:m.volunteerId, assignmentId:ref.id, success:true })
    } catch(e) { results.push({ volunteerId:m.volunteerId, success:false, error:e.message }) }
  }
  return { success:true, results }
})
