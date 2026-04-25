const functions = require('firebase-functions')
const admin = require('firebase-admin')

// Send single notification
exports.sendNotification = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { recipientId, type, title, body, notifData } = data
  const db = admin.firestore()

  // Store in Firestore
  const notifRef = await db.collection('notifications').add({
    recipientId, type, title, body,
    data: notifData || {},
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  // Send FCM if token exists
  const userDoc = await db.collection('users').doc(recipientId).get()
  if (userDoc.exists && userDoc.data().fcmToken) {
    try {
      await admin.messaging().send({
        token: userDoc.data().fcmToken,
        notification: { title, body },
        data: { type, notifId: notifRef.id, ...(notifData || {}) },
        android: { priority: type === 'crisis' ? 'high' : 'normal' },
        apns: { payload: { aps: { sound: type === 'crisis' ? 'default' : '' } } },
      })
    } catch (fcmErr) {
      console.warn('FCM error:', fcmErr.message)
    }
  }
  return { success: true, notifId: notifRef.id }
})

// Send bulk notifications
exports.sendBulkNotifications = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { recipientIds, type, title, body, notifData } = data
  const db = admin.firestore()
  const batch = db.batch()
  const tokens = []

  for (const uid of recipientIds) {
    const ref = db.collection('notifications').doc()
    batch.set(ref, {
      recipientId: uid, type, title, body,
      data: notifData || {}, read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    })
    const userDoc = await db.collection('users').doc(uid).get()
    if (userDoc.exists && userDoc.data().fcmToken) tokens.push(userDoc.data().fcmToken)
  }
  await batch.commit()

  // FCM multicast
  if (tokens.length > 0) {
    const chunks = []
    for (let i = 0; i < tokens.length; i += 500) chunks.push(tokens.slice(i, i + 500))
    for (const chunk of chunks) {
      try {
        await admin.messaging().sendEachForMulticast({
          tokens: chunk,
          notification: { title, body },
          data: { type, ...(notifData || {}) },
        })
      } catch (e) { console.warn('Bulk FCM error:', e.message) }
    }
  }
  return { success: true, sent: recipientIds.length }
})

// Scheduled: send event reminders 24 hours before
exports.scheduleEventReminders = functions.pubsub
  .schedule('every 60 minutes')
  .onRun(async () => {
    const db = admin.firestore()
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const dateStr = tomorrow.toISOString().split('T')[0]

    const eventsSnap = await db.collection('events')
      .where('date', '==', dateStr)
      .where('status', 'in', ['recruiting', 'active'])
      .get()

    for (const ev of eventsSnap.docs) {
      const assignments = await db.collection('assignments')
        .where('eventId', '==', ev.id)
        .where('status', '==', 'confirmed')
        .get()

      for (const a of assignments.docs) {
        const { volunteerId } = a.data()
        await db.collection('notifications').add({
          recipientId: volunteerId,
          type: 'reminder',
          title: `⏰ Tomorrow: ${ev.data().title}`,
          body: `Your volunteer event is tomorrow at ${ev.data().startTime}. Location: ${ev.data().location}. Don't forget!`,
          data: { eventId: ev.id, assignmentId: a.id },
          read: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        })
      }
    }
    return null
  })
