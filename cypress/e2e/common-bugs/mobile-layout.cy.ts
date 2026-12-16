import { expectFailure } from '../../support/expectFailure'

describe('Mobile Layout', () => {
  it('Page fits on a phone', () => {
    cy.visit('/impressum/')
    cy.ttValidateMobileLayout()
  })

  it('Accepts a wide table that scrolls on its own', () => {
    cy.visit('/broken/mobile-scroll-area/')
    cy.ttValidateMobileLayout()
  })

  it('Accepts an element with the full screen width on a long page', () => {
    cy.visit('/broken/mobile-full-width/')
    cy.ttValidateMobileLayout()
  })

  it('Detects: page scrolls sideways', (done) => {
    cy.visit('/broken/mobile-overflow/')
    expectFailure('table.price-list', done)
    cy.ttValidateMobileLayout()
  })
})
