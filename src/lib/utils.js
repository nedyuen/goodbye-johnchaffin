export function relativeTime(dateStr) {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = now - then
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 2) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function daysRemaining(deadlineStr) {
  if (!deadlineStr) return null
  const deadline = new Date(deadlineStr)
  deadline.setHours(23, 59, 59, 999)
  const now = new Date()
  const diff = deadline - now
  if (diff <= 0) return 0
  return Math.ceil(diff / 86400000)
}

export function copyToClipboard(text) {
  return navigator.clipboard.writeText(text)
}
