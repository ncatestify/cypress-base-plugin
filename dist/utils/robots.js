"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isBlockedByRobotsTxt = exports.hasNoindex = void 0;
/**
 * Checks a robots meta tag or an X-Robots-Tag header for noindex. Directives
 * for other crawlers such as 'otherbot: noindex' are ignored.
 */
const hasNoindex = (directives) => /(^|,)\s*(googlebot:\s*)?(noindex|none)\s*(,|$)/i.test(directives);
exports.hasNoindex = hasNoindex;
const parseRules = (robotsTxt) => {
    const groups = new Map();
    let agents = [];
    let readingAgents = false;
    robotsTxt.split(/\r?\n/).forEach((line) => {
        const match = line
            .replace(/#.*/, '')
            .match(/^\s*(user-agent|allow|disallow)\s*:\s*(.*?)\s*$/i);
        if (!match)
            return;
        const [, field, value] = match;
        if (field.toLowerCase() === 'user-agent') {
            if (!readingAgents)
                agents = [];
            readingAgents = true;
            const agent = value.toLowerCase();
            agents.push(agent);
            if (!groups.has(agent))
                groups.set(agent, []);
            return;
        }
        readingAgents = false;
        // An empty Disallow allows everything
        if (value === '')
            return;
        agents.forEach((agent) => {
            var _a;
            return (_a = groups
                .get(agent)) === null || _a === void 0 ? void 0 : _a.push({ allow: field.toLowerCase() === 'allow', path: value });
        });
    });
    return groups;
};
const matchesPath = (rulePath, path) => {
    const endsHere = rulePath.endsWith('$');
    const pattern = (endsHere ? rulePath.slice(0, -1) : rulePath)
        .split('*')
        .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
        .join('.*');
    return new RegExp(`^${pattern}${endsHere ? '$' : ''}`).test(path);
};
/**
 * Checks whether robots.txt blocks a path for Google. As in Google's
 * specification the longest matching rule wins, and Allow wins a tie.
 *
 * @param path - Path including the query string
 */
const isBlockedByRobotsTxt = (robotsTxt, path) => {
    var _a, _b;
    const groups = parseRules(robotsTxt);
    const rules = (_b = (_a = groups.get('googlebot')) !== null && _a !== void 0 ? _a : groups.get('*')) !== null && _b !== void 0 ? _b : [];
    const winner = rules
        .filter((rule) => matchesPath(rule.path, path))
        .sort((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow))[0];
    return winner !== undefined && !winner.allow;
};
exports.isBlockedByRobotsTxt = isBlockedByRobotsTxt;
