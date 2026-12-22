// Kurze Tipps im Stillstand nach einem Super kommen an (Offline-Weg, core/sim/match.js advance)
import { test } from "node:test";
import assert from "node:assert/strict";
import { advance, newMatch } from "../../js/core/physics.js";

const EVENT = { k: "swing", s: "arm", j: "jump", d: "slide" };
/** Taste key 50 ms lang im Stillstand tippen, danach 0,5 s weiter. Gibt zurück, wie oft die Aktion kam */
function tap(key, hz) {
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: 1 });
  st.ph = "play"; st.hs = 0.12; st.slow = 0.25; st.p[0].full = true;
  let acc = 0, n = 0;
  for (let t = 0; t < 0.6; t += 1 / hz) {
    Object.assign(st.b, { x: 1500, y: 200, vx: 0, vy: 0 });
    acc = advance(st, 1 / hz, [{ [key]: t > 0.02 && t < 0.07 }, {}], acc);
    n += st.ev.splice(0).filter(e => e.i === 0 && e.t === EVENT[key]).length;
  }
  return n;
}

for (const [key, name] of [["k", "Schuss"], ["s", "Super"], ["j", "Sprung"], ["d", "Grätsche"]]) {
  test(`${name} im Stillstand getippt: genau einmal, bei jeder Bildrate`, () => {
    for (const hz of [30, 60, 144, 240]) assert.equal(tap(key, hz), 1, hz + " Hz");
  });
}
