
import React from 'react'
import { createContext, useContext, useState, useEffect } from 'react'
import mockData from '../../../../backend/mock-data.json'

const SavedJobsContext = createContext()

export function SavedJobsProvider({ children }) {
  const [savedJobs, setSavedJobs] = useState(() => {
    const saved = localStorage.getItem('savedJobs')
    return saved ? JSON.parse(saved) : mockData.savedJobIds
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
