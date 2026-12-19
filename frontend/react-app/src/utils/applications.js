export const statuses = [
  'saved',
  'applied',
  'screening',
  'interview',
  'offer',
  'rejected',
]

export const statusLabel = status =>
  status.charAt(0).toUpperCase() + status.slice(1)

