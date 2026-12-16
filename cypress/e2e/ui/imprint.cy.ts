import { expectFailure } from '../../support/expectFailure'

describe('Imprint Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('Imprint link is clickable', () => {
    cy.ttValidateImprintClickable()
  })

  it('Detects: imprint link is missing', (done) => {
    cy.visit('/broken/empty-head/')
    expectFailure('No visible imprint link', done)
    cy.ttValidateImprintClickable()
  })

  it('Detects: imprint link is covered', (done) => {
    cy.visit('/broken/imprint-covered/')
    expectFailure('covered by another element', done)
    cy.ttValidateImprintClickable()
  })
})
