export function speak(text) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.rate = 1
  speechSynthesis.speak(u)
}

export function canListen() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition)
}

export function listen(onText, onEnd) {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!R) return null
  const rec = new R()
  rec.lang = navigator.language || 'en-US'
  rec.interimResults = false
  rec.onresult = (e) => onText(e.results[0][0].transcript)
  rec.onend = onEnd
  rec.onerror = onEnd
  rec.start()
  return rec
}
