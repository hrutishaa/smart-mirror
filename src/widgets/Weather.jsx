import { useEffect, useState } from 'react'
import { getWeather, codes, icon } from '../lib/weather.js'

export default function Weather() {
  const [w, setW] = useState(null)
  useEffect(() => {
    const run = () => getWeather().then(setW)
    run()
    const t = setInterval(run, 15 * 60000)
    return () => clearInterval(t)
  }, [])
  if (!w) return <div className="dim text-right">Loading weather</div>
  return (
    <div className="text-right" data-widget-ready="weather">
      <div className="label">{w.city || 'Here'}{w.sample ? ' (sample)' : ''}</div>
      <div className="flex justify-end items-center gap-4 mt-1">
        <span className="text-5xl dim">{icon(w.code)}</span>
        <span className="text-7xl font-thin">{w.temp}&deg;</span>
      </div>
      <div className="dim">{codes[w.code]}, feels like {w.feels}&deg;, wind {w.wind} km/h</div>
      <table className="ml-auto mt-3 text-base">
        <tbody>
          {w.days.map((d, i) => (
            <tr key={i} className={i ? '' : 'font-normal'}>
              <td className="pr-4 text-left">{i ? d.date.toLocaleDateString([], { weekday: 'short' }) : 'Today'}</td>
              <td className="pr-4 dim">{icon(d.code)}</td>
              <td className="pr-3 tabular-nums">{d.max}&deg;</td>
              <td className="dim tabular-nums">{d.min}&deg;</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
