import type { AxeResults, ElementContext, Result, RunOptions } from 'axe-core'

type AxeWindow = Cypress.AUTWindow & {
  axe: {
    run: (
      context: ElementContext,
      options: RunOptions
    ) => Promise<Pick<AxeResults, 'violations'>>
  }
}

const AXE_FALLBACK_PATH = 'node_modules/axe-core/axe.min.js'

/**
 * Bundlers replace require.resolve with the path of the module relative to
 * the project root. The fallback covers bundlers without require support.
 */
const resolveAxePath = (): string =>
  typeof require === 'function' && typeof require.resolve === 'function'
    ? require.resolve('axe-core/axe.min.js')
    : AXE_FALLBACK_PATH

export const formatViolations = (violations: Result[]): string => {
  const lines = violations.map(({ id, impact, help, nodes }) => {
    const selectors = nodes.map((node) => node.target.join(' ')).join(', ')
    return `[${impact ?? 'unknown'}] ${id}: ${help}\n  ${selectors}`
  })
  return `Accessibility violations detected (${violations.length}):\n${lines.join('\n')}`
}

export const ttAccessibility = (
  context?: ElementContext,
  options: RunOptions = {}
): void => {
  cy.log('ttAccessibility - NCA TESTIFY')

  cy.readFile(resolveAxePath(), { log: false }).then((source: string) => {
    cy.window({ log: false })
      .then((win) => {
        win.eval(source)
        return (win as AxeWindow).axe.run(context ?? win.document, options)
      })
      .then(({ violations }) => {
        if (violations.length > 0) {
          throw new Error(formatViolations(violations))
        }
      })
  })
}
