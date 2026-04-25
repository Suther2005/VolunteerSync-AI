import React, { createContext, useContext, useMemo, useState } from 'react'

const NotificationContext = createContext(null)

const DEMO_NOTIFICATIONS = [
  {
    id: 'n1',
    type: 'assignment',
    title: 'New Assignment: Blood Donation Camp',
    body: 'You have been matched to First Aid Station. Match score: 94%.',
    createdAt: new Date(Date.now() - 1000 * 60 * 45),
    read: false,
  },
  {
    id: 'n2',
    type: 'reminder',
    title: 'Event Reminder: Tree Planting Drive',
    body: 'Your event starts tomorrow morning. Check-in opens at 6:45 AM.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
    read: false,
  },
  {
    id: 'n3',
    type: 'achievement',
    title: 'Badge Unlocked: 5-Star Volunteer',
    body: 'You completed 8 events with zero no-shows.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30),
    read: true,
  },
]

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS)
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  )

  const markAsRead = async (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    )
  }

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllRead }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => useContext(NotificationContext)
