import {
  collection, doc, addDoc, updateDoc, getDocs,
  query, where, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase/config'

export const attendanceService = {
  // Check in volunteer
  checkIn: async (assignmentId, volunteerId, eventId, taskId, coordinatorId, method = 'qr') => {
    // Create attendance record
    const ref = collection(db, 'attendance')
    const docRef = await addDoc(ref, {
      assignmentId, volunteerId, eventId, taskId, coordinatorId,
      checkInTime: serverTimestamp(),
      checkOutTime: null,
      hoursLogged: null,
      method,
    })
    // Update assignment status
    await updateDoc(doc(db, 'assignments', assignmentId), {
      status: 'checked_in',
      checkInTime: serverTimestamp(),
    })
    // Update volunteer total hours tracker
    await updateDoc(doc(db, 'volunteers', volunteerId), {
      lastCheckIn: serverTimestamp(),
    })
    return docRef.id
  },

  // Check out volunteer
  checkOut: async (attendanceId, assignmentId, volunteerId, checkInTime) => {
    const now = new Date()
    const checkIn = checkInTime?.toDate ? checkInTime.toDate() : new Date(checkInTime)
    const hoursLogged = Math.round(((now - checkIn) / 3600000) * 10) / 10

    await updateDoc(doc(db, 'attendance', attendanceId), {
      checkOutTime: serverTimestamp(),
      hoursLogged,
    })
    await updateDoc(doc(db, 'assignments', assignmentId), {
      status: 'completed',
      completedAt: serverTimestamp(),
    })
    // Add hours to volunteer profile
    const volRef = doc(db, 'volunteers', volunteerId)
    // Use increment from firestore
    const { increment } = await import('firebase/firestore')
    await updateDoc(volRef, { totalHours: increment(hoursLogged), completedEvents: increment(1) })
    return hoursLogged
  },

  // Mark as no-show
  markNoShow: async (assignmentId, volunteerId) => {
    await updateDoc(doc(db, 'assignments', assignmentId), {
      status: 'no_show',
      updatedAt: serverTimestamp(),
    })
    // Increment no-show count on volunteer
    const { increment } = await import('firebase/firestore')
    await updateDoc(doc(db, 'volunteers', volunteerId), {
      noShowCount: increment(1),
    })
  },

  // Get event attendance
  getEventAttendance: async (eventId) => {
    const q = query(collection(db, 'attendance'), where('eventId', '==', eventId))
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  },

  // Get volunteer attendance history
  getVolunteerAttendance: async (volunteerId) => {
    const q = query(collection(db, 'attendance'), where('volunteerId', '==', volunteerId))
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  }
}
