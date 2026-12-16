import { findMixedContent, isHttpUrl } from '../utils/httpLinks'

const RESOURCES = [
  'img[src]',
  'script[src]',
  'iframe[src]',
  'source[src]',
  'video[src]',
  'audio[src]',
  'link[rel~="stylesheet"][href]'
].join(', ')

const urlOf = (element: HTMLElement): string =>
  element.getAttribute('src') ?? element.getAttribute('href') ?? ''

export const ttDetectHttp = (): void => {
  cy.log('ttDetectHttp - NCA TESTIFY')

  cy.document().then((doc) => {
    const urlsOf = (selector: string): string[] =>
      Array.from(doc.querySelectorAll<HTMLElement>(selector)).map(urlOf)

    const findings = [
      ...urlsOf('a[href]')
        .filter(isHttpUrl)
        .map((url) => `Link: ${url}`),
      ...findMixedContent(doc.location.protocol, urlsOf(RESOURCES)).map(
        (url) => `Resource: ${url}`
      )
    ]
    // Menus and footers often repeat the same link
    const insecure = Array.from(new Set(findings))

    if (insecure.length > 0) {
      throw new Error(
        `URLs without https (${insecure.length}):\n${insecure.join('\n')}`
      )
    }
  })
}
