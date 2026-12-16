import { expectFailure } from '../../support/expectFailure'

describe('Anchor Links', () => {
  it('Page without broken anchor links', () => {
    cy.visit('/')
    cy.ttValidateAnchorLinks()
  })

  it('Skips excluded anchors', () => {
    cy.visit('/broken/anchor-links/')
    cy.ttValidateAnchorLinks(['contact'])
  })

  it('Detects: only the anchor without a target', (done) => {
    cy.visit('/broken/anchor-links/')
    expectFailure('Anchor links without a target (1):\n#contact', done)
    cy.ttValidateAnchorLinks()
  })
})
