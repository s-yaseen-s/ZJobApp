import React, { useState } from 'react'
import JobCard from '../components/JobCard.jsx'
import JobFilters from '../components/JobFilters.jsx'
import jobs from '../../../../backend/jobs.json'
import mockData from '../../../../backend/mock-data.json'

const defaultFilters = {
  search: '',
  employment: '',
  experience: '',
  workplace: '',
  location: '',
  salary: ''
}

export default function JobBoard({ savedJobIds = mockData.savedJobIds, onSave }) {
  const [filters, setFilters] = useState(defaultFilters)
  const [sortBy, setSortBy] = useState('recent')
  const search = filters.search.trim().toLowerCase()

  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
      job.title.toLowerCase().includes(search) ||
      job.company.toLowerCase().includes(search)

    const matchesEmployment =
      !filters.employment || job.employmentType === filters.employment

    const matchesExperience =
      !filters.experience || job.experienceLevel === filters.experience

    const matchesWorkplace =
      !filters.workplace || job.workplaceType === filters.workplace

    const matchesLocation =
      !filters.location || job.location === filters.location

    const minimumSalary = parseInt(job.salaryRange.replace('$', ''), 10)

    const matchesSalary =
      !filters.salary || minimumSalary >= Number(filters.salary)

    return matchesSearch &&
      matchesEmployment &&
      matchesExperience &&
      matchesWorkplace &&
      matchesLocation &&
      matchesSalary
  })

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === 'company') return a.company.localeCompare(b.company)
    if (sortBy === 'title') return a.title.localeCompare(b.title)
    return b.postedDate.localeCompare(a.postedDate)
  })

  function resetFilters() {
    setFilters(defaultFilters)
    setSortBy('recent')
  }

  return (
    <>
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Job board</h1>

        <p className="mt-2 text-devtrack-muted">
          Browse jobs and find opportunities that match your skills.
        </p>
      </header>

      <JobFilters
        filters={filters}
        setFilters={setFilters}
        onReset={resetFilters}
      />

      <section className="mt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Available jobs</h2>

            <p className="mt-1 text-sm text-devtrack-muted" aria-live="polite">
              Showing {sortedJobs.length} of {jobs.length} jobs
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <span>Sort by</span>

            <select
              value={sortBy}
              onChange={event => setSortBy(event.target.value)}
              className="rounded-lg border border-devtrack-border bg-devtrack-bg px-3 py-2"
            >
              <option value="recent">Most recent</option>
              <option value="company">Company name</option>
              <option value="title">Job title</option>
            </select>
          </label>
        </div>

        <div className="space-y-4">
          {sortedJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              isSaved={savedJobIds.includes(job.id)}
              onSave={onSave}
            />
          ))}
        </div>

        {sortedJobs.length === 0 && (
          <div className="rounded-xl border border-devtrack-border bg-devtrack-card p-8 text-center">
            <h3 className="font-bold">No jobs found</h3>

            <p className="mt-2 text-devtrack-muted">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg bg-devtrack-teal px-4 py-2 font-semibold text-white"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>
    </>
  )
}