import React from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import jobs from '../../../../backend/jobs.json'
import mockData from '../../../../backend/mock-data.json'

export default function Dashboard({ applications = mockData.recentApplications, savedJobIds = mockData.savedJobIds }) {
  const submitted = applications.filter(app => app.status !== 'saved')
  const savedJobs = jobs.filter(job => savedJobIds.includes(job.id))
  const stages = ['applied', 'screening', 'interview', 'offer', 'rejected']
  const types = ['full-time', 'internship', 'part-time']
  const recent = [...submitted].sort((a, b) => b.dateApplied.localeCompare(a.dateApplied)).slice(0, 5)

  return (
    <>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-2 text-devtrack-muted">Keep track of your job search and applications.</p>
        </div>
        <Link to="/jobs" className="rounded-lg bg-devtrack-teal px-5 py-3 font-semibold text-white">Find a job</Link>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Saved jobs" value={savedJobs.length} />
        <StatCard title="Applications" value={submitted.length} />
        <StatCard title="Interviews" value={submitted.filter(app => app.status === 'interview').length} />
        <StatCard title="Offers" value={submitted.filter(app => app.status === 'offer').length} />
      </section>
      <section className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-devtrack-border bg-devtrack-card p-6 shadow-sm">
          <h2 className="text-lg font-bold">Applications by stage</h2>
          <p className="mt-1 text-sm text-devtrack-muted">Current application progress</p>
          <div className="mt-6 space-y-4">
            {stages.map(stage => <ProgressBar key={stage} title={stage} total={submitted.length}
              value={submitted.filter(app => app.status === stage).length} />)}
          </div>
        </div>
        <div className="rounded-xl border border-devtrack-border bg-devtrack-card p-6 shadow-sm">
          <h2 className="text-lg font-bold">Employment type</h2>
          <p className="mt-1 text-sm text-devtrack-muted">Saved jobs by type</p>
          <div className="mt-6 space-y-4">
            {types.map(type => <ProgressBar key={type} title={type} total={savedJobs.length}
              value={savedJobs.filter(job => job.employmentType === type).length} />)}
            <ProgressBar title="Remote jobs" total={savedJobs.length}
              value={savedJobs.filter(job => job.workplaceType === 'Remote').length} />
          </div>
        </div>
      </section>
      <section className="mt-8 rounded-xl border border-devtrack-border bg-devtrack-card p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Recent applications</h2>
          <Link to="/tracker" className="font-semibold text-teal-700 dark:text-devtrack-mint">View all</Link>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead><tr className="border-b border-devtrack-border text-devtrack-muted">
              {['Job title', 'Company', 'Date applied', 'Status'].map(title => <th key={title} scope="col" className="py-3 pr-4">{title}</th>)}
            </tr></thead>
            <tbody>
              {recent.map(app => <tr key={app.id} className="border-b border-devtrack-border">
                <td className="py-4 pr-4 font-semibold">{app.jobTitle}</td>
                <td className="py-4 pr-4">{app.company}</td>
                <td className="py-4 pr-4">{app.dateApplied}</td>
                <td className="py-4"><span className="rounded-full bg-devtrack-teal/20 px-3 py-1 text-teal-800 dark:text-devtrack-mint">{app.status}</span></td>
              </tr>)}
              {recent.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-devtrack-muted">No applications yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
