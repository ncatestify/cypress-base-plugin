import { expectFailure } from '../../support/expectFailure'

describe('Image Validation Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('Images have OK response status', () => {
    cy.ttValidateAllImagesResponseStatusOk()
  })

  it('Detects: images on a broken page', (done) => {
    cy.visit('/broken/image/')
    expectFailure('does-not-exist.jpg', done)
    cy.ttValidateAllImagesResponseStatusOk()
  })

  it('Detects: images on a broken subpage', (done) => {
    cy.visit('/broken/image-subpage/')
    expectFailure('does-not-exist.jpg', done)
    cy.ttValidateSubpagesAndImages(1, '.subpages', 1000)
  })
})
