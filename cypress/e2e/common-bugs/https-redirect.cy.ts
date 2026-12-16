// The fixture server has no https. The redirect rules are covered by
// __test__/redirects.test.ts, run this spec against a live https site with
// CYPRESS_BASE_URL to check the requests.
describe('HTTPS Redirect', () => {
  it('http redirects to https', () => {
    cy.ttValidateHttpsRedirect()
  })
})
