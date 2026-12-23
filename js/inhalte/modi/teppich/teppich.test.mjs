// Der Trick des Teppichs: Grätsche an die Fransen wickelt den King ein, der Ball fliegt zu seinem Tor, der Spieler wird nie bestraft
import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../../../core/physics.js";
import { modusSpiel } from "../../../core/modi.js";
import { G, W } from "../../../content/config.js";

const NIX = [{}, {}];
/** Teppich liegt, King steht darauf, Spieler grätscht; tore: Stand des Spielers */
function lage({ tore = 0, king = 330, seed = 3, bots = [null, null] } = {}) {
  const st = P.newMatch({ ...modusSpiel("teppich"), chars: ["nala", "kaiser"], seed, bots, pus: false }), len = 0.45 * W, e = W - 150 - len;
  Object.assign(st, { ph: "play", pt: 0, s: [tore, 0] }); Object.assign(st.ix.arena, { ph: 3, t: 1, len, soll: len });
  Object.assign(st.p[0], { x: e - 200, slide: 0.3, slideDir: 1, vx: 800 }); st.p[1].x = e + king; Object.assign(st.b, { x: e + 150, y: G - st.b.r, vx: 0, vy: 0 });
  return { st, e };
}
function laeuft(st, takte, schau = () => {}) { const da = []; for (let f = 0; f < takte && st.ph === "play"; f++) { P.tick(st, NIX); for (const v of st.ev.splice(0)) da.push(v.k || v.t); schau(st); } return da; }

test("Zug: King wird eingewickelt, fliegt über den Spieler und steht hinter ihm, der Ball geht zum Königstor", () => {
  const { st, e } = lage(); let hoch = 0;
  const da = laeuft(st, 150, s => { hoch = Math.max(hoch, G - s.p[1].y); assert.ok(!(s.p[0].stun > 0), "der Spieler wird nie betäubt"); });
  for (const k of ["teppich-zug", "teppich-lupf", "teppich-wickel", "teppich-landung"]) assert.ok(da.includes(k), k);
  assert.ok(st.p[1].x < e - 100, "King steht hinter den Fransen"); assert.ok(hoch > 250); assert.ok(st.b.x > e + 300 && st.b.lt === 0);
});

test("ohne King auf dem Teppich räumt der Zug nur den Teppich weg", () => {
  const { st } = lage({ king: -500 }), da = laeuft(st, 60);
  assert.ok(da.includes("teppich-zug") && !da.includes("teppich-wickel")); assert.equal(st.ix.arena.len, 0);
});

test("erst nach zwei Toren springt der King manchmal über die Rolle", () => {
  const quote = tore => { let n = 0; for (let seed = 1; seed <= 30; seed++) if (laeuft(lage({ tore, seed, bots: [null, 3] }).st, 60).includes("teppich-wickel")) n++; return n; };
  assert.ok(quote(0) >= 28); const spaet = quote(4); assert.ok(spaet >= 14 && spaet <= 27, `${spaet} von 30`);
});

test("nach zehn Minuten entscheidet das nächste Tor", () => {
  const { st } = lage(); st.el = 601; Object.assign(st.b, { x: W - 60, y: G - 60, vx: 300, vy: 0, lt: 0, ltk: "kick" });
  for (let f = 0; f < 600 && st.ph !== "end"; f++) { P.tick(st, NIX); P.skipCelebration(st); }
  assert.equal(st.ph, "end"); assert.deepEqual(st.s, [1, 0]);
});
