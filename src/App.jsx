import { useCallback, useEffect, useState } from 'react'
import Home from './pages/Home.jsx'
import Assistant from './pages/Assistant.jsx'
import Settings from './pages/Settings.jsx'
import HandTracker from './lib/HandTracker.jsx'

const pages = ['home', 'assistant', 'settings']

export default function App() {
  const [page, setPage] = useState(0)
  const [hands, setHands] = useState(false)
  const [preview, setPreview] = useState(false)
  const [handStatus, setHandStatus] = useState('Off')

  const go = useCallback((dir) => setPage((p) => (p + dir + pages.length) % pages.length), [])
  const onSwipe = useCallback((d) => go(d === 'left' ? 1 : -1), [go])

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (['1', '2', '3'].includes(e.key)) setPage(+e.key - 1)
      else if (e.key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [go])

  return (
    <div className="h-full flex flex-col p-10">
      <main className="flex-1 min-h-0" key={page} data-page={pages[page]}>
        <div className="h-full fade-in">
          {page === 0 && <Home />}
          {page === 1 && <Assistant />}
          {page === 2 && (
            <Settings hands={hands} setHands={setHands} handStatus={handStatus} preview={preview} setPreview={setPreview} />
          )}
        </div>
      </main>
      <nav className="flex justify-center items-center gap-6 pt-6 text-sm">
        <button aria-label="Previous page" className="dim hover:text-white px-2" onClick={() => go(-1)}>&lsaquo;</button>
        {pages.map((p, i) => (
          <button
            key={p}
            data-nav={p}
            onClick={() => setPage(i)}
            className={'capitalize tracking-widest ' + (i === page ? 'text-white' : 'dim hover:text-white')}
          >
            {p}
          </button>
        ))}
        <button aria-label="Next page" className="dim hover:text-white px-2" onClick={() => go(1)}>&rsaquo;</button>
      </nav>
      <HandTracker enabled={hands} onSwipe={onSwipe} onStatus={setHandStatus} showPreview={preview} />
    </div>
  )
}
