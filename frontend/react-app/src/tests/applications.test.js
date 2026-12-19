
import { describe, it, expect } from 'vitest'
import {
  statuses,
  statusLabel,
} from '../utils/applications'

describe('Application utilities', () => {
  it('contains all six application statuses', () => {
    expect(statuses).toEqual([
      'saved',
      'applied',
      'screening',
      'interview',
      'offer',
      'rejected',
    ])
  })

  it.each([
    ['saved', 'Saved'],
    ['applied', 'Applied'],
    ['screening', 'Screening'],
    ['interview', 'Interview'],
    ['offer', 'Offer'],
    ['rejected', 'Rejected'],
  ])('formats %s as %s', (status, expected) => {
    expect(statusLabel(status)).toBe(expected)
  })
})
