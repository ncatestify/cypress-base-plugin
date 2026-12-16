import { expectFailure } from '../../support/expectFailure'

describe('Accessibility Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('Run accessibility tests', () => {
    cy.ttAccessibility()
  })

  it('Detects: accessibility on a broken page', (done) => {
    cy.visit('/broken/accessibility/')
    expectFailure('image-alt', done)
    cy.ttAccessibility()
  })
})
