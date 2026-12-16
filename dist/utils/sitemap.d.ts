/**
 * Check mode for sitemap URL validation.
 * - false: validate sitemap structure only, no URL requests
 * - number: check the first N URLs in sitemap order
 * - string: check all URLs whose path matches the glob pattern
 */
export type SitemapCheckStatus = false | number | string;
/**
 * Convert a sitemap glob pattern to a regular expression.
 * '*' matches any characters including slashes.
 *
 * @param pattern - Glob pattern like 'blog/*' or '/blog/post1'
 * @returns Regular expression matching normalized URL paths
 */
export declare const sitemapGlobToRegex: (pattern: string) => RegExp;
/**
 * Extract the path of a sitemap URL (origin stripped).
 *
 * @param url - Absolute URL or relative path
 * @returns URL path, query and fragment removed
 */
export declare const sitemapPathOf: (url: string) => string;
/**
 * Select the sitemap URLs to check based on the check mode.
 *
 * @param urls - Deduplicated list of sitemap URLs in document order
 * @param checkStatus - false (none), number (first N) or glob pattern string
 * @returns URLs to request, in sitemap order
 */
export declare const selectSitemapUrls: (urls: string[], checkStatus: SitemapCheckStatus) => string[];
export interface ParsedSitemap {
    pageUrls: string[];
    childSitemaps: string[];
    isIndex: boolean;
}
/**
 * Parse sitemap XML and extract page URLs or child sitemaps.
 * Supports urlset and sitemapindex documents, deduplicates entries
 * and preserves document order.
 *
 * @param xml - Raw sitemap XML response body
 * @returns Parsed sitemap with page URLs and child sitemap URLs
 * @throws Error for empty bodies, non-XML content, unclosed root
 *   elements, urlsets without URLs and indexes without children
 */
export declare const parseSitemapXml: (xml: string) => ParsedSitemap;
