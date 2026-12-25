# YOUR BRIDGE HOME — translation coverage audit

## Current state

The page offers Spanish (ES), English (EN) and Russian (RU) in a single client-side language selector. The translation engine walks static text nodes and common form attributes, preserving the original Spanish text as the lookup key. Text that is not present in the selected dictionary falls back to the original Spanish string; the page therefore remains usable but may be mixed-language.

The original dictionaries contained 212 unique EN keys and 210 unique RU keys. The branch now adds two supplemental mapping groups: 76 navigation/community entries per language, plus 130 English and 128 Russian mappings focused on service sections, visa guidance, remittance information, Bridge Social, marketplace and common actions. Some entries overlap existing keys and are deliberately applied as additive overrides. These counts describe the new supplemental maps, not complete page coverage.

## Phase 2 coverage expansion

An additive EN/RU translation pass now covers the main service section headings and explanatory text, remittances and Russia–Cuba information, legal/consular guidance, community publishing and safety notices, marketplace actions, news labels, and common request/confirmation messages. It also covers split heading fragments used by the existing HTML markup (for example, the separate words in “Nuestros servicios” and “Planes de recargas”).

The Chromium test now checks representative translated content from the services, top-ups, tickets, remittances, legal guidance, and the two distinct news areas in both English and Russian, in addition to the existing ES → EN → RU → ES selector and persistence checks. These assertions provide regression coverage for those representative areas; they do not certify every string or every dynamic database record.

## Phase 3 coverage expansion

The next pass adds exact-key translations for public section headings that were previously left in Spanish, including the community, country groups, YBH Academy, polls, Bridge news, top-up plans, tickets, remittances, currency conversion, cash delivery, official Cuban resources and the marketplace. It also adds translations for community category buttons, public form prompts, several common input placeholders, and visible navigation controls. English and Russian are both covered.

The Chromium regression test now checks these additional public headings and the first community text-area prompt in both languages, alongside the earlier selector, hero, news separation and persistence checks. A previous run had failed because its ticket-heading assertion expected wording that did not match the page's actual split heading; the assertion has been aligned with the actual visible heading and the expanded exact-key mappings.

## Phase 4 — split headings, forms and dynamic accessible content

A browser-test failure exposed a real translation gap: several section headings are split by inline gold-highlight spans, so the existing text-node dictionary could not match the complete phrase. The language switch now handles the five affected section headings as paired text fragments while preserving their existing span styling and restoring the correct fragments on repeated language changes. Coverage includes services, top-up plans, flight tickets, remittances and legal/consular procedures.

The Chromium test now asserts the rendered heading text for those sections in English and Russian, checks the community composer placeholder by its stable element ID, and injects a temporary test-only button to verify that dynamically inserted text, title and aria-label attributes are translated. The injected element is confined to the test page and does not write to Supabase or persist user data.

The test does not click real submission, payment, login or administrative controls. Those actions can reach live services and are outside a safe read-only browser regression test. Dynamic database records and user-generated content remain untranslated by design unless a separate safe translation policy is defined.

## Phase 5 — native dialogs and action feedback

The interface contains native browser dialogs (alert, confirm and prompt) that are not part of the DOM and therefore are not covered by the page text-node translation pass. Added a narrow language-aware wrapper for these three dialog APIs, with Spanish preserved as the source language and translated messages for English and Russian. The mapping covers common validation, save, delete confirmation, moderation, poll, product, rate and transaction messages, including safe prefixes for messages that append dynamic service errors or currency names.

The Chromium regression test now opens test-only alert, confirm and prompt dialogs in ES, EN and RU and checks the displayed text, including a dynamic rate prompt. The test dismisses the dialogs and does not invoke any real form submission, deletion, payment, authentication or administrative operation. Unmapped dynamic backend error details remain unchanged after the translated prefix so the underlying diagnostic is not lost.

## Phase 6 — static modal interface and administrative navigation

Added English and Russian translations for the existing login, request-receipt and administration overlays. This includes their headings, explanatory text, form labels and password placeholder, receipt labels, print/close controls, and the static administration navigation labels. Brand and product names remain unchanged. Dynamic records, server errors and user-generated text are not translated by this pass.

The Chromium regression test reveals the three existing overlays by changing only their CSS visibility class, then checks representative text in English and Russian. It does not click sign-in, print, tab actions, push activation, or any administrative control; no authentication, database write, payment, notification subscription or form submission is performed. Spanish remains the source language.

## Phase 7 — browser inventory and audited interface translation pass (2026-12-24)

A read-only Chromium inventory was added for visible static DOM text and the `placeholder`, `title`, `aria-label` and `alt` attributes. The test blocks external API/data requests, including Supabase, and does not sign in, submit forms, make payments or invoke administrative actions. Its first baseline captured 402 Spanish, 400 English and 194 Russian unique visible strings/attributes. It flagged 170 unchanged candidates; this is a review queue, not a count of translation errors, because it includes brand names, country names, phone numbers, URLs, rates, amounts and other values that must remain unchanged or be treated separately.

An additive EN/RU pass now translates audited public interface wording: loading and empty-state messages, visa-country carousel accessible labels, country names, section/navigation labels, travel and remittance descriptions, payment and tracking prompts, Android install guidance, footer slogans, admin role labels and selected form placeholders. Existing brand names, contact details, URLs, rates, amounts and transaction identifiers are preserved. The Russian-only informal-market note was translated as prose while retaining its date/time and financial units.

The Chromium regression test now checks representative new EN/RU translations, including visa carousel accessible names, footer slogans and form placeholders, in addition to the earlier selector, modal and dialog coverage. This pass does not translate Supabase-generated records, news submitted by administrators, user-generated content or other dynamic database values.
The first post-translation inventory reduced unchanged candidates from 170 to 57; after localizing the community country label and selected financial labels, a second inventory reported 56 candidates. Most remaining entries are intentional unchanged content (rates and amounts, product/brand names, URLs, contact details, abbreviations and country names that are identical in English). A final small follow-up also localized the flag-prefixed Cuba clock label and added a regression assertion. The inventory is a conservative string-level comparison, so it can flag a string that is correctly translated in one context but appears unchanged elsewhere.

## Known limitations

- The dictionaries are not yet a complete inventory of all visible text.
- Some page areas are rendered dynamically from Supabase or other data sources. Their content may not be covered by static dictionary entries.
- Text split across nested HTML elements may be translated in separate fragments and needs browser testing.
- Proper names, brand names, user-generated content, prices, rates, identifiers and official/legal text should not be translated blindly.
- Translation completeness cannot be certified from dictionary key counts alone.
- Dedicated English and Russian SEO landing pages at `/en/` and `/ru/` are included in `main` after PR #9 was merged. GitHub Pages deployment #231 completed successfully for merge commit `65d6b9a7ee04356fe9efe6cada2c7df31aa5422f`. The root page was reachable during the post-deploy check; the web inspection service could not open the two subroutes, so direct public rendering of those URLs remains to be confirmed in a normal browser. The landing pages are concise entry points, not complete translated copies of the application.

## Next translation work

1. Build a browser-based inventory of visible ES text nodes and accessible attributes by page section.
2. Add EN/RU translations section by section, preserving product names, rates, identifiers and dynamic data.
3. Test switching ES → EN → RU → ES on desktop and Android, including forms, menus, modal dialogs, news and dynamically loaded content.
4. Review the meaning and tone of travel, remittance, visa and payment terms before public release.

## Informational pages and legal content

No legal policy page has been fabricated. The operator's legal identity, contact address, actual service countries, data retention and processors are not yet confirmed. Until those facts exist, only a non-legal project/about information page can safely describe the platform as being in development. Privacy, terms, cookies, consumer disclosures and regulated-service statements must be written only after the actual practices and applicable jurisdictions are established.

## Scope

This audit and translation expansion are kept on the existing international-readiness branch. No visual redesign, database/schema change, payment activation, analytics tracking, legal assertion, merge or deployment is included.


## Phase 2 — language-specific SEO entry routes

The root Spanish page now advertises reciprocal hreflang alternates for Spanish, English and Russian. Dedicated English and Russian entry pages are available at `/en/` and `/ru/`, each with a self-referencing canonical URL, reciprocal hreflang links, localized title and description, Open Graph metadata and WebPage JSON-LD. Both routes are included in the existing sitemap.

The entry pages are intentionally concise localized search landing pages, not complete translated clones of the interactive YBH application. Their primary action opens the existing application with `?lang=en` or `?lang=ru`; the application now reads that parameter on initial load and applies the existing language dictionary. The Spanish root remains the default and x-default URL.

Automated browser checks cover both localized entry routes, canonical and hreflang metadata, localized titles, CTA destinations, and initial language selection from the query parameter. This does not certify full translation coverage; untranslated static or dynamic content may remain. User-generated/database content is not automatically translated.


## Phase 8 — action labels, forms and service controls (2026-12-24)

A read-only browser check of the published application with `?lang=en` confirmed that the language parameter selects English and translates the navigation, hero heading, quick actions and the separate Important news / Regular news headings. It also exposed remaining Spanish labels in top-up and ticket actions, banner accessible labels, community reactions and comments, community post-type options, ticket details, procedure actions, exchange controls, mission country labels and marketplace filters.

This additive pass maps those audited exact phrases in English and Russian. It preserves the existing design, rates, identifiers, dynamic records and service data. The Chromium regression suite adds a temporary DOM fixture to verify text nodes, select-option labels, button labels and accessible title/aria-label attributes in both languages. The fixture is test-only and does not submit forms or write to Supabase.

The browser audit also confirmed that translation coverage is still not complete across every dynamically generated or database-provided phrase. This phase addresses the named interface gaps only; it does not certify full application localization.


## Phase 9 — mobile header, duplicate display rows and remaining select labels (2026-12-24)

The mobile header now places the YOUR BRIDGE HOME wordmark on its own row and the clock, language selector, Admin and menu controls on a second row. This removes the conflicting clock-width rules that competed with the wordmark. The mobile browser test checks the actual bounding boxes at 390×844, verifies that the two rows do not overlap, and checks that both fit the viewport.

The world-clock ticker had two separate La Habana entries and updated both IDs with the same time zone. The duplicate ticker item and its updater were removed; one Havana clock remains.

The currency display now collapses exact duplicate rows (same currency, flag and buy/sell values) without changing Supabase data. If a currency has different active rates, both rows remain visible and the selector labels include the respective buy/sell values so the user can distinguish them. The simulator and WhatsApp request resolve the selected original row by index, avoiding the previous ambiguous first-match lookup. Regression tests cover exact duplicates and conflicting USD rates. The currency calculation assertion normalizes locale-specific separators before checking the numeric result.

Public community category cards now suppress exact duplicate names while preserving distinct names such as “Preguntas” and “Preguntas y respuestas”. The administration list still shows all source rows so an administrator can inspect and remove duplicates deliberately; no database rows are deleted or changed.

Added EN/RU translations for the default Bridge Mission country and recipient options, marketplace category labels, remaining community country wording, generic bank-transfer/ruble labels, rental request wording and audited legal-procedure category labels. Brand names, currency codes, rates, amounts and user-generated records remain unchanged.

The phase-9 Chromium and repository validation workflow completed successfully on the code revision `f1db134ab89cb531383d149ded69401fb9ee85e6` (Actions run `51530221605`). This phase does not change Supabase records, schema, RLS, authentication, payment settings, push notifications, news content, rates or the page design. It does not claim complete translation of arbitrary administrator-entered or database-generated text.
