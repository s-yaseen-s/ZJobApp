
import { createContext, useContext, useState, useEffect } from 'react'

const SavedJobsContext = createContext()

export function SavedJobsProvider({ children }) {
  const [savedJobs, setSavedJobs] = useState(() => {
    const saved = localStorage.getItem('savedJobs')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem('savedJobs', JSON.stringify(savedJobs))
  }, [savedJobs])

  function toggleSaveJob(jobId) {
    if (savedJobs.includes(jobId)) {
      setSavedJobs(savedJobs.filter(id => id !== jobId))
    } else {
      setSavedJobs([...savedJobs, jobId])
    }
  }

  function isSaved(jobId) {
    return savedJobs.includes(jobId)
  }

  return (
    <SavedJobsContext.Provider value={{ savedJobs, toggleSaveJob, isSaved }}>
      {children}
    </SavedJobsContext.Provider>
  )
}

export function useSavedJobs() {
  return useContext(SavedJobsContext)
}
