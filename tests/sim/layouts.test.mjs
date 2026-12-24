// Arenen und Hindernisse: Design-Regeln (auch fürs Handy), neue Arten (Rampe, Geysir, Blasen, Noclip-Tür), Freischalten
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { seedRandom } from "../lib/rng.mjs";
seedRandom(99);
const P = await import("../../js/core/physics.js");
const { jeder } = await import("../../js/content/bestand.js");
const C = await import("../../js/content/config.js");
const LY = await import("../../js/content/layouts.js");
const A = await import("../../tools/balance/arenas.mjs");
const { W, G } = C;
const DT = 1 / 120;

function setup(arena, obs, o = {}) {
  const st = P.newMatch({ chars: ["kalle", "yuki"], arena, dur: 90, pus: false, golden: false, rules: { obs } });
  st.ph = "play"; st.pus = false; st.puT = 999;
  st.p[0].x = o.ax ?? 120; st.p[1].x = o.bx ?? W - 120;
  return st;
}

test("jede Arena hat 3 Layouts, alle halten die Design-Regeln ein (sichtbar auf dem Handy, Torraum, Anstoß, Startplätze)", () => {
  const bad = [];
  for (const a of jeder("arenen")) {   // auch auf Vorrat
    assert.equal(LY.layoutsFor(a.id).length, 3, a.id);
    LY.layoutsFor(a.id).forEach((_, i) => bad.push(...A.violations(a.id, i)));
  }
  assert.deepEqual(bad, []);
});

test("auf jedem Handy liegt der sichere Bereich unter der Anzeige", () => {
  for (const [name, w, h] of A.PHONES) assert.ok(A.hudBottom(w, h).hud < A.RULE_TOP, name);
});

test("Rampen sind nie steiler als 45°, Türen haben ein Gegenstück", () => {
  for (const a of C.ARENAS) LY.layoutsFor(a.id).forEach((l, i) => {
    for (const it of l.items) if (it.t === "ramp") assert.ok(it.inR >= it.h && it.outR >= it.h, `${a.id}.${i}`);
    for (const o of LY.buildObstacles(a.id, i)) if (o.t === "portal") assert.ok(o.to >= 0, `${a.id}.${i}`);
  });
});

test("Rampe: rollender Ball läuft hoch und hebt ab, steckt nie in der Rampe", () => {
  const st = setup("skate", 1);
  const r = st.obs.find(o => o.t === "ramp" && o.x < W / 2);
  // Ball rollt von der Mitte her auf den Kicker zu
  const b = st.b; b.x = r.x + r.top / 2 + r.R + 160; b.y = G - b.r; b.vx = -950; b.vy = 0;
  let air = 0, inside = 0;
  for (let k = 0; k < 240; k++) {
    P.step(st, DT, [{}, {}]); st.ev.length = 0; st.p[0].x = 120; st.p[1].x = W - 120;
    const ys = LY.rampY(r, b.x);
    if (ys !== null && b.y + b.r > ys + 6) inside++;
    if (ys === null && b.y + b.r < G - 25) air++;
  }
  assert.ok(air > 5, "hebt hinter der Rampe ab: " + air);
  assert.equal(inside, 0);
});

test("Rampe: Spieler läuft drüber, bleibt dabei am Boden und steht danach wieder unten", () => {
  const st = setup("skate", 0, { ax: 500 });
  const p = st.p[0]; let air = 0, maxUp = 0;
  for (let k = 0; k < 150; k++) {
    P.step(st, DT, [{ r: true }, {}]); st.ev.length = 0; st.b.x = 200; st.b.y = 120; st.b.vx = 0; st.b.vy = 0;
    if (!p.onG) air++;
    maxUp = Math.max(maxUp, G - P.footH(p) - p.y);
  }
  assert.ok(maxUp > 50, "ist oben auf der Funbox gewesen: " + maxUp.toFixed(0));
  assert.ok(air <= 4, "kein Hüpfen auf der Schräge: " + air + " Schritte in der Luft");
  assert.ok(p.onG && Math.abs(p.y - (G - P.footH(p))) < 1, "steht danach am Boden");
});

test("Geysir: kündigt sich an, bricht im Takt aus, schießt Ball und Spieler hoch; beide Seiten gleichzeitig", () => {
  const st = setup("vulkan", 0);
  const gs = st.obs.filter(o => o.t === "geyser");
  assert.equal(gs.length, 2);
  const g = gs[0], per = g.per;
  // Zeit kurz vor dem Ausbruch
  let t0 = 0; while (!LY.geyserState(g, t0).warn) t0 += 0.05;
  assert.ok(!LY.geyserState(g, t0).active, "Ankündigung vor dem Ausbruch");
  assert.deepEqual(LY.geyserState(gs[0], t0 + 1.3), LY.geyserState(gs[1], t0 + 1.3), "beide Seiten im gleichen Takt");
  let erupt = 0; for (let t = 0; t < per * 3; t += DT) if (LY.geyserState(g, t).active && !LY.geyserState(g, t - DT).active) erupt++;
  assert.equal(erupt, 3, "einmal pro Takt");
  // Ball und Spieler über dem Geysir, dann bis zum Ausbruch laufen lassen
  st.el = t0; st.b.x = g.x; st.b.y = G - st.b.r; st.b.vx = 0; st.b.vy = 0; st.p[0].x = gs[1].x + 4;
  let minY = G, pUp = 0, ev = 0;
  for (let k = 0; k < 320; k++) { P.step(st, DT, [{}, {}]); for (const e of st.ev.splice(0)) if (e.t === "geyser") ev++; minY = Math.min(minY, st.b.y); pUp = Math.min(pUp, st.p[0].vy); }
  assert.ok(minY < g.top + 20, "Ball fliegt bis über die Fontäne: " + minY.toFixed(0));
  assert.ok(minY > A.RULE_TOP - 30, "aber nicht aus dem Bild: " + minY.toFixed(0));
  assert.ok(pUp < -700, "Spieler fliegt hoch: " + pUp.toFixed(0));
  assert.ok(ev >= 2, "Ausbruch gemeldet (beide Geysire)");
});

test("Blasensäule: hebt den Ball im Takt, er bleibt nie oben hängen", () => {
  const st = setup("tiefsee", 0);
  const o = st.obs.find(q => q.t === "bubbles" && q.x < W / 2);
  st.b.x = o.x; st.b.y = G - st.b.r; st.b.vx = 0; st.b.vy = 0;
  let minY = G, high = 0;
  for (let k = 0; k < 120 * 12; k++) { P.step(st, DT, [{}, {}]); st.ev.length = 0; st.p[0].x = 120; st.p[1].x = W - 120; st.b.vx = 0; st.b.x = o.x; minY = Math.min(minY, st.b.y); if (st.b.y < 420) high += DT; }
  assert.ok(minY < 520, "Ball steigt: " + minY.toFixed(0));
  assert.ok(high < 6, "nicht die halbe Zeit oben: " + high.toFixed(1) + " s");
});

test("Noclip-Tür: Richtung eigenes Tor kommt der Ball aus der anderen Tür, Richtung Mitte geht er durch", () => {
  const st = setup("backrooms", 0);
  const left = st.obs.find(o => o.t === "portal" && o.x < W / 2), right = st.obs[left.to];
  const b = st.b;
  b.x = left.x + 40; b.y = G - b.r; b.vx = -700; b.vy = 0;
  let noclip = 0;
  for (let k = 0; k < 30; k++) { P.step(st, DT, [{}, {}]); for (const e of st.ev.splice(0)) if (e.t === "noclip") noclip++; st.p[0].x = 120; st.p[1].x = W - 120; }
  assert.equal(noclip, 1);
  assert.ok(b.x > W / 2 && b.x < right.x && b.vx < 0, "kommt rechts raus, fliegt weiter nach links: x " + b.x.toFixed(0));
  const st2 = setup("backrooms", 0), l2 = st2.obs.find(o => o.t === "portal" && o.x < W / 2);
  st2.b.x = l2.x - 40; st2.b.y = G - st2.b.r; st2.b.vx = 700; st2.b.vy = 0;
  let n2 = 0; for (let k = 0; k < 30; k++) { P.step(st2, DT, [{}, {}]); for (const e of st2.ev.splice(0)) if (e.t === "noclip") n2++; st2.p[0].x = 120; st2.p[1].x = W - 120; }
  assert.equal(n2, 0, "Richtung Mitte kein Noclip");
  assert.ok(st2.b.x > l2.x, "einfach durchgerollt");
});

// Spieler am Rand festhalten, k Schritte rechnen
const free = (st, k, each = () => {}) => { const evs = []; for (let n = 0; n < k; n++) { st.p[0].x = 60; st.p[1].x = W - 60; P.step(st, DT, [{}, {}]); evs.push(...st.ev.splice(0)); each(n); } return evs; };

test("Fahrtwind: treibt hohe Bälle ab und dreht, am Boden nicht; Effet und Spezialschuss bleiben unberührt", () => {
  const at = (y, el, f = {}) => { const st = setup("zug", 0); st.obs[0].dir = 1; st.el = el; Object.assign(st.b, { x: W / 2, y, vx: 0, vy: 0, ...f }); free(st, 24); return st.b; };
  assert.ok(at(200, 3).vx > 60, "hoch: nach rechts"); assert.ok(at(200, 15).vx < -60, "nach 12 s nach links");
  assert.equal(at(G - 24, 3).vx, 0, "am Boden still");
  assert.equal(at(200, 3, { spin: 1 }).spin, 1, "Effet bleibt");
  const o = setup("zug", 0).obs[0];
  assert.ok(LY.windWarn(o, 11) && !LY.windWarn(o, 9), "Signal 2 s vorher");
  for (let t = 0; t < 40; t += 0.1) assert.ok(Math.abs(LY.windAt(o, t) + LY.windAt(o, t + o.per)) < 1e-9, "beide Richtungen gleich lang und stark");
});

test("Wackelpudding: Ball kommt schneller zurück, bleibt nie oben; Köpfe springen von dort höher", () => {
  const st = setup("tisch", 0), o = st.obs[0], b = st.b;
  Object.assign(b, { x: o.x, y: G - o.h - b.r - 60, vx: 0, vy: 500 });
  let into = 0, out = 0; free(st, 60, () => { into = Math.max(into, b.vy); out = Math.min(out, b.vy); });
  assert.ok(-out > into, `${into.toFixed(0)} rein, ${(-out).toFixed(0)} raus`);
  Object.assign(b, { x: o.x, y: G - o.h - b.r - 1, vx: 0, vy: 0 }); free(st, 600);
  assert.ok(Math.abs(b.x - o.x) > o.w / 2, "herunter vom Pudding: " + (b.x - o.x).toFixed(0));
  const jump = x => { const s = setup("tisch", 0), p = s.p[0]; p.x = x; Object.assign(s.b, { x: W - 200, y: 100 }); for (let k = 0; k < 30; k++) { P.step(s, DT, [{}, {}]); } const y0 = p.y; let top = y0; for (let k = 0; k < 90; k++) { P.step(s, DT, [{ j: true }, {}]); top = Math.min(top, p.y); if (p.vy > 0) break; } return y0 - top; };
  assert.ok(jump(o.x) > jump(200) * 1.3, `${jump(o.x).toFixed(0)} statt ${jump(200).toFixed(0)}`);
});

test("Pendelstein: hängt bis zum Anpfiff außen, wechselt je Anstoß die Seite, stößt Ball und Kopf weg", () => {
  const st = P.newMatch({ chars: ["kalle", "yuki"], arena: "tempel", dur: 90, pus: false, golden: false, rules: { obs: 0 }, seed: 5 }), o = st.obs[0];
  const outer = Math.abs(o.x - W / 2), s0 = Math.sign(o.x - W / 2);
  assert.ok(outer > 300, "außen: " + outer.toFixed(0));
  while (st.ph === "cd") { P.step(st, DT, [{}, {}]); assert.ok(Math.abs(Math.abs(o.x - W / 2) - outer) < 1); }
  st.ev.length = 0; free(st, 130); assert.ok(Math.abs(o.x - W / 2) < outer * 0.5, "schwingt");
  P.kickoff(st); st.ph = "ko"; st.pt = 1; let last = o.x, jump = 0;
  while (st.ph === "ko") { P.step(st, DT, [{}, {}]); jump = Math.max(jump, Math.abs(o.x - last)); last = o.x; }
  assert.ok(jump < 12, "ohne Sprung zurück: " + jump.toFixed(1)); assert.equal(Math.sign(o.x - W / 2), -s0, "andere Seite"); assert.ok(Math.abs(o.x - W / 2) > outer - 2);
  // trifft den Ball, der still in der Bahn liegt
  Object.assign(st.b, { x: W / 2, y: o.low, vx: 0, vy: 0 }); let hit = 0, v = 0;
  for (let k = 0; k < 300 && !hit; k++) { Object.assign(st.b, { x: W / 2, y: o.low, vx: 0, vy: 0 }); st.p[0].x = 60; st.p[1].x = W - 60; P.step(st, DT, [{}, {}]); if (st.ev.splice(0).some(e => e.k === "stone")) { hit = 1; v = st.b.vx * Math.sign(o.vx); } }
  assert.ok(hit && v > 200, "Ball weggestoßen: " + v.toFixed(0));
  // stehende Köpfe trifft er nie, springende schon
  const q = setup("tempel", 0), p = q.p[0]; let stand = 0; for (let k = 0; k < 1200; k++) { p.x = W / 2; Object.assign(q.b, { x: 200, y: 100, vx: 0, vy: 0 }); P.step(q, DT, [{}, {}]); stand += q.ev.splice(0).filter(e => e.k === "stone").length; } assert.equal(stand, 0);
  let air = 0; for (let k = 0; k < 2400; k++) { p.x = W / 2; Object.assign(q.b, { x: 200, y: 100, vx: 0, vy: 0 }); P.step(q, DT, [{ j: true }, {}]); air += q.ev.splice(0).filter(e => e.k === "stone").length; } assert.ok(air > 0, "springende Köpfe trifft er");
});

test("Lüftungsschacht: kündigt sich an, trägt Ball und Kopf hoch, hält sie oben und lässt sie wieder los", () => {
  const st = setup("dach", 0), o = st.obs[0], p = st.p[0], put = () => { p.x = o.x; st.p[1].x = 60; st.b.x = o.x; };
  while (!LY.geyserState(o, st.el).warn) { put(); Object.assign(st.b, { y: 100, vy: 0 }); P.step(st, DT, [{}, {}]); }
  assert.ok(!LY.geyserState(o, st.el).active); const t0 = st.el;
  while (!LY.geyserState(o, st.el).active) { put(); Object.assign(st.b, { y: 100, vy: 0 }); P.step(st, DT, [{}, {}]); }
  assert.ok(st.el - t0 > 1.1, "Ankündigung lang genug");
  assert.equal(st.ev.filter(e => e.t === "vent").length, 2, "beide Schächte zugleich");
  p.x = 60; Object.assign(st.b, { x: o.x, y: G - 24, vx: 0, vy: 0 }); let top = G;
  const pair = setup("dach", 0); pair.el = st.el; pair.b.x = 60;
  let head = G; for (let k = 0; k < 120; k++) { P.step(st, DT, [{}, {}]); top = Math.min(top, st.b.y); pair.p[0].x = o.x; pair.b.y = 100; P.step(pair, DT, [{}, {}]); head = Math.min(head, pair.p[0].y); }
  assert.ok(top > 230 && top < 330, "Ball schwebt: " + top.toFixed(0)); assert.ok(head > 280 && head < 380, "Kopf schwebt: " + head.toFixed(0));
  for (let k = 0; k < 240; k++) { P.step(st, DT, [{}, {}]); pair.b.y = 100; P.step(pair, DT, [{}, {}]); }
  assert.ok(pair.p[0].onG, "Kopf steht wieder"); assert.ok(st.b.y > 450, "Ball ist wieder unten");
});

test("Trampolin: wirft den Ball hoch, Köpfe federn nach und springen von dort höher", () => {
  const st = setup("jahrmarkt", 0), o = st.obs.find(x => x.t === "tramp"), b = st.b;
  Object.assign(b, { x: o.x + 2, y: G - o.h - b.r - 100, vx: 0, vy: 0 }); let out = 0; free(st, 60, () => { out = Math.min(out, b.vy); }); assert.ok(out < -600, out.toFixed(0));
  for (const d of [-1, 1]) { Object.assign(b, { x: o.x - d * 260, y: G - b.r, vx: d * 700, vy: 0 }); free(st, 90); assert.ok((b.x - o.x) * d > 60, "flacher Schuss hüpft hinüber"); }
  const s = setup("jahrmarkt", 0), p = s.p[0]; p.x = o.x; p.y = 350; Object.assign(s.b, { x: W - 200, y: 100 }); let hops = 0, up = false;
  for (let k = 0; k < 360; k++) { s.b.x = W - 200; s.b.y = 100; P.step(s, DT, [{}, {}]); if (p.vy < -100 && !up) hops++; up = p.vy < -100; } assert.ok(hops >= 1 && hops <= 3 && p.onG, hops + " mal nachgefedert, steht dann");
  // wer kurz nach der Landung drückt, springt noch ab
  Object.assign(p, { x: o.x, y: 350, vy: 0, onG: false }); let t = -1, top = 0; for (let k = 0; k < 200; k++) { s.b.x = W - 200; s.b.y = 100; const was = p.vy; P.step(s, DT, [{ j: t >= 0 && k > t + 14 }, {}]); if (t < 0 && was > 300 && p.vy < 0) t = k; top = Math.min(top, p.vy); } assert.ok(top < -600, "später Druck springt: " + top.toFixed(0));
});

test("Tassenkarussell: nimmt den Ball mit, wirft ihn wieder heraus, ein Treffer holt ihn früher heraus", () => {
  for (const side of [0, 1]) {
    const st = setup("jahrmarkt", 0), o = st.obs.filter(x => x.t === "wheel")[side], b = st.b;
    Object.assign(b, { x: o.x - 200 * o.sign, y: o.y, vx: 700 * o.sign, vy: -200, lt: 0 }); let t0 = -1, t1 = -1, last = [b.x, b.y], jump = 0;
    free(st, 260, () => { if (b.ride) { if (t0 < 0) t0 = st.el; assert.ok(Math.abs(Math.hypot(b.x - o.x, b.y - o.y) - o.r - b.r) < 0.01); } else if (t0 >= 0 && t1 < 0) t1 = st.el; jump = Math.max(jump, Math.hypot(b.x - last[0], b.y - last[1])); last = [b.x, b.y]; });
    assert.ok(Math.abs(t1 - t0 - LY.WHEEL.ride) < 0.05, `${(t1 - t0).toFixed(2)} s Fahrt`); assert.ok(jump < 16, "kein Sprung: " + jump.toFixed(1));
    assert.ok(Math.hypot(b.x - o.x, b.y - o.y) > 90 || b.y > 500, "fliegt davon");
  }
  const st = setup("jahrmarkt", 0), o = st.obs.find(x => x.t === "wheel"), b = st.b; Object.assign(b, { x: o.x - 90, y: o.y, vx: 500, vy: 0 }); free(st, 20); assert.ok(b.ride);
  Object.assign(st.p[0], { x: b.x - 10, y: b.y + 74, vy: -500, onG: false }); P.step(st, DT, [{}, {}]); assert.ok(!b.ride && b.vy < 0, "herausgeköpft"); free(st, 30); assert.ok(!b.ride, "nicht gleich wieder gefangen");
  Object.assign(b, { x: o.x - 90, y: o.y, vx: 500, vy: 0, fx: "fire", fxO: 0 }); st.el += 1; free(st, 10); assert.ok(!b.ride, "Super fliegt durch");
});

test("Bot: seine Ballvorhersage kennt die Mechanik jeder Arena (gleiche Bahn wie im Spiel)", async () => {
  const { ballEnv, ballPath } = await import("../../js/core/bot/world.js");
  for (const [ar, x, y, vx, vy] of [["zug", 700, 300, 200, -900], ["tisch", W / 2 - 330, 420, 260, 0], ["tempel", W / 2 - 60, 200, 60, 0], ["dach", W / 2 - 250, 400, 0, 0], ["jahrmarkt", W / 2 + 60, 420, 700, -500], ["jahrmarkt", W / 2 + 10, 300, 0, 0]]) {
    const st = setup(ar, 0); if (ar === "dach") st.el = 3; st.p[0].x = 60; st.p[1].x = W - 60; free(st, 40);
    Object.assign(st.b, { x, y, vx, vy, spin: 0 });
    const way = ballPath(ballEnv(st), st.b, 1.5, DT).pts; let off = 0;
    free(st, 180, n => { if (way[n]) off = Math.max(off, Math.hypot(way[n].x - st.b.x, way[n].y - st.b.y)); });
    assert.ok(off < 3, `${ar}: ${off.toFixed(2)} px daneben`);
  }
});

test("Fahrtwind in der Zeitblase: schiebt halb so stark, auch in der Vorausrechnung des Bots", async () => {
  const { ballEnv, ballPath } = await import("../../js/core/bot/world.js");
  const go = slow => { const st = setup("zug", 0); st.obs[0].dir = 1; st.el = 3; st.slow2 = [slow, slow]; Object.assign(st.b, { x: W / 2, y: 200, vx: 0, vy: 0, spin: 0 }); const way = ballPath(ballEnv(st), st.b, 0.2, DT).pts; free(st, 24); return { v: st.b.vx, bot: way[23].vx }; };
  const n = go(0), s = go(5);
  assert.ok(Math.abs(s.v / n.v - 0.5) < 0.01, `Zeitblase ${s.v.toFixed(1)}, sonst ${n.v.toFixed(1)}`);
  assert.ok(Math.abs(s.bot - s.v) < 1e-6 && Math.abs(n.bot - n.v) < 1e-6, `Bot ${s.bot.toFixed(1)}, Spiel ${s.v.toFixed(1)}`);
});

test("Fairness: gespiegeltes Spiel läuft in den neuen Arenen genau gespiegelt (keine Seite im Vorteil)", () => {
  let rs = 5; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  for (const ar of ["zug", "tisch", "tempel", "dach", "jahrmarkt"]) for (let li = 0; li < 3; li++) {
    const [a, b] = [0, 1].map(m => {
      const st = P.newMatch({ chars: ["kalle", "kalle"], arena: ar, dur: 90, pus: false, golden: false, rules: { obs: li, supers: false }, seed: 5 });
      for (const o of st.obs) { if (o.t === "wind") o.dir = m ? -1 : 1; if (o.solo) { o.sg = m ? -1 : 1; o.a0 = o.sg * o.amp; } }
      st.b.vx = m ? -30 : 30; st.ph = "play"; st.pt = 0; return st;
    });
    let l = {}, r = {}, off = 0, n = 0;
    for (; n < 1200 && a.ph === "play" && b.ph === "play"; n++) {
      if (n % 20 === 0) [l, r] = [0, 1].map(() => { const q = rnd(); return { l: q < 0.4, r: q > 0.6, j: rnd() < 0.4, k: rnd() < 0.4 }; });
      const flip = c => ({ ...c, l: c.r, r: c.l }), z = a.rng;
      P.step(a, DT, [l, r]); P.step(b, DT, [flip(r), flip(l)]);
      const [ea, eb] = [a, b].map(st => st.ev.splice(0).find(e => e.t === "bump"));
      if (ea && eb && ea.i === eb.i) break;   // beide treten sich im selben Schritt: der erste Spieler ist zuerst dran, in jeder Arena
      if (a.rng !== z) break;   // Zufall im Spiel (Ball lag lange und springt hoch): ab hier nicht mehr gespiegelt
      off = Math.max(off, Math.abs(a.b.x + b.b.x - W), Math.abs(a.b.y - b.b.y), Math.abs(a.p[0].x + b.p[1].x - W), Math.abs(a.p[1].y - b.p[0].y));
      if (off > 0.01) break;
    }
    assert.ok(off <= 0.01, `${ar} ${li}: Schritt ${n}, ${off.toFixed(3)} px`); assert.ok(n > 120, `${ar} ${li}: nur ${n} Schritte`);
  }
});

test("Fairness: Windrichtung und Pendelseite sind ausgelost, etwa gleich oft links und rechts", () => {
  for (const [ar, f] of [["zug", o => o.dir], ["tempel", o => o.sg]]) { let n = 0; for (let k = 0; k < 400; k++) n += f(P.newMatch({ chars: ["kalle", "yuki"], arena: ar, rules: { obs: 0 }, seed: 100 + k }).obs[0]) > 0; assert.ok(n > 160 && n < 240, ar + " " + n); }
});

test("Fuzz mit den neuen Arenen: kein NaN, Ball nie in einer Rampe", () => {
  let bad = 0, inside = 0, rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  for (const ar of ["vulkan", "skate", "tiefsee", "backrooms", "zug", "tisch", "tempel", "dach", "jahrmarkt"]) for (let li = 0; li < 3; li++) {
    const st = P.newMatch({ chars: ["tank", "flummi"], arena: ar, dur: 30, pus: true, rules: { obs: li } }); st.ph = "play";
    let i0 = {}, i1 = {};
    for (let k = 0; k < 120 * 10; k++) {
      if (k % 6 === 0) { i0 = { l: rnd() < 0.3, r: rnd() < 0.3, j: rnd() < 0.25, d: rnd() < 0.1, k: rnd() < 0.2 }; i1 = { l: rnd() < 0.3, r: rnd() < 0.3, j: rnd() < 0.25, d: rnd() < 0.1, k: rnd() < 0.2 }; }
      P.step(st, DT, [i0, i1]); st.ev.length = 0;
      if (st.ph !== "play") { st.ph = "play"; P.kickoff(st); }
      const v = [st.b.x, st.b.y, st.b.vx, st.b.vy, ...st.p.flatMap(p => [p.x, p.y])];
      if (v.some(x => !isFinite(x)) || st.b.y > G + 5) bad++;
      for (const o of st.obs) if (o.t === "ramp") { const ys = LY.rampY(o, st.b.x); if (ys !== null && st.b.y + st.b.r > ys + 8) inside++; }
    }
  }
  assert.equal(bad, 0); assert.equal(inside, 0);
});

test("Freischalten: alte Arenen über das Level, neue je Saison im Pass (Vorlage passt zu den Inhalten)", () => {
  const dir = new URL("../../supabase/migrations/", import.meta.url);
  const sql = readdirSync(dir).sort().map(f => readFileSync(new URL(f, dir), "utf8")).filter(s => s.includes("function game.new_season(")).pop();
  const seasons = C.ARENAS.filter(a => a.season);
  assert.deepEqual(seasons.map(a => a.season), seasons.map((_, i) => i + 1), "Saisons 1, 2, 3 … ohne Lücke");
  for (const a of seasons) assert.match(sql, new RegExp(`when ${a.season} then '\\{"item":"arena:${a.id}"\\}'`), a.id);
  assert.ok(C.arenaFree(C.arenaById("stadion"), 1) && !C.arenaFree(C.arenaById("neon"), 4) && C.arenaFree(C.arenaById("neon"), 5));
  for (const a of seasons) assert.ok(!C.arenaFree(a, 99), a.id + " nie einfach frei");
  for (const a of jeder("arenen").filter(q => q.price)) assert.ok(!C.arenaFree(a, 99), a.id + " kostet Münzen, also nicht einfach frei");
  for (const id of ["zug", "tisch", "tempel", "dach", "jahrmarkt"]) assert.ok(C.arenaFree(C.arenaById(id), 1), id + " hat jeder");
});

test("Arenen mit eigener Mechanik: die Besonderheit spielt auch ohne Hindernisse mit, gespiegelt", () => {
  for (const [ar, t] of [["zug", "wind"], ["tisch", "jelly"], ["tempel", "pend"], ["dach", "vent"], ["jahrmarkt", "wheel"], ["jahrmarkt", "tramp"]]) {
    for (const rules of [{}, { obs: "off" }, { obs: 1 }, { obs: 2 }, { obs: "rnd" }]) assert.ok(P.newMatch({ chars: ["kalle", "yuki"], arena: ar, rules, seed: 5 }).obs.some(o => o.t === t), `${ar} ${JSON.stringify(rules)}`);
    const a = P.newMatch({ chars: ["kalle", "yuki"], arena: ar, seed: 5 }), b = P.newMatch({ chars: ["kalle", "yuki"], arena: ar, seed: 5, rules: { obs: 0 } });
    assert.deepEqual(a.obs, b.obs, ar);
    // wer zuerst Rückenwind hat oder vom Pendel bedrängt wird, ist ausgelost
    if (t === "wind" || t === "pend") { let l = 0; for (let s = 0; s < 1000; s++) { const o = P.newMatch({ chars: ["kalle", "yuki"], arena: ar, seed: s * 7919 }).obs[0]; l += (t === "wind" ? o.dir : o.sg) > 0; } assert.ok(l > 440 && l < 560, `${ar}: ${l}`); }
  }
  assert.equal(P.newMatch({ chars: ["kalle", "yuki"], arena: "vulkan" }).obs.length, 0, "übrige Arenen: freies Feld");
});
