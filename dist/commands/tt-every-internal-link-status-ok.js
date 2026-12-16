"use strict";
/// <reference path="../index.d.ts" />
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttEveryInternalLinkStatusOk = void 0;
const ttEveryInternalLinkStatusOk = (minLinksRequired = 1, exclude = []) => {
    return cy.ttGetInternalLinks('', exclude).then((urls) => {
        cy.log('everyInternalLinkStatusOk - NCA TESTIFY');
        cy.wrap(urls).its('length').should('be.gte', minLinksRequired);
        const failedLinks = [];
        urls.forEach((url) => {
            cy.request({
                url,
                failOnStatusCode: false
            }).then((resp) => {
                // Every content type counts: a missing PDF is a broken link, too
                const success = resp.status >= 200 && resp.status < 400;
                cy.log(`${success ? '✅' : '❌'} Testing ${url}: ${resp.status}`);
                if (!success) {
                    failedLinks.push({ url, status: resp.status });
                    cy.log(`⚠️ Link validation failed: ${url} returned ${resp.status}`);
                }
            });
        });
        return cy.then(() => {
            expect(failedLinks).to.have.length(0, `Links with invalid status: ${failedLinks.map((l) => `${l.url} (${l.status})`).join(', ')}`);
            return null;
        });
    });
};
exports.ttEveryInternalLinkStatusOk = ttEveryInternalLinkStatusOk;
