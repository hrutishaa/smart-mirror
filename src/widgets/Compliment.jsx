import { useEffect, useState } from 'react'

const lines = {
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

function pickLine() {
  const h = new Date().getHours()
  const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'
  const pool = [...lines[part], ...lines.any]
  return pool[Math.floor(Math.random() * pool.length)]
}

export default function Compliment() {
  const [text, setText] = useState(pickLine)
  useEffect(() => {
    const t = setInterval(() => setText(pickLine()), 60000)
    return () => clearInterval(t)
  }, [])
  return <div key={text} className="text-center text-3xl font-thin fade-in">{text}</div>
}
