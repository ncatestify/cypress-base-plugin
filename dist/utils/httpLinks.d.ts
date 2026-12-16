/**
 * Checks the scheme only: 'http://hotel.example' is insecure, while
 * 'https://example.com/?next=http://other' is not.
 */
export declare const isHttpUrl: (url: string) => boolean;
/**
 * Returns the http resources of an https page. Browsers block them or warn
 * about them. On http pages they are not a problem.
 */
export declare const findMixedContent: (pageProtocol: string, resourceUrls: string[]) => string[];
