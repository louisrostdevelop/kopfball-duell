// Tor-Moment und Spuren (reine Zeichnung): Ende mit Wiederholung und Überspringen, ruhige Kamera bei „Weniger Bewegung“,
// jeder Super mit eigener Spur, Schnee und Blasen gleichmäßig verteilt. Dass beim Super nichts über dem Feld liegt: e2e/motion.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { SUPERS, W } from "../../js/content/config.js";
import { newMatch, REPLAY_START } from "../../js/core/physics.js";
import { TRAIL_KINDS } from "../../js/ui/render/super-trails.js";
import { streu } from "../../js/ui/render/layers.js";
import { clearMoments, momentCam, momentInfo, momentOn, startGoal, tickMoments } from "../../js/ui/render/moments.js";

const DT = 1 / 60;
const match = (o = {}) => Object.assign(newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false }), { ph: "play" }, o);
const run = (st, s, dt = DT) => { for (let t = 0; t < s - 1e-9; t += dt) tickMoments(dt, st, false); };
const goal = () => startGoal({ i: 0, x: 1700, y: 520, text: "TOR!", sub: "", ch: "kalle", mood: "happy" });
beforeEach(clearMoments);

test("jeder Super hat genau eine eigene Spur", () => {
  assert.deepEqual([...TRAIL_KINDS].sort(), Object.keys(SUPERS).sort());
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
  const st = match({ ph: "goal", pt: 3.7 }), t = hz => { clearMoments(); goal(); run(st, 0.5, 1 / hz); return momentInfo().goal.t; };
  assert.ok(Math.abs(t(60) - t(144)) < 0.02);
});

test("Kamera: fährt nur beim Tor, bei „Weniger Bewegung“ nie; beginnt weich, wenn sie noch nah dran ist", () => {
  const st = match({ ph: "goal", pt: 3.7 }); assert.equal(momentCam(false), null); assert.equal(momentOn(), false);
  goal(); run(st, 0.2); assert.ok(momentCam(false).z > 1.2); assert.equal(momentCam(true), null);
  clearMoments(); goal(); const cam = { z: 1.16, x: W / 2, y: 400 }; run(st, DT);
  const c = momentCam(false, cam); assert.ok(Math.abs(c.z - cam.z) < 0.03 && Math.abs(c.x - cam.x) < 20, JSON.stringify(c));
});

test("Schnee, Glut und Blasen: über die ganze Breite und Höhe verteilt", () => {
  for (const n of [34, 46, 60, 70]) for (const achse of [0, 1]) {
    const f = Array(8).fill(0); for (let i = 0; i < n; i++) f[Math.floor(streu(i + 1)[achse] * 8)]++;
    assert.ok(Math.min(...f) >= n / 8 * 0.5 && Math.max(...f) <= n / 8 * 1.6, f.join(" "));
  }
});
