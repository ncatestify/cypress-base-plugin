import { describe, test, expect } from 'vitest'
import { anchorTargetId } from '../src/utils/anchorLinks'

describe('anchorTargetId', () => {
  test.each([
    ['#contact', 'contact'],
    ['#%C3%BCber-uns', 'über-uns'],
    ['#100%', '100%'],
    ['#', null],
    ['', null],
    ['#top', null],
    ['#/products', null],
    ['#!/products', null],
    ['#:~:text=foo', null]
  ])('%s -> %s', (hash, expected) => {
    expect(anchorTargetId(hash)).toBe(expected)
  })
})
