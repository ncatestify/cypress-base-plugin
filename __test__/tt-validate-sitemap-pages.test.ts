import { describe, test, expect, vi, beforeEach } from 'vitest'
import { ttValidateSitemapPages } from '../src/commands/tt-validate-sitemap-pages'
import { ttOnlyOneH1 } from '../src/commands/tt-only-one-h1'
import { ttValidateTitleTag } from '../src/commands/tt-validate-title-tag'
import { ttValidateMetaDescription } from '../src/commands/tt-validate-meta-description'
import { ttValidateViewportMeta } from '../src/commands/tt-validate-viewport-meta'
import { ttValidateCanonicalUrl } from '../src/commands/tt-validate-canonical-url'
import { ttValidateAllImagesResponseStatusOk } from '../src/commands/tt-validate-all-images-response-status-ok'
import { ttValidateFormLabels } from '../src/commands/tt-validate-form-labels'

vi.mock('../src/commands/tt-only-one-h1', () => ({ ttOnlyOneH1: vi.fn() }))
vi.mock('../src/commands/tt-validate-title-tag', () => ({
  ttValidateTitleTag: vi.fn()
}))
vi.mock('../src/commands/tt-validate-meta-description', () => ({
  ttValidateMetaDescription: vi.fn()
}))
vi.mock('../src/commands/tt-validate-viewport-meta', () => ({
  ttValidateViewportMeta: vi.fn()
}))
vi.mock('../src/commands/tt-validate-canonical-url', () => ({
  ttValidateCanonicalUrl: vi.fn()
}))
vi.mock('../src/commands/tt-validate-all-images-response-status-ok', () => ({
  ttValidateAllImagesResponseStatusOk: vi.fn()
}))
vi.mock('../src/commands/tt-validate-form-labels', () => ({
  ttValidateFormLabels: vi.fn()
}))

const chain = (value: any): any => {
  const promise = Promise.resolve(value)
  return {
    then: (onFulfilled: any, onRejected?: any) =>
      onRejected
        ? promise.then(onFulfilled, onRejected)
        : chain(promise.then(onFulfilled))
  }
}

const checkMocks = [
  ttOnlyOneH1,
  ttValidateTitleTag,
  ttValidateMetaDescription,
  ttValidateViewportMeta,
  ttValidateCanonicalUrl,
  ttValidateAllImagesResponseStatusOk,
  ttValidateFormLabels
] as Array<ReturnType<typeof vi.fn>>

describe('ttValidateSitemapPages', () => {
  let sitemapUrls: string[]
  let sitemapArgs: any[]
  let visitedUrls: string[]

  const setup = (urls: string[]) => {
    sitemapUrls = urls
    sitemapArgs = []
    visitedUrls = []
    ;(global as any).cy = {
      log: vi.fn(),
      wrap: (value: any) => chain(value),
      visit: (url: string) => {
        visitedUrls.push(url)
        return chain(null)
      },
      ttValidateSitemap: vi.fn((...args: any[]) => {
        sitemapArgs = args
        return chain(sitemapUrls)
      })
    }
    ;(global as any).Cypress = { config: vi.fn(() => 'https://site.com') }
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  test.each([
    [
      'visits the first N pages in sitemap order',
      ['/', '/a/', '/b/', '/c/'],
      [2, [], '/sitemap.xml'],
      ['/', '/a/']
    ],
    [
      'visits all pages with limit 0',
      ['/', '/a/', '/b/'],
      [0, [], '/sitemap.xml'],
      ['/', '/a/', '/b/']
    ],
    [
      'skips excluded URLs',
      ['/blog/1/', '/blog/2/', '/impressum/'],
      [10, ['blog'], '/sitemap.xml'],
      ['/impressum/']
    ],
    [
      'skips external URLs',
      ['/', 'https://other.com/x/', '/a/'],
      [10, [], '/sitemap.xml'],
      ['/', '/a/']
    ]
  ])('%s', async (_name, urls, args, expected) => {
    setup(urls as string[])

    const pages = await ttValidateSitemapPages(
      ...(args as [number, string[], string])
    )

    expect(visitedUrls).toEqual(expected)
    expect(pages).toEqual(expected)
  })

  test('runs every page check once per visited page', async () => {
    setup(['/', '/a/', '/b/'])

    await ttValidateSitemapPages(2)

    checkMocks.forEach((check) => expect(check).toHaveBeenCalledTimes(2))
    expect(ttValidateAllImagesResponseStatusOk).toHaveBeenCalledWith('/a/')
  })

  test('passes the sitemap path to ttValidateSitemap', async () => {
    setup(['/'])

    await ttValidateSitemapPages(5, [], '/sitemap_index.xml')

    expect(sitemapArgs).toEqual([false, '/sitemap_index.xml'])
  })

  test('fails when no pages remain after filtering', async () => {
    setup(['https://other.com/x/'])

    await expect(ttValidateSitemapPages(5)).rejects.toThrow(
      'No sitemap pages to visit'
    )
  })
})
