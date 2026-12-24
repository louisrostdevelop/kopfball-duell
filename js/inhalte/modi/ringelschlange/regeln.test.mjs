// Ringelschlange: Ringe zählen in jeder Reihenfolge, ein Aufsetzer nimmt keinen weg, beim Wechsel steht die Uhr
import { test } from "node:test";
import assert from "node:assert/strict";
const P = await import("../../../core/physics.js"), { modusSpiel } = await import("../../../core/modi.js");

const neu = () => { const st = P.newMatch({ ...modusSpiel("ringelschlange", { rekord: 0 }), chars: ["kalle", "yuki"], seed: 3 }); Object.assign(st, { ph: "play", pt: 0 }); const z = st.ix.arena; z.fest = 0; z.dran = true; st.b.ghost = 0; return { st, z }; };
const lauf = (st, n) => { const ks = []; for (let i = 0; i < n; i++) { P.tick(st, [{}, {}]); ks.push(...st.ev.splice(0).filter(e => e.t === "modus").map(e => e.k.slice(15))); } return ks; };
const durch = (st, r) => Object.assign(st.b, { x: r.x - 20, y: r.y, vx: 200, vy: -40 });

test("Ringe zählen in jeder Reihenfolge und nur einmal", () => {
  const { st, z } = neu();
  for (const i of [2, 0]) { durch(st, z.ringe[i]); lauf(st, 6); }
  assert.deepEqual(z.ringe.map(r => r.nr), [2, 0, 1]); assert.equal(z.punkte, 2);
  durch(st, z.ringe[2]); lauf(st, 6); assert.equal(z.punkte, 2);
});

test("Aufsetzer kosten Zeit, aber nie einen Ring oder Punkte", () => {
  const { st, z } = neu(); st.p[0].x = 120; z.punkte = 2; z.ringe[0].nr = 1; z.ringe[1].nr = 2;
  Object.assign(st.b, { x: 900, y: 560, vx: 0, vy: 500 });
  const ks = lauf(st, 200);
  assert.equal(ks.filter(k => k === "boden").length, 1, "nur das erste Aufsetzen wird gemeldet"); assert.deepEqual(z.ringe.map(r => r.nr), [1, 2, 0]); assert.equal(z.punkte, 2);
});

test("volle Schlange: Uhr steht, danach eine Windung mehr, höchstens sechs", () => {
  const { st, z } = neu();
  for (let runde = 0; runde < 5; runde++) {
    for (let i = 0; i < z.ringe.length; i++) { durch(st, z.ringe[i]); lauf(st, 3); }
    assert.ok(z.fest > 0); const t = z.t; lauf(st, 100); assert.equal(z.t, t, "Uhr steht");
    lauf(st, 40); assert.equal(z.runde, runde + 1); assert.equal(z.ringe.length, Math.min(6, 4 + runde)); assert.equal(z.fest, 0); z.dran = true;
    for (const r of z.ringe) assert.ok(r.x > 150 && r.x < 1250 && r.y > 240 && r.y < 360, `Ring bei ${r.x}, ${r.y}`);
  }
});

test("Kopfbälle bleiben im Bild", () => {
  for (const [y, vy, hoechst] of [[585, 0, 240], [420, -300, 160]]) {
    const { st } = neu(), p = st.p[0]; Object.assign(p, { x: 700, y, vy, onG: vy === 0 }); Object.assign(st.b, { x: 715, y: y - 90, vx: 0, vy: 600 }); let oben = 720;
    for (let i = 0; i < 90; i++) { P.tick(st, [{}, {}]); oben = Math.min(oben, st.b.y); }
    assert.ok(oben > hoechst && oben < 300, `Gipfel ${oben}`);
  }
});

/** Ganzes Spiel; bot(st, p, z) liefert die Eingabe. erst: Spielzeit bis zum ersten Ring, abseits: so lange lag der Ball höchstens am Stück neben der Schlange */
function spiel(bot, seed) {
  const st = P.newMatch({ ...modusSpiel("ringelschlange", { rekord: 0 }), chars: ["kalle", "yuki"], seed }), z = st.ix.arena; let erst = 45, abseits = 0, weg = 0, geholt = 0;
  st.p[0].x += (seed % 7 - 3) * 45;   // im Spiel mit festem Zufall unterscheidet nur der Startplatz die Läufe
  for (let f = 0; st.ph !== "end" && f < 9000; f++) {
    P.tick(st, [bot(st, st.p[0], z, f), {}]); for (const e of st.ev.splice(0)) if (e.k === "ringelschlange-gold") { erst = Math.min(erst, 45 - z.t); geholt++; }
    const xs = z.ringe.map(r => r.x), aussen = st.ph === "play" && !z.fest && (st.b.x < Math.min(...xs) - 90 || st.b.x > Math.max(...xs) + 90);
    weg = aussen ? weg + 1 / 60 : 0; abseits = Math.max(abseits, weg);
  }
  assert.equal(z.punkte, geholt, "am Ende zählen alle geholten Ringe");
  return { punkte: z.punkte, erst, abseits };
}
const nach = (p, x, tol = 14) => ({ r: p.x < x - tol, l: p.x > x + tol }), saat = [1, 2, 3, 4, 5, 6, 7], laufe = bot => saat.map(s => spiel(bot, s));
const mitte = l => l.toSorted((a, b) => a - b)[l.length >> 1];

test("Mitspielen lohnt sich: erste Ringe nach Sekunden, der Ball liegt nie lange abseits, Dastehen bringt nichts", () => {
  const nichts = laufe(() => ({})), einfach = laufe((st, p) => nach(p, st.b.x)), fleck = laufe((st, p, z) => nach(p, z.steh, 6));
  // träge: schaut nur viermal je Sekunde hin und läuft bis zu 40 daneben
  let x = 700; const traege = laufe((st, p, z, f) => { if (f % 15 === 0) x = st.b.x + (f * 7 % 81) - 40; return nach(p, x, 20); });
  const wo = JSON.stringify({ nichts, einfach, fleck, traege });
  assert.ok(nichts.every(r => r.punkte <= 2), wo);
  for (const l of [einfach, fleck]) { assert.ok(l.every(r => r.erst < 6), wo); assert.ok(mitte(l.map(r => r.punkte)) >= 15, wo); }
  assert.ok(mitte(fleck.map(r => r.punkte)) > mitte(einfach.map(r => r.punkte)), "der gelbe Fleck auf dem Steg führt durch die Ringe, " + wo);
  assert.ok(mitte(traege.map(r => r.punkte)) >= 8 && mitte(traege.map(r => r.erst)) < 5, wo);
  for (const l of [nichts, einfach, fleck, traege]) assert.ok(mitte(l.map(r => r.abseits)) <= 2.2 && l.every(r => r.abseits <= 3), wo);
});

test("ein Ball in der Ecke lässt sich nicht festklemmen", () => {
  for (const [x, q] of [[54, 24], [1346, 1376]]) {
    const { st } = neu(); st.p[0].x = x; Object.assign(st.b, { x: q, y: 610, vx: 0, vy: 0 });
    for (let i = 0; i < 90; i++) P.tick(st, [{ l: x < 700, r: x > 700 }, {}]); assert.ok(Math.abs(st.b.x - q) > 150, `Ball bei ${st.b.x}`);
  }
});
