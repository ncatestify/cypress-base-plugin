import { expectFailure } from '../../support/expectFailure'

describe('Error Page', () => {
  it('Unknown path shows a helpful 404 page', () => {
    cy.ttInvalidPath404()
    cy.get('h1').should('have.text', 'Seite nicht gefunden')
  })

  it('Detects: status is not 404', (done) => {
    expectFailure('expected 200 to equal 404', done)
    cy.ttInvalidPath404('/impressum/')
  })

  it('Detects: blank error page', (done) => {
    expectFailure('Error page is blank', done)
    cy.ttInvalidPath404('/broken/blank-404')
  })

  it('Detects: stack trace', (done) => {
    expectFailure('Error page shows a stack trace', done)
    cy.ttInvalidPath404('/broken/stack-trace-404')
  })

  it('Detects: no link back to the website', (done) => {
    expectFailure('Error page has no link back', done)
    cy.ttInvalidPath404('/broken/dead-end-404')
  })
})
