import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getEvents, parseIcs } from '../src/lib/calendar.js'
import { save } from '../src/lib/store.js'

const ics = (body) => `BEGIN:VCALENDAR\n${body}\nEND:VCALENDAR\n`

describe('parseIcs', () => {
  it('reads a timed local event', () => {
    const events = parseIcs(
      ics(`BEGIN:VEVENT
SUMMARY:Standup
DTSTART:20260315T093000
END:VEVENT`),
    )
    expect(events).toHaveLength(1)
    expect(events[0].title).toBe('Standup')
    expect(events[0].allDay).toBe(false)
    expect(events[0].start).toEqual(new Date(2026, 2, 15, 9, 30))
  })

  it('reads an all-day event from an 8-digit DTSTART', () => {
    const events = parseIcs(
      ics(`BEGIN:VEVENT
SUMMARY:Holiday
DTSTART;VALUE=DATE:20260315
END:VEVENT`),
    )
    expect(events[0].allDay).toBe(true)
    expect(events[0].start).toEqual(new Date(2026, 2, 15))
  })

  it('reads a UTC DTSTART', () => {
    const events = parseIcs(
      ics(`BEGIN:VEVENT
SUMMARY:Call
DTSTART:20260315T140000Z
END:VEVENT`),
    )
    expect(events[0].start.toISOString()).toBe('2026-03-15T14:00:00.000Z')
  })

  it('accepts CRLF line endings and TZID parameters', () => {
    const text = [
      'BEGIN:VEVENT',
      'SUMMARY:Review',
      'DTSTART;TZID=America/New_York:20260316T150000',
      'END:VEVENT',
    ].join('\r\n')
    const events = parseIcs(text)
    expect(events[0].title).toBe('Review')
    expect(events[0].start).toEqual(new Date(2026, 2, 16, 15, 0))
  })

  it('unfolds lines split with CRLF or LF', () => {
    const crlf = 'BEGIN:VEVENT\r\nSUMMARY:This is a long\r\n  title that was folded\r\nDTSTART:20260315T090000\r\nEND:VEVENT'
    const lf = 'BEGIN:VEVENT\nSUMMARY:This is a long\n  title that was folded\nDTSTART:20260315T090000\nEND:VEVENT'
    expect(parseIcs(crlf)[0].title).toBe('This is a long title that was folded')
    expect(parseIcs(lf)[0].title).toBe('This is a long title that was folded')
  })

  it('unescapes commas and newlines in SUMMARY', () => {
    const events = parseIcs(
      ics(`BEGIN:VEVENT
SUMMARY:Lunch\\, then a walk\\nbring water
DTSTART:20260315T123000
END:VEVENT`),
    )
    expect(events[0].title).toBe('Lunch, then a walk bring water')
  })

  it('skips events that have no DTSTART and ignores text outside VEVENT', () => {
    const events = parseIcs(
      ics(`SUMMARY:Not an event
BEGIN:VEVENT
SUMMARY:No start
END:VEVENT
BEGIN:VEVENT
SUMMARY:Has start
DTSTART:20260315T100000
END:VEVENT`),
    )
    expect(events.map((e) => e.title)).toEqual(['Has start'])
  })
})

describe('getEvents', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 2, 15, 8, 0, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns sample events when no calendar URL is set', async () => {
    const { events, sample } = await getEvents()
    expect(sample).toBe(true)
    expect(events.length).toBeGreaterThan(0)
    expect(events[0].title).toBe('Standup')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('returns sample events when the feed request fails', async () => {
    save('calendarUrl', 'https://example.test/cal.ics')
    fetch.mockRejectedValueOnce(new Error('offline'))
    const { events, sample } = await getEvents()
    expect(sample).toBe(true)
    expect(events.some((e) => e.title === 'Standup')).toBe(true)
  })

  it('returns sample events when the feed response is not ok', async () => {
    save('calendarUrl', 'https://example.test/cal.ics')
    fetch.mockResolvedValueOnce({ ok: false, status: 500, text: async () => '' })
    const { sample } = await getEvents()
    expect(sample).toBe(true)
  })

  it('parses a live feed, drops events before today, sorts, and caps at 6', async () => {
    save('calendarUrl', 'https://example.test/cal.ics')
    const body = ics(
      [
        ['Yesterday', '20260314T090000'],
        ['Late', '20260315T180000'],
        ['Early', '20260315T090000'],
        ['Two', '20260316T100000'],
        ['Three', '20260317T100000'],
        ['Four', '20260318T100000'],
        ['Five', '20260319T100000'],
        ['Six', '20260320T100000'],
        ['Seven', '20260321T100000'],
      ]
        .map(
          ([title, start]) => `BEGIN:VEVENT
SUMMARY:${title}
DTSTART:${start}
END:VEVENT`,
        )
        .join('\n'),
    )
    fetch.mockResolvedValueOnce({ ok: true, text: async () => body })
    const { events, sample } = await getEvents()
    expect(sample).toBe(false)
    expect(events.map((e) => e.title)).toEqual(['Early', 'Late', 'Two', 'Three', 'Four', 'Five'])
  })

  it('falls back to sample events when the feed parses to nothing', async () => {
    save('calendarUrl', 'https://example.test/empty.ics')
    fetch.mockResolvedValueOnce({ ok: true, text: async () => 'BEGIN:VCALENDAR\nEND:VCALENDAR\n' })
    const { events, sample } = await getEvents()
    expect(events.length).toBeGreaterThan(0)
    expect(sample).toBe(true)
  })

  it('keeps a real feed that has events, even if none are upcoming', async () => {
    save('calendarUrl', 'https://example.test/cal.ics')
    fetch.mockResolvedValueOnce({
      ok: true,
      text: async () =>
        ics(`BEGIN:VEVENT
SUMMARY:Old
DTSTART:20260301T090000
END:VEVENT`),
    })
    const { events, sample } = await getEvents()
    expect(sample).toBe(false)
    expect(events).toEqual([])
  })
})
