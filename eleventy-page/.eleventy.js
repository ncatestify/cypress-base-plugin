// Responses that a static site cannot produce
const brokenResponses = {
  '/broken/missing.pdf': {
    status: 404,
    headers: { 'Content-Type': 'application/pdf' },
    body: 'not found'
  },
  '/broken/blank-404': {
    status: 404,
    headers: { 'Content-Type': 'text/html' },
    body: '<html><body></body></html>'
  },
  '/broken/stack-trace-404': {
    status: 404,
    headers: { 'Content-Type': 'text/html' },
    body: '<html><body><a href="/">Home</a><pre>Fatal error: Uncaught Error in /var/www/index.php:12 Stack trace: #0 {main}</pre></body></html>'
  },
  '/broken/dead-end-404': {
    status: 404,
    headers: { 'Content-Type': 'text/html' },
    body: '<html><body><h1>Not found</h1></body></html>'
  },
  '/broken/noindex-header': {
    status: 200,
    headers: { 'Content-Type': 'text/html', 'X-Robots-Tag': 'noindex' },
    body: '<html><body><h1>Hidden by a header</h1></body></html>'
  }
}

module.exports = function (eleventyConfig) {
  eleventyConfig.setServerOptions({
    middleware: [
      (req, res, next) => {
        const broken = brokenResponses[req.url.split('?')[0]]
        if (!broken) return next()
        res.writeHead(broken.status, broken.headers)
        res.end(broken.body)
      }
    ]
  })
  eleventyConfig.addPassthroughCopy('pages/assets')
  eleventyConfig.addPassthroughCopy('pages/robots.txt')
  eleventyConfig.addPassthroughCopy('pages/sitemap-ok.xml')
  eleventyConfig.addPassthroughCopy('pages/sitemap-pages-wildcard.xml')
  eleventyConfig.addPassthroughCopy('pages/sitemap-invalid.xml')
  eleventyConfig.addPassthroughCopy('pages/sitemap-index.xml')
  return {
    dir: {
      input: 'pages',
      output: 'output',
      includes: '_includes',
      data: '_data'
    }
  }
}
