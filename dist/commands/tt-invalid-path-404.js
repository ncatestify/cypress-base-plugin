"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttInvalidPath404 = void 0;
const errorPage_1 = require("../utils/errorPage");
const extractAuth_1 = require("../utils/extractAuth");
const isInternal_1 = require("../utils/isInternal");
const ttInvalidPath404 = (path = '/TESTIFY.invalidUrl') => {
    var _a;
    cy.log('ttInvalidPath404 - NCA TESTIFY');
    const auth = (0, extractAuth_1.extractAuth)((_a = Cypress.config('baseUrl')) !== null && _a !== void 0 ? _a : '');
    const requestOptions = {
        url: path,
        failOnStatusCode: false
    };
    if (auth) {
        requestOptions.auth = auth;
    }
    cy.request(requestOptions).then((response) => {
        assert.equal(response.status, 404, `Status of ${path}`);
        const contentType = String(response.headers['content-type']);
        if (!contentType.includes('text/html')) {
            throw new Error(`Error page is not an HTML page, got: ${contentType}`);
        }
    });
    // Visited, because single-page apps render their error page in the browser
    cy.visit(path, { failOnStatusCode: false });
    cy.document().should((doc) => {
        const internalLinks = Array.from(doc.links).filter((link) => /^https?:/.test(link.href) && (0, isInternal_1.isInternal)(link.href));
        const problem = (0, errorPage_1.findErrorPageProblem)(doc.body.innerText, internalLinks.length);
        if (problem) {
            throw new Error(`Error page ${problem}: ${path}`);
        }
    });
};
exports.ttInvalidPath404 = ttInvalidPath404;
