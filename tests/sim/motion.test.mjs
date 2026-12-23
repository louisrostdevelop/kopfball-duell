// Blitze zählen (tools/motion/blitz.mjs) und CSS: nichts läuft schneller als 3-mal je Sekunde hin und her
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { auswerten } from "../../tools/motion/blitz.mjs";

const B = 24, H = 12;
/** 2 s bei 60 Bildern je Sekunde; hell(x, y, t) von 0 bis 255 */
const folge = hell => Array.from({ length: 120 }, (_, k) => Uint8Array.from({ length: B * H * 4 }, (_x, i) => (i % 4 === 3 ? 255 : hell((i >> 2) % B, Math.floor((i >> 2) / B), k / 60))));
const an = (t, hz) => (Math.floor(t * hz * 2) % 2 ? 220 : 20);

test("Blitze: ganzes Bild 2- und 5-mal je Sekunde, kleine Fläche, vorbeiziehendes Muster", () => {
  assert.equal(auswerten(folge((x, y, t) => an(t, 2)), B).blitze, 2);
  assert.equal(auswerten(folge((x, y, t) => an(t, 5)), B).blitze, 5);
  assert.equal(auswerten(folge((x, y, t) => (x < 2 && y < 2 ? an(t, 5) : 20)), B).blitze, 0, "zu klein");
  const zug = auswerten(folge((x, y, t) => ((x + Math.floor(t * 20)) % 4 < 2 ? 220 : 20)), B);
  assert.equal(zug.blitze, 0, "zieht nur vorbei"); assert.ok(zug.flimmern > 0.9, "flimmert aber");
  assert.deepEqual(auswerten(folge(() => 90), B), { blitze: 0, flimmern: 0, sprung: 0, bewegung: 0 });
});

test("Blitze: kleine Schwankungen und sattes Rot", () => {
  assert.equal(auswerten(folge((x, y, t) => (Math.floor(t * 10) % 2 ? 100 : 110)), B).blitze, 0);
  const rot = folge(() => 0); rot.forEach((b, k) => { if (Math.floor(k / 6) % 2) for (let i = 0; i < b.length; i += 4) b[i] = 200; });
  assert.equal(auswerten(rot, B).blitze, 5);
});

test("CSS: Endlos-Animationen von Farbe, Licht und Deckkraft höchstens 3-mal je Sekunde; ruhig läuft keine weiter", () => {
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  const blinkt = new Set([...css.matchAll(/@keyframes ([\w-]+) \{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].filter(m => /opacity|background|color|filter|shadow/.test(m[2])).map(m => m[1]));
  assert.ok(blinkt.size > 5, "gefunden: " + [...blinkt]);
  for (const [, wert] of css.matchAll(/animation:([^;}]+)/g)) for (const a of wert.split(/,(?![^(]*\))/)) {
    const name = a.trim().split(/\s+/).find(w => blinkt.has(w)); if (!name || !/infinite/.test(a)) continue;
    const s = parseFloat(/(\d*\.?\d+)s/.exec(a)[1]) * (/alternate/.test(a) ? 2 : 1); assert.ok(1 / s <= 3, `${name}: ${1 / s} Hz`);
  }
  assert.match(css, /html\.calm \*[^{]*\{[^}]*animation-iteration-count: 1 !important/);
});
