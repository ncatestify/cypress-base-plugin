import { expectFailure } from '../../support/expectFailure'

describe('Google Services Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('No Google services detected', () => {
    cy.ttValidateNoGoogleServices()
  })

  it('Detects: Google Fonts on a page', (done) => {
    cy.intercept('https://fonts.googleapis.com/**', { body: '' })
    cy.visit('/broken/google-fonts/')
    expectFailure('fonts.googleapis.com', done)
    cy.ttValidateNoGoogleServices()
  })

  it('Detects: Google Maps on a page', (done) => {
    cy.intercept('https://www.google.com/**', { body: '' })
    cy.visit('/broken/google-maps/')
    expectFailure('google.com/maps', done)
    cy.ttValidateNoGoogleServices()
  })
})
