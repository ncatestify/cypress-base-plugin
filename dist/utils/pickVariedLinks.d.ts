/**
 * Groups URLs that probably share a page template.
 *
 * @example
 * urlPattern('https://example.com/blog/post-1') // '/blog/*'
 * urlPattern('https://example.com/de/blog/post-1') // '/de/blog/*'
 * urlPattern('https://example.com/contact') // '/*'
 */
export declare const urlPattern: (url: string) => string;
/**
 * Picks links that cover as many page templates as possible: first one link
 * per URL pattern, then the remaining links, both in page order. The main
 * menu usually comes first in page order and is therefore preferred.
 */
export declare const pickVariedLinks: (links: string[], limit: number) => string[];
