import { describe, expect, it } from 'vitest'
import config from '../src/config.js'
import widgets from '../src/widgets/index.js'

describe('config', () => {
  it('uses celsius or fahrenheit and a fallback city with coordinates', () => {
    expect(['celsius', 'fahrenheit']).toContain(config.units)
    expect(config.fallbackLocation.city).toBeTruthy()
    expect(config.fallbackLocation.latitude).toBeTypeOf('number')
    expect(config.fallbackLocation.longitude).toBeTypeOf('number')
  })

  it('places every widget on the grid with a registered type', () => {
    expect(config.rows).toBeGreaterThan(0)
    expect(config.widgets.length).toBeGreaterThan(0)
    for (const widget of config.widgets) {
      expect(widgets[widget.type]).toBeTypeOf('function')
      expect(widget.col).toBeGreaterThanOrEqual(1)
      expect(widget.row).toBeGreaterThanOrEqual(1)
      expect(widget.col + (widget.colSpan || 1) - 1).toBeLessThanOrEqual(12)
      expect(widget.row + (widget.rowSpan || 1) - 1).toBeLessThanOrEqual(config.rows)
    }
  })

  it('points news at a feed URL', () => {
    expect(config.newsUrl).toMatch(/^https:\/\//)
  })
})
