import { expectFailure } from '../../support/expectFailure'

describe('SEO Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('Only one H1 element exists', () => {
    cy.ttOnlyOneH1()
  })

  it('Detects: H1 on a broken page', (done) => {
    cy.visit('/broken/h1-twice/')
    expectFailure('to equal 1', done)
    cy.ttOnlyOneH1()
  })
})
