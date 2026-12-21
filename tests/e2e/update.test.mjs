// Neue Version (Plattform-Port, Web-Adapter): Service-Worker-Wechsel bei sw=1. Beim allerersten Start nichts tun,
// mitten im Spiel nicht neu laden, im Menü innerhalb von 5 s
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, click, quickMatch, VIEW, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const swap = page => page.evaluate(() => navigator.serviceWorker.dispatchEvent(new Event("controllerchange")));
const mark = (page, n) => page.evaluate(v => { window.__mark = v; }, n);
const marked = (page, n) => page.evaluate(v => window.__mark === v, n);

test("Neue Version: kein Neuladen im Spiel, im Menü innerhalb von 5 s", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { query: "?sw=1" });
  await page.evaluate(() => navigator.serviceWorker.ready);
  // erster Start (Seite noch ohne Service Worker): Wechsel lädt nicht neu
  await mark(page, 1); await swap(page); await page.waitForTimeout(800);
  assert.ok(await marked(page, 1), "erster Start: kein Neuladen");

  await page.reload();
  await page.waitForSelector("#loading.done", { state: "attached", timeout: 8000 });
  assert.ok(await page.evaluate(() => !!navigator.serviceWorker.controller), "zweiter Start: Service Worker steuert die Seite");

  await click(page, "#modeCard"); await click(page, "#modeGrid [data-mode=quick]");
  await quickMatch(page);
  assert.equal(await page.evaluate(() => window.__kd.mode), "cpu");
  await mark(page, 2); await swap(page);
  await page.waitForTimeout(6000);   // länger als ein Prüfabstand (5 s)
  assert.ok(await marked(page, 2), "mitten im Spiel: kein Neuladen");

  const loaded = page.waitForEvent("load", { timeout: 6500 });
  await page.keyboard.press("Escape"); await page.waitForTimeout(200); await click(page, "#btnQuit", 100);
  await loaded;   // Menü erreicht: nächster Prüfschritt lädt neu
  await page.waitForSelector("#loading.done", { state: "attached", timeout: 8000 });
  assert.equal(await page.evaluate(() => window.__mark), undefined, "neu geladen");
  assert.deepEqual(errors, []);
});
