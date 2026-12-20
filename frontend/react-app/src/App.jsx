import React, { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import { useSavedJobs } from './context/SavedJobsContext.jsx'

const PagePlaceholder = lazy(() => import('./pages/PagePlaceholder.jsx'))
const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const JobBoard = lazy(() => import('./pages/JobBoard.jsx'))
const JobDetails = lazy(() => import('./pages/JobDetails.jsx'))
const SavedJobs = lazy(() => import('./pages/SavedJobs.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))
const ApplicationTracker = lazy(() => import('./pages/ApplicationTracker.jsx'))
const InteractiveBoard = lazy(() => import('./pages/InteractiveBoard.jsx'))
const ApplicationForm = lazy(() => import('./pages/ApplicationForm.jsx'))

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
    <Suspense fallback={<p role="status" className="p-6">Loading page...</p>}>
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
    </Suspense>
  )
}
