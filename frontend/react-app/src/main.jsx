import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '../../src/input.css'
import App from './App.jsx'
import { ApplicationsProvider } from './context/ApplicationsContext.jsx'
import { AccountProvider } from './context/AccountContext.jsx'
import { SavedJobsProvider } from './context/SavedJobsContext.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AccountProvider>
        <SavedJobsProvider>
          <ApplicationsProvider>
            <App />
          </ApplicationsProvider>
        </SavedJobsProvider>
      </AccountProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
