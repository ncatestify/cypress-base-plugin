import { describe, test, expect } from 'vitest'
import { isGoogleService } from '../src/utils/googleServices'

describe('isGoogleService', () => {
  test.each([
    ['https://fonts.googleapis.com/css2?family=Roboto', true],
    ['https://fonts.gstatic.com/s/roboto.woff2', true],
    ['https://maps.googleapis.com/maps/api/js', true],
    ['https://maps.google.de/?q=Duisburg', true],
    ['https://www.google.com/maps/embed?pb=1', true],
    ['https://www.google.com/search?q=maps', false],
    ['https://example.com/?ref=https://fonts.googleapis.com/', false],
    ['https://example.com/fonts.gstatic.com/', false],
    ['not a url', false]
  ])('%s -> %s', (url, expected) => {
    expect(isGoogleService(url)).toBe(expected)
  })
})
