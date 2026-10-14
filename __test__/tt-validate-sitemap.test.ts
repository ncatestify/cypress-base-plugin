import { describe, test, expect, vi, beforeEach } from 'vitest'
import { ttValidateSitemap } from '../src/commands/tt-validate-sitemap'
import { sitemapIndex, urlset } from './sitemapFixtures'

const chain = (value: any): any => {
  const promise = Promise.resolve(value)
  return {
    then: (onFulfilled: any, onRejected?: any) => {
      // cy.then(options, callback) form
      if (typeof onFulfilled === 'object') {
        return chain(promise.then(onRejected))
      }
      return onRejected
        ? promise.then(onFulfilled, onRejected)
        : chain(promise.then(onFulfilled))
    }
  }
}

type SitemapResponse = string | { status: number; body?: string }

describe('ttValidateSitemap', () => {
  let requestMock: any
  let fetchMock: any
  let fetchCalls: Array<{ url: string; method: string }>
  let requestCalls: any[]

  const setup = (options: {
    baseUrl?: string
    sitemapResponses?: Record<string, SitemapResponse>
    fetchStatuses?: Record<string, number | { HEAD: number; GET: number }>
    requestStatuses?: Record<string, number>
  }) => {
    const baseUrl = options.baseUrl ?? 'https://site.com'
    requestCalls = []
    fetchCalls = []

    requestMock = vi.fn((requestOptions: any) => {
      requestCalls.push(requestOptions)
      const response = options.sitemapResponses?.[requestOptions.url]
      const resolved =
        typeof response === 'string' ? { status: 200, body: response } : response
      return chain(
        resolved ??
          (options.requestStatuses?.[requestOptions.url] !== undefined
            ? { status: options.requestStatuses[requestOptions.url] }
            : { status: 200, body: urlset([]) })
      )
    })

    fetchMock = vi.fn(async (url: string, init: { method: string }) => {
      fetchCalls.push({ url, method: init.method })
      const configured = options.fetchStatuses?.[url]
      const status =
        typeof configured === 'object' && configured !== null
          ? configured[init.method as 'HEAD' | 'GET']
          : configured
      return { status: status ?? 200 }
    })

    ;(global as any).cy = {
      log: vi.fn(),
      request: requestMock,
      window: () => chain({ fetch: fetchMock }),
      wrap: (value: any) => chain(value)
    }
    ;(global as any).Cypress = { config: vi.fn(() => baseUrl) }
    ;(global as any).expect = (value: any, message?: string) => ({
      to: {
        have: {
          length: (expected: number) => {
            if (value.length !== expected) {
              throw new Error(message ?? 'Length assertion failed')
            }
          }
        }
      }
    })
  }

  beforeEach(() => {
    setup({})
  })

  test('validation only requests the sitemap and yields all URLs', async () => {
    setup({
      sitemapResponses: {
        '/sitemap.xml': urlset(['https://site.com/', 'https://site.com/a/'])
      }
    })

    const urls = await ttValidateSitemap(false, '/sitemap.xml')

    expect(requestMock).toHaveBeenCalledTimes(1)
    expect(fetchCalls).toEqual([])
    expect(urls).toEqual(['https://site.com/', 'https://site.com/a/'])
  })

  test('a number checks only the first N URLs and yields the full list', async () => {
    setup({
      sitemapResponses: {
        '/sitemap.xml': urlset([
          'https://site.com/a/',
          'https://site.com/b/',
          'https://site.com/c/'
        ])
      }
    })

    const urls = await ttValidateSitemap(2)

    expect(fetchCalls.map((call) => call.url)).toEqual([
      'https://site.com/a/',
      'https://site.com/b/'
    ])
    expect(urls).toHaveLength(3)
  })

  test('aggregates all failures into one assertion message', async () => {
    setup({
      sitemapResponses: {
        '/sitemap.xml': urlset([
          'https://site.com/',
          'https://site.com/broken-1/',
          'https://site.com/broken-2/'
        ])
      },
      fetchStatuses: {
        'https://site.com/broken-1/': 404,
        'https://site.com/broken-2/': 500
      }
    })

    await expect(ttValidateSitemap(10)).rejects.toThrow(
      'https://site.com/broken-1/ (404), https://site.com/broken-2/ (500)'
    )
  })

  test('accepts 3xx statuses as valid', async () => {
    setup({
      sitemapResponses: {
        '/sitemap.xml': urlset(['https://site.com/redirected/'])
      },
      fetchStatuses: { 'https://site.com/redirected/': 301 }
    })

    await expect(ttValidateSitemap(5)).resolves.toEqual([
      'https://site.com/redirected/'
    ])
  })

  test('falls back to GET when HEAD is not allowed', async () => {
    setup({
      sitemapResponses: {
        '/sitemap.xml': urlset(['https://site.com/page/'])
      },
      fetchStatuses: { 'https://site.com/page/': { HEAD: 405, GET: 200 } }
    })

    await ttValidateSitemap(5)

    expect(fetchCalls).toEqual([
      { url: 'https://site.com/page/', method: 'HEAD' },
      { url: 'https://site.com/page/', method: 'GET' }
    ])
  })

  test('treats network errors as failures with status 0', async () => {
    setup({
      sitemapResponses: {
        '/sitemap.xml': urlset(['https://site.com/offline/'])
      }
    })
    fetchMock.mockImplementation(async () => {
      throw new Error('Network error')
    })

    await expect(ttValidateSitemap(5)).rejects.toThrow(
      'https://site.com/offline/ (0)'
    )
  })

  test('checks external URLs via cy.request without credentials', async () => {
    setup({
      baseUrl: 'https://user:pass@site.com',
      sitemapResponses: {
        '/sitemap.xml': urlset(['https://external.com/page/'])
      },
      requestStatuses: { 'https://external.com/page/': 200 }
    })

    await ttValidateSitemap(5)

    expect(fetchCalls).toEqual([])
    expect(requestCalls[1]).toEqual(
      expect.objectContaining({
        url: 'https://external.com/page/',
        failOnStatusCode: false
      })
    )
    expect(requestCalls[1].auth).toBeUndefined()
  })

  test('sends basic auth for the sitemap request itself', async () => {
    setup({
      baseUrl: 'https://user:pass@site.com',
      sitemapResponses: { '/sitemap.xml': urlset(['https://site.com/page/']) }
    })

    await ttValidateSitemap()

    expect(requestCalls[0]).toEqual(
      expect.objectContaining({
        url: '/sitemap.xml',
        auth: { username: 'user', password: 'pass' }
      })
    )
  })

  test('resolves child sitemaps of a sitemap index', async () => {
    setup({
      sitemapResponses: {
        '/sitemap.xml': sitemapIndex([
          'https://site.com/sitemap-posts.xml',
          'https://site.com/sitemap-pages.xml'
        ]),
        'https://site.com/sitemap-posts.xml': urlset([
          'https://site.com/blog/post1/'
        ]),
        'https://site.com/sitemap-pages.xml': urlset([
          'https://site.com/impressum/'
        ])
      }
    })

    const urls = await ttValidateSitemap(50)

    expect(requestMock).toHaveBeenCalledTimes(3)
    expect(urls).toEqual(['https://site.com/blog/post1/', 'https://site.com/impressum/'])
  })

  test.each([
    [
      'missing sitemap',
      { '/sitemap.xml': { status: 404 } },
      'Sitemap not found or not readable: /sitemap.xml returned HTTP 404'
    ],
    [
      'invalid sitemap XML',
      {
        '/sitemap.xml':
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
      },
      'Sitemap /sitemap.xml is invalid'
    ],
    [
      'pattern without matches',
      { '/sitemap.xml': urlset(['https://site.com/blog/post1/']) },
      'No sitemap URLs match pattern: shop/*'
    ]
  ])(
    'fails clearly for a %s',
    async (_name, sitemapResponses, message) => {
      setup({ sitemapResponses: sitemapResponses as Record<string, SitemapResponse> })

      const checkStatus = message.includes('pattern') ? 'shop/*' : false
      await expect(ttValidateSitemap(checkStatus)).rejects.toThrow(message)
    }
  )
})
