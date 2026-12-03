import React from 'react'

export default function StatCard({ title, value }) {
  return (
    <div className="rounded-xl border border-devtrack-border bg-devtrack-card p-5 shadow-sm">
      <p className="text-sm text-devtrack-muted">{title}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  )
}
