import { useEffect, useState } from 'react'
import { getHeadlines } from '../lib/news.js'

export default function News() {
  const [news, setNews] = useState(null)
  const [i, setI] = useState(0)
  useEffect(() => {
    const run = () => getHeadlines().then(setNews)
    run()
    const t = setInterval(run, 30 * 60000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    const t = setInterval(() => setI((n) => n + 1), 9000)
    return () => clearInterval(t)
  }, [])
  if (!news) return null
  const item = news.items[i % news.items.length]
  return (
    <div className="text-center" data-widget-ready="news">
      <div className="label">{news.source}</div>
      <div key={item} className="text-xl mt-1 fade-in">{item}</div>
    </div>
  )
}
