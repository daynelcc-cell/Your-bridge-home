import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const server = createServer((req, res) => {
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
    if (url.startsWith("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2")) return route.continue();
    if (url.startsWith("http://127.0.0.1:4174/")) return route.continue();
    return route.abort();
  });
  await page.goto("http://127.0.0.1:4174/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => typeof window.changeLanguage === "function");
  await page.selectOption("#langSelector", "en");
  await page.waitForFunction(() => document.documentElement.lang === "en");
  await page.waitForTimeout(150);
  const collect = () => page.evaluate(() => {
    const normalize = value => String(value || "").replace(/\\s+/g, " ").trim();
    const text = new Set();
    const attrs = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && ["SCRIPT", "STYLE", "NOSCRIPT"].includes(node.parentElement.tagName)) continue;
      const original = normalize(node.__ybhOriginal ?? node.nodeValue);
      const current = normalize(node.nodeValue);
      if (original.length > 1 && /[A-Za-zÀ-ÿА-Яа-я]/.test(original) && original === current) text.add(original);
    }
    document.querySelectorAll("[placeholder],[title],[aria-label],[alt]").forEach(el => {
      for (const attr of ["placeholder","title","aria-label","alt"]) {
        if (!el.hasAttribute(attr)) continue;
        const original = normalize(el["__ybhOriginal_" + attr] ?? el.getAttribute(attr));
        const current = normalize(el.getAttribute(attr));
        if (original.length > 1 && /[A-Za-zÀ-ÿА-Яа-я]/.test(original) && original === current) attrs.add(attr + ": " + original);
      }
    });
    return { text: [...text].sort(), attributes: [...attrs].sort() };
  });
  const english = await collect();
  await page.selectOption("#langSelector", "ru");
  await page.waitForFunction(() => document.documentElement.lang === "ru");
  await page.waitForTimeout(100);
  const russian = await collect();
  console.log("YBH_UNTRANSLATED_EN_INVENTORY=" + JSON.stringify(english));
  console.log("YBH_UNTRANSLATED_EN_COUNTS=" + JSON.stringify({ text: english.text.length, attributes: english.attributes.length }));
  console.log("YBH_UNTRANSLATED_RU_INVENTORY=" + JSON.stringify(russian));
  console.log("YBH_UNTRANSLATED_RU_COUNTS=" + JSON.stringify({ text: russian.text.length, attributes: russian.attributes.length }));
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
