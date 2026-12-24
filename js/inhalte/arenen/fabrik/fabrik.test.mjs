// Süßigkeitenfabrik: Regeln von Band und Kaugummi, Spiegelbild, nichts klemmt, Supers fliegen durch, Rollback mit später Eingabe
import { test } from "node:test";
import assert from "node:assert/strict";
const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), RB = await import("../../../core/rollback.js");
const { jeder } = await import("../../../content/bestand.js"), { fixOk } = await import("../../../core/rbfix.js");
const { ballEnv, ballPath } = await import("../../../core/bot/world.js"), { rolle, spiele } = await import("../../../../tests/lib/inhalte.mjs");
const { G } = C, DT = 1 / 120, NIX = [{}, {}];

/** Spiel im laufenden Zustand, Spieler an den Rand gestellt */
function neu(obs, o = {}) {
  const st = P.newMatch({ chars: o.chars || ["kalle", "kalle"], arena: "fabrik", dur: 300, seed: o.seed ?? 5, pus: false, golden: false, rules: { obs, ...o.rules } });
  Object.assign(st, { ph: "play", pt: 0 }); st.p[0].x = 60; st.p[1].x = C.W - 60; return st;
}
const teil = (st, t, seite = 0) => st.obs.find(o => o.t === t && (!seite || o.sign === seite));
/** n Schritte; je(k) davor; liefert die Klänge der Fabrik */
function lauf(st, n, je = null) { const kl = []; for (let k = 0; k < n && st.ph !== "end"; k++) { je?.(k); P.step(st, DT, NIX); for (const e of st.ev.splice(0)) if (e.t === "obs" && e.k.startsWith("fabrik")) kl.push(e.k); } return kl; }
const parke = st => () => { Object.assign(st.b, { x: 300, y: 300, vx: 0, vy: 0 }); };
const bis = (st, fn, je = parke(st), max = 2400) => { for (let n = 0; n < max; n++) { if (fn()) return; lauf(st, 1, je); } assert.fail("Zustand kommt nicht"); };
/** Ball fliegt in die scharfe Blase; liefert die Blase, an der er klebt */
function fange(st, { vx = 700, vy = -100, seite = 0 } = {}) {
  const o = teil(st, "fabrik-gum", seite); bis(st, () => o.z.stufe === 2);
  Object.assign(st.b, { x: Math.abs(vx) < 350 ? o.x : o.x - Math.sign(vx) * (o.r + 50), y: o.y, vx, vy }); let n = 0;
  while (!o.z.an && n++ < 60) lauf(st, 1); assert.ok(o.z.an, "klebt"); return o;
}

test("Blase: erst Ruhe, dann 1,4 s harmlose Vorwarnung, dann klebt sie; ein Fang je Takt", () => {
  for (const l of [0, 1]) {
    const st = neu(l), o = teil(st, "fabrik-gum"); let warn = 0, puste = 0;
    for (let n = 0; n < 1200 && o.z.stufe !== 2; n++) {
      if (o.z.stufe === 1) { warn += DT; Object.assign(st.b, { x: o.x, y: o.y, vx: 0, vy: 0 }); } else parke(st)();
      puste += lauf(st, 1).filter(k => k === "fabrik-puste").length; assert.equal(o.z.an && o.z.stufe < 2, false, "vor der Vorwarnung klebt nichts");
    }
    assert.ok(Math.abs(warn - o.wachs) < 0.05, "Vorwarnung " + warn.toFixed(2)); assert.ok(puste >= 1, "Ansage ist zu hören");
    const q = neu(l); fange(q, { seite: 1 }); const g = teil(q, "fabrik-gum", 1); bis(q, () => !g.z.an, null, 200);
    let faenge = 0; for (let n = 0; n < (g.per - g.ph - g.wachs) * 60; n++) { Object.assign(q.b, { x: g.x, y: g.y, vx: 0, vy: 0 }); faenge += lauf(q, 1).filter(k => k === "fabrik-gum").length; }
    assert.equal(faenge, 0, "bis zum nächsten Takt klebt nichts mehr");
  }
});

test("Kleben: höchstens 0,9 s (Block 0,6 s), der Ball bleibt im Feld unter der Anzeige, dann ploppt er hoch", () => {
  for (const [vx, vy] of [[1300, -300], [-900, 500], [40, 400], [300, 0], [0, 0]]) for (const l of [0, 1]) {
    const st = neu(l), o = fange(st, { vx, vy, seite: l ? 1 : 0 }); let t = 0, weit = 0;
    const kl = []; while (o.z.an && t < 3) { kl.push(...lauf(st, 1)); t += DT; if (o.z.an) { weit = Math.max(weit, Math.abs(st.b.x - o.x)); assert.ok(st.b.y > 255 && st.b.y + st.b.r <= G + 0.01 && st.b.x > C.GOAL_W && st.b.x < C.W - C.GOAL_W, `im Feld (${st.b.x | 0}, ${st.b.y | 0})`); } }
    assert.ok(t > 0.8 && t < 1, "klebt " + t.toFixed(2)); assert.ok(kl.includes("fabrik-plopp")); assert.ok(st.b.vy < -200 && Math.abs(st.b.vx) <= 151, "fliegt hoch, kaum zur Seite");
    if (Math.abs(vx) > 800) assert.ok(weit > 150, "zieht das Gummi lang: " + weit.toFixed(0));
    let hoch = G; lauf(st, 200, () => { hoch = Math.min(hoch, st.b.y); }); assert.ok(hoch > 215 && hoch < 262, "kehrt unter der Anzeige um: " + hoch.toFixed(0));
  }
  const st = neu(2), o = teil(st, "fabrik-kleb"); bis(st, () => o.z.stufe === 2); Object.assign(st.b, { x: o.x + 20, y: 460, vx: 60, vy: 200 });
  let n = 0; while (!o.z.an && n++ < 240) lauf(st, 1); assert.ok(o.z.an, "Block fängt"); let t = 0; while (o.z.an) { lauf(st, 1); t += DT; } assert.ok(t > 0.5 && t < 0.7, "Block hält " + t.toFixed(2));
  assert.equal(o.z.stufe, 1, "danach leer");
});

test("Wer ihn zuerst berührt, schießt ihn zum gegnerischen Tor; beide zugleich: Plopp für keinen", () => {
  for (const i of [0, 1]) {
    const st = neu(0), o = fange(st, { vx: i ? 600 : -600 }); lauf(st, 40); const d = i ? -1 : 1, p = st.p[i];
    const kl = lauf(st, 3, () => { if (o.z.an) Object.assign(p, { x: st.b.x - d * 70, y: st.b.y, vx: 0, vy: 0 }); });
    assert.ok(kl.includes("fabrik-frei"), "befreit"); assert.ok(!o.z.an); assert.ok(d * st.b.vx > 480 && st.b.vy < 0, `Seite ${i}: ${st.b.vx.toFixed(0)}`);
  }
  const st = neu(0), o = fange(st, { vx: 5, vy: 300 }); lauf(st, 40);
  lauf(st, 3, () => { if (o.z.an) st.p.forEach((p, i) => Object.assign(p, { x: st.b.x + (i ? 74 : -74), y: st.b.y, vx: 0, vy: 0 })); });
  assert.ok(!o.z.an && Math.abs(st.b.vx) < 160 && st.b.vy < -200, "keiner bekommt den Vorteil");
});

test("Förderband: trägt stehende Spieler und den rollenden Ball, dreht nach Ansage, links und rechts gespiegelt", () => {
  const st = neu(0), [r, l] = [1, -1].map(s => teil(st, "fabrik-band", s)); st.p[0].x = l.x; st.p[1].x = r.x; const x0 = st.p[0].x;
  Object.assign(st.b, { x: r.x + 60, y: G - st.b.r, vx: 0, vy: 0 }); lauf(st, 120);
  assert.ok(st.p[0].x > x0 + 60, "Spieler fährt zur Mitte: " + (st.p[0].x - x0).toFixed(0)); assert.ok(st.b.vx < -90, "Ball läuft mit: " + st.b.vx.toFixed(0));
  assert.ok(Math.abs(st.p[0].x + st.p[1].x - C.W) < 0.01 && Math.abs(l.z.v + r.z.v) < 1e-9);
  st.p[0].x = 60; st.p[1].x = C.W - 60; let warn = 0; const kl = []; while (!r.z.um) { kl.push(...lauf(st, 1, parke(st))); if (r.z.warn > 0) { warn += DT; } }
  assert.ok(Math.abs(warn - r.ansage) < 0.05, "Ansage " + warn.toFixed(2)); assert.equal(kl.filter(k => k === "fabrik-band").length, 2);
  lauf(st, 100, parke(st)); assert.ok(r.z.v > 100, "läuft jetzt nach außen");
});

test("Hochbahn: das Band trägt den liegenden Ball zur Mitte, er fällt dort herunter", () => {
  for (const s of [-1, 1]) for (const wo of [-90, 0, 90]) {
    const st = neu(2), o = teil(st, "fabrik-hoch", s); lauf(st, 100, parke(st)); Object.assign(st.b, { x: o.x + wo, y: o.y - st.b.r - 4, vx: 0, vy: 0 }); let t = 0;
    while (st.b.y < o.y + 60 && t < 4) { lauf(st, 1); t += DT; } assert.ok(t < 2.6, "liegt nicht lange: " + t.toFixed(2)); assert.ok((st.b.x - o.x) * s < 0, "fällt zur Mitte hin");
  }
});

test("Anpfiff und Tor: die Blase platzt beim Tor mit, jeder Takt beginnt beim Anpfiff neu", () => {
  const st = neu(0), o = teil(st, "fabrik-gum"); bis(st, () => o.z.stufe === 2); Object.assign(st.b, { x: C.W - 60, y: 560, vx: 300, vy: 0 }); st.p[1].x = 700;
  const kl = lauf(st, 30); assert.equal(st.ph, "goal"); assert.ok(kl.includes("fabrik-plopp")); assert.equal(o.z.k, 0);
  let n = 0; while (st.ph !== "play" && n++ < 1200) { lauf(st, 1); assert.equal(o.z.stufe, 0); }
  assert.ok(st.ph === "play" && o.z.uhr < 0.02);
});

test("Supers fliegen durch Blase, Block und Bänder, als wären sie nicht da", () => {
  for (const k of jeder("koepfe")) for (const l of [0, 1, 2]) for (const i of [0, 1]) {
    const bahn = obs => {
      const st = neu(obs, { chars: [k.id, k.id], seed: 11 }); if (obs !== "off") bis(st, () => st.obs.every(o => !o.z || o.z.stufe === undefined || o.z.stufe === 2)); else lauf(st, 600, parke(st));
      const d = i ? -1 : 1, x = i ? C.W - 420 : 420; st.el = 20; st.rng = 77; st.p[i].x = x - d * 80; Object.assign(st.b, { x, y: 540, vx: 0, vy: 0 }); st.p.forEach(p => Object.assign(p, { vx: 0, vy: 0 }));
      P.fireSuper(st, st.p[i], C.charById(k.id).super); const out = []; for (let n = 0; n < 360 && st.b.fx && st.ph === "play"; n++) { lauf(st, 1); out.push([st.b.x, st.b.y]); assert.ok(!st.obs.some(o => o.z && o.z.an), "klebt nie"); } return out;
    };
    const a = bahn(l), b = bahn("off"); if (l === 2) continue;   // (in der Hochbahn stehen feste Plattformen, die manche Supers bremsen)
    assert.ok(Math.abs(a.length - b.length) < 2, `${k.id}, Layout ${l + 1}: ${a.length} statt ${b.length} Schritte`); for (let n = 0; n < Math.min(a.length, b.length); n++) assert.ok(Math.hypot(a[n][0] - b[n][0], a[n][1] - b[n][1]) < 1e-6, `${k.id}, Layout ${l + 1}: Bahn verändert`);
  }
});

test("Spiegelbild: gespiegelte Eingaben ergeben das gespiegelte Spiel, auch mit Fang, Zug und Befreien", () => {
  for (const l of [0, 1, 2]) for (const [vx, vy, y] of [[700, -200, 380], [-450, 100, 300], [900, 300, 250], [250, -500, 500]]) {
    const [a, b] = [0, 1].map(i => { const st = neu(l); lauf(st, 520, parke(st)); st.p[0].x = 300; st.p[1].x = C.W - 300; Object.assign(st.b, { x: i ? C.W - 520 : 520, y, vx: i ? -vx : vx, vy, lt: -1, a: 0 }); return st; }), rng = a.rng;
    for (let n = 0; n < 700 && a.ph === "play" && b.ph === "play"; n++) {
      const li = { r: n % 90 < 60, l: n % 90 > 75, j: n % 70 < 20, k: n % 50 < 6 }, re = { l: n % 110 < 50, j: n % 85 < 12, k: n % 64 < 6 }, um = c => ({ ...c, l: c.r, r: c.l });
      P.step(a, DT, [li, re]); P.step(b, DT, [um(re), um(li)]); a.ev.length = b.ev.length = 0; if (a.rng !== rng || b.rng !== rng) break;
      assert.ok(Math.abs(a.b.x + b.b.x - C.W) < 0.5 && Math.abs(a.b.y - b.b.y) < 0.5, `Layout ${l + 1}, Schritt ${n}: ${a.b.x.toFixed(1)} und ${(C.W - b.b.x).toFixed(1)}`);
      a.obs.forEach(o => { const q = b.obs.find(x => x.t === o.t && x.y === o.y && Math.abs(x.x + o.x - C.W) < 1e-6); if (o.z) assert.equal(!!o.z.an, !!q.z.an); });
    }
  }
});

test("Der Ball klemmt nie: sinnlose Spieler, alle Layouts, Feldgrößen und eigene Regeln", () => {
  for (const l of [0, 1, 2]) for (const [seed, rules] of [[1, {}], [2, { field: 0.82 }], [3, { field: 1.18 }], [4, { grav: 0.6 }], [5, { ball: 1.4 }], [6, { speed: 1.3 }], [7, { floor: "ice" }]]) {
    const st = neu(l, { seed, rules }); let x = 0, y = 0, still = 0, r = seed * 7919, c = [{}, {}];
    for (let n = 0; n < 7200 && st.ph !== "end"; n++) {
      if (n % 24 === 0) c = [0, 1].map(() => { r = (r * 16807) % 2147483647; return { l: r % 5 < 2, r: r % 5 > 2, j: r % 7 < 2, k: r % 11 < 3 }; });
      P.step(st, DT, c); st.ev.length = 0; if (st.ph !== "play") { still = 0; continue; }
      if (Math.hypot(st.b.x - x, st.b.y - y) > 40) { x = st.b.x; y = st.b.y; still = 0; } else still += DT;
      assert.ok(Number.isFinite(st.b.x + st.b.y + st.b.vx + st.b.vy)); assert.ok(still < 8.2, `Layout ${l + 1}, ${JSON.stringify(rules)}: liegt ${still.toFixed(1)} s`);
      for (const o of st.obs) if (o.z && o.z.an) assert.ok(st.el - o.z.ft < o.halt + 0.05, "klebt nie länger als erlaubt");
    }
  }
  C.setFieldW(C.W0);
});

test("Der Ball bleibt nie liegen: auf Bahnen, Kaugummiblock, Latten und in den Ecken kommt er von selbst herunter", () => {
  for (const obs of [0, 1, 2]) for (const field of [1, 0.82, 1.18]) for (let k = 0; k <= 16; k++) for (const vx of [0, 300]) {
    const st = P.newMatch({ chars: ["kalle", "kalle"], arena: "fabrik", dur: 300, seed: 5, pus: false, golden: false, rules: { obs, field } }), b = st.b; Object.assign(st, { ph: "play", pt: 0 });
    Object.assign(b, { x: 40 + (C.W - 80) * k / 16, y: 245, vx: k % 2 ? vx : -vx, vy: 0 }); let x = 0, y = 0, still = 0;
    for (let n = 0; n < 60 * 9 && st.ph === "play"; n++) {
      st.p.forEach((p, i) => Object.assign(p, { x: i ? C.W - 60 : 60, y: -600, vy: 0 })); P.tick(st, NIX); st.ev.length = 0;   // niemand hilft nach
      if (Math.hypot(b.x - x, b.y - y) > 40 || b.y + b.r > C.G - 6) { x = b.x; y = b.y; still = 0; } else still += 1 / 60;   // (am Boden kommt jeder an ihn heran)
      assert.ok(still < 1.8, `Layout ${obs + 1}, Feld ${field}: liegt bei ${b.x.toFixed(0)}, ${b.y.toFixed(0)}`);
    }
  }
  C.setFieldW(C.W0);
});

test("Die Vorausrechnung des Bots kennt den klebenden Ball: gleicher Ort, gleicher Plopp", () => {
  const st = neu(0); fange(st, { vx: 800 }); lauf(st, 30);
  const vor = ballPath(ballEnv(st), { ...st.b }, 1.2, DT).pts, echt = []; for (let n = 0; n < vor.length; n++) { lauf(st, 1); echt.push([st.b.x, st.b.y]); }
  vor.forEach((q, n) => assert.ok(Math.hypot(q.x - echt[n][0], q.y - echt[n][1]) < 12, `Schritt ${n}: ${q.x.toFixed(0)}, ${q.y.toFixed(0)} statt ${echt[n].map(v => v.toFixed(0))}`));
});

test("Der Bot läuft zum klebenden Ball und befreit ihn, auf beiden Seiten", () => {
  let frei = 0; const n = 20;
  for (let k = 0; k < n; k++) {
    const i = k % 2, st = P.newMatch({ chars: ["kalle", "kalle"], arena: "fabrik", dur: 300, seed: 40 + (k >> 1), pus: false, golden: false, rules: { obs: 0 }, bots: i ? [null, 2] : [2, null] });
    Object.assign(st, { ph: "play", pt: 0 }); const o = teil(st, "fabrik-gum"), d = i ? -1 : 1; st.p[1 - i].x = i ? 60 : C.W - 60;
    bis(st, () => o.z.stufe === 2, () => { parke(st)(); st.p[i].x = C.W / 2 - d * 260; }); Object.assign(st.b, { x: o.x + d * 100, y: o.y, vx: -d * 500, vy: -60 });
    const kl = lauf(st, 170); if (kl.includes("fabrik-frei")) frei++;
  }
  assert.ok(frei >= n * 0.6, `befreit ${frei} von ${n}`);
});

test("Rollback mit später Eingabe, alle Layouts, viele Startwerte; der Zustand gilt als Korrektur", () => {
  for (const l of [0, 1, 2]) for (const seed of [3, 17, 58, 91]) {
    const c = { chars: ["tank", "oma"], arena: "fabrik", rules: { obs: l }, mod: seed % 2 ? "superfast" : null }, r = rolle(c, 900, seed);
    assert.ok(r.rollbacks > 10); assert.equal(r.a, r.soll, `Layout ${l + 1}, Start ${seed}`); assert.equal(r.b, r.soll);
    spiele(c, 1500, seed, { pruefe: st => assert.ok(fixOk(st, JSON.parse(JSON.stringify(st)), [], {})) });
  }
  const st = neu(0); fange(st); const a = RB.clone(st), b = JSON.parse(JSON.stringify(st)); for (let n = 0; n < 200; n++) { P.tick(a, NIX); P.tick(b, NIX); } assert.equal(RB.hashState(a), RB.hashState(b), "Kopie mitten im Kleben");
});
