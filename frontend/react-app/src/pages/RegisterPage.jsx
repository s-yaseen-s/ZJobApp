import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAccount } from '../context/AccountContext.jsx'

export default function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { register } = useAccount()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const nextErrors = {}
    if (!form.fullName.trim()) nextErrors.fullName = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters.'
    if (form.confirmPassword !== form.password) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const submit = (event) => {
    event.preventDefault()
    if (!validate()) return
    register({ fullName: form.fullName.trim(), email: form.email })
    navigate(location.state?.from?.pathname || '/dashboard', {
      replace: true,
    })
  }

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  return (
    <div className="mx-auto max-w-md py-4">
      <div className="mb-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-700 dark:text-teal-300">Get started</p>
        <h1 className="mt-2 text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-devtrack-muted">Build a clearer, more organized job search with DevTrack.</p>
      </div>
      <form className="space-y-5 rounded-2xl border border-devtrack-border bg-devtrack-card p-6 shadow-lg sm:p-8" noValidate onSubmit={submit}>
        {[
          ['fullName', 'Full name', 'text', 'Your name'],
          ['email', 'Email address', 'email', 'you@example.com'],
          ['password', 'Password', 'password', 'Create a password'],
          ['confirmPassword', 'Confirm password', 'password', 'Enter your password again'],
        ].map(([field, label, type, placeholder]) => (
          <div key={field}>
            <label className="mb-2 block text-sm font-semibold" htmlFor={`register-${field}`}>{label}</label>
            <input
              className="w-full rounded-lg border border-devtrack-border bg-white px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 dark:bg-slate-900"
              id={`register-${field}`}
              type={type}
              placeholder={placeholder}
              value={form[field]}
              aria-describedby={errors[field] ? `register-${field}-error` : undefined}
              onChange={update(field)}
            />
            {errors[field] && <p className="mt-2 text-sm text-red-700 dark:text-red-300" id={`register-${field}-error`}>{errors[field]}</p>}
          </div>
        ))}
        <button className="w-full rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800" type="submit">Create account</button>
      </form>
      <p className="mt-6 text-center text-sm text-devtrack-muted">
        Already have an account? <Link className="font-semibold text-teal-700 dark:text-teal-300" to="/login">Sign in</Link>
      </p>
    </div>
  )
}
