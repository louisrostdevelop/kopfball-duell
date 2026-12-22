// Große Einblendungen und Spuren (reine Zeichnung): nichts doppelt nach Rollback-Korrekturen, Ende mit Wiederholung und
// Überspringen, Kamera hält Spieler und Ball im Bild, jeder Super mit eigener Spur, Schnee und Blasen gleichmäßig verteilt.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { SUPERS, W } from "../../js/content/config.js";
import { newMatch, REPLAY_START } from "../../js/core/physics.js";
import { TRAIL_KINDS } from "../../js/ui/render/super-trails.js";
import { streu } from "../../js/ui/render/layers.js";
import { clearMoments, momentCam, momentInfo, startGoal, startSuper, tickMoments } from "../../js/ui/render/moments.js";

const V = { x0: 0, x1: W, y0: -40, y1: 720 }, DT = 1 / 60;
const match = (o = {}) => Object.assign(newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false }), { ph: "play" }, o);
const run = (st, s, dt = DT) => { for (let t = 0; t < s - 1e-9; t += dt) tickMoments(dt, st, false); };
const sup = (i, k = "fire") => startSuper({ i, k, x: 500, y: 500 });
const goal = () => startGoal({ i: 0, x: 1700, y: 520, text: "TOR!", sub: "", ch: "kalle", mood: "happy" });
beforeEach(clearMoments);

test("jeder Super hat genau eine eigene Spur", () => {
  assert.deepEqual([...TRAIL_KINDS].sort(), Object.keys(SUPERS).sort());
});

test("derselbe Super nach einer Korrektur startet nicht noch einmal", () => {
  const st = match(); sup(0); run(st, 0.2); sup(0);
  assert.ok(momentInfo().supers[0].t > 0.15);
});

test("Super nach der Korrektur weggefallen: Einblendung geht sofort", () => {
  const st = match(); st.stats[0].supers = 1; sup(0); run(st, 0.1); st.stats[0].supers = 0; run(st, 0.2);
  assert.equal(momentInfo().supers[0], null);
});

test("zwei Supers kurz nacheinander: der ältere räumt das Feld", () => {
  const st = match(); sup(0); run(st, 0.2); sup(1, "ice"); run(st, 0.17);
  assert.equal(momentInfo().supers[0], null); assert.equal(momentInfo().supers[1].k, "ice");
});

test("Tor-Moment endet mit der Wiederholung, beim Überspringen und mit dem Anstoß", () => {
  const st = match({ ph: "goal", pt: 3.7 });
  goal(); run(st, 0.3); assert.ok(momentInfo().goal);
  tickMoments(DT, st, true); assert.equal(momentInfo().goal, null);
  goal(); st.pt = 0.3; tickMoments(DT, st, false); assert.equal(momentInfo().goal, null);
  goal(); Object.assign(st, { ph: "ko", pt: 3.5 }); tickMoments(DT, st, false); assert.equal(momentInfo().goal, null);
  goal(); Object.assign(st, { ph: "goal", pt: REPLAY_START + 0.02 }); tickMoments(DT, st, false); assert.ok(momentInfo().goal.aus > 0.95);
});

test("Uhr läuft bei 60 und 144 Hz gleich", () => {
  const st = match(), t = hz => { clearMoments(); sup(0); run(st, 0.5, 1 / hz); return momentInfo().supers[0].t; };
  assert.ok(Math.abs(t(60) - t(144)) < 0.02);
});

test("Kamera beim Super: beide Spieler und der Ball bleiben im Bild, ohne Bewegung keine Fahrt", () => {
  for (const [a, b, ball] of [[200, W - 200, 900], [900, 1100, 1000], [W - 150, 300, W - 60]]) for (const i of [0, 1]) {
    clearMoments(); const st = match(); st.p[0].x = a; st.p[1].x = b; st.b.x = ball; sup(i); run(st, 0.2);
    const c = momentCam(st, V, false), halb = W / c.z / 2, mitte = Math.min(W - halb, Math.max(halb, c.x));
    for (const x of [a, b, ball]) assert.ok(x > mitte - halb && x < mitte + halb, `${x} bei Zoom ${c.z}`);
    assert.equal(momentCam(st, V, true), null);
  }
});

test("Schnee, Glut und Blasen: über die ganze Breite und Höhe verteilt", () => {
  for (const n of [34, 46, 60, 70]) for (const achse of [0, 1]) {
    const f = Array(8).fill(0); for (let i = 0; i < n; i++) f[Math.floor(streu(i + 1)[achse] * 8)]++;
    assert.ok(Math.min(...f) >= n / 8 * 0.5 && Math.max(...f) <= n / 8 * 1.6, f.join(" "));
  }
});
