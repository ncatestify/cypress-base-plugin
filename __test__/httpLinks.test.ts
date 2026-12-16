import { describe, test, expect } from 'vitest'
import { findMixedContent, isHttpUrl } from '../src/utils/httpLinks'

describe('isHttpUrl', () => {
  test.each([
    ['http://example.com', true],
    ['HTTP://example.com', true],
    ['http://hotel.example', true],
    ['https://example.com/?next=http://other.example', false],
    ['tel:+49123', false],
    ['mailto:a@example.com', false],
    ['/http:/path', false]
  ])('%s -> %s', (url, expected) => {
    expect(isHttpUrl(url)).toBe(expected)
  })
})

describe('findMixedContent', () => {
  const urls = ['http://cdn.example/a.js', 'https://cdn.example/b.js', '/c.js']

  test('reports http resources on https pages', () => {
    expect(findMixedContent('https:', urls)).toEqual([
      'http://cdn.example/a.js'
    ])
  })

  test('ignores http pages', () => {
    expect(findMixedContent('http:', urls)).toEqual([])
  })
})
