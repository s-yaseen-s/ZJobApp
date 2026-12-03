import React from 'react'
import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <>
      <section className="-mx-4 border-b border-devtrack-border bg-devtrack-card px-4 py-16 sm:-mx-6 sm:px-6 sm:py-20 lg:-mx-8 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="inline-flex rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-200">
              Your job search, organized
            </p>
            <h1 className="mt-6 max-w-xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              Spend less time keeping track.
              <span className="block text-teal-700 dark:text-teal-300">More time moving forward.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-devtrack-muted">
              Keep your opportunities, applications, and interview progress together in one clear workspace built for your developer job search.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800" to="/tracker">
                Open your tracker
              </Link>
              <Link className="rounded-lg border border-devtrack-border px-5 py-3 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800" to="/jobs">
                Explore the job board
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-devtrack-border bg-slate-50 p-5 shadow-xl dark:bg-slate-950 sm:p-7" aria-label="Preview of the application pipeline">
            <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">APPLICATION PIPELINE</p>
            <h2 className="mt-1 text-xl font-bold">Your progress at a glance</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[['Applied', '03'], ['Screening', '02'], ['Interview', '01'], ['Offer', '—']].map(([label, value]) => (
                <div className="rounded-xl border border-devtrack-border bg-devtrack-card p-3" key={label}>
                  <p className="text-xs font-medium text-devtrack-muted">{label}</p>
                  <p className="mt-2 text-2xl font-bold">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16" aria-labelledby="features-heading">
        <p className="text-sm font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">Everything in one place</p>
        <h2 className="mt-3 text-3xl font-bold" id="features-heading">A clearer way to manage your search</h2>
        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {[
            ['Find opportunities', 'Browse developer roles and save interesting jobs so you can come back to them.', '/jobs', 'Browse jobs'],
            ['Keep applications organized', 'Record role details, application dates, notes, and the people you need to follow up with.', '/applications/new', 'Add an application'],
            ['See what comes next', 'Review your pipeline by stage and keep your next interview or follow-up in sight.', '/tracker', 'View the tracker'],
          ].map(([title, copy, to, action], index) => (
            <article className="rounded-2xl border border-devtrack-border bg-devtrack-card p-6 shadow-sm" key={title}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-lg font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-200" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 leading-6 text-devtrack-muted">{copy}</p>
              <Link className="mt-4 inline-flex font-semibold text-teal-700 hover:underline dark:text-teal-300" to={to}>
                {action} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
