import React, { useState } from 'react'
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'

import jobs from '../../../../backend/jobs.json'

import {
  getApplications,
  saveApplication,
  statuses,
  statusLabel,
} from '../utils/applications.js'

const fieldClass =
  'mt-1 block w-full rounded-lg border border-devtrack-border bg-devtrack-bg p-3 focus:outline-none focus:ring-2 focus:ring-teal-700'

function today() {
  const date = new Date()

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export default function ApplicationForm() {
  const { applicationId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const existing = applicationId
    ? getApplications().find(
        app => String(app.id) === applicationId
      )
    : null

  const job = jobs.find(
    item => item.id === params.get('jobId')
  )

  const [form, setForm] = useState(() => existing || {
    jobId: job?.id || '',
    jobTitle: job?.title || '',
    company: job?.company || '',
    dateApplied: today(),
    status: 'applied',
    notes: '',
    contactEmail: '',
    followUpDate: '',
  })

  const [errors, setErrors] = useState({})

  function change(event) {
    const { name, value } = event.target

    setForm(current => ({
      ...current,
      [name]: value,
      ...(['jobTitle', 'company'].includes(name)
        ? { jobId: '' }
        : {}),
    }))

    setErrors(current => ({
      ...current,
      [name]: '',
      general: '',
    }))
  }

  function selectJob(event) {
    const selected = jobs.find(
      item => item.id === event.target.value
    )

    setForm(current => ({
      ...current,
      jobId: selected?.id || '',
      ...(selected
        ? {
            jobTitle: selected.title,
            company: selected.company,
          }
        : {}),
    }))

    setErrors({})
  }

  function submit(event) {
    event.preventDefault()

    const next = {}

    if (!form.jobTitle.trim()) {
      next.jobTitle = 'Enter a job title.'
    }

    if (!form.company.trim()) {
      next.company = 'Enter a company name.'
    }

    if (!form.dateApplied) {
      next.dateApplied = 'Choose an application date.'
    } else if (form.dateApplied > today()) {
      next.dateApplied =
        'Application date cannot be in the future.'
    }

    if (!statuses.includes(form.status)) {
      next.status = 'Choose a valid status.'
    }

    if (
      form.contactEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.contactEmail.trim()
      )
    ) {
      next.contactEmail = 'Enter a valid email address.'
    }

    if (
      form.followUpDate &&
      form.followUpDate < form.dateApplied
    ) {
      next.followUpDate =
        'Follow-up date cannot be before the application date.'
    }

    setErrors(next)

    if (Object.keys(next).length) {
      return
    }

    try {
      saveApplication({
        ...form,
        id: existing?.id || crypto.randomUUID(),
        jobTitle: form.jobTitle.trim(),
        company: form.company.trim(),
        contactEmail: form.contactEmail.trim(),
        notes: form.notes.trim(),
      })

      navigate('/tracker')
    } catch {
      setErrors({
        general: 'Could not save the application. Please try again.',
      })
    }
  }

  function field(
    name,
    label,
    type = 'text',
    required = false
  ) {
    return (
      <div>
        <label
          htmlFor={name}
          className="text-sm font-semibold"
        >
          {label}
          {required ? ' *' : ''}
        </label>

        <input
          id={name}
          name={name}
          type={type}
          required={required}
          value={form[name]}
          onChange={change}
          max={
            name === 'dateApplied'
              ? today()
              : undefined
          }
          min={
            name === 'followUpDate'
              ? form.dateApplied
              : undefined
          }
          aria-invalid={Boolean(errors[name])}
          aria-describedby={
            errors[name]
              ? name + '-error'
              : undefined
          }
          className={fieldClass}
        />

        {errors[name] && (
          <p
            id={name + '-error'}
            className="mt-1 text-sm text-red-700 dark:text-red-300"
          >
            {errors[name]}
          </p>
        )}
      </div>
    )
  }

  if (applicationId && !existing) {
    return (
      <div className="rounded-xl border border-devtrack-border bg-devtrack-card p-6">
        <h1 className="text-2xl font-bold">
          Application not found
        </h1>

        <Link
          to="/tracker"
          className="mt-4 inline-block text-teal-700 dark:text-devtrack-mint"
        >
          Back to tracker
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">

      <Link
        to="/tracker"
        className="font-semibold text-teal-700 hover:underline dark:text-devtrack-mint"
      >
        ← Back to tracker
      </Link>

      <header className="my-6">
        <h1 className="text-3xl font-bold">
          {applicationId
            ? 'Edit application'
            : 'Add application'}
        </h1>

        <p className="mt-2 text-devtrack-muted">
          Keep your job application details up to date.
          Fields marked * are required.
        </p>
      </header>

      <form
        noValidate
        onSubmit={submit}
        className="space-y-5 rounded-xl border border-devtrack-border bg-devtrack-card p-5 shadow-sm sm:p-8"
      >
        <label className="block text-sm font-semibold">
          Link a job (optional)

          <select
            value={form.jobId}
            onChange={selectJob}
            className={fieldClass}
          >
            <option value="">
              Enter job manually
            </option>

            {jobs.map(item => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.title} — {item.company}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-5 sm:grid-cols-2">

          {field('jobTitle', 'Job title', 'text', true)}

          {field('company', 'Company', 'text', true)}

          {field('dateApplied', 'Date applied', 'date', true)}

          <div>
            <label
              htmlFor="status"
              className="text-sm font-semibold"
            >
              Application status *
            </label>

            <select
              id="status"
              name="status"
              required
              value={form.status}
              onChange={change}
              className={fieldClass}
              aria-invalid={Boolean(errors.status)}
            >
              {statuses.map(status => (
                <option
                  key={status}
                  value={status}
                >
                  {statusLabel(status)}
                </option>
              ))}
            </select>

            {errors.status && (
              <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                {errors.status}
              </p>
            )}
          </div>

          {field('contactEmail', 'Contact email', 'email')}

          {field('followUpDate', 'Follow-up date', 'date')}

        </div>

        <label className="block text-sm font-semibold">
          Notes

          <textarea
            name="notes"
            rows={5}
            value={form.notes}
            onChange={change}
            placeholder="Interview details, preparation or reminders..."
            className={fieldClass}
          />
        </label>

        {Object.keys(errors).some(key => errors[key]) && (
          <p
            role="alert"
            className="text-sm text-red-700 dark:text-red-300"
          >
            {errors.general ||
              'Please correct the highlighted fields.'}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3">

          <Link
            to="/tracker"
            className="rounded-lg border border-devtrack-border px-5 py-3 font-semibold"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800"
          >
            {applicationId
              ? 'Update application'
              : 'Save application'}
          </button>

        </div>
      </form>
    </div>
  )
}