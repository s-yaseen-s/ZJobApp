import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { ThemeProvider, useTheme } from '../../frontend/react-app/src/context/ThemeContext.jsx'

function ThemeControl() {
  const { isDark, toggleTheme } = useTheme()
  return (
    <button type="button" onClick={toggleTheme}>
      {isDark ? 'Dark' : 'Light'}
    </button>
  )
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('persists theme changes and updates the document theme', () => {
    render(
      <ThemeProvider>
        <ThemeControl />
      </ThemeProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Light' }))

    expect(screen.getByRole('button', { name: 'Dark' })).toBeInTheDocument()
    expect(localStorage.getItem('devtrack-theme')).toBe('dark')
    expect(document.documentElement).toHaveClass('dark')
  })
})
