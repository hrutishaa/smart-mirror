import { useEffect, useState } from 'react'
import config from '../config.js'
import { useStored } from '../lib/store.js'

export function greeting(h) {
  if (h < 5) return 'Good night'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  if (h < 22) return 'Good evening'
  return 'Good night'
}

export function formatClock(now, hour24) {
  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: !hour24 })
  const [hm, ampm] = time.trim().split(/\s+/)
  return { hm, ampm: ampm || '', seconds: String(now.getSeconds()).padStart(2, '0') }
}

export default function Clock() {
  const [now, setNow] = useState(new Date())
  const [name] = useStored('name', config.name)
  const [h24] = useStored('clock24', config.clock24)
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const { hm, ampm, seconds } = formatClock(now, h24)
  return (
    <div>
      <div className="text-lg dim">{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</div>
      <div className="flex items-baseline gap-3">
        <span className="text-8xl font-thin tracking-tight tabular-nums">{hm}</span>
        {ampm && <span className="text-2xl dim">{ampm}</span>}
        <span className="text-2xl dim tabular-nums">{seconds}</span>
      </div>
      <div className="text-2xl mt-2 font-light">{greeting(now.getHours())}{name ? ', ' + name : ''}.</div>
    </div>
  )
}
