import { getWeather, codes } from './weather.js'
import { getEvents } from './calendar.js'
import { addReminder, load, defaultReminders } from './store.js'
import { getHeadlines } from './news.js'

const jokes = [
  'I told my mirror a joke. It just reflected on it.',
  'Why did the scarecrow get promoted? He was outstanding in his field.',
  'I would tell you a UDP joke, but you might not get it.',
  'Parallel lines have so much in common. It is a shame they will never meet.',
]

const fmtTime = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
const fmtDay = (d) => d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
const pick = (a) => a[Math.floor(Math.random() * a.length)]

// Built-in handlers. Each one gets the lowercase text and returns a reply or null.
const handlers = [
  [/(remind me to|add (a )?reminder( to)?|add|remember to) (.+)/, (t, m) => {
    const text = m[4].replace(/ to my (list|reminders)$/, '').trim()
    addReminder(text.charAt(0).toUpperCase() + text.slice(1))
    return `Okay, I added "${text}" to your reminders.`
  }],
  [/what('s| is) the time|what time/, () => `It's ${fmtTime(new Date())}.`],
  [/what('s| is) the date|what day|today's date/, () => `Today is ${fmtDay(new Date())}.`],
  [/weather|temperature|rain|forecast|outside/, async (t) => {
    const w = await getWeather()
    if (/tomorrow/.test(t) && w.days[1]) {
      const d = w.days[1]
      return `Tomorrow looks ${codes[d.code]?.toLowerCase() || 'mixed'}, with a high of ${d.max} and a low of ${d.min}.`
    }
    return `It's ${w.temp} degrees and ${codes[w.code]?.toLowerCase() || 'hard to say'}${w.city ? ' in ' + w.city : ''}. Feels like ${w.feels}.`
  }],
  [/reminders|to ?do|my list/, () => {
    const list = (load('reminders', null) || defaultReminders).filter((r) => !r.done)
    if (!list.length) return 'Your list is empty.'
    return `You have ${list.length} open: ${list.map((r) => r.text).join(', ')}.`
  }],
  [/calendar|schedule|meeting|event|agenda|plans/, async () => {
    const { events } = await getEvents()
    if (!events.length) return 'Nothing on your calendar.'
    const e = events[0]
    return `Next up is ${e.title}, ${fmtDay(e.start)} at ${fmtTime(e.start)}. You have ${events.length} upcoming events.`
  }],
  [/news|headline/, async () => {
    const { items } = await getHeadlines()
    return 'Top stories: ' + items.slice(0, 3).join('. ') + '.'
  }],
  [/joke|funny/, () => pick(jokes)],
  [/how do i look|compliment/, () => pick(['You look great today.', 'Sharp as ever.', 'That outfit works.'])],
  [/who are you|your name|what can you do|help/, () =>
    'I am the mirror. Ask me the time, the weather, your calendar, the news, or tell me to remind you of something.'],
  [/^(hi|hello|hey)\b/, () => pick(['Hi there.', 'Hello.', 'Hey, good to see you.'])],
  [/thank/, () => 'Any time.'],
]

async function askLlm(text, history) {
  const key = load('llmKey', '')
  if (!key) return null
  const base = (load('llmBase', '') || 'https://api.openai.com/v1').replace(/\/$/, '')
  const model = load('llmModel', '') || 'gpt-4o-mini'
  const r = await fetch(base + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: `You are a smart mirror assistant. Keep answers to one or two short sentences. It is ${new Date().toString()}.` },
        ...history.slice(-8).map((m) => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.text })),
        { role: 'user', content: text },
      ],
    }),
  })
  if (!r.ok) throw new Error('LLM request failed: ' + r.status)
  const j = await r.json()
  return j.choices?.[0]?.message?.content?.trim() || null
}

export async function answer(text, history = []) {
  const t = text.toLowerCase().trim()
  for (const [re, fn] of handlers) {
    const m = t.match(re)
    if (m) return fn(t, m)
  }
  try {
    const reply = await askLlm(text, history)
    if (reply) return reply
  } catch (e) {
    return 'I could not reach the language model. Check the key and URL in settings.'
  }
  return "I don't know that one yet. Try asking about the time, weather, calendar, news, or reminders."
}
