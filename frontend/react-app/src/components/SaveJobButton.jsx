
import React from 'react'

export default function SaveJobButton({ isSaved, onToggleSave, jobId }) {
  return (
    <button
      type="button"
      onClick={() => onToggleSave(jobId)}
      aria-label={isSaved ? 'Remove saved job' : 'Save job'}
      className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
    >
      {isSaved ? 'Remove Saved' : 'Save Job'}
    </button>
  )
}
