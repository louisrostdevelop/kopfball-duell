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

// Online (Rollback) zählt der Stillstand in Takten: ein Tipp darin liegt im Zustand (st.latch) und kommt danach an
const { gameTick } = await import("../../js/core/rbgame.js");
const { BITS, clone, hashState } = await import("../../js/core/rollback.js");
const online = () => { const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: 1 }); st.ph = "play"; return st; };
/** Taste key einen Takt lang tippen, at Takte nach Beginn eines Stillstands von hs s (dazu slow s Zeitlupe) */
function tapOnline(key, i, at, hs, slow) {
  const st = online(); st.hs = hs; st.slow = slow; st.p[i].full = true;
  let n = 0;
  for (let f = 0; f < 50; f++) {
    Object.assign(st.b, { x: 1500, y: 200, vx: 0, vy: 0 });
    const v = [0, 0]; if (f === at) v[i] = BITS[key];
    n += gameTick(st, v).filter(e => e.i === i && e.t === EVENT[key]).length;
  }
  return n;
}
for (const [key, name] of [["k", "Schuss"], ["s", "Super"], ["j", "Sprung"], ["d", "Grätsche"]]) test(`online: ${name} im Stillstand getippt: genau einmal, in jedem Takt, beide Seiten`, () => {
  for (const i of [0, 1]) {
    for (let at = 0; at < 20; at++) assert.equal(tapOnline(key, i, at, 0.12, 0.25), 1, `Super-Moment, Spieler ${i}, Takt ${at}`);
    for (let at = 0; at < 5; at++) assert.equal(tapOnline(key, i, at, 0.045, 0), 1, `Power-up, Spieler ${i}, Takt ${at}`);
  }
});

test("online: gemerkter Tipp reist im Zustand (Rollback mitten im Stillstand rechnet gleich weiter)", () => {
  const a = online(); a.hs = 0.12;
  gameTick(a, [BITS.k, BITS.j]); gameTick(a, [0, 0]);
  const b = clone(a);
  for (let f = 0; f < 15; f++) { gameTick(a, [0, 0]); gameTick(b, [0, 0]); }
  assert.equal(hashState(a), hashState(b)); assert.equal(a.p[1].onG, false, "Sprung kam an");
});

test("Stillstand und Zeitlupe dauern bei jeder Bildrate gleich lang", () => {
  // alle 0,2 s Spielzeit ein Stillstand (Power-up, Super, Bombe), jedes dritte Mal mit Zeitlupe; nach 6 s Echtzeit gleich weit
  const played = (hz, wobble) => {
    const st = online(); let acc = 0, n = 0;
    for (let t = 0, f = 0; t < 6 - 1e-9; f++) {
      const dt = Math.min(6 - t, (wobble && f % 2 ? 1.6 : 1) / hz); t += dt;
      acc = advance(st, dt, [{}, {}], acc, s => { if (++n % 24 === 0) { s.hs = [0.045, 0.12, 0.02][n / 24 % 3]; if (n % 72 === 0) s.slow = 0.25; } });
      st.ev.length = 0;
    }
    return n;
  };
  const want = played(960);
  for (const hz of [30, 50, 60, 75, 90, 144, 165, 240]) for (const w of [false, true]) assert.ok(Math.abs(played(hz, w) - want) <= 1, `${hz} Hz${w ? " mit Rucklern" : ""}: ${played(hz, w)} statt ${want} Schritte`);
});
