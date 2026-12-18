import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api.js'
import BoardApplicationForm from '../components/BoardApplicationForm.jsx'

const statuses = ['saved', 'applied', 'screening', 'interview', 'offer', 'rejected']
const colors = {
  saved: 'border-t-slate-400',
  applied: 'border-t-blue-500',
  screening: 'border-t-amber-500',
  interview: 'border-t-purple-500',
  offer: 'border-t-green-500',
  rejected: 'border-t-red-500'
}

function emptyApplication() {
  const today = new Date()
  const dateApplied = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')
  return { jobTitle: '', company: '', jobId: '', dateApplied, status: 'applied', notes: '', contactEmail: '', followUpDate: '' }
}

export default function InteractiveBoard() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [message, setMessage] = useState('')
  const [draft, setDraft] = useState(null)
  const [dragId, setDragId] = useState(null)
  const [target, setTarget] = useState('')
  const [keyboardMove, setKeyboardMove] = useState(false)
  const pending = useRef(false)
  const addButton = useRef(null)
  const boardHeading = useRef(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    api.get('/applications').then(data => {
      if (!Array.isArray(data)) throw new Error('Invalid application data.')
      if (active) setApplications(data)
    }).catch(error => {
      if (active) setLoadError(error.message)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [reload])

  // Only one mutation at a time: the snapshot can be safely restored on failure.
  async function optimisticUpdate(next, request, successMessage, failureMessage, onSuccess) {
    if (pending.current) return false
    pending.current = true
    const previous = applications
    setBusy(true)
    setToast('')
    setMessage('Saving changes...')
    setApplications(next)

    try {
      const saved = await request()
      if (onSuccess) setApplications(current => onSuccess(current, saved))
      setMessage(successMessage)
      return true
    } catch (error) {
      setApplications(previous)
      setMessage('')
      setToast(failureMessage + ' Your changes were rolled back.')
      return false
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  function openEdit(app) {
    setDraft({ ...emptyApplication(), ...app })
  }

  async function saveApplication(event) {
    event.preventDefault()
    if (pending.current || !draft) return
    const values = { ...draft, jobTitle: draft.jobTitle.trim(), company: draft.company.trim() }
    if (!values.jobTitle || !values.company) {
      setToast('Enter a job title and company.')
      return
    }
    const isEdit = values.id !== undefined
    const id = isEdit ? values.id : crypto.randomUUID()
    const record = { ...values, id }
    const next = isEdit
      ? applications.map(app => app.id === id ? record : app)
      : [...applications, record]
    setDraft(null)
    const saved = await optimisticUpdate(
      next,
      () => isEdit ? api.patch('/applications/' + encodeURIComponent(id), values) : api.post('/applications', record),
      isEdit ? 'Application updated.' : 'Application added.',
      isEdit ? 'Could not update the application.' : 'Could not add the application.',
      (current, response) => current.map(app => app.id === id ? response : app)
    )
    if (!saved) setDraft(draft)
    else boardHeading.current?.focus()
  }

  function changeStatus(id, status) {
    const app = applications.find(item => item.id === id)
    if (!app || app.status === status || !statuses.includes(status) || pending.current) return
    const next = applications.map(item => item.id === id ? { ...item, status } : item)
    optimisticUpdate(next,
      () => api.patch('/applications/' + encodeURIComponent(id), { status }),
      app.jobTitle + ' moved to ' + status + '.',
      'Could not move the application.',
      (current, response) => current.map(item => item.id === id ? response : item))
  }

  function deleteApplication(app) {
    if (pending.current || !window.confirm('Delete ' + app.jobTitle + '?')) return
    optimisticUpdate(applications.filter(item => item.id !== app.id),
      () => api.delete('/applications/' + encodeURIComponent(app.id)),
      'Application deleted.', 'Could not delete the application.')
  }

  function clearDrag() {
    setDragId(null)
    setTarget('')
    setKeyboardMove(false)
  }

  function startDrag(event, app) {
    if (busy || draft) {
      event.preventDefault()
      return
    }
    event.dataTransfer.setData('application/x-devtrack-id', String(app.id))
    event.dataTransfer.effectAllowed = 'move'
    setDragId(app.id)
    setKeyboardMove(false)
    setTarget(app.status)
  }

  function drop(event, status) {
    event.preventDefault()
    const id = event.dataTransfer.getData('application/x-devtrack-id')
    const app = applications.find(item => String(item.id) === id && item.id === dragId)
    clearDrag()
    if (app && !busy && !draft) changeStatus(app.id, status)
  }

  function activateMove(app) {
    if (busy || draft) return
    if (keyboardMove && dragId === app.id) {
      changeStatus(app.id, target)
      clearDrag()
      boardHeading.current?.focus()
    } else {
      setDragId(app.id)
      setTarget(app.status)
      setKeyboardMove(true)
    }
  }

  function moveKey(event, app) {
    if (!keyboardMove || dragId !== app.id) return
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault()
      clearDrag()
      return
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1
      setTarget(statuses[(statuses.indexOf(target) + direction + statuses.length) % statuses.length])
    }
  }

  return (
    <>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/tracker" className="text-sm font-semibold text-teal-700 dark:text-teal-300">Back to tracker</Link>
          <h1 className="mt-2 text-3xl font-bold">Interactive application board</h1>
          <p className="mt-2 text-devtrack-muted">Move applications through stages, or add, edit and delete them here.</p>
        </div>
        <button ref={addButton} type="button" disabled={loading || !!loadError || busy || !!draft}
          onClick={() => { clearDrag(); setDraft(emptyApplication()) }}
          className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white disabled:opacity-50">+ Add application</button>
      </header>

      {toast && (
        <div role="alert" className="fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-md items-start gap-3 rounded-xl border border-red-600 bg-devtrack-card p-4 text-red-700 shadow-xl dark:text-red-300">
          <p className="flex-1 text-sm font-semibold">{toast}</p>
          <button type="button" onClick={() => setToast('')} aria-label="Dismiss error" className="rounded px-2 font-bold">×</button>
        </div>
      )}

      {loading ? <p role="status" className="rounded-xl border border-devtrack-border bg-devtrack-card p-6">Loading applications...</p> : loadError ? (
        <div role="alert" className="rounded-xl border border-devtrack-border bg-devtrack-card p-6">
          <h2 className="font-bold">Unable to load applications</h2>
          <p className="mt-2 text-sm text-devtrack-muted">{loadError}</p>
          <button type="button" onClick={() => setReload(value => value + 1)} className="mt-4 rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white">Try again</button>
        </div>
      ) : (
        <>
          {draft && <BoardApplicationForm draft={draft} setDraft={setDraft} statuses={statuses}
            onSubmit={saveApplication} onCancel={() => { setDraft(null); boardHeading.current?.focus() }} />}
          <h2 ref={boardHeading} tabIndex={-1} className="text-xl font-bold outline-none">Application stages</h2>
          <p id="board-instructions" className="mt-2 text-sm text-devtrack-muted">
            Drag the Move button to another stage. With a keyboard, press Enter or Space on Move, use arrow keys to select a stage, then press Enter or Space to drop. Esc cancels. You can also use the status dropdown.
          </p>
          <p role="status" aria-live="polite" className="my-3 min-h-5 text-sm font-semibold text-teal-700 dark:text-teal-300">
            {keyboardMove ? 'Move selected. Destination: ' + target : message}
          </p>
          {applications.length === 0 && <p className="mb-4 text-sm text-devtrack-muted">No applications yet. Add one to get started.</p>}
          <section aria-label="Application board" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {statuses.map(status => {
              const cards = applications.filter(app => app.status === status)
              return (
                <section key={status} aria-label={status + ' stage'} onDragOver={event => {
                  if (dragId !== null && !busy && !keyboardMove) {
                    event.preventDefault()
                    event.dataTransfer.dropEffect = 'move'
                    setTarget(status)
                  }
                }} onDrop={event => drop(event, status)}
                  className={'min-h-40 rounded-xl border border-devtrack-border border-t-4 bg-devtrack-card p-4 ' + colors[status] +
                    (dragId !== null && target === status ? ' ring-2 ring-teal-600' : '')}>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-bold capitalize">{status}</h3>
                    <span className="rounded-full bg-devtrack-bg px-2.5 py-1 text-xs font-semibold">{cards.length}</span>
                  </div>
                  {cards.length === 0 && <p className="rounded-lg border border-dashed border-devtrack-border p-4 text-center text-sm text-devtrack-muted">No applications</p>}
                  <div className="space-y-3">
                    {cards.map(app => (
                      <article key={app.id} className="rounded-lg border border-devtrack-border bg-devtrack-bg p-3">
                        <h4 className="break-words font-semibold">{app.jobTitle}</h4>
                        <p className="mt-1 break-words text-sm text-devtrack-muted">{app.company}</p>
                        <p className="mt-1 text-xs text-devtrack-muted">{app.dateApplied}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" draggable={!busy && !draft}
                            disabled={busy || !!draft} onDragStart={event => startDrag(event, app)} onDragEnd={clearDrag}
                            onClick={() => activateMove(app)} onKeyDown={event => moveKey(event, app)}
                            aria-label={'Move ' + app.jobTitle} aria-describedby="board-instructions"
                            aria-pressed={keyboardMove && dragId === app.id}
                            className="cursor-grab rounded border border-devtrack-border px-2 py-1 text-xs font-semibold hover:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-600 disabled:opacity-50">↔ Move</button>
                          <button type="button" disabled={busy || !!draft} onClick={() => { clearDrag(); openEdit(app) }}
                            aria-label={'Edit ' + app.jobTitle} className="rounded border border-devtrack-border px-2 py-1 text-xs font-semibold disabled:opacity-50">Edit</button>
                          <button type="button" disabled={busy || !!draft} onClick={() => { clearDrag(); deleteApplication(app) }}
                            aria-label={'Delete ' + app.jobTitle} className="rounded border border-devtrack-border px-2 py-1 text-xs font-semibold text-red-700 disabled:opacity-50 dark:text-red-300">Delete</button>
                        </div>
                        <label className="mt-3 block text-xs font-semibold">Move to
                          <select aria-label={'Status for ' + app.jobTitle} value={app.status}
                            disabled={busy || !!draft} onChange={event => { clearDrag(); changeStatus(app.id, event.target.value) }}
                            className="mt-1 w-full rounded border border-devtrack-border bg-devtrack-card p-2 text-sm capitalize disabled:opacity-50">
                            {statuses.map(value => <option key={value} value={value}>{value}</option>)}
                          </select>
                        </label>
                      </article>
                    ))}
                  </div>
                </section>
              )
            })}
          </section>
        </>
      )}
    </>
  )
}
