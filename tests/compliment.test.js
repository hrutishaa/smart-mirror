import { describe, expect, it } from 'vitest'
import { complimentPeriod, complimentPool, lines, pickLine } from '../src/widgets/Compliment.jsx'

describe('compliment selection', () => {
  it('picks morning, afternoon and evening pools by hour', () => {
    expect(complimentPeriod(0)).toBe('morning')
    expect(complimentPeriod(11)).toBe('morning')
    expect(complimentPeriod(12)).toBe('afternoon')
    expect(complimentPeriod(17)).toBe('afternoon')
    expect(complimentPeriod(18)).toBe('evening')
    expect(complimentPeriod(23)).toBe('evening')
  })

  it('mixes time-of-day lines with the shared lines', () => {
    expect(complimentPool(9)).toEqual([...lines.morning, ...lines.any])
    expect(complimentPool(14)).toEqual([...lines.afternoon, ...lines.any])
    expect(complimentPool(20)).toEqual([...lines.evening, ...lines.any])
  })

  it('selects from the pool for that hour', () => {
    const morning = pickLine(8, () => 0)
    const afternoon = pickLine(13, () => 0)
    const evening = pickLine(21, () => 0)
    expect(morning).toBe(lines.morning[0])
    expect(afternoon).toBe(lines.afternoon[0])
    expect(evening).toBe(lines.evening[0])
    expect(complimentPool(8)).toContain(pickLine(8, () => 0.99))
  })
})
