import React from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import PagePlaceholder from './pages/PagePlaceholder.jsx'
import HomePage from './pages/HomePage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import JobBoard from './pages/JobBoard.jsx'
import JobDetails from './pages/JobDetails.jsx'
import SavedJobs from './pages/SavedJobs.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import ApplicationTracker from './pages/ApplicationTracker.jsx'
import InteractiveBoard from './pages/InteractiveBoard.jsx'
import ApplicationForm from './pages/ApplicationForm.jsx'
import { useSavedJobs } from './context/SavedJobsContext.jsx'

function DashboardPage() {
  const { savedJobs } = useSavedJobs()
  return <Dashboard savedJobIds={savedJobs} />
}

function JobBoardPage() {
  const { savedJobs, toggleSaveJob } = useSavedJobs()
  return <JobBoard savedJobIds={savedJobs} onSave={toggleSaveJob} />
}


function NotFoundPage() {
  return (
    <PagePlaceholder
      title="Page not found"
      description="This route does not exist. Use the navigation to return to a DevTrack page."
    />
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="jobs" element={<JobBoardPage />} />
        <Route path="jobs/:jobId" element={<JobDetails />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<RequireAuth />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="saved-jobs" element={<SavedJobs />} />
          <Route path="tracker" element={<ApplicationTracker />} />
          <Route path="tracker/board" element={<InteractiveBoard />} />
          <Route path="applications/new" element={<ApplicationForm key="new" />} />
          <Route path="applications/:applicationId/edit" element={<ApplicationForm key="edit" />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
