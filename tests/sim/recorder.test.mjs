// Aufnahme der Tor-Wiederholung: gleich viel Spielzeit bei jeder Bildrate
import { test } from "node:test";
import assert from "node:assert/strict";
import { advance, newMatch } from "../../js/core/physics.js";
import { recordStep, replayOf } from "../../js/app/recorder.js";

/** 6 s spielen, mit Zeitlupe und Stillstand kurz vor Schluss; Sekunden Spielzeit in der Wiederholung */
function span(hz) {
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: 1 });
  st.ph = "play";
  const rec = [];
  let acc = 0;
  for (let k = 0; k < 6 * hz; k++) {
    if (k === 5 * hz) { st.hs = 0.12; st.slow = 0.25; }
    Object.assign(st.b, { x: 900, y: 200, vx: 0, vy: 0 });
    acc = advance(st, 1 / hz, [{}, {}], acc, s => recordStep(rec, s));
  }
  const r = replayOf(rec);
  return r[0].t - r[r.length - 1].t;
}

test("Wiederholung zeigt bei 30, 60, 144 und 240 Hz dieselben 2,65 s Spiel", () => {
  for (const hz of [30, 60, 144, 240]) assert.ok(Math.abs(span(hz) - 159 / 60) < 0.02, `${hz} Hz: ${span(hz).toFixed(2)} s`);
});

test("Nur laufendes Spiel wird aufgenommen", () => {
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: 1 }), rec = [];
  for (const ph of ["cd", "goal", "ko", "end"]) { st.ph = ph; recordStep(rec, st); recordStep(rec, st); }
  assert.equal(rec.length, 0);
});
