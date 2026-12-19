import React, { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import JobFilters from '../components/JobFilters'

const defaultFilters = {
  search: '',
  employment: '',
  experience: '',
  workplace: '',
  location: '',
  salary: '',
}

function renderFilters(initialFilters = defaultFilters) {
  const onReset = vi.fn()
  const user = userEvent.setup()

  function Wrapper() {
    const [filters, setFilters] = useState(initialFilters)

    return (
      <JobFilters
        filters={filters}
        setFilters={setFilters}
        onReset={() => {
          onReset()
          setFilters(defaultFilters)
        }}
      />
    )
  }

  render(<Wrapper />)

  return { user, onReset }
}

describe('JobFilters component', () => {
  it('renders all filter controls', () => {
    renderFilters()

    expect(
      screen.getByLabelText('Search jobs')
    ).toBeInTheDocument()

    expect(screen.getAllByRole('combobox')).toHaveLength(5)

    expect(
      screen.getByRole('button', { name: 'Reset filters' })
    ).toBeInTheDocument()
  })

  it('updates the search input', async () => {
    const { user } = renderFilters()

    const input = screen.getByLabelText('Search jobs')

    await user.type(input, 'React Developer')

    expect(input).toHaveValue('React Developer')
  })

  it.each([
    ['Employment type', 'full-time'],
    ['Experience level', 'junior'],
    ['Workplace type', 'Remote'],
    ['Location', 'Cairo, Egypt'],
    ['Minimum salary (USD)', '50'],
  ])('updates the %s filter', async (label, value) => {
    const { user } = renderFilters()

    const select = screen.getByLabelText(label)

    await user.selectOptions(select, value)

    expect(select).toHaveValue(value)
  })

  it('resets all selected filters', async () => {
    const { user, onReset } = renderFilters({
      search: 'Developer',
      employment: 'full-time',
      experience: 'junior',
      workplace: 'Remote',
      location: 'Cairo, Egypt',
      salary: '50',
    })

    await user.click(
      screen.getByRole('button', { name: 'Reset filters' })
    )

    expect(onReset).toHaveBeenCalledTimes(1)

    expect(
      screen.getByLabelText('Search jobs')
    ).toHaveValue('')

    screen.getAllByRole('combobox').forEach(select => {
      expect(select).toHaveValue('')
    })
  })
})
