import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import JobCard from '../../frontend/react-app/src/components/JobCard.jsx'

describe('JobCard', () => {
  it('shows job details and links to the matching job page', () => {
    const job = {
      id: 'job-evidence',
      title: 'Frontend Developer',
      company: 'DevTrack Demo',
      location: 'Remote',
      workplaceType: 'Remote',
      employmentType: 'full-time',
      experienceLevel: 'junior',
      salaryRange: '$30k - $45k',
      postedDate: '2026-10-22',
      description: 'Build accessible web applications.',
      skills: ['React'],
    }
    const onSave = vi.fn()

    render(
      <MemoryRouter>
        <JobCard job={job} isSaved={false} onSave={onSave} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: job.title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View Details' })).toHaveAttribute(
      'href',
      '/jobs/job-evidence',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Save job' }))
    expect(onSave).toHaveBeenCalledWith(job.id)
  })
})
