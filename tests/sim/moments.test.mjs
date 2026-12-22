// Große Einblendungen und Spuren (reine Zeichnung): nichts doppelt nach Rollback-Korrekturen, Ende mit Wiederholung und
// Überspringen, Kamera hält Spieler und Ball im Bild, jeder Super mit eigener Spur, Schnee und Blasen gleichmäßig verteilt.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { G, H, SUPERS, W } from "../../js/content/config.js";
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

test("Korrektur nimmt den Super zurück, er löst doch noch aus: Einblendung läuft weiter, mit und ohne neue Meldung", () => {
  for (const meldung of [true, false]) {
    clearMoments(); const st = match(); st.stats[0].supers = 1; sup(0); run(st, 0.1);
    st.stats[0].supers = 0; run(st, 0.05); st.stats[0].supers = 1; if (meldung) sup(0); run(st, 0.2);
    const m = momentInfo().supers[0]; assert.ok(m, `Meldung: ${meldung}`); assert.equal(m.aus, 0);
  }
});

test("vom anderen Super abgelöst: kommt durch eine Doppelmeldung nicht wieder", () => {
  const st = match(); sup(0); run(st, 0.1); sup(1, "ice"); run(st, 0.05); sup(0); run(st, 0.15);
  assert.equal(momentInfo().supers[0], null); assert.ok(momentInfo().supers[1]);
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

/** Sichtbarer Ausschnitt mit Zoom, gerechnet wie in render.js */
const sicht = (c, v) => {
  const l = (W / 2 - v.x0) / c.z, r = (v.x1 - W / 2) / c.z, o = (H / 2 - v.y0) / c.z, u = (v.y1 - H / 2) / c.z, klemm = (q, a, b) => Math.max(a, Math.min(b, q));
  const x = klemm(c.x, v.x0 + l, v.x1 - r), y = klemm(c.y, v.y0 + o, v.y1 - u); return { x0: x - l, x1: x + r, y0: y - o, y1: y + u };
};
test("Kamera beim Super: hoher Ball, Köpfe und Hinweispfeil bleiben auch oben im Bild", () => {
  for (const [w, h, unten] of [[844, 390, 0], [844, 390, 60], [1280, 600, 0]]) for (const by of [560, 300, 120, 20, -30, -200]) for (const sprung of [0, 220]) {
    const s = Math.min(w / W, (h - unten) / (H * 0.6)), v = { x0: (W - w / s) / 2, x1: (W + w / s) / 2, y0: H - (h - unten) / s, y1: H + unten / s };
    clearMoments(); const st = match(); Object.assign(st.p[0], { x: 700, y: G - 71 }); Object.assign(st.p[1], { x: 1100, y: G - 71 - sprung }); Object.assign(st.b, { x: 900, y: by }); sup(0); run(st, 0.2);
    const a = sicht(momentCam(st, v, false), v), top = Math.max(-40, v.y0), wo = `${w}x${h}, Ball ${by}`;
    if (by < top - 6) assert.ok(a.y0 <= top + 8, `Pfeil ${wo}`);   // Spitze des Pfeils (render.js, drawBallFx)
    if (by - 24 >= v.y0) assert.ok(a.y0 <= by - 24, `Ball ${wo}`);
    for (const p of st.p) assert.ok(a.y0 <= p.y - 60 && a.y1 >= p.y + 80, `Kopf und Fuß ${wo}`);
  }
});

test("Kamera springt nicht, wenn während der Fahrt ein zweiter Super zündet oder ein Tor fällt", () => {
  for (const start of [() => sup(1, "ice"), goal]) {
    clearMoments(); const st = match({ pt: 3.7 }); Object.assign(st.p[0], { x: 750 }); Object.assign(st.p[1], { x: 1150 }); Object.assign(st.b, { x: 950, y: 560 });
    const cam = { z: 1, x: W / 2, y: H / 2, punch: 0 }, bild = () => { tickMoments(DT, st, false); Object.assign(cam, momentCam(st, V, false, cam)); return sicht(cam, V); };
    sup(0); let vor; for (let i = 0; i < 15; i++) vor = bild();
    assert.ok(cam.z > 1.1); if (start === goal) st.ph = "goal"; start();
    const a = bild(); for (const k of ["x0", "x1", "y0", "y1"]) assert.ok(Math.abs(a[k] - vor[k]) < 12, `${k}: ${vor[k]} -> ${a[k]}`);
  }
});

test("Schnee, Glut und Blasen: über die ganze Breite und Höhe verteilt", () => {
  for (const n of [34, 46, 60, 70]) for (const achse of [0, 1]) {
    const f = Array(8).fill(0); for (let i = 0; i < n; i++) f[Math.floor(streu(i + 1)[achse] * 8)]++;
    assert.ok(Math.min(...f) >= n / 8 * 0.5 && Math.max(...f) <= n / 8 * 1.6, f.join(" "));
  }
});
