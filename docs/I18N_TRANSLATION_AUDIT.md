# YOUR BRIDGE HOME — translation coverage audit

## Current state

The page offers Spanish (ES), English (EN) and Russian (RU) in a single client-side language selector. The translation engine walks static text nodes and common form attributes, preserving the original Spanish text as the lookup key. Text that is not present in the selected dictionary falls back to the original Spanish string; the page therefore remains usable but may be mixed-language.

At the start of this audit, the EN dictionary contained 212 unique keys and the RU dictionary contained 210 unique keys. A supplemental set of 76 navigation/community mappings has now been added to each language, covering high-visibility navigation labels, the Bridge Social introduction, community controls and common status/action words. Some mappings may overlap existing entries; this is an additive reinforcement, not a claim that the entire site is translated.

## Known limitations

- The dictionaries are not yet a complete inventory of all visible text.
- Some page areas are rendered dynamically from Supabase or other data sources. Their content may not be covered by static dictionary entries.
- Text split across nested HTML elements may be translated in separate fragments and needs browser testing.
- Proper names, brand names, user-generated content, prices and official/legal text should not be translated blindly.
- Translation completeness cannot be certified from dictionary key counts alone.

## Next translation work

1. Build a browser-based inventory of visible ES text nodes and accessible attributes by page section.
2. Add EN/RU translations section by section, preserving product names, rates, identifiers and dynamic data.
3. Test switching ES → EN → RU → ES on desktop and Android, including forms, menus, modal dialogs, news and dynamically loaded content.
4. Review the meaning and tone of travel, remittance, visa and payment terms before public release.

## Informational pages and legal content

No legal policy page has been fabricated. The operator's legal identity, contact address, actual service countries, data retention and processors are not yet confirmed. Until those facts exist, only a non-legal project/about information page can safely describe the platform as being in development. Privacy, terms, cookies, consumer disclosures and regulated-service statements must be written only after the actual practices and applicable jurisdictions are established.

## Scope

This audit and translation expansion are kept on the existing international-readiness branch. No visual redesign, database/schema change, payment activation, analytics tracking, legal assertion, merge or deployment is included.
