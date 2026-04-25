const functions = require('firebase-functions')
const admin = require('firebase-admin')

// Check in volunteer (via QR or manual)
exports.checkInVolunteer = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { assignmentId, volunteerId, eventId, taskId, method } = data
  const db = admin.firestore()

  // Check assignment exists and is confirmed
  const aSnap = await db.collection('assignments').doc(assignmentId).get()
  if (!aSnap.exists) throw new functions.https.HttpsError('not-found', 'Assignment not found')
  if (aSnap.data().status === 'checked_in') throw new functions.https.HttpsError('already-exists', 'Already checked in')

  // Create attendance record
  const attRef = await db.collection('attendance').add({
    assignmentId, volunteerId, eventId, taskId,
    coordinatorId: context.auth.uid,
    checkInTime: admin.firestore.FieldValue.serverTimestamp(),
    checkOutTime: null,
    hoursLogged: null,
    method: method || 'qr',
  })

  // Update assignment status
  await db.collection('assignments').doc(assignmentId).update({
    status: 'checked_in',
    checkInTime: admin.firestore.FieldValue.serverTimestamp(),
  })

  return { success: true, attendanceId: attRef.id }
})

// Check out volunteer
exports.checkOutVolunteer = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { attendanceId, assignmentId, volunteerId } = data
  const db = admin.firestore()

  const attSnap = await db.collection('attendance').doc(attendanceId).get()
  if (!attSnap.exists) throw new functions.https.HttpsError('not-found', 'Attendance record not found')

  const checkIn = attSnap.data().checkInTime?.toDate()
  const now = new Date()
  const hoursLogged = checkIn ? Math.round(((now - checkIn) / 3600000) * 10) / 10 : 0

  await db.collection('attendance').doc(attendanceId).update({
    checkOutTime: admin.firestore.FieldValue.serverTimestamp(),
    hoursLogged,
  })

  await db.collection('assignments').doc(assignmentId).update({
    status: 'completed',
    completedAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  // Add hours to volunteer profile
  await db.collection('volunteers').doc(volunteerId).update({
    totalHours: admin.firestore.FieldValue.increment(hoursLogged),
    completedEvents: admin.firestore.FieldValue.increment(1),
  })

  // Achievement check: send badge notification if milestone hit
  const volSnap = await db.collection('volunteers').doc(volunteerId).get()
  const newTotal = (volSnap.data().totalHours || 0) + hoursLogged
  if (newTotal >= 50 && newTotal - hoursLogged < 50) {
    await db.collection('notifications').add({
      recipientId: volunteerId,
      type: 'achievement',
      title: '🏆 50 Hours Badge Unlocked!',
      body: `Congratulations! You've volunteered for 50+ hours. You've earned the "50h Club" badge!`,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    })
  }

  return { success: true, hoursLogged }
})

// Mark as no-show
exports.markNoShow = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { assignmentId, volunteerId } = data
  const db = admin.firestore()

  await db.collection('assignments').doc(assignmentId).update({
    status: 'no_show',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  // Increment no-show counter and recalculate reliability score
  const volSnap = await db.collection('volunteers').doc(volunteerId).get()
  if (volSnap.exists) {
    const vol = volSnap.data()
    const totalEvents = (vol.completedEvents || 0) + (vol.noShowCount || 0) + 1
    const newNoShows = (vol.noShowCount || 0) + 1
    const reliabilityScore = Math.max(0, Math.round(((totalEvents - newNoShows) / totalEvents) * 100))
    await db.collection('volunteers').doc(volunteerId).update({
      noShowCount: admin.firestore.FieldValue.increment(1),
      reliabilityScore,
    })
  }

  return { success: true }
})

// Get event attendance summary
exports.getEventAttendance = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be logged in')
  const { eventId } = data
  const snap = await admin.firestore().collection('attendance').where('eventId', '==', eventId).get()
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
})
