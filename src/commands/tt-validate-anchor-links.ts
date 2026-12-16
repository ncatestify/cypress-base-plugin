import { anchorTargetId } from '../utils/anchorLinks'

// These links open something with JavaScript instead of jumping to a section
const SCRIPTED = '[role="button"], [onclick], [data-toggle], [data-bs-toggle]'

export const ttValidateAnchorLinks = (exclude: string[] = []): void => {
  cy.log('ttValidateAnchorLinks - NCA TESTIFY')

  cy.document().should((doc) => {
    const { pathname, search, host } = doc.location

    const broken = Array.from(doc.links)
      .filter(
        (link) =>
          link.host === host &&
          link.pathname === pathname &&
          link.search === search &&
          !link.matches(SCRIPTED) &&
          !exclude.some((part) => link.hash.includes(part))
      )
      .filter((link) => {
        const id = anchorTargetId(link.hash)
        return (
          id !== null &&
          doc.getElementById(id) === null &&
          doc.getElementsByName(id).length === 0
        )
      })
      .map((link) => `${link.hash} ("${(link.textContent ?? '').trim()}")`)

    if (broken.length > 0) {
      throw new Error(
        `Anchor links without a target (${broken.length}):\n${Array.from(new Set(broken)).join('\n')}`
      )
    }
  })
}
