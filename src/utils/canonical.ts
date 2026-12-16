const isHomepage = (path: string): boolean => /^\/*$/.test(path)

/**
 * A canonical URL pointing to the homepage removes the page from search
 * results. Only paths are compared, so staging hosts with production
 * canonicals work. Other differences are legitimate, e.g. for filtered lists.
 */
export const canonicalPointsToHomepage = (
  canonicalPath: string,
  pagePath: string
): boolean => isHomepage(canonicalPath) && !isHomepage(pagePath)
