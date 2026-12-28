export const ttValidateLanguageTag = (language: string = 'de'): void => {
  cy.log('ttValidateLanguageTag - NCA TESTIFY')
  // @ts-ignore - Custom command registered at runtime
  cy.ttEl('html', 'htmlElement').should('have.attr', 'lang')
  // @ts-ignore - Custom command registered at runtime
  cy.ttEl('html', 'htmlElement')
    .invoke('attr', 'lang')
    .then((langTag: string) => {
      const actual = langTag.toLowerCase()
      const expected = language.toLowerCase()
      expect(
        actual === expected || actual.startsWith(`${expected}-`),
        `Expected html lang "${langTag}" to match "${language}"`
      ).to.be.true
    })
}
