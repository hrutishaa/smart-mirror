import config from '../config.js'
import { load } from './store.js'

let cache = null

function locate() {
  return new Promise((resolve) => {
    const fallback = config.fallbackLocation
    if (!navigator.geolocation) return resolve(fallback)
    const timer = setTimeout(() => resolve(fallback), 4000)
    navigator.geolocation.getCurrentPosition(
      (p) => {
        clearTimeout(timer)
        resolve({ city: '', latitude: p.coords.latitude, longitude: p.coords.longitude })
      },
      () => {
        clearTimeout(timer)
        resolve(fallback)
      },
      { timeout: 3500, maximumAge: 3600000 }
    )
  })
}

export const codes = {
  0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Light snow', 73: 'Snow',
  75: 'Heavy snow', 77: 'Snow grains', 80: 'Showers', 81: 'Showers', 82: 'Heavy showers',
  85: 'Snow showers', 86: 'Snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm',
}

export const icons = {
  0: '\u2600', 1: '\u2600', 2: '\u26C5', 3: '\u2601', 45: '\u2601', 48: '\u2601',
}
export const icon = (c) => icons[c] || (c >= 71 && c <= 86 && c !== 80 && c !== 81 && c !== 82 ? '\u2744' : c >= 95 ? '\u26A1' : '\u2614')

function sample() {
  const today = new Date()
  const days = [0, 1, 2, 3, 4].map((i) => {
    const d = new Date(today)
    d.setDate(d.getDate() + i)
    return { date: d, max: [18, 20, 16, 14, 17][i], min: [9, 11, 8, 6, 9][i], code: [1, 2, 61, 3, 0][i] }
  })
  return { city: config.fallbackLocation.city, temp: 15, feels: 13, code: 1, wind: 11, days, sample: true }
}

export async function getWeather() {
  const unit = load('units', config.units)
  if (cache && cache.unit === unit && Date.now() - cache.at < 15 * 60000) return cache.data
  const loc = await locate()
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}` +
    `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5` +
    `&temperature_unit=${unit}`
  try {
    const r = await fetch(url)
    if (!r.ok) throw new Error(r.status)
    const j = await r.json()
    const data = {
      city: loc.city,
      temp: Math.round(j.current.temperature_2m),
      feels: Math.round(j.current.apparent_temperature),
      code: j.current.weather_code,
      wind: Math.round(j.current.wind_speed_10m),
      days: j.daily.time.map((t, i) => ({
        date: new Date(t + 'T12:00'),
        max: Math.round(j.daily.temperature_2m_max[i]),
        min: Math.round(j.daily.temperature_2m_min[i]),
        code: j.daily.weather_code[i],
      })),
    }
    cache = { at: Date.now(), unit, data }
    return data
  } catch {
    return sample()
  }
}
