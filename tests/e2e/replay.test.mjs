// Torjubel und Musik zur Wiederholung: Musik nur während der Wiederholung, Jubel geht darunter; Überspringen, Pause,
// Menü und „Musik aus“ beenden sie; nach der Pause kein Neustart; nie zweimal dasselbe Stück hintereinander.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, VIEW, closeAll } from "./lib.mjs";

import { REPLAY_START } from "../../js/core/sim/match.js";

const VOLL = { ...VIEW.desktop, reducedMotion: "no-preference" };   // bei „Weniger Bewegung“ gibt es keine Wiederholung

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const audio = page => page.evaluate(() => window.__kdAudio());
// Der Ton blendet auf seiner eigenen Uhr, nicht im Takt der Bilder: warten, bis er so weit ist, und dann den Stand liefern.
// Auf langsamen Rechnern ist der Jubel bis dahin verklungen, und ohne Klang rechnet der Browser die Regler nicht weiter: noch einmal jubeln
const ton = async (page, ok) => {
  await page.evaluate(async () => (await import("/js/adapters/audio/webaudio.js")).sfx("goal"));
  await page.waitForFunction(`(${ok})(window.__kdAudio())`, null, { timeout: 2000 }).catch(() => {}); return audio(page);
};
const game = (page, fn, arg) => page.evaluate(async ([f, a]) => (await import("/js/app/game.js"))[f](a), [fn, arg]);
const match = page => page.evaluate(async () => {
  (await import("/js/app/game.js")).beginMatch({ mode: "cpu", chars: ["kalle", "yuki"], arena: "stadion", dur: 90, rules: {}, golden: false, diff: 1, names: ["A", "B"], labels: [null, null] });
  const st = window.__kd.st; st.ph = "play"; st.pt = 0; st.bot = undefined;
});
// Ball direkt ins linke Tor legen und warten, bis die Wiederholung läuft
const goal = async page => {
  await page.waitForFunction(() => window.__kd.st.ph === "play", null, { timeout: 8000 });
  await page.evaluate(() => Object.assign(window.__kd.st.b, { x: 50, y: 600, vx: -300, vy: 0 }));
  await page.waitForFunction(rs => window.__kd.st.ph === "goal" && window.__kd.st.pt < rs - 0.3, REPLAY_START, { timeout: 8000 });
};

test("Wiederholung: Musik, Jubel darunter, Überspringen, Pause, Menü, Musik aus", async () => {
  const { page, errors } = await openPage(env, VOLL);
  await page.mouse.click(5, 5); await page.waitForTimeout(300);
  await match(page);
  await page.waitForFunction(() => window.__kdAudio().stingFiles === 5, null, { timeout: 8000 });

  await goal(page);
  let a = await ton(page, x => !x.sting || (x.cheer < 0.6 && x.crowdDuck < 0.6 && x.cheerTone < 8000));
  assert.ok(a.sting, "Musik läuft in der Wiederholung");
  assert.ok(a.cheer < 0.6 && a.crowdDuck < 0.6 && a.cheerTone < 8000, "Jubel und Publikum leiser und dunkler: " + JSON.stringify(a));
  const first = a.stingN;
  await page.keyboard.press("Space"); await page.waitForTimeout(150);
  assert.equal((await audio(page)).sting, false, "Überspringen beendet die Musik");
  await page.waitForTimeout(1500);
  a = await ton(page, x => x.cheer > 0.9 && x.crowdDuck > 0.9 && x.cheerTone > 12000); assert.ok(a.cheer > 0.9 && a.crowdDuck > 0.9 && a.cheerTone > 12000, "Jubel wieder normal: " + JSON.stringify(a));

  await goal(page);
  a = await audio(page); assert.ok(a.sting); assert.notEqual(a.stingN, first, "nicht zweimal dasselbe Stück");
  await game(page, "pause", true); await page.waitForTimeout(150);
  assert.equal((await audio(page)).sting, false, "Pause beendet die Musik");
  await game(page, "pause", false); await page.waitForTimeout(300);
  assert.equal((await audio(page)).sting, false, "nach der Pause kein Neustart");

  await goal(page);
  assert.ok((await audio(page)).sting);
  await game(page, "quitToMenu"); await page.waitForTimeout(150);
  assert.equal((await audio(page)).sting, false, "Menü beendet die Musik");

  await page.evaluate(async () => (await import("/js/adapters/audio/webaudio.js")).setVolumes({ music: 0 }));
  await match(page); await goal(page);
  assert.equal((await audio(page)).sting, false, "Musik aus: keine Musik zur Wiederholung");
  assert.deepEqual(errors, []);
});

// Bei 30 Bildern je Sekunde nahm die Wiederholung früher 5,3 s Spiel auf und lief doppelt so schnell
test("Wiederholung zeigt bei 30 Hz gleich viel Spielzeit wie bei 60 Hz", async () => {
  for (const hz of [30, 60]) {
    const { page, errors } = await openPage(env, VOLL, { init: [`{ const iv = 1000 / ${hz}; let next = 0; window.requestAnimationFrame = f => { const now = performance.now(); next = Math.max(now, next + iv); return setTimeout(() => f(performance.now()), next - now); }; }`] });
    await match(page);
    await page.evaluate(() => { window.__hold = setInterval(() => Object.assign(window.__kd.st.b, { x: 900, y: 200, vx: 0, vy: 0 }), 5); });
    await page.waitForFunction(() => window.__kd.st.t < 83, null, { timeout: 30000 });
    await page.evaluate(() => clearInterval(window.__hold));
    await goal(page);
    const s = await page.evaluate(() => { const r = window.__kd.replay; return r[0].t - r[r.length - 1].t; });
    assert.ok(Math.abs(s - 159 / 60) < 0.05, `${hz} Hz: ${s.toFixed(2)} s`);
    assert.deepEqual(errors, []);
  }
});

test("Weniger Bewegung, nicht online: keine Wiederholung, nach dem Jubel gleich Anstoß", async () => {
  const { page, errors } = await openPage(env, { ...VIEW.desktop, reducedMotion: "reduce" });
  await match(page); await page.waitForFunction(() => window.__kd.st.ph === "play");
  await page.evaluate(() => { window.__pt = []; const f = () => { const s = window.__kd.st; if (s.ph === "goal") window.__pt.push(s.pt); if (document.body.classList.contains("replay")) window.__rep = true; requestAnimationFrame(f); }; f(); Object.assign(window.__kd.st.b, { x: 50, y: 600, vx: -300, vy: 0 }); });
  await page.waitForFunction(() => window.__kd.st.ph === "goal"); await page.waitForFunction(() => window.__kd.st.ph !== "goal", null, { timeout: 8000 });
  const r = await page.evaluate(rs => ({ jubel: window.__pt.some(p => p > rs), mitte: window.__pt.filter(p => p < rs - 0.1 && p > 0.4).length, rep: !!window.__rep, s: window.__kd.st.s }), REPLAY_START);
  assert.deepEqual(r, { jubel: true, mitte: 0, rep: false, s: [0, 1] }); assert.deepEqual(errors, []);
});
