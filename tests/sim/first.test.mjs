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
  const seen = new Set(); let lo = 1e9, hop = false;
  for (let n = 0; n < 12 / DT; n++) { P.step(st, DT, [{}, {}]); F.helpTick(h, st); const q = st.p[1]; seen.add(Math.round(q.x / 4)); lo = Math.min(lo, q.x); hop ||= !q.onG; }   // wie im Spiel (app/first.js)
  assert.equal(st.ph, "play"); assert.ok(st.b.x > st.p[0].x + 150 && st.b.x < C.W / 2);
  assert.ok(Math.abs(st.b.vx) < 5);
  assert.ok(seen.size > 20 && lo > C.W / 2 + 60 && hop, "er tänzelt vor seinem Tor, statt dazustehen");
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

test("Hinweise: laufen, schießen, springen, Super; jeder bleibt, bis es getan ist", () => {
  const { c, log, go, did } = lesson();
  go(1); assert.equal(c.cur, "run"); go(20, { ph: "play" }); assert.equal(c.cur, "run", "bleibt stehen");
  go(0.3, {}, { vx: 400 }); assert.ok(c.done.run && c.ok > 0, "Haken"); go(1.5, {}, { vx: 0 }); assert.equal(c.cur, "kick");
  did("kick", 1); assert.equal(c.done.kick, false, "Schuss des Gegners zählt nicht");
  did("kick"); go(0.9); assert.equal(c.cur, "", "weg");
  go(2, { ph: "goal", s: [1, 0] }); assert.equal(c.cur, "", "im Torjubel nichts");
  go(1, { ph: "ko" }, { full: true }); assert.equal(c.cur, ""); go(0.5, { ph: "play" }); assert.equal(c.cur, "jump", "vor dem Super");
  did("jump"); go(1.5); assert.equal(c.cur, "super");
  did("arm"); go(0.5, {}, { full: false, armed: 3 }); assert.equal(c.cur, "fire", "scharf: jetzt der Ball"); assert.ok(!F.learned(c));
  did("super"); go(0.1, {}, { armed: 0 }); assert.ok(c.ok > 0, "Haken"); go(1); assert.equal(c.cur, ""); assert.ok(F.learned(c));
  assert.deepEqual(log.filter(Boolean), ["run", "kick", "jump", "super", "fire"]);
});

test("Hinweise: wer alles von selbst kann, sieht nur kurz den ersten", () => {
  const { c, log, go, did } = lesson();
  go(0.6); go(0.3, { ph: "play" }, { vx: 400 }); did("kick"); did("jump"); did("jump"); go(3); did("super"); go(3);
  assert.ok(F.learned(c)); assert.deepEqual(log.filter(Boolean), ["run"]);
});

test("Der Sprung-Hinweis erreicht jeden: ein Sprung aus Versehen zählt nicht; Rest aus dem ersten Spiel folgt im nächsten", () => {
  const { c, go, did } = lesson();
  go(0.6); go(0.3, { ph: "play" }, { vx: 400 }); did("jump"); go(1, {}, { vx: 0 }); did("kick"); go(2.7); assert.equal(c.cur, "jump", "ohne Tor nach knapp zwei Sekunden");
  const d = F.newCoach(["super"]); assert.ok(d.done.run && d.done.jump && !d.done.super && !F.taught(d));
  const q = lesson(); q.go(0.6); q.go(0.3, { ph: "play" }, { vx: 400 }); q.go(3, {}, { vx: 0 }); assert.equal(q.c.cur, "kick");
  q.go(5); assert.equal(q.c.cur, "jump", "wer nicht schießt, sieht den Sprung trotzdem"); q.go(7, {}, { full: true }); assert.equal(q.c.cur, "super"); q.did("super"); q.go(1.5, {}, { full: false }); assert.equal(q.c.cur, "kick", "zuletzt wieder der Schuss"); q.go(14); assert.equal(q.c.cur, "", "irgendwann ist Ruhe");
  const z = lesson(); z.go(0.6); z.go(0.3, { ph: "play" }, { vx: 400 }); z.go(2, {}, { vx: 0 }); z.did("swing"); z.did("swing"); assert.ok(!z.c.done.kick); z.did("swing"); assert.ok(z.c.done.kick, "Taste gefunden, auch ohne Ball");
  F.coachEvent(d, { t: "arm", i: 0 }, 0); assert.equal(d.done.super, false, "scharf gestellt, aber nie geschossen");
});

test("Neues in den Spielen danach: erst die Uhr, dann die erste Kugel, je einmal und nie zu lang", () => {
  const st = { ph: "cd", s: [0, 0], pu: [], p: [{ vx: 0, full: false }, { vx: 0 }] }, c = F.newCoach([], ["clock", "orb"]), go = s => { for (let n = 0; n < s / 0.05; n++) F.coachTick(c, st, 0, 0.05); };
  go(1); assert.equal(c.cur, "clock"); st.ph = "play"; st.pu = [{ t: 1 }]; go(1); assert.equal(c.cur, "orb", "die Kugel geht vor"); F.coachEvent(c, { t: "pu", i: 1 }, 0); assert.equal(c.cur, "orb", "der Gegner war es"); F.coachEvent(c, { t: "pu", i: 0 }, 0); go(1); assert.equal(c.cur, "clock"); go(6); assert.ok(F.learned(c) && !c.cur);
  const d = F.newCoach([], ["orb"]); st.pu = []; for (let n = 0; n < 200; n++) F.coachTick(d, st, 0, 0.05); assert.equal(d.cur, "", "ohne Kugel nichts");
  st.pu = [{ t: 0 }]; for (let n = 0; n < 420; n++) F.coachTick(d, st, 0, 0.05); assert.ok(F.learned(d), "läuft ab");
});

test("Schnelles Spiel steigt sanft an: Level 1 bis 3 Tore und mild, Level 2 und 3 mit Uhr, dann Locker; eigene Wahl gilt", () => {
  assert.deepEqual(F.easeIn(1, 0, {}), { rules: { len: "w3" }, bot: FIRST });
  assert.deepEqual(F.easeIn(2, 0, {}), { rules: {}, bot: -2 }); assert.equal(F.easeIn(3, 0, {}).bot, -3); assert.equal(F.easeIn(4, 0, {}).bot, null);
  assert.deepEqual(F.easeIn(1, 2, { len: 60 }), { rules: { len: 60 }, bot: null });
  const f = [FIRST, -2, -3, 0].map(n => levelOf(n)); for (let n = 1; n < 4; n++) assert.ok(f[n].react < f[n - 1].react && f[n].perr < f[n - 1].perr && f[n].best > f[n - 1].best, "Stufe " + n);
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
