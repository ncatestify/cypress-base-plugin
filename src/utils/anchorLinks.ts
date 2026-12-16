/**
 * Returns the id an anchor link needs on the page, or null if the link needs
 * none: '#' and '#top' jump to the top, '#/' and '#!' are app routes and
 * '#:~:' is a browser text search.
 */
export const anchorTargetId = (hash: string): string | null => {
  const id = hash.replace(/^#/, '')
  if (id === '' || id.toLowerCase() === 'top' || /^(\/|!|:~:)/.test(id)) {
    return null
  }
  try {
    return decodeURIComponent(id)
  } catch {
    return id
  }
}
