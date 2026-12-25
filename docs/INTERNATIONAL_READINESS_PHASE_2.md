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
- GitHub Actions push workflow #107 and pull request workflow #108 passed on commit `2322bc170bd7a72fb61ce2a5c0a3a9550f79be2c`.
- Final head commit `fbc9d24b2b02b3793492f00b469b986b6f0c7da7` also passed both `validate` checks before merge.
- Chromium language selector and initial query-parameter selection checks passed.
- International route, canonical, hreflang, metadata and sitemap checks passed.
- Inline JavaScript syntax and additive SQL marker checks passed.
- The whitespace-normalization regression test was corrected and an explicit newline/space assertion was added.

## Publication status
PR #9 was merged into `main` on 2026-12-24. Merge commit: `65d6b9a7ee04356fe9efe6cada2c7df31aa5422f`. GitHub Pages deployment #231 completed successfully for that commit. The Spanish root page was reachable during post-deployment inspection. The web inspection service could not open `/en/` or `/ru/`; this is an inspection limitation, not proof that the files are missing. Confirm both routes in a normal browser before treating their public rendering as verified.

## Remaining work
- Complete the translation coverage review and document any remaining visible Spanish text in EN/RU.
- Verify `/en/`, `/ru/`, `/?lang=en` and `/?lang=ru` in a normal browser on desktop and Android.
- Continue with full translation coverage as a separate phase; this PR does not certify the entire application as translated.

No Supabase, payment, exchange-rate, news, authentication or administrative data was modified. No legal entity, licence, address, payment integration or regulatory status is asserted.
