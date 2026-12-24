// Regeln der Geister: Takt, Griff, Tragen, Abklatschen, beide Seiten gleich, nichts klemmt, Supers frei, Rollback mit Griffen
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prng, rolle, spiele } from "../../../../tests/lib/inhalte.mjs";
import { DEFAULT_RULES, fireSuper, newMatch, step } from "../../../core/physics.js";
import { ballEnv, ballPath } from "../../../core/bot/world.js";
import { G, STEP, W } from "../../../content/config.js";
import daten from "./daten.js";

const NIX = [{}, {}], DUR = daten.layouts.map(l => l.items[0].dur), Z = st => st.ix.arena;
/** Spiel ohne Zufall, Spieler stehen in den Toren */
const spiel = (obs, mehr = {}) => { const st = newMatch({ chars: ["kalle", "kalle"], arena: "schloss", dur: 90, seed: 5, pus: false, rules: { ...DEFAULT_RULES, obs }, ...mehr }); Object.assign(st, { ph: "play", pt: 0 }); st.p[0].x = 60; st.p[1].x = W - 60; return st; };
/** Ball ruht bis zur Taktzeit t an (x, y) */
const bis = (st, t, x = W / 2, y = 120) => { while (st.el < t) { Object.assign(st.b, { x, y, vx: 0, vy: 0, tch: 1 }); step(st, STEP, NIX); } };
const lauf = (st, s, fn = () => {}) => { for (let n = 0; n < s / STEP && st.ph === "play"; n++) { step(st, STEP, NIX); if (fn(st, n) === false) return; } };
const traegt = st => Z(st).wer >= 0 && Z(st).los < 0;
const PLATZ = daten.layouts.map((l, i) => { const o = spiel(i).obs[0]; assert.ok(o.y === l.items[0].y); return o; });

test("die Tragebahn der Zeichnung ist die der Mechanik", () => {
  const nur = f => /function bahn\([\s\S]*?\n}\n/.exec(readFileSync(new URL(f, import.meta.url), "utf8"))[0];
  assert.equal(nur("bild.js").replaceAll("smooth(", "weich("), nur("mechanik.js"));   // dieselbe Stufe (layers.js), nur anders genannt
});

test("Takt: vor 4,6 s und nach 7 s greift keiner zu, danach höchstens einmal je Auftritt; Tragen dauert nie länger als vorgesehen", () => {
  PLATZ.forEach((o, i) => {
    for (const [t, soll] of [[3, false], [4.4, false], [4.7, true], [6.9, true], [7.05, false], [12.2, true]]) {
      const st = spiel(i); bis(st, t); Object.assign(st.b, { x: o.x, y: o.y }); step(st, STEP, NIX); step(st, STEP, NIX); assert.equal(traegt(st), soll, `Layout ${i + 1} bei ${t} s`);
    }
    const st = spiel(i); bis(st, 4.7); let griffe = 0, vor = false, zeit = 0, laengste = 0;
    for (let n = 0; n < 2.2 / STEP; n++) { if (!traegt(st)) Object.assign(st.b, { x: o.x, y: o.y, vx: 0, vy: 0, tch: 1 }); step(st, STEP, NIX); const j = traegt(st); if (j && !vor) griffe++; zeit = j ? zeit + STEP : 0; laengste = Math.max(laengste, zeit); vor = j; }
    assert.equal(griffe, 1); assert.ok(laengste <= DUR[i] + 2 * STEP, `getragen ${laengste}`);
  });
});

test("Zustand je Layout: Ein Griff, der zu keinem Geist gehört, wird verworfen", () => {
  for (const obs of ["off", 0, 1, 2]) for (const wer of [0, 1, 2, 2.5, 3]) for (const bots of [undefined, [2, 2]]) {
    const st = spiel(obs, { bots }); bis(st, 4); Object.assign(st.b, { x: 500, y: 300 }); Object.assign(Z(st), { wer, nr: 0, ab: st.el, x: 500, y: 300, los: -1 });
    const da = !!st.obs[wer], wo = `Layout ${obs}, wer ${wer}`; if (bots) ballPath(ballEnv(st), { ...st.b }, 1);
    step(st, STEP, NIX); if (!da && st.obs.length) assert.equal(Z(st).wer, -1, wo);
    lauf(st, 2, s => assert.ok([s.b.x, s.b.y, s.b.vx, s.b.vy].every(Number.isFinite), wo));
  }
});

test("Ziele: Graf in Flugrichtung (lahmer Ball: Angriff des letzten Berührers), Zwillinge zur anderen Seite, Kinder nach oben", () => {
  const ablage = (i, ball) => { const st = spiel(i), o = st.obs[ball.wer || 0]; bis(st, 4.7); Object.assign(st.b, { x: o.x, y: o.y, tch: 1, ...ball.b }); lauf(st, 3, s => !(Z(s).los >= 0)); assert.equal(Z(st).klatsch, 0); return { dx: st.b.x - W / 2, y: st.b.y, vx: st.b.vx }; };
  assert.ok(ablage(0, { b: { vx: 300 } }).dx > 270 && ablage(0, { b: { vx: -300 } }).dx < -270);
  assert.ok(ablage(0, { b: { vx: -10, lt: 0 } }).dx > 270 && ablage(0, { b: { vx: 10, lt: 1 } }).dx < -270); assert.ok(Math.abs(ablage(0, { b: { vx: 0, lt: -1 } }).dx) < 1);
  for (const wer of [0, 1]) { const s = wer ? 1 : -1, q = ablage(1, { wer, b: { vx: s * -200 } }); assert.ok(q.dx * s > 200 && q.vx * s > 0, "Zwillinge: drüben, nach außen"); const h = ablage(2, { wer }); assert.ok(h.y < 340 && h.vx * s > 0, "Kinder: oben, zur Mitte"); }
});

test("Abklatschen: ein Treffer löst den Ball sofort, er fliegt vom Spieler weg", () => {
  const st = spiel(0); bis(st, 4.7); Object.assign(st.b, { x: W / 2, y: PLATZ[0].y, vx: 200, tch: 1 }); lauf(st, 0.4); assert.ok(traegt(st));
  Object.assign(st.p[1], { x: st.b.x + 95, y: st.b.y, vx: -300, vy: 0, onG: false }); lauf(st, 0.5, s => traegt(s));
  assert.equal(Z(st).klatsch, 1); assert.ok(st.b.vx < 0, "Ball prallt am Kopf zurück"); const x = st.b.x; lauf(st, 0.1); assert.ok(st.b.x < x - 10 && !traegt(st), "kein zweiter Griff");
});

test("gespiegelter Start, gespiegelte Bahn, auch mit Griff", () => {
  const r = prng(3); let griffe = 0;
  for (let i = 0; i < 3; i++) for (let k = 0; k < 40; k++) {
    const o = PLATZ[i], x = o.x + (r() - 0.5) * 240, y = o.y + (r() - 0.5) * 160 - 30, vx = (r() - 0.5) * 700, vy = (r() - 0.6) * 500, lt = k % 3 - 1;
    const [a, b] = [0, 1].map(s => { const st = spiel(i); bis(st, 4.65); Object.assign(st.b, { x: s ? W - x : x, y, vx: s ? -vx : vx, vy, lt: lt < 0 ? -1 : s ? 1 - lt : lt, tch: 1 }); return st; }), rng = a.rng;
    for (let n = 0; n < 480 && a.ph === "play" && b.ph === "play" && a.rng === rng && b.rng === rng; n++) { step(a, STEP, NIX); step(b, STEP, NIX); assert.ok(Math.abs(a.b.x - (W - b.b.x)) < 0.01 && Math.abs(a.b.y - b.b.y) < 0.01, `Layout ${i + 1}, Start ${k}`); }
    griffe += Z(a).wer >= 0;
  }
  assert.ok(griffe > 40, `genug Griffe geprüft (${griffe})`);
});

test("im Spiel klemmt nichts: kurz getragen, Ball nie lange am selben Fleck, kein Sprung außer am Geist", () => {
  for (const obs of [0, 1, 2]) for (const seed of [1, 2, 3, 4]) {
    const st = newMatch({ chars: ["max", "nala"], arena: "schloss", dur: 60, seed, golden: false, rules: { ...DEFAULT_RULES, obs }, bots: [2, 2] });
    let x = 0, y = 0, still = 0, zeit = 0, griffe = 0, vor = false;
    while (st.ph !== "end") {
      step(st, STEP, NIX); st.ev.length = 0; if (st.ph !== "play") { still = zeit = 0; vor = false; continue; }
      if (Math.hypot(st.b.x - x, st.b.y - y) > 40) { x = st.b.x; y = st.b.y; still = 0; } else still += STEP; assert.ok(still < 3.2, `Layout ${obs + 1}, Spiel ${seed}: Ball liegt ${still.toFixed(1)} s bei ${x.toFixed(0)}, ${y.toFixed(0)}`);
      const j = traegt(st); griffe += j && !vor; zeit = j ? zeit + STEP : 0; vor = j; assert.ok(zeit <= DUR[obs] + 2 * STEP);
    }
    assert.ok(griffe <= 8, "höchstens ein Griff je Auftritt");
  }
});

test("der Ball bleibt nirgends liegen: auf Truhe, Latten und in den Ecken rollt er herunter, auch während die Geister draußen sind", () => {
  for (const i of [0, 1, 2]) for (const ab of [0, 4.4]) for (let x = 24; x < W; x += 37) {
    const st = spiel(i), truhe = st.obs.find(o => o.t === "plat"); bis(st, ab);
    Object.assign(st.b, { x, y: truhe && Math.abs(x - truhe.x) < truhe.w / 2 + 20 ? truhe.y - st.b.r : 440, vx: 0, vy: 0, tch: 1 }); let ruht = 0;
    lauf(st, 6, ({ b }) => { ruht = b.y < G - b.r - 6 && Math.hypot(b.vx, b.vy) < 25 ? ruht + STEP : 0; assert.ok(ruht < 1, `Layout ${i + 1}, ab ${ab} s, Start ${x}: ruht bei ${b.x | 0}, ${b.y | 0}`); });
    assert.ok(st.ph !== "play" || Math.min(st.b.x, W - st.b.x) > 100, `Layout ${i + 1}, Start ${x}: hängt am Tor`);
  }
});

test("Supers fliegen unbehelligt durch den Fangkreis und lösen einen getragenen Ball", () => {
  for (const i of [0, 1, 2]) {
    const bahn = obs => { const st = spiel(obs); bis(st, 5); Object.assign(st.p[0], { x: W / 2 - 420 }); Object.assign(st.b, { x: W / 2 - 340, y: PLATZ[i].y, vx: 0, vy: 0 }); fireSuper(st, st.p[0], "rocket"); const l = []; lauf(st, 0.8, s => { if (!s.b.fx) return false; l.push([s.b.x, s.b.y]); return true; }); return { l, z: Z(st) }; };
    const mit = bahn(i), ohne = bahn("off"); assert.ok(mit.l.length > 20); assert.deepEqual(mit.l, ohne.l.slice(0, mit.l.length)); assert.equal(mit.z.wer, -1);
  }
  const st = spiel(0); bis(st, 4.7); Object.assign(st.b, { x: W / 2, y: PLATZ[0].y, vx: 200, tch: 1 }); lauf(st, 0.1); assert.ok(traegt(st)); fireSuper(st, st.p[0], "rocket"); lauf(st, 0.05); assert.ok(!traegt(st) && st.b.fx);
});

test("Tor: wer trägt, lässt los und geht heim, der nächste Anstoß beginnt von vorn", () => {
  const st = spiel(0); bis(st, 4.7); Object.assign(st.b, { x: W / 2, y: PLATZ[0].y, vx: 200, tch: 1 }); lauf(st, 0.3); assert.ok(traegt(st)); Object.assign(st, { ph: "goal", pt: 0.5 });
  step(st, STEP, NIX); assert.ok(!traegt(st) && Z(st).aus > 0); for (let n = 0; n < 1 / STEP; n++) step(st, STEP, NIX); assert.equal(Z(st).seit, -1);
});

test("Computer sieht Griff und Ablage voraus: Vorhersage und Spiel treffen denselben Ort", () => {
  PLATZ.forEach((o, i) => {
    const st = spiel(i); bis(st, 4.65); Object.assign(st.b, { x: o.x, y: o.y - 150, vx: i ? 0 : 60, vy: 60, tch: 1 }); step(st, STEP, NIX);
    const el = st.el, P = ballPath(ballEnv(st), { ...st.b }, 1.6, STEP), q = P.pts.at(-1); assert.ok(q, "Bahn"); lauf(st, q.t); assert.ok(Z(st).wer >= 0, "gegriffen"); assert.ok(Math.abs(st.el - el - q.t) < 0.02);
    assert.ok(Math.hypot(st.b.x - q.x, st.b.y - q.y) < 45, `Layout ${i + 1}: vorausgesagt ${q.x.toFixed(0)}, ${q.y.toFixed(0)}, gespielt ${st.b.x.toFixed(0)}, ${st.b.y.toFixed(0)}`);
  });
});

test("Rollback mit späten Eingaben: gleiches Spiel, auch wenn ein Geist zugreift (zufällige Spiele)", () => {
  [[6, 15, 45], [5, 28, 52], [3, 11, 45]].forEach((seeds, obs) => {
    let griffe = 0;
    for (const seed of seeds) {
      const c = { chars: ["tank", "bolt"], arena: "schloss", rules: { obs } }; spiele(c, 900, seed, { pruefe: st => { griffe += Z(st).nr >= 0; } });
      const r = rolle(c, 900, seed); assert.ok(r.rollbacks > 20); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll);
    }
    assert.ok(griffe > 0, `Layout ${obs + 1}: in den Spielen kommt ein Griff vor`);
  });
});

test("Zeichnung: jede Phase beider Grafikstufen läuft mit endlichen Werten und räumt den Canvas auf (auch die Übergabe der Zwillinge)", async () => {
  const WERTE = { globalAlpha: 1, globalCompositeOperation: "source-over" }; let tief = 0;
  const zahl = (n, a) => a.forEach(v => { assert.ok(v !== undefined && (typeof v !== "number" || Number.isFinite(v)), `${n}(${a})`); });
  const canvas = () => { const cv = { width: 1, height: 1 }, lager = [], w = { ...WERTE }, strich = { d: [] }; cv.getContext = () => c; const c = new Proxy(w, {
    get: (o, k) => (k in o ? o[k] : k === "canvas" ? cv : (...a) => {
      if (k === "save") { lager.push([{ ...o }, strich.d]); tief++; } else if (k === "restore") { const [q, d] = lager.pop(); Object.assign(o, q); strich.d = d; tief--; } else if (k === "setLineDash") strich.d = a[0]; else zahl(k, a);
      return { addColorStop: (...q) => zahl("addColorStop", q) }; }),
    set: (o, k, v) => { if (typeof v === "number") zahl(k, [v]); o[k] = v; return true; } }); return { cv, c, strich }; };
  const vorher = globalThis.document; globalThis.document = { createElement: () => canvas().cv, documentElement: { classList: { toggle() {} } } };   // motion.js setzt dort die Klasse für „Weniger Bewegung“
  try {
    const { default: bild } = await import("./bild.js"), { FT } = await import("../../zeichnen.js"), nix = () => {}, a = bild({ pitch: nix, fieldLines: nix, front: nix, srand: nix, FT }), { c, strich } = canvas(), da = new Set();
    a.bg(c, { x0: -200, x1: W + 200, y0: -300, y1: 760 });
    for (let i = 0; i < 3; i++) for (const seite of i ? [0, 1] : [0]) for (const tor of [false, true]) {
      const st = spiel(i), o = st.obs[seite]; bis(st, 3); Object.assign(st.b, { x: o.x, y: o.y, tch: 1 });
      for (let n = 0; n < 4.6 / STEP; n++) {
        if (!(Z(st).nr >= 0) && !(tor && st.el > 5)) Object.assign(st.b, { x: o.x + (st.el < 4.8 ? 200 : 0), y: o.y - 100 * (st.el < 4.8), vx: 0, vy: 0, tch: 1 });
        if (tor && st.el > 5.2 && st.ph === "play") Object.assign(st, { ph: "goal", pt: 3 });
        step(st, STEP, NIX); if (n % 9) continue; da.add(traegt(st) ? "trag" : Z(st).aus >= 0 ? "tor" : "frei");
        for (const [teil, calm] of [["mid", false], ["lite", true]]) {
          const g = Z(st).aus >= 0 ? st.el - Z(st).aus : 9, s = { st, view: st, z: Z(st), el: st.el, t: st.el, goalT: g, goalI: seite, calm, top: calm ? 80 : 20, x0: 0, x1: W, y0: -200, hi: !calm, farben: daten.farben };
          a[teil](c, s); for (const q of st.obs) assert.equal(a.obs(c, q, q, s.t, s.el, s), true); a.air(c, s);
          assert.equal(tief, 0); assert.deepEqual([c.globalAlpha, c.globalCompositeOperation, strich.d.length], [1, "source-over", 0]);
        }
      }
      for (const q of st.obs) a.obs(c, q, q, 0, 0, { farben: daten.farben, goalT: 9, calm: true, hi: true });   // kleine Karte, ohne Spielstand
    }
    assert.deepEqual([...da].sort(), ["frei", "tor", "trag"]);
  } finally { globalThis.document = vorher; }
});

test("bild.js zeigt die Geister nach demselben Takt wie die Mechanik", () => {
  const lies = f => readFileSync(new URL(f, import.meta.url), "utf8"), a = lies("mechanik.js"), b = lies("bild.js"), wert = (s, n) => s.match(new RegExp(`\\b${n}(?: =|:) ([\\d.]+)`))?.[1];
  for (const [n, m] of [["per", "TAKT"], ["da", "DA"], ["heim", "HEIM"]]) { assert.ok(wert(a, m), m); assert.equal(wert(b, n), wert(a, m), n); }
  assert.equal(b.match(/kerzen: \[.*?([\d.]+)\]/)[1], wert(a, "WARN"), "das Bild rappelt mit der letzten Kerze");
});
