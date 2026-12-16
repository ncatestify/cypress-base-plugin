/// <reference types="cypress" />
/// <reference path="../index.d.ts" />
import { pickVariedLinks } from '../utils/pickVariedLinks'

export const ttEveryInternalLinkIsLoading = (
  limit: number = 10,
  exclude: string[] = []
): void => {
  cy.log('everyInternalLinkIsLoading - NCA TESTIFY')

  cy.ttGetInternalLinks('', exclude).then((internalLinks: string[]) => {
    const linksToValidate = pickVariedLinks(internalLinks, limit)

    cy.log(
      `Found ${internalLinks.length} unique internal links, validating ${linksToValidate.length}`
    )

    linksToValidate.forEach((href) => {
      if (href.includes('.pdf')) {
        cy.log(`Validating PDF: ${href}`)
        cy.request({
          url: href,
          failOnStatusCode: false
        }).then((response) => {
          expect(response.status).to.be.oneOf([200, 301, 302, 307, 308])
        })
      } else {
        cy.visit(href)
        cy.get('body').should('not.be.empty')
        cy.ttValidateAllImagesResponseStatusOk(href)
      }

      cy.clearAllLocalStorage()
    })
  })
}
