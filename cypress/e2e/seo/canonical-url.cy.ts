import { expectFailure } from '../../support/expectFailure'

describe('SEO Tests - Canonical URL', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('Canonical URL exists and is valid', () => {
    cy.ttValidateCanonicalUrl()
  })

  it('Detects: canonical URL on a broken page', (done) => {
    cy.visit('/broken/canonical-home/')
    expectFailure('homepage', done)
    cy.ttValidateCanonicalUrl()
  })
})
