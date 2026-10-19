import config from '../config.js'
import widgets from '../widgets/index.js'

export default function Home() {
  return (
    <div
      className="grid h-full gap-8"
      style={{ gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gridTemplateRows: `repeat(${config.rows}, minmax(0, auto))` }}
    >
      {config.widgets.map((w, i) => {
        const Widget = widgets[w.type]
        if (!Widget) return null
        return (
          <section
            key={i}
            data-widget={w.type}
            className="min-w-0"
            style={{ gridColumn: `${w.col} / span ${w.colSpan || 1}`, gridRow: `${w.row} / span ${w.rowSpan || 1}`, alignSelf: w.row === config.rows ? 'end' : 'start' }}
          >
            <Widget {...(w.props || {})} />
          </section>
        )
      })}
    </div>
  )
}
