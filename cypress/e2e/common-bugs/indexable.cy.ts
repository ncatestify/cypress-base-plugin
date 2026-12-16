import { expectFailure } from '../../support/expectFailure'

describe('Indexable', () => {
  it('Page can be indexed', () => {
    cy.visit('/')
    cy.ttValidateIndexable()
  })

  it('Detects: noindex meta tag', (done) => {
    cy.visit('/broken/noindex/')
    expectFailure('by a meta tag: noindex', done)
    cy.ttValidateIndexable()
  })

  it('Detects: noindex header', (done) => {
    cy.visit('/broken/noindex-header')
    expectFailure('by the X-Robots-Tag header: noindex', done)
    cy.ttValidateIndexable()
  })

  it('Detects: page blocked by robots.txt', (done) => {
    cy.visit('/broken/robots-txt/')
    expectFailure('blocked by robots.txt', done)
    cy.ttValidateIndexable()
  })
})
