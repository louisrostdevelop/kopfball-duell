// Honigteppich: klebt am Boden, zieht beim Zug weg, wer springt, hält; Preis, Schutzblase, beide Seiten, nah am Tor, Rollback
import { test } from "node:test";
import assert from "node:assert/strict";
import { rolle } from "../../../../tests/lib/inhalte.mjs";

const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), RB = await import("../../../core/rollback.js");
const { fireSuper, superMech } = await import("../../../core/sim/supers.js");
const M = superMech("honig"), W0 = C.W0;
/** Königin auf Seite i, Ball bei x (vom eigenen Tor gemessen), Gegner bei gx */
function szene({ i = 0, x = 500, gx = 1000, regeln = {}, arena = "stadion", vor } = {}) {
  const st = P.newMatch({ chars: i ? ["kalle", "biene"] : ["biene", "kalle"], arena, dur: 90, seed: 5, pus: false, rules: { obs: "off", ...regeln } }), m = v => (i ? C.W - v : v);
  Object.assign(st, { ph: "play", pt: 0 }); const p = st.p[i], q = st.p[1 - i]; p.x = m(x - 88); q.x = m(gx); Object.assign(st.b, { x: m(x), y: 548, vx: 0, vy: 0 });
  vor?.(st, p, q); fireSuper(st, p, "honig"); return { st, p, q, m };
}
/** Läuft höchstens n Takte; tasten(st) = Eingabe des Gegners */
function lauf(s, i, tasten = () => ({}), n = 400, je = null) {
  const { st } = s; for (let f = 0; f < n && st.ph === "play"; f++) { const c = [{}, {}]; c[1 - i] = tasten(st) || {}; P.tick(st, c); je?.(st); if (!st.b.fx) break; }
  for (let f = 0; f < 20 && st.ph === "play"; f++) P.tick(st, [{}, {}]); return st;
}
const beide = (name, fn) => { for (const i of [0, 1]) test(`${name} (${i ? "rechts" : "links"})`, () => fn(i)); };
const springt = st => ({ j: st.b.fxP === 1 && st.b.fxT < st.b.fxDX + 0.3 });

beide("Stehende Gegner halten nie, egal wo", i => {
  for (let gx = 700; gx < W0 - 120; gx += 60) { const st = lauf(szene({ i, gx }), i); assert.deepEqual(st.s, i ? [0, 1] : [1, 0], "Gegner bei " + gx); assert.equal(st.lastGoal.kind, "super"); }
});
beide("Auf dem Teppich läuft der Gegner langsamer, beim Zug rutscht er vom eigenen Tor weg", i => {
  const s = szene({ i, gx: 640 }), hin = i ? { l: true } : { r: true }; let schnell = 0, vor = null, nach = null;
  lauf(s, i, () => hin, 400, st => { const { b } = st, u = s.m(s.q.x) - s.m(b.fxBX); if (b.fxP === 0 && u < 2100 * (b.fxT - 0.35) - 40 && u < b.fxTX) schnell = Math.max(schnell, Math.abs(s.q.vx)); if (b.fxP === 1) { vor ??= s.m(s.q.x); if (b.fxT < b.fxDX + 0.3) nach = s.m(s.q.x); } });
  assert.ok(schnell > 100 && schnell <= 281, "Lauftempo im Honig: " + schnell); assert.ok(vor - nach > 130 && vor - nach < 210, "Zug: " + (vor - nach));
});
beide("Wer beim Zug hochspringt, bleibt stehen; aus passender Lage hält er und bekommt den Klebeschuh", i => {
  let gehalten = 0;
  for (let gx = 850; gx <= 1250; gx += 50) {
    const s = szene({ i, gx }); let klebt = 0; lauf(s, i, springt, 400, () => { if (s.q.wk) klebt = Math.max(klebt, s.q.wk.t); }); assert.equal(s.st.s[1 - i], 0); assert.ok(Math.abs(s.m(s.q.x) - gx) < 90, "nicht weggezogen");
    if (s.st.s[i] === 0) { gehalten++; assert.ok(klebt > 0.9 && klebt <= 1, "Preis: " + klebt); let boden = 0; for (let f = 0; f < 90 && s.st.ph === "play"; f++) { P.tick(s.st, [{}, {}]); if (s.q.wk && s.q.onG) boden++; } /* fällt gleich ein Tor, läuft die Uhr in Zeitlupe */ if (s.st.ph === "play") assert.ok(boden > 49 && boden < 64, "klebt am Boden: " + boden + " Takte"); }
  }
  assert.ok(gehalten >= 3, gehalten + " von 9 gehalten");
});
test("Klebeschuh: Laufen langsam, der erste Sprung reißt los", () => {
  const tempo = k => { const { st, q } = szene(); st.b.fx = ""; st.b.fxO = -1; Object.assign(st.b, { x: 700, y: 60 }); if (k) q.wk = { k: "honig", t: 1 }; for (let f = 0; f < 45; f++) { if (k && f < 34) q.wk.t = 1; P.tick(st, [{}, { r: true }]); } return { v: q.vx, st, q }; };
  const a = tempo(true), b = tempo(false); assert.ok(a.v / b.v < 0.36, `${a.v} gegen ${b.v}`); assert.ok(a.q.wk);
  P.tick(a.st, [{}, { j: true }]); P.tick(a.st, [{}, { j: true }]); assert.ok(!a.q.wk && !a.q.onG, "Sprung löst den Schuh");
  assert.deepEqual(M.wirkung, { dauer: 1, tempo: 0.3, sprung: 0.75 });
});
beide("Schutzblase: kein Kleben, kein Zug, der Teppich verbraucht sie nicht", i => {
  const s = szene({ i, gx: 950, vor: (st, p, q) => { q.shieldT = 9; } }); let zug = 0; lauf(s, i, () => ({}), 400, () => { zug = Math.max(zug, Math.abs(s.m(s.q.x) - 950)); });
  assert.ok(zug < 5, "gezogen: " + zug); assert.ok(s.q.shieldT > 0);
});
beide("Die Königin selbst wird nicht gebremst oder gezogen", i => {
  const s = szene({ i }); let v = 0; for (let f = 0; f < 60; f++) { const c = [{}, {}]; c[i] = i ? { l: true } : { r: true }; P.tick(s.st, c); v = Math.max(v, Math.abs(s.p.vx)); } assert.ok(v > 400);
});
beide("Nah am Tor gibt es keinen Teppich, nur den Schuss; kleines Feld, kleine und große Tore, Mond", i => {
  const nah = szene({ i, x: W0 - 112 - 300, gx: 200 }); assert.equal(nah.st.b.fxTX, 0); let n = 0; lauf(nah, i, undefined, 200, () => { n++; }); assert.equal(nah.st.s[i], 1); assert.ok(n < 90);
  for (const [regeln, arena] of [[{ field: 0.8 }], [{ goal: 0.8 }], [{ goal: 1.3 }], [{}, "mond"], [{}, "tiefsee"], [{}, "eis"]]) for (const x of [260, 420, 640]) {
    const s = szene({ i, x, gx: regeln.goal === 0.8 ? 850 : 1100, regeln, arena }), st = lauf(s, i); assert.equal(st.s[i], 1, JSON.stringify([regeln, arena, x])); assert.equal(st.s[1 - i], 0, "kein Eigentor");
  }
});
test("Rollback: späte Eingaben ergeben dasselbe Spiel, Königin auf beiden Seiten", () => {
  for (const seed of [3, 8]) { const r = rolle({ chars: ["biene", "biene"], arena: "stadion", rules: {}, mod: "superfast" }, 900, seed); assert.ok(r.rollbacks > 20); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); }
});
test("Mitten im Zug: über JSON kopiert läuft alles gleich weiter, die Krone bleibt im Rahmen", () => {
  const { st } = szene(); for (let f = 0; f < 90; f++) P.tick(st, [{}, { r: true }]); const st2 = JSON.parse(JSON.stringify(st));
  for (let f = 0; f < 120; f++) { for (const q of [st, st2]) P.tick(q, [{ r: f % 40 < 20, l: f % 40 >= 20, j: f % 30 < 4 }, { j: true }]); assert.equal(RB.hashState(st), RB.hashState(st2)); assert.ok(Math.abs(st.ix.k0.kipp) < 1); }
});
