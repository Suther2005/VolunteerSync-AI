import { collection, getDocs, query, where, orderBy } from 'firebase/firestore'
import { db } from '../firebase/config'

export const analyticsService = {
  // Get event stats
  getEventStats: async (eventId) => {
    const [assignments, attendance] = await Promise.all([
      getDocs(query(collection(db, 'assignments'), where('eventId', '==', eventId))),
      getDocs(query(collection(db, 'attendance'), where('eventId', '==', eventId))),
    ])
    const assignList = assignments.docs.map(d => d.data())
    const attendList = attendance.docs.map(d => d.data())
    const total = assignList.length
    const confirmed = assignList.filter(a => a.status === 'confirmed' || a.status === 'completed').length
    const noShows = assignList.filter(a => a.status === 'no_show').length
    const completed = assignList.filter(a => a.status === 'completed').length
    const totalHours = attendList.reduce((sum, a) => sum + (a.hoursLogged || 0), 0)
    return {
      totalAssigned: total,
      confirmed,
      noShows,
      completed,
      totalHours: Math.round(totalHours * 10) / 10,
      fillRate: total > 0 ? Math.round((confirmed / total) * 100) : 0,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      noShowRate: total > 0 ? Math.round((noShows / total) * 100) : 0,
    }
  },

  // Get organizer overall stats
  getOrganizerStats: async (organizerId) => {
    const eventsSnap = await getDocs(
      query(collection(db, 'events'), where('organizerId', '==', organizerId))
    )
    const events = eventsSnap.docs.map(d => d.data())
    return {
      totalEvents: events.length,
      activeEvents: events.filter(e => e.status === 'active' || e.status === 'recruiting').length,
      completedEvents: events.filter(e => e.status === 'completed').length,
    }
  },

  // Get skill distribution for event
  getSkillDistribution: async (eventId) => {
    const assignSnap = await getDocs(
      query(collection(db, 'assignments'), where('eventId', '==', eventId))
    )
    const skillCounts = {}
    for (const d of assignSnap.docs) {
      const volId = d.data().volunteerId
      const volSnap = await getDocs(query(collection(db, 'volunteers'), where('uid', '==', volId)))
      volSnap.forEach(v => {
        (v.data().skills || []).forEach(s => {
          skillCounts[s] = (skillCounts[s] || 0) + 1
        })
      })
    }
    return Object.entries(skillCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6)
      .map(([skill, count]) => ({ skill, count }))
  }
}
