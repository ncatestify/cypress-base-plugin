/// <reference path="../index.d.ts" />

export const ttEveryInternalLinkStatusOk = (
  minLinksRequired: number = 1,
  exclude: string[] = []
): Cypress.Chainable<any> => {
  return cy.ttGetInternalLinks('', exclude).then((urls: string[]) => {
    cy.log('everyInternalLinkStatusOk - NCA TESTIFY')
    cy.wrap(urls).its('length').should('be.gte', minLinksRequired)

    const failedLinks: { url: string; status: number }[] = []

    urls.forEach((url) => {
      cy.request({
        url,
        failOnStatusCode: false
      }).then((resp) => {
        // Every content type counts: a missing PDF is a broken link, too
        const success = resp.status >= 200 && resp.status < 400
        cy.log(`${success ? '✅' : '❌'} Testing ${url}: ${resp.status}`)

        if (!success) {
          failedLinks.push({ url, status: resp.status })
          cy.log(`⚠️ Link validation failed: ${url} returned ${resp.status}`)
        }
      })
    })

    return cy.then(() => {
      expect(failedLinks).to.have.length(
        0,
        `Links with invalid status: ${failedLinks.map((l) => `${l.url} (${l.status})`).join(', ')}`
      )
      return null
    })
  })
}
