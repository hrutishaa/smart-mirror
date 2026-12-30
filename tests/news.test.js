import { describe, expect, it } from 'vitest'
import { getHeadlines } from '../src/lib/news.js'
import config from '../src/config.js'

describe('getHeadlines', () => {
  it('returns titles from the Hacker News feed', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        hits: [{ title: 'First story' }, { title: '' }, { title: 'Second story' }, {}],
      }),
    })
    const news = await getHeadlines()
    expect(fetch).toHaveBeenCalledWith(config.newsUrl)
    expect(news).toEqual({ items: ['First story', 'Second story'], source: 'Hacker News' })
  })

  it('falls back to sample headlines when the feed is empty', async () => {
    fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ hits: [] }) })
    const news = await getHeadlines()
    expect(news.source).toBe('Sample')
    expect(news.items.length).toBeGreaterThan(0)
  })

  it('falls back when the request fails or the body is not JSON', async () => {
    fetch.mockRejectedValueOnce(new Error('offline'))
    expect((await getHeadlines()).source).toBe('Sample')

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => {
        throw new Error('invalid json')
      },
    })
    expect((await getHeadlines()).source).toBe('Sample')
  })

  it('falls back when the response is not ok', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({ hits: [{ title: 'Should not be used' }] }),
    })
    const news = await getHeadlines()
    expect(news.source).toBe('Sample')
    expect(news.items).not.toContain('Should not be used')
  })
})
