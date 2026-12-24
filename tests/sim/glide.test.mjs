// Kein sichtbarer Ruck: Zusammenstöße, Latte und Draufspringen setzen Spieler in einem Schritt weit um, gezeichnet
// (shownAt) gleiten sie dorthin. Die Physik selbst bleibt unverändert.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newMatch, shownAt, step } from "../../js/core/physics.js";
import { GLIDE } from "../../js/core/sim/player.js";
import { CHARS, G, STEP, W } from "../../js/content/config.js";

const H = CHARS.map(c => c.id);
/** Bewegung eines Schritts, die das Tempo nicht erklärt (px, größere Achse) */
const jerk = (a, b, p0, p1) => Math.max(Math.abs(b.x - a.x) - Math.max(Math.abs(p0.vx), Math.abs(p1.vx)) * STEP, Math.abs(b.y - a.y) - Math.max(Math.abs(p0.vy), Math.abs(p1.vy)) * STEP);

test("ganze Spiele: die Physik springt um bis zu 50 px, das Bild nie", () => {
  let raw = 0, shown = 0, off = 0, steps = 0;
  for (let k = 0; k < 14; k++) {
    // einer springt viel und sucht den Zweikampf, der andere ist ein Bot
    const st = newMatch({ chars: [H[k % 22], H[(k * 5 + 3) % 22]], arena: ["stadion", "strand"][k % 2], dur: 40, golden: false, rules: {}, seed: 70 + k, bots: [null, 1 + k % 3] });
    while (st.ph !== "end") {
      const P = st.p, was = P.map(p => ({ ...p })), saw = shownAt(st).p.map(p => ({ x: p.x, y: p.y }));
      const [a, b] = P, near = Math.abs(a.x - b.x) < 160, f = Math.floor(st.el * 4) % 3;
      step(st, STEP, [{ r: b.x > a.x, l: b.x < a.x, j: near ? f !== 1 : f === 0, k: f === 2 }, {}]); st.ev.length = 0;
      if (st.p !== P) continue;   // Anstoß
      const now = shownAt(st).p;
      steps++;
      P.forEach((p, i) => {
        if (jerk(was[i], p, was[i], p) > 15) raw++;
        shown = Math.max(shown, jerk(saw[i], now[i], was[i], p));
        if (p.jx || p.jy) off++;
      });
    }
  }
  assert.ok(raw >= 15, `Fall kommt vor (${raw} Sprünge über 15 px)`);
  assert.ok(shown < 15, `größter sichtbarer Sprung in einem Schritt: ${shown.toFixed(1)} px`);
  assert.ok(off / steps < 0.2, `nur selten Versatz (${(100 * off / steps).toFixed(1)} % der Zeit)`);
});

test("Schieben, Laufen, Springen und Bomben erzeugen keinen Versatz; er klingt schnell ab", () => {
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: 1 });
  st.ph = "play"; st.p[0].x = 700; st.p[1].x = 900;
  for (let k = 0; k < 360; k++) {
    Object.assign(st.b, { x: W - 300, y: 100, vx: 0, vy: 0 });
    step(st, STEP, [{ r: true }, { l: true }]);   // laufen ineinander und schieben
    assert.deepEqual([st.p[0].jx, st.p[1].jx], [0, 0], "Schritt " + k);
  }
  st.p[0].x = 300;
  for (let k = 0; k < 240; k++) { Object.assign(st.b, { x: W - 300, y: 100, vx: 0, vy: 0 }); step(st, STEP, [{ j: k < 30, d: k > 40 && k < 50 }, {}]); assert.equal(st.p[0].jy, 0); }
  st.p[0].jx = 50; let n = 0;
  while (st.p[0].jx && n < 200) { Object.assign(st.b, { x: W - 300, y: 100, vx: 0, vy: 0 }); step(st, STEP, [{}, {}]); n++; if (n === 20) assert.ok(st.p[0].jx < 6, "nach 0,17 s fast weg"); }
  assert.ok(n * STEP < 0.5); assert.ok(GLIDE.min < 10);
});

test("Ball am Magnetschuh wird mit seinem Halter versetzt, sonst nichts verändert", () => {
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, seed: 1 });
  assert.equal(shownAt(st), st, "ohne Versatz derselbe Stand");
  st.p[1].jx = -30; st.p[1].jy = 10;
  assert.deepEqual([shownAt(st).p[1].x, shownAt(st).p[1].y, shownAt(st).b.x], [st.p[1].x - 30, G - 54 + 10, st.b.x]);
  st.b.stick = { i: 1, t: 1 };
  assert.equal(shownAt(st).b.x, st.b.x - 30);
});
