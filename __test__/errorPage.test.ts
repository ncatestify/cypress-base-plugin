import { describe, test, expect } from 'vitest'
import { findErrorPageProblem } from '../src/utils/errorPage'

describe('findErrorPageProblem', () => {
  test.each([
    ['Page not found', 1, null],
    ['Look at our page (opening hours: 8:00)', 1, null],
    ['  \n ', 3, 'is blank'],
    ['Page not found', 0, 'has no link back to the website'],
    ['Stack trace: #0 {main}', 1, 'shows a stack trace'],
    ['Traceback (most recent call last)', 1, 'shows a stack trace'],
    ['Fatal error: x in /var/www/a.php:3', 1, 'shows a stack trace'],
    ['at render (/app/server.js:10:5)', 1, 'shows a stack trace']
  ])('"%s" with %i links -> %s', (text, links, expected) => {
    expect(findErrorPageProblem(text, links)).toBe(expected)
  })
})
