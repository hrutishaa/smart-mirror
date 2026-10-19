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

export default function Clock() {
  const [now, setNow] = useState(new Date())
  const [name] = useStored('name', config.name)
  const [h24] = useStored('clock24', config.clock24)
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: !h24 })
  const [hm, ampm] = time.split(' ')
  return (
    <div>
      <div className="text-lg dim">{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</div>
      <div className="flex items-baseline gap-3">
        <span className="text-8xl font-thin tracking-tight tabular-nums">{hm}</span>
        {ampm && <span className="text-2xl dim">{ampm}</span>}
        <span className="text-2xl dim tabular-nums">{String(now.getSeconds()).padStart(2, '0')}</span>
      </div>
      <div className="text-2xl mt-2 font-light">{greeting(now.getHours())}{name ? ', ' + name : ''}.</div>
    </div>
  )
}
