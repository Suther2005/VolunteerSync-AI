import {
  collection, doc, addDoc, updateDoc, getDocs, getDoc,
  query, where, orderBy, serverTimestamp, writeBatch
} from 'firebase/firestore'
import { db } from '../firebase/config'

export const matchingService = {
  // Save AI match results to Firestore
  saveMatchLog: async (eventId, taskId, prompt, response, matches) => {
    const ref = collection(db, 'ai_match_logs')
    await addDoc(ref, {
      eventId, taskId,
      geminiPrompt: prompt,
      geminiResponse: JSON.stringify(response),
      matchesGenerated: matches.length,
      approvedByOrganizer: 0,
      createdAt: serverTimestamp(),
    })
  },

  // Create assignment from approved match
  createAssignment: async (matchData) => {
    const ref = collection(db, 'assignments')
    const docRef = await addDoc(ref, {
      eventId: matchData.eventId,
      taskId: matchData.taskId,
      volunteerId: matchData.volunteerId,
      organizerId: matchData.organizerId,
      status: 'pending',
      matchScore: matchData.matchScore,
      matchExplanation: matchData.explanation,
      noShowRisk: matchData.noShowRisk || 'low',
      assignedAt: serverTimestamp(),
      confirmedAt: null,
      completedAt: null,
    })
    return docRef.id
  },

  // Bulk create assignments
  createBulkAssignments: async (assignments) => {
    const batch = writeBatch(db)
    const ids = []
    assignments.forEach(a => {
      const ref = doc(collection(db, 'assignments'))
      batch.set(ref, {
        ...a,
        status: 'pending',
        assignedAt: serverTimestamp(),
      })
      ids.push(ref.id)
    })
    await batch.commit()
    return ids
  },

  // Update assignment status
  updateAssignmentStatus: async (assignmentId, status, extra = {}) => {
    const ref = doc(db, 'assignments', assignmentId)
    const updates = { status, updatedAt: serverTimestamp(), ...extra }
    if (status === 'confirmed') updates.confirmedAt = serverTimestamp()
    if (status === 'completed') updates.completedAt = serverTimestamp()
    await updateDoc(ref, updates)
  },

  // Get assignments for volunteer
  getVolunteerAssignments: async (volunteerId) => {
    const q = query(
      collection(db, 'assignments'),
      where('volunteerId', '==', volunteerId),
      orderBy('assignedAt', 'desc')
    )
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  },

  // Get assignments for event
  getEventAssignments: async (eventId) => {
    const q = query(
      collection(db, 'assignments'),
      where('eventId', '==', eventId)
    )
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  },

  // Get eligible volunteers for a task
  getEligibleVolunteers: async (task) => {
    const q = query(collection(db, 'volunteers'))
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  },

  // Get volunteer history for no-show prediction
  getVolunteerHistory: async (volunteerId) => {
    const q = query(
      collection(db, 'assignments'),
      where('volunteerId', '==', volunteerId),
      orderBy('assignedAt', 'desc'),
      limit(20)
    )
    const snap = await getDocs(q)
    const assignments = snap.docs.map(d => d.data())
    const total = assignments.length
    const noShows = assignments.filter(a => a.status === 'no_show').length
    const completed = assignments.filter(a => a.status === 'completed').length
    return {
      totalAssignments: total,
      noShows,
      completedEvents: completed,
      noShowRate: total > 0 ? (noShows / total) * 100 : 0,
      reliabilityScore: total > 0 ? Math.round(((completed) / total) * 100) : 100,
    }
  }
}
