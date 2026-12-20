import React from 'react'
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest'
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  MemoryRouter,
  Routes,
  Route,
} from 'react-router-dom'

import ApplicationForm from '../pages/ApplicationForm'
import { api } from '../services/api.js'
import {
  useApplications,
} from '../context/ApplicationsContext.jsx'

vi.mock('../services/api.js', () => ({
  api: {
    get: vi.fn(),
  },
}))

vi.mock('../context/ApplicationsContext.jsx', () => ({
  useApplications: vi.fn(),
}))

const mockJobs = [
  {
    id: 'job-1',
    title: 'Frontend Developer',
    company: 'Google',
  },
  {
    id: 'job-2',
    title: 'Backend Developer',
    company: 'Microsoft',
  },
]

const existingApplication = {
  id: 'app-1',
  jobId: 'job-1',
  jobTitle: 'Frontend Developer',
  company: 'Google',
  dateApplied: '2026-01-01',
  status: 'applied',
  notes: 'Original notes',
  contactEmail: 'test@example.com',
  followUpDate: '',
}

const createApplication = vi.fn()
const updateApplication = vi.fn()

beforeEach(() => {
  vi.resetAllMocks()

  createApplication.mockResolvedValue({})
  updateApplication.mockResolvedValue({})

  useApplications.mockReturnValue({
    createApplication,
    updateApplication,
  })

  api.get.mockImplementation(async path => {
    if (path === '/jobs') return mockJobs

    if (path === '/applications/app-1') {
      return existingApplication
    }

    throw new Error('Unexpected API request')
  })
})

function renderForm(url = '/applications/new') {
  const user = userEvent.setup()

  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route
          path="/applications/new"
          element={<ApplicationForm />}
        />

        <Route
          path="/applications/:applicationId/edit"
          element={<ApplicationForm />}
        />

        <Route
          path="/tracker"
          element={<h1>Application Tracker</h1>}
        />
      </Routes>
    </MemoryRouter>,
  )

  return { user }
}

async function waitForForm() {
  return screen.findByLabelText(/job title/i)
}

async function fillRequiredFields(user) {
  const title = await waitForForm()

  await user.type(title, 'Software Engineer')

  await user.type(
    screen.getByLabelText(/company/i),
    'Test Company',
  )
}

async function submitForm(user) {
  await user.click(
    screen.getByRole('button', {
      name: 'Save application',
    }),
  )
}

describe('ApplicationForm component', () => {
  it('displays the loading state', () => {
    api.get.mockImplementation(
      () => new Promise(() => {})
    )

    renderForm()

    expect(
      screen.getByRole('status')
    ).toHaveTextContent('Loading application form')
  })

  it('renders the application form', async () => {
    renderForm()

    await waitForForm()

    expect(
      screen.getByRole('heading', {
        name: 'Add application',
      })
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/company/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/date applied/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/application status/i)
    ).toHaveValue('applied')

    expect(
      screen.getByLabelText(/contact email/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/follow-up date/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/notes/i)
    ).toBeInTheDocument()
  })

  it('validates required fields', async () => {
    const { user } = renderForm()

    await waitForForm()
    await submitForm(user)

    expect(
      screen.getByText('Enter a job title.')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Enter a company name.')
    ).toBeInTheDocument()

    expect(createApplication).not.toHaveBeenCalled()
  })

  it('rejects future application dates', async () => {
    const { user } = renderForm()

    await fillRequiredFields(user)

    const future = new Date()
    future.setFullYear(future.getFullYear() + 1)

    fireEvent.change(
      screen.getByLabelText(/date applied/i),
      {
        target: {
          value: future.toISOString().slice(0, 10),
        },
      },
    )

    await submitForm(user)

    expect(
      screen.getByText(
        'Application date cannot be in the future.'
      )
    ).toBeInTheDocument()

    expect(createApplication).not.toHaveBeenCalled()
  })

  it('rejects invalid contact email addresses', async () => {
    const { user } = renderForm()

    await fillRequiredFields(user)

    await user.type(
      screen.getByLabelText(/contact email/i),
      'invalid-email',
    )

    await submitForm(user)

    expect(
      screen.getByText('Enter a valid email address.')
    ).toBeInTheDocument()

    expect(createApplication).not.toHaveBeenCalled()
  })

  it('rejects follow-up dates before application dates', async () => {
    const { user } = renderForm()

    await fillRequiredFields(user)

    fireEvent.change(
      screen.getByLabelText(/date applied/i),
      { target: { value: '2026-01-02' } },
    )

    fireEvent.change(
      screen.getByLabelText(/follow-up date/i),
      { target: { value: '2026-01-01' } },
    )

    await submitForm(user)

    expect(
      screen.getByText(
        'Follow-up date cannot be before the application date.'
      )
    ).toBeInTheDocument()

    expect(createApplication).not.toHaveBeenCalled()
  })

  it('populates details when a job is selected', async () => {
    const { user } = renderForm()

    await waitForForm()

    await user.selectOptions(
      screen.getByLabelText(/link a job/i),
      'job-2',
    )

    expect(
      screen.getByLabelText(/job title/i)
    ).toHaveValue('Backend Developer')

    expect(
      screen.getByLabelText(/company/i)
    ).toHaveValue('Microsoft')
  })

  it('populates job details from the URL', async () => {
    renderForm('/applications/new?jobId=job-1')

    await waitForForm()

    expect(
      screen.getByLabelText(/job title/i)
    ).toHaveValue('Frontend Developer')

    expect(
      screen.getByLabelText(/company/i)
    ).toHaveValue('Google')

    expect(
      screen.getByLabelText(/link a job/i)
    ).toHaveValue('job-1')
  })

  it('creates a valid application and navigates to tracker', async () => {
    const { user } = renderForm()

    await fillRequiredFields(user)
    await submitForm(user)

    await waitFor(() => {
      expect(createApplication).toHaveBeenCalledTimes(1)
    })

    expect(createApplication).toHaveBeenCalledWith(
      expect.objectContaining({
        id: expect.any(String),
        jobTitle: 'Software Engineer',
        company: 'Test Company',
        status: 'applied',
      }),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Application Tracker',
      })
    ).toBeInTheDocument()
  })

  it('loads and updates an existing application', async () => {
    const { user } = renderForm(
      '/applications/app-1/edit'
    )

    await waitForForm()

    expect(
      screen.getByRole('heading', {
        name: 'Edit application',
      })
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/job title/i)
    ).toHaveValue('Frontend Developer')

    expect(
      screen.getByLabelText(/notes/i)
    ).toHaveValue('Original notes')

    await user.selectOptions(
      screen.getByLabelText(/application status/i),
      'interview',
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Update application',
      }),
    )

    await waitFor(() => {
      expect(updateApplication).toHaveBeenCalledWith(
        'app-1',
        expect.objectContaining({
          status: 'interview',
        }),
      )
    })

    expect(
      await screen.findByRole('heading', {
        name: 'Application Tracker',
      })
    ).toBeInTheDocument()
  })

  it('handles application submission failure', async () => {
    createApplication.mockRejectedValue(
      new Error('Save failed')
    )

    const { user } = renderForm()

    await fillRequiredFields(user)
    await submitForm(user)

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Could not save the application. Please try again.'
    )

    expect(
      screen.getByRole('button', {
        name: 'Save application',
      })
    ).toBeEnabled()
  })

  it('handles API loading failure', async () => {
    api.get.mockRejectedValue(
      new Error('Unable to load jobs')
    )

    renderForm()

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Unable to load jobs')

    expect(
      screen.getByRole('link', {
        name: 'Back to tracker',
      })
    ).toHaveAttribute('href', '/tracker')
  })
})
