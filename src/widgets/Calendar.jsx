import { useEffect, useState } from 'react'
import { getEvents } from '../lib/calendar.js'

export function dayLabel(d, now = new Date()) {
  const t = new Date(now)
  t.setHours(0, 0, 0, 0)
  const diff = Math.round((new Date(d).setHours(0, 0, 0, 0) - t) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  return d.toLocaleDateString([], { weekday: 'long' })
}

export default function Calendar() {
  const [data, setData] = useState(null)
  useEffect(() => {
    const run = () => getEvents().then(setData)
    run()
    const t = setInterval(run, 10 * 60000)
    return () => clearInterval(t)
  }, [])
  if (!data) return null
  let last = ''
  return (
    <div data-widget-ready="calendar">
      <div className="label mb-2">Upcoming{data.sample ? ' (sample)' : ''}</div>
      {data.events.length === 0 && <div className="dim">Nothing planned.</div>}
      {data.events.map((e, i) => {
        const day = dayLabel(e.start)
        const head = day !== last
        last = day
        return (
          <div key={i}>
            {head && <div className="dim text-sm mt-2">{day}</div>}
            <div className="flex gap-3 text-lg">
              <span className="dim tabular-nums w-24 shrink-0 whitespace-nowrap">
                {e.allDay ? 'All day' : e.start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </span>
              <span className="truncate">{e.title}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
