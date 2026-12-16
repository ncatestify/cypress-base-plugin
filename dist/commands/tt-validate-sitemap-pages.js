"use strict";
/// <reference path="../index.d.ts" />
Object.defineProperty(exports, "__esModule", { value: true });
exports.ttValidateSitemapPages = void 0;
const isInternal_1 = require("../utils/isInternal");
const tt_only_one_h1_1 = require("./tt-only-one-h1");
const tt_validate_title_tag_1 = require("./tt-validate-title-tag");
const tt_validate_meta_description_1 = require("./tt-validate-meta-description");
const tt_validate_viewport_meta_1 = require("./tt-validate-viewport-meta");
const tt_validate_canonical_url_1 = require("./tt-validate-canonical-url");
const tt_validate_all_images_response_status_ok_1 = require("./tt-validate-all-images-response-status-ok");
const tt_validate_form_labels_1 = require("./tt-validate-form-labels");
const runPageChecks = (url) => {
    (0, tt_only_one_h1_1.ttOnlyOneH1)();
    (0, tt_validate_title_tag_1.ttValidateTitleTag)();
    (0, tt_validate_meta_description_1.ttValidateMetaDescription)();
    (0, tt_validate_viewport_meta_1.ttValidateViewportMeta)();
    (0, tt_validate_canonical_url_1.ttValidateCanonicalUrl)();
    (0, tt_validate_all_images_response_status_ok_1.ttValidateAllImagesResponseStatusOk)(url);
    (0, tt_validate_form_labels_1.ttValidateFormLabels)();
};
const ttValidateSitemapPages = (limit = 20, exclude = [], sitemapPath = '/sitemap.xml') => {
    cy.log('ttValidateSitemapPages - NCA TESTIFY');
    return cy.ttValidateSitemap(false, sitemapPath).then((urls) => {
        const pages = urls
            .filter((url) => (0, isInternal_1.isInternal)(url))
            .filter((url) => !exclude.some((part) => url.includes(part)))
            .slice(0, limit > 0 ? limit : undefined);
        if (pages.length === 0) {
            throw new Error(`No sitemap pages to visit (from ${sitemapPath})`);
        }
        cy.log(`Visiting and validating ${pages.length} of ${urls.length} pages`);
        // eslint-disable-next-line cypress/no-assigning-return-values -- conditional chain composition, the chain itself is returned, not its subject
        let chain = cy.wrap(null);
        pages.forEach((url) => {
            chain = chain
                .then(() => {
                cy.log(`Page: ${url}`);
                return null;
            })
                .then(() => cy.visit(url))
                .then(() => {
                runPageChecks(url);
                return null;
            });
        });
        return chain.then(() => pages);
    });
};
exports.ttValidateSitemapPages = ttValidateSitemapPages;
