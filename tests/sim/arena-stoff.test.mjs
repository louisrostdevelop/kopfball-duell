// Tor, Boden und Ballkontakt je Arena: jede Arena hat einen Eintrag, jede Form darin lässt sich zeichnen, der Rahmen steht
// nach dem Wackeln wieder genau gerade
import { test } from "node:test";
import assert from "node:assert/strict";
import { ARENAS, G } from "../../js/content/config.js";
import { STOFF } from "../../js/ui/render/arena-stoff.js";
import { bodenLeer, bodenTick, malAbdruecke, malBrocken, malKronen, schattenBall, schattenSpieler, staub } from "../../js/ui/render/boden.js";
import { abpraller, kontaktLeer, kontaktTick, kopfstoss, malKontakt, schuss, schwingen } from "../../js/ui/render/kontakt.js";
import { WACKELN, torHinten, torVorn } from "../../js/ui/render/tor.js";

/** Zeichenfläche, die alle Aufrufe mitschreibt und nur endliche Zahlen annimmt */
function flaeche() {
  const log = [];
  const c = new Proxy({}, {
    get: (_, k) => (...a) => { for (const v of a) if (typeof v === "number") assert.ok(Number.isFinite(v), `${String(k)}(${a})`); log.push([k, ...a]); return { addColorStop() {} }; },
    set: (_, k, v) => { assert.ok(v !== undefined && !/undefined|NaN/.test(String(v)), `${String(k)} = ${v}`); log.push([k, v]); return true; },
  });
  return { c, log };
}
const lage = { by: 400, d: 1, gl: 112, xb: 8, fGlT: [180, 354], fGlB: [180, 594], fXbT: [80, 354], fXbB: [80, 594] };
const blick = (arena, o = {}) => ({ arena, team: "#ff6b1a", wob: 9, druck: null, calm: false, ...o });
const bahn = Array.from({ length: 12 }, (_, i) => ({ x: 600 - i * 15, y: 440 + i * 3, r: 24, age: i / 60 }));   // Weg des Balls, neueste zuerst
const vorn = o => { const { c, log } = flaeche(); torVorn(c, lage, o); return log; };

test("jede Arena hat ihren Stoff", () => assert.deepEqual(Object.keys(STOFF).sort(), ARENAS.map(a => a.id).sort()));

for (const { id } of ARENAS) test(`${id}: Tor, Boden und Kontakt lassen sich zeichnen`, () => {
  const { c, log } = flaeche(), druck = { x: 60, y: 500, k: 1, d: 1 };
  torHinten(c, lage, blick(id, { druck })); torVorn(c, lage, blick(id, { wob: 0.1, druck }));
  bodenLeer(); kontaktLeer(); bodenTick(0, id, null, false, true); kontaktTick(0, id, false);
  for (const art of ["schritt", "sprung", "landung", "rutsch", "fahne", "ball"]) staub(500, G, { art, kraft: 1, dir: -1 });
  schuss(500, 600, 0.3, 1, true); schwingen(480, 600, 1, 1); kopfstoss(500, 300, -1, 0.1); abpraller(130, 400, true);
  for (let i = 0; i < 40; i++) {
    malAbdruecke(c); schattenSpieler(c, 500, 54, 90, "#ff6b1a"); schattenBall(c, 600, 24, 200, 1);
    malKronen(c); malKontakt(c, bahn); malBrocken(c);
    bodenTick(1 / 30, id, null, false, true); kontaktTick(1 / 30, id, false);
  }
  assert.ok(log.length > 500);
});

test("Rahmen biegt sich beim Treffer und steht danach wieder gerade", () => {
  const ruhig = vorn(blick("eis"));
  assert.notDeepEqual(vorn(blick("eis", { wob: 0.05 })), ruhig);
  assert.deepEqual(vorn(blick("eis", { wob: WACKELN })), ruhig);
  assert.deepEqual(vorn(blick("eis", { wob: 0.05, calm: true })), ruhig, "Weniger Bewegung: kein Wackeln");
});
