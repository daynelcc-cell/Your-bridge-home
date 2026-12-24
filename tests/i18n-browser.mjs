import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const englishLanding = await readFile(new URL("../en/index.html", import.meta.url), "utf8");
const russianLanding = await readFile(new URL("../ru/index.html", import.meta.url), "utf8");
const server = createServer((req, res) => {
  const pathname = new URL(req.url, "http://127.0.0.1:4173").pathname;
  const content = pathname.startsWith("/en/") ? englishLanding : pathname.startsWith("/ru/") ? russianLanding : html;
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(content);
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

  // SEO landing pages expose localized, indexable metadata and lead into the full app.
  await page.goto("http://127.0.0.1:4173/en/", { waitUntil: "domcontentloaded" });
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  assert.match(await page.title(), /Travel, remittances and services/);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://daynelcc-cell.github.io/Your-bridge-home/en/");
  assert.equal(await page.locator('link[hreflang="ru"]').getAttribute("href"), "https://daynelcc-cell.github.io/Your-bridge-home/ru/");
  assert.equal(await page.locator('a.cta').getAttribute("href"), "https://daynelcc-cell.github.io/Your-bridge-home/?lang=en");

  await page.goto("http://127.0.0.1:4173/ru/", { waitUntil: "domcontentloaded" });
  assert.equal(await page.locator("html").getAttribute("lang"), "ru");
  assert.match(await page.title(), /Путешествия, переводы и услуги/);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://daynelcc-cell.github.io/Your-bridge-home/ru/");
  assert.equal(await page.locator('a.cta').getAttribute("href"), "https://daynelcc-cell.github.io/Your-bridge-home/?lang=ru");

  await page.goto("http://127.0.0.1:4173/?lang=en", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.documentElement.lang === "en");
  assert.equal(await page.locator("#langSelector").inputValue(), "en");
  assert.equal(await page.locator('link[hreflang="en"]').getAttribute("href"), "https://daynelcc-cell.github.io/Your-bridge-home/en/");
  assert.equal(await page.locator('link[hreflang="ru"]').getAttribute("href"), "https://daynelcc-cell.github.io/Your-bridge-home/ru/");
  assert.equal(await page.locator('link[hreflang="x-default"]').getAttribute("href"), "https://daynelcc-cell.github.io/Your-bridge-home/");

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => typeof window.changeLanguage === "function");
  const normalize = value => value.replace(/\s+/g, " ").trim();
  assert.equal(normalize("line one\n   line two"), "line one line two", "Whitespace normalization must collapse spaces and newlines");
  // A direct language URL must initialize the full application in that language.
  const routedPage = await browser.newPage();
  await routedPage.goto("http://127.0.0.1:4173/?lang=en", { waitUntil: "domcontentloaded" });
  await routedPage.waitForFunction(() => document.documentElement.lang === "en");
  assert.equal(await routedPage.locator("#langSelector").inputValue(), "en");
  assert.equal(normalize(await routedPage.locator("main h1").first().innerText()), "Your bridge to new opportunities");
  await routedPage.close();
  await page.waitForSelector("#langSelector");

  const h1 = page.locator("main h1").first();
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
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll("#missionCountry option")).some(option => option.textContent === "France") &&
    Array.from(document.querySelectorAll("#missionFor option")).some(option => option.textContent === "My family")
  );
  assert.equal(await page.evaluate(() => localStorage.getItem("ybh_lang")), "en");
  assert.equal(await page.locator("#socialPostText").getAttribute("placeholder"), "What would you like to share today? News, a question, experience or opportunity...");
  assert.equal(await page.locator("#visaCountryBannerTrack .visa-country-banner").first().getAttribute("aria-label"), "Check Brazil entry requirements");
  assert.equal(await page.locator(".fb-slogan").innerText(), "Your bridge to new opportunities!");
  assert.equal(await page.locator("#mercContacto").getAttribute("placeholder"), "+7 904... or email@...");
  assert.equal(await page.locator("#clientDestino").getAttribute("placeholder"), "E.g. Cuba");
  assert.ok((await page.locator("body").innerText()).includes("YOUR BRIDGE TO THE WORLD"));
  assert.equal(await page.locator("#ybhCountryHub button[data-country=Cuba] b").innerText(), "Cuba");
  assert.ok((await page.locator("#missionTitle").innerText()).trim().length > 0, "Mission title should render after its configuration loads");
  assert.equal((await page.locator(".clock-widget .clock-label").first().innerText()).toLocaleLowerCase(), "🇨🇺 cuba");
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

  await page.evaluate(() => {
    const fixture = document.createElement("section");
    fixture.id = "ybh-i18n-phase4-test";
    fixture.innerHTML = '<button>Solicitar recarga</button><button>Solicitar combo</button><button>Ver boletos</button><button title="Mostrar imagen 1" aria-label="Mostrar imagen 1">Mostrar imagen 1</button><span>Me gusta</span><button>Comentar</button><option>Oferta de empleo</option><option>Evento o encuentro</option><option>Solicitud u oferta de ayuda</option><span>Frecuencias, fechas y condiciones</span><span>Consultar con YOUR BRIDGE HOME</span><summary>Ver requisitos y procedimiento</summary><button>Solicitar este trámite</button><span>Operación</span><span>Compra</span><span>Venta</span><span>¿Dónde estás?</span><option>Alemania</option><option>EE.UU.</option><option>Rep. Dominicana</option><option>Todas las categorías</option><option>Productos</option><option>Servicios</option>';
    document.body.appendChild(fixture);
  });
  await page.waitForFunction(() => document.querySelector("#ybh-i18n-phase4-test button")?.textContent === "Request top-up");
  const phase4English = await page.locator("#ybh-i18n-phase4-test").innerText();
  for (const expected of ["Request bundle","View tickets","Like","Comment","Job offer","Event or meetup","Request or offer of help","Schedules, dates and conditions","Contact YOUR BRIDGE HOME","View requirements and procedure","Request this procedure","Operation","Buy","Sell","Where are you?","Germany","USA","Dominican Republic","All categories","Products","Services"]) {
    assert.ok(phase4English.includes(expected), `Missing English phase-4 translation: ${expected}`);
  }
  assert.equal(await page.locator("#ybh-i18n-phase4-test button[aria-label]").getAttribute("aria-label"), "Show image 1");
  assert.equal(await page.locator("#ybh-i18n-phase4-test button[title]").getAttribute("title"), "Show image 1");

  assert.equal(await page.locator("#ybh-i18n-dynamic-test button").getAttribute("title"), "Request a product");
  assert.equal(await page.locator("#ybh-i18n-dynamic-test button").getAttribute("aria-label"), "Request a product");

  // Exact duplicate currency rows collapse; conflicting rates remain separately selectable.
  await page.evaluate(() => {
    cambioData = [
      { id: "c1", moneda: "USD", bandera: "🇺🇸", tasa_compra: 100, tasa_venta: 110 },
      { id: "c2", moneda: "USD", bandera: "🇺🇸", tasa_compra: 100, tasa_venta: 110 },
      { id: "c3", moneda: "USD", bandera: "🇺🇸", tasa_compra: 120, tasa_venta: 130 }
    ];
    renderCambio();
  });
  assert.equal(await page.locator("#cambioList .cambio-card").count(), 2);
  assert.equal(await page.locator("#cambioFrom option").count(), 2);
  const cambioOptions = await page.locator("#cambioFrom option").allTextContents();
  assert.notEqual(cambioOptions[0], cambioOptions[1]);
  await page.locator("#cambioFrom").selectOption({ index: 1 });
  await page.locator("#cambioAmount").fill("10");
  await page.evaluate(() => simulateCambio());
  const cambioResultText = await page.locator("#cambioResult").innerText();
  const cambioResultDigits = cambioResultText.match(/=\\s*([\\d.,]+)/)?.[1]?.replace(/[.,\\s]/g, "");
  assert.equal(cambioResultDigits, "1200", `Wrong selected currency rate: ${cambioResultText}`);
  await page.evaluate(() => { cambioData = []; renderCambio(); });

  // Same-name public community categories appear once; distinct names remain separate.
  await page.evaluate(() => {
    comunidadData = [
      { id: "k1", nombre: "Preguntas", descripcion: "Primera" },
      { id: "k2", nombre: "Preguntas", descripcion: "Duplicada" },
      { id: "k3", nombre: "Preguntas y respuestas", descripcion: "Categoría distinta" }
    ];
    renderComunidad();
  });
  assert.equal(await page.locator("#comunidadList .com-card").count(), 2);
  assert.deepEqual(await page.locator("#comunidadList .com-card h3").allTextContents(), ["Preguntas", "Preguntas y respuestas"]);
  await page.evaluate(() => { comunidadData = []; renderComunidad(); });

  assert.equal(await captureDialog("alert", "Nombre obligatorio."), "Name is required.");
  assert.equal(await captureDialog("confirm", "¿Eliminar?"), "Delete?");
  assert.equal(await captureDialog("prompt", "¿Qué nombre quieres mostrar?"), "What name would you like to display?");
  assert.equal(await captureDialog("prompt", "Tasa para USD:"), "Rate for USD:");

  // Modal regression coverage: reveal existing overlays without clicking controls
  // or invoking login, printing, submissions, payments or admin actions.
  await page.evaluate(() => ["loginModal","receiptModal","adminModal"].forEach(id => document.getElementById(id)?.classList.add("show")));
  const enModalText = await page.locator("#loginModal, #receiptModal, #adminModal").allTextContents();
  assert.match(enModalText[0], /Administration/);
  assert.match(enModalText[0], /Restricted access/);
  assert.match(enModalText[0], /Password/);
  assert.match(enModalText[0], /Sign in/);
  assert.match(enModalText[1], /Request received!/);
  assert.match(enModalText[1], /Your tracking number/);
  assert.match(enModalText[1], /Keep this number/);
  assert.match(enModalText[2], /Administration panel/);
  assert.match(enModalText[2], /Push notifications/);
  assert.match(enModalText[2], /Community Plus/);
  await page.evaluate(() => ["loginModal","receiptModal","adminModal"].forEach(id => document.getElementById(id)?.classList.remove("show")));


  await page.selectOption("#langSelector", "ru");
  await page.waitForFunction(() => document.documentElement.lang === "ru");
  assert.equal(await page.locator("#langSelector").inputValue(), "ru");
  assert.equal(normalize(await h1.innerText()), "Ваш мост к новым возможностям");
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll("#missionCountry option")).some(option => option.textContent === "Франция") &&
    Array.from(document.querySelectorAll("#missionFor option")).some(option => option.textContent === "Моя семья")
  );
  assert.equal(await page.evaluate(() => localStorage.getItem("ybh_lang")), "ru");
  assert.equal(await page.locator("#socialPostText").getAttribute("placeholder"), "Чем вы хотите поделиться сегодня? Новостью, вопросом, опытом или возможностью...");
  assert.equal(await page.locator("#visaCountryBannerTrack .visa-country-banner").first().getAttribute("aria-label"), "Проверить требования для въезда в Бразилию");
  assert.equal(await page.locator(".fb-slogan").innerText(), "Ваш мост к новым возможностям!");
  assert.equal(await page.locator("#mercContacto").getAttribute("placeholder"), "+7 904... или email@...");
  assert.equal(await page.locator("#clientDestino").getAttribute("placeholder"), "Например: Куба");
  assert.ok((await page.locator("body").innerText()).includes("ВАШ МОСТ В МИР"));
  assert.equal(await page.locator("#ybhCountryHub button[data-country=Cuba] b").innerText(), "Куба");
  assert.ok((await page.locator("#missionTitle").innerText()).trim().length > 0, "Mission title should render in Russian");
  assert.equal((await page.locator(".clock-widget .clock-label").first().innerText()).toLocaleLowerCase(), "🇨🇺 куба");
  const russianHeadings = {
    servicios: "Наши услуги", recargas: "Планы пополнения", boletos: "Билеты на авиа- и наземный транспорт",
    remesas: "Сервис денежных переводов", tramites: "Юридические и консульские документы"
  };
  for (const [section, expected] of Object.entries(russianHeadings)) {
    assert.equal(normalize(await page.locator(`#${section} .section-head h2`).innerText()), expected, `Wrong Russian heading in #${section}`);
  }
  await page.waitForFunction(() => document.querySelector("#ybh-i18n-dynamic-test button")?.textContent === "Запросить товар");

  await page.waitForFunction(() => document.querySelector("#ybh-i18n-phase4-test button")?.textContent === "Заказать пополнение");
  const phase4Russian = await page.locator("#ybh-i18n-phase4-test").innerText();
  for (const expected of ["Заказать пакет","Посмотреть билеты","Нравится","Комментировать","Предложение работы","Мероприятие или встреча","Запрос или предложение помощи","Расписание, даты и условия","Связаться с YOUR BRIDGE HOME","Посмотреть требования и порядок действий","Запросить эту услугу","Операция","Покупка","Продажа","Где вы находитесь?","Германия","США","Доминиканская Республика","Все категории","Товары","Услуги"]) {
    assert.ok(phase4Russian.includes(expected), `Missing Russian phase-4 translation: ${expected}`);
  }
  assert.equal(await page.locator("#ybh-i18n-phase4-test button[aria-label]").getAttribute("aria-label"), "Показать изображение 1");
  assert.equal(await page.locator("#ybh-i18n-phase4-test button[title]").getAttribute("title"), "Показать изображение 1");

  assert.equal(await page.locator("#ybh-i18n-dynamic-test button").getAttribute("title"), "Запросить товар");
  assert.equal(await page.locator("#ybh-i18n-dynamic-test button").getAttribute("aria-label"), "Запросить товар");
  assert.equal(await captureDialog("alert", "Nombre obligatorio."), "Укажите имя.");
  assert.equal(await captureDialog("confirm", "¿Eliminar?"), "Удалить?");
  assert.equal(await captureDialog("prompt", "¿Qué nombre quieres mostrar?"), "Какое имя показывать?");
  assert.equal(await captureDialog("prompt", "Tasa para USD:"), "Курс для USD:");

  await page.evaluate(() => ["loginModal","receiptModal","adminModal"].forEach(id => document.getElementById(id)?.classList.add("show")));
  const ruModalText = await page.locator("#loginModal, #receiptModal, #adminModal").allTextContents();
  assert.match(ruModalText[0], /Администрирование/);
  assert.match(ruModalText[0], /Доступ ограничен/);
  assert.match(ruModalText[0], /Пароль/);
  assert.match(ruModalText[0], /Войти/);
  assert.match(ruModalText[1], /Заявка получена/);
  assert.match(ruModalText[1], /Ваш номер отслеживания/);
  assert.match(ruModalText[1], /Сохраните этот номер/);
  assert.match(ruModalText[2], /Панель администратора/);
  assert.match(ruModalText[2], /Push-уведомления/);
  assert.match(ruModalText[2], /Сообщество Plus/);
  await page.evaluate(() => ["loginModal","receiptModal","adminModal"].forEach(id => document.getElementById(id)?.classList.remove("show")));


  await page.selectOption("#langSelector", "es");
  await page.waitForFunction(() => document.documentElement.lang === "es");
  assert.equal(await page.locator("#langSelector").inputValue(), "es");
  assert.equal(normalize(await h1.innerText()), "Tu puente hacia nuevas oportunidades");
  assert.equal(await page.evaluate(() => localStorage.getItem("ybh_lang")), "es");
  assert.equal(await captureDialog("alert", "Nombre obligatorio."), "Nombre obligatorio.");
  assert.equal(await captureDialog("confirm", "¿Eliminar?"), "¿Eliminar?");


  // Responsive smoke test in a fresh mobile page, isolated from prior desktop interactions.
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage.route("**/*", route => {
    const url = route.request().url();
    if (url.startsWith("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2") ||
        url.startsWith("http://127.0.0.1:4173/") ||
        url.startsWith("http://localhost:4173/")) return route.continue();
    return route.abort();
  });
  await mobilePage.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded" });
  await mobilePage.waitForFunction(() => typeof window.changeLanguage === "function");
  const mobileMenu = mobilePage.locator(".menu-btn");
  const mobileMenuState = await mobileMenu.evaluate(el => ({
    display: getComputedStyle(el).display,
    visibility: getComputedStyle(el).visibility,
    rect: (() => { const r = el.getBoundingClientRect(); return { x:r.x, y:r.y, width:r.width, height:r.height }; })(),
    viewport: window.innerWidth
  }));
  console.log("Mobile menu diagnostics:", JSON.stringify(mobileMenuState));
  assert.ok(await mobileMenu.isVisible(), "Mobile menu button should be visible at 390px");
  assert.ok(!(await mobilePage.locator("#navlinks").isVisible()), "Mobile navigation should start collapsed");
  assert.equal(await mobilePage.locator("#wc-havana").count(), 1, "World clock should show Havana once");
  assert.equal(await mobilePage.locator("#wc-havana2").count(), 0, "Duplicate Havana clock must be removed");
  const headerRows = await mobilePage.evaluate(() => {
    const brand = document.querySelector(".brand").getBoundingClientRect();
    const actions = document.querySelector(".nav-actions").getBoundingClientRect();
    return { brandBottom: brand.bottom, actionsTop: actions.top, brandRight: brand.right, actionsRight: actions.right, viewport: innerWidth };
  });
  assert.ok(headerRows.brandBottom <= headerRows.actionsTop + 1, "Brand and clocks/actions must occupy separate mobile rows");
  assert.ok(headerRows.brandRight <= headerRows.viewport + 1 && headerRows.actionsRight <= headerRows.viewport + 1,
    "Brand and clock/actions must fit within the mobile viewport");
  await mobileMenu.click();
  assert.ok(await mobilePage.locator("#navlinks").isVisible(), "Mobile navigation should open when tapped");
  await mobilePage.locator("#navlinks a").first().click();
  assert.ok(!(await mobilePage.locator("#navlinks").isVisible()), "Mobile navigation should close after selecting a section");
  await mobilePage.selectOption("#langSelector", "en");
  await mobilePage.waitForFunction(() => document.documentElement.lang === "en");
  assert.equal(await mobilePage.locator("#langSelector").inputValue(), "en");
  assert.equal(normalize(await mobilePage.locator("main h1").first().innerText()), "Your bridge to new opportunities");
  const mobileDimensions = await mobilePage.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth
  }));
  assert.ok(mobileDimensions.document <= mobileDimensions.viewport + 2,
    `Horizontal overflow at 390px: viewport=${mobileDimensions.viewport}, document=${mobileDimensions.document}, body=${mobileDimensions.body}`);
  await mobilePage.close();

  console.log("PASS: ES -> EN -> RU -> ES; selector, document lang, hero text and localStorage verified.");
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
