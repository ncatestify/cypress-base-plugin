/**
 * Check mode for sitemap URL validation.
 * - false: validate sitemap structure only, no URL requests
 * - number: check the first N URLs in sitemap order
 * - string: check all URLs whose path matches the glob pattern
 */
export type SitemapCheckStatus = false | number | string

/**
 * Convert a sitemap glob pattern to a regular expression.
 * '*' matches any characters including slashes.
 *
 * @param pattern - Glob pattern like 'blog/*' or '/blog/post1'
 * @returns Regular expression matching normalized URL paths
 */
export const sitemapGlobToRegex = (pattern: string): RegExp => {
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '[\\s\\S]*')
  return new RegExp(`^${normalizeSitemapPath(escaped)}$`)
}

/**
 * Normalize a path or pattern segment for matching:
 * strips a leading slash and a trailing slash so that
 * "blog-slash-star" patterns with or without surrounding
 * slashes behave identically.
 */
const normalizeSitemapPath = (value: string): string => {
  let normalized = value.startsWith('/') ? value.slice(1) : value
  if (normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1)
  }
  return normalized
}

/**
 * Extract the path of a sitemap URL (origin stripped).
 *
 * @param url - Absolute URL or relative path
 * @returns URL path, query and fragment removed
 */
export const sitemapPathOf = (url: string): string => {
  if (url.startsWith('//') || /^https?:\/\//.test(url)) {
    try {
      return new URL(url.startsWith('//') ? `https:${url}` : url).pathname
    } catch {
      return url
    }
  }
  return url.split('?')[0].split('#')[0]
}

/**
 * Select the sitemap URLs to check based on the check mode.
 *
 * @param urls - Deduplicated list of sitemap URLs in document order
 * @param checkStatus - false (none), number (first N) or glob pattern string
 * @returns URLs to request, in sitemap order
 */
export const selectSitemapUrls = (
  urls: string[],
  checkStatus: SitemapCheckStatus
): string[] => {
  if (checkStatus === false || checkStatus === undefined) {
    return []
  }
  if (typeof checkStatus === 'number') {
    return checkStatus <= 0 ? [] : urls.slice(0, checkStatus)
  }
  const patternRegex = sitemapGlobToRegex(checkStatus)
  return urls.filter((url) =>
    patternRegex.test(normalizeSitemapPath(sitemapPathOf(url)))
  )
}

const decodeXmlEntities = (value: string): string => {
  return value
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code))
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

export interface ParsedSitemap {
  pageUrls: string[]
  childSitemaps: string[]
  isIndex: boolean
}

/**
 * Parse sitemap XML and extract page URLs or child sitemaps.
 * Supports urlset and sitemapindex documents, deduplicates entries
 * and preserves document order.
 *
 * @param xml - Raw sitemap XML response body
 * @returns Parsed sitemap with page URLs and child sitemap URLs
 * @throws Error for empty bodies, non-XML content, unclosed root
 *   elements, urlsets without URLs and indexes without children
 */
export const parseSitemapXml = (xml: string): ParsedSitemap => {
  if (typeof xml !== 'string' || xml.trim() === '') {
    throw new Error('Sitemap is empty or not a string')
  }

  if (!/<(\?xml|urlset|sitemapindex)[\s>]/i.test(xml)) {
    throw new Error(
      'Sitemap is not valid XML: no urlset or sitemapindex element found'
    )
  }

  if (/<urlset[\s>]/i.test(xml) && !/<\/urlset>/i.test(xml)) {
    throw new Error('Sitemap is not valid XML: <urlset> is not closed')
  }

  if (
    /<sitemapindex[\s>]/i.test(xml) &&
    !/<\/sitemapindex>/i.test(xml)
  ) {
    throw new Error('Sitemap is not valid XML: <sitemapindex> is not closed')
  }

  const isIndex = /<sitemapindex[\s>]/i.test(xml)

  const pageUrls: string[] = []
  const childSitemaps: string[] = []

  const urlBlocks: string[] = xml.match(/<url>[\s\S]*?<\/url>/gi) ?? []
  urlBlocks.forEach((block) => {
    const loc = block.match(/<loc>\s*([\s\S]*?)\s*<\/loc>/i)
    if (loc) {
      pageUrls.push(decodeXmlEntities(loc[1]))
    }
  })

  const sitemapBlocks: string[] =
    xml.match(/<sitemap>[\s\S]*?<\/sitemap>/gi) ?? []
  sitemapBlocks.forEach((block) => {
    const loc = block.match(/<loc>\s*([\s\S]*?)\s*<\/loc>/i)
    if (loc) {
      childSitemaps.push(decodeXmlEntities(loc[1]))
    }
  })

  if (!isIndex && pageUrls.length === 0) {
    throw new Error('Sitemap contains no URLs')
  }

  if (isIndex && childSitemaps.length === 0) {
    throw new Error('Sitemap index contains no child sitemaps')
  }

  return {
    pageUrls: Array.from(new Set(pageUrls)),
    childSitemaps: Array.from(new Set(childSitemaps)),
    isIndex
  }
}
