import React from 'react'
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import useDebouncedValue from '../../frontend/react-app/src/hooks/useDebouncedValue.js'

describe('useDebouncedValue', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('updates only after the latest value remains unchanged for the delay', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 200),
      { initialProps: { value: 'R' } },
    )

    rerender({ value: 'React' })
    act(() => vi.advanceTimersByTime(199))
    expect(result.current).toBe('R')

    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe('React')
  })
})
