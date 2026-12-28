"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttValidateLanguageTag = void 0;
const ttValidateLanguageTag = (language = 'de') => {
    cy.log('ttValidateLanguageTag - NCA TESTIFY');
    // @ts-ignore - Custom command registered at runtime
    cy.ttEl('html', 'htmlElement').should('have.attr', 'lang');
    // @ts-ignore - Custom command registered at runtime
    cy.ttEl('html', 'htmlElement')
        .invoke('attr', 'lang')
        .then((langTag) => {
        const actual = langTag.toLowerCase();
        const expected = language.toLowerCase();
        expect(actual === expected || actual.startsWith(`${expected}-`), `Expected html lang "${langTag}" to match "${language}"`).to.be.true;
    });
};
exports.ttValidateLanguageTag = ttValidateLanguageTag;
