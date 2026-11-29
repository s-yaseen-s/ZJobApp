
import React from 'react'
import { Link } from 'react-router-dom'

export default function JobCard({ job, isSaved, onToggleSave }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">

      {/* Job information */}
      <div className="flex items-start gap-4">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-xl font-bold text-teal-700 dark:bg-teal-950 dark:text-teal-300">
          {job.company.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {job.title}
          </h3>

          <p className="mt-1 font-medium text-slate-600 dark:text-slate-300">
            {job.company}
          </p>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {job.location} · {job.workplaceType}
          </p>
        </div>

        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
          {job.employmentType}
        </span>

      </div>

      {/* Job description */}
      <p className="mt-5 leading-relaxed text-slate-600 dark:text-slate-300">
        {job.description}
      </p>

      {/* Required skills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {job.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            {skill}
          </span>
        ))}
      </div>

      {/* Job details */}
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
        <span>{job.experienceLevel}</span>
        <span>{job.salaryRange}</span>
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">

        <Link
          to={`/jobs/${job.id}`}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          View Details
        </Link>

        <button
          type="button"
          onClick={() => onToggleSave(job.id)}
          aria-label={isSaved ? 'Remove saved job' : 'Save job'}
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          {isSaved ? 'Remove Saved' : 'Save Job'}
        </button>

      </div>

    </article>
  )
}
