
import React from 'react'
import { Link } from 'react-router-dom'
import { useSavedJobs } from '../context/SavedJobsContext'
import JobCard from '../components/JobCard'
import jobs from '../../../../backend/jobs.json'

export default function SavedJobs() {
  const { savedJobs, toggleSaveJob, isSaved } = useSavedJobs()
  const savedJobsList = jobs.filter((job) =>
    savedJobs.includes(job.id)
  )

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-bold text-slate-900">
        Saved Jobs
      </h1>
      <p className="mt-2 text-slate-600">
        Keep track of the jobs you are interested in.
      </p>
      {savedJobsList.length === 0 ? (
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
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {savedJobsList.map((job) => (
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
