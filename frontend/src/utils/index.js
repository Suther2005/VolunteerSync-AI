import { format, formatDistanceToNow } from 'date-fns'

export const formatDate = (ts) => {
  if (!ts) return '—'
  const d = ts?.toDate ? ts.toDate() : new Date(ts)
  return format(d, 'MMM d, yyyy')
}
export const formatTime = (ts) => {
  if (!ts) return '—'
  const d = ts?.toDate ? ts.toDate() : new Date(ts)
  return format(d, 'h:mm a')
}
export const timeAgo = (ts) => {
  if (!ts) return ''
  const d = ts?.toDate ? ts.toDate() : new Date(ts)
  return formatDistanceToNow(d, { addSuffix: true })
}
export const scoreColor = (score) =>
  score >= 80 ? '#22d3a5' : score >= 60 ? '#f5a623' : '#f75252'

export const scoreVariant = (score) =>
  score >= 80 ? 'green' : score >= 60 ? 'amber' : 'red'

export const statusVariant = (status) => ({
  recruiting: 'blue', active: 'green', completed: 'gray',
  draft: 'gray', cancelled: 'red', pending: 'amber',
  confirmed: 'green', no_show: 'red', checked_in: 'blue',
}[status] || 'gray')

export const generateQRData = (volunteerId, eventId) =>
  `VSYNC:${volunteerId}:${eventId}:${Date.now()}`

export const cn = (...classes) => classes.filter(Boolean).join(' ')

export const SKILL_OPTIONS = [
  '🩺 First Aid', '💻 Data Entry', '🗣️ Public Speaking', '🏥 Nursing',
  '🌳 Environmental', '📚 Teaching', '🎨 Design', '📷 Photography',
  '🔧 Technical', '🍱 Food Service', '🚗 Driving', '🧹 Logistics',
  '📊 Data Analysis', '🤝 Counselling', '🎵 Entertainment', '💊 Medical',
  '🧪 Lab Work', '📝 Documentation', '🚑 Emergency Response', '👶 Childcare',
]

export const LANGUAGE_OPTIONS = ['Tamil', 'English', 'Telugu', 'Kannada', 'Malayalam', 'Hindi']

export const EVENT_CATEGORIES = [
  '🩸 Blood Donation', '🌳 Environmental', '📚 Education',
  '🍱 Food Distribution', '🏥 Medical Camp', '🚨 Disaster Relief',
  '🎓 College Outreach', '🏘️ Community Service', '♿ Disability Support',
]
