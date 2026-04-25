import { 
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs,
  query, where, orderBy, limit, serverTimestamp, onSnapshot
} from 'firebase/firestore'
import { db } from '../firebase/config'

export const eventService = {
  // Create event
  createEvent: async (organizerId, eventData) => {
    const ref = collection(db, 'events')
    const docRef = await addDoc(ref, {
      ...eventData,
      organizerId,
      status: 'recruiting',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return docRef.id
  },

  // Create task under event
  createTask: async (eventId, taskData) => {
    const ref = collection(db, 'events', eventId, 'tasks')
    const docRef = await addDoc(ref, {
      ...taskData,
      currentAssigned: 0,
      status: 'open',
      createdAt: serverTimestamp(),
    })
    return docRef.id
  },

  // Get event with tasks
  getEventWithTasks: async (eventId) => {
    const eventRef = doc(db, 'events', eventId)
    const eventSnap = await getDoc(eventRef)
    if (!eventSnap.exists()) return null
    const tasksSnap = await getDocs(collection(db, 'events', eventId, 'tasks'))
    const tasks = tasksSnap.docs.map(d => ({ id: d.id, ...d.data() }))
    return { id: eventSnap.id, ...eventSnap.data(), tasks }
  },

  // Get all events for organizer
  getOrganizerEvents: async (organizerId) => {
    const q = query(
      collection(db, 'events'),
      where('organizerId', '==', organizerId),
      orderBy('createdAt', 'desc')
    )
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  },

  // Get recruiting events near volunteer
  getOpenEvents: async (limit_n = 20) => {
    const q = query(
      collection(db, 'events'),
      where('status', 'in', ['recruiting', 'active']),
      orderBy('date', 'asc'),
      limit(limit_n)
    )
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  },

  // Update event
  updateEvent: async (eventId, data) => {
    await updateDoc(doc(db, 'events', eventId), { ...data, updatedAt: serverTimestamp() })
  },

  // Update event status
  updateEventStatus: async (eventId, status) => {
    await updateDoc(doc(db, 'events', eventId), { status, updatedAt: serverTimestamp() })
  },

  // Delete event
  deleteEvent: async (eventId) => {
    await deleteDoc(doc(db, 'events', eventId))
  },

  // Real-time listener for event
  listenToEvent: (eventId, callback) => {
    return onSnapshot(doc(db, 'events', eventId), (snap) => {
      if (snap.exists()) callback({ id: snap.id, ...snap.data() })
    })
  },

  // Real-time listener for organizer events
  listenToOrganizerEvents: (organizerId, callback) => {
    const q = query(
      collection(db, 'events'),
      where('organizerId', '==', organizerId),
      orderBy('createdAt', 'desc')
    )
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })
  }
}
