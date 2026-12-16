"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttDetectHttp = void 0;
const httpLinks_1 = require("../utils/httpLinks");
const RESOURCES = [
    'img[src]',
    'script[src]',
    'iframe[src]',
    'source[src]',
    'video[src]',
    'audio[src]',
    'link[rel~="stylesheet"][href]'
].join(', ');
const urlOf = (element) => { var _a, _b; return (_b = (_a = element.getAttribute('src')) !== null && _a !== void 0 ? _a : element.getAttribute('href')) !== null && _b !== void 0 ? _b : ''; };
const ttDetectHttp = () => {
    cy.log('ttDetectHttp - NCA TESTIFY');
    cy.document().then((doc) => {
        const urlsOf = (selector) => Array.from(doc.querySelectorAll(selector)).map(urlOf);
        const findings = [
            ...urlsOf('a[href]')
                .filter(httpLinks_1.isHttpUrl)
                .map((url) => `Link: ${url}`),
            ...(0, httpLinks_1.findMixedContent)(doc.location.protocol, urlsOf(RESOURCES)).map((url) => `Resource: ${url}`)
        ];
        // Menus and footers often repeat the same link
        const insecure = Array.from(new Set(findings));
        if (insecure.length > 0) {
            throw new Error(`URLs without https (${insecure.length}):\n${insecure.join('\n')}`);
        }
    });
};
exports.ttDetectHttp = ttDetectHttp;
