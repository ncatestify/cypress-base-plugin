const LOCALE_SEGMENT = /^[a-z]{2}([-_][a-z]{2})?$/i

/**
 * Groups URLs that probably share a page template.
 *
 * @example
 * urlPattern('https://example.com/blog/post-1') // '/blog/*'
 * urlPattern('https://example.com/de/blog/post-1') // '/de/blog/*'
 * urlPattern('https://example.com/contact') // '/*'
 */
export const urlPattern = (url: string): string => {
  const segments = new URL(url, 'http://localhost').pathname
    .split('/')
    .filter(Boolean)
  const locale =
    segments.length > 0 && LOCALE_SEGMENT.test(segments[0])
      ? `/${segments.shift()}`
      : ''

  if (segments.length === 0) return `${locale}/`
  return segments.length === 1 ? `${locale}/*` : `${locale}/${segments[0]}/*`
}

/**
 * Picks links that cover as many page templates as possible: first one link
 * per URL pattern, then the remaining links, both in page order. The main
 * menu usually comes first in page order and is therefore preferred.
 */
export const pickVariedLinks = (links: string[], limit: number): string[] => {
  const seen = new Set<string>()
  const firstOfPattern: string[] = []
  const rest: string[] = []

  links.forEach((link) => {
    const pattern = urlPattern(link)
    if (seen.has(pattern)) {
      rest.push(link)
    } else {
      seen.add(pattern)
      firstOfPattern.push(link)
    }
  })

  return [...firstOfPattern, ...rest].slice(0, limit)
}
