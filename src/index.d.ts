/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable<Subject = any> {
      ttEl(selector: string, name?: string): Chainable<JQuery<HTMLElement>>
      ttAccessibility(context?: any, options?: any): Chainable<Subject>
      ttClickIfElementExist(element: string): Chainable<Subject>
      ttCookieAllAcceptClick(): Chainable<Subject>
      ttDetectHttp(): Chainable<Subject>
      ttElementExists(element: string): Chainable<boolean>
  ttEveryInternalLinkIsLoading(limit?: number, exclude?: string[]): Chainable<Subject>
  ttEveryInternalLinkStatusOk(minLinksRequired?: number, exclude?: string[]): Chainable<Subject>
  ttGetInternalLinks(linkSelector?: string, exclude?: string[]): Chainable<string[]>
      ttInvalidPath404(): Chainable<Subject>
      ttOnlyOneH1(): Chainable<Subject>
      ttPageLoaded(): Chainable<Subject>
      ttSetupConsoleErrorListener(): Chainable<Subject>
      ttThreshold(threshold?: number): Chainable<Subject>
      ttValidateAllImagesResponseStatusOk(pageUrl?: string): Chainable<Subject>
      ttValidateImprintClickable(): Chainable<Subject>
      ttValidateLanguageTag(language: string): Chainable<Subject>
      ttValidateNoGoogleServices(): Chainable<Subject>
      ttValidatePageContent(): Chainable<Subject>
      ttValidateSubpagesAndImages(
        limit?: number,
        linkSelector?: string,
        loadTimeout?: number
      ): Chainable<Subject>
      ttValidateMetaDescription(): Chainable<Subject>
      ttValidateFavicon(): Chainable<Subject>
      ttValidateTitleTag(): Chainable<Subject>
      ttValidateCanonicalUrl(): Chainable<Subject>
      ttValidateViewportMeta(): Chainable<Subject>
      ttCheckConsoleWarnings(): Chainable<Subject>
      ttValidateFormLabels(): Chainable<Subject>
      /**
       * Validate the sitemap of a website.
       * @param checkStatus - false (default) validates sitemap structure only,
       *   a number checks the first N URLs, a string like 'blog/*' checks all
       *   URLs whose path matches the glob pattern ('*' matches any characters
       *   including slashes, leading and trailing slashes are ignored)
       * @param sitemapPath - Path or URL of the sitemap, defaults to '/sitemap.xml'
       * @example cy.ttValidateSitemap() // structure only
       * @example cy.ttValidateSitemap(50) // first 50 URLs
       * @example cy.ttValidateSitemap('blog/*', '/sitemap_index.xml')
       */
      ttValidateSitemap(
        checkStatus?: false | number | string,
        sitemapPath?: string
      ): Chainable<string[]>
      /**
       * Visit sitemap pages and validate each page with the fast checks:
       * single H1, title, meta description, viewport, canonical URL,
       * image responses and form labels.
       * @param limit - Number of pages to visit in sitemap order, 0 for all (default 20)
       * @param exclude - URL parts; pages containing one are skipped
       * @param sitemapPath - Path or URL of the sitemap, defaults to '/sitemap.xml'
       * @example cy.ttValidateSitemapPages() // first 20 pages
       * @example cy.ttValidateSitemapPages(0, ['/impressum']) // all but imprint
       */
      ttValidateSitemapPages(
        limit?: number,
        exclude?: string[],
        sitemapPath?: string
      ): Chainable<string[]>
    }
  }
}

export abstract class BasePage {
  protected el(
    selector: string,
    name?: string
  ): Cypress.Chainable<JQuery<HTMLElement>>
}

export { ttEl } from './commands/tt-el'
