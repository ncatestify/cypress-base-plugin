"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pickVariedLinks = exports.urlPattern = void 0;
const LOCALE_SEGMENT = /^[a-z]{2}([-_][a-z]{2})?$/i;
/**
 * Groups URLs that probably share a page template.
 *
 * @example
 * urlPattern('https://example.com/blog/post-1') // '/blog/*'
 * urlPattern('https://example.com/de/blog/post-1') // '/de/blog/*'
 * urlPattern('https://example.com/contact') // '/*'
 */
const urlPattern = (url) => {
    const segments = new URL(url, 'http://localhost').pathname
        .split('/')
        .filter(Boolean);
    const locale = segments.length > 0 && LOCALE_SEGMENT.test(segments[0])
        ? `/${segments.shift()}`
        : '';
    if (segments.length === 0)
        return `${locale}/`;
    return segments.length === 1 ? `${locale}/*` : `${locale}/${segments[0]}/*`;
};
exports.urlPattern = urlPattern;
/**
 * Picks links that cover as many page templates as possible: first one link
 * per URL pattern, then the remaining links, both in page order. The main
 * menu usually comes first in page order and is therefore preferred.
 */
const pickVariedLinks = (links, limit) => {
    const seen = new Set();
    const firstOfPattern = [];
    const rest = [];
    links.forEach((link) => {
        const pattern = (0, exports.urlPattern)(link);
        if (seen.has(pattern)) {
            rest.push(link);
        }
        else {
            seen.add(pattern);
            firstOfPattern.push(link);
        }
    });
    return [...firstOfPattern, ...rest].slice(0, limit);
};
exports.pickVariedLinks = pickVariedLinks;
