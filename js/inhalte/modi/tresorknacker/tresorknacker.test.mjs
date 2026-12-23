// Regeln des Tresorknackers: vor 15 s fällt nie ein Tor, harte Schüsse knacken Riegel, das erste Tor beendet das Spiel,
// ohne Tor ist nach vier Minuten Schluss
import { test } from "node:test";
import assert from "node:assert/strict";

const P = await import("../../../core/physics.js"), { modusSpiel } = await import("../../../core/modi.js"), C = await import("../../../content/config.js");
const { fireSuper } = await import("../../../core/sim/supers.js"), { jeder } = await import("../../../content/bestand.js");
const NIX = [{}, {}];
function neu(chars = ["kalle", "nala"], z = {}) {
  const st = P.newMatch({ ...modusSpiel("tresorknacker"), chars, seed: 5, pus: false }); Object.assign(st, { ph: "play", pt: 0 }); Object.assign(st.ix.arena, z);
  st.p[0].x = 500; st.p[1].x = C.W - 500; return st;
}
/** Ball ohne Spieler im Weg auf Tor 1 - i */
function schuss(st, i, dx, y, vx, vy) { const f = i ? -1 : 1; Object.assign(st.b, { x: (i ? 0 : C.W) - f * dx, y, vx: f * vx, vy, lt: i, ltk: "kick", tch: 1 }); for (const p of st.p) p.x = i ? C.W - 200 - 150 * p.i : 200 + 150 * p.i; }
const lauf = (st, n) => { for (let k = 0; k < n && st.ph === "play"; k++) P.tick(st, NIX); };

test("geschlossen: kein Super und kein Schuss trifft ins Tor", () => {
  for (const d of jeder("koepfe")) for (const i of [0, 1]) {
    const st = neu([d.id, d.id], { t: 1 }), f = i ? -1 : 1; schuss(st, i, 420, 540, 0, 0); st.p[i].x = st.b.x - f * 80;
    fireSuper(st, st.p[i], d.super || d.id); lauf(st, 420); assert.deepEqual(st.s, [0, 0], d.id);
  }
  for (const i of [0, 1]) for (let y = 380; y <= 610; y += 23) for (const v of [700, 1500, 2400]) { const st = neu(undefined, { t: 1 }); schuss(st, i, 300, y, v, -60); lauf(st, 240); assert.deepEqual(st.s, [0, 0]); }
});

test("harter Schuss: erst Riegel, dann Stufen, auf beiden Seiten gleich; eigene und schwache Treffer zählen nicht", () => {
  for (const i of [0, 1]) {
    const zu = neu(undefined, { t: 1 }), s = 1 - i; schuss(zu, i, 400, 560, 1600, -80); lauf(zu, 40); assert.equal(zu.ix.arena.riegel[s], 1);
    const auf = neu(undefined, { t: 20, stufe: [2, 2], spalt: [95, 95] }); schuss(auf, i, 400, 580, 1600, -40); lauf(auf, 40); assert.equal(auf.ix.arena.stufe[s], 3); assert.equal(auf.ix.arena.spalt[s], 126);
    const eigen = neu(undefined, { t: 1 }); schuss(eigen, i, 400, 560, 1600, -80); eigen.b.lt = s; lauf(eigen, 40); assert.equal(eigen.ix.arena.riegel[s], 0);
    const lasch = neu(undefined, { t: 1 }); schuss(lasch, i, 300, 600, 500, 0); lauf(lasch, 60); assert.equal(lasch.ix.arena.riegel[s], 0);
  }
});

test("Riegel geben Vorsprung, durch den Spalt fällt das Siegtor", () => {
  const st = neu(undefined, { t: 14.9, riegel: [0, 2] }); Object.assign(st.b, { y: 0, vy: -900 }); lauf(st, 90); assert.deepEqual(st.ix.arena.stufe, [1, 3]);
  for (const i of [0, 1]) {
    const q = neu(undefined, { t: 31, stufe: [3, 3], spalt: [126, 126] }); schuss(q, i, 420, 480, 1250, -110); lauf(q, 60); assert.equal(q.s[i], 1);
    for (let k = 0; k < 900 && q.ph !== "end"; k++) P.tick(q, NIX); assert.equal(q.ph, "end"); assert.equal(q.ix.arena.stufe[1 - i], 6, "die Tür kracht herunter");
  }
});

test("Riesentore ab einer Minute, nach vier Minuten Schluss ohne Sieger", () => {
  const st = neu(undefined, { t: 59.9, stufe: [6, 6], spalt: [230, 230] }); lauf(st, 30); assert.ok(st.bigGoal.every(v => v > 5));
  st.ix.arena.t = 239.9; lauf(st, 30); assert.equal(st.ph, "end"); assert.deepEqual(st.s, [0, 0]);
});
