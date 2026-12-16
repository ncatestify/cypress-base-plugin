/// <reference path="../index.d.ts" />

import {
  ParsedSitemap,
  SitemapCheckStatus,
  parseSitemapXml,
  selectSitemapUrls
} from '../utils/sitemap'
import { extractAuthForUrl } from '../utils/extractAuth'
import { isInternal } from '../utils/isInternal'

interface UrlStatus {
  url: string
  status: number
}

const isValidStatus = (status: number): boolean => status >= 200 && status < 400

const isValidationOnly = (checkStatus: SitemapCheckStatus): boolean =>
  checkStatus === false ||
  checkStatus === undefined ||
  (typeof checkStatus === 'number' && checkStatus <= 0)

const FETCH_CONCURRENCY = 5
const MS_PER_URL = 2000

const checkUrlsInBrowser = async (
  win: Window,
  urls: string[]
): Promise<UrlStatus[]> => {
  const results: UrlStatus[] = []
  for (let i = 0; i < urls.length; i += FETCH_CONCURRENCY) {
    const batch = urls.slice(i, i + FETCH_CONCURRENCY)
    results.push(
      ...(await Promise.all(
        batch.map(async (url) => {
          try {
            let response = await win.fetch(url, { method: 'HEAD' })
            if (response.status === 405 || response.status === 501) {
              response = await win.fetch(url, { method: 'GET' })
            }
            return { url, status: response.status }
          } catch {
            return { url, status: 0 }
          }
        })
      ))
    )
  }
  return results
}

export const ttValidateSitemap = (
  checkStatus: SitemapCheckStatus = false,
  sitemapPath: string = '/sitemap.xml'
): Cypress.Chainable<any> => {
  cy.log('ttValidateSitemap - NCA TESTIFY')

  const baseUrl = Cypress.config('baseUrl') as string

  const requestOptionsWithAuth = (
    url: string
  ): Partial<Cypress.RequestOptions> => {
    const requestOptions: Partial<Cypress.RequestOptions> = {
      url,
      failOnStatusCode: false
    }

    const auth = extractAuthForUrl(url, baseUrl)
    if (auth) {
      requestOptions.auth = {
        username: auth.username,
        password: auth.password
      }
    }

    return requestOptions
  }

  const fetchSitemapBody = (pathOrUrl: string): Cypress.Chainable<string> => {
    return cy.request(requestOptionsWithAuth(pathOrUrl)).then((response) => {
      if (response.status !== 200) {
        throw new Error(
          `Sitemap not found or not readable: ${pathOrUrl} returned HTTP ${response.status}`
        )
      }
      return String(response.body)
    })
  }

  const parseAndCollectUrls = (xml: string): Cypress.Chainable<string[]> => {
    let parsed: ParsedSitemap
    try {
      parsed = parseSitemapXml(xml)
    } catch (error) {
      throw new Error(
        `Sitemap ${sitemapPath} is invalid: ${(error as Error).message}`
      )
    }

    if (!parsed.isIndex) {
      return cy.wrap(parsed.pageUrls)
    }

    cy.log(`Sitemap index with ${parsed.childSitemaps.length} child sitemaps`)

    const collected: string[] = []
    const childChain = parsed.childSitemaps.reduce(
      (chain: Cypress.Chainable<null>, childUrl) =>
        chain
          .then(() => fetchSitemapBody(childUrl))
          .then((childXml) => {
            const child = parseSitemapXml(childXml)
            if (child.isIndex) {
              throw new Error(
                `Nested sitemap indexes are not supported: ${childUrl}`
              )
            }
            collected.push(...child.pageUrls)
            return null
          }),
      cy.wrap(null)
    )

    return childChain.then(() => Array.from(new Set(collected)))
  }

  return fetchSitemapBody(sitemapPath)
    .then(parseAndCollectUrls)
    .then((pageUrls: string[]) => {
      cy.log(`Sitemap contains ${pageUrls.length} URLs`)

      if (isValidationOnly(checkStatus)) {
        cy.log('Validation only, no URL status checks')
        return cy.wrap(pageUrls)
      }

      const selected = selectSitemapUrls(pageUrls, checkStatus)

      if (selected.length === 0) {
        throw new Error(`No sitemap URLs match pattern: ${String(checkStatus)}`)
      }

      cy.log(`Checking ${selected.length} of ${pageUrls.length} URLs`)

      const internalUrls = selected.filter((url) => isInternal(url))
      const externalUrls = selected.filter((url) => !isInternal(url))

      const results: UrlStatus[] = []

      // eslint-disable-next-line cypress/no-assigning-return-values -- conditional chain composition, the chain itself is returned, not its subject
      let chain: Cypress.Chainable<any> = cy.wrap(null)

      if (internalUrls.length > 0) {
        chain = chain
          .then(() => cy.window())
          .then(
            {
              // redirects (e.g. language redirect) make each URL slower than
              // the default 4s command timeout allows for many URLs
              timeout: Math.max(
                Cypress.config('defaultCommandTimeout'),
                internalUrls.length * MS_PER_URL
              )
            },
            (win: Window) => checkUrlsInBrowser(win, internalUrls)
          )
          .then((internalResults: UrlStatus[]) => {
            results.push(...internalResults)
            return null
          })
      }

      externalUrls.forEach((url) => {
        chain = chain
          .then(() => cy.request(requestOptionsWithAuth(url)))
          .then((response) => {
            results.push({ url, status: response.status })
            return null
          })
      })

      return chain.then(() => {
        results.forEach(({ url, status }) => {
          cy.log(`${isValidStatus(status) ? '✅' : '❌'} ${url}: ${status}`)
        })

        const failed = results.filter(({ status }) => !isValidStatus(status))

        expect(
          failed,
          `Sitemap URLs with invalid status: ${failed
            .map((f) => `${f.url} (${f.status})`)
            .join(', ')}`
        ).to.have.length(0)

        return cy.wrap(pageUrls)
      })
    })
}
