// Pause und Knöpfe im laufenden Spiel: zweiter Finger, Fokus- und Controller-Verlust, Tasten aus der Pause
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, quickMatch, logEvents, takeEvents, center, VIEW, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const PAD = `window.__pad = null; navigator.getGamepads = () => [window.__pad];`;
const setPad = (page, b, x = 0) => page.evaluate(([bs, ax]) => { window.__pad = bs && { connected: true, axes: [ax, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: bs.includes(i), value: bs.includes(i) ? 1 : 0 })) }; }, [b, x]);
const pressPad = async (page, b) => { await setPad(page, [b]); await page.waitForTimeout(120); await setPad(page, []); await page.waitForTimeout(120); };
const screen = page => page.evaluate(() => window.__kd.screen);
const acts = page => takeEvents(page, /^(slide|swing|jump|bomb|arm)0$/, 400);
/** Schnelles Spiel, Ball und Gegner weit weg */
async function play(view, opts) {
  const o = await openPage(env, view, opts);
  await quickMatch(o.page); await o.page.waitForFunction(() => window.__kd.st.ph === "play"); await logEvents(o.page);
  await o.page.evaluate(() => { setInterval(() => { const s = window.__kd.st; Object.assign(s.b, { x: 1300, y: 150, vx: 0, vy: 0 }); s.p[1].x = 1400; }, 8); });
  return o;
}

test("Pause und Emote reagieren, während der linke Daumen läuft", async () => {
  const { page, errors } = await play(VIEW.phone);
  const cdp = await page.context().newCDPSession(page), z = await page.locator(".stickzone").boundingBox();
  const F = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const sx = z.x + z.width * 0.4, sy = z.y + z.height * 0.55, thumb = [sx + 40, sy, 1];
  const second = async sel => { const [x, y] = await center(page, sel); await F("touchStart", [thumb, [x, y, 2]]); await page.waitForTimeout(60); await F("touchEnd", [[x, y, 2]]); await page.waitForTimeout(200); };
  await F("touchStart", [[sx, sy, 1]]); await F("touchMove", [thumb]); await page.waitForTimeout(80);
  const bar = () => page.locator("#emoteBar").isVisible();
  await second("#btnEmote"); assert.equal(await bar(), true, "Emote-Leiste auf");
  await second("#emoteBar button:first-child"); assert.equal(await bar(), false, "Emote gesendet, Leiste zu");
  assert.equal((await takeEvents(page, /^emote0$/, 50)).length, 1);
  await second("#btnPause"); assert.equal(await screen(page), "pause");
  await F("touchCancel", []);
  await page.tap("#btnResume"); assert.equal(await screen(page), null);
  await page.tap("#btnEmote"); await page.waitForTimeout(400); assert.equal(await bar(), true, "allein angetippt: genau einmal umgeschaltet");
  assert.deepEqual(errors, []);
});

test("Offline hält das Spiel an, wenn das Fenster den Fokus verliert; online läuft es weiter", async () => {
  const { page, errors } = await play(VIEW.desktop);
  const blur = focus => page.evaluate(f => { document.hasFocus = () => f; window.dispatchEvent(new Event("blur")); }, focus);
  await blur(true); await page.waitForTimeout(100);
  assert.equal(await screen(page), null, "Fokus nur in einem Rahmen der Seite");
  await page.evaluate(() => { window.__kd.mode = "host"; }); await blur(false); await page.waitForTimeout(100);
  assert.equal(await screen(page), null, "online");
  await page.evaluate(() => { window.__kd.mode = "cpu"; }); await blur(false); await page.waitForTimeout(100);
  assert.equal(await screen(page), "pause");
  const t0 = await page.evaluate(() => window.__kd.st.t); await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.__kd.st.t), t0, "Uhr steht");
  await page.click("#btnResume"); assert.equal(await screen(page), null);
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { value: true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  assert.equal(await screen(page), "pause", "Tab versteckt");
  assert.deepEqual(errors, []);
});

test("Controller beim Spielen abgezogen: offline hält das Spiel an", async () => {
  const { page, errors } = await play(VIEW.desktop, { init: [PAD] });
  await setPad(page, []); await page.waitForTimeout(80); await setPad(page, null); await page.waitForTimeout(120);
  assert.equal(await screen(page), null, "nur eingesteckt, nicht benutzt");
  await setPad(page, [], 1); await page.waitForTimeout(120); await setPad(page, null); await page.waitForTimeout(120);
  assert.equal(await screen(page), "pause", "beim Laufen abgezogen");
  assert.deepEqual(errors, []);
});

test("Controller: „Weiter“ braucht einen Druck auf A und löst keinen Sprung aus", async () => {
  const { page, errors } = await play(VIEW.desktop, { init: [PAD] });
  await setPad(page, []); await page.waitForTimeout(80);
  await pressPad(page, 9); assert.equal(await screen(page), "pause");
  await takeEvents(page, /./, 50);
  await pressPad(page, 0); assert.equal(await screen(page), null, "ein Druck auf A reicht");
  assert.deepEqual(await acts(page), [], "kein Sprung");
  await pressPad(page, 0); assert.deepEqual(await acts(page), ["jump0"], "danach springt A wieder");
  assert.deepEqual(errors, []);
});

test("Enter bleibt Schuss, auch nach Klick auf Emote oder Pause", async () => {
  const { page, errors } = await play(VIEW.desktop);
  const enter = async () => { await page.keyboard.press("Enter", { delay: 60 }); return acts(page); };
  await page.click("#btnEmote"); await page.click("#btnEmote");
  assert.deepEqual(await enter(), ["swing0"]); assert.equal(await page.locator("#emoteBar").isVisible(), false);
  await page.click("#btnPause"); await page.keyboard.press("Escape"); await page.waitForTimeout(100);
  assert.deepEqual(await enter(), ["swing0"]); assert.equal(await screen(page), null);
  assert.deepEqual(errors, []);
});

test("Tasten aus der Pause wirken nicht im Spiel", async () => {
  const { page, errors } = await play(VIEW.desktop);
  await page.keyboard.press("Escape");
  await page.keyboard.press("KeyS", { delay: 40 }); await page.keyboard.press("Space", { delay: 40 });
  await page.keyboard.press("Escape"); assert.equal(await screen(page), null);
  assert.deepEqual(await acts(page), [], "S und Leertaste in der Pause");
  await page.keyboard.press("Escape"); await page.focus("#btnResume"); await page.keyboard.press("Enter", { delay: 60 });
  assert.equal(await screen(page), null);
  assert.deepEqual(await acts(page), [], "„Weiter“ mit Enter schießt nicht");
  await page.keyboard.press("Enter", { delay: 60 }); assert.deepEqual(await acts(page), ["swing0"], "danach zählt Enter wieder");
  await page.keyboard.down("KeyD"); await page.keyboard.press("Escape"); await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  assert.ok(await page.evaluate(() => window.__kd.st.p[0].vx) > 100, "Laufen geht weiter, wenn die Taste noch gehalten wird");
  await page.keyboard.up("KeyD");
  assert.deepEqual(errors, []);
});

test("Einführung: wartet hochkant auf „Handy drehen“ und in der Pause, gilt erst danach als gesehen", async () => {
  const { page, errors } = await openPage(env, { ...VIEW.portrait }, { save: { tutorial: false }, init: [() => { Element.prototype.requestFullscreen = Element.prototype.webkitRequestFullscreen = undefined; }] });
  const seen = () => page.evaluate(async () => (await import("/js/app/profile.js")).S.tutorial), toasts = () => page.locator("#toasts .toast").allInnerTexts();
  await page.evaluate(() => { document.querySelector("#btnPlay").click(); document.querySelector("#btnKickoff").click(); });
  await page.locator("#rotate").waitFor({ state: "visible" }); await page.waitForTimeout(2200);
  assert.deepEqual(await toasts(), [], "hinter „Handy drehen“ kommt nichts"); assert.equal(await seen(), false);
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(900);
  assert.equal((await toasts()).length, 1, "gedreht: erster Hinweis");
  await page.evaluate(async () => (await import("/js/app/game.js")).pause(true)); await page.waitForTimeout(4000);
  assert.deepEqual(await toasts(), [], "Pause: keine neuen Hinweise"); assert.equal(await seen(), false);
  await page.evaluate(async () => (await import("/js/app/game.js")).pause(false));
  await page.waitForFunction(async () => (await import("/js/app/profile.js")).S.tutorial, null, { timeout: 9000 });
  assert.deepEqual(errors, []);
});
