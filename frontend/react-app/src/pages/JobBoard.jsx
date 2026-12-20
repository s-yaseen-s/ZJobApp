import React, { useEffect, useMemo, useState } from 'react'
import JobCard from '../components/JobCard.jsx'
import JobFilters from '../components/JobFilters.jsx'
import { api } from '../services/api.js'
import useJobFilters from '../hooks/useJobFilters.js'
import useDebouncedValue from '../hooks/useDebouncedValue.js'

export default function JobBoard({ savedJobIds = [], onSave }) {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  const {
    filters,
    setFilters,
    sortBy,
    setSortBy,
    resetFilters
  } = useJobFilters()
  const debouncedSearch = useDebouncedValue(filters.search, 200)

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
          setError(err.message || 'Something went wrong while loading jobs.')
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

  const sortedJobs = useMemo(() => {
    const search = debouncedSearch.trim().toLowerCase()
    const filteredJobs = jobs.filter(job => {
      const matchesSearch =
        (job.title || '').toLowerCase().includes(search) ||
        (job.company || '').toLowerCase().includes(search)

      const matchesEmployment =
        !filters.employment || job.employmentType === filters.employment

      const matchesExperience =
        !filters.experience || job.experienceLevel === filters.experience

      const matchesWorkplace =
        !filters.workplace || job.workplaceType === filters.workplace

      const matchesLocation =
        !filters.location || job.location === filters.location

      const salaryMatch = String(job.salaryRange || '').match(/\d+/)
      const minimumSalary = salaryMatch ? Number(salaryMatch[0]) : 0

      const matchesSalary =
        !filters.salary || minimumSalary >= Number(filters.salary)

      return (
        matchesSearch &&
        matchesEmployment &&
        matchesExperience &&
        matchesWorkplace &&
        matchesLocation &&
        matchesSalary
      )
    })

    return filteredJobs.sort((a, b) => {
      if (sortBy === 'company') {
        return (a.company || '').localeCompare(b.company || '')
      }

      if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '')
      }

      return (b.postedDate || '').localeCompare(a.postedDate || '')
    })
  }, [
    jobs,
    debouncedSearch,
    filters.employment,
    filters.experience,
    filters.workplace,
    filters.location,
    filters.salary,
    sortBy,
  ])

  function retryLoading() {
    setRetryCount(previous => previous + 1)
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

            <p
              className="mt-1 text-sm text-devtrack-muted"
              aria-live="polite"
            >
              {loading
                ? 'Loading jobs...'
                : `Showing ${sortedJobs.length} of ${jobs.length} jobs`}
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <span>Sort by</span>

            <select
              value={sortBy}
              onChange={event => setSortBy(event.target.value)}
              className="rounded-lg border border-devtrack-border bg-devtrack-bg px-3 py-2"
              disabled={loading || !!error}
            >
              <option value="recent">Most recent</option>
              <option value="company">Company name</option>
              <option value="title">Job title</option>
            </select>
          </label>
        </div>

        {loading && (
          <div
            className="rounded-xl border border-devtrack-border bg-devtrack-card p-8 text-center"
            role="status"
          >
            <p className="font-semibold">Loading jobs...</p>
            <p className="mt-2 text-sm text-devtrack-muted">
              Please wait while we fetch the available jobs.
            </p>
          </div>
        )}

        {!loading && error && (
          <div
            className="rounded-xl border border-red-300 bg-devtrack-card p-8 text-center"
            role="alert"
          >
            <h3 className="font-bold text-red-600">
              Could not load jobs
            </h3>

            <p className="mt-2 text-devtrack-muted">
              {error}
            </p>

            <button
              type="button"
              onClick={retryLoading}
              className="mt-4 rounded-lg bg-devtrack-teal px-4 py-2 font-semibold text-white"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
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
          </>
        )}
      </section>
    </>
  )
}
