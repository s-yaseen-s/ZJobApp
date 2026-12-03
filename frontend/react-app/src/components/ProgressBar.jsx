import React from 'react'

export default function ProgressBar({ title, value, total }) {
  const percentage = total ? value / total * 100 : 0

  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="capitalize">{title}</span><span>{value}</span>
      </div>
      <div className="h-3 rounded-full bg-devtrack-border" role="progressbar"
        aria-label={title} aria-valuenow={value} aria-valuemin={0} aria-valuemax={total || 1}>
        <div className="h-3 rounded-full bg-devtrack-teal" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}
