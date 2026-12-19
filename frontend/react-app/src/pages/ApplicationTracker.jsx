import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  statuses,
  statusLabel,
} from '../utils/applications.js'

import { useApplications } from '../context/ApplicationsContext.jsx'

const colors = {
  saved: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  applied: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
  screening: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  interview: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200',
  offer: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
}

export default function ApplicationTracker() {
  const { applications, loading, error, refreshApplications, updateApplication, deleteApplication } = useApplications()
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [message, setMessage] = useState('')

  const visible = applications
    .filter(app =>
      (filter === 'all' || app.status === filter) &&
      (app.jobTitle + ' ' + app.company)
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
    .sort((a, b) => (b.dateApplied || '').localeCompare(a.dateApplied || ''))

  async function updateStatus(app, status) {
    setBusy(true)
    try {
      await updateApplication(app.id, { status })
      setMessage('Status updated for ' + app.jobTitle + '.')
    } catch {
      setMessage('Could not save the status. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(app) {
    if (!window.confirm('Delete application for ' + app.jobTitle + '?')) return
    setBusy(true)
    try {
      await deleteApplication(app.id)
      setMessage('Application deleted.')
    } catch {
      setMessage('Could not delete the application. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p role="status">Loading applications...</p>
  if (error) return <div role="alert">{error} <button onClick={refreshApplications}>Retry</button></div>

  return (
    <>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Application tracker
          </h1>

          <p className="mt-2 text-devtrack-muted">
            Organize your applications and monitor their progress.
          </p>
        </div>

        <Link
          to="/applications/new"
          className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800"
        >
          + Add application
        </Link>
      </header>

      <section
        aria-label="Application overview"
        className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {statuses.map(status => (
          <div
            key={status}
            className="rounded-xl border border-devtrack-border bg-devtrack-card p-4"
          >
            <p className="text-sm text-devtrack-muted">
              {statusLabel(status)}
            </p>

            <p className="mt-2 text-2xl font-bold">
              {
                applications.filter(
                  app => app.status === status
                ).length
              }
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-devtrack-border bg-devtrack-card p-5 shadow-sm">

        <div className="mb-5 flex flex-wrap items-end gap-4">
          <label className="flex-1 text-sm font-semibold">
            Search applications

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Job title or company"
              className="mt-1 block w-full rounded-lg border border-devtrack-border bg-devtrack-bg p-3"
            />
          </label>

          <label className="text-sm font-semibold">
            Filter by status

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              className="mt-1 block rounded-lg border border-devtrack-border bg-devtrack-bg p-3"
            >
              <option value="all">All statuses</option>

              {statuses.map(status => (
                <option key={status} value={status}>
                  {statusLabel(status)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p
          role="status"
          className="mb-3 text-sm text-devtrack-muted"
        >
          {message}
        </p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">

            <thead>
              <tr className="border-b border-devtrack-border text-devtrack-muted">
                {[
                  'Job title',
                  'Company',
                  'Date applied',
                  'Status',
                  'Follow-up',
                  'Actions',
                ].map(label => (
                  <th
                    key={label}
                    scope="col"
                    className="p-3"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {visible.map(app => (
                <tr
                  key={app.id}
                  className="border-b border-devtrack-border"
                >
                  <td className="p-3 font-semibold">
                    {app.jobTitle}
                  </td>

                  <td className="p-3">
                    {app.company}
                  </td>

                  <td className="p-3">
                    {app.dateApplied || '—'}
                  </td>

                  <td className="p-3">
                    <select
                      aria-label={'Status for ' + app.jobTitle}
                      disabled={busy}
                      value={app.status}
                      onChange={e =>
                        updateStatus(app, e.target.value)
                      }
                      className={
                        'rounded-lg p-2 font-semibold ' +
                        colors[app.status]
                      }
                    >
                      {statuses.map(status => (
                        <option key={status} value={status}>
                          {statusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="p-3">
                    {app.followUpDate || '—'}
                  </td>

                  <td className="p-3">
                    <Link
                      className="font-semibold text-teal-700 hover:underline dark:text-devtrack-mint"
                      to={'/applications/' + app.id + '/edit'}
                    >
                      Edit
                    </Link>
                    <button type="button" disabled={busy} onClick={() => remove(app)}
                      className="ml-3 font-semibold text-red-700 hover:underline dark:text-red-300">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {!visible.length && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-devtrack-muted"
                  >
                    {applications.length
                      ? 'No matching applications.'
                      : 'No applications yet. Add your first application.'}
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </section>
    </>
  )
}