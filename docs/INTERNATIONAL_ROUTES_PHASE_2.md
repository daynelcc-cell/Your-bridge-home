# YOUR BRIDGE HOME — international routes, phase 2

## Delivered in this branch

- Added static English and Russian entry pages at `/en/` and `/ru/` with localized titles, descriptions, canonical URLs, Open Graph metadata and WebPage structured data.
- Added language-specific entry links for the existing travel, remittance, top-up, rates, procedures and news sections.
- Added direct language selection to the main application through `?lang=es`, `?lang=en` and `?lang=ru`. The URL parameter takes precedence on entry; the selected language is then persisted using the existing `ybh_lang` localStorage key.
- Added the two localized routes to the existing sitemap.
- Added browser and static checks for direct language entry, localized metadata, route links and sitemap inclusion.

## SEO decision: no hreflang yet

The English and Russian routes are localized discovery/entry pages, not complete one-to-one translations of the Spanish application. They therefore do not claim to be equivalent alternate-language copies and do not emit `hreflang` annotations. The main application still changes language client-side at one canonical URL. A complete crawlable language version of every service and content page is a separate later phase; hreflang should be added only when those equivalent pages exist.

## Content and legal boundaries

These pages describe the platform's information categories without promising service availability, quoting prices or rates, asserting company registration, claiming licences, or inventing payment integrations. Visa and entry requirements are explicitly directed to the relevant official authorities. The existing main page and its sections remain the source of live service information.

## Scope exclusions

No Supabase, payment, rate, news, account, admin, DNS, domain, plan or billing changes. No legal policies or operator identity statements were fabricated. No visual changes were made to the main application.

## Validation

The workflow checks direct query-based language selection in Chromium, the localized route metadata and links, sitemap entries, existing language regressions, inline JavaScript syntax and existing SQL markers. Passing checks establish static and browser behavior only; they do not prove that search engines have indexed the pages or that every dynamic record is translated.
