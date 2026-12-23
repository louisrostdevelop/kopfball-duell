// Ablauf des Magneten: heben, fahren, fallen lassen, losreißen; Vorausrechnung des Bots; Ende langer Spiele
import { test } from "node:test";
import assert from "node:assert/strict";

const P = await import("../../../core/physics.js"), M = await import("../../../core/modi.js"), { ballEnv, ballPath } = await import("../../../core/bot/world.js");
const { W, fw } = await import("../../../content/config.js");
/** Laufendes Spiel, Ball ruht unter dem Magneten, der Griff kommt sofort; beide Köpfe stehen an den Wänden */
function griff(x = W * 0.6) {
  const st = P.newMatch({ ...M.modusSpiel("schrottkran"), chars: ["kalle", "magnus"], seed: 4, pus: false }); Object.assign(st, { ph: "play", pt: 0 });
  Object.assign(st.b, { x, y: 616, vx: 0, vy: 0 }); Object.assign(st.ix.arena, { p: 1, a: st.el, x }); st.p[0].x = 60; st.p[1].x = W - 60;
  return st;
}
const lauf = (st, s, inp = [{}, {}]) => { const k = []; for (let n = 0; n < s * 60; n++) { P.tick(st, inp); k.push(...st.ev.splice(0).filter(e => e.t === "modus").map(e => e.k.slice(12))); } return k; };

test("hebt den Ball, fährt ihn Richtung linkes Tor und lässt ihn fallen", () => {
  const st = griff(), x = st.b.x; lauf(st, 0.6); assert.ok(Math.abs(st.b.y - 380) < 6 && st.ix.arena.p === 3, `hängt bei ${st.b.y}`);
  lauf(st, 1); assert.ok(st.b.x < x - 200 && Math.abs(st.b.vx) <= 425, "fährt höchstens 420");
  assert.deepEqual(lauf(st, 1.3), ["fallen"]); assert.ok(st.b.x > fw(430) - 5 && Math.abs(st.b.vx) < 5); assert.equal(st.ix.arena.p, 0);
});
test("wer hochspringt und köpft, reißt ihn los, auch mit dem kleinsten Sprung", () => {
  for (const ch of ["bolt", "kalle", "tank"]) {
    const st = griff(); st.p[0].ch = ch; lauf(st, 0.7); st.p[0].x = st.b.x - 60;
    assert.ok(lauf(st, 0.6, [{ j: true }, {}]).includes("los"), ch); assert.equal(st.b.lt, 0);
  }
});
test("harte Schüsse hält er nicht, in Tornähe greift er nicht", () => {
  const st = griff(); st.b.vx = 1700; assert.ok(!lauf(st, 0.2).includes("griff"));
  const nah = griff(380); assert.ok(!lauf(nah, 0.4).includes("griff"));
});
test("der Bot sieht voraus, wo der Ball herunterfällt", () => {
  const st = griff(); lauf(st, 0.7); const bahn = ballPath(ballEnv(st), { ...st.b }, 1.4, 1 / 60).pts.at(-1);
  lauf(st, bahn.t); assert.ok(Math.hypot(bahn.x - st.b.x, bahn.y - st.b.y) < 40, `${bahn.x | 0},${bahn.y | 0} statt ${st.b.x | 0},${st.b.y | 0}`);
});
test("lange Spiele enden rechtzeitig für den Server", () => {
  const fuehrt = griff(); fuehrt.el = 601; fuehrt.s = [2, 1]; lauf(fuehrt, 0.1); assert.equal(fuehrt.ph, "end");
  const gleich = griff(); gleich.el = 601; lauf(gleich, 0.1); assert.ok(gleich.gold && gleich.ph === "play"); gleich.el = 801; lauf(gleich, 0.1); assert.equal(gleich.ph, "end");
});
