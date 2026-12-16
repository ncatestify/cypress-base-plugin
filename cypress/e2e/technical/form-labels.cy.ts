import { expectFailure } from '../../support/expectFailure'

describe('Technical Tests - Form Labels', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('All form elements have associated labels', () => {
    cy.ttValidateFormLabels()
  })

  it('Detects: form labels on a broken page', (done) => {
    cy.visit('/broken/form-labels/')
    expectFailure('unlabelled', done)
    cy.ttValidateFormLabels()
  })
})
