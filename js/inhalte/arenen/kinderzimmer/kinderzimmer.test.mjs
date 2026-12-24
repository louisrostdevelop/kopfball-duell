// Kinderzimmer: Regeln von Rinne und Zug, Anstoß, Fairness, Vorausrechnung des Bots, Klemmen, Rollback und Power-ups.
// Korrektur und Rahmen des Zustands prüft der Vertrag (tests/sim/inhalte.test.mjs)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prng, rolle } from "../../../../tests/lib/inhalte.mjs";
const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js"), L = await import("../../../content/layouts.js");
const { hashState } = await import("../../../core/rollback.js"), { ballEnv, ballPath } = await import("../../../core/bot/world.js");
const { MECHANIK } = await import("../../_erzeugt/mechanik.js"), { rinne: rinneAt, zug: fahrt, wagen: wagenAt, hoehe, RINNE, ZUG } = MECHANIK.arenen.kinderzimmer.lage;
const { G, STEP: DT } = C, AR = "kinderzimmer", NIX = [{}, {}], MID = () => C.W / 2;

const mk = (li, o = {}) => P.newMatch({ chars: ["kalle", "yuki"], arena: AR, dur: 90, pus: false, golden: false, seed: 5, ...o, rules: { obs: li, ...o.rules } });
const rinne = st => st.obs.find(o => o.t === "kinderzimmer-rinne"), zug = st => st.obs.find(o => o.t === "kinderzimmer-zug");
const lage = (o, t, i = 0) => { const f = fahrt(o, t); return { ...wagenAt(o, f, i), dir: f.dir, warn: f.warn }; };
/** Spiel läuft, Anpfiff ist t Sekunden her, erste Richtung sg; Köpfe stehen am Rand */
function lauf(li, t = 0, o = {}, sg = 1) {
  const st = mk(li, o); st.ph = "play"; st.pt = 0; st.puT = 999; P.step(st, DT, NIX); st.el = t;
  for (const q of st.obs) if (q.z) { q.z.t0 = 0; q.z.sg = sg; }
  st.p[0].x = 60; st.p[1].x = C.W - 60; st.ev.length = 0; return st;
}
/** n Schritte, Köpfe bleiben am Rand; jeder(n) === false bricht ab. Liefert die Ereignisse */
const frei = (st, n, jeder = () => {}) => { const evs = []; for (let k = 0; k < n; k++) { st.p[0].x = 60; st.p[1].x = C.W - 60; P.step(st, DT, NIX); evs.push(...st.ev.splice(0)); if (jeder(k) === false) break; } return evs; };
/** Spielzeit, zu der Wagen i auf der ersten Fahrt nach rechts vorn bei Abstand x zur Mitte ist */
const wann = (o, i, x) => { const q = { ...o, z: { ...o.z, hold: 0, t0: 0, sg: 1 } }; for (let t = 0; t < 40; t += DT) { const w = lage(q, t, i); if (w.da && w.tiefe === 0 && w.x >= MID() + x) return t; } return NaN; };
const wagenNr = (o, k) => o.ladung.indexOf(k);

test("Anzeige, Torraum, Anstoßpunkt: Rinne nie über y 230, Zug nie im Torraum, bei jedem Anpfiff fällt der Ball frei in die Mitte", () => {
  for (const field of [0.82, 1, 1.18]) for (const li of [0, 1, 2]) {
    const st = mk(li, { rules: { field } }), r = rinne(st), z = zug(st);
    if (r) assert.ok(r.hoch - r.w / 2 * Math.sin(r.amp) > 230 && Math.abs(r.x - MID()) < 1);
    if (z) {
      assert.ok(MID() + (z.lauf + ZUG.kurve) * 1.2 < C.W, "Strecke liegt im Feld");
      for (const sg of [1, -1]) { const q = { ...z, z: { ...z.z, hold: 0, t0: 0, sg } }; for (let t = 0; t < 30; t += 0.02) for (let i = 0; i < z.ladung.length; i++) { const w = lage(q, t, i); if (w.hart) assert.ok(Math.min(w.x, C.W - w.x) - ZUG.half > C.GOAL_W + 90, "Tor bleibt frei: " + w.x.toFixed(0)); } }
    }
  }
  for (const li of [0, 1]) for (const tor of [false, true]) {
    const st = mk(li); if (tor) { st.ph = "play"; st.pt = 0; frei(st, 900, () => { Object.assign(st.b, { x: 300, y: 200, vx: 0, vy: 0 }); }); Object.assign(st.b, { x: C.W - 90, y: 560, vx: 300, vy: 0 }); st.p[1].x = 900; for (let k = 0; k < 5; k++) P.step(st, DT, NIX); assert.equal(st.ph, "goal"); }
    while (st.ph !== "play") P.step(st, DT, NIX);
    let tief = 0; frei(st, 100, () => { tief = Math.max(tief, st.b.y); });
    assert.ok(tief > (li ? 500 : G - 40) && Math.abs(st.b.x - MID()) < 60, "fällt durch: " + tief.toFixed(0));
  }
});

test("Rinne: hält von oben und gibt Schwung zur tiefen Seite, lässt von unten durch, kippt im Wechsel nach Ansage", () => {
  const st = lauf(1, 3), o = rinne(st); let drauf = 0;
  Object.assign(st.b, { x: MID() - 60, y: 200, vx: 0, vy: 0 });
  frei(st, 200, () => { const a = o.z.a, y = o.hoch + (st.b.x - o.x) * Math.tan(a); if (Math.abs(st.b.x - o.x) < o.w / 2 - 5) { assert.ok(st.b.y < y, "nie von oben hindurch"); if (y - st.b.y < 28) drauf++; } return st.b.x < o.x + o.w / 2 + 10; });
  assert.ok(drauf > 10, "rollt darauf: " + drauf); assert.ok(st.b.vx > 300, "Schwung nach rechts: " + st.b.vx.toFixed(0));
  const u = lauf(1, 3); Object.assign(u.b, { x: MID() + 60, y: 420, vx: 0, vy: -900 }); let min = 999; frei(u, 60, () => { min = Math.min(min, u.b.y); }); assert.ok(min < 240, "von unten hindurch: " + min.toFixed(0));
  for (let t = RINNE.frei; t < 40; t += 0.02) { const a = rinneAt(o, t), b = rinneAt(o, t + 0.02); assert.ok(Math.abs(a.a) <= o.amp + 1e-9); if (a.dir && b.dir !== a.dir) { assert.equal(b.dir, -a.dir); assert.ok(a.warn > 0.95, "angekündigt"); } }
  const w = lauf(1, 0.1); const evs = frei(w, 120 * 9, () => { Object.assign(w.b, { x: 300, y: 300, vx: 0, vy: 0 }); }).map(e => e.k);
  assert.ok(evs.indexOf("kinderzimmer-ansage") >= 0 && evs.indexOf("kinderzimmer-ansage") < evs.indexOf("kinderzimmer-kipp"));
  // springender Kopf: gleiche Höhe wie ohne Hindernisse
  const hoch = mit => { const s = lauf(1, 3); if (!mit) s.obs = []; const p = s.p[0]; p.x = MID(); let y = 999; for (let k = 0; k < 90; k++) { Object.assign(s.b, { x: 200, y: 100, vx: 0, vy: 0 }); P.step(s, DT, [{ j: true }, {}]); y = Math.min(y, p.y); } return y; };
  assert.equal(hoch(true), hoch(false));
});

test("Zug: abwechselnd aus beiden Richtungen, jede Fahrt gepfiffen und vor der nächsten zu Ende", () => {
  for (const field of [0.82, 1, 1.18]) for (const li of [0, 2]) {
    const st = mk(li, { rules: { field } }), o = zug(st), q = { ...o, z: { ...o.z, hold: 0, t0: 0, sg: 1 } }, n = o.ladung.length, richtung = []; let pfiff = 0, hart = false, letzter = false;
    for (let t = 0; t < 60; t += DT) {
      const w = lage(q, t), e = lage(q, t, n - 1); if (w.warn) pfiff += DT;
      if (w.hart && !hart) { richtung.push(w.dir); assert.ok(pfiff > ZUG.warn - 0.05, "Pfiff vorher: " + pfiff.toFixed(2)); pfiff = 0; }
      if (letzter && !e.da) assert.ok(fahrt(q, t).s > 4 * o.lauf * 0.9, "letzter Wagen ist verschwunden, bevor die Lok wieder losfährt");
      hart = w.hart > 0; letzter = e.da;
    }
    assert.ok(richtung.length >= 3 && richtung.every((d, k) => d === (k % 2 ? -1 : 1)), richtung.join());
  }
});

test("Zug: löffelt einen liegenden Ball hoch, statt ihn ins Tor zu schieben; jede Ladung wirft anders ab", () => {
  const st = lauf(2), o = zug(st); st.el = wann(o, 0, -100);
  Object.assign(st.b, { x: MID() + 60, y: G - st.b.r, vx: 0, vy: 0 }); let hoch = G, weit = 0;
  const evs = frei(st, 480, () => { hoch = Math.min(hoch, st.b.y); weit = Math.max(weit, st.b.x); });
  assert.ok(evs.some(e => e.k === "kinderzimmer-zug")); assert.ok(hoch < G - 180 && hoch > 140, "hoch, aber im Bild: " + hoch.toFixed(0)); assert.ok(weit < C.W - C.GOAL_W - 60 && st.ph === "play", "nicht ins Tor");
  const wurf = (k, dx, vx) => {
    const s = lauf(2), z = zug(s), i = wagenNr(z, k); s.el = wann(z, i, 0); const w = lage(z, s.el, i); Object.assign(s.b, { x: w.x + dx, y: G - 150, vx: vx ?? w.vx, vy: 420 });
    let r = null; frei(s, 60, () => { if (s.b.vy < 0) { r = { vx: s.b.vx, vy: s.b.vy }; return false; } }); return r;
  };
  const w = wurf("wuerfel", 3, 60), d = wurf("dreieck", 25), d2 = wurf("dreieck", -25), b = wurf("bogen", 0, 200);
  assert.ok(w.vy < -450 && Math.abs(w.vx) < 100, "Würfel hoch"); assert.ok(d.vx > 250 && d2.vx < -250, `Dreieck zur Seite ${d.vx.toFixed(0)} ${d2.vx.toFixed(0)}`); assert.ok(b.vx > 180 && b.vy > w.vy * 0.6, "Bogen flach weiter");
});

test("Zug nimmt Köpfe mit: wer stehen bleibt, wird sanft aufgeladen und am Ende abgesetzt; eine Bombe landet am Boden", () => {
  for (const bombe of [false, true]) {
    const st = lauf(0), o = zug(st), p = st.p[0]; st.el = wann(o, 0, -200); p.x = MID(); const y0 = G - P.footH(p); let ruck = 0, hoch = 0, weit = p.x, y = y0;
    if (bombe) { p.y = 300; p.onG = false; p.bomb = 1; p.bombY = 300; y = 300; }
    for (let k = 0; k < 120 * 8; k++) { Object.assign(st.b, { x: 200, y: 100, vx: 0, vy: 0 }); st.p[1].x = C.W - 60; P.step(st, DT, NIX); st.ev.length = 0; if (!bombe) ruck = Math.max(ruck, Math.abs(p.y - y)); y = p.y; if (!bombe) hoch = Math.max(hoch, y0 - p.y); weit = Math.max(weit, p.x); }
    assert.ok(p.onG && !p.bomb && Math.abs(p.y - y0) < 1, "steht danach unten"); assert.ok(weit < C.W - C.GOAL_W - 100, "nicht bis ins Tor");
    if (!bombe) { assert.ok(hoch > 70, "steht auf dem Zug: " + hoch.toFixed(0)); assert.ok(ruck < 13, "kein Sprung: " + ruck.toFixed(1)); assert.ok(weit > MID() + 200, "fährt mit"); }
  }
});

test("Tor: Rinne und Zug sind sofort nur Kulisse und bewegen sich stetig; danach wechselt die Seite", () => {
  const st = lauf(0), o = zug(st), r = rinne(st); st.el = wann(o, 0, 0); P.step(st, DT, NIX); Object.assign(st.b, { x: C.W - 90, y: 560, vx: 300, vy: 0 }); st.p[1].x = 900;
  let x = null, a = r.z.a, sprung = 0, dreh = 0;
  for (let k = 0; k < 120 * 8 && !(k > 5 && st.ph === "play"); k++) {
    P.step(st, DT, NIX); const w = wagenAt(o, o.z, 0); if (st.ph === "goal" && k > 5) { assert.equal(w.hart, 0); assert.equal(r.z.dir, 0); }
    if (x !== null && w.da && w.tiefe === 0) sprung = Math.max(sprung, Math.abs(w.x - x)); x = w.x; dreh = Math.max(dreh, Math.abs(r.z.a - a)); a = r.z.a;
  }
  P.step(st, DT, NIX); assert.ok(sprung < 25, "saust stetig davon: " + sprung.toFixed(0)); assert.ok(dreh < 0.05); assert.equal(o.z.s, 0, "beim Anpfiff hinter dem Elefanten"); assert.equal(o.z.sg, -1); assert.equal(r.z.sg, -1);
});

test("Bot: Ballvorhersage kennt Rinne und Zug (gleiche Bahn wie im Spiel)", () => {
  const o = zug(mk(2));
  for (const [li, t, x, y, vx, vy] of [[0, 7.9, -30, 180, 40, 0], [0, 3, 90, 420, -60, -800], [2, wann(o, 0, 0), 120, G - 24, 0, 0], [2, wann(o, 1, 100), 10, 380, 90, 0], [2, wann(o, 2, 0), -90, 300, 200, 100]]) {
    const st = lauf(li, t); P.step(st, DT, NIX); Object.assign(st.b, { x: MID() + x, y, vx, vy, spin: 0 });
    const bahn = ballPath(ballEnv(st), st.b, 2, DT).pts; let ab = 0;
    frei(st, 240, n => { if (bahn[n]) ab = Math.max(ab, Math.hypot(bahn[n].x - st.b.x, bahn[n].y - st.b.y)); });
    assert.ok(ab < 3, `Layout ${li}, ${t.toFixed(1)} s: ${ab.toFixed(2)} px daneben`);
  }
});

test("Fairness: gespiegeltes Spiel läuft genau gespiegelt; Seite und Richtung sind ausgelost", () => {
  const rnd = prng(5); let schritte = 0;
  for (let li = 0; li < 3; li++) for (let spiel = 0; spiel < 6; spiel++) {
    const [a, b] = [1, -1].map(sg => { const st = lauf(li, spiel * 3, { chars: ["kalle", "kalle"], rules: { supers: false } }, sg); st.p[0].x = 500; st.p[1].x = C.W - 500; Object.assign(st.b, { x: MID() + sg * 40, y: 200, vx: sg * 30, vy: 0 }); return st; });
    let l = {}, r = {}, ab = 0;
    for (let n = 0; n < 120 * 20 && a.ph === "play" && b.ph === "play"; n++, schritte++) {
      if (n % 20 === 0) [l, r] = [0, 1].map(() => { const q = rnd(); return { l: q < 0.4, r: q > 0.6, j: rnd() < 0.4, k: rnd() < 0.4 }; });
      const flip = c => ({ ...c, l: c.r, r: c.l }), z = a.rng;
      P.step(a, DT, [l, r]); P.step(b, DT, [flip(r), flip(l)]); a.ev.length = b.ev.length = 0;
      if (a.rng !== z || a.p.every(p => Math.hypot(p.x - a.b.x, p.y - a.b.y) < 110)) break;   // Zufall im Spiel oder beide Köpfe zugleich am Ball: ab hier zählt die Reihenfolge der Spieler
      ab = Math.max(Math.abs(a.b.x + b.b.x - C.W), Math.abs(a.b.y - b.b.y), Math.abs(a.p[0].x + b.p[1].x - C.W), Math.abs(a.p[1].y - b.p[0].y));
      assert.ok(ab <= 0.01, `Layout ${li}, Schritt ${n}: ${ab.toFixed(3)} px`);
    }
  }
  assert.ok(schritte > 5000, "lang genug verglichen: " + schritte);
  const n = { r: 0, z: 0, gleich: 0 }; for (let k = 0; k < 400; k++) { const st = mk(0, { seed: 100 + k }); st.ph = "play"; st.pt = 0; P.step(st, DT, NIX); const r = rinne(st).z.sg, z = zug(st).z.sg; n.r += r > 0; n.z += z > 0; n.gleich += r === z; }
  for (const k in n) assert.ok(n[k] > 160 && n[k] < 240, `${k}: ${n[k]} von 400`);
});

test("Merker stehen in der Prüfsumme", () => {
  for (const k of ["hold", "tk", "t0", "sg", "a0", "a"]) { const st = lauf(0, 3), h = hashState(st); rinne(st).z[k] = k === "sg" ? -1 : 0.7; assert.notEqual(hashState(st), h, k); }
  assert.equal(hoehe("dreieck", 0), 114);
});

test("Der Ball bleibt nirgends liegen, wo kein Kopf hinkommt: Rinne und Zug geben ihn von selbst wieder her", () => {
  for (const li of [0, 1, 2]) for (const field of [0.82, 1, 1.18]) for (let k = 0; k <= 16; k++) for (const vx of [0, 300]) {
    const st = mk(li, { dur: 300, rules: { field } }), b = st.b; Object.assign(st, { ph: "play", pt: 0 }); Object.assign(b, { x: 150 + (C.W - 300) * k / 16, y: 200, vx: k % 2 ? vx : -vx, vy: 0 }); let x = 0, y = 0, liegt = 0;
    for (let n = 0; n < 120 * 12 && st.ph === "play"; n++) {
      st.p.forEach((p, i) => Object.assign(p, { x: i ? C.W - 60 : 60, y: -600, vy: 0 })); P.step(st, DT, NIX); st.ev.length = 0;   // niemand hilft nach
      if (Math.hypot(b.x - x, b.y - y) > 40 || b.y + b.r > G - 70) { x = b.x; y = b.y; liegt = 0; } else liegt += DT;   // am Boden und auf den Klötzen kommt jeder an ihn heran
      assert.ok(liegt < 1.8, `Layout ${li}, Feld ${field}: liegt bei ${b.x.toFixed(0)}, ${b.y.toFixed(0)}`);
    }
  }
  C.setFieldW(C.W0);
});

test("Rollback: zufällige Spiele mit später Eingabe über mehrere Kippungen und Fahrten bleiben gleich", () => {
  for (const obs of [0, 1, 2]) for (const seed of [11, 512, 90210]) { const r = rolle({ chars: ["nala", "tank"], arena: AR, rules: { obs } }, 1800, seed); assert.ok(r.rollbacks > 30); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); }
});

test("Zufallsspiel auf drei Feldgrößen: keine kaputten Werte, Ball nie im Boden und nie lange fest, Power-ups erscheinen", () => {
  const rnd = prng(7);
  for (let li = 0; li < 3; li++) { let pu = 0; for (const field of [0.82, 1, 1.18]) {
    const st = mk(li, { chars: ["tank", "flummi"], dur: 60, pus: true, seed: 3 + li, rules: { field } }); let e = NIX, liegt = 0, x = 0, y = 0;
    for (let k = 0; k < 120 * 40; k++) {
      if (k % 8 === 0) e = [0, 1].map(() => ({ l: rnd() < 0.3, r: rnd() < 0.3, j: rnd() < 0.25, d: rnd() < 0.1, k: rnd() < 0.2, s: rnd() < 0.02 }));
      P.step(st, DT, e); st.ev.length = 0; pu = Math.max(pu, st.puId);
      assert.ok([st.b.x, st.b.y, st.b.vx, st.b.vy, ...st.p.flatMap(p => [p.x, p.y])].every(Number.isFinite) && st.b.y <= G + 5 && st.p.every(p => p.y <= G));
      if (st.ph !== "play" || Math.hypot(st.b.x - x, st.b.y - y) > 40) { x = st.b.x; y = st.b.y; liegt = 0; } else liegt += DT;
      assert.ok(liegt < 8.5, `Layout ${li}: Ball liegt ${liegt.toFixed(1)} s`);
    }
  } assert.ok(pu > 1, `Layout ${li}: Power-ups`); }
  assert.equal(L.layoutsFor(AR).length, 3);
});

test("bild.js zeichnet Rinne und Zug mit denselben Maßen und Zeiten wie die Mechanik", () => {
  const lies = f => readFileSync(new URL(f, import.meta.url), "utf8"), a = lies("mechanik.js"), b = lies("bild.js"), wert = (s, n) => s.match(new RegExp(`\\b${n}(?: =|:) ([\\d.]+)`))?.[1];
  for (const [n, soll] of [["WARN", RINNE.warn], ["WARN", ZUG.warn], ["FREI", RINNE.frei], ["KURVE", ZUG.kurve], ["ABSTAND", ZUG.abstand], ["FRUEH", +wert(a, "FRUEH")]]) assert.equal(+wert(b, n), soll, n);
  assert.match(b, new RegExp(`mass = \\(\\) => \\(W - 2 \\* GOAL_W - 240\\) / \\(${C.FIELD_REF} - 2 \\* GOAL_W - 240\\)`));
});
