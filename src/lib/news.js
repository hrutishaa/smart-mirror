import config from '../config.js'

const sample = [
  'City council approves new bike lanes downtown',
  'Researchers build a battery that charges in five minutes',
  'Local library extends weekend hours',
  'Open source project hits ten thousand contributors',
  'Weather service expects a mild winter',
]

export async function getHeadlines() {
  try {
    const r = await fetch(config.newsUrl)
    if (!r.ok) throw new Error(r.status)
    const j = await r.json()
    const items = (j.hits || []).map((h) => h.title).filter(Boolean)
    if (items.length) return { items, source: 'Hacker News' }
  } catch {}
  return { items: sample, source: 'Sample' }
}
