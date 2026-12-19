import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSavedJobs } from '../context/SavedJobsContext'
import JobCard from '../components/JobCard'
import { api } from '../services/api.js'

export default function SavedJobs() {
  const {
    savedJobs = [],
    toggleSaveJob,
    isSaved
  } = useSavedJobs()

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isActive = true

    async function fetchJobs() {
      try {
        setLoading(true)
        setError('')

        const data = await api.get('/jobs')

        if (!Array.isArray(data)) {
          throw new Error('Invalid jobs data received from the API.')
        }

        if (isActive) {
          setJobs(data)
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || 'Could not load saved jobs.')
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    fetchJobs()

    return () => {
      isActive = false
    }
  }, [retryCount])

  const savedJobsList = jobs.filter(job =>
    savedJobs.some(id => String(id) === String(job.id))
  )

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">

      <h1 className="text-3xl font-bold text-slate-900">
        Saved Jobs
      </h1>

      <p className="mt-2 text-slate-600">
        Keep track of the jobs you are interested in.
      </p>

      {loading && (
        <div className="mt-10 rounded-2xl border border-slate-200 p-10 text-center" role="status">
          <p className="font-semibold text-slate-800">
            Loading saved jobs...
          </p>

          <p className="mt-2 text-slate-500">
            Please wait while we load your saved jobs.
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="mt-10 rounded-2xl border border-red-200 p-10 text-center" role="alert">
          <h2 className="text-xl font-semibold text-red-600">
            Could Not Load Saved Jobs
          </h2>

          <p className="mt-2 text-slate-500">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setRetryCount(previous => previous + 1)}
            className="mt-5 rounded-lg bg-teal-600 px-5 py-2 text-white hover:bg-teal-700"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && savedJobsList.length === 0 && (
        <div className="mt-10 rounded-2xl border border-slate-200 p-10 text-center">

          <h2 className="text-xl font-semibold text-slate-800">
            No Saved Jobs Yet
          </h2>

          <p className="mt-2 text-slate-500">
            Save jobs you like and they will appear here.
          </p>

          <Link
            to="/jobs"
            className="mt-5 inline-block rounded-lg bg-teal-600 px-5 py-2 text-white hover:bg-teal-700"
          >
            Browse Jobs
          </Link>

        </div>
      )}

      {!loading && !error && savedJobsList.length > 0 && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">

          {savedJobsList.map(job => (
            <JobCard
              key={job.id}
              job={job}
              isSaved={isSaved(job.id)}
              onSave={toggleSaveJob}
            />
          ))}

        </div>
      )}

    </div>
  )
}
