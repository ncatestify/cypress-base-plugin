interface Rule {
  allow: boolean
  path: string
}

/**
 * Checks a robots meta tag or an X-Robots-Tag header for noindex. Directives
 * for other crawlers such as 'otherbot: noindex' are ignored.
 */
export const hasNoindex = (directives: string): boolean =>
  /(^|,)\s*(googlebot:\s*)?(noindex|none)\s*(,|$)/i.test(directives)

const parseRules = (robotsTxt: string): Map<string, Rule[]> => {
  const groups = new Map<string, Rule[]>()
  let agents: string[] = []
  let readingAgents = false

  robotsTxt.split(/\r?\n/).forEach((line) => {
    const match = line
      .replace(/#.*/, '')
      .match(/^\s*(user-agent|allow|disallow)\s*:\s*(.*?)\s*$/i)
    if (!match) return

    const [, field, value] = match
    if (field.toLowerCase() === 'user-agent') {
      if (!readingAgents) agents = []
      readingAgents = true
      const agent = value.toLowerCase()
      agents.push(agent)
      if (!groups.has(agent)) groups.set(agent, [])
      return
    }

    readingAgents = false
    // An empty Disallow allows everything
    if (value === '') return
    agents.forEach((agent) =>
      groups
        .get(agent)
        ?.push({ allow: field.toLowerCase() === 'allow', path: value })
    )
  })

  return groups
}

const matchesPath = (rulePath: string, path: string): boolean => {
  const endsHere = rulePath.endsWith('$')
  const pattern = (endsHere ? rulePath.slice(0, -1) : rulePath)
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('.*')
  return new RegExp(`^${pattern}${endsHere ? '$' : ''}`).test(path)
}

/**
 * Checks whether robots.txt blocks a path for Google. As in Google's
 * specification the longest matching rule wins, and Allow wins a tie.
 *
 * @param path - Path including the query string
 */
export const isBlockedByRobotsTxt = (
  robotsTxt: string,
  path: string
): boolean => {
  const groups = parseRules(robotsTxt)
  const rules = groups.get('googlebot') ?? groups.get('*') ?? []

  const winner = rules
    .filter((rule) => matchesPath(rule.path, path))
    .sort(
      (a, b) =>
        b.path.length - a.path.length || Number(b.allow) - Number(a.allow)
    )[0]

  return winner !== undefined && !winner.allow
}
