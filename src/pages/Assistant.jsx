import { useEffect, useRef, useState } from 'react'
import { answer } from '../lib/assistant.js'
import { speak, listen, canListen } from '../lib/speech.js'
import { useStored } from '../lib/store.js'

const suggestions = ["What's the weather?", "What's on my calendar?", 'Remind me to buy milk', 'Tell me a joke']

export default function Assistant() {
  const [messages, setMessages] = useState([{ from: 'bot', text: 'Hi. Ask me something, or tap the mic.' }])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [voice] = useStored('voice', true)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(q) {
    q = q.trim()
    if (!q || busy) return
    setText('')
    const history = [...messages, { from: 'me', text: q }]
    setMessages(history)
    setBusy(true)
    const reply = await answer(q, messages)
    setMessages([...history, { from: 'bot', text: reply }])
    setBusy(false)
    if (voice) speak(reply)
  }

  function mic() {
    if (listening) return
    setListening(true)
    listen((t) => send(t), () => setListening(false))
  }

  return (
    <div className="h-full flex flex-col max-w-3xl mx-auto">
      <div className="label mb-6">Assistant</div>
      <div className="flex-1 overflow-y-auto space-y-4 pr-2" data-testid="chat">
        {messages.map((m, i) => (
          <div key={i} className={m.from === 'me' ? 'text-right' : ''}>
            <span className={'inline-block text-2xl ' + (m.from === 'me' ? 'dim' : 'font-light')} data-from={m.from}>
              {m.text}
            </span>
          </div>
        ))}
        {busy && <div className="dim text-2xl">...</div>}
        <div ref={endRef} />
      </div>
      <div className="flex flex-wrap gap-2 my-4">
        {suggestions.map((s) => (
          <button key={s} className="btn" onClick={() => send(s)}>{s}</button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex gap-3 items-center">
        <input className="input text-xl" placeholder="Type a question" value={text} onChange={(e) => setText(e.target.value)} />
        {canListen() && (
          <button type="button" className="btn" onClick={mic}>{listening ? 'Listening' : 'Mic'}</button>
        )}
        <button className="btn">Send</button>
      </form>
    </div>
  )
}
