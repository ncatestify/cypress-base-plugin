# Cypress.IO Plugin by NCA TESTIFY

Ready-to-use tests for any website. No testing experience required.

## What is this?

This plugin gives you **pre-built tests** that check if your website works correctly:

- Are all links working?
- Do all images load?
- Is the site accessible?
- Is the SEO structure correct?

You don't need to write complex test code - just call our simple commands.

## Quick Start (5 minutes)

### 1. Install the plugin

```bash
npm install cypress-ncatestify-plugin --save-dev
```

### 2. Import in your Cypress support file

Add this line to `cypress/support/e2e.ts` (or `.js`):

```ts
import 'cypress-ncatestify-plugin'
```

### 3. Set your website URL

In `cypress.config.ts`:

```ts
import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    baseUrl: 'https://your-website.com'
  }
})
```

### 4. Create your first test

Create `cypress/e2e/my-first-test.cy.ts`:

```ts
describe('My Website Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('all links work', () => {
    cy.ttEveryInternalLinkStatusOk()
  })

  it('all images load', () => {
    cy.ttValidateAllImagesResponseStatusOk()
  })

  it('site is accessible', () => {
    cy.ttAccessibility()
  })
})
```

### 5. Run your tests

```bash
npx cypress open
```

That's it! You now have professional website tests.

---

## Semantic Element Logging

### The Problem

Cypress logs show CSS selectors which are hard to understand:

```
cy.get('#ext-comp-1234')   // What element is this?
cy.get('.btn-primary')     // Which button?
```

### The Solution: cy.ttEl

Use `cy.ttEl(selector, name)` for readable logs:

```ts
cy.ttEl('#ext-comp-1234', 'usernameInput') // Logs: usernameInput
cy.ttEl('.btn-primary', 'submitButton') // Logs: submitButton
```

Now your test logs show meaningful names instead of selectors.

---

## Page Object Model with BasePage

For larger projects, use the **Page Object Model** pattern with `BasePage`.

The getter name automatically becomes the log name:

```ts
// cypress/pages/LoginPage.ts
import { BasePage } from 'cypress-ncatestify-plugin'

export class LoginPage extends BasePage {
  get usernameInput() {
    return this.el('#username') // Logs: usernameInput
  }

  get passwordInput() {
    return this.el('#password') // Logs: passwordInput
  }

  get submitButton() {
    return this.el('button[type="submit"]') // Logs: submitButton
  }

  login(user: string, pass: string) {
    this.usernameInput.type(user)
    this.passwordInput.type(pass)
    this.submitButton.click()
  }
}
```

**Use in tests:**

```ts
import { LoginPage } from '../pages/LoginPage'

const loginPage = new LoginPage()

describe('Login', () => {
  it('logs in successfully', () => {
    cy.visit('/login')
    loginPage.login('admin', 'secret')
  })
})
```

---

## All Commands Reference

### Element Selection

```ts
// Select element with semantic logging
cy.ttEl('#username', 'usernameInput') // Logs: usernameInput
cy.ttEl('h1') // Logs: h1
```

### Link Validation

```ts
// Check all internal links return 200 status
cy.ttEveryInternalLinkStatusOk()
cy.ttEveryInternalLinkStatusOk(1, ['35ea10a0-8a8e-4a59-b7c5-dcf0361dd90a', 'b']) // Exclude specific links

// Visit each internal link to verify it loads
cy.ttEveryInternalLinkIsLoading() // Default: 10 links
cy.ttEveryInternalLinkIsLoading(20) // Check 20 links
cy.ttEveryInternalLinkIsLoading(10, ['35ea10a0-8a8e-4a59-b7c5-dcf0361dd90a', 'b']) // Exclude specific links

// Get all internal links as array
cy.ttGetInternalLinks()
cy.ttGetInternalLinks('.content') // From specific container
cy.ttGetInternalLinks('.content', ['35ea10a8e-4a59-b7c5-dcf0361dd90a', 'b']) // Exclude specific links
```

### Image Validation

```ts
// Check all images load successfully
cy.ttValidateAllImagesResponseStatusOk()

// Visit subpages, scroll each page to trigger lazy loading and check all images
cy.ttValidateSubpagesAndImages() // Default: 20 subpages, 10s wait per page
cy.ttValidateSubpagesAndImages(50, '[data-qa="article-link"]', 15000) // Custom limit, selector and load timeout
```

### Accessibility

```ts
// Run accessibility tests (uses axe-core)
cy.ttAccessibility()
cy.ttAccessibility('.main-content') // Test specific area
```

### SEO Checks

```ts
// Verify only one H1 tag exists
cy.ttOnlyOneH1()

// Check language tag
cy.ttValidateLanguageTag('de') // German
cy.ttValidateLanguageTag('en') // English

// Check imprint/legal link exists
cy.ttValidateImprintClickable()
```

### Sitemap Validation

```ts
// Validate sitemap structure only (exists, valid XML, logs URL count)
cy.ttValidateSitemap()

// Check the first 50 URLs return a valid HTTP status (2xx-3xx)
cy.ttValidateSitemap(50)

// Check only URLs whose path matches a glob pattern
// '*' matches any characters including slashes
cy.ttValidateSitemap('blog/*')

// Custom sitemap path (defaults to '/sitemap.xml', e.g. for WordPress)
cy.ttValidateSitemap('blog/*', '/sitemap_index.xml')
```

Internal URLs are checked in parallel via browser requests for speed,
external URLs via Cypress requests. Sitemap indexes are resolved
automatically. The command yields the full URL list for further checks.

### Check every page of your site

```ts
// Visit sitemap pages and run the fast checks on each page
// (single H1, title, meta description, viewport, canonical,
//  image responses, form labels)
cy.ttValidateSitemapPages() // first 20 pages
cy.ttValidateSitemapPages(50) // more pages
cy.ttValidateSitemapPages(0) // every page
cy.ttValidateSitemapPages(20, ['/impressum']) // exclude URLs containing a part
```

Point your whole test suite at any site without touching the config:

```bash
export CYPRESS_BASE_URL=https://your-website.com && npx cypress open
```

### Security

```ts
// Find any non-HTTPS links
cy.ttDetectHttp()

// Check no Google services loaded
cy.ttValidateNoGoogleServices()
```

### Error Handling

```ts
// Verify 404 pages work correctly
cy.ttInvalidPath404()

// Monitor console errors
cy.ttSetupConsoleErrorListener()
```

### Cookie Management

```ts
// Accept cookies (supports various providers)
cy.ttCookieAllAcceptClick()
```

### Performance

```ts
// Check page size threshold (MB)
cy.ttThreshold() // Default threshold
cy.ttThreshold(2) // 2MB limit

// Verify page loaded completely
cy.ttPageLoaded()
```

### Utility Commands

```ts
// Click element only if it exists
cy.ttClickIfElementExist('.cookie-banner')

// Check if element exists (returns boolean)
cy.ttElementExists('.modal').then((exists) => {
  if (exists) {
    // do something
  }
})
```

### Run All Tests

```ts
// Execute complete test suite
cy.ttRunTestifyBaseTests()
```

---

## HTTP Basic Authentication

For password-protected staging sites:

```ts
// cypress.config.ts
export default defineConfig({
  e2e: {
    baseUrl: 'https://user:password@staging.example.com'
  }
})
```

Or via environment variable:

```bash
export CYPRESS_BASE_URL=https://user:password@staging.example.com
npx cypress run
```

---

## Common Issues

### "baseUrl must be set"

Add `baseUrl` to your `cypress.config.ts`:

```ts
export default defineConfig({
  e2e: {
    baseUrl: 'https://your-site.com'
  }
})
```

### Tests timing out

Increase the timeout in your config:

```ts
export default defineConfig({
  e2e: {
    baseUrl: 'https://your-site.com',
    defaultCommandTimeout: 10000 // 10 seconds
  }
})
```

### Links failing that should pass

Some links like `mailto:`, `tel:`, `javascript:` are automatically skipped. External links are also filtered out.

---

## Development

### Run tests

```bash
npm test              # Unit tests
npm run cy:run        # Cypress tests
npm run typecheck     # Type checking
npm run lint          # ESLint
```

### Build

```bash
npm run build
```

### Local test server

```bash
cd eleventy-page && npx @11ty/eleventy --serve
# Open http://localhost:8080
```

---

Made with care by [NCA TESTIFY](https://testify.team)
