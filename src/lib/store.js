import { useEffect, useState } from 'react'

// Tiny localStorage store with change events so widgets stay in sync.
const listeners = new Set()

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem('mirror.' + key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  localStorage.setItem('mirror.' + key, JSON.stringify(value))
  listeners.forEach((fn) => fn(key))
}

export function useStored(key, fallback) {
  const [value, setValue] = useState(() => load(key, fallback))
  useEffect(() => {
    const fn = (k) => k === key && setValue(load(key, fallback))
    listeners.add(fn)
    return () => listeners.delete(fn)
  }, [key])
  return [value, (v) => save(key, typeof v === 'function' ? v(load(key, fallback)) : v)]
}

export function addReminder(text) {
  const list = load('reminders', null) ?? defaultReminders
  save('reminders', [...list, { id: Date.now(), text, done: false }])
}

export const defaultReminders = [
  { id: 1, text: 'Water the plants', done: false },
  { id: 2, text: 'Call the dentist', done: false },
  { id: 3, text: 'Take out recycling', done: true },
]
