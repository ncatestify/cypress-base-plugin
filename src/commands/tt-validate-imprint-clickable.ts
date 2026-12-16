import { isInternal } from '../utils/isInternal'

const IMPRINT_TEXT = /impressum|imprint|legal notice/i
const IMPRINT_PATH = /impressum|imprint|legal/i

const withoutTrailingSlash = (path: string): string => path.replace(/\/+$/, '')

export const ttValidateImprintClickable = (): void => {
  cy.log('ttValidateImprintClickable - NCA TESTIFY')

  cy.get('body').then(($body) => {
    const links = $body.find('a[href]').toArray() as HTMLElement[]
    const link = links.find(
      (element): element is HTMLAnchorElement =>
        IMPRINT_TEXT.test(element.textContent ?? '') &&
        Cypress.dom.isVisible(element)
    )

    if (!link) {
      throw new Error('No visible imprint link found')
    }

    const { href, pathname } = link

    if (!isInternal(href)) {
      // Another origin cannot be inspected after the click
      cy.request(href)
      return
    }

    // Cypress hangs when a click leaves https for http, even if the server
    // redirects back. ttDetectHttp reports such links.
    if (link.ownerDocument.location.protocol === 'https:') {
      link.protocol = 'https:'
    }

    // A new tab cannot be followed by Cypress
    cy.wrap(link).invoke('removeAttr', 'target').click()
    cy.location('pathname').should((path) => {
      const reached =
        withoutTrailingSlash(path) === withoutTrailingSlash(pathname) ||
        IMPRINT_PATH.test(path)
      expect(reached, `Imprint link ${href} should open, got ${path}`).to.equal(
        true
      )
    })
  })
}
