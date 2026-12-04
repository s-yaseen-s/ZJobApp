import mockData from '../../../../backend/mock-data.json'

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

const key = 'devtrackApplications'

export function getApplications() {
  try {
    const stored = JSON.parse(localStorage.getItem(key))

    if (Array.isArray(stored)) {
      return stored.map(normalize)
    }
  } catch {
    // Use the initial sample data if storage is invalid.
  }

  return mockData.recentApplications.map(normalize)
}

function normalize(app) {
  return {
    id: app.id,
    jobId: app.jobId || '',
    jobTitle: app.jobTitle || '',
    company: app.company || '',
    dateApplied: app.dateApplied || '',
    status: statuses.includes(app.status)
      ? app.status
      : 'applied',
    notes: app.notes || '',
    contactEmail: app.contactEmail || '',
    followUpDate: app.followUpDate || '',
  }
}

export function saveApplication(application) {
  const list = getApplications()

  const exists = list.some(
    app => app.id === application.id
  )

  const next = exists
    ? list.map(app =>
        app.id === application.id
          ? normalize(application)
          : app
      )
    : [...list, normalize(application)]

  localStorage.setItem(key, JSON.stringify(next))

  return next
}