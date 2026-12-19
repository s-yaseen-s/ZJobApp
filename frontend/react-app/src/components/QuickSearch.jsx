import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../context/AccountContext.jsx'

const commands = [
  { label: 'Home', path: '/' },
  { label: 'Job board', path: '/jobs' },
  { label: 'Dashboard', path: '/dashboard', private: true },
  { label: 'Saved jobs', path: '/saved-jobs', private: true },
  { label: 'Application tracker', path: '/tracker', private: true },
  { label: 'Interactive application board', path: '/tracker/board', private: true },
  { label: 'Add application', path: '/applications/new', private: true },
  { label: 'Profile', path: '/profile', private: true }
]

export default function QuickSearch() {
  const { isAuthenticated } = useAccount()
  const dialog = useRef(null)
  const input = useRef(null)
  const [search, setSearch] = useState('')

  function openSearch() {
    if (dialog.current && !dialog.current.open) {
      setSearch('')
      dialog.current.showModal()
      input.current.focus()
    }
  }

  function closeSearch() {
    dialog.current.close()
  }

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape' && dialog.current?.open) {
        event.preventDefault()
        closeSearch()
        return
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openSearch()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const results = commands.filter(command =>
    (!command.private || isAuthenticated) &&
    command.label.toLowerCase().includes(search.trim().toLowerCase())
  )

  return (
    <>
      <button type="button" onClick={openSearch} aria-keyshortcuts="Control+K Meta+K"
        className="rounded-lg border border-devtrack-border px-3 py-2 text-sm font-semibold hover:bg-devtrack-bg">
        Search <kbd className="ml-1 text-xs text-devtrack-muted">Ctrl K</kbd>
      </button>

      <dialog ref={dialog} aria-labelledby="quick-search-title"
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-devtrack-border bg-devtrack-card p-5 text-slate-900 shadow-xl backdrop:bg-slate-950/60 dark:text-slate-100">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="quick-search-title" className="text-xl font-bold">Quick search</h2>
          <button type="button" onClick={closeSearch} aria-label="Close quick search"
            className="rounded-lg border border-devtrack-border px-3 py-1.5 text-sm">Esc / Close</button>
        </div>
        <label htmlFor="quick-search-input" className="mb-2 block text-sm font-semibold">Find a page</label>
        <input ref={input} id="quick-search-input" type="search" value={search}
          onChange={event => setSearch(event.target.value)} placeholder="Search pages..."
          className="w-full rounded-lg border border-devtrack-border bg-devtrack-bg p-3 focus:outline-none focus:ring-2 focus:ring-teal-700" />
        <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto">
          {results.map(command => (
            <li key={command.path}>
              <Link to={command.path} onClick={closeSearch}
                className="block rounded-lg px-3 py-2 hover:bg-devtrack-bg focus-visible:ring-2 focus-visible:ring-teal-700">
                {command.label}
              </Link>
            </li>
          ))}
        </ul>
        {results.length === 0 && <p role="status" className="mt-3 text-sm text-devtrack-muted">No matching pages.</p>}
      </dialog>
    </>
  )
}
