import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useSavedJobs } from '../context/SavedJobsContext'
import SaveJobButton from '../components/SaveJobButton'
import { api } from '../services/api.js'

export default function JobDetails() {
  const { jobId } = useParams()
  const { toggleSaveJob, isSaved } = useSavedJobs()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isActive = true

    async function fetchJob() {
      try {
        setLoading(true)
        setError('')
        setJob(null)

        const data = await api.get(`/jobs/${jobId}`)

        if (isActive) {
          setJob(data)
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || 'Could not load job details.')
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    fetchJob()

    return () => {
      isActive = false
    }
  }, [jobId, retryCount])

  if (loading) {
    return (
      <div className="p-8 text-center" role="status">
        <p className="font-semibold">Loading job details...</p>
        <p className="mt-2 text-devtrack-muted">
          Please wait while we load this job.
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8 text-center" role="alert">
        <h2 className="text-2xl font-bold">
          Could not load job details
        </h2>

        <p className="mt-3 text-devtrack-muted">
          {error}
        </p>

        <button
          type="button"
          onClick={() => setRetryCount(previous => previous + 1)}
          className="mt-4 rounded-lg bg-devtrack-teal px-4 py-2 font-semibold text-white"
        >
          Try Again
        </button>

        <div>
          <Link
            to="/jobs"
            className="mt-4 inline-block text-teal-600 hover:underline"
          >
            Back to Jobs
          </Link>
        </div>
      </div>
    )
  }

  if (!job || job.message === 'Not Found') {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold">Job Not Found</h2>

        <Link
          to="/jobs"
          className="mt-4 inline-block text-teal-600 hover:underline"
        >
          Back to Jobs
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">

      <Link to="/jobs" className="text-sm text-teal-600 hover:underline">
        ← Back to Job Board
      </Link>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h1 className="text-3xl font-bold text-slate-900">
          {job.title}
        </h1>

        <p className="mt-2 text-lg text-slate-600">
          {job.company} · {job.location}
        </p>

        <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
          <span>{job.workplaceType}</span>
          <span>{job.employmentType}</span>
          <span>{job.experienceLevel}</span>
        </div>

        <p className="mt-4 font-semibold text-teal-700">
          {job.salaryRange}
        </p>

        <div className="mt-6">
          <SaveJobButton
            jobId={job.id}
            isSaved={isSaved(job.id)}
            onToggleSave={toggleSaveJob}
          />
        </div>

        <hr className="my-8" />

        <h2 className="text-xl font-bold">Job Description</h2>

        <p className="mt-3 leading-7 text-slate-600">
          {job.description}
        </p>

        <h2 className="mt-8 text-xl font-bold">Responsibilities</h2>

        <ul className="mt-3 list-disc space-y-2 pl-6 text-slate-600">
          {(job.responsibilities || []).map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2 className="mt-8 text-xl font-bold">Required Skills</h2>

        <div className="mt-3 flex flex-wrap gap-2">
          {(job.skills || []).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-teal-50 px-3 py-2 text-sm text-teal-700"
            >
              {skill}
            </span>
          ))}
        </div>

      </div>
    </div>
  )
}
