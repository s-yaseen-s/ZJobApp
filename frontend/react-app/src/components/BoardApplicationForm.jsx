import React from 'react'

const fieldClass = 'mt-1 w-full rounded-lg border border-devtrack-border bg-devtrack-bg p-2.5 focus:outline-none focus:ring-2 focus:ring-teal-700'

export default function BoardApplicationForm({ draft, setDraft, statuses, onSubmit, onCancel }) {
  function change(event) {
    const { name, value } = event.target
    setDraft(current => ({
      ...current,
      [name]: value,
      ...(['jobTitle', 'company'].includes(name) && current[name] !== value ? { jobId: '' } : {})
    }))
  }

  return (
    <form onSubmit={onSubmit} aria-label={draft.id !== undefined ? 'Edit application' : 'Add application'}
      className="mb-6 rounded-xl border border-devtrack-border bg-devtrack-card p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-bold">{draft.id !== undefined ? 'Edit application' : 'Add application'}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-semibold">Job title
          <input autoFocus name="jobTitle" value={draft.jobTitle} onChange={change} required maxLength={120} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">Company
          <input name="company" value={draft.company} onChange={change} required maxLength={120} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">Date applied
          <input name="dateApplied" type="date" value={draft.dateApplied} onChange={change} required className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">Status
          <select name="status" value={draft.status} onChange={change} className={fieldClass}>
            {statuses.map(status => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Contact email (optional)
          <input name="contactEmail" type="email" value={draft.contactEmail} onChange={change} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">Follow-up date (optional)
          <input name="followUpDate" type="date" value={draft.followUpDate} onChange={change} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold sm:col-span-2 lg:col-span-3">Notes (optional)
          <textarea name="notes" rows={3} value={draft.notes} onChange={change} className={fieldClass} />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white">Save application</button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-devtrack-border px-4 py-2 font-semibold">Cancel</button>
      </div>
    </form>
  )
}
