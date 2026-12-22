// Ein scharf gestellter, noch nicht gezündeter Super geht durch ein Tor oder den Anstoß nicht verloren
import { test } from "node:test";
import assert from "node:assert/strict";
import { skipCelebration, newMatch, step } from "../../js/core/physics.js";
import { STEP, W } from "../../js/content/config.js";

/** Super scharf stellen, after s später fällt ein Tor für side; skip: Jubel überspringen. Liefert das Spiel beim Anstoß */
function run({ after, side, skip }) {
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: 1 });
  st.ph = "play"; Object.assign(st.p[0], { full: true, meter: 100 });
  const far = () => Object.assign(st.b, { x: W / 2, y: 100, vx: 0, vy: 0 });
  far(); step(st, STEP, [{ s: true }, {}]);
  assert.ok(st.p[0].armed > 0, "scharf");
  for (let t = 0; t < after; t += STEP) { far(); step(st, STEP, [{}, {}]); }
  Object.assign(st.b, { x: side ? 30 : W - 30, y: 600, vx: 0, vy: 0, lt: side });
  step(st, STEP, [{}, {}]);
  assert.equal(st.ph, "goal");
  if (skip) skipCelebration(st);
  for (let k = 0; k < 6 / STEP && st.ph === "goal"; k++) step(st, STEP, [{}, {}]);
  assert.equal(st.ph, "ko");
  return st;
}

for (const side of [0, 1]) for (const skip of [false, true]) for (const after of [0.1, 1, 2.5]) {
  test(`${side ? "Gegentor" : "eigenes Tor"} ${after} s nach dem Scharfstellen, Jubel ${skip ? "übersprungen" : "angesehen"}: Leiste voll`, () => {
    const p = run({ after, side, skip }).p[0];
    assert.deepEqual([p.meter, p.full, p.armed], [100, true, 0]);
  });
}

test("Golden Goal beginnt: Leiste voll", () => {
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, rules: {}, seed: 1 });
  st.ph = "play"; st.t = STEP / 2; Object.assign(st.p[1], { armed: 2, meter: 0 });
  step(st, STEP, [{}, {}]);
  assert.ok(st.gold); assert.deepEqual([st.p[1].meter, st.p[1].full, st.p[1].armed], [100, true, 0]);
});

test("nicht gezündet, kein Tor: nach 4 s bleiben wie bisher 60", () => {
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, rules: {}, seed: 1 });
  st.ph = "play"; Object.assign(st.p[0], { armed: STEP / 2, meter: 0 });
  Object.assign(st.b, { x: W / 2, y: 100, vx: 0, vy: 0 });
  step(st, STEP, [{}, {}]);
  assert.equal(Math.floor(st.p[0].meter), 60); assert.equal(st.p[0].full, false);
});
