import { expectFailure } from '../../support/expectFailure'

describe('Technical Tests - Console Warnings', () => {
  it('No console warnings on page', () => {
    cy.visit('/')
    cy.ttCheckConsoleWarnings()
  })

  it('Detects: console warnings on a broken page', (done) => {
    cy.visit('/broken/console-warning/')
    expectFailure('Broken fixture: deprecated call', done)
    cy.ttCheckConsoleWarnings()
  })
})
