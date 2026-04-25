import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { httpsCallable } from 'firebase/functions'

export const notificationService = {
  // Create in-app notification in Firestore
  createNotification: async (recipientId, type, title, body, data = {}) => {
    const ref = collection(db, 'notifications')
    await addDoc(ref, {
      recipientId, type, title, body, data,
      read: false,
      createdAt: serverTimestamp(),
    })
  },

  // Send assignment notification
  notifyAssignment: async (volunteerId, eventName, taskName, matchScore) => {
    await notificationService.createNotification(
      volunteerId,
      'assignment',
      `New Assignment: ${taskName}`,
      `You've been matched to ${taskName} at ${eventName}. Match score: ${matchScore}%. Please respond.`,
      { type: 'assignment', matchScore }
    )
  },

  // Send event reminder
  notifyEventReminder: async (volunteerId, eventName, date, location) => {
    await notificationService.createNotification(
      volunteerId,
      'reminder',
      `Reminder: ${eventName} Tomorrow`,
      `Your event at ${location} starts tomorrow. Check-in details have been sent.`,
      { type: 'reminder' }
    )
  },

  // Send crisis alert
  notifyCrisisAlert: async (volunteerId, taskName, eventName) => {
    await notificationService.createNotification(
      volunteerId,
      'crisis',
      `🚨 URGENT: Backup Needed for ${taskName}`,
      `${eventName} urgently needs backup volunteers for ${taskName}. Your skills match. Please respond ASAP.`,
      { type: 'crisis' }
    )
  },

  // Send bulk notifications
  notifyBulk: async (volunteerIds, type, title, body, data = {}) => {
    const promises = volunteerIds.map(id =>
      notificationService.createNotification(id, type, title, body, data)
    )
    await Promise.all(promises)
  }
}
