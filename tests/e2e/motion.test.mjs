// Weniger Bewegung: Schalter (Einstellungen, Pause), Wirkung auf CSS und Zeichnung, Blitze gemessen an echten Bildfolgen
import test, { after, afterEach, before } from "node:test";
import assert from "node:assert/strict";
import { click, closeAll, openPage, quickMatch, SAVE_KEY, start, VIEW } from "./lib.mjs";
import { messe, oeffne } from "../../tools/motion/szenen.mjs";
import { HZ } from "../../tools/motion/blitz.mjs";

let env;
before(async () => { env = await start(); });
after(async () => { await env.close(); });
afterEach(t => closeAll(env, t));
const ruhig = page => page.evaluate(async () => { await new Promise(ok => { requestAnimationFrame(() => requestAnimationFrame(ok)); }); const r = (await import("/js/ui/motion.js")).reducedMotion(); if (r !== document.documentElement.classList.contains("calm")) throw new Error("Klasse und Zeichnung verschieden"); return r; });
const wahl = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)).motion, SAVE_KEY);
const settings = async page => { await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("settings")); await page.waitForTimeout(150); };

test("Schalter: Auto folgt dem Gerät, An und Aus gehen vor, wirken sofort und bleiben gespeichert", async () => {
  const { page, errors } = await openPage(env, { ...VIEW.phone, reducedMotion: "no-preference" });
  assert.equal(await ruhig(page), false);
  await page.emulateMedia({ reducedMotion: "reduce" }); assert.equal(await ruhig(page), true, "Auto, Gerät geändert");
  await settings(page); await click(page, "#segMotion button:nth-child(3)"); assert.equal(await ruhig(page), false, "Aus geht vor");
  await click(page, "#segMotion button:nth-child(2)"); await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.equal(await ruhig(page), true, "An geht vor"); assert.equal(await wahl(page), "on");
  await page.reload(); await page.waitForSelector("#loading.done", { state: "attached" }); assert.equal(await ruhig(page), true, "nach dem Neuladen");
  await settings(page); assert.equal(await page.locator("#segMotion button.on").textContent(), "An");
  assert.deepEqual(errors, []);
});

test("Pause: Schalter im ersten Bild erreichbar, wirkt im laufenden Spiel", async () => {
  for (const view of [VIEW.desktop, { ...VIEW.phone, viewport: { width: 568, height: 320 } }]) {
    const { page, errors } = await openPage(env, { ...view, reducedMotion: "no-preference" });
    await quickMatch(page); await page.evaluate(async () => (await import("/js/app/game.js")).pause(true));
    const b = page.locator("#pauseMotion button:nth-child(2)"), r = await b.boundingBox(); assert.ok(r.y >= 0 && r.y + r.height <= view.viewport.height && r.height >= 24, "im Bild: " + JSON.stringify(r));
    await b.click(); await click(page, "#btnResume");
    assert.equal(await ruhig(page), true); assert.equal(await wahl(page), "on");
    assert.deepEqual(errors, []);
  }
});

test("Ruhig: keine CSS-Animation läuft endlos (sie flackerte sonst im Bildtakt)", async () => {
  const { page } = await openPage(env, VIEW.desktop, { save: { chests: [{ id: "level:2", tier: "bronze", source: "level", ref: "2" }], coins: 9000 } });
  for (const s of ["home", "chests", "shop", "locker", "settings"]) {
    await page.evaluate(async id => (await import("/js/ui/nav.js")).showScreen(id), s); await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => document.getAnimations().filter(a => a.effect.getTiming().iterations === Infinity).length), 0, s);
  }
});

const SZENEN = ["tor:normal", "tor:ko", "tor:crash", "meister:raver", "super:thunder", "super:meteor", "jubel:neon", "hindernis:vulkan/0", "arena:zug"];
test("Blitze: höchstens drei je Sekunde; ruhig steht das Bild und nichts flimmert", async () => {
  const seiten = [await oeffne(env, false), await oeffne(env, true)];
  for (const n of SZENEN) {
    const [voll, still] = await Promise.all(seiten.map(p => messe(p, n)));
    for (const r of [voll, still]) assert.ok(r.blitze <= HZ, `${n}: ${JSON.stringify(r)}`);
    assert.ok(voll.sprung < 0.7, `${n}: kein Farbwechsel des ganzen Bildes: ${voll.sprung}`);
    assert.ok(still.flimmern < 0.03, `${n} ruhig flimmert: ${JSON.stringify(still)}`);
    if (/^(tor|meister|super|arena)/.test(n)) assert.ok(still.bewegung < voll.bewegung * 0.6, `${n}: ${still.bewegung} gegen ${voll.bewegung}`);
  }
  for (const p of seiten) assert.deepEqual(p.fehler, []);
});

test("Ruhig: Kamera steht bei Tor, Super und Wiederholung", async () => {
  const page = await oeffne(env, true);
  await page.evaluate(async () => { const R = CanvasRenderingContext2D.prototype, real = R.setTransform; window.__zoom = new Set(); R.setTransform = function (a, ...r) { if (this.canvas.id === "cv" && r.length === 5) window.__zoom.add([a, r[3], r[4]].map(v => v.toFixed(2)).join()); return real.call(this, a, ...r); }; });
  const zahl = async n => { await page.evaluate(() => window.__zoom.clear()); await messe(page, n); return page.evaluate(() => window.__zoom.size); };
  const ruhe = await zahl("arena:stadion"); assert.equal(await zahl("super:fire"), ruhe, "Super"); assert.equal(await zahl("tor:normal"), ruhe, "Tor und Wiederholung");
});
