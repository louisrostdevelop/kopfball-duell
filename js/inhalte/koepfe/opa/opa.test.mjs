// Opa Zwirbel: „Wer zuerst springt, verliert.“ Regel, Abwehr, Preis, Spiegelbild, enge Fälle, Rollback
import { test } from "node:test";
import assert from "node:assert/strict";
import { rolle } from "../../../../tests/lib/inhalte.mjs";

const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), RB = await import("../../../core/rollback.js");
const { fireSuper } = await import("../../../core/sim/supers.js");
const J = o => JSON.parse(JSON.stringify(o));

/** Super von Seite i aus Ballort x0, y0; der Gegner steht bei ox (alles von links gedacht) und drückt eingabe(T) */
function lauf({ i = 0, x0 = 600, y0 = 540, ox = 1300, eingabe = () => ({}), rules = {}, arena = "stadion", gegner = "kalle", vor = null, takte = 420 } = {}) {
  const st = P.newMatch({ chars: i ? [gegner, "opa"] : ["opa", gegner], arena, dur: 90, seed: 3, pus: false, rules }); Object.assign(st, { ph: "play", pt: 0 });
  const m = x => (i ? C.W - x : x), p = st.p[i], q = st.p[1 - i]; p.x = m(x0 - 80); q.x = m(ox); Object.assign(st.b, { x: m(x0), y: y0, vx: 0, vy: 0 });
  vor?.(st, p, q); fireSuper(st, p, "zwirbel");
  const r = { st, tor: 0, eigen: 0, parade: 0, wirkung: 0, hoehe: 0, bahn: [], ansage: 0, preis: null }; let T = 0, ende = takte;
  for (let n = 0; n < ende && st.ph === "play"; n++) {
    const c = [{}, {}]; c[1 - i] = eingabe(T, q); P.tick(st, c); if (st.b.fx) { T = st.b.fxT; r.hoehe = st.b.fxP === 3 ? st.b.y : r.hoehe; r.bahn.push([m(st.b.x), st.b.y]); }
    for (const e of st.ev.splice(0)) { if (e.t === "save") { r.parade++; ende = n + 45; } if (e.t === "wirkung") { r.wirkung++; r.preis = J(q); } if (e.t === "pop") r.ansage++; }
  }
  if (st.ph !== "play") { r.tor = st.s[i]; r.eigen = st.s[1 - i]; }
  r.T = T; return r;
}
const beide = (name, fn) => test(name, () => { for (const i of [0, 1]) fn(i); });

beide("Wer stehen bleibt: Ansage, dann hoch über ihn hinweg ins Tor", i => {
  for (const x0 of [300, 486, 750, 900]) for (const y0 of [420, 540, 610]) { const r = lauf({ i, x0, y0 }); assert.equal(r.tor, 1, `x ${x0}, y ${y0}`); assert.equal(r.ansage, 1); assert.ok(r.hoehe < 480, "oben"); assert.ok(r.T > 0.97 && r.T < 1.9, `Dauer ${r.T}`); }
});
beide("Wer zuerst springt, verliert: Der Ball saust sofort flach unter ihm durch, ohne Ansage", i => {
  for (const x0 of [300, 450, 600, 750]) for (const y0 of [420, 540, 610]) for (const t of [0.5, 0.6]) { const r = lauf({ i, x0, y0, ox: 1450, eingabe: T => ({ j: T > t }) }); assert.equal(r.tor, 1, `ab ${x0}, ${y0}, Sprung ${t}`); assert.equal(r.ansage, 0); assert.ok(r.hoehe > 595, "flach"); }
});
beide("Abwehr: zur Ansage springen hält den Ball, der Preis ist der Schwebebart", i => {
  for (const x0 of [400, 600, 750]) for (const t of [0.9, 1.0, 1.1, 1.2]) { const r = lauf({ i, x0, ox: 1450, eingabe: T => ({ j: T > t }) }); assert.equal(r.tor, 0, `Sprung bei ${t}`); assert.equal(r.parade, 1); assert.equal(r.wirkung, 1); assert.equal(r.eigen, 0); }
});
test("Schwebebart: Der Getroffene sinkt höchstens mit 170, die Bombe bricht das ab, danach ist alles normal", () => {
  const start = bart => { const st = P.newMatch({ chars: ["opa", "kalle"], arena: "stadion", dur: 90, seed: 3, pus: false }); Object.assign(st, { ph: "play", pt: 0 }); Object.assign(st.b, { x: 300, y: 300 }); const q = st.p[1]; q.y -= 220; q.onG = false; if (bart) q.wk = { k: "zwirbel", t: 1.1 }; return [st, q]; };
  const luft = (bart, c = {}) => { const [st, q] = start(bart); let n = 0, v = 0; while (!st.p[1].onG && n < 300) { P.tick(st, [{}, c]); v = Math.max(v, q.vy); n++; } return [n / 60, v]; };
  const [ohne] = luft(false), [mit, v] = luft(true), [bombe] = luft(true, { d: true });
  assert.ok(mit > ohne * 1.8, `mit Bart ${mit}, ohne ${ohne}`); assert.ok(v <= 900); assert.ok(bombe < 0.35, `Bombe ${bombe}`);
  const [st, q] = start(true); for (let n = 0; n < 70; n++) P.tick(st, [{}, {}]); assert.equal(q.wk, undefined);
});
test("Schutzblase: Parade ohne Preis", () => {
  const r = lauf({ ox: 1450, eingabe: T => ({ j: T > 1.1 }), vor: (st, p, q) => { q.shieldT = 5; } }); assert.equal(r.parade, 1); assert.equal(r.wirkung, 0); assert.equal(r.st.p[1].shieldT, 0);
});
test("beide Seiten spiegelbildlich, Bahn für Bahn", () => {
  for (const o of [{}, { x0: 1000 }, { x0: 1450, ox: 1600 }, { ox: 900, eingabe: T => ({ j: T > 0.6 }) }]) { const [l, r] = [0, 1].map(i => lauf({ ...o, i })); assert.equal(l.tor, r.tor); l.bahn.slice(0, 80).forEach(([x, y], n) => assert.ok(Math.abs(x - r.bahn[n][0]) < 0.5 && Math.abs(y - r.bahn[n][1]) < 0.5, `Takt ${n}`)); }
});
beide("nah am Tor: keine Finte, gleich ansagen; am eigenen Tor nie ins eigene Netz", i => {
  const nah = lauf({ i, x0: C.W - C.GOAL_W - 200, ox: 300 }); assert.equal(nah.tor, 1); assert.ok(nah.T < 0.8, `Dauer ${nah.T}`);
  for (const x0 of [C.GOAL_W + 30, C.GOAL_W + 90, 240]) for (const y0 of [420, 600]) { const r = lauf({ i, x0, y0 }); assert.equal(r.eigen, 0); assert.equal(r.tor, 1, `ab ${x0}`); assert.ok(Math.min(...r.bahn.map(q => q[0])) > C.GOAL_W + 20); }
});
beide("Gegner hinter oder dicht vor Opa: Bis zum Schuss berührt ihn keiner, nie prallt der Ball ins eigene Tor", i => {
  for (const x0 of [490, 650, 810, 970, 1130]) for (const ab of [-60, 60, 90, 110, 130, 150, 190]) for (const spring of [false, true]) {
    if (x0 - 80 - ab < 80) continue; const r = lauf({ i, x0, ox: x0 - 80 - ab, eingabe: T => ({ j: spring && T > 0.5 }) }), wo = `ab ${x0}, Gegner ${ab} hinter Opa${spring ? ", springt" : ""}`;
    assert.equal(r.eigen, 0, wo); if (ab > 0) { assert.equal(r.parade, 0, wo); assert.equal(r.tor, 1, wo); }
  }
});
beide("kleines Feld, kleines und großes Tor, Mond, Eis, Tiefsee: trifft und berührt nie die Latte", i => {
  for (const o of [{ rules: { field: 0.8 }, x0: 500, ox: 700 }, { rules: { goal: 0.7 }, ox: 80 }, { rules: { goal: 1.3 } }, { arena: "mond" }, { arena: "tiefsee" }, { rules: { floor: "ice" } }]) { const r = lauf({ i, ...o }); assert.equal(r.tor, 1, JSON.stringify(o)); assert.equal(r.eigen, 0); assert.equal(r.parade, 0); }
  P.newMatch({ chars: ["kalle", "kalle"], arena: "stadion", dur: 90, seed: 1 });   // Feldbreite zurück
});
test("Zustand für die Zeichnung: Bart unterwegs, Heimweg, Torjubel hebt Opa an und setzt ihn wieder ab", () => {
  const r = lauf({}), st = r.st, p = st.p[0], z = st.ix.k0, y0 = p.y; let hoch = 0;
  assert.equal(st.ph, "goal"); for (let n = 0; n < 97; n++) { P.tick(st, [{}, {}]); hoch = Math.max(hoch, y0 - p.y); }
  assert.ok(hoch > 60 && hoch < 160, `hebt ab: ${hoch}`); assert.equal(z.w, 0); assert.equal(z.r, 0);
  for (let n = 0; n < 60; n++) P.tick(st, [{}, {}]); assert.ok(p.onG, "steht wieder");
  while (st.ph === "goal") P.tick(st, [{}, {}]); for (let n = 0; n < 90; n++) P.tick(st, [{}, {}]);
  assert.equal(st.ph, "play"); assert.equal(st.ix.k0.t, 0, "im Spiel läuft keine Tor-Szene");
});
test("Rollback: Opa gegen Opa, späte Eingaben, dasselbe Spiel", () => {
  for (const seed of [5, 58]) { const r = rolle({ chars: ["opa", "opa"], arena: "stadion", rules: {}, mod: "superfast" }, 1200, seed); assert.ok(r.rollbacks > 20); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); }
  const a = lauf({}).st, b = lauf({}).st; assert.equal(RB.hashState(a), RB.hashState(b));
});

test("der Computer setzt den Super selbst ein und wehrt ihn ab, auf beiden Seiten", () => {
  const start = (i, bot, seed) => { const st = P.newMatch({ chars: i ? ["kalle", "opa"] : ["opa", "kalle"], arena: "stadion", dur: 60, pus: false, seed, bots: [0, 1].map(k => (k === bot ? 2 : null)) }); return Object.assign(st, { ph: "play", pt: 0 }); };
  const einsatz = [0, 0], abwehr = [0, 0];
  for (let n = 0; n < 10; n++) {
    const i = n % 2, m = x => (i ? C.W - x : x), a = start(i, i, 20 + n), b = start(i, 1 - i, 50 + n);
    Object.assign(a.p[i], { full: true, meter: 100 });
    for (let f = 0; f < 480; f++) { P.tick(a, [{}, {}]); if (a.b.fx === "zwirbel") { einsatz[i]++; break; } }
    b.p[i].x = m(520 + n * 40); b.p[1 - i].x = m(C.W - 330); Object.assign(b.b, { x: b.p[i].x + (i ? -85 : 85), y: 500, vx: 0, vy: 0 }); fireSuper(b, b.p[i], "zwirbel");
    for (let f = 0; f < 300 && b.ph === "play"; f++) { P.tick(b, [{}, {}]); if (b.ev.splice(0).some(e => e.t === "save" && e.i !== i)) { abwehr[i]++; break; } }
  }
  assert.ok(Math.min(...einsatz) >= 2, `Einsatz links, rechts: ${einsatz} von je 5`); assert.ok(Math.min(...abwehr) >= 3, `Abwehr gegen links, rechts: ${abwehr} von je 5`);
});
