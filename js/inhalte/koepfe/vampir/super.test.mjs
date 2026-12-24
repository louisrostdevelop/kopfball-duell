// Kringelhalm: feste Uhr, unberührbar im Halm, Abwehr am Schuss und am hängenden Ende, Saftschuhe, Nahschuss, Spiegelbild
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rolle } from "../../../../tests/lib/inhalte.mjs";
const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), RB = await import("../../../core/rollback.js");
const { fireSuper } = await import("../../../core/sim/supers.js"), { fixOk } = await import("../../../core/rbfix.js");
const J = o => JSON.parse(JSON.stringify(o)), LOS = 1.15;

/** Super von Seite i; Orte von links gesehen: ball x y, gegner x; o: { rules, arena, vor(st, q, m) } */
function lauf(i, x, y, gegner, { rules = {}, arena = "stadion", inp = null, vor = null, takte = 420, blase = 0 } = {}) {
  const st = P.newMatch({ chars: i ? ["kalle", "vampir"] : ["vampir", "kalle"], arena, dur: 90, seed: 3, pus: false, rules }), m = v => (i ? C.W - v : v), p = st.p[i], q = st.p[1 - i];
  Object.assign(st, { ph: "play", pt: 0 }); p.x = m(Math.max(60, x - 80)); q.x = m(gegner); q.shieldT = blase; Object.assign(st.b, { x: m(x), y, vx: 0, vy: 0 });
  fireSuper(st, p, "halm"); const log = { bahn: [], ev: [], slick: 0, wk: 0, schub: 0 };
  for (let n = 0; n < takte && st.ph === "play"; n++) {
    vor?.(st, q, m); const c = [{}, {}]; if (inp) c[1 - i] = inp(st, q, m, st.b.fx ? st.b.fxT : 9); P.tick(st, c);
    log.bahn.push([m(st.b.x), st.b.y, st.b.fx, st.b.fxT, st.b.fxP]); log.ev.push(...st.ev.splice(0)); if (q.slick) log.slick++; if (q.wk) { log.wk++; log.schub = Math.max(log.schub, (i ? -1 : 1) * q.vx); }
  }
  return { st, p, q, m, log, tor: st.s[i], eigen: st.s[1 - i] };
}
const breit = 1600;

test("feste Uhr: 0,95 s bis in die Mündung, Schuss nach 1,15 s, Tor von überall und auf beiden Seiten", () => {
  for (const i of [0, 1]) for (const x of [220, 486, 700, 900, 1100]) for (const y of [150, 420, 610]) {
    const r = lauf(i, x, y, 60), los = r.log.bahn.find(b => b[4] === 2);
    assert.equal(r.tor, 1, `Tor von ${x}/${y} Seite ${i}`); assert.equal(r.eigen, 0);
    assert.ok(Math.abs(los[3] - LOS) < 0.03, `Schuss nach ${los[3].toFixed(2)} s`);
    for (const b of r.log.bahn) assert.ok(b[1] > 100 && b[1] < C.G, "bleibt im Bild");
  }
});

test("beide Seiten gespiegelt, auch mit Kringel und nah am Tor", () => {
  for (const x of [400, 800, 1250, 1400]) { const [l, r] = [0, 1].map(i => lauf(i, x, 540, 60).log.bahn); for (let n = 0; n < Math.min(l.length, r.length); n++) assert.ok(Math.abs(l[n][0] - r[n][0]) < 0.5 && Math.abs(l[n][1] - r[n][1]) < 0.5, `Takt ${n} ab ${x}`); }
});

test("im Halm unberührbar: ein Gegner mitten auf der Bahn hält den Ball nicht auf", () => {
  for (const i of [0, 1]) {
    const r = lauf(i, 520, 560, 60, { vor: (st, q) => { if (st.b.fx && st.b.fxT < 0.9) { q.x = st.b.x; q.y = st.b.y; q.vy = 5; } else { q.x = i ? C.W - 60 : 60; } } });
    assert.equal(r.tor, 1); assert.equal(r.log.ev.filter(e => e.t === "save").length, 0);
  }
});

test("nah am Tor ohne Halm: kurzes Ansaugen, dann ins Tor, nie ein Eigentor", () => {
  for (const i of [0, 1]) for (const d of [30, 70, 120, 200, 255]) for (const y of [300, 480, 600]) {
    const r = lauf(i, C.W - C.GOAL_W - d, y, 60), los = r.log.bahn.find(b => b[4] === 2);
    assert.equal(r.tor, 1, `${d} px vor der Linie, y ${y}, Seite ${i}`); assert.equal(r.eigen, 0); assert.ok(Math.abs(los[3] - 0.35) < 0.03);
  }
});

test("nah an der gegnerischen Latte, auch darüber: immer ein Schuss und ein Tor", () => {
  for (const i of [0, 1]) for (const d of [-30, 0, 15, 30, 55, 80, 110]) for (const y of [300, 340, 370, 380]) {
    const r = lauf(i, C.W - C.GOAL_W - d, y, 60); assert.ok(r.log.bahn.some(b => b[4] === 2), `Schuss ab ${d} px vor der Linie, y ${y}, Seite ${i}`); assert.equal(r.tor, 1); assert.equal(r.eigen, 0);
  }
});

test("kleines Tor, Schütze steht selbst in der Schussbahn: er hält den eigenen Nahschuss nicht auf", () => {
  for (const i of [0, 1]) for (const d of [-60, -30, 0, 40]) for (const y of [200, 300, 380]) {
    const r = lauf(i, C.W - C.GOAL_W - d, y, 60, { rules: { goal: 0.7 } }); assert.equal(r.tor, 1, `${d} px vor der Linie, y ${y}, Seite ${i}`); assert.equal(r.eigen, 0);
  }
});

test("Notwehr an der eigenen Linie: der Ball kommt erst ins Feld, nie Latte, nie Eigentor", () => {
  for (const i of [0, 1]) for (const [x0, regel] of [[104, {}], [140, { ball: 1.6 }]]) for (let x = x0; x <= 150; x += 6) for (const y of [430, 470, 520, 570, 598]) {
      if (y < 460 && x < C.GOAL_W + 26 * (regel.ball || 1)) continue;   // dort steckte der Ball in der Latte
    const st0 = lauf(i, x, y, 1200, { rules: regel }), halt = st0.log.bahn.findIndex(b => b[4] === 2), wo = `${x}/${y} Seite ${i} ${JSON.stringify(regel)}`;
    assert.ok(halt > 0, "kommt zum Schuss: " + wo); assert.equal(st0.eigen, 0, wo); assert.equal(st0.tor, 1, wo); assert.ok(!st0.log.ev.some(e => e.t === "post"), "Latte: " + wo);
  }
});

test("kleines Feld, kleines und großes Tor, andere Arenen", () => {
  for (const i of [0, 1]) for (const [rules, arena] of [[{ field: 0.8 }, "stadion"], [{ field: 1.25 }, "stadion"], [{ goal: 0.7 }, "stadion"], [{ goal: 1.3 }, "stadion"], [{ floor: "ice" }, "stadion"], [{}, "mond"], [{}, "tiefsee"], [{ obs: 1 }, "tempel"], [{ obs: 0 }, "vulkan"]]) {
    const r = lauf(i, 420, 540, 60, { rules, arena }); assert.equal(r.tor, 1, JSON.stringify(rules) + arena + i); assert.equal(r.eigen, 0);
  }
  lauf(0, 420, 540, 60);   // Feldbreite für die nächsten Tests zurück
});

test("Abwehr A: im Sprung vor der Mündung hält, stehen allein nicht; danach Saftschuhe am Boden", () => {
  for (const i of [0, 1]) {
    const x = C.W - C.GOAL_W - 230, sprung = lauf(i, 520, 560, x, { inp: (st, q, m, T) => ({ j: T > 0.85 && T < 1.4 }), takte: 200 }), steht = lauf(i, 520, 560, x);
    assert.equal(sprung.tor, 0, "Sprung hält"); assert.ok(sprung.log.ev.some(e => e.t === "save")); assert.ok(sprung.log.wk > 0 && sprung.log.slick > 0, "rutscht"); assert.ok(sprung.log.schub > 200, "der Saftstrahl schiebt ihn Richtung Tor"); assert.equal(sprung.eigen, 0);
    assert.equal(steht.tor, 1, "Stehen reicht nicht");
  }
});

test("Abwehr B: von unten gegen das Endstück knickt den Halm, der Ball fällt weg vom Tor heraus", () => {
  for (const i of [0, 1]) {
    const r = lauf(i, 520, 560, C.W - C.GOAL_W - 330, { inp: (st, q, m, T) => ({ j: T > 0.68 && T < 0.95 }), takte: 110 }), k = r.log.bahn.findIndex(b => !b[2]);
    assert.ok(r.log.bahn[k][3] >= 0.75 && r.log.bahn[k][3] < 0.97, "geknickt, solange der Ball unterwegs ist"); assert.equal(r.tor + r.eigen, 0);
    assert.ok(r.log.bahn[k + 8][0] < r.log.bahn[k][0], "rollt vom Tor des Abwehrenden weg"); assert.equal(r.log.ev.filter(e => e.t === "save").length, 1); assert.ok(r.log.wk > 0);
    const s = lauf(i, 520, 560, C.W - C.GOAL_W - 330, { inp: (st, q, m, T) => ({ j: T > 0.68 && T < 0.95 }), takte: 110, blase: 5 });
    const frueh = lauf(i, 520, 560, C.W - C.GOAL_W - 330, { inp: (st, q, m, T) => ({ j: T > 0.3 && T < 0.5 }), takte: 60 }); assert.equal(frueh.log.ev.filter(e => e.t === "save").length, 0, "zu früh knickt nichts");
    assert.equal(s.log.wk, 0, "Schutzblase: kein Preis"); assert.ok(s.log.ev.some(e => e.t === "shield"));
  }
});

test("Saftschuhe: bremst viel langsamer als sonst, springen geht", () => {
  const weg = wk => { const st = P.newMatch({ chars: ["vampir", "kalle"], arena: "stadion", dur: 90, seed: 3, pus: false }); Object.assign(st, { ph: "play", pt: 0 }); const q = st.p[1]; q.x = breit / 2; q.vx = 400; st.b.x = 60; st.b.y = 200; if (wk) q.wk = { k: "halm", t: 0.8 }; for (let n = 0; n < 24; n++) P.tick(st, [{}, {}]); const x = q.x; P.tick(st, [{}, { j: true }]); P.tick(st, [{}, { j: true }]); return [x - breit / 2, q.vy]; };
  const [normal] = weg(false), [saft, vy] = weg(true); assert.ok(saft > normal * 2.5, `${saft.toFixed(0)} px statt ${normal.toFixed(0)} px`); assert.ok(vy < -500);
});

test("Zustand für die Zeichnung: Halm steht nur beim Super, verschwindet danach und gilt als Korrektur", () => {
  let max = 0; const r = lauf(0, 520, 560, 60, { vor: st => { const z = st.ix.k0; max = Math.max(max, z.an); assert.ok(fixOk(st, J(st), [], {})); } });
  assert.equal(max, 2); for (let n = 0; n < 90; n++) P.tick(r.st, [{}, {}]); assert.equal(r.st.ix.k0.an, 0);
});

test("Rollback: zwei Geräte mit späten Eingaben und Vampir gegen Vampir rechnen dasselbe", () => {
  for (const saat of [5, 23]) { const r = rolle({ chars: ["vampir", "vampir"], arena: "stadion", rules: {}, mod: "superfast" }, 700, saat); assert.ok(r.rollbacks > 10); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); }
  const a = lauf(0, 520, 560, 1300).st, b = lauf(0, 520, 560, 1300).st; assert.equal(RB.hashState(a), RB.hashState(b));
});

test("der Computer setzt den Super selbst ein und wehrt ihn ab, auf beiden Seiten", () => {
  const start = (i, bot, seed) => { const st = P.newMatch({ chars: i ? ["kalle", "vampir"] : ["vampir", "kalle"], arena: "stadion", dur: 60, pus: false, seed, bots: [0, 1].map(k => (k === bot ? 2 : null)) }); return Object.assign(st, { ph: "play", pt: 0 }); };
  const einsatz = [0, 0], abwehr = [0, 0];
  for (let n = 0; n < 10; n++) {
    const i = n % 2, m = x => (i ? C.W - x : x), a = start(i, i, 20 + n), b = start(i, 1 - i, 50 + n);
    Object.assign(a.p[i], { full: true, meter: 100 });
    for (let f = 0; f < 480; f++) { P.tick(a, [{}, {}]); if (a.b.fx === "halm") { einsatz[i]++; break; } }
    b.p[i].x = m(520 + n * 40); b.p[1 - i].x = m(C.W - 330); Object.assign(b.b, { x: b.p[i].x + (i ? -85 : 85), y: 500, vx: 0, vy: 0 }); fireSuper(b, b.p[i], "halm");
    for (let f = 0; f < 300 && b.ph === "play"; f++) { P.tick(b, [{}, {}]); if (b.ev.splice(0).some(e => e.t === "save" && e.i !== i)) { abwehr[i]++; break; } }
  }
  assert.ok(Math.min(...einsatz) >= 2, `Einsatz links, rechts: ${einsatz} von je 5`); assert.ok(Math.min(...abwehr) >= 3, `Abwehr gegen links, rechts: ${abwehr} von je 5`);
});

test("bild.js zeichnet den Halm mit denselben Maßen und Zeiten wie die Mechanik", () => {
  const lies = f => readFileSync(new URL(f, import.meta.url), "utf8"), a = lies("mechanik.js"), b = lies("bild.js"), wert = (s, n) => s.match(new RegExp(`\\b${n}(?: =|:) ([\\d.]+)`))?.[1];
  for (const [n, m = n] of [["KNICK_AB"], ["OBEN"], ["MY"], ["RING", "R"], ["ECKE"], ["KNIE"], ["AUS"], ["FAHRT"], ["SAUGEN"]]) { assert.ok(wert(a, m), m); assert.equal(wert(b, n), wert(a, m), n); }
  assert.ok(Math.abs(wert(b, "LOS") - wert(a, "AUS") - wert(a, "FAHRT") - wert(a, "PAUSE")) < 1e-9, "LOS"); assert.equal(+wert(b, "LOS"), LOS);
});
