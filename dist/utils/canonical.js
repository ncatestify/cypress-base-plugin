"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canonicalPointsToHomepage = void 0;
const isHomepage = (path) => /^\/*$/.test(path);
/**
 * A canonical URL pointing to the homepage removes the page from search
 * results. Only paths are compared, so staging hosts with production
 * canonicals work. Other differences are legitimate, e.g. for filtered lists.
 */
const canonicalPointsToHomepage = (canonicalPath, pagePath) => isHomepage(canonicalPath) && !isHomepage(pagePath);
exports.canonicalPointsToHomepage = canonicalPointsToHomepage;
