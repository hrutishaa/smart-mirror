import config from '../config.js'
import { load } from './store.js'

// Minimal .ics reader. Handles folded lines, DTSTART with or without time,
// and UTC times. Recurring rules are ignored.
export function parseIcs(text) {
  const lines = text.replace(/(?:\r\n|\n|\r)[ \t]/g, '').split(/\r?\n/)
  const events = []
  let cur = null
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') cur = {}
    else if (line === 'END:VEVENT') {
      if (cur?.start) events.push(cur)
      cur = null
    } else if (cur) {
      const i = line.indexOf(':')
      const key = line.slice(0, i).split(';')[0]
      const val = line.slice(i + 1)
      if (key === 'SUMMARY') cur.title = val.replace(/\\,/g, ',').replace(/\\n/g, ' ')
      if (key === 'DTSTART') {
        cur.allDay = val.length === 8
        cur.start = parseDate(val)
      }
    }
  }
  return events
}

function parseDate(v) {
  const y = +v.slice(0, 4), m = +v.slice(4, 6) - 1, d = +v.slice(6, 8)
  if (v.length === 8) return new Date(y, m, d)
  const h = +v.slice(9, 11), mi = +v.slice(11, 13)
  return v.endsWith('Z') ? new Date(Date.UTC(y, m, d, h, mi)) : new Date(y, m, d, h, mi)
}

function sample() {
  const at = (days, h, m) => {
    const d = new Date()
    d.setDate(d.getDate() + days)
    d.setHours(h, m, 0, 0)
    return d
  }
  return [
    { title: 'Standup', start: at(0, 9, 30) },
    { title: 'Lunch with Priya', start: at(0, 12, 30) },
    { title: 'Gym', start: at(0, 18, 0) },
    { title: 'Dentist', start: at(1, 10, 0) },
    { title: 'Project review', start: at(2, 15, 0) },
    { title: 'Farmers market', start: at(5, 9, 0) },
  ]
}

export async function getEvents() {
  const url = load('calendarUrl', config.calendarUrl)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  let events = null
  if (url) {
    try {
      const r = await fetch(url)
      if (r.ok) events = parseIcs(await r.text())
    } catch {}
  }
  const live = events && events.length ? events : null
  const list = live || sample().filter((e) => e.start > new Date(Date.now() - 3600000))
  return { events: list.filter((e) => e.start >= now).sort((a, b) => a.start - b.start).slice(0, 6), sample: !live }
}
