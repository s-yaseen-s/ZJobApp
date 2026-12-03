import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../context/AccountContext.jsx'

export default function ProfilePage() {
  const { profile, saveProfile } = useAccount()
  const [form, setForm] = useState(profile)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  const toggleWorkStyle = (value) => {
    const workStyle = form.workStyle.includes(value)
      ? form.workStyle.filter((style) => style !== value)
      : [...form.workStyle, value]
    setForm({ ...form, workStyle })
  }

  const submit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    saveProfile({
      ...form,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
    })
    setStatus('Profile changes saved on this device.')
  }

  const initials = form.fullName
    ? form.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    : 'YS'

  return (
    <div>
      <div className="mb-8 border-b border-devtrack-border pb-6">
        <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">ACCOUNT</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Profile settings</h1>
            <p className="mt-2 text-devtrack-muted">Manage your personal details and the roles you are looking for.</p>
          </div>
          <Link className="text-sm font-semibold text-teal-700 dark:text-teal-300" to="/dashboard">Back to dashboard</Link>
        </div>
      </div>

      <form className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]" noValidate onSubmit={submit}>
        <aside className="self-start border-b border-devtrack-border pb-6 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-8">
          <div className="flex items-center gap-4 lg:flex-col lg:items-start">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-xl font-bold text-teal-800 ring-4 ring-white dark:bg-teal-950 dark:text-teal-200" aria-hidden="true">{initials}</div>
            <div>
              <h2 className="font-bold">{form.fullName || 'Your name'}</h2>
              <p className="mt-1 text-sm text-devtrack-muted">{form.professionalTitle || 'Add your professional title'}</p>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <section className="border-b border-devtrack-border pb-8">
            <h2 className="text-lg font-bold">Personal information</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {[
                ['fullName', 'Full name', 'text', 'e.g. Yaseen Smith'],
                ['professionalTitle', 'Professional title', 'text', 'e.g. Frontend Developer'],
                ['email', 'Email address', 'email', 'you@example.com'],
                ['location', 'Location', 'text', 'e.g. Cairo, Egypt'],
                ['portfolio', 'Portfolio URL', 'url', 'https://yourportfolio.com'],
                ['github', 'GitHub URL', 'url', 'https://github.com/yourname'],
              ].map(([field, label, type, placeholder]) => (
                <div key={field}>
                  <label className="mb-2 block text-sm font-semibold" htmlFor={`profile-${field}`}>{label}</label>
                  <input
                    className="w-full rounded-lg border border-devtrack-border bg-devtrack-card px-3.5 py-2.5 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20"
                    id={`profile-${field}`}
                    type={type}
                    value={form[field]}
                    placeholder={placeholder}
                    aria-describedby={errors[field] ? `profile-${field}-error` : undefined}
                    onChange={update(field)}
                  />
                  {errors[field] && <p className="mt-2 text-sm text-red-700 dark:text-red-300" id={`profile-${field}-error`}>{errors[field]}</p>}
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold" htmlFor="profile-bio">About</label>
                <textarea className="w-full resize-y rounded-lg border border-devtrack-border bg-devtrack-card px-3.5 py-2.5" id="profile-bio" rows="4" maxLength="500" value={form.bio} onChange={update('bio')} />
                <p className="mt-1 text-right text-xs text-devtrack-muted">{form.bio.length}/500 characters</p>
              </div>
            </div>
          </section>

          <section className="py-8">
            <h2 className="text-lg font-bold">Job preferences</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold" htmlFor="profile-target-role">Target role</label>
                <input className="w-full rounded-lg border border-devtrack-border bg-devtrack-card px-3.5 py-2.5" id="profile-target-role" value={form.targetRole} onChange={update('targetRole')} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold" htmlFor="profile-experience">Experience level</label>
                <select className="w-full rounded-lg border border-devtrack-border bg-devtrack-card px-3.5 py-2.5" id="profile-experience" value={form.experience} onChange={update('experience')}>
                  <option value="">Select experience level</option>
                  <option>Entry level</option>
                  <option>Mid level</option>
                  <option>Senior</option>
                  <option>Lead</option>
                </select>
              </div>
              <fieldset className="sm:col-span-2">
                <legend className="mb-3 text-sm font-semibold">Preferred work style</legend>
                <div className="flex flex-wrap gap-6">
                  {['On-site', 'Hybrid', 'Remote'].map((style) => (
                    <label className="flex items-center gap-2 text-sm text-devtrack-muted" key={style}>
                      <input type="checkbox" checked={form.workStyle.includes(style)} onChange={() => toggleWorkStyle(style)} />
                      {style}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="flex items-start gap-3 sm:col-span-2">
                <input type="checkbox" checked={form.jobAlerts} onChange={(event) => setForm({ ...form, jobAlerts: event.target.checked })} />
                <span>
                  <span className="block text-sm font-semibold">Job alerts</span>
                  <span className="mt-1 block text-sm text-devtrack-muted">Receive updates about roles that match these preferences.</span>
                </span>
              </label>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
            <p className="text-sm text-devtrack-muted" role="status" aria-live="polite">{status}</p>
            <button className="ml-auto rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800" type="submit">Save changes</button>
          </div>
        </div>
      </form>
    </div>
  )
}
