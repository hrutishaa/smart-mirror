import { useEffect, useState } from 'react'

export const lines = {
  morning: ['Good things are coming today.', 'You slept well, it shows.', 'Coffee first, then the world.'],
  afternoon: ['Halfway there.', 'You are doing better than you think.', 'Take a short walk.'],
  evening: ['You earned a quiet night.', 'Nice work today.', 'Time to slow down.'],
  any: [
    'You look nice today.',
    '"Simplicity is prerequisite for reliability." Edsger Dijkstra',
    '"Well done is better than well said." Benjamin Franklin',
    '"The best way out is always through." Robert Frost',
  ],
}

export function complimentPeriod(hour) {
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

export function complimentPool(hour) {
  return [...lines[complimentPeriod(hour)], ...lines.any]
}

export function pickLine(hour = new Date().getHours(), random = Math.random) {
  const pool = complimentPool(hour)
  return pool[Math.floor(random() * pool.length)]
}

export default function Compliment() {
  const [text, setText] = useState(() => pickLine())
  useEffect(() => {
    const t = setInterval(() => setText(pickLine()), 60000)
    return () => clearInterval(t)
  }, [])
  return <div key={text} className="text-center text-3xl font-thin fade-in">{text}</div>
}
