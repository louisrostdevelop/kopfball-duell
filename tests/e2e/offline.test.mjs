// Ohne Netz: Nach dem ersten Besuch startet das Spiel aus dem Zwischenspeicher (Service Worker) und spielt gegen den Computer
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, click, VIEW, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start({ gebaut: true }); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

test("Offline starten und spielen", async () => {
  const { page, ctx, errors } = await openPage(env, VIEW.desktop, { query: "?sw=1" });
  await page.evaluate(() => navigator.serviceWorker.ready);
  // warten, bis alles zwischengespeichert ist
  const cached = async () => page.evaluate(async () => { const k = await caches.keys(); return k.length ? (await (await caches.open(k[0])).keys()).length : 0; });
  for (let i = 0; i < 40 && await cached() < 60; i++) await page.waitForTimeout(250);
  assert.ok(await cached() >= 60, "Dateien im Zwischenspeicher: " + await cached());

  await ctx.setOffline(true);
  await page.reload();
  await page.waitForSelector("#loading.done", { state: "attached" });
  // wirklich kein Netz: Auf eine unbekannte Adresse antwortet der Server mit 404, ohne Netz der Zwischenspeicher mit der Startseite.
  // (navigator.onLine meldet mit einer zweiten CDP-Sitzung, also gedrosselt, nach dem Neuladen wieder „online“)
  assert.equal(await page.evaluate(() => fetch("/gibt-es-nicht.txt", { cache: "no-store" }).then(r => r.status)), 200);
  await click(page, "#modeCard"); await click(page, "#modeGrid [data-mode=quick]"); await click(page, "#btnPlay", 400);
  if (await page.locator("#btnSelOk").isVisible()) await click(page, "#btnSelOk", 300);
  if (await page.locator("#btnKickoff").isVisible()) await click(page, "#btnKickoff", 600);
  await page.waitForTimeout(3500);
  assert.equal(await page.evaluate(() => window.__kd.mode), "cpu");
  assert.ok(await page.evaluate(() => window.__kd.st.ph !== "end"));
  assert.deepEqual(errors.filter(e => !/Failed to load resource|ERR_INTERNET_DISCONNECTED/.test(e)), []);
});
