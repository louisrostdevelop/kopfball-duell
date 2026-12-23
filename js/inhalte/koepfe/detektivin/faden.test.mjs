// Roter Faden: Nadeln nach dem Ort des Gegners, Tor, Abwehr, Preis, beide Seiten, nah am Tor, kleines Feld, Schutzblase,
// Vorausrechnung, Zustand für das Bild, Rollback
import { test } from "node:test";
import assert from "node:assert/strict";
import { rolle } from "../../../../tests/lib/inhalte.mjs";

const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), RB = await import("../../../core/rollback.js");
const { fireSuper, touch } = await import("../../../core/sim/supers.js"), { barY } = await import("../../../core/sim/base.js"), { ballEnv, ballPath } = await import("../../../core/bot/world.js");
const { fixOk } = await import("../../../core/rbfix.js");
const J = o => JSON.parse(JSON.stringify(o)), nah = (a, b, d, wo) => assert.ok(Math.abs(a - b) <= d, `${wo}: ${a.toFixed(1)} statt ${b.toFixed(1)}`);

/** Spiel mit Frida auf Seite i, Ball bei x, Gegner bei g (Maße von links gerechnet, für i = 1 gespiegelt) */
function spiel(i, x, g, { y = 540, rules = {}, arena = "stadion", mod } = {}) {
  const st = P.newMatch({ chars: i ? ["kalle", "detektivin"] : ["detektivin", "kalle"], arena, dur: 90, seed: 5, pus: false, rules, mod }); Object.assign(st, { ph: "play", pt: 0 });
  const m = v => (i ? C.W - v : v); st.p[i].x = m(x - 90); st.p[1 - i].x = m(g); Object.assign(st.b, { x: m(x), y, vx: 0, vy: 0 });
  fireSuper(st, st.p[i], "faden"); return { st, m, q: st.p[1 - i], s: i ? -1 : 1 };
}
/** Takte, bis bed(st) gilt oder n um sind; tasten(st) = Eingabe des Gegners */
function lauf(o, bed, { n = 260, tasten = null, i = 0 } = {}) { let k = 0; for (; k < n && !bed(o.st); k++) { const c = [{}, {}]; if (tasten) c[1 - i] = tasten(o.st); P.tick(o.st, c); } return k; }

for (const i of [0, 1]) {
  const wo = i ? "von rechts" : "von links";
  test(`${wo}: drei Nadeln über, hinter dem Gegner und unter der Latte, dann Tor; jede erst, wenn die letzte sitzt`, () => {
    const o = spiel(i, 500, 900), { st, m, q } = o, b = st.b;
    nah(b.fxTX, m(900), 1, "Nadel 1 über dem Gegner"); assert.ok(b.fxTY >= 150 && b.fxTY < 300); assert.equal(b.fxP, 0);
    const x0 = b.x; lauf(o, () => b.fxT > 0.25); nah(b.x, x0, 0.01, "Ball wartet an der Nadel");
    q.x = m(1000); lauf(o, () => b.fxP === 1); nah(b.fxTX, m(1220), 3, "Nadel 2 hinter dem Ort, an dem er JETZT steht"); nah(b.fxTY, C.G - 29, 1, "Nadel 2 am Boden");
    lauf(o, () => b.fxP === 2); nah(b.fxTX, m(C.W - C.GOAL_W + 12), 1, "Nadel 3 im Tor"); nah(b.fxTY, barY(st, i ? 0 : 1) + 80, 1, "Nadel 3 unter der Latte");
    P.tick(st, [{}, {}]); assert.equal(st.ix["k" + i].nadeln.length, 4, "Bild kennt Start und drei Nadeln");   // der Zustand folgt einen Schritt später
    lauf(o, () => st.ph !== "play"); assert.deepEqual(st.s, i ? [0, 1] : [1, 0]); assert.equal(st.lastGoal.kind, "super");
  });
  test(`${wo}: kein Platz hinter dem Gegner, dann Nadel 2 vor ihm und über seinen Kopf ins Tor`, () => {
    const o = spiel(i, 500, C.W - 260), b = o.st.b; lauf(o, () => b.fxP === 1);
    assert.ok((b.fxTX - o.q.x) * o.s < -60, "vor dem Gegner"); assert.equal(b.fxTY, 400); lauf(o, () => o.st.ph !== "play"); assert.equal(o.st.s[i], 1);
  });
  test(`${wo}: nah am Tor, kleines Feld, kleines und großes Tor, Mond und Eis: immer im Rahmen, nie ein Eigentor`, () => {
    for (const [x, opt] of [[0, {}], [0, { rules: { goal: 0.7 } }], [0, { rules: { goal: 1.3 } }], [500, { rules: { field: 0.8 } }], [500, { arena: "mond" }], [500, { rules: { floor: "ice" } }]]) for (const y of [430, 600]) {
      const o = spiel(i, x || C.W - C.GOAL_W - 230, 60, { y, ...opt });
      if (opt.rules?.field) { assert.ok(C.W < 1500, "kleines Feld"); }
      let xMax = 0; const n = lauf(o, st => { xMax = Math.max(xMax, (st.b.x - C.W / 2) * o.s); return st.ph !== "play" || !st.b.fx; });
      assert.ok(n < 175, "höchstens 2,9 s"); lauf(o, st => st.ph !== "play", { n: 60 }); assert.equal(o.st.s[1 - i], 0, "kein Eigentor"); assert.equal(o.st.s[i], 1, `Tor (${JSON.stringify(opt)}, ${y})`);
    }
    P.newMatch({ chars: ["kalle", "kalle"], arena: "stadion", dur: 60, seed: 1 });   // Feld wieder in Normalgröße
  });
  test(`${wo}: jede Ballgröße kommt über alle drei Nadeln ins Tor, auch bigball, chaos und heavy`, () => {
    const faelle = [0.75, 1.35, 1.8].map(ball => ({ rules: { ball } }));
    faelle.push({ mod: "bigball" }, { rules: C.RULE_PRESETS.find(p => p.id === "chaos").rules }, { rules: C.CHALLENGE_SETS.find(c => c.id === "heavy").rules });
    // im kleinen Tor steht ein Torwart dem dicken Ball zu Recht im Weg: dort nur Gegner im Feld
    faelle.push({ rules: { ball: 1.8, goal: 0.8 }, feld: true });
    for (const { feld, ...opt } of faelle) for (const [x, g] of [[400, 700], [500, 900], [800, 1100], [600, C.W - 200]]) {
      if (feld && g > 1200) continue;
      const o = spiel(i, x, g, opt); lauf(o, st => st.b.fxP === 2); assert.equal(o.st.b.fxP, 2, "Super riss vor Nadel 2"); lauf(o, st => st.ph !== "play" || !st.b.fx);
      const fall = `${JSON.stringify(opt)}, Ball ${x}, Gegner ${g}`; assert.equal(o.st.s[i], 1, "Super riss vor dem Tor: " + fall); assert.equal(o.st.lastGoal.kind, "super", fall);
    }
  });
  test(`${wo}: aus 30 bis 430 px vor dem leeren Tor immer ein Tor, nie eins hinten`, () => {
    for (const opt of [{}, { rules: { field: 0.8 } }, { mod: "bigball" }, { rules: { ball: 1.8 } }]) for (let ab = 30; ab <= 430; ab += 20) for (const y of [500, 560, null]) {
      spiel(i, 500, 60, opt); const o = spiel(i, C.W - C.GOAL_W - ab, 60, { ...opt, y: 500 }); if (y !== 500) { o.st.b.y = y ?? C.G - o.st.b.r; fireSuper(o.st, o.st.p[i], "faden"); }
      lauf(o, st => st.ph !== "play"); assert.deepEqual(o.st.s, i ? [0, 1] : [1, 0], `${ab} px, Höhe ${y ?? "Boden"}, ${JSON.stringify(opt)}`);
    }
    P.newMatch({ chars: ["kalle", "kalle"], arena: "stadion", dur: 60, seed: 1 });
  });
  test(`${wo}: auch ein Riesenkopf wird nach der Abwehr winzig`, () => {
    const o = spiel(i, 500, 900); o.q.bigT = 6; o.q.sc = 1.5; lauf(o, st => st.b.fxP === 1); touch(o.st, o.st.b, o.q, "head"); assert.equal(o.q.bigT, 0); lauf(o, () => false, { n: 45 }); assert.ok(o.q.sc < 0.8, "Größe " + o.q.sc);
  });
  test(`${wo}: wer den Ball an der Nadel berührt, beendet den Super und wird 1,5 s winzig, die Schutzblase bewahrt ihn davor`, () => {
    for (const blase of [false, true]) {
      const o = spiel(i, 500, 900), { st, q } = o, b = st.b; if (blase) q.shieldT = 5;
      lauf(o, () => b.fxP === 1 && b.fxT > b.fxDX - 0.05); const n = st.ix["k" + i].nadeln.length; touch(st, b, q, "head");
      assert.equal(b.fx, "", "Super vorbei"); assert.equal(n, 3); assert.ok(st.ev.some(e => e.t === "save"));
      if (blase) { assert.ok(!(q.miniT > 0), "Blase: nicht winzig"); assert.ok(!q.wk); } else { nah(q.miniT, 1.5, 0.001, "winzig"); assert.equal(q.wk.k, "faden"); }
      P.tick(st, [{}, {}]); const z = st.ix["k" + i]; assert.ok(z.riss > 0.9 && !z.an, "gerissener Faden im Bild"); lauf(o, () => z.riss === 0, { n: 90 }); assert.equal(z.riss, 0);
      lauf(o, () => !q.wk, { n: 20 }); assert.ok(!q.wk, "Bild der Lupe ist vorbei");
    }
  });
}
test("Abwehr mit echten Tasten: wer beim Plopp der zweiten Nadel losläuft, erwischt den Ball; wer stehen bleibt, nicht", () => {
  let gehalten = 0, steht = 0, n = 0;
  for (const i of [0, 1]) for (const g of [820, 900, 980]) {
    n++; const o = spiel(i, 480, g), hin = o.s > 0 ? "r" : "l";
    lauf(o, st => !st.b.fx || st.ph !== "play", { i, tasten: st => (st.b.fxP >= 1 && (st.b.fxTX - 30 * o.s - o.q.x) * o.s > 0 ? { [hin]: 1 } : {}) }); if (o.st.ph === "play") gehalten++;
    const w = spiel(i, 480, g); lauf(w, st => st.ph !== "play"); if (w.st.s[i]) steht++;
  }
  assert.ok(gehalten >= n - 1, `gehalten ${gehalten} von ${n}`); assert.equal(steht, n);
});
test("Schuss von rechts ist das Spiegelbild, der Bot rechnet ihn ohne Nebenwirkung voraus", () => {
  const [l, r] = [spiel(0, 520, 950), spiel(1, 520, 950)];
  for (let k = 0; k < 150 && l.st.ph === "play"; k++) { P.tick(l.st, [{}, {}]); P.tick(r.st, [{}, {}]); nah(l.st.b.x, C.W - r.st.b.x, 0.5, "x"); nah(l.st.b.y, r.st.b.y, 0.5, "y"); }
  const o = spiel(0, 520, 950); for (let k = 0; k < 20; k++) P.tick(o.st, [{}, {}]);
  const vor = J({ ...o.st, ev: [] }), weg = ballPath(ballEnv(o.st), { ...o.st.b }, 2); assert.deepEqual(J({ ...o.st, ev: [] }), vor); assert.ok(weg);
});
test("Stand mit fliegendem Faden: Umweg über JSON, Korrektur gültig, Fremdes fällt auf", () => {
  const a = spiel(0, 500, 900).st; let b = J(a);
  for (let k = 0; k < 140; k++) { P.tick(a, [{}, {}]); P.tick(b, [{}, {}]); a.ev.length = 0; b = J({ ...b, ev: [] }); assert.ok(fixOk(a, J(a), [], {}), "Takt " + k); }
  assert.equal(RB.hashState(a), RB.hashState(b));
  const f = J(a); f.ix.k0.nadeln.push({ x: 1, y: 1 }, { x: 1, y: 1 }); assert.ok(!fixOk(a, f));
});
test("Rollback: Frida gegen Frida mit vielen Supers und verspäteten Eingaben", () => {
  for (const seed of [3, 8]) { const r = rolle({ chars: ["detektivin", "detektivin"], arena: "stadion", rules: {}, mod: "superfast" }, 700, seed); assert.ok(r.rollbacks > 10); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); }
});
