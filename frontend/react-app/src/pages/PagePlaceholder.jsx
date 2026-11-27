import React from 'react'
import { useParams } from 'react-router-dom'

export default function PagePlaceholder({ title, description, routeParam }) {
  const params = useParams()
  const routeValue = routeParam ? params[routeParam] : null

  return (
    <section aria-labelledby="page-title" className="rounded-2xl border border-devtrack-border bg-devtrack-card p-6 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-800 dark:text-teal-300">
        DevTrack · React
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight" id="page-title">
        {title}
      </h1>
      {description ? (
        <p className="mt-3 max-w-2xl leading-7 text-devtrack-muted">{description}</p>
      ) : (
        <p className="mt-3 max-w-2xl leading-7 text-devtrack-muted">
          Route is ready. Replace this placeholder with the page UI and interactions from the Phase 2 prototype.
        </p>
      )}
      {routeValue && (
        <p className="mt-4 rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          Route parameter: <code className="font-semibold">{routeValue}</code>
        </p>
      )}
    </section>
  )
}
