import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { useSavedJobs } from '../context/SavedJobsContext'
import SaveJobButton from '../components/SaveJobButton'
import jobs from '../../../../backend/jobs.json'

export default function JobDetails() {
  const { jobId } = useParams()
  const { toggleSaveJob, isSaved } = useSavedJobs()

  const job = jobs.find((job) => String(job.id) === jobId)

  if (!job) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold">Job Not Found</h2>
        <Link to="/jobs" className="mt-4 inline-block text-teal-600">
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
          {job.responsibilities.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2 className="mt-8 text-xl font-bold">Required Skills</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {job.skills.map((skill) => (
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
