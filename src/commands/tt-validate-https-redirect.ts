import { extractAuthForUrl } from '../utils/extractAuth'
import { findRedirectProblem, Hop, MAX_HOPS } from '../utils/redirects'

const followRedirects = (
  url: string,
  hops: Hop[] = []
): Cypress.Chainable<Hop[]> => {
  const options: Partial<Cypress.RequestOptions> = {
    url,
    followRedirect: false,
    failOnStatusCode: false
  }
  // Credentials must never be sent unencrypted
  const auth = url.startsWith('https:') ? extractAuthForUrl(url) : null
  if (auth) {
    options.auth = auth
  }

  return cy.request(options).then((response) => {
    const chain = [...hops, { url, status: response.status }]
    const location = response.headers.location
    const target = Array.isArray(location) ? location[0] : location

    if (
      response.status >= 300 &&
      response.status < 400 &&
      target &&
      chain.length <= MAX_HOPS
    ) {
      return followRedirects(new URL(target, url).toString(), chain)
    }
    return cy.wrap(chain, { log: false })
  })
}

const validateChain = (start: string): Cypress.Chainable<unknown> =>
  followRedirects(start).then((hops) => {
    const problem = findRedirectProblem(hops)
    if (problem) {
      const steps = hops.map((hop) => `${hop.status} ${hop.url}`).join('\n')
      throw new Error(`HTTPS redirect: ${problem}\n${steps}`)
    }
    return null
  })

export const ttValidateHttpsRedirect = (): void => {
  cy.log('ttValidateHttpsRedirect - NCA TESTIFY')

  const url = new URL(Cypress.config('baseUrl') ?? 'http://localhost')
  if (url.protocol !== 'https:') {
    cy.log('⏭️ Skipped: baseUrl does not use https')
    return
  }

  url.username = ''
  url.password = ''
  validateChain(url.toString())

  if (url.port !== '') {
    cy.log('⏭️ http check skipped: baseUrl uses a custom port')
    return
  }
  url.protocol = 'http:'
  validateChain(url.toString())
}
