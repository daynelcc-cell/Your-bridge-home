# YOUR BRIDGE HOME — international readiness (phase 1)

## Project status: foundation in development

YOUR BRIDGE HOME is currently being built as a digital platform. This repository does not yet assert that the operator has a registered company, business licence, tax registration or authorization to provide regulated services in every country. Do not add such claims unless the owner supplies verified details.

The absence of legal documents does not block technical preparation. It does mean that public legal notices, payment collection and country-specific compliance claims must wait until the underlying facts are known.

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

## Practical preparation while the project is being built

These are information-gathering steps, not legal declarations and not a requirement to obtain every document before continuing technical development:

1. Decide which services will initially be offered and in which countries they will actually be available.
2. Keep a simple inventory of personal data the site collects (for example, contact details, travel requests and uploaded documents), why each item is needed, where it is stored and who can access it.
3. Identify the real operator/contact details when they are established. Until then, do not publish invented company details or imply that a legal entity already exists.
4. Keep payment methods informational only. Do not collect card details or activate a payment gateway until provider eligibility, account ownership, fees, refunds and settlement are confirmed.
5. Before accepting real customer requests at scale, review the applicable privacy, consumer, travel and remittance obligations for the countries involved.

## Remaining work for a complete international launch

1. Audit every visible and dynamically generated text node for translation coverage in ES/EN/RU; the existing dictionary has fallback-to-source behavior, so its key count alone does not prove complete translation.
2. Build genuine language-specific routes and add reciprocal hreflang/canonical links plus a complete sitemap.
3. Confirm the operator's legal identity, business address, contact details, service jurisdictions, data retention and processors; then prepare reviewed privacy, terms, cookie and consumer information.
4. Choose target markets and verify payment-provider eligibility before implementing payment collection.
5. Connect Search Console and privacy-respecting analytics only after the owner verifies the properties and approves the data collection.
6. Run Lighthouse/mobile tests and verify image loading on real devices and slower networks.

## Validation

The repository workflow checks inline JavaScript syntax and verifies the international metadata/helper markers. This is a source-level validation, not a substitute for browser, legal, payment or Search Console verification.
