// Kopfüber: Der Dreh spiegelt nur Höhen, wartet bei Torchancen, lässt keinen auf dem Tordach liegen; Golden Goal hat ein Ende
import { test } from "node:test";
import assert from "node:assert/strict";

const P = await import("../../../core/physics.js"), { modusSpiel } = await import("../../../core/modi.js"), { G, GOAL_W, HR, W } = await import("../../../content/config.js");
const spiel = (mehr = {}) => { const st = P.newMatch({ ...modusSpiel("kopfueber"), chars: ["kalle", "nala"], seed: 3, ...mehr }); Object.assign(st, { ph: "play", pt: 0 }); return st; };
const laufe = (st, sek, je = () => {}) => { for (let i = 0; i < sek * 120; i++) { P.step(st, 1 / 120, [{}, {}]); je(); st.ev.length = 0; } };

test("Dreh: Höhen und senkrechte Tempi spiegeln sich, links und rechts bleiben, alle landen auf der anderen Wiese", () => {
  const st = spiel(), z = st.ix.arena; z.t = 0.001; Object.assign(st.b, { x: 800, y: 500, vx: 100, vy: -200 });
  const x = st.p.map(p => p.x); P.step(st, 1 / 120, [{}, {}]);
  assert.equal(z.side, 1); assert.ok(Math.abs(st.b.y - 300) < 5 && st.b.vy > 190 && st.b.vx > 0, "Ball");
  st.p.forEach((p, i) => { assert.ok(Math.abs(p.y - (800 - G + HR)) < 5 && !p.onG, "Spieler hängt oben"); assert.ok(Math.abs(p.x - x[i]) < 2); });
  laufe(st, 0.6); st.p.forEach(p => assert.ok(p.onG && Math.abs(p.y - (G - HR)) < 1, "gelandet"));
});

test("Dreh wartet, solange der Ball am Tor ist, und fällt nach sechs Sekunden aus", () => {
  const st = spiel(), z = st.ix.arena, halte = () => Object.assign(st.b, { x: 250, y: 300, vx: 0, vy: 0 }); z.t = 0.001; halte();
  laufe(st, 5, halte); assert.equal(z.side, 0); assert.equal(z.t, 0);
  laufe(st, 1.2, halte); assert.equal(z.side, 0); assert.ok(z.t > 9);
});

test("wer im Tor steht, landet nach dem Dreh vor der Latte statt auf dem Tordach", () => {
  const st = spiel(); st.ix.arena.t = 0.001; st.p[0].x = HR; st.p[1].x = W - HR; Object.assign(st.b, { x: 800, y: 200 });
  laufe(st, 0.7); st.p.forEach(p => assert.ok(p.onG && p.y > G - HR - 1 && Math.min(p.x, W - p.x) > GOAL_W, `Spieler ${p.i} bei ${Math.round(p.x)}, ${Math.round(p.y)}`));
});

test("Golden Goal ohne Tor endet nach zwei Minuten unentschieden", () => {
  const st = spiel(); st.gold = true;
  laufe(st, 121, () => Object.assign(st.b, { x: 800, y: 300, vx: 0, vy: 0 })); assert.equal(st.ph, "end"); assert.deepEqual(st.s, [0, 0]);
});
