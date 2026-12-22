// Emote-Leiste ohne Browser: Fristen, letztes Emote, rechter Stick
import { test } from "node:test";
import assert from "node:assert/strict";
import { CLEAR_MS, coverGate, emoteState, OPEN_MS } from "../../js/app/emote-state.js";
import { flick } from "../../js/adapters/input/flick.js";

const SLOTS = ["a", "b", "c", "d"];

test("Tab öffnet, noch einmal Tab liefert das letzte Emote, ohne letztes passiert nichts", () => {
  const s = emoteState();
  assert.equal(s.tab(10, SLOTS), null); assert.equal(s.open, true);
  assert.equal(s.tab(20, SLOTS), null, "noch keins gesendet"); assert.equal(s.open, true);
  s.sent("b"); s.hide();
  assert.equal(s.tab(30, SLOTS), null, "erstes Tab öffnet nur");
  assert.equal(s.tab(40, SLOTS), "b");
  assert.equal(s.tab(50, ["x", "y", "z", "w"]), null, "letztes Emote nicht mehr ausgerüstet");
});

test("ohne Auswahl läuft die Leiste nach 2,5 s ab", () => {
  const s = emoteState(); s.show(1000);
  assert.equal(OPEN_MS, 2500); assert.equal(s.expired(3499), false); assert.equal(s.expired(3500), true);
  s.hide(); assert.equal(s.expired(9999), false);
});

test("rechter Stick: vier Richtungen, einmal je Ausschlag, Totzone", () => {
  const f = flick();
  assert.equal(f(-1, -1), -1, "liegt schon beim Start an: zählt nicht");
  f(0, 0);
  for (const [x, y, n] of [[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3], [0.7, 0.5, 1]]) {
    assert.equal(f(x, y), n); assert.equal(f(x, y), -1, "gehalten"); assert.equal(f(-y, x), -1, "gedreht, ohne loszulassen");
    assert.equal(f(x * 0.4, y * 0.4), -1); assert.equal(f(x, y), -1, "nicht ganz zurück in der Mitte");
    assert.equal(f(0.1, 0.1), -1);
  }
  assert.equal(f(0.4, 0.3), -1, "Totzone");
});

test("durchsichtig, solange etwas darunter liegt, ohne Flackern am Rand", () => {
  const g = coverGate();
  assert.equal(g(false, true, 0), false, "nur in der Nähe: bleibt voll");
  assert.equal(g(true, true, 1000), true);
  for (let t = 1016; t < 1400; t += 16) assert.equal(g(t % 32 === 0, true, t), true, "am Rand");
  const t0 = 1400; g(true, true, t0);
  assert.equal(g(false, false, t0 + CLEAR_MS - 1), true); assert.equal(g(false, false, t0 + CLEAR_MS), false);
  g(true, true, 5000); assert.equal(g(false, true, 5001, true), false, "neu geöffnet: ohne Nachlauf");
});
