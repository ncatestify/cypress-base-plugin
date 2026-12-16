export interface Hop {
  url: string
  status: number
}

export const MAX_HOPS = 10

const isRedirect = (status: number): boolean => status >= 300 && status < 400

/**
 * Returns what is wrong with a redirect chain that has to end on https,
 * or null if it is fine.
 */
export const findRedirectProblem = (hops: Hop[]): string | null => {
  const last = hops[hops.length - 1]

  const downgrade = hops.find(
    (hop, index) =>
      index > 0 &&
      hop.url.startsWith('http:') &&
      hops[index - 1].url.startsWith('https:')
  )
  if (downgrade) return `https redirects back to http: ${downgrade.url}`
  if (isRedirect(last.status)) return `does not end after ${MAX_HOPS} redirects`
  if (!last.url.startsWith('https:')) return 'http does not redirect to https'
  if (last.status >= 400) return `ends with status ${last.status}`
  return null
}
