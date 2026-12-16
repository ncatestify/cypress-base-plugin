import { expectFailure } from '../../support/expectFailure'

describe('SEO Meta Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('Meta description exists and is not empty', () => {
    cy.ttValidateMetaDescription()
  })

  it('Title tag exists and is not empty', () => {
    cy.ttValidateTitleTag()
  })

  it('Viewport meta tag exists with width=device-width', () => {
    cy.ttValidateViewportMeta()
  })

  it('Detects: meta description on a broken page', (done) => {
    cy.visit('/broken/empty-head/')
    expectFailure('Meta description should not be empty', done)
    cy.ttValidateMetaDescription()
  })

  it('Detects: title on a broken page', (done) => {
    cy.visit('/broken/empty-head/')
    expectFailure('Title tag should not be empty', done)
    cy.ttValidateTitleTag()
  })

  it('Detects: viewport on a broken page', (done) => {
    cy.visit('/broken/empty-head/')
    expectFailure('width=device-width', done)
    cy.ttValidateViewportMeta()
  })
})
