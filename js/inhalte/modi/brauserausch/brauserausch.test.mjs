// Brause-Rausch: Die Flasche füllt sich nur mit der Zeit, voll zündet nur ein Schuss (oder die Taste am Ball) den Super
import { test } from "node:test";
import assert from "node:assert/strict";

const P = await import("../../../core/physics.js"), M = await import("../../../core/modi.js"), { fireSuper } = await import("../../../core/sim/supers.js"), C = await import("../../../content/config.js");
const { addMeter } = await import("../../../core/sim/base.js");

const neu = (chars = ["kalle", "kalle"]) => { const st = P.newMatch({ ...M.modusSpiel("brauserausch"), chars, seed: 3 }); st.ph = "play"; st.pt = 0; return st; };
const lauf = (st, n, a = {}, b = {}) => { const ev = []; for (let k = 0; k < n; k++) { P.tick(st, [a, b]); ev.push(...st.ev.splice(0)); } return ev; };
const fern = st => Object.assign(st.b, { x: C.W / 2, y: 200, vx: 0, vy: 0 });
const vorFuss = (st, i) => { const p = st.p[i]; Object.assign(st.b, { x: p.x + p.dir * 76, y: C.G - st.b.r, vx: 0, vy: 0, fx: "", lt: -1, ltk: "" }); };
const satt = (st, i) => { st.p[i].meter = 100; st.p[i].full = st.ix.arena.voll[i] = true; };

test("Flasche: halb voll zu Beginn, voll nach 4 s, danach alle 8 s, sonst lädt nichts", () => {
  const st = neu(); assert.deepEqual(st.p.map(p => p.meter), [50, 50]);
  addMeter(st, st.p[0], 40); assert.equal(st.p[0].meter, 50);
  for (let k = 0; k < 232; k++) { fern(st); lauf(st, 1); } assert.ok(!st.p[0].full && st.p[0].meter > 97);
  const ev = []; for (let k = 0; k < 14; k++) { fern(st); ev.push(...lauf(st, 1)); }
  assert.ok(st.p[0].full && st.p[1].full); assert.equal(ev.filter(e => e.t === "full").length, 2);
  // Taste weit weg vom Ball: bleibt voll, stellt nicht scharf
  fern(st); lauf(st, 2, { s: true }); assert.ok(st.p[0].full && st.p[0].armed === 0 && !st.b.fx);
});

test("voll: der Kopfball zündet nichts, der nächste Schuss den Super des Kopfs, von beiden Seiten", () => {
  for (const i of [0, 1]) {
    const st = neu(); satt(st, i); const p = st.p[i];
    Object.assign(st.b, { x: p.x, y: p.y - 120, vx: 0, vy: 300 }); lauf(st, 20); assert.ok(p.full && !st.b.fx);
    vorFuss(st, i); const a = { k: true }, ev = lauf(st, 20, i ? {} : a, i ? a : {});
    assert.ok(ev.some(e => e.t === "super" && e.i === i && e.k === C.charById("kalle").super), "Super, Seite " + i); assert.ok(!p.full && p.meter < 5);
    assert.equal(ev.filter(e => e.k === "brauserausch-knall").length, 1);
  }
});

test("Super-Taste nah am Ball zündet, Konter nach abgewehrtem Super", () => {
  const st = neu(); satt(st, 0); vorFuss(st, 0); const ev = lauf(st, 3, { s: true });
  assert.ok(ev.some(e => e.t === "super" && e.i === 0)); assert.equal(ev.filter(e => e.k === "brauserausch-knall").length, 1); assert.ok(!ev.some(e => e.k === "brauserausch-konter"));
  // Schuss rechts, links wehrt im Schwung ab: Der Preis fällt an, dann fliegt der eigene Super
  let konter = 0;
  for (let w = 0; w < 40 && !konter; w++) {
    const s = neu(["kalle", "yuki"]); satt(s, 0); s.p[1].x = s.p[0].x + 620; Object.assign(s.b, { x: s.p[0].x + 500, y: 560 }); fireSuper(s, s.p[1], C.charById("yuki").super);
    lauf(s, w); if (lauf(s, 12, { k: true }).some(e => e.k === "brauserausch-konter")) { konter++; assert.equal(s.b.fxO, 0); assert.ok(!s.p[0].full); }
  }
  assert.ok(konter, "Konter gelingt mit passendem Moment");
});

test("volle Flasche übersteht Tor und Anstoß, 25 Tore einer Seite beenden das Spiel", () => {
  const st = neu(); satt(st, 0); Object.assign(st.b, { x: C.W - 40, y: 600, vx: 300, vy: 0, lt: 0, ltk: "kick" }); lauf(st, 5); assert.equal(st.ph, "goal");
  lauf(st, 60 * 7); assert.equal(st.ph, "play"); assert.ok(st.p[0].full);
  st.s = [24, 3]; Object.assign(st.b, { x: C.W - 40, y: 600, vx: 300, vy: 0, lt: 0, ltk: "kick" }); lauf(st, 60 * 6); assert.equal(st.ph, "end"); assert.equal(st.s[0], 25);
});
