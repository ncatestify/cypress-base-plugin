"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttValidateIndexable = void 0;
const extractAuth_1 = require("../utils/extractAuth");
const robots_1 = require("../utils/robots");
const requestOptions = (url) => {
    const options = {
        url,
        failOnStatusCode: false
    };
    const auth = (0, extractAuth_1.extractAuthForUrl)(url);
    if (auth) {
        options.auth = auth;
    }
    return options;
};
const ttValidateIndexable = () => {
    cy.log('ttValidateIndexable - NCA TESTIFY');
    cy.document().then((doc) => {
        const { href, origin, pathname, search } = doc.location;
        doc
            .querySelectorAll('meta[name="robots" i], meta[name="googlebot" i]')
            .forEach((meta) => {
            var _a;
            const content = (_a = meta.getAttribute('content')) !== null && _a !== void 0 ? _a : '';
            if ((0, robots_1.hasNoindex)(content)) {
                throw new Error(`Page is hidden from search engines by a meta tag: ${content}`);
            }
        });
        cy.request(requestOptions(href)).then((response) => {
            var _a;
            const header = (_a = response.headers['x-robots-tag']) !== null && _a !== void 0 ? _a : '';
            const values = Array.isArray(header) ? header : [header];
            if (values.some(robots_1.hasNoindex)) {
                throw new Error(`Page is hidden from search engines by the X-Robots-Tag header: ${values.join(', ')}`);
            }
        });
        cy.request(requestOptions(`${origin}/robots.txt`)).then((response) => {
            if (response.status !== 200) {
                cy.log('No robots.txt found, nothing is blocked');
                return;
            }
            if ((0, robots_1.isBlockedByRobotsTxt)(String(response.body), pathname + search)) {
                throw new Error(`Page is blocked by robots.txt: ${pathname}`);
            }
        });
    });
};
exports.ttValidateIndexable = ttValidateIndexable;
