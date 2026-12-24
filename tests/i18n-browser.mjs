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
  const captureDialog = async (kind, message) => {
    let captured;
    page.once("dialog", async dialog => { captured = dialog.message(); await dialog.dismiss(); });
    await page.evaluate(({ kind, message }) => window[kind](message), { kind, message });
    return captured;
  };

  await page.selectOption("#langSelector", "en");
  await page.waitForFunction(() => document.documentElement.lang === "en");
  assert.equal(await page.locator("#langSelector").inputValue(), "en");
  assert.equal(normalize(await h1.innerText()), "Your bridge to new opportunities");
  assert.equal(await page.evaluate(() => localStorage.getItem("ybh_lang")), "en");
  assert.equal(await page.locator("#socialPostText").getAttribute("placeholder"), "What would you like to share today? News, a question, experience or opportunity...");
  const englishHeadings = {
    servicios: "Our services", recargas: "Top-up plans", boletos: "Flight and transport tickets",
    remesas: "Remittance service", tramites: "Legal and Consular Procedures"
  };
  for (const [section, expected] of Object.entries(englishHeadings)) {
    assert.equal(normalize(await page.locator(`#${section} .section-head h2`).innerText()), expected, `Wrong English heading in #${section}`);
  }
  // Exercise translation of content inserted after the initial page render.
  await page.evaluate(() => {
    const wrapper = document.createElement("div");
    wrapper.id = "ybh-i18n-dynamic-test";
    wrapper.innerHTML = '<button title="Solicitar producto" aria-label="Solicitar producto">Solicitar producto</button>';
    document.body.appendChild(wrapper);
  });
  await page.waitForFunction(() => document.querySelector("#ybh-i18n-dynamic-test button")?.textContent === "Request a product");
  assert.equal(await page.locator("#ybh-i18n-dynamic-test button").getAttribute("title"), "Request a product");
  assert.equal(await page.locator("#ybh-i18n-dynamic-test button").getAttribute("aria-label"), "Request a product");
  assert.equal(await captureDialog("alert", "Nombre obligatorio."), "Name is required.");
  assert.equal(await captureDialog("confirm", "¿Eliminar?"), "Delete?");
  assert.equal(await captureDialog("prompt", "¿Qué nombre quieres mostrar?"), "What name would you like to display?");
  assert.equal(await captureDialog("prompt", "Tasa para USD:"), "Rate for USD:");

  await page.selectOption("#langSelector", "ru");
  await page.waitForFunction(() => document.documentElement.lang === "ru");
  assert.equal(await page.locator("#langSelector").inputValue(), "ru");
  assert.equal(normalize(await h1.innerText()), "Ваш мост к новым возможностям");
  assert.equal(await page.evaluate(() => localStorage.getItem("ybh_lang")), "ru");
  assert.equal(await page.locator("#socialPostText").getAttribute("placeholder"), "Чем вы хотите поделиться сегодня? Новостью, вопросом, опытом или возможностью...");
  const russianHeadings = {
    servicios: "Наши услуги", recargas: "Планы пополнения", boletos: "Билеты на авиа- и наземный транспорт",
    remesas: "Сервис денежных переводов", tramites: "Юридические и консульские документы"
  };
  for (const [section, expected] of Object.entries(russianHeadings)) {
    assert.equal(normalize(await page.locator(`#${section} .section-head h2`).innerText()), expected, `Wrong Russian heading in #${section}`);
  }
  await page.waitForFunction(() => document.querySelector("#ybh-i18n-dynamic-test button")?.textContent === "Запросить товар");
  assert.equal(await page.locator("#ybh-i18n-dynamic-test button").getAttribute("title"), "Запросить товар");
  assert.equal(await page.locator("#ybh-i18n-dynamic-test button").getAttribute("aria-label"), "Запросить товар");
  assert.equal(await captureDialog("alert", "Nombre obligatorio."), "Укажите имя.");
  assert.equal(await captureDialog("confirm", "¿Eliminar?"), "Удалить?");
  assert.equal(await captureDialog("prompt", "¿Qué nombre quieres mostrar?"), "Какое имя показывать?");
  assert.equal(await captureDialog("prompt", "Tasa para USD:"), "Курс для USD:");

  await page.selectOption("#langSelector", "es");
  await page.waitForFunction(() => document.documentElement.lang === "es");
  assert.equal(await page.locator("#langSelector").inputValue(), "es");
  assert.equal(normalize(await h1.innerText()), "Tu puente hacia nuevas oportunidades");
  assert.equal(await page.evaluate(() => localStorage.getItem("ybh_lang")), "es");
  assert.equal(await captureDialog("alert", "Nombre obligatorio."), "Nombre obligatorio.");
  assert.equal(await captureDialog("confirm", "¿Eliminar?"), "¿Eliminar?");

  console.log("PASS: ES -> EN -> RU -> ES; selector, document lang, hero text and localStorage verified.");
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
