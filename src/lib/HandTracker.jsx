import { useEffect, useRef, useState } from 'react'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.1.1/wasm'
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

// Webcam hand tracking. Index finger tip moves the cursor, a thumb and index
// pinch clicks whatever is under it, a fast horizontal sweep changes page.
export default function HandTracker({ enabled, onSwipe, onStatus, showPreview }) {
  const videoRef = useRef(null)
  const cursorRef = useRef(null)
  const [visible, setVisible] = useState(false)
  const [pinching, setPinching] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let stop = false
    let stream, landmarker, raf
    const pos = { x: innerWidth / 2, y: innerHeight / 2 }
    const trail = []
    let pinched = false
    let lastSwipe = 0
    let lastSeen = 0

    async function start() {
      try {
        onStatus('Starting camera')
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } })
        const video = videoRef.current
        video.srcObject = stream
        await video.play()
        onStatus('Loading hand model')
        const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
        const files = await FilesetResolver.forVisionTasks(WASM)
        landmarker = await HandLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 1,
        })
        if (stop) return
        onStatus('Tracking')
        loop()
      } catch (e) {
        onStatus('Camera unavailable: ' + (e.message || e.name))
      }
    }

    function loop() {
      if (stop) return
      const video = videoRef.current
      if (video.readyState >= 2) {
        const now = performance.now()
        const res = landmarker.detectForVideo(video, now)
        const hand = res.landmarks?.[0]
        if (hand) {
          lastSeen = now
          handle(hand, now)
        } else if (now - lastSeen > 500) {
          setVisible(false)
          trail.length = 0
        }
      }
      raf = requestAnimationFrame(loop)
    }

    function handle(hand, now) {
      const tip = hand[8]
      // Mirror x so moving your hand right moves the cursor right. The active
      // area is the middle of the frame so you don't have to reach the edges.
      const nx = Math.min(1, Math.max(0, (1 - tip.x - 0.15) / 0.7))
      const ny = Math.min(1, Math.max(0, (tip.y - 0.1) / 0.6))
      pos.x += (nx * innerWidth - pos.x) * 0.35
      pos.y += (ny * innerHeight - pos.y) * 0.35
      if (cursorRef.current) cursorRef.current.style.transform = `translate(${pos.x}px, ${pos.y}px)`
      setVisible(true)

      const size = dist(hand[0], hand[9]) || 0.1
      const p = dist(hand[4], hand[8]) / size
      if (!pinched && p < 0.25) {
        pinched = true
        setPinching(true)
        clickAt(pos.x, pos.y)
      } else if (pinched && p > 0.4) {
        pinched = false
        setPinching(false)
      }

      const wx = 1 - hand[0].x
      trail.push({ x: wx, t: now })
      while (trail.length && now - trail[0].t > 350) trail.shift()
      if (!pinched && trail.length > 4 && now - lastSwipe > 1000) {
        const dx = wx - trail[0].x
        if (Math.abs(dx) > 0.3) {
          lastSwipe = now
          trail.length = 0
          onSwipe(dx < 0 ? 'left' : 'right')
        }
      }
    }

    function clickAt(x, y) {
      const el = document.elementFromPoint(x, y)
      if (!el) return
      const target = el.closest('button, a, input, [data-click]') || el
      if (target.tagName === 'INPUT') target.focus()
      else target.click()
    }

    start()
    return () => {
      stop = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
      landmarker?.close()
      setVisible(false)
      onStatus('Off')
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <video
        ref={videoRef}
        playsInline
        muted
        className={showPreview ? 'fixed bottom-4 left-4 w-40 rounded opacity-50 -scale-x-100 z-40' : 'hidden'}
      />
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 z-50 pointer-events-none transition-opacity"
        style={{ opacity: visible ? 1 : 0 }}
      >
        <div
          className={'-ml-4 -mt-4 w-8 h-8 rounded-full border-2 border-white ' + (pinching ? 'bg-white scale-75' : '')}
          style={{ transition: 'transform 0.1s' }}
        />
      </div>
    </>
  )
}
