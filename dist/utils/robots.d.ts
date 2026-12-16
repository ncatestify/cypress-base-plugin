/**
 * Checks a robots meta tag or an X-Robots-Tag header for noindex. Directives
 * for other crawlers such as 'otherbot: noindex' are ignored.
 */
export declare const hasNoindex: (directives: string) => boolean;
/**
 * Checks whether robots.txt blocks a path for Google. As in Google's
 * specification the longest matching rule wins, and Allow wins a tie.
 *
 * @param path - Path including the query string
 */
export declare const isBlockedByRobotsTxt: (robotsTxt: string, path: string) => boolean;
