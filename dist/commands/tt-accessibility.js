"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttAccessibility = exports.formatViolations = void 0;
const AXE_FALLBACK_PATH = 'node_modules/axe-core/axe.min.js';
/**
 * Bundlers replace require.resolve with the path of the module relative to
 * the project root. The fallback covers bundlers without require support.
 */
const resolveAxePath = () => typeof require === 'function' && typeof require.resolve === 'function'
    ? require.resolve('axe-core/axe.min.js')
    : AXE_FALLBACK_PATH;
const formatViolations = (violations) => {
    const lines = violations.map(({ id, impact, help, nodes }) => {
        const selectors = nodes.map((node) => node.target.join(' ')).join(', ');
        return `[${impact !== null && impact !== void 0 ? impact : 'unknown'}] ${id}: ${help}\n  ${selectors}`;
    });
    return `Accessibility violations detected (${violations.length}):\n${lines.join('\n')}`;
};
exports.formatViolations = formatViolations;
const ttAccessibility = (context, options = {}) => {
    cy.log('ttAccessibility - NCA TESTIFY');
    cy.readFile(resolveAxePath(), { log: false }).then((source) => {
        cy.window({ log: false })
            .then((win) => {
            win.eval(source);
            return win.axe.run(context !== null && context !== void 0 ? context : win.document, options);
        })
            .then(({ violations }) => {
            if (violations.length > 0) {
                throw new Error((0, exports.formatViolations)(violations));
            }
        });
    });
};
exports.ttAccessibility = ttAccessibility;
