import React from 'react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAccount } from '../context/AccountContext.jsx'

const navigationLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/jobs', label: 'Job board', end: true },
  { to: '/saved-jobs', label: 'Saved jobs' },
  { to: '/tracker', label: 'Tracker' },
  { to: '/profile', label: 'Profile' },
]

function navLinkClass({ isActive }) {
  return [
    'rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700',
    isActive
      ? 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
  ].join(' ')
}

export default function AppLayout() {
  const { isAuthenticated, logout } = useAccount()
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem('devtrack-theme')
    return savedTheme ? savedTheme === 'dark' : false
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    localStorage.setItem('devtrack-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  return (
    <div className="flex min-h-screen flex-col bg-devtrack-bg text-slate-900 antialiased dark:text-slate-100">
      <a
        className="sr-only z-50 rounded-md bg-white p-3 text-teal-800 focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:ring-2 focus:ring-teal-700"
        href="#main-content"
      >
        Skip to content
      </a>

      <header className="border-b border-devtrack-border bg-devtrack-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700" to="/">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-xl font-black text-white"
            >
              D
            </span>
            <span className="text-xl font-bold tracking-tight">
              Dev<span className="text-teal-700 dark:text-teal-300">Track</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="flex w-full flex-wrap gap-1 sm:w-auto">
            <NavLink className={navLinkClass} end to="/">
              Home
            </NavLink>
            {navigationLinks.map(({ to, label, end }) => (
              <NavLink className={navLinkClass} end={end} key={to} to={to}>
                {label}
              </NavLink>
            ))}
            <button
              type="button"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={isDark}
              className="rounded-lg border border-devtrack-border px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setIsDark((current) => !current)}
            >
              {isDark ? 'Light' : 'Dark'}
            </button>
            {isAuthenticated ? (
              <button
                type="button"
                className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                onClick={logout}
              >
                Sign out
              </button>
            ) : (
              <NavLink className={navLinkClass} to="/login">
                Sign in
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8" id="main-content">
        <Outlet />
      </main>

      <footer className="border-t border-devtrack-border bg-devtrack-card">
        <div className="mx-auto max-w-7xl px-4 py-5 text-sm text-devtrack-muted sm:px-6 lg:px-8">
          DevTrack — keep your next career move in view.
        </div>
      </footer>
    </div>
  )
}
