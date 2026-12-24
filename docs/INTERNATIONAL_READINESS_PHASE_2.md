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

## Validation still required
- HTML and JSON-LD syntax checks.
- Verify that the query parameter is applied by the existing startup language initialization.
- Browser checks for EN and RU entry pages, metadata, canonical and hreflang links, and CTA language selection.
- Sitemap XML parsing.
- GitHub Actions validation and Pages deployment after merge.

No Supabase, payment, exchange-rate, news, authentication or administrative data was modified. No legal entity, licence, address, payment integration or regulatory status is asserted.
