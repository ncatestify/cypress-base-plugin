import { expectFailure } from '../../support/expectFailure'

describe('SEO Tests - Favicon', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('Favicon exists and returns HTTP 200', () => {
    cy.ttValidateFavicon()
  })

  it('Detects: favicon on a broken page', (done) => {
    cy.visit('/broken/empty-head/')
    expectFailure('Favicon should return HTTP 200', done)
    cy.ttValidateFavicon()
  })
})
