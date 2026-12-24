import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const server = createServer((_req, res) => {
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(html);
});
await new Promise(resolve => server.listen(4174, "127.0.0.1", resolve));

let browser;
try {
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage();
  await page.route("**/*", route => {
    const url = route.request().url();
    if (url.startsWith("http://127.0.0.1:4174/")) return route.continue();
    if (url.startsWith("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2")) return route.continue();
    return route.abort();
  });

  async function snapshot(lang) {
    await page.goto(`http://127.0.0.1:4174/?lang=${lang}`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(expected => document.documentElement.lang === expected, lang);
    await page.waitForTimeout(350);
    return page.evaluate(() => {
      const normalize = value => String(value ?? "").replace(/\\s+/g, " ").trim();
      const visible = el => {
        if (!el || !el.isConnected) return false;
        const style = getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden" &&
          style.opacity !== "0" && el.getClientRects().length > 0;
      };
      const selectorFor = el => {
        const parts = [];
        for (let node = el; node && node.nodeType === 1 && parts.length < 5; node = node.parentElement) {
          let part = node.tagName.toLowerCase();
          if (node.id) { part += "#" + node.id; parts.unshift(part); break; }
          const classes = [...node.classList].slice(0, 2);
          if (classes.length) part += "." + classes.join(".");
          parts.unshift(part);
        }
        return parts.join(" > ");
      };
      const records = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const value = normalize(node.nodeValue);
        const parent = node.parentElement;
        if (!value || value.length < 2 || !visible(parent) ||
            parent.closest("script,style,noscript,svg,template") ||
            /^[\\d\\W_]+$/.test(value)) continue;
        records.push({ kind: "text", selector: selectorFor(parent), value });
      }
      const attrs = ["placeholder", "title", "aria-label", "alt"];
      for (const el of document.body.querySelectorAll("*")) {
        if (!visible(el) || el.closest("script,style,noscript,svg,template")) continue;
        for (const attr of attrs) {
          const value = normalize(el.getAttribute(attr));
          if (value.length >= 2 && !/^[\\d\\W_]+$/.test(value)) {
            records.push({ kind: attr, selector: selectorFor(el), value });
          }
        }
      }
      const unique = new Map();
      for (const record of records) {
        const key = record.kind + "\\0" + record.value;
        if (!unique.has(key)) unique.set(key, record);
      }
      return [...unique.values()];
    });
  }

  const es = await snapshot("es");
  const en = await snapshot("en");
  const ru = await snapshot("ru");
  const index = records => {
    const map = new Map();
    for (const record of records) {
      const key = record.kind + "\\0" + record.value;
      if (!map.has(key)) map.set(key, record);
    }
    return map;
  };
  const esIndex = index(es);
  const enIndex = index(en);
  const ruIndex = index(ru);
  const untranslated = [];
  for (const [key, record] of esIndex) {
    const enSame = enIndex.has(key);
    const ruSame = ruIndex.has(key);
    if (enSame || ruSame) {
      untranslated.push({
        kind: record.kind,
        spanish: record.value,
        selector: record.selector,
        unchangedIn: [enSame ? "en" : null, ruSame ? "ru" : null].filter(Boolean),
        review: "Human review required: may be a proper name, brand, rate, identifier, or untranslated UI."
      });
    }
  }
  untranslated.sort((a, b) => a.kind.localeCompare(b.kind) || a.spanish.localeCompare(b.spanish));
  const report = {
    generatedAt: new Date().toISOString(),
    scope: "Visible static DOM text and placeholder/title/aria-label/alt attributes; external API requests blocked.",
    counts: { es: es.length, en: en.length, ru: ru.length, unchangedCandidates: untranslated.length },
    candidates: untranslated
  };
  await mkdir("artifacts", { recursive: true });
  await writeFile("artifacts/i18n-inventory.json", JSON.stringify(report, null, 2) + "\\n");
  console.log("I18N INVENTORY SUMMARY " + JSON.stringify(report.counts));
  for (const item of untranslated.slice(0, 250)) {
    console.log(`[UNCHANGED ${item.unchangedIn.join(",")}] [${item.kind}] ${item.spanish} :: ${item.selector}`);
  }
  if (untranslated.length > 250) console.log(`... ${untranslated.length - 250} additional candidates saved in artifacts/i18n-inventory.json`);
  assert.ok(es.length > 0 && en.length > 0 && ru.length > 0, "All three language snapshots must contain visible content");
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
