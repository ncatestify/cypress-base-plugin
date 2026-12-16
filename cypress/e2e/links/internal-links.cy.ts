import { expectFailure } from '../../support/expectFailure'

describe('Internal Links Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('All internal links are loading', () => {
    cy.ttEveryInternalLinkIsLoading()
  })

  it('All internal links have OK status', () => {
    cy.ttEveryInternalLinkStatusOk()
  })

  it('Invalid path returns 404', () => {
    cy.ttInvalidPath404()
  })

  it('Detects: link to a missing page, status', (done) => {
    cy.visit('/broken/link-page/')
    expectFailure('does-not-exist', done)
    cy.ttEveryInternalLinkStatusOk()
  })

  it('Detects: link to a missing page, loading', (done) => {
    cy.visit('/broken/link-page/')
    expectFailure('does-not-exist', done)
    cy.ttEveryInternalLinkIsLoading()
  })

  it('Detects: link to a missing PDF', (done) => {
    cy.visit('/broken/link-pdf/')
    expectFailure('missing.pdf', done)
    cy.ttEveryInternalLinkStatusOk()
  })
})
