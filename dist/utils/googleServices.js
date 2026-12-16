"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isGoogleService = void 0;
const GOOGLE_HOSTS = ['fonts.gstatic.com', 'fonts.googleapis.com'];
/**
 * Detects Google Fonts and Google Maps by host, so a Google URL inside a
 * query string of another host is not reported.
 *
 * @example
 * isGoogleService('https://fonts.googleapis.com/css2') // true
 * isGoogleService('https://www.google.de/maps/embed') // true
 * isGoogleService('https://example.com/?ref=fonts.googleapis.com') // false
 */
const isGoogleService = (url) => {
    let parsed;
    try {
        parsed = new URL(url);
    }
    catch {
        return false;
    }
    const { hostname, pathname } = parsed;
    return (GOOGLE_HOSTS.includes(hostname) ||
        /^maps\.(google\.|googleapis\.com$|gstatic\.com$)/.test(hostname) ||
        (/^(www\.)?google\.[a-z.]+$/.test(hostname) && pathname.startsWith('/maps')));
};
exports.isGoogleService = isGoogleService;
