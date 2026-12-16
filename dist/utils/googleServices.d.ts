/**
 * Detects Google Fonts and Google Maps by host, so a Google URL inside a
 * query string of another host is not reported.
 *
 * @example
 * isGoogleService('https://fonts.googleapis.com/css2') // true
 * isGoogleService('https://www.google.de/maps/embed') // true
 * isGoogleService('https://example.com/?ref=fonts.googleapis.com') // false
 */
export declare const isGoogleService: (url: string) => boolean;
