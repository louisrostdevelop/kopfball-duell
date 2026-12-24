// Wolkenreich: Wolken federn weich, Köpfe hüpfen, der Ballon zieht quer durch, nichts klemmt, Bot sieht alles voraus
import { test } from "node:test";
import assert from "node:assert/strict";
import { rolle } from "../../../../tests/lib/inhalte.mjs";
const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), RB = await import("../../../core/rollback.js");
const { gameTick } = await import("../../../core/rbgame.js"), { fixOk } = await import("../../../core/rbfix.js");
const { ballEnv, ballPath } = await import("../../../core/bot/world.js"), A = await import("../../../../tools/balance/arenas.mjs");
const { W, G, STEP } = C, AR = "wolkenreich", WOLKE = "wolkenreich-wolke", BALLON = "wolkenreich-ballon", TOP = 150;

function setup(obs, seed = 5) {
  const st = P.newMatch({ chars: ["kalle", "kalle"], arena: AR, dur: 90, pus: false, golden: false, rules: { obs, supers: false }, seed });
  st.ph = "play"; st.pt = 0; return st;
}
/** n Schritte, die Spieler stehen am Rand; each bekommt die Ereignisse */
const lauf = (st, n, each = () => {}) => { for (let k = 0; k < n && st.ph === "play"; k++) { st.p[0].x = 60; st.p[1].x = W - 60; P.step(st, STEP, [{}, {}]); each(st.ev.splice(0)); } };
const alle = t => [0, 1, 2].flatMap(li => setup(li).obs.map((o, nr) => ({ li, nr, t: o.t }))).filter(x => x.t === t);
const ueber = (st, o, hoch) => Object.assign(st.b, { x: o.x, y: o.y - st.b.r - hoch, vx: 0, vy: 0 });

test("Layouts halten die Design-Regeln, Ballon bleibt unter der Anzeige und vor den Toren", () => {
  for (let li = 0; li < 3; li++) { assert.deepEqual(A.violations(AR, li), []); assert.deepEqual(A.hidden(AR, li), []); assert.ok(setup(li).obs.some(o => o.t === WOLKE)); }
  assert.ok(alle(BALLON).length, "ein Ballon zieht vorbei");
  for (const { li, nr } of alle(BALLON)) { const o = setup(li).obs[nr]; assert.ok(o.cy - o.r - 10 >= 230); assert.ok(o.weit + o.r <= 520); }
});

test("Ball sinkt weich ein und kommt höher zurück, bleibt aber im Bild", () => {
  for (const { li, nr } of alle(WOLKE)) for (const hoch of [30, 120, 200]) {
    const st = setup(li), o = st.obs[nr], b = st.b; ueber(st, o, hoch); const vonY = b.y;
    let tief = 0, drin = 0, rein = 0, raus = 0, gipfel = G;
    lauf(st, 260, evs => {
      if (o.z.tief) { drin += STEP; tief = Math.max(tief, o.z.tief); if (!rein) rein = b.vy; } else if (rein && !raus) raus = -b.vy;
      if (raus) gipfel = Math.min(gipfel, b.y); assert.ok(evs.filter(e => e.k === WOLKE).length <= 1);
    });
    const wo = `${li}/${nr} aus ${hoch}: `;
    assert.ok(tief > 8 && tief < 74, `${wo}sinkt ${tief.toFixed(0)} px ein`); assert.ok(drin > 0.05 && drin < 0.35, `${wo}weich: ${drin.toFixed(2)} s`);
    assert.ok(gipfel > TOP, `${wo}Gipfel ${gipfel.toFixed(0)}`); if (hoch < 200) assert.ok(gipfel < vonY, `${wo}höher als vorher`);
  }
});

test("Wolke wacht mindestens 0,3 s vor der Landung auf", () => {
  const st = setup(0), o = st.obs[0]; lauf(st, 60); assert.equal(o.z.auf, 0); ueber(st, o, 230); let wach = -1, da = -1, k = 0;
  lauf(st, 200, () => { if (wach < 0 && o.z.auf > 0.3) wach = k; if (da < 0 && o.z.tief) da = k; k++; });
  assert.ok(wach >= 0 && (da - wach) * STEP > 0.3, `${wach} bis ${da}`);
});

test("Ball klemmt nie: von jeder Stelle und jedem Tempo rollt er bald wieder am Boden", () => {
  for (const { li, nr } of alle(WOLKE)) for (let dx = -150; dx <= 150; dx += 25) for (const vx of [-90, 0, 0.5, 90]) {
    const st = setup(li), o = st.obs[nr]; ueber(st, o, 60); st.b.x += dx; st.b.vx = vx; let n = 0, t = 0;
    while (st.b.y < G - 60 && st.ph === "play" && t++ < 1500) lauf(st, 1, evs => { n += evs.filter(e => e.k === WOLKE).length; });
    assert.ok(t < 1500 && n <= 7, `${li}/${nr} dx ${dx} vx ${vx}: ${n} Absprünge, ${t} Schritte`);
  }
});

test("Köpfe: Sprung halten = hoch hinaus, sonst kleiner Hüpfer; ohne Boden trägt es nur zweimal", () => {
  const geh = j => {
    const st = setup(1), p = st.p[0], o = st.obs[0]; Object.assign(p, { x: o.x, y: o.y - P.footH(p) - 90, vy: 0, onG: false });
    let n = 0, gipfel = G, k = 0;
    for (; k < 1200 && !p.onG; k++) { st.p[1].x = W - 60; Object.assign(st.b, { x: 200, y: 100, vx: 0, vy: 0 }); P.step(st, STEP, [{ j }, {}]); n += st.ev.splice(0).filter(e => e.k === WOLKE).length; if (n) gipfel = Math.min(gipfel, p.y); }
    assert.ok(k < 1200 && n <= 2 && n >= 1, `${n} Hüpfer`); P.step(st, STEP, [{}, {}]); assert.equal(st.ix.arena.hupf[0], 0); return gipfel;
  };
  const hoch = geh(true), klein = geh(false);
  assert.ok(klein - hoch > 80, `hoch ${hoch.toFixed(0)}, klein ${klein.toFixed(0)}`); assert.ok(hoch > 200, "im Bild");
});

test("Ballon: kündigt sich an, zieht hinüber und beim nächsten Mal zurück, der Ball prallt ab", () => {
  const { li, nr } = alle(BALLON)[0], st = setup(li), o = st.obs[nr], fahrten = []; let vor = 0, warn = 0;
  for (let k = 0; k < 120 * 60; k++) {
    Object.assign(st.b, { x: W / 2, y: 600, vx: 0, vy: 0 }); st.ph = "play"; st.t = 50; lauf(st, 1);
    if (o.z.ph === 1) warn += STEP; if (o.z.ph === 2 && vor !== 2) { assert.ok(warn > 1, "Ankündigung"); warn = 0; fahrten.push({ dir: o.z.dir, x0: o.x }); }
    if (o.z.ph === 2) fahrten.at(-1).x1 = o.x; vor = o.z.ph;
  }
  assert.ok(fahrten.length >= 3); fahrten.slice(0, -1).forEach((f, i) => { assert.ok((f.x1 - f.x0) * f.dir > 500, "quer durchs Feld"); if (i) assert.equal(f.dir, -fahrten[i - 1].dir); });
  while (o.z.ph !== 2) { Object.assign(st.b, { x: 300, y: 600, vx: 0, vy: 0 }); lauf(st, 1); }
  lauf(st, 200); Object.assign(st.b, { x: o.x + 20, y: o.y - o.r - 60, vx: 0, vy: 300 }); let ks = 0; lauf(st, 60, evs => { ks += evs.filter(e => e.k === BALLON).length; }); assert.equal(ks, 1); assert.ok(o.z.ruck > 0);
});

test("Bot: die Ballvorhersage kennt Wolken und Ballon und schreibt nichts in den Spielstand", () => {
  for (const t of [WOLKE, BALLON]) for (const { li, nr } of alle(t)) {
    const st = setup(li), o = st.obs[nr]; lauf(st, 40);
    if (t === BALLON) { while (o.z.ph !== 2) { Object.assign(st.b, { x: 300, y: 600, vx: 0, vy: 0 }); lauf(st, 1); } lauf(st, 150); }
    ueber(st, o, t === BALLON ? o.r + 50 : 180); st.b.x -= 30; st.b.vx = 100;
    const h = RB.hashState(st), bahn = ballPath(ballEnv(st), st.b, 1.5, STEP).pts; assert.equal(RB.hashState(st), h);
    let ab = 0, n = 0, hit = 0; lauf(st, 170, evs => { hit += evs.some(e => e.k === t); ab = Math.max(ab, Math.hypot(bahn[n].x - st.b.x, bahn[n].y - st.b.y)); n++; });
    assert.ok(hit, `${t} ${li}/${nr} getroffen`); assert.ok(ab < 0.5, `${t} ${li}/${nr}: ${ab.toFixed(2)} px daneben`);
  }
});

test("Gespiegeltes Spiel läuft genau gespiegelt, auch mit Hüpfern und Ballon", () => {
  const treffer = {}; let rs = 5; const r = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  for (let li = 0; li < 3; li++) for (let g = 0; g < 20; g++) {
    const [a, b] = [0, 1].map(m => { const st = setup(li); st.el = 4 + g; st.b.vx = m ? -30 : 30; for (const o of st.obs) if (o.t === BALLON) { o.z.dir = m ? 1 : -1; o.z.ph = 2; } return st; });
    let l = {}, q = {};
    for (let n = 0; n < 1000 && a.ph === "play" && b.ph === "play"; n++) {
      if (n % 20 === 0) [l, q] = [0, 1].map(() => { const v = r(); return { l: v < 0.4, r: v > 0.6, j: r() < 0.5, k: r() < 0.4, d: r() < 0.05 }; });
      const um = c => ({ ...c, l: c.r, r: c.l }), z = a.rng;
      if (a.p.every(p => Math.hypot(p.x - a.b.x, p.y - a.b.y) < 120) || Math.hypot(a.p[0].x - a.p[1].x, a.p[0].y - a.p[1].y) < 112) break;   // beide zugleich am Ball oder aneinander: überall zählt die Reihenfolge
      P.step(a, STEP, [l, q]); P.step(b, STEP, [um(q), um(l)]); for (const e of a.ev.splice(0)) if (e.k) treffer[e.k] = (treffer[e.k] || 0) + 1; b.ev.length = 0; if (a.rng !== z) break;
      const ab = Math.max(Math.abs(a.b.x + b.b.x - W), Math.abs(a.b.y - b.b.y), Math.abs(a.p[0].x + b.p[1].x - W), Math.abs(a.p[1].y - b.p[0].y));
      assert.ok(ab < 0.01, `${li}/${g} Schritt ${n}: ${ab}`);
    }
  }
  assert.ok(treffer[WOLKE] > 20 && treffer[BALLON] > 0, JSON.stringify(treffer));
});

test("Power-ups erscheinen in allen Layouts", () => {
  for (let li = 0; li < 3; li++) {
    const st = P.newMatch({ chars: ["kalle", "yuki"], arena: AR, dur: 90, rules: { obs: li, pu: "many" }, seed: 21 }), da = new Set();
    for (let k = 0; k < 120 * 60; k++) { P.step(st, STEP, [{}, {}]); st.ev.length = 0; for (const u of st.pu) da.add(u.id); }
    assert.ok(da.size >= 5, `${li}: ${da.size}`);
  }
});

test("Rollback: zufällige Spiele mit später Eingabe bleiben auf beiden Geräten gleich", () => {
  for (const obs of [0, 1, 2]) for (const seed of [7, 512, 90210]) { const r = rolle({ chars: ["nala", "tank"], arena: AR, rules: { obs } }, 1500, seed); assert.ok(r.rollbacks > 30); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); }
});

test("Kopie und Neurechnen: ab jedem Takt derselbe Stand; Prüfsumme kennt die Merker von Wolke, Ballon und Hüpfern", () => {
  for (const li of [0, 1, 2]) {
    const st = P.newMatch({ chars: ["kalle", "nala"], arena: AR, dur: 60, pus: true, rules: { obs: li }, seed: 41, bots: [2, 2] }), saves = [];
    for (let f = 0; f < 3600; f++) { if (f % 150 === 0) saves.push([f, RB.clone(st)]); gameTick(st, [0, 0]); for (const s of saves) if (f + 1 === s[0] + 100) s[2] = RB.hashState(st); }
    for (const [f, s, want] of saves) if (want) { for (let k = 0; k < 100; k++) gameTick(s, [0, 0]); assert.equal(RB.hashState(s), want, `Layout ${li} Takt ${f}`); }
  }
  const st = setup(0), h = RB.hashState(st), ballon = st.obs.findIndex(o => o.t === BALLON);
  for (const f of [s => { s.obs[0].z.nach = 0.4; }, s => { s.obs[0].z.auf = 0.5; }, s => { s.obs[ballon].z.dir = 1; }, s => { s.obs[ballon].z.ab = 3; }, s => { s.ix.arena.hupf[1] = 1; }]) { const c = RB.clone(st); f(c); assert.notEqual(RB.hashState(c), h, String(f)); }
});

test("Korrektur: ehrliche Stände (auch zeitversetzt) gehen durch, Erfundenes nicht", () => {
  const why = (a, b) => { const w = []; return fixOk(a, b, [], { why: w }) ? "ok" : w.join(","); }, J = o => JSON.parse(JSON.stringify(o)), own = J(setup(0)), ballon = own.obs.findIndex(o => o.t === BALLON); assert.equal(why(own, J(own)), "ok");
  for (const fn of [s => { s.obs[0].z.tief = 500; }, s => { delete s.obs[0].z.auf; }, s => { s.obs[ballon].z.ph = 7; }, s => { s.obs[ballon].z.dir = 9; }, s => { s.ix.arena.hupf = [0, 99]; }]) { const f = J(own); fn(f); assert.notEqual(why(own, f), "ok", String(fn)); }
  for (const li of [0, 1, 2]) {
    const m = P.newMatch({ chars: ["kalle", "tank"], arena: AR, dur: 30, golden: true, rules: { obs: li }, seed: 60 + li, bots: [2, 2] }), l = [];
    for (let k = 0; k < 2400 && m.ph !== "end"; k++) { gameTick(m, [0, 0]); if (k % 4 === 0) l.push(J(m)); }
    l.forEach((a, k) => { for (const d of [1, 5]) if (l[k + d]) for (const [p, q] of [[a, l[k + d]], [l[k + d], a]]) assert.ok(!["eigen", "bereich", "hindernisse"].includes(why(p, q)), `${li} ${p.el} ${q.el} ${why(p, q)}`); });
  }
});

test("Der Ball bleibt nie liegen, egal wo er herunterkommt (alle Feldgrößen)", () => {
  try {
    for (const obs of [0, 1, 2]) for (const field of [1, 0.82, 1.18]) for (let k = 0; k <= 16; k++) for (const vx of [0, 300]) {
      const st = P.newMatch({ chars: ["kalle", "yuki"], arena: AR, dur: 300, pus: false, golden: false, rules: { obs, field }, seed: 5 }), b = st.b, B = C.W; Object.assign(st, { ph: "play", pt: 0 });
      Object.assign(b, { x: 150 + (B - 300) * k / 16, y: 200, vx: k % 2 ? vx : -vx, vy: 0 }); let x = b.x, y = b.y, still = 0;
      for (let n = 0; n < 60 * 12 && st.ph === "play"; n++) {
        st.p.forEach((p, i) => Object.assign(p, { x: i ? B - 60 : 60, y: -600, vy: 0 })); P.tick(st, [{}, {}]); st.ev.length = 0;   // niemand hilft nach
        if (Math.hypot(b.x - x, b.y - y) > 40 || b.y + b.r > G - 6) { x = b.x; y = b.y; still = 0; } else still += 1 / 60;   // am Boden kommt jeder an ihn heran
        assert.ok(still < 1.2, `Layout ${obs + 1}, Feld ${field}: liegt bei ${b.x.toFixed(0)}, ${b.y.toFixed(0)}`);
      }
    }
  } finally { C.setFieldW(C.W0); }
});

test("Fuzz: kein NaN, Ball nie im Boden (auch andere Feldgrößen, Ballgrößen und Schwerkraft)", () => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  try {
    for (const li of [0, 1, 2]) for (const rules of [{}, { field: 0.82, floor: "ice" }, { field: 1.18, ball: 1.3, grav: 0.55 }]) {
      const st = P.newMatch({ chars: ["tank", "flummi"], arena: AR, dur: 300, pus: true, rules: { obs: li, pu: "many", ...rules }, seed: 3 }); st.ph = "play"; let a = {}, b = {};
      for (let k = 0; k < 120 * 25; k++) {
        if (k % 6 === 0) [a, b] = [0, 1].map(() => ({ l: r() < 0.3, r: r() < 0.3, j: r() < 0.25, d: r() < 0.1, k: r() < 0.3, s: r() < 0.1 }));
        if (k % 900 === 0) st.p.forEach(p => { p.meter = 100; p.full = true; });
        P.step(st, STEP, [a, b]); st.ev.length = 0; if (st.ph !== "play") { P.kickoff(st); st.ph = "play"; }
        assert.ok([st.b.x, st.b.y, st.b.vx, st.b.vy, ...st.p.flatMap(p => [p.x, p.y])].every(Number.isFinite) && st.b.y <= G + 5);
      }
    }
  } finally { C.setFieldW(C.W0); }
});
