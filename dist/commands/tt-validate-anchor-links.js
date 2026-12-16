"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttValidateAnchorLinks = void 0;
const anchorLinks_1 = require("../utils/anchorLinks");
// These links open something with JavaScript instead of jumping to a section
const SCRIPTED = '[role="button"], [onclick], [data-toggle], [data-bs-toggle]';
const ttValidateAnchorLinks = (exclude = []) => {
    cy.log('ttValidateAnchorLinks - NCA TESTIFY');
    cy.document().should((doc) => {
        const { pathname, search, host } = doc.location;
        const broken = Array.from(doc.links)
            .filter((link) => link.host === host &&
            link.pathname === pathname &&
            link.search === search &&
            !link.matches(SCRIPTED) &&
            !exclude.some((part) => link.hash.includes(part)))
            .filter((link) => {
            const id = (0, anchorLinks_1.anchorTargetId)(link.hash);
            return (id !== null &&
                doc.getElementById(id) === null &&
                doc.getElementsByName(id).length === 0);
        })
            .map((link) => { var _a; return `${link.hash} ("${((_a = link.textContent) !== null && _a !== void 0 ? _a : '').trim()}")`; });
        if (broken.length > 0) {
            throw new Error(`Anchor links without a target (${broken.length}):\n${Array.from(new Set(broken)).join('\n')}`);
        }
    });
};
exports.ttValidateAnchorLinks = ttValidateAnchorLinks;
