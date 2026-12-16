import { describe, test, expect } from 'vitest'
import { findRedirectProblem, Hop } from '../src/utils/redirects'

const hops = (...chain: Array<[number, string]>): Hop[] =>
  chain.map(([status, url]) => ({ status, url }))

describe('findRedirectProblem', () => {
  test('accepts http -> https -> page', () => {
    expect(
      findRedirectProblem(
        hops(
          [301, 'http://x.de/'],
          [302, 'https://x.de/'],
          [200, 'https://x.de/de/']
        )
      )
    ).toBeNull()
  })

  test('reports missing redirect', () => {
    expect(findRedirectProblem(hops([200, 'http://x.de/']))).toContain(
      'does not redirect to https'
    )
  })

  test('reports https -> http', () => {
    expect(
      findRedirectProblem(hops([301, 'https://x.de/'], [200, 'http://x.de/']))
    ).toContain('back to http: http://x.de/')
  })

  test('reports a loop', () => {
    expect(
      findRedirectProblem(
        hops([301, 'https://x.de/a'], [301, 'https://x.de/b'])
      )
    ).toContain('does not end')
  })

  test('reports an error at the end', () => {
    expect(
      findRedirectProblem(hops([301, 'http://x.de/'], [500, 'https://x.de/']))
    ).toContain('status 500')
  })
})
