# YBH international routes — phase 2

Date: 2026-12-24

## Delivered in this branch
- Added indexable English and Russian entry pages at `/en/` and `/ru/`.
- Added self-canonical URLs, reciprocal `hreflang` links for Spanish, English, Russian and `x-default`.
- Added localized title, description, Open Graph metadata and WebPage JSON-LD to each localized entry page.
- Added the localized URLs to the existing sitemap.
- Added language query initialization to the existing main page so the entry-page CTA opens the current full YBH application with EN or RU selected.
- Preserved the existing Spanish root URL as the default and canonical URL.

## Important scope boundary
The /en/ and /ru/ pages are localized search landing pages, not complete duplicate copies of every YBH feature. The full interactive application remains at the root URL and receives the requested language through `?lang=en` or `?lang=ru`. The client-side dictionaries still have documented coverage gaps; untranslated source strings may remain in Spanish. Dynamic user-generated and database content is not automatically translated.

## Validation status — 2026-12-24
- GitHub Actions push workflow #107 passed on commit `2322bc170bd7a72fb61ce2a5c0a3a9550f79be2c`.
- GitHub Actions pull request workflow #108 passed on the same commit.
- Chromium language selector and initial query-parameter selection checks passed.
- International route, canonical, hreflang, metadata and sitemap checks passed.
- Inline JavaScript syntax and additive SQL marker checks passed.
- The whitespace-normalization regression test was corrected and an explicit newline/space assertion was added.

## Publication status
The PR is still open and unmerged. The public Spanish root page responds, but public access to `/en/` and `/ru/` has not been verified. This is expected to remain unconfirmed until the branch is merged and GitHub Pages deploys the new files. Do not describe the language routes as published before checking both URLs after deployment.

## Remaining work
- Complete the translation coverage review and document any remaining visible Spanish text in EN/RU.
- After explicit owner approval, merge the PR and verify the GitHub Pages deployment plus both language routes.
- Continue with full translation coverage as a separate phase; this PR does not certify the entire application as translated.

No Supabase, payment, exchange-rate, news, authentication or administrative data was modified. No legal entity, licence, address, payment integration or regulatory status is asserted.
