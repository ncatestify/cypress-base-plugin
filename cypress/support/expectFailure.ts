/**
 * Proves that a check detects a broken page: the test only passes when the
 * following command fails with the expected message.
 */
export const expectFailure = (message: string, done: Mocha.Done): void => {
  cy.once('fail', (err: Error) => {
    expect(err.message).to.contain(message)
    done()
  })
}
