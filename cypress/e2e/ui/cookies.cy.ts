import { expectFailure } from '../../support/expectFailure'

describe('Cookie Tests', () => {
  it('Accept all cookies on "alles" page', () => {
    cy.visit('/alles/')
    cy.ttCookieAllAcceptClick()
  })

  it('Accept all cookies on "alle" page', () => {
    cy.visit('/alle/')
    cy.ttCookieAllAcceptClick()
  })

  it('Detects: cookie banner is missing', (done) => {
    cy.visit('/impressum/')
    expectFailure('No matching string found', done)
    cy.ttCookieAllAcceptClick()
  })
})
