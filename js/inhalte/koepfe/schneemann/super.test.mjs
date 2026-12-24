// Eimerpost: Tor ohne Gegner, zurückgetreten, Eimer am Fuß, Schutzblase, kein Eigentor, beide Seiten, Rollback
import { test } from "node:test";
import assert from "node:assert/strict";
import { rolle } from "../../../../tests/lib/inhalte.mjs";

const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), RB = await import("../../../core/rollback.js");
const { fireSuper } = await import("../../../core/sim/supers.js"), { barY } = await import("../../../core/sim/base.js");
const NIX = {}, J = o => JSON.parse(JSON.stringify(o));

/** Schuss von Seite i; x0 Ball, ox Gegner (von der eigenen Torlinie aus gesehen); taste(st, gegner, spiegel) lenkt den Gegner, je(st) nach jedem Takt */
function schuss(i, { x0 = 500, y0 = 540, ox = 60, taste = null, je = null, n = 420, rules = {}, arena = "stadion", vor = null } = {}) {
  const st = P.newMatch({ chars: i ? ["kalle", "schneemann"] : ["schneemann", "kalle"], arena, dur: 90, seed: 3, pus: false, rules }); Object.assign(st, { ph: "play", pt: 0 });
  const m = x => (i ? C.W - x : x), p = st.p[i], q = st.p[1 - i]; p.x = m(x0 - 90); q.x = m(ox); Object.assign(st.b, { x: m(x0), y: y0, vx: 0, vy: 0 }); vor?.(st, p, q);
  fireSuper(st, p, "eimer"); const werte = { st, p: i, m, k: 0, hoch: 9999, wk: 0, ereignisse: [] };
  for (let f = 0; f < n && st.ph === "play"; f++) {
    const c = [NIX, NIX]; if (taste) c[1 - i] = taste(st, st.p[1 - i], st.p[i]) || NIX; const c2 = werte.beide?.(st); if (c2) c[i] = c2;
    P.tick(st, c); werte.k = Math.max(werte.k, st.b.fxK); if (st.b.fx) werte.hoch = Math.min(werte.hoch, st.b.y); werte.wk = Math.max(werte.wk, st.p[1 - i].wk?.t || 0); werte.ereignisse.push(...st.ev.splice(0).map(e => e.t)); je?.(st, werte, f);
  }
  return werte;
}
/** Drückt Schuss, sobald der Eimer bis auf d herangerutscht ist */
const treten = (d = 175) => (st, q) => ({ k: st.b.fx === "eimer" && Math.abs(st.b.x - q.x) < d && st.b.fxO !== q.i });
const beide = f => { for (const i of [0, 1]) f(i); };

test("leeres Feld: immer ein Tor, von beiden Seiten gleich schnell, immer unter der Latte", () => {
  for (const x0 of [300, 500, 800]) for (const y0 of [420, 560]) {
    const [l, r] = [0, 1].map(i => { let t = 0; const w = schuss(i, { x0, y0, je: (st, _, f) => { if (st.b.fx) { t = f; if (st.b.fxT > 0.25) assert.ok(st.b.y - st.b.r > barY(st, 1 - i), "unter der Latte"); } } }); assert.equal(w.st.s[i], 1, `Tor von ${x0}/${y0}, Seite ${i}`); assert.equal(w.st.s[1 - i], 0); return t; });
    assert.ok(Math.abs(l - r) <= 1 && l < 170, `links ${l}, rechts ${r} Takte`);
  }
});

test("getreten: kein Preis, der Eimer rutscht schneller zurück und zählt als Tor des Treters, nie als Eigentor", () => beide(i => {
  const w = schuss(i, { ox: 1000, taste: treten() });
  assert.equal(w.k, 1); assert.equal(w.wk, 0, "kein Eimer am Fuß"); assert.equal(w.st.s[1 - i], 1); assert.equal(w.st.s[i], 0);
  assert.equal(w.st.lastGoal.kind, "super"); assert.equal(w.st.stats[i].ownGoals, 0); assert.equal(w.st.stats[1 - i].ownGoals, 0);
}));

test("nur im Weg: Eimer am Fuß, der Ball hüpft über den Getroffenen und rollt frei weiter", () => beide(i => {
  let ende = null; const w = schuss(i, { ox: 800, je: (st, v, f) => { if (!st.b.fx && ende === null) ende = { f, x: v.m(st.b.x), vx: st.b.vx * (i ? -1 : 1) }; } });
  assert.ok(w.wk > 1.1, "wirkung liegt am Gegner"); assert.ok(w.hoch < 430, `springt steil hoch (${w.hoch.toFixed(0)})`); assert.ok(ende.x > 900 && ende.x < 1080, `landet hinter ihm (${ende.x.toFixed(0)})`); assert.ok(ende.vx > 250 && ende.vx < 420, "rollt als normaler Ball"); assert.equal(w.st.s[i] + w.st.s[1 - i], w.st.s[i]);
}));

test("Preis: springt nur gut halb so schnell ab und läuft langsamer, danach ist alles wieder normal", () => {
  const messen = wk => { const st = P.newMatch({ chars: ["schneemann", "kalle"], arena: "stadion", dur: 90, seed: 3, pus: false }); Object.assign(st, { ph: "play", pt: 0 }); const q = st.p[1]; if (wk) q.wk = { k: "eimer", t: 1.2 }; for (let n = 0; n < 12; n++) P.tick(st, [NIX, { l: true }]); const v = Math.abs(q.vx); P.tick(st, [NIX, { j: true }]); const h = -q.vy; for (let n = 0; n < 75; n++) P.tick(st, [NIX, NIX]); return { v, h, wk: q.wk }; };
  const a = messen(false), b = messen(true); assert.ok(b.v / a.v > 0.8 && b.v / a.v < 0.9); assert.ok(b.h / a.h > 0.55 && b.h / a.h < 0.65); assert.equal(b.wk, undefined);
});

test("Schutzblase: der Eimer prallt ab, kein Preis; beim Treten bleibt sie heil", () => beide(i => {
  const vor = (st, p, q) => { q.shieldT = 9; };
  const w = schuss(i, { ox: 800, vor }); assert.equal(w.wk, 0); assert.ok(w.ereignisse.includes("save"), "normale Abwehr"); assert.equal(w.st.s[i], 0);
  let blase = null; const t = schuss(i, { ox: 1000, vor, taste: treten(), je: (st, v) => { if (v.k === 1 && blase === null) blase = st.p[1 - i].shieldT; } }); assert.equal(t.k, 1); assert.ok(blase > 0, "Blase noch da");
}));

test("hin und her: höchstens vier Rückgaben, dann ist der Ball frei; links und rechts spiegelgleich", () => {
  const zug = i => { const st = P.newMatch({ chars: ["schneemann", "schneemann"], arena: "stadion", dur: 90, seed: 3, pus: false }); Object.assign(st, { ph: "play", pt: 0 }); st.p[i].x = i ? C.W - 410 : 410; st.p[1 - i].x = i ? C.W - 1000 : 1000; Object.assign(st.b, { x: i ? C.W - 500 : 500, y: 540, vx: 0, vy: 0 }); fireSuper(st, st.p[i], "eimer"); return st; };
  const l = zug(0), r = zug(1); let k = 0, n = 0; const t = treten();
  for (; n < 700 && l.b.fx && l.ph === "play"; n++) { for (const st of [l, r]) P.tick(st, st.p.map(q => t(st, q))); k = Math.max(k, l.b.fxK); if (l.b.fx) assert.ok(Math.abs(l.b.x - (C.W - r.b.x)) < 0.5, `spiegelgleich in Takt ${n}`); }
  assert.ok(k >= 2 && k <= 4, `${k} Rückgaben`); assert.equal(l.b.fx, ""); for (const st of [l, r]) assert.equal(st.stats[0].ownGoals + st.stats[1].ownGoals, 0);
});

test("dicht vor dem Tor, kleines Feld, kleines und großes Tor, Mond, Eis und Tiefsee: Tor, endlich, kein Eigentor", () => beide(i => {
  assert.equal(schuss(i, { x0: C.W - 330 }).st.s[i], 1, "nah am Tor");
  const steht = schuss(i, { x0: 500, ox: C.W - 150 }); assert.equal(steht.st.s[1 - i], 0); assert.equal(steht.st.s[i], 1, "wer nur vor dem Tor steht, hält ihn nicht");
  for (const [rules, arena] of [[{ field: 0.8 }, "stadion"], [{ goal: 0.7 }, "stadion"], [{ goal: 1.3 }, "stadion"], [{}, "mond"], [{ floor: "ice" }, "stadion"], [{}, "tiefsee"], [{ field: 1.2 }, "stadion"]]) { const w = schuss(i, { x0: 450, rules, arena }); assert.equal(w.st.s[i], 1, JSON.stringify(rules) + arena); assert.equal(w.st.s[1 - i], 0); }
  P.newMatch({ chars: ["kalle", "kalle"], arena: "stadion", dur: 60, seed: 1 });   // Feldbreite zurück
}));

test("Rampen (Arena skate, alle Hindernis-Layouts): freier Schuss gibt immer ein Tor, der Eimer klebt nie fest", () => beide(i => {
  for (const obs of [0, 1, 2]) for (const x0 of [300, 450, 600, 800]) {
    let ort = null, seit = 0, steht = 0; const w = schuss(i, { x0, arena: "skate", rules: { obs }, je: st => { if (st.b.fx && st.b.fxT > 0.3) { if (ort === null || Math.abs(st.b.x - ort) > 20) { ort = st.b.x; seit = 0; } steht = Math.max(steht, ++seit); } } });
    assert.equal(w.st.s[i], 1, `Layout ${obs}, von ${x0}, Seite ${i}`); assert.equal(w.st.s[1 - i], 0, "kein Tor für den Gegner"); assert.ok(steht < 20, `Layout ${obs}, von ${x0}: ${steht} Takte an einer Stelle`);
  }
}));

test("Rampen: auch der Hüpfer über einen Gegner bleibt nirgends hängen", () => beide(i => {
  for (const obs of [0, 1, 2]) for (const ox of [500, 700, 900, 1000]) { let n = 0; const w = schuss(i, { x0: 400, ox: C.W - ox, arena: "skate", rules: { obs }, je: st => { if (st.b.fxP === 1) n++; } }); assert.ok(n < 40, `Layout ${obs}, Gegner bei ${ox}: Hüpfer dauert ${n} Takte`); assert.equal(w.st.stats[1 - i].ownGoals, 0); }
}));

test("beim Senken und in der Luft getroffen (Körper und Tritt): der Ball springt nie, höchstens 25 px je Schritt", () => beide(i => {
  let treffer = 0;
  for (const k of [false, true]) for (const y0 of [300, 400, 480]) for (const dx of [84, 100, 125]) for (const vy of [-500, 0, 300]) {
    const st = P.newMatch({ chars: ["schneemann", "schneemann"], arena: "stadion", dur: 90, seed: 7, pus: false }); Object.assign(st, { ph: "play", pt: 0 }); const m = x => (i ? C.W - x : x), p = st.p[i], q = st.p[1 - i];
    p.x = m(410); Object.assign(q, { x: m(500 + dx), y: y0, vy, onG: false }); Object.assign(st.b, { x: m(500), y: y0, vx: 0, vy: 0 }); fireSuper(st, p, "eimer"); st.hs = 0; const c = [NIX, NIX]; c[1 - i] = { k, [i ? "r" : "l"]: true };
    for (let f = 0; f < 200 && st.b.fx && st.ph === "play"; f++) { const y = st.b.y, war = st.b.fxP + st.b.fxK; P.step(st, C.STEP, c); if (st.b.fxP + st.b.fxK > war) treffer++; assert.ok(Math.abs(st.b.y - y) < 25, `Tritt ${k}, Höhe ${y0}, Abstand ${dx}: ${y.toFixed(0)} auf ${st.b.y.toFixed(0)}`); }
  }
  assert.ok(treffer > 20, `${treffer} Treffer geprüft`);
}));

test("der Eimer fehlt auf dem Kopf, solange er unterwegs ist, und kommt danach zurück", () => {
  const weg = []; const w = schuss(0, { ox: 800, je: st => weg.push([st.b.fx && st.b.fxT > 0, st.p[1].wk ? 1 : 0, st.ix.k0.weg]), n: 260 });
  assert.ok(weg.filter(([fx, wk]) => fx || wk).every(z => z[2] === 1), "weg"); if (w.st.ph === "play") assert.equal(weg.at(-1)[2], 0, "wieder da");
});

test("Rollback und Weg über JSON: zwei Schneemänner treten sich den Eimer zu", () => {
  const r = rolle({ chars: ["schneemann", "schneemann"], arena: "stadion", rules: {}, mod: "superfast" }, 900, 47); assert.ok(r.rollbacks > 20); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll);
  let kopie = null; const w = schuss(0, { ox: 1000, taste: treten(), je: (st, _, f) => { if (f === 40) kopie = J(st); }, n: 100 }); const t = treten();
  for (let f = 41; f < 100 && kopie.ph === "play"; f++) P.tick(kopie, [NIX, t(kopie, kopie.p[1])]);
  assert.equal(RB.hashState(kopie), RB.hashState(w.st));
});

test("der Computer setzt den Super selbst ein und wehrt ihn ab, auf beiden Seiten", () => {
  const start = (i, bot, seed) => { const st = P.newMatch({ chars: i ? ["kalle", "schneemann"] : ["schneemann", "kalle"], arena: "stadion", dur: 60, pus: false, seed, bots: [0, 1].map(k => (k === bot ? 2 : null)) }); return Object.assign(st, { ph: "play", pt: 0 }); };
  const einsatz = [0, 0], abwehr = [0, 0];
  for (let n = 0; n < 10; n++) {
    const i = n % 2, m = x => (i ? C.W - x : x), a = start(i, i, 20 + n), b = start(i, 1 - i, 50 + n);
    Object.assign(a.p[i], { full: true, meter: 100 });
    for (let f = 0; f < 480; f++) { P.tick(a, [{}, {}]); if (a.b.fx === "eimer") { einsatz[i]++; break; } }
    b.p[i].x = m(520 + n * 40); b.p[1 - i].x = m(C.W - 330); Object.assign(b.b, { x: b.p[i].x + (i ? -85 : 85), y: 500, vx: 0, vy: 0 }); fireSuper(b, b.p[i], "eimer");
    for (let f = 0; f < 300 && b.ph === "play"; f++) { P.tick(b, [{}, {}]); if (b.b.fxK > 0) { abwehr[i]++; break; } }
  }
  assert.ok(Math.min(...einsatz) >= 2, `Einsatz links, rechts: ${einsatz} von je 5`); assert.ok(Math.min(...abwehr) >= 3, `Abwehr gegen links, rechts: ${abwehr} von je 5`);
});
