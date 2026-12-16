import { extractAuthForUrl } from '../utils/extractAuth'
import { hasNoindex, isBlockedByRobotsTxt } from '../utils/robots'

const requestOptions = (url: string): Partial<Cypress.RequestOptions> => {
  const options: Partial<Cypress.RequestOptions> = {
    url,
    failOnStatusCode: false
  }
  const auth = extractAuthForUrl(url)
  if (auth) {
    options.auth = auth
  }
  return options
}

export const ttValidateIndexable = (): void => {
  cy.log('ttValidateIndexable - NCA TESTIFY')

  cy.document().then((doc) => {
    const { href, origin, pathname, search } = doc.location

    doc
      .querySelectorAll('meta[name="robots" i], meta[name="googlebot" i]')
      .forEach((meta) => {
        const content = meta.getAttribute('content') ?? ''
        if (hasNoindex(content)) {
          throw new Error(
            `Page is hidden from search engines by a meta tag: ${content}`
          )
        }
      })

    cy.request(requestOptions(href)).then((response) => {
      const header = response.headers['x-robots-tag'] ?? ''
      const values = Array.isArray(header) ? header : [header]
      if (values.some(hasNoindex)) {
        throw new Error(
          `Page is hidden from search engines by the X-Robots-Tag header: ${values.join(', ')}`
        )
      }
    })

    cy.request(requestOptions(`${origin}/robots.txt`)).then((response) => {
      if (response.status !== 200) {
        cy.log('No robots.txt found, nothing is blocked')
        return
      }
      if (isBlockedByRobotsTxt(String(response.body), pathname + search)) {
        throw new Error(`Page is blocked by robots.txt: ${pathname}`)
      }
    })
  })
}
