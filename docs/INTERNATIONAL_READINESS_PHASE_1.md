# YOUR BRIDGE HOME — international readiness (phase 1)

## Included in this change

- Adds a conservative Schema.org WebSite description for the existing canonical GitHub Pages URL and the three languages currently offered by the interface (Spanish, English and Russian).
- Adds resource preconnect hints for the existing font and CDN origins.
- Adds window.YBH_I18N_TOOLS with browser-language detection (suggestion only; it does not change the user's choice), and locale-aware number, currency and date formatters using Intl.
- Applies lazy loading and asynchronous decoding to non-hero images, including images added dynamically. Hero/banner imagery is intentionally excluded.
- Preserves the existing visual design, Supabase setup, payment methods, services, news areas and admin workflows.

## Important SEO limitation

The current site is a single canonical URL whose language is changed client-side. It does not yet have separate, crawlable /es/, /en/ and /ru/ pages. Therefore this phase deliberately does not publish misleading hreflang alternates pointing all languages to the same URL. A later phase should create real language-specific routes/pages (with canonical URLs and reciprocal hreflang) and update the sitemap only after those pages exist.

## Items intentionally not activated

- No Stripe, PayPal, Mercado Pago or other payment gateway was connected. Availability and merchant eligibility depend on the business's legal country, entity and supported settlement country.
- No analytics tags or advertising trackers were added. A consent manager must be designed before introducing non-essential cookies or tracking, especially for visitors in the EEA/UK.
- No privacy policy, terms, tax claims, refund rules or country-specific legal text was fabricated. These require the operator's legal identity, contact details, service countries, data flows and actual business practices.
- No Cloudflare plan, domain, DNS, Supabase project, database table, secret or paid service was changed.

## Remaining work for a complete international launch

1. Audit every visible and dynamically generated text node for translation coverage in ES/EN/RU; the existing dictionary has fallback-to-source behavior, so its key count alone does not prove complete translation.
2. Build genuine language-specific routes and add reciprocal hreflang/canonical links plus a complete sitemap.
3. Confirm the operator's legal identity, business address, contact details, service jurisdictions, data retention and processors; then prepare reviewed privacy, terms, cookie and consumer information.
4. Choose target markets and verify payment-provider eligibility before implementing payment collection.
5. Connect Search Console and privacy-respecting analytics only after the owner verifies the properties and approves the data collection.
6. Run Lighthouse/mobile tests and verify image loading on real devices and slower networks.

## Validation

The repository workflow checks inline JavaScript syntax and verifies the international metadata/helper markers. This is a source-level validation, not a substitute for browser, legal, payment or Search Console verification.
