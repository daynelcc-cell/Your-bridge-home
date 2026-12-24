import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const en = await readFile(new URL("en/index.html", root), "utf8");
const ru = await readFile(new URL("ru/index.html", root), "utf8");
const sitemap = await readFile(new URL("sitemap.xml", root), "utf8");
const main = await readFile(new URL("index.html", root), "utf8");

for (const [html, lang, canonical, title, action] of [
  [en, "en", "https://daynelcc-cell.github.io/Your-bridge-home/en/", "YOUR BRIDGE HOME | Travel", "../?lang=en"],
  [ru, "ru", "https://daynelcc-cell.github.io/Your-bridge-home/ru/", "YOUR BRIDGE HOME | Поездки", "../?lang=ru"]
]) {
  assert.match(html, new RegExp(`<html lang="${lang}"`));
  assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`));
  assert.ok(html.includes(`<title>${title}`));
  assert.ok(html.includes(`href="${action}`));
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /<meta name="description"/);
}
assert.ok(sitemap.includes("Your-bridge-home/en/"));
assert.ok(sitemap.includes("Your-bridge-home/ru/"));
assert.ok(main.includes("new URLSearchParams(window.location.search).get('lang')"));
for (const html of [en, ru]) {
  for (const match of html.matchAll(/href="\.\.\/(?:\?lang=(?:en|ru))#([^"]+)"/g)) {
    assert.ok(main.includes('id="' + match[1] + '"'), 'Missing main-page section #' + match[1]);
  }
}
assert.ok(!en.includes('hreflang='));
assert.ok(!ru.includes('hreflang='));
console.log("PASS: English/Russian route metadata, canonical URLs, language entry links and sitemap.");
