import { describe, test, expect, vi, beforeEach } from 'vitest'
import {
  formatViolations,
  ttAccessibility
} from '../src/commands/tt-accessibility'

const violation = {
  id: 'image-alt',
  impact: 'critical',
  help: 'Images must have alternative text',
  nodes: [{ target: ['img.hero'] }, { target: ['#logo'] }]
} as any

// Minimal synchronous Cypress chain: then() unwraps nested chains
const chain = (value: any): any => ({
  then: (cb: any) => {
    const result = cb(value)
    return result && typeof result.then === 'function' ? result : chain(result)
  }
})

describe('ttAccessibility', () => {
  let win: any
  let violations: any[]

  beforeEach(() => {
    violations = []
    win = {
      document: { name: 'aut-document' },
      eval: vi.fn(),
      axe: { run: vi.fn(() => chain({ violations })) }
    }
    ;(global as any).cy = {
      log: vi.fn(),
      readFile: vi.fn(() => chain('axe source')),
      window: vi.fn(() => chain(win))
    }
  })

  test('evaluates axe-core in the page and checks the whole document', () => {
    ttAccessibility()
    expect((global as any).cy.readFile.mock.calls[0][0]).toContain(
      'axe-core/axe.min.js'
    )
    expect(win.eval).toHaveBeenCalledWith('axe source')
    expect(win.axe.run).toHaveBeenCalledWith(win.document, {})
  })

  test('passes context and options to axe', () => {
    const options = { runOnly: ['wcag2a'] }
    ttAccessibility('.main-content', options)
    expect(win.axe.run).toHaveBeenCalledWith('.main-content', options)
  })

  test('throws with the violations', () => {
    violations = [violation]
    expect(() => ttAccessibility()).toThrow('image-alt')
  })

  test('formats rule, impact and selectors', () => {
    expect(formatViolations([violation])).toBe(
      'Accessibility violations detected (1):\n' +
        '[critical] image-alt: Images must have alternative text\n' +
        '  img.hero, #logo'
    )
  })
})
