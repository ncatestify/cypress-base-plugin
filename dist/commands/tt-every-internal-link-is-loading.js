"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttEveryInternalLinkIsLoading = void 0;
/// <reference types="cypress" />
/// <reference path="../index.d.ts" />
const pickVariedLinks_1 = require("../utils/pickVariedLinks");
const ttEveryInternalLinkIsLoading = (limit = 10, exclude = []) => {
    cy.log('everyInternalLinkIsLoading - NCA TESTIFY');
    cy.ttGetInternalLinks('', exclude).then((internalLinks) => {
        const linksToValidate = (0, pickVariedLinks_1.pickVariedLinks)(internalLinks, limit);
        cy.log(`Found ${internalLinks.length} unique internal links, validating ${linksToValidate.length}`);
        linksToValidate.forEach((href) => {
            if (href.includes('.pdf')) {
                cy.log(`Validating PDF: ${href}`);
                cy.request({
                    url: href,
                    failOnStatusCode: false
                }).then((response) => {
                    expect(response.status).to.be.oneOf([200, 301, 302, 307, 308]);
                });
            }
            else {
                cy.visit(href);
                cy.get('body').should('not.be.empty');
                cy.ttValidateAllImagesResponseStatusOk(href);
            }
            cy.clearAllLocalStorage();
        });
    });
};
exports.ttEveryInternalLinkIsLoading = ttEveryInternalLinkIsLoading;
