// App installieren (Plattform-Port, Web-Adapter): System-Dialog mit nachgebautem beforeinstallprompt, Anleitung auf dem
// iPhone, nichts davon als installierte App
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, VIEW, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const IPHONE = { ...VIEW.phone, viewport: { width: 844, height: 390 }, userAgent: IOS };
// beforeinstallprompt wie Chrome: abbrechbar, prompt() und userChoice
const FAKE_BIP = () => {
  window.__prompted = 0;
  window.__bip = () => {
    const e = new Event("beforeinstallprompt", { cancelable: true });
    e.prompt = () => { window.__prompted++; };
    e.userChoice = Promise.resolve({ outcome: "dismissed" });
    dispatchEvent(e);
    return e.defaultPrevented;
  };
};
const STANDALONE = () => {
  const mm = window.matchMedia.bind(window);
  window.matchMedia = q => (/display-mode: standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q));
};
// Browser ohne Erweiterungen aus dem Chrome Web Store (Android, Samsung Internet): dort bleibt es bei der App
const ANDROID = () => { Object.defineProperty(Navigator.prototype, "userAgentData", { get: () => ({ mobile: true, platform: "Android", brands: [{ brand: "Chromium", version: "143" }] }) }); };
// Chrome am Rechner; window.__ext: Erweiterung ist installiert und antwortet
const PC = () => {
  Object.defineProperty(Navigator.prototype, "userAgentData", { get: () => ({ mobile: false, platform: "Windows", brands: [{ brand: "Chromium", version: "143" }] }) });
  window.__opened = []; window.open = (...a) => { window.__opened.push(a); return null; };
  window.chrome = { runtime: { sendMessage(id, msg, cb) { setTimeout(() => cb(window.__ext && msg.t === "ping" ? { ok: true } : undefined), 0); } } };
};
const visible = (page, sel) => page.locator(sel).isVisible();

test("System-Dialog: Knopf erst mit Angebot, Abbrechen blendet ihn aus, installiert meldet sich", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { init: [ANDROID, FAKE_BIP] });
  assert.equal(await visible(page, "#btnInstall"), false, "ohne Angebot des Browsers kein Knopf");
  assert.equal(await page.evaluate(() => window.__bip()), true, "eigener Knopf statt Browser-Leiste (preventDefault)");
  await page.locator("#btnInstall").waitFor({ state: "visible", timeout: 2000 });
  await page.click("#btnInstall"); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__prompted), 1, "System-Dialog gezeigt");
  assert.equal(await visible(page, "#btnInstall"), false, "abgebrochen: Angebot verbraucht, Knopf weg");
  await page.evaluate(() => window.__bip());
  await page.locator("#btnInstall").waitFor({ state: "visible", timeout: 2000 });
  await page.evaluate(() => dispatchEvent(new Event("appinstalled"))); await page.waitForTimeout(300);
  assert.equal(await visible(page, "#btnInstall"), false, "installiert: Knopf weg");
  assert.match(await page.locator("#toasts").innerText(), /Installiert\. Viel Spaß!/);
  assert.deepEqual(errors, []);
});

test("iPhone: Knopf öffnet die Anleitung", async () => {
  const { page, errors } = await openPage(env, IPHONE);
  assert.equal(await visible(page, "#btnInstall"), true);
  await page.click("#btnInstall"); await page.waitForTimeout(300);
  assert.equal(await page.locator(".install-steps li").count(), 3, "drei Schritte");
  assert.deepEqual(errors, []);
});

test("Frage nach ein paar Spielen: kommt mit dem Menü, nicht später unter dem Finger; einmal; nicht beim Laden", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { init: [ANDROID, FAKE_BIP], save: { stats: { games: 3 } } });
  const show = s => page.evaluate(async x => { (await import("/js/ui/nav.js")).showScreen(x); }, s);
  await page.evaluate(() => window.__bip()); await page.waitForTimeout(1200);
  assert.equal(await visible(page, "#modal"), false, "nicht mitten im offenen Menü");
  await show("tasks"); await show("home"); await page.waitForTimeout(50);
  assert.match(await page.innerText("#modalCard"), /App installieren/); await page.click("#modalCancel");
  await show("tasks"); await show("home"); await page.waitForTimeout(1200);
  assert.equal(await visible(page, "#modal"), false, "nur einmal"); assert.deepEqual(errors, []);
});

test("iPhone als installierte App: kein Installieren, kein Vollbild-Schalter", async () => {
  const { page, errors } = await openPage(env, IPHONE, { init: [STANDALONE] });
  assert.equal(await visible(page, "#btnInstall"), false);
  assert.equal(await page.locator("#rowInstall").evaluate(e => e.hidden), true);
  assert.equal(await page.locator("#rowFull").evaluate(e => e.hidden), true);
  assert.deepEqual(errors, []);
});

test("Chrome am Rechner: Knopf und Einstellungen führen zur Erweiterung im Store, auch nach einem Sprachwechsel", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [PC, FAKE_BIP] });
  await page.evaluate(() => window.__bip());
  assert.equal(await page.getAttribute("#btnInstall", "aria-label"), "Browser-Erweiterung");
  await page.click("#btnInstall");
  const [[url, target, features]] = await page.evaluate(() => window.__opened);
  assert.match(url, /^https:\/\/chromewebstore\.google\.com\/detail\/liihkeloeefcolaciibkddnimdhnnbom\?/);
  assert.deepEqual([target, features], ["_blank", "noopener"]);
  assert.equal(await page.evaluate(() => window.__prompted), 0, "keine App-Installation");
  await page.click("#btnSettings");
  assert.match(await page.innerText("#rowInstall"), /Browser-Erweiterung/);
  assert.equal(await visible(page, "#rowMove"), false, "Spielstand holen gibt es nur in der Erweiterung");
  await page.locator("#segLang button", { hasText: "EN" }).click();
  assert.match(await page.innerText("#rowInstall"), /Browser extension/);
  assert.deepEqual(errors, []);
});

test("Erweiterung installiert: Werbung verschwindet bei der Rückkehr aus dem Store", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [PC] });
  assert.equal(await visible(page, "#btnInstall"), true);
  await page.evaluate(() => { window.__ext = true; document.dispatchEvent(new Event("visibilitychange")); });
  await page.locator("#btnInstall").waitFor({ state: "hidden", timeout: 2000 });
  assert.equal(await page.locator("#rowInstall").evaluate(e => e.hidden), true);
  assert.deepEqual(errors, []);
});

test("Erweiterung: einmal fragen, auch wer die Frage nach der App schon kennt", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [PC], save: { stats: { games: 3 }, installAsked: true, extAsked: false } });
  const show = s => page.evaluate(async x => { (await import("/js/ui/nav.js")).showScreen(x); }, s);
  await show("tasks"); await show("home"); await page.waitForTimeout(50);
  assert.match(await page.innerText("#modalCard"), /Browser-Erweiterung[\s\S]*Spielstand[\s\S]*Chrome Web Store/i);
  await page.click("#modalCancel");
  await show("tasks"); await show("home"); await page.waitForTimeout(500);
  assert.equal(await visible(page, "#modal"), false); assert.deepEqual(errors, []);
});

test("?umzug= ohne wartende Erweiterung: nur ein Hinweis, der Spielstand bleibt", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [PC], save: { level: 7, coins: 900 }, query: "?umzug=fremd" });
  await page.locator("#modalCard.move").waitFor({ timeout: 5000 });
  assert.match(await page.innerText("#modalCard"), /wartet nicht mehr/);
  assert.equal(new URL(page.url()).search, "", "Kennung aus der Adresse genommen");
  await page.click("#modalOk");
  assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).level, "kopfball-duell-save-v2"), 7); assert.deepEqual(errors, []);
});

test("Umzug ohne Verbindung zum Server: sagt es und bietet einen neuen Versuch an", async () => {
  const WAITING = () => { window.chrome.runtime.sendMessage = (id, msg, cb) => { window.__asked = (window.__asked || 0) + (msg.t === "move-ask"); setTimeout(() => cb({ ok: true }), 0); }; };
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [PC, WAITING], save: { level: 7 }, query: "?umzug=n" });
  await page.locator("#modalCard.move").waitFor({ timeout: 5000 });
  assert.match(await page.innerText("#modalCard"), /keine Verbindung[\s\S]*Nochmal versuchen/i);
  await page.click("#modalOk"); await page.waitForFunction(() => window.__asked === 2, null, { timeout: 5000 });
  await page.locator("#modalCard.move").waitFor({ timeout: 5000 });
  assert.deepEqual(errors, []);
});
