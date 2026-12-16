/**
 * Returns the id an anchor link needs on the page, or null if the link needs
 * none: '#' and '#top' jump to the top, '#/' and '#!' are app routes and
 * '#:~:' is a browser text search.
 */
export declare const anchorTargetId: (hash: string) => string | null;
