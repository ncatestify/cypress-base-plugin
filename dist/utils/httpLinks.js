"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findMixedContent = exports.isHttpUrl = void 0;
/**
 * Checks the scheme only: 'http://hotel.example' is insecure, while
 * 'https://example.com/?next=http://other' is not.
 */
const isHttpUrl = (url) => /^\s*http:/i.test(url);
exports.isHttpUrl = isHttpUrl;
/**
 * Returns the http resources of an https page. Browsers block them or warn
 * about them. On http pages they are not a problem.
 */
const findMixedContent = (pageProtocol, resourceUrls) => (pageProtocol === 'https:' ? resourceUrls.filter(exports.isHttpUrl) : []);
exports.findMixedContent = findMixedContent;
