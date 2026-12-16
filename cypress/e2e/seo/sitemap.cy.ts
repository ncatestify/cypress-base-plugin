describe('Sitemap Validation', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  const pathnameOf = (url: string): string =>
    new URL(url, 'http://localhost').pathname

  const recordCheckedUrls = (): Set<string> => {
    const checked = new Set<string>()
    cy.intercept('**/*', (req) => {
      checked.add(pathnameOf(req.url))
    })
    return checked
  }

  it('Validates the generated sitemap without checking URLs', () => {
    const checked = recordCheckedUrls()

    cy.ttValidateSitemap().then((urls) => {
      expect(urls.length).to.be.greaterThan(0)
      expect(checked.size).to.equal(0)
    })
  })

  it('Checks only the first 3 URLs with a number', () => {
    const checked = recordCheckedUrls()

    cy.ttValidateSitemap(3, '/sitemap-ok.xml').then(() => {
      expect(Array.from(checked).sort()).to.deep.equal([
        '/',
        '/impressum/',
        '/ueber-uns/'
      ])
    })
  })

  it('Checks that the first 20 sitemap URLs respond with status 200', () => {
    const statuses: Record<string, number> = {}
    cy.intercept('**/*', (req) => {
      req.continue((res) => {
        statuses[pathnameOf(req.url)] = res.statusCode
      })
    })

    cy.ttValidateSitemap(20).then((urls: string[]) => {
      const expected = urls.slice(0, 20).map(pathnameOf)
      expect(expected.length).to.be.greaterThan(0)
      expect(Object.keys(statuses).sort()).to.deep.equal([...expected].sort())
      Object.values(statuses).forEach((status) => {
        expect(status).to.equal(200)
      })
    })
  })

  it('Checks a single URL with an exact pattern', () => {
    const checked = recordCheckedUrls()

    cy.ttValidateSitemap('blog/post1', '/sitemap-pages-wildcard.xml').then(
      () => {
        expect(Array.from(checked)).to.deep.equal(['/blog/post1/'])
      }
    )
  })

  it('Checks only matching URLs and fails for broken ones', (done) => {
    const checked = recordCheckedUrls()

    cy.once('fail', (err: Error) => {
      expect(err.message).to.contain('blog/not-existing')
      expect(Array.from(checked).sort()).to.deep.equal([
        '/blog/not-existing/',
        '/blog/post1/',
        '/blog/post2/'
      ])
      done()
    })

    cy.ttValidateSitemap('blog/*', '/sitemap-pages-wildcard.xml')
  })

  it('Resolves child sitemaps of a sitemap index', () => {
    cy.ttValidateSitemap(50, '/sitemap-index.xml').then((urls) => {
      expect(urls.length).to.equal(4)
    })
  })

  it('Fails with a clear message for invalid sitemap XML', (done) => {
    cy.once('fail', (err: Error) => {
      expect(err.message).to.contain('is invalid')
      done()
    })

    cy.ttValidateSitemap(false, '/sitemap-invalid.xml')
  })

  it('Fails with a clear message for a missing sitemap', (done) => {
    cy.once('fail', (err: Error) => {
      expect(err.message).to.contain('returned HTTP 404')
      done()
    })

    cy.ttValidateSitemap(false, '/sitemap-missing.xml')
  })

  it('Fails when a pattern matches no URLs', (done) => {
    cy.once('fail', (err: Error) => {
      expect(err.message).to.contain('No sitemap URLs match pattern: shop/*')
      done()
    })

    cy.ttValidateSitemap('shop/*', '/sitemap-ok.xml')
  })
})
