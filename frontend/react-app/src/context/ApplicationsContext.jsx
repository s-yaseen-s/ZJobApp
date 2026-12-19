import React, { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../services/api.js'

const ApplicationsContext = createContext(null)
const pathFor = id => '/applications/' + encodeURIComponent(id)

export function ApplicationsProvider({ children }) {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function refreshApplications() {
    setLoading(true)
    setError('')
    try {
      setApplications(await api.get('/applications'))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refreshApplications() }, [])

  async function createApplication(data) {
    const created = await api.post('/applications', data)
    setApplications(current => [...current, created])
    return created
  }

  async function updateApplication(id, data) {
    const updated = await api.patch(pathFor(id), data)
    setApplications(current => current.map(app =>
      String(app.id) === String(id) ? updated : app))
    return updated
  }

  async function deleteApplication(id) {
    await api.delete(pathFor(id))
    setApplications(current => current.filter(app => String(app.id) !== String(id)))
  }

  return <ApplicationsContext.Provider value={{ applications, loading, error,
    refreshApplications, createApplication, updateApplication, deleteApplication }}>
    {children}
  </ApplicationsContext.Provider>
}

export function useApplications() {
  const context = useContext(ApplicationsContext)
  if (!context) throw new Error('ApplicationsProvider is required')
  return context
}
