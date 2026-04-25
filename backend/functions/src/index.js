const functions = require('firebase-functions')
const admin = require('firebase-admin')

admin.initializeApp()

const { onUserCreated } = require('./auth')
exports.onUserCreated = onUserCreated

const { createEvent, updateEvent, deleteEvent, getOrganizerEvents } = require('./events')
exports.createEvent = createEvent
exports.updateEvent = updateEvent
exports.deleteEvent = deleteEvent
exports.getOrganizerEvents = getOrganizerEvents

const { runAIMatching, approveMatch, rejectMatch, bulkApproveMatches } = require('./matching')
exports.runAIMatching = runAIMatching
exports.approveMatch = approveMatch
exports.rejectMatch = rejectMatch
exports.bulkApproveMatches = bulkApproveMatches

const { sendNotification, sendBulkNotifications, scheduleEventReminders } = require('./notifications')
exports.sendNotification = sendNotification
exports.sendBulkNotifications = sendBulkNotifications
exports.scheduleEventReminders = scheduleEventReminders

const { checkInVolunteer, checkOutVolunteer, markNoShow, getEventAttendance } = require('./attendance')
exports.checkInVolunteer = checkInVolunteer
exports.checkOutVolunteer = checkOutVolunteer
exports.markNoShow = markNoShow
exports.getEventAttendance = getEventAttendance

const { getEventStats, generateAIReport, getFairnessReport, exportToBigQuery } = require('./analytics')
exports.getEventStats = getEventStats
exports.generateAIReport = generateAIReport
exports.getFairnessReport = getFairnessReport
exports.exportToBigQuery = exportToBigQuery

const { triggerCrisisMode, reallocateVolunteers } = require('./crisis')
exports.triggerCrisisMode = triggerCrisisMode
exports.reallocateVolunteers = reallocateVolunteers

// Scheduled: detect no-show risk 30 min before events
exports.detectNoShowRisk = functions.pubsub
  .schedule('every 5 minutes')
  .onRun(async () => {
    const db = admin.firestore()
    const in30 = new Date(Date.now() + 30 * 60 * 1000)
    const snap = await db.collection('events')
      .where('status', '==', 'active')
      .get()

    for (const ev of snap.docs) {
      const assignments = await db.collection('assignments')
        .where('eventId', '==', ev.id)
        .where('status', '==', 'confirmed')
        .get()
      const lowReliability = []
      for (const a of assignments.docs) {
        const vol = await db.collection('volunteers').doc(a.data().volunteerId).get()
        if (vol.exists && (vol.data().reliabilityScore || 100) < 70) {
          lowReliability.push(a.data().volunteerId)
        }
      }
      if (lowReliability.length > 0) {
        await db.collection('events').doc(ev.id).update({
          noShowRiskIds: lowReliability,
          hasRiskFlag: true,
        })
        console.log(`Risk flagged for event ${ev.id}: ${lowReliability.length} volunteers`)
      }
    }
    return null
  })
