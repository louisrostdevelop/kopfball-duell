// Winterdorf: Fäustling und Schneehaufen, Layouts, Spiegelung, Bot, Rollback mit Ball in der Hand, Korrektur, Power-ups
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rolle } from "../../../../tests/lib/inhalte.mjs";
const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), LY = await import("../../../content/layouts.js");
const RB = await import("../../../core/rollback.js"), { gameTick } = await import("../../../core/rbgame.js"), { fixOk } = await import("../../../core/rbfix.js");
const { WEIGHT } = await import("../../../core/sim/rules.js");
const { ballEnv, ballPath } = await import("../../../core/bot/world.js"), { portalSpots } = await import("../../../core/sim/powerups.js");
const { W, G } = C, DT = C.STEP, J = o => JSON.parse(JSON.stringify(o)), LAY = [0, 1, 2], NIX = [{}, {}];
const HAND = "winterdorf-hand", HAUFEN = "winterdorf-haufen", WURF = "winterdorf-wurf", WINKT = "winterdorf-winkt";
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647, neu = o => P.newMatch({ chars: ["kalle", "yuki"], arena: "winterdorf", dur: 90, seed: 5, ...o });

function setup(li, f = {}) { const st = neu({ pus: false, golden: false, rules: { obs: li } }); st.ph = "play"; st.pt = 0; Object.assign(st.b, { x: W / 2, y: 60, vx: 0, vy: 0 }, f); return st; }
/** k Schritte mit Spielern am Rand */
const run = (st, k, each = () => {}) => { const evs = []; for (let n = 0; n < k; n++) { st.p[0].x = 60; st.p[1].x = W - 60; P.step(st, DT, NIX); evs.push(...st.ev.splice(0)); if (each(n) === false) break; } return evs; };
const wie = (evs, k) => evs.filter(e => e.k === k).length, parken = st => Object.assign(st.b, { x: 300, y: G - 24, vx: 0, vy: 0 });
/** bis der Fäustling im Feld ist, der Ball liegt abseits */
const bisDa = st => { parken(st); run(st, 1200, () => { parken(st); return st.obs[0].z.ph !== "da"; }); assert.equal(st.obs[0].z.ph, "da"); };

test("drei Layouts nach den Design-Regeln (sichtbar, Torraum und Startplätze frei), spiegelgleich gebaut", () => {
  for (const li of LAY) {
    for (const it of LY.layoutsFor("winterdorf")[li].items) {
      const halb = it.t === HAND ? it.r : it.w / 2; assert.ok(it.dx + halb <= 520, "Torraum");
      if (it.t === HAND) { assert.ok(it.hoehe - it.r >= 230, "zu hoch"); assert.ok(it.hoehe + it.r < G - 200, "über den Köpfen"); }
      else assert.ok(!it.dx || Math.abs(it.dx - 330) >= halb + 40, "Startplatz");
    }
    const obs = LY.buildObstacles("winterdorf", li); assert.equal(obs[0].t, HAND);
    for (const o of obs) assert.ok(obs.some(q => q.t === o.t && q.w === o.w && q.r === o.r && Math.abs(q.cx + o.cx - W) < 1e-6));
  }
});

test("Fäustling: ruht bis zum Anpfiff, winkt 1,6 s vorher, fängt nur im Feld, beginnt nach jedem Anstoß neu", () => {
  const st = neu({ pus: false, rules: { obs: 0 } }), z = st.obs[0].z;
  assert.ok(265 - st.obs[0].y >= st.obs[0].r + 24 + 10, "Anstoßpunkt frei");
  while (st.ph === "cd") { P.step(st, DT, NIX); assert.equal(z.ph, "ruhe"); }
  st.ev.length = 0; const seq = []; let tw = 0;
  const evs = run(st, 1200, () => { parken(st); if (seq.at(-1) !== z.ph) seq.push(z.ph); if (z.ph === "winkt") tw += DT; assert.ok(z.k >= 0 && z.k <= 1); });
  assert.deepEqual(seq.slice(0, 5), ["ruhe", "winkt", "da", "weg", "ruhe"]); assert.equal(wie(evs, WINKT), 1); assert.ok(Math.abs(tw - 1.6) < 0.03, "Ankündigung " + tw.toFixed(2));
  // Tor, während er im Feld ist: zieht sich zurück, ohne zu springen
  bisDa(st); st.ph = "goal"; st.pt = 2; const weg = []; run(st, 80, () => { weg.push(z.k); }); assert.equal(z.ph, "ruhe"); assert.ok(weg.filter(k => k > 0 && k < 1).length > 40);
  P.kickoff(st); st.ph = "ko"; st.pt = 1; P.step(st, DT, NIX); assert.equal(z.ruht, 1); while (st.ph === "ko") P.step(st, DT, NIX);
  P.step(st, DT, NIX); assert.ok(st.el - z.takt < 0.02 && !z.ruht);
  // solange er nur winkt, fliegt der Ball durch
  const q = setup(0); run(q, 400); Object.assign(q.b, { x: W / 2 - 200, y: 260, vx: 900, vy: -100 }); assert.equal(wie(run(q, 40), HAND), 0); assert.ok(q.b.x > W / 2);
});

test("Fäustling: fängt, hält 0,6 s unberührbar, wirft auf die Seite zurück, von der der Ball kam; dann Sperre", () => {
  for (const d of [-1, 1]) for (const zeitblase of [0, 1]) {
    const st = setup(0); bisDa(st); const o = st.obs[0]; if (zeitblase) st.slow2 = [5, 5];
    Object.assign(st.b, { x: o.x + d * 160, y: 250, vx: -d * 900, vy: -60 }); let held = 0, vx = 0, seite = 0;
    const evs = run(st, 360, () => { if (st.b.wdH) { held += DT; assert.ok(st.b.x === o.x && st.b.y === o.hoehe); st.p[0].x = o.x; if (o.z.ph === "haelt") seite = o.z.seite; } else if (held && !vx) vx = st.b.vx; });
    assert.deepEqual(evs.filter(e => e.k === HAND || e.k === WURF).map(e => e.k), [HAND, WURF]);
    assert.ok(Math.abs(held - 0.6) < 0.02, "Halt " + held); assert.equal(Math.sign(vx), d); assert.equal(seite, d);
  }
  const st = setup(0); bisDa(st); const o = st.obs[0]; Object.assign(st.b, { x: o.x - 40, y: o.hoehe, vx: 300, vy: 0 });
  let x = 0; run(st, 400, () => { if (st.b.wdH === 0 && st.b.vy > 0 && st.b.y > G - 90 && !x) x = st.b.x; });
  assert.ok(Math.abs(x - (W / 2 - 300)) < 90, `landet bei ${x.toFixed(0)}`);
});

test("Spezialschuss fliegt durch Fäustling und Schnee; ein Portal nimmt den Ball aus der Hand", () => {
  const st = setup(0); bisDa(st); const o = st.obs[0];
  Object.assign(st.b, { x: o.x - 100, y: o.hoehe, vx: 1400, vy: 0, fx: "fire", fxT: 0, fxO: 0 }); assert.equal(wie(run(st, 20), HAND), 0);
  const q = setup(0); bisDa(q); Object.assign(q.b, { x: o.x - 30, y: o.hoehe, vx: 100, vy: 0 }); run(q, 5); assert.ok(q.b.wdH);
  q.portal = { t: 6, i: 0, ax: q.b.x, ay: q.b.y, bx: 500, by: 300 }; run(q, 3); assert.ok(!q.b.wdH && q.b.x < 600);
});

test("Schneehaufen: bremst flache Bälle stark, gibt sie frei, lässt keinen liegen; Schuss aus dem Schnee bleibt schnell", () => {
  const frei = setup("off");
  for (const v of [500, 900, 1500]) {
    const st = setup(0), o = st.obs.find(q => q.t === HAUFEN && q.x > W / 2), at = { x: o.x - o.w / 2 - 40, y: G - 24, vx: v, vy: 0 };
    Object.assign(st.b, at); Object.assign(frei.b, at); let raus = 0, ohne = 0;
    const evs = run(st, 400, () => { if (st.b.x > o.x + o.w / 2) raus = st.b.vx; return !raus; }); run(frei, 400, () => { if (frei.b.x > o.x + o.w / 2) ohne = frei.b.vx; return !ohne; });
    assert.ok(raus > 60 && raus < ohne * 0.6, `${v}: ${raus.toFixed(0)} statt ${ohne.toFixed(0)}`); assert.equal(wie(evs, HAUFEN), 1);
  }
  for (const li of LAY) for (const dx of [-60, -1, 0, 1, 60]) { const st = setup(li), o = st.obs.find(q => q.t === HAUFEN); Object.assign(st.b, { x: o.x + dx, y: G - 24, vx: dx ? 0 : 5, vy: 0 }); run(st, 300); assert.ok(Math.abs(st.b.x - o.x) > o.w / 2 - 5, `${li} ${dx}: ${(st.b.x - o.x).toFixed(0)}`); }
  const st = setup(0), o = st.obs.find(q => q.t === HAUFEN && q.x > W / 2); Object.assign(st.b, { x: o.x - 30, y: G - 24, vx: 400, vy: 0 }); run(st, 3); st.b.vx = 1200; run(st, 6); assert.ok(st.b.vx > 1150, "" + st.b.vx);
});

test("Köpfe laufen durch den Schnee und unter dem Fäustling durch wie auf freiem Feld", () => {
  const go = li => { const st = setup(li), xs = []; for (let k = 0; k < 260; k++) { Object.assign(st.b, { x: 200, y: 100, vx: 0, vy: 0 }); P.step(st, DT, [{ r: true, j: k % 90 < 20 }, {}]); xs.push([st.p[0].x, st.p[0].y]); } return xs; };
  const f = go("off"); for (const li of LAY) assert.deepEqual(go(li), f);
});

test("Bot: seine Ballvorhersage kennt Fang, Wurf und Schnee (gleiche Bahn wie im Spiel)", () => {
  let fang = 0, schnee = 0;
  for (const [li, dx, y, vx, vy] of [[0, -200, 320, 500, -300], [0, -500, 600, 1100, 0], [1, 10, 300, 0, 0], [2, -430, 320, 500, -300], [2, 300, 600, 900, -50]]) for (const warte of [0, 1]) {
    const st = setup(li); if (warte) bisDa(st); else run(st, 4);
    Object.assign(st.b, { x: W / 2 + dx, y, vx, vy, spin: 0 });
    const h = RB.hashState(st), way = ballPath(ballEnv(st), st.b, 3, DT).pts; assert.equal(RB.hashState(st), h);
    let off = 0, weg = false; const evs = run(st, 360, n => { if (way[n] && !(weg = weg || Math.abs(st.b.x - W / 2) > 600)) off = Math.max(off, Math.hypot(way[n].x - st.b.x, way[n].y - st.b.y)); });
    fang += wie(evs, WURF); schnee += wie(evs, HAUFEN); assert.ok(off < 3, `${li} ${dx} ${warte}: ${off.toFixed(2)} px daneben`);
  }
  assert.ok(fang >= 2 && schnee >= 2, `${fang} ${schnee}`);
});

test("Fairness: gespiegeltes Spiel läuft genau gespiegelt, auch Fang, Wurf und Schnee", () => {
  const r = rnd(5); let fang = 0, schnee = 0;
  for (const li of LAY) for (let g = 0; g < 8; g++) {
    const [a, b] = [0, 1].map(m => { const st = P.newMatch({ chars: ["kalle", "kalle"], arena: "winterdorf", dur: 90, pus: false, golden: false, rules: { obs: li, supers: false }, seed: 5 }); Object.assign(st.b, { vx: m ? -30 : 30 }); st.ph = "play"; st.pt = 0; return st; }); let l = {}, q = {};
    for (let n = 0; n < 1800 && a.ph === "play" && b.ph === "play"; n++) {
      if (n % 20 === 0) [l, q] = [0, 1].map(() => { const z = r(); return { l: z < 0.4, r: z > 0.6, j: r() < 0.4, k: r() < 0.4 }; });
      if (n % 400 === 399) { const x = 150 + r() * 200, y = 200 + r() * 150, v = 500 + r() * 700; [a, b].forEach((s, m) => { if (!s.b.wdH) Object.assign(s.b, { x: m ? W / 2 + x : W / 2 - x, y, vx: m ? -v : v, vy: -200 }); }); }
      const flip = c => ({ ...c, l: c.r, r: c.l }), z = a.rng; P.step(a, DT, [l, q]); P.step(b, DT, [flip(q), flip(l)]); if (a.rng !== z) break;
      fang += wie(a.ev, WURF); schnee += wie(a.ev, HAUFEN); a.ev.length = b.ev.length = 0;
      const off = Math.max(Math.abs(a.b.x + b.b.x - W), Math.abs(a.b.y - b.b.y), Math.abs(a.p[0].x + b.p[1].x - W), Math.abs(a.p[1].y - b.p[0].y)); assert.ok(off <= 0.01, `${li}/${g} Schritt ${n}: ${off.toFixed(3)} px`);
      const zwei = li === 2; a.obs.forEach((o, i) => { if (o.t !== HAND) return; const s = b.obs[zwei ? 1 - i : i].z; assert.equal(o.z.takt, s.takt); assert.equal(o.z.fang, s.fang); assert.equal(o.z.seite + s.seite, 0); });
    }
  }
  assert.ok(fang >= 5 && schnee >= 10, `Würfe ${fang}, Schnee ${schnee}`);
});

test("Kopie und Neurechnen: ab jedem Takt derselbe Stand, auch mit Ball in der Hand; Prüfsumme kennt die Merker", () => {
  for (const li of LAY) {
    const st = P.newMatch({ chars: ["kalle", "nala"], arena: "winterdorf", dur: 60, pus: true, rules: { obs: li }, seed: 41, bots: [2, 2] }), saves = []; let halt = 0;
    for (let f = 0; f < 3600; f++) { if (f % 200 === 0 || (st.b.wdH && halt++ % 20 === 0)) saves.push([f, RB.clone(st)]); gameTick(st, [0, 0]); saves.forEach(s => { if (f + 1 === s[0] + 100) s[2] = RB.hashState(st); }); }
    assert.ok(halt > 0, "Ball war in der Hand");
    for (const [f, s, want] of saves) if (want) { for (let k = 0; k < 100; k++) gameTick(s, [0, 0]); assert.equal(RB.hashState(s), want, `Layout ${li} Takt ${f}`); }
  }
  const st = setup(0); bisDa(st); Object.assign(st.b, { x: W / 2 - 20, y: 292, vx: 50 }); run(st, 4); const h = RB.hashState(st); assert.ok(st.b.wdH);
  for (const f of [s => { s.obs[0].z.takt += 1; }, s => { s.obs[0].z.fang -= 0.1; }, s => { s.obs[0].z.ph = "da"; }, s => { s.b.wdT -= 0.1; }, s => { s.b.wdD *= -1; }, s => { s.b.wdS = 300; }]) { const c = RB.clone(st); f(c); assert.notEqual(RB.hashState(c), h); }
});

test("Rollback: zufällige Spiele mit später Eingabe bleiben auf beiden Geräten gleich", () => {
  for (const obs of LAY) for (const seed of [7, 512, 90210]) { const r = rolle({ chars: ["nala", "tank"], arena: "winterdorf", rules: { obs } }, 1500, seed); assert.ok(r.rollbacks > 30); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); }
});

test("Der Ball bleibt nie liegen: nicht in der Luft, nicht im Schnee, egal wo er herunterkommt", () => {
  try {
    for (const obs of LAY) for (const field of [1, 0.82, 1.18]) for (let k = 0; k <= 16; k++) for (const vx of [0, 300]) {
      const st = neu({ dur: 300, pus: false, golden: false, rules: { obs, field } }), b = st.b, B = C.W; Object.assign(st, { ph: "play", pt: 0 });
      Object.assign(b, { x: 150 + (B - 300) * k / 16, y: 200, vx: k % 2 ? vx : -vx, vy: 0 }); let x = b.x, y = b.y, still = 0;
      for (let n = 0; n < 60 * 9 && st.ph === "play"; n++) {
        st.p.forEach((p, i) => Object.assign(p, { x: i ? B - 60 : 60, y: -600, vy: 0 })); P.tick(st, NIX); st.ev.length = 0;   // niemand hilft nach
        const schnee = st.obs.some(o => o.t === HAUFEN && Math.abs(b.x - o.x) < o.w / 2 - 4);
        if (Math.hypot(b.x - x, b.y - y) > 40 || b.y + b.r > G - 6 && !schnee) { x = b.x; y = b.y; still = 0; } else still += 1 / 60;   // (auf freiem Eis kommt jeder an ihn heran)
        assert.ok(still < 1.8, `Layout ${obs + 1}, Feld ${field}: liegt bei ${b.x.toFixed(0)}, ${b.y.toFixed(0)}`);
      }
    }
  } finally { C.setFieldW(C.W0); }
});

test("Korrektur: ehrliche Stände (auch zeitversetzt) gehen durch, Erfundenes nicht; unmögliche Merker am Ball schaden nicht", () => {
  const why = (a, b) => { const w = []; return fixOk(a, b, [], { why: w }) ? "ok" : w.join(","); }, st = setup(0); bisDa(st); const own = J(st); assert.equal(why(own, J(own)), "ok");
  for (const fn of [z => { z.hand = 0; }, z => { delete z.takt; }, z => { z.takt = -20; }, z => { z.fang = 1e5; }, z => { z.seite = 9; }, z => { z.ph = "x"; }, z => { z.k = 2; }]) { const f = J(own); fn(f.obs[0].z); assert.notEqual(why(own, f), "ok", String(fn)); }
  const f = J(own); f.obs[1].z = { fang: 1 }; assert.notEqual(why(own, f), "ok", "Zustand am Haufen");
  let n = 0;
  for (const li of LAY) {
    const m = P.newMatch({ chars: ["kalle", "tank"], arena: "winterdorf", dur: 30, golden: true, rules: { obs: li }, seed: 60 + li, bots: [2, 2] }), all = [];
    for (let k = 0; k < 2400 && m.ph !== "end"; k++) { gameTick(m, [0, 0]); if (k % 4 === 0) all.push(J(m)); }
    all.forEach((a, k) => { for (const d of [1, 5]) if (all[k + d]) for (const [p, q] of [[a, all[k + d]], [all[k + d], a]]) { n++; assert.ok(!["eigen", "bereich", "hindernisse"].includes(why(p, q)), `${li} ${p.el} ${q.el} ${why(p, q)}`); } });
  }
  assert.ok(n > 1000);
  for (const merker of [{ wdH: 1, wdT: 1e9, wdD: 1 }, { wdH: 1, wdT: "5", wdD: "x" }, { wdH: 1 }, { wdH: 7, wdT: -4, wdD: 9 }, { wdS: 1e9 }, { wdS: "a" }]) {
    const s = setup(0); bisDa(s); Object.assign(s.b, { x: s.obs[0].x, y: s.obs[0].hoehe, vx: 10 }, merker); let halt = 0, max = 0;
    run(s, 600, () => { halt = s.b.wdH ? halt + DT : 0; max = Math.max(max, halt); assert.ok(Number.isFinite(s.b.x) && Number.isFinite(s.b.vy)); }); assert.ok(max < 0.7, JSON.stringify(merker) + " hält " + max);
  }
});

test("Power-ups erscheinen, liegen nie im Fäustling; Portale stehen frei von ihm", () => {
  for (const li of LAY) for (const fair of [false, true]) {
    let n = 0;
    for (let s = 0; s < 8; s++) {
      const st = neu({ pus: true, fair, rules: { obs: li }, seed: 100 + s }); st.ph = "play";
      for (let k = 0; k < 40 / DT; k++) { P.step(st, DT, NIX); for (const e of st.ev.splice(0)) if (e.t === "puSpawn") { n++; for (const o of st.obs) if (o.t === HAND) assert.ok(Math.hypot(e.x - o.x, e.y - o.y) >= o.r + 36); } if (st.ph !== "play") { P.kickoff(st); st.ph = "play"; } }
      for (const i of [0, 1]) for (const [x, y] of portalSpots(st, i)) for (const o of st.obs) if (o.t === HAND) assert.ok(Math.hypot(x - o.x, y - o.y) > o.r + 24, `${li} Portal ${x.toFixed(0)},${y}`);
    }
    assert.ok(n >= 20, `${li} ${fair}: ${n}`);
  }
});

test("Fuzz: kein NaN, Ball nie im Boden, nie länger als der Halt in der Hand (auch andere Feldgrößen)", () => {
  const r = rnd(7);
  try {
    for (const li of LAY) for (const rules of [{}, { field: 0.82, floor: "ice" }, { field: 1.18, ball: 1.3, grav: 0.55 }]) {
      const st = P.newMatch({ chars: ["tank", "flummi"], arena: "winterdorf", dur: 300, pus: true, rules: { obs: li, pu: "many", ...rules }, seed: 3 }); st.ph = "play"; let a = {}, b = {}, halt = 0;
      for (let k = 0; k < 120 * 25; k++) {
        if (k % 6 === 0) [a, b] = [0, 1].map(() => ({ l: r() < 0.3, r: r() < 0.3, j: r() < 0.25, d: r() < 0.1, k: r() < 0.3, s: r() < 0.1 }));
        if (k % 900 === 0) st.p.forEach(p => { p.meter = 100; p.full = true; });
        P.step(st, DT, [a, b]); st.ev.length = 0; if (st.ph !== "play") { P.kickoff(st); st.ph = "play"; }
        halt = st.b.wdH ? halt + DT : 0; assert.ok(halt < 0.7, "Halt " + halt);
        assert.ok([st.b.x, st.b.y, st.b.vx, st.b.vy, ...st.p.flatMap(p => [p.x, p.y])].every(Number.isFinite) && st.b.y <= G + 5);
      }
    }
  } finally { C.setFieldW(C.W0); }
});

test("die gezeichnete Wurfbahn ist die des Balls: jede Feldbreite, Schwerkraft, Ballgröße und jedes Gewicht", async () => {
  const aus = async js => (await import("data:text/javascript,export default " + encodeURIComponent(js))).default;
  const bild = readFileSync(new URL("./bild.js", import.meta.url), "utf8"), ort = await aus(/const wurfort = (.*);/.exec(bild)[1]);
  const mech = readFileSync(new URL("./mechanik.js", import.meta.url), "utf8"), wert = (q, n) => new RegExp(`\\b${n}(?: =|:) ([\\d.]+)`).exec(q)[1];
  assert.equal(wert(bild, "WINKEN"), wert(/HAND = .*/.exec(mech)[0], "winkt")); assert.equal(wert(bild, "DA"), wert(/HAND = .*/.exec(mech)[0], "da"));
  for (const li of LAY) for (const [mod, rules] of [[null, {}], [null, { field: 0.82 }], [null, { field: 1.18, grav: 0.55 }], [null, { grav: 1.35 }], ["lowgrav", {}], ["bigball", { field: 0.82 }], [null, { weight: "light" }], [null, { weight: "heavy", ball: 1.4 }]]) for (const vx of [-300, 300]) {
    const st = neu({ pus: false, golden: false, mod, rules: { ...rules, obs: li } }), Wb = C.W; Object.assign(st, { ph: "play", pt: 0 });
    const tick = () => { st.p[0].x = 60; st.p[1].x = Wb - 60; P.step(st, DT, NIX); return st.ev.splice(0); }, b = st.b, o = st.obs[0], wo = `Layout ${li + 1}, ${mod}, ${JSON.stringify(rules)}, von ${vx}`;
    for (let n = 0; n < 1200 && o.z.ph !== "da"; n++) { Object.assign(b, { x: 300, y: G - b.r, vx: 0, vy: 0 }); tick(); }
    Object.assign(b, { x: o.x, y: o.hoehe, vx, vy: 0 }); let z = null;
    for (let n = 0; n < 200 && !tick().some(e => e.k === WURF); n++) if (o.z.ph === "haelt") z = { ...o.z, x: o.x, y: o.hoehe };
    assert.ok(z && b.vx * vx <= 0, wo); let t = 0;
    for (; t < 1.05 && b.y + b.r < G - 12; t += DT) { const [x, y] = ort(z, t); assert.ok(Math.abs(x - b.x) < 10 && Math.abs(y - b.y) < 10, `${wo}: nach ${t.toFixed(2)} s gezeichnet ${x | 0}, ${y | 0}, Ball ${b.x | 0}, ${b.y | 0}`); tick(); }
    assert.ok(t > 0.7, wo);
  }
  neu({});   // Feldbreite zurück
  assert.deepEqual(await aus(/SCHWER = ({.*?});/.exec(mech)[1]), { light: WEIGHT.light.grav, heavy: WEIGHT.heavy.grav });
});
