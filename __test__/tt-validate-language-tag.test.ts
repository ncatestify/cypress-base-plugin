import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { ttValidateLanguageTag } from '../src/commands/tt-validate-language-tag'

describe('ttValidateLanguageTag', () => {
  let langTag: string

  beforeEach(() => {
    langTag = 'de'
    vi.stubGlobal('cy', {
      log: vi.fn(),
      ttEl: vi.fn(() => ({
        should: vi.fn(),
        invoke: vi.fn(() => ({
          then: (cb: (value: string) => void) => cb(langTag)
        }))
      }))
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('logs command start', () => {
    ttValidateLanguageTag('de')
    expect(cy.log).toHaveBeenCalledWith('ttValidateLanguageTag - NCA TESTIFY')
  })

  test('calls ttEl with html selector', () => {
    ttValidateLanguageTag('de')
    expect(cy.ttEl).toHaveBeenCalledWith('html', 'htmlElement')
  })

  test.each(['de', 'de-DE', 'de-AT'])('accepts %s by default', (tag) => {
    langTag = tag
    ttValidateLanguageTag()
  })

  test('matches a regional tag case-insensitively', () => {
    langTag = 'de-de'
    ttValidateLanguageTag('de-DE')
  })

  test.each(['en-DE', 'den'])('rejects %s as German', (tag) => {
    langTag = tag
    expect(() => ttValidateLanguageTag()).toThrow(/de/)
  })

  test('requires the requested region when specified', () => {
    langTag = 'de-AT'
    expect(() => ttValidateLanguageTag('de-DE')).toThrow(/de-DE/)
  })
})
