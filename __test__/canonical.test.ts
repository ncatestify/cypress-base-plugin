import { describe, test, expect } from 'vitest'
import { canonicalPointsToHomepage } from '../src/utils/canonical'

describe('canonicalPointsToHomepage', () => {
  test.each([
    ['/', '/blog/post-1', true],
    ['', '/blog/post-1', true],
    ['/', '/', false],
    ['/blog/post-1', '/blog/post-1', false],
    ['/shoes', '/shoes/red', false]
  ])('canonical "%s" on page "%s" -> %s', (canonical, page, expected) => {
    expect(canonicalPointsToHomepage(canonical, page)).toBe(expected)
  })
})
