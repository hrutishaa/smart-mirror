// Smoke test: serves dist with vite preview, opens it in headless Chromium,
// checks widgets, page switching and the offline assistant, and saves screenshots.
// Usage: npm run build && npm run check [url]
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'

let url = process.argv[2]
let server
if (!url) {
  server = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], { stdio: 'ignore' })
  url = 'http://localhost:4173/'
  await new Promise((r) => setTimeout(r, 2500))
}

const errors = []
const fail = (m) => { errors.push(m); console.log('FAIL', m) }
const ok = (m) => console.log('ok  ', m)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } })
page.on('console', (m) => m.type() === 'error' && fail('console: ' + m.text()))
page.on('pageerror', (e) => fail('pageerror: ' + e.message))

try {
  const res = await page.goto(url, { waitUntil: 'networkidle' })
  if (res.status() !== 200) fail('status ' + res.status())
  for (const w of ['weather', 'calendar', 'news', 'reminders']) {
    await page.waitForSelector(`[data-widget-ready="${w}"]`, { timeout: 15000 }).then(() => ok('widget ' + w), () => fail('widget ' + w))
  }
  if (await page.locator('text=/Good (morning|afternoon|evening|night)/').count()) ok('greeting')
  else fail('greeting')
  await page.waitForTimeout(800)
  await page.screenshot({ path: 'docs/home.png' })

  await page.keyboard.press('ArrowRight')
  await page.waitForSelector('[data-page="assistant"]').then(() => ok('arrow key to assistant'), () => fail('arrow key'))
  const ask = async (q, re) => {
    await page.fill('input[placeholder="Type a question"]', q)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(1500)
    const last = await page.locator('[data-from="bot"]').last().innerText()
    re.test(last) ? ok(`assistant "${q}" -> ${last}`) : fail(`assistant "${q}" -> ${last}`)
  }
  await ask('what time is it', /It's \d/)
  await ask("what's the weather", /degrees/)
  await ask("what's on my calendar", /Next up/)
  await ask('remind me to buy milk', /added "buy milk"/)
  await ask('tell me a joke', /\w/)
  await page.screenshot({ path: 'docs/assistant.png' })

  await page.click('[data-nav="settings"]')
  await page.waitForSelector('[data-page="settings"]').then(() => ok('nav click to settings'), () => fail('nav click'))
  await page.screenshot({ path: 'docs/settings.png' })

  await page.keyboard.press('1')
  await page.waitForSelector('text=Buy milk').then(() => ok('reminder saved and shown on home'), () => fail('reminder on home'))
} catch (e) {
  fail(e.message)
}
await browser.close()
server?.kill()
console.log(errors.length ? `${errors.length} problem(s)` : 'all good')
process.exit(errors.length ? 1 : 0)
