import React from 'react'
import { Link } from 'react-router-dom'

export default function JobCard({ job, isSaved, onSave }) {
  return (
    <article className="rounded-xl border border-devtrack-border bg-devtrack-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold"><Link to={`/jobs/${job.id}`}>{job.title}</Link></h3>
          <p className="mt-1 text-devtrack-muted">{job.company}</p>
        </div>
        <span className="rounded-full bg-devtrack-teal/20 px-3 py-1 text-sm text-teal-800 dark:text-devtrack-mint">{job.employmentType}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-sm text-devtrack-muted">
        {[job.location, job.workplaceType, job.experienceLevel, job.salaryRange].map((detail, index) => (
          <span key={index} className="rounded-md bg-devtrack-border px-3 py-1">{detail}</span>
        ))}
      </div>
      <p className="mt-4 text-sm leading-6 text-devtrack-muted">{job.description}</p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-devtrack-muted">Posted: {job.postedDate}</p>
        <div className="flex flex-wrap gap-2">
          <Link to={`/jobs/${job.id}`} className="rounded-lg bg-devtrack-teal px-4 py-2 font-semibold text-white">View details</Link>
          <button type="button" disabled={!onSave} onClick={() => onSave(job.id)} aria-pressed={isSaved}
            className="rounded-lg border border-devtrack-teal px-4 py-2 font-semibold text-teal-800 disabled:opacity-50 dark:text-devtrack-mint">
            {isSaved ? 'Saved' : 'Save job'}
          </button>
        </div>
      </div>
    </article>
  )
}
