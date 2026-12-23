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
const visible = (page, sel) => page.locator(sel).isVisible();

test("System-Dialog: Knopf erst mit Angebot, Abbrechen blendet ihn aus, installiert meldet sich", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [FAKE_BIP] });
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
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [FAKE_BIP], save: { stats: { games: 3 } } });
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
