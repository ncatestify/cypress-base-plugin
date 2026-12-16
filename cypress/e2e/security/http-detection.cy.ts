import { expectFailure } from '../../support/expectFailure'

describe('HTTP Detection Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('Detect HTTP connections', () => {
    cy.ttDetectHttp()
  })

  it('Detects: HTTP link on a page', (done) => {
    cy.visit('/broken/http-link/')
    expectFailure('http://hotel.example', done)
    cy.ttDetectHttp()
  })
})
