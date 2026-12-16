"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttValidateNoGoogleServices = void 0;
const googleServices_1 = require("../utils/googleServices");
const ttValidateNoGoogleServices = () => {
    cy.log('ttValidateNoGoogleServices - NCA TESTIFY');
    const found = new Set();
    const collect = (url) => {
        if ((0, googleServices_1.isGoogleService)(url))
            found.add(url);
    };
    // Sees every request, including those of nested iframes
    cy.intercept('**', (req) => {
        collect(req.url);
    });
    cy.reload();
    // eslint-disable-next-line cypress/no-unnecessary-waiting -- grace period catches services embedded by delayed scripts after load
    cy.wait(500);
    // Sees resources served from the browser cache, which are not intercepted
    cy.window().then((win) => {
        win.performance
            .getEntriesByType('resource')
            .forEach((entry) => collect(entry.name));
        if (found.size > 0) {
            throw new Error(`Google services detected (${found.size}):\n${Array.from(found).join('\n')}`);
        }
    });
};
exports.ttValidateNoGoogleServices = ttValidateNoGoogleServices;
