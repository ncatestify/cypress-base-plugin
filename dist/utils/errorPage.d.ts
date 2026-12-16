/**
 * Returns why an error page does not help visitors, or null if it does.
 *
 * @param text - Visible text of the page
 * @param internalLinkCount - Links that lead back to the website
 */
export declare const findErrorPageProblem: (text: string, internalLinkCount: number) => string | null;
