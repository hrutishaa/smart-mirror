import { useState } from 'react'
import { useStored, defaultReminders } from '../lib/store.js'

export default function Reminders() {
  const [list, setList] = useStored('reminders', defaultReminders)
  const [text, setText] = useState('')
  const add = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setList((l) => [...(l || defaultReminders), { id: Date.now(), text: text.trim(), done: false }])
    setText('')
  }
  const toggle = (id) => setList((l) => l.map((r) => (r.id === id ? { ...r, done: !r.done } : r)))
  const remove = (id) => setList((l) => l.filter((r) => r.id !== id))
  return (
    <div className="text-right" data-widget-ready="reminders">
      <div className="label mb-2">Reminders</div>
      <ul className="space-y-1">
        {list.map((r) => (
          <li key={r.id} className="flex justify-end items-center gap-3 text-lg group">
            <button className="opacity-0 group-hover:opacity-60 text-sm" onClick={() => remove(r.id)} aria-label="Remove">x</button>
            <button onClick={() => toggle(r.id)} className={r.done ? 'line-through dim' : ''}>{r.text}</button>
            <span className={'w-3 h-3 rounded-full border border-white/60 ' + (r.done ? 'bg-white/60' : '')} />
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-2 ml-auto w-56">
        <input className="input text-right text-sm" placeholder="Add a reminder" value={text} onChange={(e) => setText(e.target.value)} />
      </form>
    </div>
  )
}
