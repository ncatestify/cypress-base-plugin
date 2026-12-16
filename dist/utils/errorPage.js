"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findErrorPageProblem = void 0;
const STACK_TRACE = /stack trace:|traceback \(most recent call last\)|fatal error: .+ in \S+\.php|symfony exception|\bat \S+ \(\S+:\d+:\d+\)/i;
/**
 * Returns why an error page does not help visitors, or null if it does.
 *
 * @param text - Visible text of the page
 * @param internalLinkCount - Links that lead back to the website
 */
const findErrorPageProblem = (text, internalLinkCount) => {
    if (text.trim() === '')
        return 'is blank';
    if (STACK_TRACE.test(text))
        return 'shows a stack trace';
    if (internalLinkCount === 0)
        return 'has no link back to the website';
    return null;
};
exports.findErrorPageProblem = findErrorPageProblem;
