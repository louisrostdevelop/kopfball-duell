// Wetter und Tageszeit (ui/render/stimmung.js): Auswahl, Rückfall auf die heutige Stimmung, sanftes Wetterleuchten, und
// jede Variante lässt sich in jeder Lage zeichnen (hohe und niedrige Grafik, „Weniger Bewegung“, Tor links und rechts).
import { test } from "node:test";
import assert from "node:assert/strict";

// Zeichenfläche, die nur mitschreibt: Zahlen müssen endlich, Bogenradien nicht negativ, Farben vollständig sein
let schlecht = [];
const pruefe = (name, a) => {
  if (a.some(x => typeof x === "number" && !Number.isFinite(x))) schlecht.push(`${name}(${a.join(", ")})`);
  if (name === "arc" && a[2] < 0 || name === "ellipse" && (a[2] < 0 || a[3] < 0)) schlecht.push(`${name}: Radius ${a[2]}, ${a[3]}`);
};
function flaeche() {
  const verlauf = { addColorStop(o, f) { if (!(o >= 0 && o <= 1) || /NaN|undefined/.test(f)) schlecht.push(`Farbstufe ${o} ${f}`); } };
  const cv = { width: 0, height: 0 }, wert = {};
  const c = new Proxy(wert, {
    get: (_, k) => (k in wert ? wert[k] : k === "canvas" ? cv : k === "getTransform" ? () => ({ a: 1, d: 1, e: 0, f: 0 }) : k === "measureText" ? () => ({ width: 10 }) : (...a) => { pruefe(k, a); return /^create.*Gradient$/.test(k) ? verlauf : undefined; }),
    set: (_, k, v) => { if (typeof v === "number" && !Number.isFinite(v) || typeof v === "string" && /NaN|undefined/.test(v)) schlecht.push(`${k} = ${v}`); wert[k] = v; return true; },
  });
  cv.getContext = () => c;
  return c;
}
globalThis.document = { createElement: () => flaeche().canvas };

const { ARENAS } = await import("../../js/content/config.js");
const { STIMMUNGEN, stimmungAusSeed, stimmungBoden, stimmungFreigeben, stimmungGrund, stimmungMalen, stimmungVon } = await import("../../js/ui/render/stimmung.js");
const { wetterleuchten } = await import("../../js/ui/render/stimmungen/teile.js");
const { freeLayers } = await import("../../js/ui/render/layers.js");

test("jede Arena hat zwei bis drei Varianten", () => {
  assert.deepEqual(Object.keys(STIMMUNGEN).sort(), ARENAS.map(a => a.id).sort());
  for (const [a, v] of Object.entries(STIMMUNGEN)) assert.ok(Object.keys(v).length >= 2 && Object.keys(v).length <= 3, a);
});
test("ohne oder mit unbekanntem Namen bleibt die heutige Stimmung", () => {
  for (const n of [undefined, null, "", "gibtsnicht", "constructor", "toString"]) assert.equal(stimmungVon("stadion", n), null);
  assert.equal(stimmungVon("gibtsnicht", "regen"), null);
  assert.equal(stimmungVon("stadion", "regen"), STIMMUNGEN.stadion.regen);
});
test("aus dem Seed: beide Seiten gleich, alle Varianten und die heutige kommen etwa gleich oft vor", () => {
  for (const [a, v] of Object.entries(STIMMUNGEN)) {
    const n = {}, arten = Object.keys(v).length + 1;
    for (let s = 1; s <= 2000; s++) { const x = stimmungAusSeed(a, s); assert.equal(x, stimmungAusSeed(a, s)); assert.ok(x === "" || Object.hasOwn(v, x)); n[x] = (n[x] || 0) + 1; }
    assert.equal(Object.keys(n).length, arten); for (const k of Object.values(n)) assert.ok(k > 2000 / arten * 0.8, a + JSON.stringify(n));
  }
  assert.equal(stimmungAusSeed("gibtsnicht", 5), "");
});
test("Wetterleuchten schwillt weich an, höchstens zweimal in 7 s, bei „Weniger Bewegung“ gar nicht", () => {
  let gipfel = 0, vor = 0, steigt = false;
  for (let t = 0; t < 7; t += 1 / 60) { const h = wetterleuchten(t, false); assert.ok(Math.abs(h - vor) < 0.08, "Sprung bei " + t); if (steigt && h < vor) gipfel++; if (h !== vor) steigt = h > vor; vor = h; assert.equal(wetterleuchten(t, true), 0); }
  assert.equal(gipfel, 2);
});
test("jede Variante zeichnet sich in jeder Lage ohne Fehler und ohne Spielzufall", () => {
  const zufall = Math.random; Math.random = () => { throw new Error("Zufall in der Zeichnung"); };
  try {
    for (const [a, varianten] of Object.entries(STIMMUNGEN)) for (const [n, v] of Object.entries(varianten)) for (const y0 of [-290, -120]) {
      schlecht = []; freeLayers();
      const c = flaeche(), R = { x0: -60, x1: 1850, y0, y1: 770, oben: y0 + 60, tafel: y0 + 130 }; let linien = 0;
      v.himmel?.(c, R); stimmungGrund(c, R, v); stimmungBoden(c, R, v, () => linien++); assert.equal(linien, 1);
      for (const goalT of [0.4, 9]) for (const ort of Object.values(v.zwischen || {})) ort(c, { goalT, goalI: 1, calm: false });
      for (const hi of [true, false]) for (const calm of [false, true]) for (const goalI of [0, 1]) for (const [t, goalT] of [[0, 9], [3, 0], [47.3, 0.4], [400, 1.7], [9.1, 3.3]]) stimmungMalen(c, { st: {}, view: {}, ball: { x: 900, y: 300 }, el: t, t, x0: R.x0, x1: R.x1, y0, oben: R.oben, tafel: R.tafel, top: R.tafel, goalT, goalI, calm, hi }, R, v);
      assert.deepEqual(schlecht.slice(0, 5), [], `${a}/${n}`);
    }
  } finally { Math.random = zufall; stimmungFreigeben(); freeLayers(); }
});
