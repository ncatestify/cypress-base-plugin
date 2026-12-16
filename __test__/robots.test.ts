import { describe, test, expect } from 'vitest'
import { hasNoindex, isBlockedByRobotsTxt } from '../src/utils/robots'

describe('hasNoindex', () => {
  test.each([
    ['noindex', true],
    ['NOINDEX, nofollow', true],
    ['nofollow, noindex', true],
    ['none', true],
    ['googlebot: noindex', true],
    ['index, follow', false],
    ['noimageindex', false],
    ['otherbot: noindex', false],
    ['', false]
  ])('"%s" -> %s', (directives, expected) => {
    expect(hasNoindex(directives)).toBe(expected)
  })
})

describe('isBlockedByRobotsTxt', () => {
  test.each([
    ['blocks everything', 'User-agent: *\nDisallow: /', '/blog', true],
    ['empty disallow', 'User-agent: *\nDisallow:', '/blog', false],
    ['empty file', '', '/blog', false],
    ['other bot', 'User-agent: AhrefsBot\nDisallow: /', '/blog', false],
    [
      'googlebot group wins over *',
      'User-agent: *\nDisallow: /\n\nUser-agent: Googlebot\nDisallow: /admin',
      '/blog',
      false
    ],
    [
      'shared group',
      'User-agent: AhrefsBot\nUser-agent: *\nDisallow: /blog',
      '/blog/post',
      true
    ],
    [
      'longest rule wins',
      'User-agent: *\nDisallow: /blog\nAllow: /blog/public',
      '/blog/public/post',
      false
    ],
    ['wildcard', 'User-agent: *\nDisallow: /*?sort=', '/shop?sort=asc', true],
    ['end marker', 'User-agent: *\nDisallow: /*.pdf$', '/a.pdf?x=1', false],
    ['comment', 'User-agent: * # all\nDisallow: / # no', '/', true]
  ])('%s', (_name, robotsTxt, path, expected) => {
    expect(isBlockedByRobotsTxt(robotsTxt, path)).toBe(expected)
  })
})
