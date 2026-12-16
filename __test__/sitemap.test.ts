import { describe, test, expect } from 'vitest'
import {
  parseSitemapXml,
  selectSitemapUrls,
  sitemapGlobToRegex,
  sitemapPathOf
} from '../src/utils/sitemap'
import { sitemapIndex, urlset } from './sitemapFixtures'

describe('sitemapGlobToRegex', () => {
  test.each([
    ['blog/post1', 'blog/post1', true],
    ['blog/post1', 'blog/post2', false],
    ['blog/*', 'blog/2024/post1', true],
    ['blog/*', 'impressum', false],
    ['blog/*/edit', 'blog/post1/edit', true],
    ['blog/*/edit', 'blog/post1/view', false],
    ['path.with+specials', 'path.with+specials', true],
    ['path.with+specials', 'pathXwith+specials', false],
    ['Blog/*', 'blog/post1', false],
    ['/blog/*/', 'blog/post1', true],
    ['/', 'blog', false],
    ['/', '', true]
  ])('%s matches %s: %s', (pattern, path, expected) => {
    expect(sitemapGlobToRegex(pattern).test(path)).toBe(expected)
  })
})

describe('sitemapPathOf', () => {
  test.each([
    ['https://site.com/blog/post1/?page=2', '/blog/post1/'],
    ['//site.com/impressum/', '/impressum/'],
    ['/blog/post1?x=1#anchor', '/blog/post1'],
    ['not a url', 'not a url']
  ])('%s -> %s', (url, expected) => {
    expect(sitemapPathOf(url)).toBe(expected)
  })
})

describe('selectSitemapUrls', () => {
  const urls = [
    'https://site.com/',
    'https://site.com/blog/post1/',
    'https://site.com/blog/post2/',
    'https://site.com/impressum/'
  ]

  test.each([
    ['validation only (false)', false, []],
    ['validation only (undefined)', undefined, []],
    ['zero', 0, []],
    ['first 2', 2, urls.slice(0, 2)],
    ['more than total', 50, urls],
    ['wildcard', 'blog/*', urls.slice(1, 3)],
    ['pattern with leading slash', '/impressum', [urls[3]]],
    ['exact path ignores trailing slash', 'blog/post1', [urls[1]]],
    ['no match', 'does-not-exist/*', []]
  ])('%s', (_name, checkStatus, expected) => {
    expect(selectSitemapUrls(urls, checkStatus)).toEqual(expected)
  })
})

describe('parseSitemapXml', () => {
  test('extracts, trims, dedupes and decodes a urlset', () => {
    expect(
      parseSitemapXml(
        urlset([
          ' https://site.com/ ',
          'https://site.com/blog/post1/',
          'https://site.com/blog/post1/',
          'https://site.com/amp?x=1&amp;y=2',
          `https://site.com/it&#39;s-a-&quot;test&quot;`
        ])
      )
    ).toEqual({
      isIndex: false,
      childSitemaps: [],
      pageUrls: [
        'https://site.com/',
        'https://site.com/blog/post1/',
        'https://site.com/amp?x=1&y=2',
        `https://site.com/it's-a-"test"`
      ]
    })
  })

  test('extracts child sitemaps from an index', () => {
    expect(
      parseSitemapXml(
        sitemapIndex([
          'https://site.com/sitemap-posts.xml',
          'https://site.com/sitemap-pages.xml'
        ])
      )
    ).toEqual({
      isIndex: true,
      pageUrls: [],
      childSitemaps: [
        'https://site.com/sitemap-posts.xml',
        'https://site.com/sitemap-pages.xml'
      ]
    })
  })

  test.each([
    [
      'an empty body',
      '',
      'Sitemap is empty'
    ],
    ['whitespace only', '   ', 'Sitemap is empty'],
    [
      'html content',
      '<html><body>404</body></html>',
      'not valid XML'
    ],
    [
      'an unclosed urlset',
      urlset(['https://site.com/']).replace('</urlset>', ''),
      '<urlset> is not closed'
    ],
    [
      'an unclosed sitemapindex',
      sitemapIndex(['https://site.com/sitemap.xml']).replace(
        '</sitemapindex>',
        ''
      ),
      '<sitemapindex> is not closed'
    ],
    ['a urlset without URLs', urlset([]), 'contains no URLs'],
    [
      'an index without children',
      sitemapIndex([]),
      'contains no child sitemaps'
    ]
  ])('throws for %s', (_name, body, message) => {
    expect(() => parseSitemapXml(body)).toThrow(message)
  })
})
