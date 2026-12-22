// Bot spielt fair und ohne offensichtliche Fehler: greift einen ruhenden Ball an (Führung durch Stehenbleiben), kennt die
// Flugbahn der Supers mit Flugphasen, reagiert auch bei Nahschüssen erst nach seiner Reaktionszeit, setzt den Super überlegt ein.
import { test } from "node:test";
import assert from "node:assert/strict";
const P = await import("../../js/core/physics.js");
const C = await import("../../js/content/config.js");
const S = await import("../../js/core/sim/supers.js");
const W = await import("../../js/core/bot/world.js");
const { brainInput, SUPER } = await import("../../js/core/bot/brain.js");
const { LEVELS } = await import("../../js/core/bot/levels.js");
const DT = C.STEP, NAMES = ["Locker", "Normal", "Schwer", "Legende"];
const match = (o = {}) => { const st = P.newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: 7, ...o }); st.ph = "play"; return st; };

test("Ruhender Ball: wer führt und still danebensteht, wird angegriffen (alle Stufen)", () => {
  // Spieler links führt 1:0 und rührt sich nicht, der Ball liegt vor ihm (0), hinter ihm (1) oder in der Feldmitte vor ihm (2)
  let held = 0;
  for (const lv of [0, 1, 2, 3]) {
    for (const [n, [bx, px]] of [[450, 340], [300, 405], [C.W / 2 - 40, C.W / 2 - 150]].entries()) for (const seed of [1, 2]) {
      const st = match({ seed, golden: true, bots: [null, lv] });
      st.t = 30; st.s = [1, 0];
      Object.assign(st.b, { x: bx, y: C.G - st.b.r, vx: 0, vy: 0, lt: 0 });
      st.p[0].x = px; st.p[1].x = 1200;
      let at = -1;
      while (st.ph === "play" && !st.gold && st.t > 0) { P.step(st, DT, [{}, {}]); st.ev.length = 0; if (at < 0 && (st.b.lt === 1 || st.s[1] > 0)) at = st.el; }   // (oder er schiebt Gegner samt Ball ins Tor)
      assert.ok(at >= 0 && at < 10, `${NAMES[lv]}, Lage ${n}, Startwert ${seed}: Bot ${at < 0 ? "nie am Ball" : `erst nach ${at.toFixed(1)} s am Ball`}`);
      if (st.s[0] > st.s[1]) held++;
    }
  }
  assert.ok(held <= 8, `Führung in ${held} von 24 Spielen durch Stehenbleiben gehalten`);
});

test("Vorhersage kennt die Flugphasen von Meteor, Steinschlag, Crypto und Tornado", () => {
  for (const k of ["meteor", "stone", "crypto", "tornado"]) {
    const ch = C.CHARS.find(c => c.super === k).id;
    for (const side of [0, 1]) for (const x of [300, 700, 1100]) for (const arena of ["stadion", "mond"]) for (const dt of [1 / 120, 1 / 60]) {
      const st = match({ chars: [ch, ch], arena, seed: 3 }), away = () => st.p.forEach(p => { p.y = -5000; p.vy = 0; });   // Spieler weit weg
      Object.assign(st.b, { x: side ? C.W - x : x, y: 560, vx: 0, vy: 0, lt: side });
      st.p[side].x = side ? C.W - x + 85 : x - 85;
      S.fireSuper(st, st.p[side], k); st.hs = 0;
      const F = W.ballPath(W.ballEnv(st), st.b, 1.6, dt);
      let worst = 0, goal = -1;
      for (const [m, q] of F.pts.entries()) {
        for (let n = Math.round(dt / DT); n > 0 && st.ph === "play"; n--) { away(); P.step(st, DT, [{}, {}]); }
        if (st.ph !== "play") { goal = st.lastGoal.i; break; }
        // Meteor und Steinschlag springen über der Decke an eine andere Stelle: ein Schritt früher oder später ist egal
        worst = Math.max(worst, Math.min(...[F.pts[m - 1], q, F.pts[m + 1]].map(z => (z ? Math.hypot(st.b.x - z.x, st.b.y - z.y) : 9999))));
      }
      const tag = `${k} aus ${x} px, Seite ${side}, ${arena}, Schritt 1/${Math.round(1 / dt)}`;
      assert.ok(worst < 40, `${tag}: ${worst.toFixed(0)} px daneben`);
      assert.equal(F.goal, goal, `${tag}: Tor vorhergesagt`);
    }
  }
});

test("Nahschuss: kein Bot schwingt vor Ablauf seiner Reaktionszeit zurück", () => {
  // Ball ruht 300 px vor dem Bot in der Luft und wird plötzlich auf ihn geschossen (Flugzeit rund 120 ms)
  const first = [];
  for (const lv of [0, 1, 2, 3]) {
    let min = 9, n = 0;
    for (let seed = 0; seed < 60; seed++) {
      const st = match({ seed, bots: [null, lv] }), y = 560 + (seed * 17) % 40;
      const hold = () => { Object.assign(st.b, { x: 900, y, vx: 0, vy: 0, lt: 0 }); Object.assign(st.p[1], { x: 1200, vx: 0, y: 586, onG: true }); st.ev.length = 0; };
      st.p[0].x = 700; hold();
      for (let k = 0; k < 50 + (seed * 7) % 36; k++) { P.step(st, DT, [{}, {}]); hold(); }
      if (st.p[1].lgS) continue;   // schwingt schon
      n++; Object.assign(st.b, { vx: 1700, vy: -100, tch: 0 });
      for (let k = 1; k < 60; k++) { P.step(st, DT, [{}, {}]); if (st.ev.splice(0).some(e => e.t === "swing" && e.i === 1)) { min = Math.min(min, k * DT); break; } }
    }
    assert.ok(n >= 30, `${NAMES[lv]}: ${n} Schüsse`);
    assert.ok(min >= LEVELS[lv].react, `${NAMES[lv]}: schwingt schon ${(min * 1000).toFixed(0)} ms nach dem Schuss, Reaktionszeit ${LEVELS[lv].react * 1000} ms`);
    first.push(min);
  }
  // auch die Legende ist nicht schneller als ein sehr guter Mensch, der den Schuss kommen sieht
  assert.ok(Math.min(...first) >= 0.09, `schnellste Antwort ${(Math.min(...first) * 1000).toFixed(0)} ms`);
});

test("Meteor und Steinschlag: die Legende hält die meisten, weiß aber nicht vorher, wo sie herunterkommen", () => {
  for (const k of ["meteor", "stone"]) {
    const ch = C.CHARS.find(c => c.super === k).id;
    let goals = 0, n = 0;
    for (const x of [400, 880, 1250]) for (let seed = 0; seed < 16; seed++) {
      const st = match({ chars: [ch, "kalle"], seed, bots: [null, 3] });
      st.p[0].x = x; st.p[1].x = C.W - 300 - (seed * 53) % 250;   // etwas vor seinem Tor
      Object.assign(st.b, { x: x + 85, y: 520, vx: 0, vy: 0, lt: 0 });
      S.fireSuper(st, st.p[0], k); st.hs = 0;
      const x0 = st.p[1].x;
      let moved = 0;
      for (let t = 0; t < 5 && st.ph === "play"; t += DT) { P.step(st, DT, [{}, {}]); st.ev.length = 0; if (st.b.fx && st.b.fxP === 0) moved = Math.max(moved, Math.abs(st.p[1].x - x0)); }
      assert.ok(moved < 60, `${k}: läuft schon los (${moved.toFixed(0)} px), bevor der Ball wieder zu sehen ist`);
      n++; if (st.s[0]) goals++;
    }
    assert.ok(goals <= n * 0.45, `${k}: ${goals} Tore aus ${n} Supern gegen die Legende`);
    assert.ok(goals > 0, `${k}: nicht unschlagbar gehalten`);
  }
});

test("Legende zündet den Super, wenn der Weg frei ist, und wartet sonst (höchstens SUPER.wait)", () => {
  // Bot rechts am Ball in der Feldmitte; Gegner steht vor seinem Tor oder hinter dem Bot. Alles steht, nur die Eingabe zählt
  const wait = ox => {
    const st = match({ chars: ["yuki", "kalle"], bots: [null, 3] }), p = st.p[1];
    for (let t = 0; t < SUPER.wait + 2; t += DT) {
      Object.assign(st.b, { x: C.W / 2, y: 540, vx: 0, vy: 0, lt: 1 }); Object.assign(p, { x: C.W / 2 + 95, vx: 0, y: 586, onG: true, full: true, meter: 100 }); st.p[0].x = ox; st.bot[1].still = 0;
      if (brainInput(st, st.bot[1], DT).s) return t;
      st.el += DT;
    }
    return 99;
  };
  const free = wait(C.W - 150), covered = wait(C.GOAL_W + 120);
  assert.ok(free < 0.5, `freie Bahn: nach ${free.toFixed(2)} s`);
  assert.ok(covered > SUPER.wait - 0.5 && covered < SUPER.wait + 1, `Gegner vor dem Tor: nach ${covered.toFixed(2)} s`);
});

test("Tiefsee, zwei Blöcke: der Ball bleibt nie lange liegen, auch wenn der Gegner nur dasteht", () => {
  // 0/404: Gegner stand direkt neben dem Ball, der Bot hüpfte 85 s auf dessen Kopf
  for (const [lv, seed] of [[0, 404], [0, 403], [3, 410], [1, 413], [2, 403]]) {
    const st = P.newMatch({ chars: ["kalle", "yuki"], arena: "tiefsee", dur: 90, pus: true, golden: false, rules: { obs: 2 }, seed, bots: [null, lv] });
    let still = 0, worst = 0, x = 0, y = 0;
    while (st.ph !== "end") {
      P.step(st, DT, [{}, {}]); st.ev.length = 0;
      if (st.ph !== "play" || Math.hypot(st.b.x - x, st.b.y - y) > 40) { x = st.b.x; y = st.b.y; still = 0; } else worst = Math.max(worst, still += DT);
    }
    assert.ok(worst <= 10, `${NAMES[lv]}, Startwert ${seed}: Ball liegt ${worst.toFixed(1)} s`);
  }
});

test("Ball liegt und keiner geht hin: nach 8 s springt er von selbst hoch, im Training nicht", () => {
  for (const train of [false, true]) {
    const st = match({ train }); let at = 0;
    Object.assign(st.b, { x: C.W / 2, y: C.G - st.b.r, vx: 0, vy: 0 });
    for (let t = 0; t < 12 && !at; t += DT) { P.step(st, DT, [{}, {}]); if (st.ev.splice(0).some(e => e.t === "pop")) at = t; }
    if (train) assert.equal(at, 0, "Training: bleibt liegen"); else assert.ok(at > 7.5 && at < 8.5, `nach ${at.toFixed(1)} s`);
  }
});

test("Draufspringen im Tor: wer hinter einem Gegner auf der Torlinie landet, kommt wieder ins Feld", () => {
  for (const side of [0, 1]) {
    const st = match(), X = x => (side ? C.W - x : x), me = st.p[1 - side];
    st.p[side].x = X(142); Object.assign(me, { x: X(97), y: 476, vx: 0, vy: 160, onG: false });
    const out = { [side ? "l" : "r"]: true };
    for (let k = 0; k < 360; k++) { Object.assign(st.b, { x: C.W / 2, y: 200, vx: 0, vy: 0 }); P.step(st, DT, side ? [out, {}] : [{}, out]); st.ev.length = 0; }
    assert.ok((side ? C.W - me.x : me.x) > 200, `Seite ${side}: steckt bei ${me.x.toFixed(0)}`);
  }
});
