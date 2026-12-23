// Atem des Riesen: Sog zur Mitte, Stoß auf die Tore, flach und in den Pausen Ruhe, Effet bleibt, der Computer sieht ihn voraus
import { test } from "node:test";
import assert from "node:assert/strict";

const P = await import("../../../core/physics.js"), M = await import("../../../core/modi.js"), { W } = await import("../../../content/config.js");
const { ballEnv, ballPath } = await import("../../../core/bot/world.js");
const NIX = [{}, {}];
/** Tempoänderung eines Balls in 0,25 s, zeit Sekunden im Atemzug; die Spieler stehen an den Wänden */
function schub(zeit, x, y, mehr = {}) {
  const st = P.newMatch({ ...M.modusSpiel("schnarchriese"), chars: ["kalle", "kalle"], seed: 3, pus: false }); Object.assign(st, { ph: "play", pt: 0 });
  st.p[0].x = 60; st.p[1].x = W - 60; st.ix.arena.ab = st.el - zeit; Object.assign(st.b, { x, y, vx: 0, vy: 0, ...mehr });
  for (let f = 0; f < 15; f++) P.tick(st, NIX);
  return st.b;
}
test("Einatmen zieht zur Mitte, Ausatmen drückt zu den Toren, dazwischen ist Ruhe", () => {
  for (const [zeit, ruhe, dir] of [[1, true], [3, false, 1], [4.4, true], [6, false, -1], [7.6, true]]) for (const seite of [0.3, 0.7]) {
    const v = schub(zeit, W * seite, 200).vx * (seite < 0.5 ? 1 : -1);
    if (ruhe) assert.equal(Math.abs(v), 0, `${zeit} s`); else assert.ok(v * dir > 60, `${zeit} s: ${v.toFixed(0)}`);
  }
});
test("flache Bälle bleiben ruhig, der Effet bleibt im Wind erhalten", () => {
  assert.equal(Math.abs(schub(6, W * 0.3, 600).vx), 0);
  assert.equal(schub(6, W * 0.3, 200, { vx: 300, spin: 1 }).spin, 1);
});
test("die Vorausrechnung des Computers kennt den nächsten Atemzug", () => {
  const st = P.newMatch({ ...M.modusSpiel("schnarchriese"), chars: ["kalle", "kalle"], seed: 3, pus: false }); Object.assign(st, { ph: "play", pt: 0 });
  st.p[0].x = 60; st.p[1].x = W - 60; st.ix.arena.ab = st.el - 4.4; Object.assign(st.b, { x: W * 0.6, y: 250, vx: 0, vy: -700 });
  const ziel = ballPath(ballEnv(st), { ...st.b }, 1.2, 1 / 120).pts.at(-1); for (let f = 0; f < 72; f++) P.tick(st, NIX);
  assert.ok(st.b.x > W * 0.6 + 40, "der Atem hat geschoben"); assert.ok(Math.abs(ziel.x - st.b.x) < 25, `vorhergesagt ${ziel.x}, gekommen ${st.b.x}`);
});
