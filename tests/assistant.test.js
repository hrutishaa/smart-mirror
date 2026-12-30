import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { answer } from '../src/lib/assistant.js'
import { load, save } from '../src/lib/store.js'

describe('assistant', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 2, 15, 15, 4, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('answers the time and date from the clock', async () => {
    await expect(answer('What time is it?')).resolves.toMatch(/^It's /)
    await expect(answer("what's the date")).resolves.toMatch(/^Today is /)
    await expect(answer('what day is it')).resolves.toMatch(/March/)
  })

  it('adds a reminder and lists open ones', async () => {
    await expect(answer('remind me to buy milk')).resolves.toBe(
      'Okay, I added "buy milk" to your reminders.',
    )
    const list = load('reminders', [])
    expect(list.at(-1).text).toBe('Buy milk')

    save(
      'reminders',
      list.map((r) => (r.text === 'Take out recycling' ? r : { ...r, done: r.text !== 'Buy milk' })),
    )
    await expect(answer("what's on my list")).resolves.toBe('You have 1 open: Buy milk.')
  })

  it('strips "to my list" from a reminder and reports an empty list', async () => {
    await answer('add a reminder to water the ferns to my list')
    expect(load('reminders', []).at(-1).text).toBe('Water the ferns')

    save('reminders', [{ id: 1, text: 'Done thing', done: true }])
    await expect(answer('show my reminders')).resolves.toBe('Your list is empty.')
  })

  it('treats reminder phrasing as a command even if it mentions the weather', async () => {
    const reply = await answer('remind me to check the weather')
    expect(reply).toMatch(/added "check the weather"/)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('answers weather questions from the forecast helpers', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          temperature_2m: 15.2,
          apparent_temperature: 13.1,
          weather_code: 1,
          wind_speed_10m: 8,
        },
        daily: {
          time: ['2026-03-15', '2026-03-16'],
          weather_code: [1, 61],
          temperature_2m_max: [18, 12],
          temperature_2m_min: [9, 6],
        },
      }),
    })
    vi.stubGlobal('navigator', { geolocation: undefined })

    await expect(answer("what's the weather")).resolves.toMatch(/15 degrees and mostly clear in New York/)
    await expect(answer('will it rain tomorrow')).resolves.toMatch(
      /Tomorrow looks light rain, with a high of 12 and a low of 6/,
    )
  })

  it('summarises the calendar, news, jokes, greetings and help', async () => {
    await expect(answer("what's on my calendar")).resolves.toMatch(/^Next up is /)
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ hits: [{ title: 'One' }, { title: 'Two' }, { title: 'Three' }, { title: 'Four' }] }),
    })
    await expect(answer('any news')).resolves.toBe('Top stories: One. Two. Three.')

    vi.spyOn(Math, 'random').mockReturnValue(0)
    await expect(answer('tell me a joke')).resolves.toMatch(/mirror a joke/)
    await expect(answer('hello')).resolves.toBe('Hi there.')
    await expect(answer('how do I look')).resolves.toBe('You look great today.')
    await expect(answer('thanks')).resolves.toBe('Any time.')
    await expect(answer('what can you do')).resolves.toMatch(/I am the mirror/)
  })

  it('falls back when nothing matches and no model key is saved', async () => {
    await expect(answer('sing a song')).resolves.toMatch(/don't know that one yet/)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('asks the configured model when no built-in handler matches', async () => {
    save('llmKey', 'sk-test')
    save('llmBase', 'https://llm.example.test/v1/')
    save('llmModel', 'tiny')
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ choices: [{ message: { content: '  Short answer.  ' } }] }),
    })

    await expect(answer('sing a song', [{ from: 'me', text: 'hi' }])).resolves.toBe('Short answer.')
    expect(fetch).toHaveBeenCalledTimes(1)
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('https://llm.example.test/v1/chat/completions')
    expect(options.headers.Authorization).toBe('Bearer sk-test')
    const body = JSON.parse(options.body)
    expect(body.model).toBe('tiny')
    expect(body.messages.at(-1)).toEqual({ role: 'user', content: 'sing a song' })
  })

  it('explains when the model request fails', async () => {
    save('llmKey', 'sk-test')
    fetch.mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) })
    await expect(answer('sing a song')).resolves.toMatch(/could not reach the language model/)
  })
})
