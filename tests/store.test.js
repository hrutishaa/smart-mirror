import { describe, expect, it } from 'vitest'
import { addReminder, defaultReminders, load, save } from '../src/lib/store.js'

describe('store', () => {
  it('returns the fallback when the key is missing', () => {
    expect(load('units', 'celsius')).toBe('celsius')
  })

  it('round-trips JSON values under the mirror. prefix', () => {
    save('units', 'fahrenheit')
    expect(localStorage.getItem('mirror.units')).toBe('"fahrenheit"')
    expect(load('units', 'celsius')).toBe('fahrenheit')
  })

  it('returns the fallback when stored JSON is invalid', () => {
    localStorage.setItem('mirror.units', '{not json')
    expect(load('units', 'celsius')).toBe('celsius')
  })

  it('keeps stored null instead of the fallback', () => {
    save('name', null)
    expect(load('name', 'Ada')).toBe(null)
  })

  it('adds a reminder on top of the default list when nothing is stored', () => {
    addReminder('Buy milk')
    const list = load('reminders', null)
    expect(list).toHaveLength(defaultReminders.length + 1)
    expect(list.at(-1)).toMatchObject({ text: 'Buy milk', done: false })
    expect(typeof list.at(-1).id).toBe('number')
  })

  it('appends to an existing reminder list, including an empty one', () => {
    save('reminders', [])
    addReminder('Stretch')
    expect(load('reminders', null)).toEqual([
      expect.objectContaining({ text: 'Stretch', done: false }),
    ])
  })
})
