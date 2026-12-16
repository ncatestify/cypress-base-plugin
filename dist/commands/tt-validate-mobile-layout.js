"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttValidateMobileLayout = void 0;
const TOLERANCE = 1;
const MAX_REPORTED = 5;
const describeElement = (element) => {
    const id = element.id ? `#${element.id}` : '';
    const classes = Array.from(element.classList)
        .map((name) => `.${name}`)
        .join('');
    return `${element.tagName.toLowerCase()}${id}${classes}`;
};
const isClipped = (win, element) => win.getComputedStyle(element).overflowX !== 'visible';
// The browser applies the overflow of <html>, or else of <body>, to the page
const canPageScrollSideways = (win) => {
    const { documentElement, body } = win.document;
    const root = win.getComputedStyle(documentElement).overflowX;
    const overflow = root === 'visible' ? win.getComputedStyle(body).overflowX : root;
    return !['hidden', 'clip'].includes(overflow);
};
const findProtrudingElements = (win) => {
    const pageWidth = win.document.documentElement.clientWidth;
    const found = [];
    const search = (parent) => {
        Array.from(parent.children).forEach((element) => {
            if (win.getComputedStyle(element).position === 'fixed')
                return;
            if (element.getBoundingClientRect().right > pageWidth + TOLERANCE) {
                // Its children stick out because of it, so they are not reported
                found.push(describeElement(element));
            }
            else if (!isClipped(win, element)) {
                search(element);
            }
        });
    };
    search(win.document.body);
    return found;
};
const ttValidateMobileLayout = (width = 375) => {
    cy.log('ttValidateMobileLayout - NCA TESTIFY');
    cy.viewport(width, 667);
    // Scripts that measure the layout on load have to see the mobile width
    cy.reload();
    // Phones draw scrollbars over the page. A desktop scrollbar takes away about
    // 15px, which makes elements with width: 100vw look too wide.
    cy.document().then((doc) => {
        const style = doc.createElement('style');
        style.textContent = 'html, body { scrollbar-width: none !important; }';
        doc.head.appendChild(style);
    });
    cy.window().should((win) => {
        const { scrollWidth, clientWidth } = win.document.documentElement;
        if (scrollWidth <= clientWidth + TOLERANCE || !canPageScrollSideways(win)) {
            return;
        }
        const elements = findProtrudingElements(win).slice(0, MAX_REPORTED);
        throw new Error(`Page scrolls sideways at ${width}px: content is ${scrollWidth}px wide\n${elements.join('\n')}`);
    });
    cy.viewport(Cypress.config('viewportWidth'), Cypress.config('viewportHeight'));
};
exports.ttValidateMobileLayout = ttValidateMobileLayout;
