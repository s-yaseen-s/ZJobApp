import React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAccount } from '../context/AccountContext.jsx'

export default function RequireAuth() {
  const { isAuthenticated } = useAccount()
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return <Outlet />
}
