module.exports = function (eleventyConfig) {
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
