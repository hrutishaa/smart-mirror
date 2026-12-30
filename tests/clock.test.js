import { describe, expect, it } from 'vitest'
import { formatClock, greeting } from '../src/widgets/Clock.jsx'

describe('greeting', () => {
  it('changes with the hour of day', () => {
    expect(greeting(0)).toBe('Good night')
    expect(greeting(4)).toBe('Good night')
    expect(greeting(5)).toBe('Good morning')
    expect(greeting(11)).toBe('Good morning')
    expect(greeting(12)).toBe('Good afternoon')
    expect(greeting(16)).toBe('Good afternoon')
    expect(greeting(17)).toBe('Good evening')
    expect(greeting(21)).toBe('Good evening')
    expect(greeting(22)).toBe('Good night')
  })
})

describe('formatClock', () => {
  const afternoon = new Date(2026, 2, 15, 15, 4, 5)
  const morning = new Date(2026, 2, 15, 9, 4, 5)

  it('formats 12-hour time with minutes, AM/PM and padded seconds', () => {
    const clock = formatClock(afternoon, false)
    expect(clock.hm).toMatch(/3:04/)
    expect(clock.ampm).toMatch(/PM/i)
    expect(clock.seconds).toBe('05')
  })

  it('formats 24-hour time without AM/PM', () => {
    const clock = formatClock(afternoon, true)
    expect(clock.hm).toMatch(/15:04/)
    expect(clock.ampm).toBe('')
    expect(formatClock(morning, true).hm).toMatch(/0?9:04/)
  })
})
