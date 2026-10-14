describe('Sitemap Pages Validation', () => {
  it('Visits and validates the first pages of a sitemap', () => {
    cy.ttValidateSitemapPages(3, [], '/sitemap-ok.xml').then((pages) => {
      expect(pages.length).to.equal(3)
    })
  })

  it('Fails when a sitemap page cannot be visited', (done) => {
    cy.once('fail', (err: Error) => {
      expect(err.message).to.contain('blog/not-existing')
      done()
    })

    cy.ttValidateSitemapPages(5, [], '/sitemap-pages-wildcard.xml')
  })

  it('Skips excluded pages', () => {
    cy.ttValidateSitemapPages(5, ['not-existing'], '/sitemap-pages-wildcard.xml')
  })
})
