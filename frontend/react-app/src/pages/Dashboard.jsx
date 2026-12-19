import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LabelList
} from 'recharts'
import StatCard from '../components/StatCard.jsx'
import { api } from '../services/api.js'

const stages = ['saved', 'applied', 'screening', 'interview', 'offer', 'rejected']
const colors = ['#009488', '#6366f1', '#d97706', '#2563eb', '#9333ea']

const tooltipStyle = {
  backgroundColor: 'var(--devtrack-card)',
  borderColor: 'var(--devtrack-border)',
  color: 'var(--devtrack-muted)',
  borderRadius: '8px'
}

export default function Dashboard({ savedJobIds = [] }) {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const [jobData, applicationData] = await Promise.all([
          api.get('/jobs'),
          api.get('/applications')
        ])

        if (!Array.isArray(jobData) || !Array.isArray(applicationData)) {
          throw new Error('The API did not return valid dashboard data.')
        }

        if (active) {
          setJobs(jobData)
          setApplications(applicationData)
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load dashboard data.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [attempt])

  const submitted = applications.filter(app => app.status !== 'saved')
  const savedJobs = jobs.filter(job => savedJobIds.includes(job.id))
  const recent = [...submitted]
    .sort((a, b) => b.dateApplied.localeCompare(a.dateApplied))
    .slice(0, 5)

  // Each application is counted once, using its current status.
  const stageData = stages.map(stage => ({
    name: stage.charAt(0).toUpperCase() + stage.slice(1),
    count: applications.filter(app => app.status === stage).length
  }))

  const types = [...new Set(savedJobs.map(job => job.employmentType))]
  const employmentData = types.map(type => ({
    name: type,
    count: savedJobs.filter(job => job.employmentType === type).length
  }))

  return (
    <>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-2 text-devtrack-muted">Keep track of your job search and applications.</p>
        </div>
        <Link to="/jobs" className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white">Find a job</Link>
      </header>

      {loading ? (
        <section role="status" className="rounded-xl border border-devtrack-border bg-devtrack-card p-8 text-center">
          <h2 className="font-bold">Loading dashboard...</h2>
          <p className="mt-2 text-sm text-devtrack-muted">Getting jobs and applications from the API.</p>
        </section>
      ) : error ? (
        <section role="alert" className="rounded-xl border border-devtrack-border bg-devtrack-card p-8 text-center">
          <h2 className="font-bold text-red-700 dark:text-red-300">Unable to load dashboard</h2>
          <p className="mt-2 text-sm text-devtrack-muted">{error}</p>
          <button type="button" onClick={() => setAttempt(previous => previous + 1)}
            className="mt-4 rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white">
            Try again
          </button>
        </section>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Dashboard metrics">
            <StatCard title="Saved jobs" value={savedJobs.length} />
            <StatCard title="Applications" value={submitted.length} />
            <StatCard title="Interviews" value={submitted.filter(app => app.status === 'interview').length} />
            <StatCard title="Offers" value={submitted.filter(app => app.status === 'offer').length} />
          </section>

          <section className="mt-8 grid gap-6 xl:grid-cols-2">
            <div className="min-w-0 rounded-xl border border-devtrack-border bg-devtrack-card p-5 shadow-sm">
              <h2 className="text-lg font-bold">Applications by stage</h2>
              <p className="mt-1 text-sm text-devtrack-muted">Current status of all application records, including saved.</p>

              {applications.length === 0 ? (
                <p className="mt-6 text-sm text-devtrack-muted">No application data to display yet.</p>
              ) : (
                <>
                  <div className="mt-5 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <BarChart data={stageData} layout="vertical" margin={{ top: 8, right: 25, bottom: 8, left: 0 }}>
                        <CartesianGrid stroke="var(--devtrack-border)" strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" allowDecimals={false} tick={{ fill: 'var(--devtrack-muted)', fontSize: 12 }} />
                        <YAxis type="category" dataKey="name" width={76} tick={{ fill: 'var(--devtrack-muted)', fontSize: 12 }} />
                        <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--devtrack-muted)' }}
                          cursor={{ fill: 'var(--devtrack-border)', opacity: 0.4 }} />
                        <Bar dataKey="count" name="Records" fill="#009488" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                          <LabelList dataKey="count" position="right" fill="var(--devtrack-muted)" fontSize={12} />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="sr-only">
                    {stageData.map(stage => <li key={stage.name}>{stage.name}: {stage.count}</li>)}
                  </ul>
                </>
              )}
            </div>

            <div className="min-w-0 rounded-xl border border-devtrack-border bg-devtrack-card p-5 shadow-sm">
              <h2 className="text-lg font-bold">Saved jobs by employment type</h2>
              <p className="mt-1 text-sm text-devtrack-muted">Employment types of saved jobs available in the API.</p>

              {savedJobs.length === 0 ? (
                <div className="mt-6 text-sm text-devtrack-muted">
                  <p>No saved jobs available to display.</p>
                  <Link to="/jobs" className="mt-2 inline-block font-semibold text-teal-700 dark:text-devtrack-mint">Browse jobs</Link>
                </div>
              ) : (
                <>
                  <div className="mt-4 h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <PieChart>
                        <Pie data={employmentData} dataKey="count" nameKey="name" innerRadius="45%"
                          outerRadius="80%" paddingAngle={2} stroke="var(--devtrack-card)" isAnimationActive={false}>
                          {employmentData.map((type, index) => (
                            <Cell key={type.name} fill={colors[index % colors.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--devtrack-muted)' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="space-y-2 text-sm">
                    {employmentData.map((type, index) => (
                      <li key={type.name} className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 capitalize">
                          <span aria-hidden="true" className="h-3 w-3 rounded-sm"
                            style={{ backgroundColor: colors[index % colors.length] }} />
                          {type.name}
                        </span>
                        <span className="font-semibold">{type.count}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 border-t border-devtrack-border pt-3 text-sm text-devtrack-muted">
                    Remote saved jobs: {savedJobs.filter(job => job.workplaceType === 'Remote').length}
                  </p>
                </>
              )}
            </div>
          </section>

          <section className="mt-8 rounded-xl border border-devtrack-border bg-devtrack-card p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Recent applications</h2>
              <Link to="/tracker" className="font-semibold text-teal-700 dark:text-devtrack-mint">View all</Link>
            </div>

            {recent.length === 0 ? (
              <div className="mt-5 text-sm text-devtrack-muted">
                <p>No submitted applications yet.</p>
                <Link to="/applications/new" className="mt-2 inline-block font-semibold text-teal-700 dark:text-devtrack-mint">Add an application</Link>
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-devtrack-border text-devtrack-muted">
                      {['Job title', 'Company', 'Date applied', 'Status'].map(title => (
                        <th key={title} scope="col" className="py-3 pr-4">{title}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map(app => (
                      <tr key={app.id} className="border-b border-devtrack-border">
                        <td className="py-4 pr-4 font-semibold">{app.jobTitle}</td>
                        <td className="py-4 pr-4">{app.company}</td>
                        <td className="py-4 pr-4">{app.dateApplied}</td>
                        <td className="py-4">
                          <span className="rounded-full bg-teal-100 px-3 py-1 text-teal-800 dark:bg-teal-950 dark:text-devtrack-mint">{app.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}
