import { beforeEach, vi } from 'vitest'

const memory = new Map()

const localStorageMock = {
  getItem(key) {
    return memory.has(key) ? memory.get(key) : null
  },
  setItem(key, value) {
    memory.set(String(key), String(value))
  },
  removeItem(key) {
    memory.delete(key)
  },
  clear() {
    memory.clear()
  },
  key(index) {
    return [...memory.keys()][index] ?? null
  },
  get length() {
    return memory.size
  },
}

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  configurable: true,
  writable: true,
})

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      throw new Error('Network disabled in tests: ' + url)
    }),
  )
})
