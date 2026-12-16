import { describe, test, expect } from 'vitest'
import { pickVariedLinks, urlPattern } from '../src/utils/pickVariedLinks'

describe('urlPattern', () => {
  test.each([
    ['https://example.com/', '/'],
    ['https://example.com/contact', '/*'],
    ['https://example.com/contact/', '/*'],
    ['https://example.com/blog/post-1?page=2', '/blog/*'],
    ['https://example.com/blog/2026/12/post-1', '/blog/*'],
    ['https://example.com/de/', '/de/'],
    ['https://example.com/de/blog/post-1', '/de/blog/*'],
    ['https://user:pass@example.com/blog/post-1', '/blog/*']
  ])('%s -> %s', (url, pattern) => {
    expect(urlPattern(url)).toBe(pattern)
  })
})

describe('pickVariedLinks', () => {
  const posts = Array.from({ length: 10 }, (_, i) => `https://x.de/blog/${i}`)

  test('covers every template before repeating one', () => {
    const links = [...posts, 'https://x.de/shop/shoe', 'https://x.de/contact']
    expect(pickVariedLinks(links, 4)).toEqual([
      'https://x.de/blog/0',
      'https://x.de/shop/shoe',
      'https://x.de/contact',
      'https://x.de/blog/1'
    ])
  })

  test('keeps page order and returns all links below the limit', () => {
    const links = ['https://x.de/', 'https://x.de/contact', 'https://x.de/team']
    expect(pickVariedLinks(links, 10)).toEqual(links)
  })
})
