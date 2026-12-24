// Zauberlabor: Kesselflug, Tränke am Ball, Ankündigung, Wände, Vorausrechnung des Bots, Spiegelbild, Rollback und Korrektur
import { test } from "node:test";
import assert from "node:assert/strict";
const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), L = await import("../../../content/layouts.js");
const RB = await import("../../../core/rollback.js"), { gameTick } = await import("../../../core/rbgame.js"), { fixOk } = await import("../../../core/rbfix.js");
const { ballEnv, ballPath } = await import("../../../core/bot/world.js"), { nearObs, portalSpots } = await import("../../../core/sim/powerups.js");
const { footH } = await import("../../../core/sim/shoe.js"), { violations } = await import("../../../../tools/balance/arenas.mjs");
const { W, G, BR } = C, DT = C.STEP, K = "zauberlabor-kessel", J = v => JSON.parse(JSON.stringify(v));
const GROSS = BR * 1.6, KLEIN = BR * 0.62, FLUG = 0.42, DAUER = 5;

function start(obs = 0, o = {}) {
  const st = P.newMatch({ chars: ["kalle", "yuki"], arena: "zauberlabor", dur: 90, pus: false, golden: false, rules: { obs }, seed: 5, ...o });
  Object.assign(st, { ph: "play", pt: 0, puT: 999 }); return st;
}
/** k Schritte mit beiden Köpfen am Rand; liefert die Ereignisse */
function lauf(st, k, je = () => {}) { const evs = []; for (let n = 0; n < k; n++) { st.p[0].x = 60; st.p[1].x = W - 60; P.step(st, DT, [{}, {}]); evs.push(...st.ev.splice(0)); je(n); } return evs; }
const kessel = st => st.obs.filter(o => o.t === K);
const wirf = (st, i = 0, dx = 0) => { const o = st.obs[i]; Object.assign(st.b, { x: o.x + dx, y: o.y - st.b.r - 40, vx: 0, vy: 200, spin: 0 }); return o; };
/** Spielzeit so, dass gerade Trank k läuft */
const zeit = (st, k) => { st.el = st.obs[0].z.erst === k ? 0.5 : 8.5; };
const klang = (evs, k) => evs.filter(e => e.k === "zauberlabor-" + k);

test("drei Layouts halten die Design-Regeln ein, je zwei gespiegelte Kessel mit demselben ausgelosten Trank", () => {
  for (let i = 0; i < 3; i++) {
    assert.deepEqual(violations("zauberlabor", i), []);
    const st = start(i), [a, b] = kessel(st); assert.equal(kessel(st).length, 2); assert.ok(Math.abs(a.x + b.x - W) < 1e-6); assert.equal(a.z.erst, b.z.erst);
    // ein stehender Kessel hat genau einen Block als Wand, der hängende keinen
    for (const o of [a, b]) assert.equal(st.obs.filter(q => q.t === "plat" && q.x === o.x && q.y === o.y && q.w === o.w).length, o.haengt ? 0 : 1);
  }
  let n = 0; for (let s = 0; s < 400; s++) n += start(0, { seed: 100 + s }).obs[0].z.erst > 0;
  assert.ok(n > 160 && n < 240, "großer Trank zuerst: " + n);
  for (const field of [0.82, 1, 1.18]) for (let i = 0; i < 3; i++) {
    const st = P.newMatch({ chars: ["tank", "yuki"], arena: "zauberlabor", rules: { obs: i, field }, seed: 3 });
    for (const p of st.p) for (const o of st.obs) if (o.block) assert.ok(Math.abs(p.x - o.x) > o.w / 2 + 40, `Feld ${field}, Layout ${i}: Startplatz am Kessel`);
  }
  P.newMatch({ chars: ["kalle", "yuki"], arena: "stadion" });   // Feldbreite zurück
});

test("Kesselflug: hinein, 0,42 s unsichtbar, aus dem Partner zum Tor des Gegners; Größe je Trank, nach 5 s normal", () => {
  for (let li = 0; li < 3; li++) for (const [k, r] of [[1, GROSS], [-1, KLEIN]]) for (const i of [0, 1]) for (const lt of [0, 1, -1]) {
    const st = start(li); zeit(st, k); st.b.lt = lt; wirf(st, i); const z = st.obs[1 - i]; let t0 = -1, t1 = -1, t2 = -1;
    for (let n = 0; n < 120 * 7; n++) {
      if (t1 >= 0 && n > t1 + 30) Object.assign(st.b, { x: W / 2, y: 300, vx: 0, vy: 0 });   // danach vom Kessel fernhalten
      const war = st.b.zlF > 0, trank = !!st.b.zlK; lauf(st, 1); const ist = st.b.zlF > 0;
      if (ist) { assert.equal(st.b.alpha, 0); assert.equal(st.b.x, z.x); }
      if (!war && ist && t0 < 0) t0 = n;
      if (war && !ist && t1 < 0) {
        t1 = n; assert.equal(st.b.alpha, 1); assert.ok(Math.abs(st.b.r - r) < 1e-9, `Größe ${st.b.r}`); assert.equal(st.b.x, z.x);
        assert.equal(Math.sign(st.b.vx), lt === 0 ? 1 : lt === 1 ? -1 : Math.sign(W / 2 - z.x)); assert.ok(z.haengt ? st.b.vy > 0 : st.b.vy < 0);
      }
      if (trank && !st.b.zlK && t2 < 0) t2 = n;
    }
    assert.ok(t0 >= 0 && Math.abs((t1 - t0) * DT - FLUG) < 0.02, `Flug ${(t1 - t0) * DT}`);
    assert.ok(Math.abs((t2 - t1) * DT - DAUER) < 0.02, `Wirkung ${(t2 - t1) * DT}`); assert.ok(Math.abs(st.b.r - BR) < 0.1);
  }
});

test("Ankündigung: Trank wechselt alle 8 s, davor drei Hickser in 2 s, an beiden Kesseln; Schlucken und Auswurf stehen am Kessel", () => {
  const st = start(0), seen = []; st.el = 0;
  for (let n = 0; n < Math.round(17 / DT); n++) { Object.assign(st.b, { x: W / 2, y: 250, vx: 0, vy: 0 }); for (const e of lauf(st, 1)) if (/hicks|wechsel/.test(e.k || "") && e.x < W / 2) seen.push(e.k.slice(12) + kessel(st)[0].z.hicks); const [a, b] = kessel(st); assert.deepEqual(a.z, b.z); }
  assert.deepEqual(seen, ["hicks1", "hicks2", "hicks3", "wechsel0", "hicks1", "hicks2", "hicks3", "wechsel0"]);
  const s = start(0); wirf(s, 0); const evs = lauf(s, 90); assert.equal(klang(evs, "kessel").length, 1); assert.equal(klang(evs, "auswurf").length, 1);
  assert.ok(s.obs[1].z.raus > 0 && s.obs[0].z.raus === 0 && s.ix.arena.k !== 0 && s.ix.arena.rest > 4);
});

test("Ball prallt an der Wand ab, bleibt nie oben liegen und nie im Kessel; Supers fallen nicht hinein und nehmen den Trank weg", () => {
  const st = start(0), o = st.obs.find(q => q.t === K && q.x < W / 2);
  Object.assign(st.b, { x: o.x - o.w / 2 - 80, y: G - BR, vx: 700, vy: 0 }); lauf(st, 40); assert.ok(st.b.vx < 0 && !(st.b.zlF > 0));
  for (const li of [0, 1, 2]) for (let dx = -90; dx <= 90; dx += 5) for (const k of [-1, 0, 1]) {
    const s = start(li), q = wirf(s, 0, dx); if (k) Object.assign(s.b, { zlK: k, zlT: 5, r: k > 0 ? GROSS : KLEIN });
    let oben = 0; lauf(s, 240, () => { if (!(s.b.zlF > 0) && Math.abs(s.b.x - q.x) < q.w / 2 && Math.abs(s.b.y + s.b.r - q.y) < 4 && Math.abs(s.b.vy) < 60) oben++; });
    assert.ok(oben < 40, `Layout ${li} dx ${dx} Trank ${k}: ${oben}`);
  }
  const g = start(1); Object.assign(g.b, { zlK: 1, zlT: 4, fx: "fire", fxO: 0, x: W / 2, y: 300, vx: 400 }); lauf(g, 1); assert.deepEqual([g.b.zlK, g.b.zlT], [0, 0]);
});

test("Ball bleibt auf dem Bücherstapel und zwischen den Bauteilen nicht liegen, egal wie groß er ist", () => {
  for (const li of [0, 1, 2]) for (let x = 200; x <= W - 200; x += 40) for (const k of [-1, 0, 1]) {
    const s = start(li); Object.assign(s.b, { x, y: 200, vx: 0, vy: 0, spin: 0 }); if (k) Object.assign(s.b, { zlK: k, zlT: 5, r: k > 0 ? GROSS : KLEIN });
    let ruht = 0, lang = 0; lauf(s, 120 * 8, () => { ruht = s.ph === "play" && s.b.y + s.b.r < G - 6 && Math.hypot(s.b.vx, s.b.vy) < 25 && !(s.b.zlF > 0) ? ruht + DT : 0; lang = Math.max(lang, ruht); });
    assert.ok(lang < 1, `Layout ${li}, x ${x}, Trank ${k}: ${lang.toFixed(1)} s über dem Boden`);
  }
});

test("Hängekessel: von unten und von der Seite fliegt der Ball vorbei, nur von oben fällt er hinein", () => {
  const los = b => { const st = start(1), o = st.obs[0]; Object.assign(st.b, { x: o.x + b.dx, y: o.y + b.dy, vx: b.vx, vy: b.vy }); let drin = false; lauf(st, 30, () => { drin ||= st.b.zlF > 0; }); return { drin, vx: st.b.vx }; };
  assert.ok(!los({ dx: 0, dy: 200, vx: 0, vy: -1500 }).drin, "von unten durch");
  const s = los({ dx: -200, dy: 40, vx: 1200, vy: -150 }); assert.ok(!s.drin && s.vx > 1000, "von der Seite vorbei");
  assert.ok(los({ dx: 0, dy: -60, vx: 0, vy: 300 }).drin, "von oben hinein");
});

test("Im Kessel berührt niemand den Ball; wer auf dem stehenden Kessel steht, wird beim Auswurf hochgeworfen", () => {
  const st = start(0); wirf(st, 0); let n = 0; while (!(st.b.zlF > 0) && n++ < 200) lauf(st, 1);
  const z = st.obs[1], p = st.p[1]; let vy = 0;
  for (let k = 0; k < 70; k++) { if (st.b.zlF > 0) { p.x = z.x; p.y = z.y - footH(p); p.vy = 0; } st.p[0].x = 60; const drin = st.b.zlF > 0; P.step(st, DT, [{}, {}]); st.ev.length = 0; if (drin) assert.equal(st.b.lt, -1); vy = Math.min(vy, p.vy); }
  assert.ok(vy < -500, "hochgeworfen: " + vy);
  const s = start(0), q = s.p[0], o = s.obs[0]; for (let k = 0; k < 200; k++) { q.x = o.x; if (k === 0) q.y = o.y - 200; Object.assign(s.b, { x: W / 2, y: 200, vx: 0, vy: 0 }); P.step(s, DT, [{}, {}]); }
  assert.ok(q.onG && Math.abs(q.y + footH(q) - o.y) < 1, "Köpfe stehen oben");
});

test("Anstoß löscht Trank und Kesselflug; Portal-Power-up liegt nie im stehenden Kessel", () => {
  const st = start(0); wirf(st); lauf(st, 30); assert.ok(st.b.zlF > 0 || st.b.zlK); P.kickoff(st); assert.ok(!st.b.zlF && !st.b.zlK && st.b.r === BR && st.b.alpha === 1); assert.deepEqual(st.ix.arena, { flug: 0, k: 0, rest: 0 });
  const s = start(0); for (const i of [0, 1]) for (const [x, y] of portalSpots(s, i)) assert.ok(!s.obs.some(o => o.block && nearObs(o, x, y, GROSS)));
});

test("Bot: seine Vorausrechnung kennt Kesselflug, Größe und Richtung wie das Spiel", () => {
  for (let li = 0; li < 3; li++) for (const k of [1, -1]) for (const lt of [0, 1]) {
    const st = start(li); zeit(st, k); st.b.lt = lt; wirf(st, 0, 7); st.b.vx = 30;
    const weg = ballPath(ballEnv(st), st.b, 1.4, DT).pts; let ab = 0, drin = 0;
    lauf(st, weg.length, n => { ab = Math.max(ab, Math.hypot(weg[n].x - st.b.x, weg[n].y - st.b.y)); if (st.b.zlF > 0) drin++; });
    assert.ok(drin > 40, "Bahn geht durch den Kessel"); assert.ok(ab < 25, `Layout ${li}, Trank ${k}: ${ab.toFixed(1)} px daneben`);
  }
});

test("Fairness: gespiegeltes Spiel läuft gespiegelt, auch durch die Kessel", () => {
  let rs = 11, fluege = 0; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  for (let li = 0; li < 3; li++) for (let run = 0; run < 8; run++) {
    const [a, b] = [0, 1].map(m => { const st = P.newMatch({ chars: ["kalle", "kalle"], arena: "zauberlabor", dur: 90, pus: false, golden: false, rules: { obs: li, supers: false }, seed: 5 + run }); Object.assign(st, { ph: "play", pt: 0 }); st.b.vx = m ? -30 : 30; return st; });
    const o = a.obs[run % 2], dx = (run - 4) * 9; Object.assign(a.b, { x: o.x + dx, y: 150, lt: run % 2 }); Object.assign(b.b, { x: W - o.x - dx, y: 150, lt: 1 - run % 2 });
    let l = {}, r = {}, ab = 0, drin = false;
    for (let n = 0; n < 1200 && a.ph === "play" && b.ph === "play"; n++) {
      if (n % 20 === 0) [l, r] = [0, 1].map(() => { const q = rnd(); return { l: q < 0.4, r: q > 0.6, j: rnd() < 0.4, k: rnd() < 0.4 }; });
      const dreh = c => ({ ...c, l: c.r, r: c.l }), z = a.rng; P.step(a, DT, [l, r]); P.step(b, DT, [dreh(r), dreh(l)]);
      if (a.rng !== z) break;   // Zufall im Spiel (Ball lag lange): ab hier nicht mehr gespiegelt
      if (!drin && a.b.zlF > 0) fluege++; drin = a.b.zlF > 0;
      ab = Math.max(ab, Math.abs(a.b.x + b.b.x - W), Math.abs(a.b.y - b.b.y), Math.abs(a.b.r - b.b.r), Math.abs(a.p[0].x + b.p[1].x - W), Math.abs(a.p[1].y - b.p[0].y)); if (ab > 0.01) break;
    }
    assert.ok(ab <= 0.01, `Layout ${li}, Lauf ${run}: ${ab.toFixed(3)} px`);
  }
  assert.ok(fluege >= 20, "Kesselflüge: " + fluege);
});

test("Rollback: späte Eingaben, auch mitten im Kesselflug, ergeben denselben Stand; ehrliche Stände gelten als Korrektur", () => {
  let fluege = 0, zurueck = 0, rs = 3; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  for (let li = 0; li < 3; li++) {
    const anfang = P.newMatch({ chars: ["nala", "tank"], arena: "zauberlabor", dur: 60, rules: { obs: li }, seed: 2 + li }), N = 1200;
    const inp = [0, 1].map(() => { const a = []; for (let f = 0; f < N; f++) a.push(f % 8 ? a[f - 1] : Math.floor(rnd() * 64)); return a; });
    // der Ball liegt immer wieder über einem Kessel (Teil der Rechnung, auf beiden Seiten gleich)
    const tick = (st, i, f) => { if (f % 240 === 200 && st.ph === "play" && !st.b.fx && !(st.b.zlF > 0)) { const o = st.obs[(f / 240 | 0) % 2]; Object.assign(st.b, { x: o.x, y: o.y - 90, vx: 0, vy: 300, stick: null }); } return gameTick(st, i); };
    const soll = RB.clone(anfang), hs = []; for (let f = 0; f < N; f++) { hs.push(RB.hashState(soll)); fluege += klang(tick(soll, [inp[0][f], inp[1][f]], f), "kessel").length; if (f % 20 === 0) { const why = []; fixOk(soll, J(soll), [], { why }); assert.deepEqual(why, []); } }
    const S = RB.createSession({ me: 0, state: anfang, tick, delay: 0, maxPred: 12 });
    for (let f = 0; f < N; f++) { if (S.needLocal()) S.setLocal(inp[0][S.frame]); if (f >= 9) S.addRemote(f - 9, [inp[1][f - 9]]); S.advance(); }
    S.addRemote(N - 9, inp[1].slice(N - 9)); S.reconcile(); zurueck += S.metrics.rollbacks;
    for (let f = N - 100; f < N; f++) assert.equal(RB.hashState(S.stateAt(f)), hs[f], `Layout ${li}, Takt ${f}`);
  }
  assert.ok(fluege > 8 && zurueck > 200, `${fluege} Flüge, ${zurueck} Rücksprünge`);
  const st = start(0); wirf(st); while (!(st.b.zlF > 0)) lauf(st, 1); const h = RB.hashState(st);
  for (const k of ["zlF", "zlV", "zlN", "zlK", "zlT", "zlR"]) { const q = RB.clone(st); q.b[k] += 0.01; assert.notEqual(RB.hashState(q), h, k + " fehlt in der Prüfsumme"); }
});

test("Fremde Werte am Ball (Korrektur vom Host) bringen nichts zum Absturz", () => {
  for (const [k, v] of [["zlN", 99], ["zlN", -1], ["zlN", "x"], ["zlF", "x"], ["zlF", 1e5], ["zlT", "x"], ["zlT", 1e5], ["zlK", 7], ["zlR", "x"]]) {
    const st = start(0); wirf(st); while (!(st.b.zlF > 0)) lauf(st, 1); st.b[k] = v; lauf(st, 1500);
    assert.ok([st.b.x, st.b.y, st.b.vx, st.b.vy, st.b.r].every(Number.isFinite), `${k} = ${v}`); assert.ok(st.b.r <= 58 && st.b.alpha === 1, `${k} = ${v}: Ball bleibt sichtbar`);
  }
});

test("Fuzz: nichts wird NaN, Ball bleibt im Feld, nie im Kesselbauch und liegt nie lange", () => {
  let schlecht = 0, innen = 0, lie = 0, rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  const mk = () => ({ l: rnd() < 0.35, r: rnd() < 0.35, j: rnd() < 0.25, d: rnd() < 0.1, k: rnd() < 0.2, s: rnd() < 0.05 });
  for (let li = 0; li < 3; li++) for (const mod of [null, "bigball", "lowgrav"]) for (const field of [0.82, 1.18]) {
    const st = P.newMatch({ chars: ["tank", "flummi"], arena: "zauberlabor", dur: 60, pus: true, mod, rules: { obs: li, field, pu: "many" }, seed: 31 + li }); st.ph = "play";
    let i = [{}, {}], x = 0, y = 0, still = 0;
    for (let n = 0; n < 120 * 12; n++) {
      if (n % 6 === 0) i = [mk(), mk()]; if (n % 500 === 0) st.p.forEach(p => { p.full = true; p.meter = 100; });
      P.step(st, DT, i); st.ev.length = 0; if (st.ph !== "play") { P.kickoff(st); st.ph = "play"; }
      const b = st.b; if ([b.x, b.y, b.vx, b.vy, b.r, ...st.p.flatMap(p => [p.x, p.y])].some(v => !Number.isFinite(v)) || b.y > G + 5 || b.r < 10 || b.r > 130 || (b.alpha === 0 && !(b.zlF > 0) && !b.fx)) schlecht++;
      if (!(b.zlF > 0) && !b.fx && !b.stick) for (const o of st.obs) if (o.block && Math.abs(b.x - o.x) < o.w / 2 - 4 && b.y > o.y + 40 && b.y < o.y + o.h - 4) innen++;
      if (Math.hypot(b.x - x, b.y - y) > 40) { x = b.x; y = b.y; still = 0; } else lie = Math.max(lie, still += DT);
    }
  }
  assert.equal(schlecht, 0); assert.equal(innen, 0); assert.ok(lie < 8.2, `lag ${lie.toFixed(1)} s`); assert.equal(L.layoutsFor("zauberlabor").length, 3);
  P.newMatch({ chars: ["kalle", "yuki"], arena: "stadion" });
});
