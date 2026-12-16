/// <reference path="../index.d.ts" />

import { isInternal } from '../utils/isInternal'
import { ttOnlyOneH1 } from './tt-only-one-h1'
import { ttValidateTitleTag } from './tt-validate-title-tag'
import { ttValidateMetaDescription } from './tt-validate-meta-description'
import { ttValidateViewportMeta } from './tt-validate-viewport-meta'
import { ttValidateCanonicalUrl } from './tt-validate-canonical-url'
import { ttValidateAllImagesResponseStatusOk } from './tt-validate-all-images-response-status-ok'
import { ttValidateFormLabels } from './tt-validate-form-labels'

const runPageChecks = (url: string): void => {
  ttOnlyOneH1()
  ttValidateTitleTag()
  ttValidateMetaDescription()
  ttValidateViewportMeta()
  ttValidateCanonicalUrl()
  ttValidateAllImagesResponseStatusOk(url)
  ttValidateFormLabels()
}

export const ttValidateSitemapPages = (
  limit: number = 20,
  exclude: string[] = [],
  sitemapPath: string = '/sitemap.xml'
): Cypress.Chainable<any> => {
  cy.log('ttValidateSitemapPages - NCA TESTIFY')

  return cy.ttValidateSitemap(false, sitemapPath).then((urls: string[]) => {
    const pages = urls
      .filter((url) => isInternal(url))
      .filter((url) => !exclude.some((part) => url.includes(part)))
      .slice(0, limit > 0 ? limit : undefined)

    if (pages.length === 0) {
      throw new Error(`No sitemap pages to visit (from ${sitemapPath})`)
    }

    cy.log(`Visiting and validating ${pages.length} of ${urls.length} pages`)

    // eslint-disable-next-line cypress/no-assigning-return-values -- conditional chain composition, the chain itself is returned, not its subject
    let chain: Cypress.Chainable<any> = cy.wrap(null)

    pages.forEach((url) => {
      chain = chain
        .then(() => {
          cy.log(`Page: ${url}`)
          return null
        })
        .then(() => cy.visit(url))
        .then(() => {
          runPageChecks(url)
          return null
        })
    })

    return chain.then(() => pages)
  })
}
