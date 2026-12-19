import React from 'react'
import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import useJobFilters from '../hooks/useJobFilters'

function renderFilters(initialUrl = '/') {
  function Wrapper({ children }) {
    return (
      <MemoryRouter initialEntries={[initialUrl]}>
        {children}
      </MemoryRouter>
    )
  }

  return renderHook(
    () => ({
      ...useJobFilters(),
      location: useLocation(),
    }),
    { wrapper: Wrapper },
  )
}

describe('useJobFilters hook', () => {
  it('initializes all filters as empty', () => {
    const { result } = renderFilters()

    expect(result.current.filters).toEqual({
      search: '',
      employment: '',
      experience: '',
      workplace: '',
      location: '',
      salary: '',
    })
  })

  it('reads filter values from URL parameters', () => {
    const { result } = renderFilters(
      '/?search=React&employment=full-time&workplace=Remote',
    )

    expect(result.current.filters.search).toBe('React')
    expect(result.current.filters.employment).toBe('full-time')
    expect(result.current.filters.workplace).toBe('Remote')
  })

  it('updates the search filter in the URL', () => {
    const { result } = renderFilters()

    act(() => {
      result.current.setFilters(previous => ({
        ...previous,
        search: 'Developer',
      }))
    })

    expect(result.current.filters.search).toBe('Developer')

    const params = new URLSearchParams(
      result.current.location.search,
    )

    expect(params.get('search')).toBe('Developer')
  })

  it('updates the employment filter', () => {
    const { result } = renderFilters()

    act(() => {
      result.current.setFilters(previous => ({
        ...previous,
        employment: 'full-time',
      }))
    })

    expect(result.current.filters.employment).toBe('full-time')

    const params = new URLSearchParams(
      result.current.location.search,
    )

    expect(params.get('employment')).toBe('full-time')
  })

  it('uses recent as the default sorting option', () => {
    const { result } = renderFilters()

    expect(result.current.sortBy).toBe('recent')
  })

  it('updates sorting in the URL', () => {
    const { result } = renderFilters()

    act(() => {
      result.current.setSortBy('salary')
    })

    expect(result.current.sortBy).toBe('salary')

    const params = new URLSearchParams(
      result.current.location.search,
    )

    expect(params.get('sort')).toBe('salary')
  })

  it('resets all filters and sorting', () => {
    const { result } = renderFilters(
      '/?search=React&employment=full-time&sort=salary',
    )

    act(() => {
      result.current.resetFilters()
    })

    expect(result.current.filters).toEqual({
      search: '',
      employment: '',
      experience: '',
      workplace: '',
      location: '',
      salary: '',
    })

    expect(result.current.sortBy).toBe('recent')
    expect(result.current.location.search).toBe('')
  })

  it('preserves unrelated URL parameters', () => {
    const { result } = renderFilters(
      '/?page=2&search=React',
    )

    act(() => {
      result.current.setFilters(previous => ({
        ...previous,
        search: 'JavaScript',
      }))
    })

    const params = new URLSearchParams(
      result.current.location.search,
    )

    expect(params.get('page')).toBe('2')
    expect(params.get('search')).toBe('JavaScript')

    act(() => {
      result.current.resetFilters()
    })

    const resetParams = new URLSearchParams(
      result.current.location.search,
    )

    expect(resetParams.get('page')).toBe('2')
    expect(resetParams.has('search')).toBe(false)
  })
})
