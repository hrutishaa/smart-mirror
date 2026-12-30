import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import config from '../src/config.js'
import { save } from '../src/lib/store.js'

const forecast = {
  current: {
    temperature_2m: 15.4,
    apparent_temperature: 13.2,
    weather_code: 2,
    wind_speed_10m: 11.6,
  },
  daily: {
    time: ['2026-03-15', '2026-03-16', '2026-03-17', '2026-03-18', '2026-03-19'],
    weather_code: [2, 61, 3, 0, 71],
    temperature_2m_max: [18.2, 16.1, 14.4, 17.8, 12.2],
    temperature_2m_min: [9.1, 8.4, 6.2, 8.8, 4.1],
  },
}

async function loadWeather() {
  vi.resetModules()
  return import('../src/lib/weather.js')
}

function mockForecast(body = forecast, ok = true) {
  fetch.mockResolvedValue({
    ok,
    status: ok ? 200 : 503,
    json: async () => body,
  })
}

describe('weather helpers', () => {
  it('maps known weather codes and picks icons for rain, snow and storms', async () => {
    const { codes, icon } = await loadWeather()
    expect(codes[0]).toBe('Clear')
    expect(codes[95]).toBe('Thunderstorm')
    expect(icon(0)).toBe('\u2600')
    expect(icon(2)).toBe('\u26C5')
    expect(icon(3)).toBe('\u2601')
    expect(icon(61)).toBe('\u2614')
    expect(icon(71)).toBe('\u2744')
    expect(icon(80)).toBe('\u2614')
    expect(icon(85)).toBe('\u2744')
    expect(icon(95)).toBe('\u26A1')
  })
})

describe('getWeather', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00Z'))
    vi.stubGlobal('navigator', { geolocation: undefined })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('requests the fallback location and maps the Open-Meteo payload', async () => {
    mockForecast()
    const { getWeather } = await loadWeather()
    const data = await getWeather()

    expect(fetch).toHaveBeenCalledTimes(1)
    const url = String(fetch.mock.calls[0][0])
    expect(url).toContain('api.open-meteo.com')
    expect(url).toContain(`latitude=${config.fallbackLocation.latitude}`)
    expect(url).toContain(`longitude=${config.fallbackLocation.longitude}`)
    expect(url).toContain('temperature_unit=celsius')

    expect(data).toMatchObject({
      city: 'New York',
      temp: 15,
      feels: 13,
      code: 2,
      wind: 12,
    })
    expect(data.sample).toBeUndefined()
    expect(data.days).toHaveLength(5)
    expect(data.days[0]).toMatchObject({ max: 18, min: 9, code: 2 })
    expect(data.days[1].date).toEqual(new Date('2026-03-16T12:00'))
  })

  it('uses stored units in the request', async () => {
    save('units', 'fahrenheit')
    mockForecast()
    const { getWeather } = await loadWeather()
    await getWeather()
    expect(String(fetch.mock.calls[0][0])).toContain('temperature_unit=fahrenheit')
  })

  it('returns cached data within 15 minutes and refetches after that', async () => {
    mockForecast()
    const { getWeather } = await loadWeather()
    const first = await getWeather()
    const second = await getWeather()
    expect(second).toBe(first)
    expect(fetch).toHaveBeenCalledTimes(1)

    vi.setSystemTime(new Date('2026-03-15T12:16:00Z'))
    mockForecast({
      ...forecast,
      current: { ...forecast.current, temperature_2m: 20.2 },
    })
    const third = await getWeather()
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(third.temp).toBe(20)
  })

  it('does not reuse the cache after the units change', async () => {
    mockForecast()
    const { getWeather } = await loadWeather()
    await getWeather()
    save('units', 'fahrenheit')
    mockForecast({
      ...forecast,
      current: { ...forecast.current, temperature_2m: 60.4 },
    })
    const data = await getWeather()
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(data.temp).toBe(60)
  })

  it('returns sample data when the request fails or is not ok', async () => {
    fetch.mockRejectedValueOnce(new Error('offline'))
    let weather = await loadWeather()
    let data = await weather.getWeather()
    expect(data.sample).toBe(true)
    expect(data.city).toBe('New York')
    expect(data.days).toHaveLength(5)

    mockForecast(forecast, false)
    weather = await loadWeather()
    data = await weather.getWeather()
    expect(data.sample).toBe(true)
  })

  it('returns sample data when the payload is missing fields', async () => {
    mockForecast({ current: {} })
    const { getWeather } = await loadWeather()
    const data = await getWeather()
    expect(data.sample).toBe(true)
  })

  it('uses coordinates from geolocation when permission is granted', async () => {
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition(success) {
          success({ coords: { latitude: 51.5, longitude: -0.12 } })
        },
      },
    })
    mockForecast()
    const { getWeather } = await loadWeather()
    const data = await getWeather()
    const url = String(fetch.mock.calls[0][0])
    expect(url).toContain('latitude=51.5')
    expect(url).toContain('longitude=-0.12')
    expect(data.city).toBe('')
  })

  it('falls back when geolocation is denied', async () => {
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition(_success, error) {
          error(new Error('denied'))
        },
      },
    })
    mockForecast()
    const { getWeather } = await loadWeather()
    const data = await getWeather()
    expect(data.city).toBe('New York')
    expect(String(fetch.mock.calls[0][0])).toContain(`latitude=${config.fallbackLocation.latitude}`)
  })

  it('falls back when geolocation does not answer within 4 seconds', async () => {
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition() {},
      },
    })
    mockForecast()
    const { getWeather } = await loadWeather()
    const pending = getWeather()
    await vi.advanceTimersByTimeAsync(4000)
    const data = await pending
    expect(data.city).toBe('New York')
  })
})
