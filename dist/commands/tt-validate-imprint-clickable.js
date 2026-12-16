"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttValidateImprintClickable = void 0;
const isInternal_1 = require("../utils/isInternal");
const IMPRINT_TEXT = /impressum|imprint|legal notice/i;
const IMPRINT_PATH = /impressum|imprint|legal/i;
const withoutTrailingSlash = (path) => path.replace(/\/+$/, '');
const ttValidateImprintClickable = () => {
    cy.log('ttValidateImprintClickable - NCA TESTIFY');
    cy.get('body').then(($body) => {
        const links = $body.find('a[href]').toArray();
        const link = links.find((element) => {
            var _a;
            return IMPRINT_TEXT.test((_a = element.textContent) !== null && _a !== void 0 ? _a : '') &&
                Cypress.dom.isVisible(element);
        });
        if (!link) {
            throw new Error('No visible imprint link found');
        }
        const { href, pathname } = link;
        if (!(0, isInternal_1.isInternal)(href)) {
            // Another origin cannot be inspected after the click
            cy.request(href);
            return;
        }
        // Cypress hangs when a click leaves https for http, even if the server
        // redirects back. ttDetectHttp reports such links.
        if (link.ownerDocument.location.protocol === 'https:') {
            link.protocol = 'https:';
        }
        // A new tab cannot be followed by Cypress
        cy.wrap(link).invoke('removeAttr', 'target').click();
        cy.location('pathname').should((path) => {
            const reached = withoutTrailingSlash(path) === withoutTrailingSlash(pathname) ||
                IMPRINT_PATH.test(path);
            expect(reached, `Imprint link ${href} should open, got ${path}`).to.equal(true);
        });
    });
};
exports.ttValidateImprintClickable = ttValidateImprintClickable;
