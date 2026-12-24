import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const server = createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(html);
});
await new Promise(resolve => server.listen(4173, "127.0.0.1", resolve));

let browser;
try {
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage();
  // Only the Supabase client library is needed for initialization.
  // All API/data requests remain blocked: this test never signs in or changes data.
  await page.route("**/*", route => {
    const url = route.request().url();
    if (url.startsWith("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2")) {
      return route.continue();
    }
    if (url.startsWith("http://127.0.0.1:4173/") || url.startsWith("http://localhost:4173/")) {
      return route.continue();
    }
    return route.abort();
  });

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => typeof window.changeLanguage === "function");
  await page.waitForSelector("#langSelector");

  const h1 = page.locator("main h1").first();
  const normalize = value => value.replace(/\\s+/g, " ").trim();

  await page.selectOption("#langSelector", "en");
  await page.waitForFunction(() => document.documentElement.lang === "en");
  assert.equal(await page.locator("#langSelector").inputValue(), "en");
  assert.equal(normalize(await h1.innerText()), "Your bridge to new opportunities");
  assert.equal(await page.evaluate(() => localStorage.getItem("ybh_lang")), "en");
  const englishPage = await page.locator("body").innerText();
  for (const phrase of ["Our services", "Plans for top-ups", "Tickets for air travel and transport", "Service for remittances", "Legal and Consular", "Important news", "Regular news"]) {
    assert.ok(englishPage.includes(phrase), `Missing English translation: ${phrase}`);
  }

  await page.selectOption("#langSelector", "ru");
  await page.waitForFunction(() => document.documentElement.lang === "ru");
  assert.equal(await page.locator("#langSelector").inputValue(), "ru");
  assert.equal(normalize(await h1.innerText()), "Ваш мост к новым возможностям");
  assert.equal(await page.evaluate(() => localStorage.getItem("ybh_lang")), "ru");
  const russianPage = await page.locator("body").innerText();
  for (const phrase of ["Наши услуги", "Планы пополнения", "Билеты на авиа- и наземный транспорт", "Сервис: денежные переводы", "Юридические и консульские", "Важные новости", "Обычные новости"]) {
    assert.ok(russianPage.includes(phrase), `Missing Russian translation: ${phrase}`);
  }

  await page.selectOption("#langSelector", "es");
  await page.waitForFunction(() => document.documentElement.lang === "es");
  assert.equal(await page.locator("#langSelector").inputValue(), "es");
  assert.equal(normalize(await h1.innerText()), "Tu puente hacia nuevas oportunidades");
  assert.equal(await page.evaluate(() => localStorage.getItem("ybh_lang")), "es");

  console.log("PASS: ES -> EN -> RU -> ES; selector, document lang, hero text and localStorage verified.");
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
