import React from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import PagePlaceholder from './pages/PagePlaceholder.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import ApplicationTracker from './pages/ApplicationTracker.jsx'
import ApplicationForm from './pages/ApplicationForm.jsx'

function JobDetailsPage() {
  return <PagePlaceholder title="Job details" routeParam="jobId" />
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
        <Route path="dashboard" element={<PagePlaceholder title="Dashboard" />} />
        <Route path="jobs" element={<PagePlaceholder title="Job board" />} />
        <Route path="jobs/:jobId" element={<JobDetailsPage />} />
        <Route path="saved-jobs" element={<PagePlaceholder title="Saved jobs" />} />
        <Route path="tracker" element={<ApplicationTracker />} />
        <Route path="applications/new" element={<ApplicationForm key="new" />} />
        <Route path="applications/:applicationId/edit" element={<ApplicationForm key="edit" />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
