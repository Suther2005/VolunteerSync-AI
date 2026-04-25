const functions = require('firebase-functions')
const admin = require('firebase-admin')

exports.createEvent = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { title, date, location, startTime, endTime, capacity, description, skills, tasks } = data
  if (!title || !date || !location) throw new functions.https.HttpsError('invalid-argument', 'Missing required fields')

  const evRef = await admin.firestore().collection('events').add({
    title, date, location,
    startTime: startTime || '09:00',
    endTime: endTime || '17:00',
    capacity: capacity || 30,
    description: description || '',
    requiredSkills: skills || [],
    organizerId: context.auth.uid,
    status: 'recruiting',
    filledCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  if (tasks && Array.isArray(tasks)) {
    for (const task of tasks) {
      await admin.firestore().collection('events').doc(evRef.id).collection('tasks').add({
        ...task,
        currentAssigned: 0,
        status: 'open',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      })
    }
  }
  return { success: true, eventId: evRef.id }
})

exports.updateEvent = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { eventId, updates } = data
  const ev = await admin.firestore().collection('events').doc(eventId).get()
  if (!ev.exists) throw new functions.https.HttpsError('not-found', 'Event not found')
  if (ev.data().organizerId !== context.auth.uid) throw new functions.https.HttpsError('permission-denied', 'Not your event')
  await admin.firestore().collection('events').doc(eventId).update({
    ...updates,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  })
  return { success: true }
})

exports.deleteEvent = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { eventId } = data
  const ev = await admin.firestore().collection('events').doc(eventId).get()
  if (!ev.exists) throw new functions.https.HttpsError('not-found', 'Event not found')
  if (ev.data().organizerId !== context.auth.uid) throw new functions.https.HttpsError('permission-denied', 'Not your event')
  const assignments = await admin.firestore().collection('assignments').where('eventId', '==', eventId).get()
  const batch = admin.firestore().batch()
  assignments.docs.forEach(d => batch.update(d.ref, { status: 'cancelled' }))
  await batch.commit()
  await admin.firestore().collection('events').doc(eventId).delete()
  return { success: true }
})

exports.getOrganizerEvents = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const snap = await admin.firestore().collection('events')
    .where('organizerId', '==', context.auth.uid)
    .orderBy('createdAt', 'desc')
    .get()
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
})
