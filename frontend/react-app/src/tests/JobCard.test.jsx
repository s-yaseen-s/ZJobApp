import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import JobCard from '../components/JobCard'

const mockJob = {
  id: 'job-test-1',
  title: 'Frontend Developer',
  company: 'Google',
  location: 'Cairo, Egypt',
  workplaceType: 'Hybrid',
  employmentType: 'full-time',
  description: 'Develop modern web applications.',
  skills: ['React', 'JavaScript', 'CSS'],
  experienceLevel: 'junior',
  salaryRange: '$30k - $50k',
  postedDate: '2026-10-20',
}

function renderJobCard(isSaved = false) {
  const onSave = vi.fn()
  const user = userEvent.setup()

  render(
    <MemoryRouter>
      <JobCard
        job={mockJob}
        isSaved={isSaved}
        onSave={onSave}
      />
    </MemoryRouter>,
  )

  return { user, onSave }
}

describe('JobCard component', () => {
  it('renders job and company information', () => {
    renderJobCard()

    expect(
      screen.getByRole('heading', {
        name: 'Frontend Developer',
      })
    ).toBeInTheDocument()

    expect(screen.getByText('Google')).toBeInTheDocument()

    expect(
      screen.getByText('Cairo, Egypt · Hybrid')
    ).toBeInTheDocument()

    expect(
      screen.getByText('full-time')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Develop modern web applications.')
    ).toBeInTheDocument()
  })

  it('renders skills and additional job details', () => {
    renderJobCard()

    mockJob.skills.forEach(skill => {
      expect(screen.getByText(skill)).toBeInTheDocument()
    })

    expect(screen.getByText('junior')).toBeInTheDocument()

    expect(
      screen.getByText('$30k - $50k')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Posted: 2026-10-20')
    ).toBeInTheDocument()
  })

  it('generates the correct job details link', () => {
    renderJobCard()

    expect(
      screen.getByRole('link', { name: 'View Details' })
    ).toHaveAttribute('href', '/jobs/job-test-1')
  })

  it('calls the save callback for an unsaved job', async () => {
    const { user, onSave } = renderJobCard(false)

    const button = screen.getByRole('button', {
      name: 'Save job',
    })

    expect(button).toHaveTextContent('Save Job')

    await user.click(button)

    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith(mockJob.id)
  })

  it('calls the save callback for an already saved job', async () => {
    const { user, onSave } = renderJobCard(true)

    const button = screen.getByRole('button', {
      name: 'Remove saved job',
    })

    expect(button).toHaveTextContent('Remove Saved')

    await user.click(button)

    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith(mockJob.id)
  })
})
