"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttValidateHttpsRedirect = void 0;
const extractAuth_1 = require("../utils/extractAuth");
const redirects_1 = require("../utils/redirects");
const followRedirects = (url, hops = []) => {
    const options = {
        url,
        followRedirect: false,
        failOnStatusCode: false
    };
    // Credentials must never be sent unencrypted
    const auth = url.startsWith('https:') ? (0, extractAuth_1.extractAuthForUrl)(url) : null;
    if (auth) {
        options.auth = auth;
    }
    return cy.request(options).then((response) => {
        const chain = [...hops, { url, status: response.status }];
        const location = response.headers.location;
        const target = Array.isArray(location) ? location[0] : location;
        if (response.status >= 300 &&
            response.status < 400 &&
            target &&
            chain.length <= redirects_1.MAX_HOPS) {
            return followRedirects(new URL(target, url).toString(), chain);
        }
        return cy.wrap(chain, { log: false });
    });
};
const validateChain = (start) => followRedirects(start).then((hops) => {
    const problem = (0, redirects_1.findRedirectProblem)(hops);
    if (problem) {
        const steps = hops.map((hop) => `${hop.status} ${hop.url}`).join('\n');
        throw new Error(`HTTPS redirect: ${problem}\n${steps}`);
    }
    return null;
});
const ttValidateHttpsRedirect = () => {
    var _a;
    cy.log('ttValidateHttpsRedirect - NCA TESTIFY');
    const url = new URL((_a = Cypress.config('baseUrl')) !== null && _a !== void 0 ? _a : 'http://localhost');
    if (url.protocol !== 'https:') {
        cy.log('⏭️ Skipped: baseUrl does not use https');
        return;
    }
    url.username = '';
    url.password = '';
    validateChain(url.toString());
    if (url.port !== '') {
        cy.log('⏭️ http check skipped: baseUrl uses a custom port');
        return;
    }
    url.protocol = 'http:';
    validateChain(url.toString());
};
exports.ttValidateHttpsRedirect = ttValidateHttpsRedirect;
