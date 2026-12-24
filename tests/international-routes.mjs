import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const base = "https://daynelcc-cell.github.io/Your-bridge-home/";
const [main, en, ru, sitemap] = await Promise.all([
  readFile("index.html", "utf8"),
  readFile("en/index.html", "utf8"),
  readFile("ru/index.html", "utf8"),
  readFile("sitemap.xml", "utf8")
]);

function verifyPage(html, lang, url) {
  assert.match(html, new RegExp(`<html lang="${lang}"`), `${lang}: html lang`);
  assert.ok(html.includes(`<link rel="canonical" href="${url}">`), `${lang}: canonical`);
  for (const [code, href] of [
    ["es", base], ["en", base + "en/"], ["ru", base + "ru/"], ["x-default", base]
  ]) {
    assert.ok(html.includes(`hreflang="${code}" href="${href}"`), `${lang}: hreflang ${code}`);
  }
  assert.ok(html.includes(`"inLanguage":"${lang}"`) || html.includes(`"inLanguage": ["es", "en", "ru"]`), `${lang}: structured language metadata`);
  assert.ok(html.includes("<title>") && html.includes('name="description"'), `${lang}: title and description`);
}
verifyPage(main, "es", base);
verifyPage(en, "en", base + "en/");
verifyPage(ru, "ru", base + "ru/");
assert.ok(sitemap.includes(`<loc>${base}en/</loc>`), "English route in sitemap");
assert.ok(sitemap.includes(`<loc>${base}ru/</loc>`), "Russian route in sitemap");
assert.ok(main.includes("get('lang')") && main.includes("changeLanguage(ybhCurrentLang)"), "route language is applied on initial load");
console.log("PASS: ES/EN/RU canonical, reciprocal hreflang, metadata, sitemap and route language initialization.");
