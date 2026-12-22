// Geführtes erstes Spiel (core/first.js, Bot-Stufe FIRST): Aufstellung, Hinweise, Hilfen, milder Gegner, Siegquote
import { test } from "node:test";
import assert from "node:assert/strict";
import { SPIELER } from "../../tools/botlab/spieler.mjs";
import { rng } from "../../tools/botlab/lib.mjs";
const P = await import("../../js/core/physics.js");
const C = await import("../../js/content/config.js");
const { FIRST, LEVELS, levelOf } = await import("../../js/core/bot/levels.js");
const F = await import("../../js/core/first.js");
const { matchXP } = await import("../../js/core/economy.js");
const { clone, hashState } = await import("../../js/core/rollback.js");
const DT = 1 / 120;

const game = (seed = 7, opp = "yuki") => { const st = P.newMatch({ chars: ["kalle", opp], arena: "stadion", dur: 120, golden: false, rules: F.FIRST_RULES, seed, bots: [null, FIRST] }); F.openFirst(st); return st; };
const steps = (st, s, inp = {}) => { for (let n = 0; n < s / DT; n++) P.step(st, DT, [inp, {}]); };

test("Anstoß gehört dem Spieler: der Ball ruht vor ihm, der Gegner wartet, bis er berührt ist", () => {
  const st = game(), x1 = st.p[1].x, h = F.newHelp();
  for (let n = 0; n < 12 / DT; n++) { P.step(st, DT, [{}, {}]); F.helpTick(h, st); }   // wie im Spiel (app/first.js)
  assert.equal(st.ph, "play"); assert.ok(st.b.x > st.p[0].x + 150 && st.b.x < C.W / 2);
  assert.equal(st.p[1].x, x1); assert.ok(Math.abs(st.b.vx) < 5);
  steps(st, 0.8, { r: true }); assert.equal(st.b.lt, 0);
  let moved = 0; for (let n = 0; n < 90; n++) { steps(st, 0.1); moved = Math.max(moved, Math.abs(st.p[1].x - x1)); }
  assert.ok(moved > 40, "danach spielt er mit");
});

test("Flacher erster Schuss: der Gegner springt drüber, es ist ein Tor", () => {
  let goals = 0;
  for (let k = 0; k < 20; k++) {
    const st = game(k + 1); let shot = false;
    for (let n = 0; n < 5 / DT && st.ph !== "goal"; n++) {
      const near = st.b.x - st.p[0].x < 118;
      P.step(st, DT, [{ r: !near && !shot, k: near && !shot && st.ph === "play" }, {}]);
      if (st.stats[0].shots) shot = true;
    }
    goals += st.s[0];
  }
  assert.ok(goals >= 14, goals + " von 20");
});

test("Bot-Stufe FIRST: übrige Stufen unverändert erreichbar, Zustand klonbar und deterministisch", () => {
  assert.equal(levelOf(0), LEVELS[0]); assert.equal(levelOf(9), LEVELS[3]); assert.ok(levelOf(FIRST).react > LEVELS[0].react);
  const a = game(3); steps(a, 1.2, { r: true, k: true }); const b = clone(a);
  steps(a, 6, { r: true }); steps(b, 6, { r: true });
  assert.equal(hashState(a), hashState(b));
});

test("Anfänger gewinnt in der Regel, gegen „Locker“ nicht", () => {
  const play = (seed, first) => {
    const R = rng(seed), st = first ? game(seed, ["yuki", "bolt", "tank", "nala"][seed % 4]) : P.newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 120, rules: F.FIRST_RULES, seed, bots: [null, 0] });
    const f = SPIELER.anfaenger(0, R), h = F.newHelp();
    while (st.ph !== "end" && st.el < 400) { P.step(st, DT, [f(st), {}]); if (first) F.helpTick(h, st); st.ev.length = 0; }
    return st.s[0] > st.s[1] ? 1 : 0;
  };
  let won = 0, base = 0; const N = 40;
  for (let k = 1; k <= N; k++) { won += play(k, true); base += play(k, false); }
  assert.ok(won >= 0.75 * N, `${won} von ${N}`); assert.ok(base < 0.5 * N, `Locker: ${base} von ${N}`);
});

/** Hinweise über eine nachgestellte Folge: state ändert st, dt in 0,05 s */
const lesson = () => {
  const st = { ph: "ko", s: [0, 0], p: [{ vx: 0, full: false }, { vx: 0 }] }, c = F.newCoach(), log = [];
  const go = (s, set = {}, me = {}) => { Object.assign(st, set); Object.assign(st.p[0], me); for (let n = 0; n < s / 0.05; n++) { F.coachTick(c, st, 0, 0.05); if (log.at(-1) !== c.cur) log.push(c.cur); } };
  return { st, c, log, go, did: (t, i = 0) => F.coachEvent(c, { t, i }, 0) };
};

test("Hinweise: laufen, schießen, Super, springen; jeder bleibt, bis es getan ist", () => {
  const { c, log, go, did } = lesson();
  go(1); assert.equal(c.cur, "run"); go(20, { ph: "play" }); assert.equal(c.cur, "run", "bleibt stehen");
  go(0.3, {}, { vx: 400 }); assert.ok(c.done.run && c.ok > 0, "Haken"); go(1.5, {}, { vx: 0 }); assert.equal(c.cur, "kick");
  did("kick", 1); assert.equal(c.done.kick, false, "Schuss des Gegners zählt nicht");
  did("kick"); go(0.9); assert.equal(c.cur, "", "weg");
  go(2, { ph: "goal", s: [1, 0] }); assert.equal(c.cur, "", "im Torjubel nichts");
  go(1, { ph: "ko" }, { full: true }); assert.equal(c.cur, ""); go(1, { ph: "play" }); assert.equal(c.cur, "super");
  did("arm"); go(4, {}, { full: false, armed: 1 }); assert.equal(c.cur, "", "wartet, bis der Super geflogen ist");
  did("super"); go(1.4, {}, { armed: 0 }); assert.equal(c.cur, ""); go(1); assert.equal(c.cur, "jump");
  did("jump"); go(1); assert.equal(c.cur, ""); assert.ok(F.learned(c));
  assert.deepEqual(log.filter(Boolean), ["run", "kick", "super", "jump"]);
});

test("Hinweise: wer alles von selbst kann, sieht nur kurz den ersten", () => {
  const { c, log, go, did } = lesson();
  go(0.6); go(0.3, { ph: "play" }, { vx: 400 }); did("kick"); did("jump"); go(3); did("super"); go(3);
  assert.ok(F.learned(c)); assert.deepEqual(log.filter(Boolean), ["run"]);
});

test("Hilfen: Super einmal nach dem ersten Tor, dazu Torwand und Super, solange der Spieler nicht führt", () => {
  const kick = (s, h = F.newHelp()) => { const st = game(); st.s = s; st.ph = "ko"; F.helpTick(h, st); return { st, h }; };
  const lead = kick([1, 0]); assert.equal(lead.st.p[0].full, true); assert.equal(lead.st.wall[0], 0);
  const more = kick([2, 0], lead.h); assert.equal(more.st.p[0].full, false, "in Führung kein zweiter");
  const back = kick([2, 2], more.h); assert.ok(back.st.p[0].full && back.st.wall[0] > 5 && back.st.wallHp[0] > 0);
  assert.equal(back.st.wall[1], 0); assert.equal(back.st.p[1].full, false);
  const w = back.st; w.wall[0] = 0; F.helpTick(back.h, w); assert.equal(w.wall[0], 0, "einmal je Anstoß");
  const start = kick([0, 0]); assert.equal(start.st.p[0].full, false, "am ersten Anstoß nichts");
});

test("Noch so viele Spiele bis Level 2: stimmt mit der Erfahrung je Spiel überein", () => {
  const xp = (won, goals, clean = 0) => { const full = (won ? 24 : 7) + goals * 5 + clean; return matchXP({ full, coins: full }); };
  assert.deepEqual(F.toNextHead(1, xp(true, 3, 12)), { n: 1, any: true });
  assert.deepEqual(F.toNextHead(1, xp(true, 3)), { n: 1, any: true });
  assert.deepEqual(F.toNextHead(1, xp(false, 1)), { n: 2, any: false });
  assert.deepEqual(F.toNextHead(1, xp(false, 2)), { n: 1, any: false });
  assert.equal(F.toNextHead(2, 0), null);
  assert.ok(xp(false, 0) >= 29 && xp(true, 1) >= 73, "Annahmen in first.js");
});
