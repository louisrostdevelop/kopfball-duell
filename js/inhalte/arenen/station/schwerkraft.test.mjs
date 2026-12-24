// Raumstation: Regeln der Pause ohne Schwerkraft, Kisten, Spiegelbild, Ball und Spieler klemmen nie, Supers bleiben
// unbehelligt, der Computer schwebt mit, Rollback mit später Eingabe über mehrere Pausen
import { test } from "node:test";
import assert from "node:assert/strict";
const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), RB = await import("../../../core/rollback.js");
const { fixOk } = await import("../../../core/rbfix.js"), { ballEnv, ballPath } = await import("../../../core/bot/world.js");
const { fireSuper } = await import("../../../core/sim/supers.js"), { jeder } = await import("../../../content/bestand.js");
const { prng, rolle, spiele } = await import("../../../../tests/lib/inhalte.mjs");
const { G, W } = C, DT = 1 / 120, NIX = [{}, {}], LAGEN = [0, 1, 2], J = o => JSON.parse(JSON.stringify(o));

/** Spiel ab Anstoß im laufenden Zustand, Spieler stehen am Rand */
function neu(obs, o = {}) {
  const st = P.newMatch({ chars: o.chars || ["kalle", "kalle"], arena: "station", dur: 300, seed: o.seed ?? 5, pus: false, golden: false, rules: { obs, ...o.rules }, bots: o.bots });
  Object.assign(st, { ph: "play", pt: 0 }); st.p[0].x = 200; st.p[1].x = W - 200; return st;
}
const uhr = st => st.obs.find(o => o.t === "station-null"), kisten = st => st.obs.filter(o => o.t === "station-kiste");
/** n Schritte; je(k) davor; liefert Meldungen der Arena als [Bauteil, v] */
function lauf(st, n, je = null, ein = NIX) { const m = []; for (let k = 0; k < n && st.ph !== "end"; k++) { je?.(k); P.step(st, DT, ein); for (const e of st.ev.splice(0)) if (e.t === "obs") m.push([e.k, e.v]); } return m; }
const parke = st => () => Object.assign(st.b, { x: W / 2, y: 330, vx: 0, vy: 0 });
/** Läuft bis eine Bedingung gilt, der Ball wartet dabei in der Mitte */
function bis(st, fn, ein = NIX, je = parke(st)) { for (let n = 0; n < 3000; n++) { if (fn()) return; lauf(st, 1, je, ein); } assert.fail("Zustand kommt nicht"); }
const pause = (obs, o) => { const st = neu(obs, o); bis(st, () => uhr(st).z.b.on); return st; };

test("Takt: 2 s Vorwarnung vor jeder Pause, Länge und Abstand wie angegeben, ein Klang je Wendepunkt", () => {
  for (const l of LAGEN) {
    const st = neu(l), o = uhr(st), an = [], aus = [], warn = []; let vor = o.z.b; const m = [];
    for (let n = 0; n < (o.first + 2 * o.per) * 120 - 30; n++) {
      m.push(...lauf(st, 1, parke(st))); const b = o.z.b, t = st.el - o.z.t0;
      if (b.on && !vor.on) an.push(t); if (!b.on && vor.on) aus.push(t); if (b.warn > 0 && !vor.warn) warn.push(t);
      assert.ok(!(b.on && b.warn), "nie Warnung und Pause zugleich"); vor = b;
    }
    assert.equal(an.length, 2); an.forEach((t, k) => { assert.ok(Math.abs(t - o.first - k * o.per) < 0.03, "Beginn " + t); assert.ok(Math.abs(t - warn[k] - 2) < 0.03, "Vorwarnung"); assert.ok(Math.abs(aus[k] - t - o.on) < 0.03, "Dauer"); });
    assert.deepEqual(m.filter(x => x[0] === "station-null").map(x => x[1] / 900).slice(0, 6), [1, 2, 3, 1, 2, 3]);
  }
});

test("Ohne Hindernisse gibt es keine Pause, der Ball fällt immer", () => {
  const st = neu("off"); assert.equal(st.obs.length, 0);
  for (let k = 0; k < 12; k++) { Object.assign(st.b, { x: W / 2, y: 300, vx: 0, vy: 0 }); lauf(st, 60); assert.ok(st.b.vy > 200, "fällt"); }
});

test("Ein Tor beendet die Pause sofort, der nächste Anstoß stellt die Uhr zurück", () => {
  const st = pause(0), o = uhr(st); lauf(st, 60, parke(st)); Object.assign(st.b, { x: 60, y: 540, vx: -500, vy: 0 });
  let n = 0; while (st.ph === "play" && n++ < 240) lauf(st, 1); assert.notEqual(st.ph, "play", "Tor fällt"); lauf(st, 2); assert.equal(o.z.b.on, false);
  n = 0; while (st.ph !== "play" && n++ < 3000) lauf(st, 1); assert.equal(st.ph, "play"); lauf(st, 1);
  const t = st.el; bis(st, () => o.z.b.on); assert.ok(Math.abs(st.el - t - o.first) < 0.05, "erste Pause nach " + (st.el - t));
});

test("Ball in der Pause: hüpft vom Boden los, bleibt im Bild und erreichbar, danach fällt er wieder", () => {
  for (const l of LAGEN) for (const [x, y, vx, vy] of [[0.5, 1, 0, 0], [0.3, 1, 0, 0], [0.7, 0.4, 700, -500], [0.4, 0.3, -300, 900], [0.1, 1, 0, 0]]) {
    const st = neu(l), o = uhr(st), r = st.b.r; bis(st, () => st.el - o.z.t0 > o.first - 0.02); Object.assign(st.b, { x: W * x, y: y === 1 ? G - r : G * y, vx, vy });
    let hoch = G, tief = 0, lang = 0, t = 0; while (t < o.on - 0.05) { lauf(st, 1); if (st.ph !== "play") break; t += DT; tief = st.b.y > G - r - 25 ? tief + DT : 0; lang = Math.max(lang, tief); if (t > 1.1) hoch = Math.min(hoch, st.b.y); }
    if (st.ph !== "play") continue;
    assert.ok(lang < 0.35, `liegt nicht am Boden (Lage ${l}, ${x}): ${lang.toFixed(2)} s`); assert.ok(hoch > 60, "bleibt im Bild: " + hoch.toFixed(0));
    lauf(st, 180); assert.ok(st.ph !== "play" || st.b.y > 400, "fällt wieder");
  }
});

test("Spieler: schweben von selbst, Springen halten steigt, loslassen sinkt, Unten stampft, danach stehen beide", () => {
  const st = pause(0); lauf(st, 90, parke(st)); const steh = neu(0).p[0].y, ruhe = st.p[0].y; assert.ok(!st.p[0].onG && ruhe < steh - 50, "schwebt: " + ruhe.toFixed(0));
  assert.ok(Math.abs(st.p[0].y - st.p[1].y) < 0.01, "beide gleich hoch");
  lauf(st, 90, parke(st), [{ j: true }, {}]); const hoch = st.p[0].y; assert.ok(hoch < ruhe - 150 && hoch > 190, "steigt: " + hoch.toFixed(0));
  lauf(st, 80, parke(st)); assert.ok(st.p[0].y > hoch + 40, "sinkt");
  let tief = 0; lauf(st, 40, () => { parke(st)(); tief = Math.max(tief, st.p[1].y); }, [{}, { d: true }]); assert.ok(tief > ruhe + 40, "stampft: " + tief.toFixed(0));
  bis(st, () => !uhr(st).z.b.on); lauf(st, 90, parke(st)); assert.ok(st.p.every(p => p.onG), "beide stehen");
});

test("Kisten: am Boden Block für alle, oben Kissen nur für den Ball, beim Sinken wird niemand eingeklemmt", () => {
  const st = neu(1), k = kisten(st)[1], block = st.obs.find(o => o.t === "plat" && o.cx === k.cx); lauf(st, 5, parke(st));
  const oben = block.y; assert.ok(k.z.fest && oben === block.cy);
  st.p[1].x = k.x; st.p[1].y = 400; lauf(st, 90, parke(st)); assert.ok(st.p[1].onG && st.p[1].y < oben, "steht auf der Kiste");
  bis(st, () => uhr(st).z.b.on && k.z.hart); assert.ok(block.y < -1000, "Block ist weg");
  Object.assign(st.b, { x: k.x + 10, y: k.z.y - 90, vx: 0, vy: 600 }); const m = lauf(st, 30); assert.ok(m.some(x => x[0] === "station-kiste") && st.b.vy < 0, "Ball prallt ab");
  for (const wo of [-1, -0.3, 0, 0.3, 1]) {   // Ball und Spieler genau dort, wo die Kiste landet
    const q = pause(1), n = kisten(q)[1], halt = () => { Object.assign(q.b, { x: n.x + wo * 50, y: G - q.b.r, vx: 0, vy: 0 }); q.p[1].x = n.x - wo * 40; };
    bis(q, () => !uhr(q).z.b.on, NIX, halt); let z = 0; while (!n.z.fest && z++ < 200) lauf(q, 1); assert.ok(z * DT < 1, "wird fest nach " + (z * DT).toFixed(2));
    lauf(q, 2); for (const [x, y, r] of [[q.b.x, q.b.y, q.b.r]]) assert.ok(Math.abs(x - n.x) >= n.w / 2 + r - 2 || y + r <= block.cy + 2, "Ball steckt nicht"); }
});

test("Spiegelbild: gleiche Eingaben auf der anderen Seite ergeben dasselbe Spiel gespiegelt, bis in die Pause", () => {
  for (const l of LAGEN) { let pausen = 0; for (const seed of [3, 8, 21, 34, 55]) {
    // beginnt kurz vor der Pause; verglichen wird, bis Rundung oder Zufall (Streuung beim Stoß) die Spiele trennt
    const r = prng(seed), um = c => ({ ...c, l: c.r, r: c.l }), a = neu(l), b = neu(l); for (const q of [a, b]) bis(q, () => uhr(q).z.b.warn > 0.8);
    const x = 300 + r() * 500, vx = r() * 400, rng = a.rng; Object.assign(a.b, { x, y: 300, vx, vy: 0 }); Object.assign(b.b, { x: W - x, y: 300, vx: -vx, vy: 0 });
    let e = [{}, {}]; for (let n = 0; n < 900 && a.ph === "play" && b.ph === "play"; n++) {
      if (n % 15 === 0) e = [0, 1].map(() => { const q = r(); return { l: q < 0.4, r: q > 0.6, j: r() < 0.35, d: r() < 0.05 }; });
      P.step(a, DT, e); P.step(b, DT, [um(e[1]), um(e[0])]); a.ev.length = b.ev.length = 0; if (a.rng !== rng || b.rng !== rng) break;
      const d = Math.max(Math.abs(a.b.x - (W - b.b.x)), Math.abs(a.b.y - b.b.y), Math.abs(a.p[0].x - (W - b.p[1].x)), Math.abs(a.p[0].y - b.p[1].y)); assert.ok(d < 1, `Lage ${l}, Schritt ${n}: Abstand ${d.toFixed(2)}`);
      pausen += uhr(a).z.b.on;
    }
  } assert.ok(pausen > 400, "Pausen verglichen: " + pausen); }
});

test("Der Ball klemmt nie: ohne Spieler am Ball liegt er in der Pause nirgends fest, kein Kistenstand fängt ihn", () => {
  const r = prng(12);
  for (const l of LAGEN) for (let k = 0; k < 40; k++) {
    const st = neu(l), o = uhr(st); st.p[0].x = 60; st.p[1].x = W - 60; const ab = o.first - 0.4 + r() * (o.on + 1); bis(st, () => st.el - o.z.t0 > ab);
    Object.assign(st.b, { x: 160 + r() * (W - 320), y: 200 + r() * (G - 230), vx: (r() - 0.5) * 1600, vy: (r() - 0.5) * 1400 });
    let x = st.b.x, y = st.b.y, still = 0; for (let n = 0; n < 480 && st.ph === "play"; n++) {
      lauf(st, 1); const b = st.b; assert.ok([b.x, b.y, b.vx, b.vy].every(Number.isFinite) && b.x > 0 && b.x < W && b.y < G, "im Feld");
      if (l === 1 && o.z.b.on) { for (const q of kisten(st)) if (q.z.hart && Math.abs(b.x - q.x) < q.w / 2 && b.y > q.z.y + 12 && b.y < q.z.y + q.r * 2 - 12) assert.fail("Ball in der schwebenden Kiste"); }
      if (!o.z.b.on || Math.hypot(b.x - x, b.y - y) > 25) { x = b.x; y = b.y; still = 0; } else still += DT;
      assert.ok(still < 2.4 || Math.abs(b.y - 478) < 60, `Lage ${l}, Lauf ${k}: hängt bei ${b.x | 0}, ${b.y | 0}`);
    }
  }
});

test("Der Ball bleibt nirgends liegen: auf Kisten, Drohnen, Latten und in den Ecken rollt er herunter, vor, in und nach der Pause", () => {
  for (const l of LAGEN) for (const ab of [0, 7.8]) for (let x = 24; x < W; x += 37) {
    const st = neu(l), drauf = kisten(st).find(q => Math.abs(q.x - x) < q.w / 2 + 30); if (ab) bis(st, () => st.el - uhr(st).z.t0 > ab);
    st.p[0].x = 60; st.p[1].x = W - 60; Object.assign(st.b, { x, y: drauf ? drauf.z.y - st.b.r : 440, vx: 0, vy: 0 });
    let ruht = 0; for (let n = 0; n < 840 && st.ph === "play"; n++) { lauf(st, 1); const b = st.b; ruht = b.y < G - b.r - 6 && Math.hypot(b.vx, b.vy) < 25 ? ruht + DT : 0; assert.ok(ruht < 2, `Lage ${l}, ab ${ab} s, Start ${x}: ruht bei ${b.x | 0}, ${b.y | 0}`); }
    assert.ok(st.ph !== "play" || Math.min(st.b.x, W - st.b.x) > 100, `Lage ${l}, Start ${x}: hängt am Tor`);
  }
});

test("Supers und der Ball am Magnetschuh bleiben in der Pause unbehelligt", () => {
  for (const c of jeder("koepfe")) for (const l of [0, 1]) {
    const st = pause(l, { chars: [c.id, "kalle"] }); st.p[0].x = 400; st.p[1].x = W - 60; Object.assign(st.b, { x: 480, y: 540, vx: 0, vy: 0 });
    fireSuper(st, st.p[0], c.super || c.id); assert.ok(st.b.fx, c.id);
    for (let n = 0; n < 60 && st.b.fx && uhr(st).z.b.on; n++) { const v = J(st.b); st.obs.forEach(q => { const M = mech[q.t]; if (M) M.ball(st, st.b, q, DT); }); assert.deepEqual(J(st.b), v, c.id + ": Super unberührt"); lauf(st, 1); }
  }
  const st = pause(0); Object.assign(st.b, { stick: 1 }); const v = J(st.b); mech["station-null"].ball(st, st.b, uhr(st), DT); assert.deepEqual(J(st.b), v);
});
const mech = (await import("./mechanik.js")).default.hindernisse;

test("Computer: sieht die Pause voraus, trifft den schwebenden Ball und bleibt in Bewegung", () => {
  const st = neu(0); bis(st, () => uhr(st).z.b.warn > 0.95); Object.assign(st.b, { x: W / 2, y: 420, vx: 0, vy: 0 });
  const vor = J({ ...st, ev: [] }), weg = ballPath(ballEnv(st), { ...st.b }, 1.5); assert.deepEqual(J({ ...st, ev: [] }), vor, "Vorausrechnung ändert nichts"); assert.ok(weg, "Bahn");
  let kontakte = 0, zeit = 0; for (const l of LAGEN) for (const seed of [1, 2, 3, 4]) {
    const q = P.newMatch({ chars: ["kalle", "yuki"], arena: "station", dur: 60, seed, pus: false, rules: { obs: l }, bots: [2, 2] });
    for (let n = 0; n < 7200 && q.ph !== "end"; n++) { P.step(q, DT, NIX); const on = q.ph === "play" && uhr(q).z.b.on; if (on) zeit += DT; for (const e of q.ev.splice(0)) if (on && ["kick", "head", "poke", "squash", "smash"].includes(e.t)) kontakte++; }
  }
  assert.ok(zeit > 40, "Pausen: " + zeit.toFixed(0)); assert.ok(kontakte / zeit * 60 > 30, "Kontakte je Minute Pause: " + (kontakte / zeit * 60).toFixed(0));
});

test("Zufällige Rollback-Prüfung über mehrere Pausen, späte Eingaben ergeben bitgleich dasselbe Spiel", () => {
  for (const l of LAGEN) for (const seed of [101, 202, 303]) {
    const c = { chars: ["kalle", "yuki"], arena: "station", rules: { obs: l } }, r = rolle(c, 1500, seed);   // 25 s: erste und zweite Pause
    assert.ok(r.rollbacks > 40); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll);
    const a = spiele(c, 1500, seed, { pruefe: st => { assert.ok(fixOk(st, J(st), [], {}), "gilt als Korrektur"); } }); assert.equal(a.hash, spiele(c, 1500, seed, { json: true }).hash);
    const st = a.st, h = RB.hashState(st), z = uhr(st).z; z.t0 += 0.01; assert.notEqual(RB.hashState(st), h, "Prüfsumme kennt die Uhr");
  }
});
