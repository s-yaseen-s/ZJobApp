import React, { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import JobFilters from '../../frontend/react-app/src/components/JobFilters.jsx'

const initialFilters = {
  search: '',
  employment: '',
  experience: '',
  workplace: '',
  location: '',
  salary: '',
}

function FilterForm({ onReset }) {
  const [filters, setFilters] = useState(initialFilters)
  return (
    <JobFilters
      filters={filters}
      setFilters={setFilters}
      onReset={onReset}
    />
  )
}

describe('JobFilters', () => {
  it('updates search and select filters and calls reset', () => {
    const onReset = vi.fn()
    render(<FilterForm onReset={onReset} />)

    fireEvent.change(screen.getByLabelText('Search jobs'), {
      target: { value: 'React' },
    })
    fireEvent.change(screen.getByLabelText('Employment type'), {
      target: { value: 'full-time' },
    })

    expect(screen.getByLabelText('Search jobs')).toHaveValue('React')
    expect(screen.getByLabelText('Employment type')).toHaveValue('full-time')

    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(onReset).toHaveBeenCalledOnce()
  })
})
