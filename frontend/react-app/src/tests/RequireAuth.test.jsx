import React from 'react'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import {
  MemoryRouter,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'

import RequireAuth from '../components/RequireAuth'
import { AccountProvider } from '../context/AccountContext'

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  localStorage.clear()
})

function LoginScreen() {
  const location = useLocation()

  return (
    <div>
      <h1>Login page</h1>
      <p data-testid="previous-location">
        {location.state?.from?.pathname}
      </p>
    </div>
  )
}

function renderProtectedRoute(authenticated = false) {
  if (authenticated) {
    localStorage.setItem(
      'devtrack-auth',
      JSON.stringify({
        email: 'test@example.com',
        fullName: 'Test User',
      }),
    )
  }

  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <AccountProvider>
        <Routes>
          <Route path="/login" element={<LoginScreen />} />

          <Route element={<RequireAuth />}>
            <Route
              path="/dashboard"
              element={<h1>Protected dashboard</h1>}
            />
          </Route>
        </Routes>
      </AccountProvider>
    </MemoryRouter>,
  )
}

describe('RequireAuth component', () => {
  it('redirects unauthenticated users to login', async () => {
    renderProtectedRoute()

    expect(
      await screen.findByRole('heading', { name: 'Login page' })
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Protected dashboard')
    ).not.toBeInTheDocument()
  })

  it('allows authenticated users to access protected routes', () => {
    renderProtectedRoute(true)

    expect(
      screen.getByRole('heading', {
        name: 'Protected dashboard',
      })
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Login page')
    ).not.toBeInTheDocument()
  })

  it('preserves the original protected route after redirect', async () => {
    renderProtectedRoute()

    expect(
      await screen.findByTestId('previous-location')
    ).toHaveTextContent('/dashboard')
  })
})
