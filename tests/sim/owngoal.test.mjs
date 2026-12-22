// Eigentor nur, wenn der Ball ohne die Berührung des Verteidigers nicht ins Tor gegangen wäre; sonst Tor des Schützen mit
// seiner Wertung. Eigentore des Gegners zählen nicht als eigene Tore (Hattrick, Aufgaben).
import { test } from "node:test";
import assert from "node:assert/strict";
import { fireSuper, newMatch, step } from "../../js/core/physics.js";
import { CHARS, G, GOAL_W, STEP, W } from "../../js/content/config.js";

const HOLD = {};
function scene(side = 0) {
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: 1 });
  st.ph = "play"; st.side = side;
  return st;
}
/** Koordinate für den Schützen side (links gerechnet, rechts gespiegelt) */
const X = (side, x) => (side ? W - x : x), D = side => (side ? -1 : 1);
function play(st, inp = () => [HOLD, HOLD], secs = 3) {
  let touched = false;
  for (let k = 0; k < secs / STEP; k++) {
    step(st, STEP, inp(k));
    if (st.b.lt === 1 - st.side) touched = true;
    const e = st.ev.splice(0).find(x => x.t === "goal"); if (e) return { goal: e, touched };
  }
  return { goal: null, touched };
}
/** Schuss des Schützen aufs Tor (lt, ltk, ltx wie nach dem Treffer), Verteidiger in der Luft bei (dx vor der Linie, y) */
function shot(side, { ltk = "kick", from = 600, x = W - 420, y = 520, vx = 1700, vy = 0 }, def) {
  const st = scene(side), d = st.p[1 - side];
  st.p[side].x = X(side, 300);
  Object.assign(st.b, { x: X(side, x), y, vx: vx * D(side), vy, lt: side, ltk, ltx: X(side, from) });
  Object.assign(d, { x: X(side, W - GOAL_W - def.dx), y: def.y, vx: 0, vy: 0, onG: false });
  return st;
}
/** Verteidigerplätze, an denen der Ball den Kopf streift und trotzdem reingeht */
const grazed = (side, o) => [0, 40, 90].flatMap(dx => Array.from({ length: 14 }, (_, k) => play(shot(side, o, { dx, y: 358 + 4 * k })))).filter(r => r.goal && r.touched && r.goal.i === side);

for (const side of [0, 1]) {
  const who = side ? "rechts" : "links";
  test(`abgefälschter Schuss aufs Tor gehört dem Schützen, mit seiner Wertung (${who})`, () => {
    for (const [ltk, from, kind, long] of [["kick", 600, "kick", true], ["head", W / 2 + 200, "head", false], ["slide", 1300, "slide", false], ["bomb", 1300, "bomb", false], ["super", 700, "super", true]]) {
      const hits = grazed(side, { ltk, from });
      assert.ok(hits.length >= 2, `${ltk}: genug abgefälschte Tore (${hits.length})`);
      for (const { goal } of hits) assert.deepEqual([goal.kind, goal.long], [kind, long], ltk);
    }
  });

  test(`Schuss über das Tor, vom Verteidiger hineingelenkt: Eigentor (${who})`, () => {
    let own = 0;
    for (let y = 240; y < 264; y += 3) {
      const st = shot(side, { y: 385, vx: 1100, vy: -150 }, { dx: 150, y });
      const { goal, touched } = play(st);
      if (goal && touched && goal.i === side) { own++; assert.equal(goal.kind, "own", "y " + y); assert.equal(st.stats[side].goals, 0); assert.equal(st.stats[1 - side].ownGoals, 1); assert.equal(st.s[side], 1, "Spielstand zählt"); }
    }
    assert.ok(own >= 1, "Fall kommt vor");
  });

  test(`ruhigen Ball ins eigene Tor geschoben: Eigentor, kein Tor des Gegners (${who})`, () => {
    const st = scene(side), d = st.p[1 - side];
    st.p[side].x = X(side, 300); d.x = X(side, W - 420);
    Object.assign(st.b, { x: X(side, W - 330), y: G - 24, vx: 0, vy: 0, lt: side, ltk: "kick", ltx: X(side, 500) });
    const go = { [side ? "l" : "r"]: true };
    const { goal } = play(st, () => (side ? [go, HOLD] : [HOLD, go]));
    assert.equal(goal.kind, "own"); assert.equal(goal.long, false);
    assert.deepEqual([st.s[side], st.stats[side].goals, st.stats[1 - side].ownGoals], [1, 0, 1]);
  });

  test(`Schuss gehalten, danach selbst hineingeschoben: Eigentor (${who})`, () => {
    const st = shot(side, { y: 600, vx: 900 }, { dx: 250, y: G - 54 }); st.p[1 - side].onG = true;
    for (let k = 0; k < 200; k++) step(st, STEP, [HOLD, HOLD]);
    assert.equal(st.ph, "play", "gehalten"); assert.equal(st.b.lt, 1 - side);
    const d = st.p[1 - side]; Object.assign(d, { x: X(side, W - 420), y: G - 54, vx: 0 });
    Object.assign(st.b, { x: X(side, W - 330), y: G - 24, vx: 0, vy: 0 });
    const go = { [side ? "l" : "r"]: true };
    assert.equal(play(st, () => (side ? [go, HOLD] : [HOLD, go])).goal.kind, "own");
  });
}

test("jeder Super, den der Verteidiger noch streift, bleibt ein Super-Tor", () => {
  let n = 0;
  for (const kind of new Set(CHARS.map(c => c.super))) for (const side of [0, 1]) for (const x of [150, 230, 300]) for (const up of [68, 72, 74, 76]) {
    const st = scene(side), p = st.p[side], d = st.p[1 - side];
    p.x = X(side, 900); Object.assign(st.b, { x: X(side, 960), y: 540, vx: 0, vy: 0 });
    d.x = X(side, 200); fireSuper(st, p, kind);
    let put = false, touches = 0, free = 1;   // Berührungen (Kontakt über mehrere Schritte zählt einmal)
    for (let k = 0; k < 4 / STEP && st.ph === "play"; k++) {
      // Verteidiger knapp über dem Ball einsetzen, sobald er vor dem Tor ist
      if (!put && Math.abs(st.b.x - X(side, W - GOAL_W)) < x && st.b.y > 460) { put = true; Object.assign(d, { x: st.b.x + D(side) * 40, y: st.b.y - up, vx: 0, vy: 0, onG: false }); }
      step(st, STEP, [HOLD, HOLD]);
      if (st.b.tch > 0) free += STEP; else { if (free > 0 && put) touches++; free = 0; }
    }
    const e = st.ev.find(q => q.t === "goal"), saved = st.ev.some(q => q.t === "save");
    if (!e || e.i !== side || !saved || touches !== 1) continue;   // (abgewehrt und dann selbst hineingeköpft ist ein Eigentor)
    n++; assert.equal(e.kind, "super", `${kind}, Seite ${side}, ${x}, ${up}`);
  }
  assert.ok(n >= 6, `genug Fälle (${n})`);
});

test("Vorhersage für die Wertung kennt Flummi und Riesenball: laufen nach dem Aufprall am Boden weiter ins Tor", async () => {
  const { ballEnv, ballPath } = await import("../../js/core/bot/world.js");
  for (const kind of ["bouncy", "giant"]) for (const side of [0, 1]) for (let x = 300; x < 1500; x += 100) {
    const st = scene(side), p = st.p[side]; p.x = X(side, x - 60); Object.assign(st.b, { x: X(side, x), y: 560, vx: 0, vy: 0 });
    fireSuper(st, p, kind);
    const E = ballEnv(st); E.sup = { run: true, b: null, ev: [], rules: st.rules, arena: st.arena, mod: st.mod, bigGoal: st.bigGoal };
    const want = ballPath(E, st.b, 3, STEP).goal;
    st.p[1 - side].x = X(side, 60);
    const { goal } = play(st, () => { st.p[1 - side].x = X(side, 60); return [HOLD, HOLD]; }, 3);
    assert.equal(want, goal ? goal.i : -1, `${kind}, Seite ${side}, x ${x}`);
  }
});

test("Schüsse aufs Tor gegen einen zappelnden Verteidiger: nach einem einzigen Kontakt nie ein Eigentor", () => {
  let goals = 0; const own = [];
  let a = 7; const R = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  for (let n = 0; n < 500; n++) {
    const side = n % 2, st = scene(side), d = st.p[1 - side];
    st.p[side].x = X(side, 200); d.x = X(side, W - GOAL_W - 40 - R() * 260);
    Object.assign(st.b, { x: X(side, W - 700), y: 420 + R() * 180, vx: (1100 + R() * 900) * D(side), vy: -300 + R() * 350, lt: side, ltk: "kick", ltx: X(side, 600) });
    // ohne Verteidiger drin?
    const free = scene(side); Object.assign(free.b, st.b); free.p[side].x = X(side, 200);
    if (!play(free, () => { Object.assign(free.p[1 - side], { x: X(side, 60), y: G - 54 }); return [HOLD, HOLD]; }).goal) continue;
    let c = {}, contacts = 0, gap = 1, e = null;
    for (let k = 0; k < 3 / STEP && st.ph === "play"; k++) {
      if (k % 15 === 0) c = { l: R() < 0.4, r: R() < 0.4, j: R() < 0.4, k: R() < 0.4 };
      step(st, STEP, side ? [c, HOLD] : [HOLD, c]);
      if (st.b.tch === 0) { if (gap > 2) contacts++; gap = 0; } else gap++;
      e = st.ev.splice(0).find(q => q.t === "goal") || e;
    }
    if (!e || e.i !== side || contacts !== 1) continue;
    goals++; if (e.kind === "own") own.push(n);
  }
  assert.ok(goals >= 10, `genug Fälle (${goals})`);
  assert.deepEqual(own, []);
});
