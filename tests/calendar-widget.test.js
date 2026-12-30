import { describe, expect, it } from 'vitest'
import { dayLabel } from '../src/widgets/Calendar.jsx'

describe('dayLabel', () => {
  const today = new Date(2026, 2, 15, 18, 30)

  it('labels today and tomorrow from the calendar date, not the clock time', () => {
    expect(dayLabel(new Date(2026, 2, 15, 9, 0), today)).toBe('Today')
    expect(dayLabel(new Date(2026, 2, 16, 0, 15), today)).toBe('Tomorrow')
  })

  it('uses the weekday name for later days', () => {
    const later = new Date(2026, 2, 18, 10, 0)
    expect(dayLabel(later, today)).toBe(later.toLocaleDateString([], { weekday: 'long' }))
    expect(dayLabel(later, today)).not.toBe('Today')
    expect(dayLabel(later, today)).not.toBe('Tomorrow')
  })

  it('still says Tomorrow across a spring-forward night', () => {
    const saturday = new Date(2026, 2, 7, 22, 0)
    const sunday = new Date(2026, 2, 8, 9, 0)
    expect(dayLabel(sunday, saturday)).toBe('Tomorrow')
  })
})
