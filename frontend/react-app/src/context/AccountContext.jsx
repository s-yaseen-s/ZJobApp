import React, { createContext, useContext, useState } from 'react'

const AccountContext = createContext(null)

const emptyProfile = {
  fullName: '',
  professionalTitle: '',
  email: '',
  location: '',
  portfolio: '',
  github: '',
  bio: '',
  targetRole: '',
  experience: '',
  workStyle: [],
  jobAlerts: false,
}

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export function AccountProvider({ children }) {
  const [profile, setProfile] = useState(() => {
    const savedProfile = readStorage('devtrack-profile', {})
    return {
      ...emptyProfile,
      ...savedProfile,
      workStyle: Array.isArray(savedProfile.workStyle) ? savedProfile.workStyle : [],
      jobAlerts: Boolean(savedProfile.jobAlerts),
    }
  })
  const [auth, setAuth] = useState(() =>
    readStorage('devtrack-auth', null),
  )

  const saveProfile = (nextProfile) => {
    setProfile(nextProfile)
    localStorage.setItem('devtrack-profile', JSON.stringify(nextProfile))
  }

  const login = (email, fullName) => {
    const nextAuth = { email, fullName: fullName || profile.fullName || email.split('@')[0] }
    setAuth(nextAuth)
    localStorage.setItem('devtrack-auth', JSON.stringify(nextAuth))
  }

  const register = (account) => {
    const nextProfile = {
      ...profile,
      fullName: account.fullName,
      email: account.email,
    }
    saveProfile(nextProfile)
    login(account.email, account.fullName)
  }

  const logout = () => {
    setAuth(null)
    localStorage.removeItem('devtrack-auth')
  }

  return (
    <AccountContext.Provider
      value={{
        auth,
        profile,
        isAuthenticated: Boolean(auth),
        saveProfile,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AccountContext.Provider>
  )
}

export function useAccount() {
  const context = useContext(AccountContext)
  if (!context) throw new Error('useAccount must be used inside AccountProvider')
  return context
}
