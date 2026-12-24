// Happs: Regel des Supers, Abwehr, Preis, beide Seiten, nah am Tor, kleines Feld, Schutzblase, kein Eigentor, Rollback
import { test } from "node:test";
import assert from "node:assert/strict";
import { rolle } from "../../../../tests/lib/inhalte.mjs";

const P = await import("../../../core/physics.js"), C = await import("../../../content/config.js");
const { fireSuper } = await import("../../../core/sim/supers.js"), { fixOk } = await import("../../../core/rbfix.js");
const J = o => JSON.parse(JSON.stringify(o));

/** Drache auf Seite i zündet bei x0 (von links gedacht), Gegner steht bei ox */
function los(i, x0, ox, { rules = {}, y0 = 560, arena = "stadion", gegner = "kalle" } = {}) {
  const st = P.newMatch({ chars: i ? [gegner, "drache"] : ["drache", gegner], arena, dur: 90, seed: 3, pus: false, rules }); Object.assign(st, { ph: "play", pt: 0 });
  const m = x => (i ? C.W - x : x), p = st.p[i], q = st.p[1 - i]; p.x = m(x0 - 80); q.x = m(ox); Object.assign(st.b, { x: m(x0), y: y0, vx: 0, vy: 0 });
  fireSuper(st, p, "happs"); return { st, p, q, b: st.b, m, s: i ? -1 : 1 };
}
/** Takte bis fertig() oder n; tasten(st) liefert { p, q } */
function lauf(o, n, i, tasten = () => ({}), fertig = () => false) { const ev = []; for (let k = 0; k < n && !fertig(); k++) { const t = tasten(o.st), e = [{}, {}]; e[i] = t.p || {}; e[1 - i] = t.q || {}; P.tick(o.st, e); ev.push(...o.st.ev.splice(0)); } return ev; }

for (const i of [0, 1]) {
  const seite = i ? "rechts" : "links";
  test(`${seite}: Ball sitzt unberührbar im Maul und läuft mit, dann Ausholen im Stand, dann Tor`, () => {
    const o = los(i, 500, 60), vor = i ? "l" : "r"; let holen = 0, gelaufen = 0;
    lauf(o, 260, i, () => ({ p: { [vor]: 1 } }), () => {
      if (o.b.fxP === 1 && o.b.fxT > 0.05) { assert.ok(Math.abs(o.b.x - (o.p.x + o.s * 62)) < 8 && Math.abs(o.b.y - (o.p.y + 10)) < 8, "Ball im Maul"); assert.ok(o.b.ghost > 0 && o.b.alpha === 0); assert.ok(Math.abs(o.p.vx) <= 400.01, "Lauf höchstens 400"); gelaufen = Math.abs(o.p.x - o.m(420)); }
      if (o.b.fxP === 2) { holen++; assert.ok(Math.abs(o.p.vx) < 60, "steht beim Ausholen"); }
      return o.st.ph !== "play";
    });
    assert.ok(gelaufen > 200, `trägt den Ball nach vorn (${gelaufen.toFixed(0)})`); assert.ok(holen >= 14 && holen <= 18, `0,26 s Ausholen (${holen} Takte)`);
    assert.equal(o.st.s[i], 1); assert.equal(o.st.lastGoal.kind, "super"); assert.equal(o.b.alpha, 1);
  });
  test(`${seite}: Schuss-Druck löst ab 0,35 s früher aus, vorher nicht`, () => {
    const zeit = ab => { const o = los(i, 500, 60); lauf(o, 200, i, st => ({ p: { k: st.b.fxT > ab && st.b.fxT < ab + 0.05 } }), () => o.b.fxP >= 2); return o.b.fxT; };
    assert.ok(zeit(0.45) < 0.6, "früh"); assert.ok(zeit(0.1) > 0.75, "zu früh gedrückt zählt nicht"); assert.ok(zeit(9) > 0.75 && zeit(9) < 0.9, "sonst von selbst");
  });
  test(`${seite}: Blocken bringt die Klammer: 0,8 s kein Schuss, laufen und springen geht`, () => {
    const o = los(i, 500, 1180); lauf(o, 200, i, () => ({}), () => o.b.fxP === 3); o.q.y = o.b.y; o.q.vy = 0; Object.assign(o.b, { y: o.q.y });
    lauf(o, 40, i, () => ({}), () => !o.b.fx); assert.equal(o.b.fx, ""); assert.equal(o.q.wk?.k, "happs"); assert.ok(o.q.vx * o.s > 0, "Rückstoß vom Schützen weg");
    o.q.y = C.G - 54; o.b.x = o.m(700); o.b.vx = 0; const x = o.q.x; let schwung = 0, sprung = 0, n = 0;
    lauf(o, 60, i, () => ({ q: { k: n++ % 6 < 3, j: 1, [i ? "r" : "l"]: 1 } }), () => { if (!o.q.wk) return true; if (o.q.lgS === 1) schwung++; if (!o.q.onG) sprung++; return false; });
    assert.equal(schwung, 0, "kein Schwung mit Klammer"); assert.ok(sprung > 0 && Math.abs(o.q.x - x) > 40, "bewegt sich");
    n = 0; lauf(o, 20, i, () => ({ q: { k: n++ > 4 } }), () => { if (o.q.lgS === 1) schwung++; return false; }); assert.ok(schwung > 0, "danach geht der Schuss wieder");
  });
  test(`${seite}: Schutzblase fängt den Preis ab, der Ball ist trotzdem gehalten`, () => {
    const o = los(i, 500, 1180); lauf(o, 200, i, () => ({}), () => o.b.fxP === 3); o.q.y = o.b.y; o.q.vy = 0; o.q.shieldT = 5;
    lauf(o, 40, i, () => ({}), () => !o.b.fx); assert.equal(o.b.fx, ""); assert.equal(o.q.wk, undefined); assert.equal(o.q.shieldT, 0);
  });
  test(`${seite}: Anrempeln und Draufspringen: Hust, Ball ploppt hoch, kein Preis; springt der Drache hinein, passiert nichts`, () => {
    const a = los(i, 500, 800), ev = lauf(a, 90, i, () => ({ q: { [i ? "r" : "l"]: 1 } }), () => !a.b.fx);
    assert.equal(a.b.fx, ""); assert.ok(a.b.vy < -400); assert.ok(ev.some(e => e.t === "save" && e.i === 1 - i)); assert.equal(a.q.wk, undefined); assert.equal(a.st.ix["k" + i].ph, 4);
    const c = los(i, 500, 460); lauf(c, 30, i, () => ({}), () => c.b.fxT > 0.1); Object.assign(c.q, { x: c.p.x + 4 * c.s, y: c.p.y - 130, vy: 400, onG: false }); lauf(c, 40, i, () => ({}), () => !c.b.fx); assert.equal(c.b.fx, "", "Draufspringen");
    const d = los(i, 500, 760); lauf(d, 100, i, () => ({ p: { [i ? "l" : "r"]: 1 } }), () => d.b.fxP === 2); assert.equal(d.b.fxP, 2, "stehender Gegner stört nicht");
  });
  test(`${seite}: Einfrieren lässt den Ball fallen, der Drache bekommt nichts dazu`, () => { const o = los(i, 500, 60); lauf(o, 60, i, () => ({}), () => o.b.fxT > 0.3); o.p.frz = 1; lauf(o, 4, i); assert.equal(o.b.fx, ""); assert.equal(o.b.alpha, 1); });
  test(`${seite}: nah am Tor, kleines Feld, kleines und großes Tor, andere Arenen: Tor, nie Eigentor`, () => {
    for (const w of [{}, { rules: { field: 0.8 } }, { rules: { goal: 0.7 } }, { rules: { goal: 1.3 } }, { rules: { floor: "ice" } }, { arena: "mond" }, { arena: "tiefsee" }]) for (const x0 of [230, 500, 800, C.W - 230, C.W - 150]) {
      if (w.rules?.field && x0 > 1000) continue;
      const o = los(i, x0, 60, w); lauf(o, 400, i, () => ({}), () => o.st.ph !== "play"); assert.equal(o.st.s[1 - i], 0, "Eigentor"); assert.equal(o.st.s[i], 1, `${JSON.stringify(w)} ab ${x0}`);
    }
    P.newMatch({ chars: ["kalle", "kalle"], arena: "stadion", dur: 60, seed: 1 });   // Feld wieder normal
  });
  test(`${seite}: läuft oder springt er weiter aufs leere Tor zu, trifft der erste Schuss trotzdem, auch mit frühem Druck und kleinem Tor`, () => {
    const vor = i ? "l" : "r";
    for (const goal of [1, 0.7]) for (let x0 = 1300; x0 <= 1700; x0 += 50) for (const j of [999, 0, 12, 18, 24, 30, 36, 42]) for (const ab of [999, 24]) {
      const o = los(i, Math.min(x0 + 100, C.W - 140), 200, { rules: { goal }, y0: 540 }), wo = `Tor ${goal}, ab ${x0}, Sprung ${j}, Druck ${ab}`; let k = 0, x = o.p.x = o.m(x0);
      lauf(o, 240, i, () => { k++; return { p: { [vor]: 1, j: k >= j && k < j + 30, k: k >= ab && k < ab + 4 } }; }, () => { assert.ok(Math.abs(o.p.x - x) < 16, `springt nicht zur Seite: ${wo}`); x = o.p.x; return o.st.ph !== "play" || !o.b.fx; });
      assert.equal(o.st.ph, "goal", wo); assert.equal(o.st.s[i], 1, wo); assert.equal(o.st.lastGoal.kind, "super", wo);
    }
  });
  test(`${seite}: vor dem eigenen Tor angerempelt oder eingefroren: kein Eigentor`, () => {
    for (const x0 of [180, 230, 300, 380, 460, 540, 620, 700, 780, 860, 940, 1100, 1300]) for (const eis of [0, 1]) for (const bleibt of [0, 1]) {
      const o = los(i, x0, 60); o.p.x = o.m(x0 - 62); lauf(o, 60, i, () => ({}), () => o.b.fxT > 0.2); if (eis) o.p.frz = 1; else Object.assign(o.q, { x: o.p.x + o.s * 100, vx: -o.s * 420 });
      lauf(o, 400, i, () => ({ q: eis ? {} : { [i ? "r" : "l"]: o.b.fx || !bleibt ? 1 : 0 } }), () => o.st.ph !== "play"); assert.notEqual(o.st.lastGoal?.kind, "own", `ab ${x0}, ${eis ? "Eis" : "Rempler"}`);
    }
  });
}
test("Pressschlag mit scharfem Super: Der Gegner berührt den Ball im selben Schritt, der Drache behält ihn, links wie rechts, ohne Klammer", () => {
  const n = [0, 1].map(i => {
    let gezuendet = 0;
    for (let ab = 130; ab <= 165; ab += 7) for (let y = 480; y <= 600; y += 20) {
      const st = P.newMatch({ chars: i ? ["kalle", "drache"] : ["drache", "kalle"], arena: "stadion", dur: 90, seed: 3, pus: false }); Object.assign(st, { ph: "play", pt: 0 });
      const m = x => (i ? C.W - x : x), p = st.p[i], q = st.p[1 - i], b = st.b; p.x = m(700); q.x = m(700 + ab); Object.assign(b, { x: m(700 + ab / 2), y, vx: 0, vy: 50 }); p.armed = 3; let seit = -1;
      for (let k = 0; k < 90 && seit < 12; k++) { P.tick(st, [{}, {}]); const ev = st.ev.splice(0); if (ev.some(e => e.t === "super")) seit = 0; if (seit >= 0) { seit++; assert.ok(!ev.some(e => e.t === "save" || e.t === "wirkung") && b.fx === "happs" && !q.wk, `Abstand ${ab}, Höhe ${y}`); } }
      if (seit > 0) gezuendet++;
    }
    return gezuendet;
  });
  assert.ok(n[0] > 20); assert.equal(n[0], n[1]);
});
test("Arschbombe hebelt das Ausholen nicht aus: er flattert weiter", () => {
  for (const i of [0, 1]) {
    const o = los(i, 500, 60); lauf(o, 90, i, () => ({}), () => { if (o.b.fxP === 1) Object.assign(o.p, { y: 150, vy: 0, onG: false }); return o.b.fxP === 2; });
    const y = o.p.y; let n = 0; lauf(o, 30, i, () => ({ p: { d: n++ % 4 < 2 } }), () => o.b.fxP === 3); assert.equal(o.b.fxP, 3); assert.ok(o.p.y - y < 40, `sinkt ${(o.p.y - y).toFixed(0)}`);
  }
});
test("Bildzustand: ruht, folgt den Phasen, klingt nach dem Tor aus und passt durch die Korrektur", () => {
  const o = los(0, 500, 60), z = () => o.st.ix.k0, da = new Set(); assert.equal(z().ph, 0);
  lauf(o, 260, 0, () => ({}), () => { da.add(z().ph); assert.ok(fixOk(o.st, J(o.st), [], {})); return o.st.ph !== "play"; }); assert.deepEqual([...da].sort(), [0, 1, 2, 3]);
  lauf(o, 200, 0, () => ({}), () => o.st.pt < 1); assert.equal(z().ph, 0);
});
test("Rollback in anderen Arenen und gegen sich selbst", () => {
  for (const [c, s] of [[{ chars: ["drache", "drache"], arena: "mond", rules: {}, mod: "superfast" }, 5], [{ chars: ["kalle", "drache"], arena: "strand", rules: { obs: 1 }, mod: "superfast" }, 9]]) { const r = rolle(c, 900, s); assert.ok(r.rollbacks > 20); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); }
});
