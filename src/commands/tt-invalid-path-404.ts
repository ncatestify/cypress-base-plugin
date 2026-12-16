import { findErrorPageProblem } from '../utils/errorPage'
import { extractAuth } from '../utils/extractAuth'
import { isInternal } from '../utils/isInternal'

export const ttInvalidPath404 = (
  path: string = '/TESTIFY.invalidUrl'
): void => {
  cy.log('ttInvalidPath404 - NCA TESTIFY')

  const auth = extractAuth(Cypress.config('baseUrl') ?? '')
  const requestOptions: Partial<Cypress.RequestOptions> = {
    url: path,
    failOnStatusCode: false
  }
  if (auth) {
    requestOptions.auth = auth
  }

  cy.request(requestOptions).then((response) => {
    assert.equal(response.status, 404, `Status of ${path}`)

    const contentType = String(response.headers['content-type'])
    if (!contentType.includes('text/html')) {
      throw new Error(`Error page is not an HTML page, got: ${contentType}`)
    }
  })

  // Visited, because single-page apps render their error page in the browser
  cy.visit(path, { failOnStatusCode: false })
  cy.document().should((doc) => {
    const internalLinks = Array.from(doc.links).filter(
      (link) => /^https?:/.test(link.href) && isInternal(link.href)
    )
    const problem = findErrorPageProblem(
      doc.body.innerText,
      internalLinks.length
    )
    if (problem) {
      throw new Error(`Error page ${problem}: ${path}`)
    }
  })
}
