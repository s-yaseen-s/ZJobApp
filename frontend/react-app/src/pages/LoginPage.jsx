import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAccount } from '../context/AccountContext.jsx'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAccount()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const nextErrors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const submit = (event) => {
    event.preventDefault()
    if (!validate()) return
    login(form.email)
    navigate(location.state?.from?.pathname || '/dashboard', {
      replace: true,
    })
  }

  return (
    <div className="mx-auto max-w-md py-4">
      <div className="mb-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-700 dark:text-teal-300">Welcome back</p>
        <h1 className="mt-2 text-3xl font-bold">Sign in to DevTrack</h1>
        <p className="mt-2 text-devtrack-muted">Keep your job search organized in one place.</p>
      </div>
      <form className="space-y-5 rounded-2xl border border-devtrack-border bg-devtrack-card p-6 shadow-lg sm:p-8" noValidate onSubmit={submit}>
        <div>
          <label className="mb-2 block text-sm font-semibold" htmlFor="login-email">Email address</label>
          <input
            className="w-full rounded-lg border border-devtrack-border bg-white px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 dark:bg-slate-900"
            id="login-email"
            type="email"
            value={form.email}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
          {errors.email && <p className="mt-2 text-sm text-red-700 dark:text-red-300" id="login-email-error">{errors.email}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold" htmlFor="login-password">Password</label>
          <input
            className="w-full rounded-lg border border-devtrack-border bg-white px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 dark:bg-slate-900"
            id="login-password"
            type="password"
            value={form.password}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
          {errors.password && <p className="mt-2 text-sm text-red-700 dark:text-red-300" id="login-password-error">{errors.password}</p>}
        </div>
        <label className="flex items-center gap-2 text-sm text-devtrack-muted">
          <input type="checkbox" checked={form.remember} onChange={(event) => setForm({ ...form, remember: event.target.checked })} />
          Remember me
        </label>
        <button className="w-full rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800" type="submit">Sign in</button>
      </form>
      <p className="mt-6 text-center text-sm text-devtrack-muted">
        New to DevTrack? <Link className="font-semibold text-teal-700 dark:text-teal-300" to="/register">Create an account</Link>
      </p>
    </div>
  )
}
