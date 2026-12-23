// Szenarien: echte Physik, Gegner steht / springt / fern
const R = process.argv[2]; const P = await import(R + "/js/core/physics.js"), C = await import(R + "/js/content/config.js"); const { fireSuper } = await import(R + "/js/core/sim/supers.js");
const ks = process.argv[3].split(",");
function lauf(ch, i, x0, y0, ox, inp, rules = {}, arena = "stadion") {
  const st = P.newMatch({ chars: i ? ["kalle", ch] : [ch, "kalle"], arena, dur: 90, seed: 3, pus: false, rules }); Object.assign(st, { ph: "play", pt: 0 });
  const m = x => (i ? C.W - x : x), p = st.p[i], q = st.p[1 - i]; p.x = m(x0 - 80); q.x = m(ox); Object.assign(st.b, { x: m(x0), y: y0, vx: 0, vy: 0 });
  fireSuper(st, p, C.charById(ch).super); let T = 0, end = 0, minT = 0;
  for (let n = 0; n < 420; n++) {
    const c = [{}, {}]; if (inp) { const k = inp(st, T, q, m); c[1 - i] = k; }
    P.tick(st, c); if (st.b.fx) T = st.b.fxT; else end ||= n;
    if (st.ph !== "play") return { g: st.s[i] ? 1 : 0, own: st.s[1 - i], T, kind: st.lastGoal.kind };
    if (end && n - end > 60) break;
  }
  return { g: 0, own: 0, T, blk: 1 };
}
const starts = []; for (const x0 of [300, 400, 486, 600, 750, 900, 1050]) for (const y0 of [420, 500, 560, 610]) for (const i of [0, 1]) starts.push([x0, y0, i]);
const LEER = [1300, 1400, 1500];
for (const ch of ks) {
  const z = (name, ox, inp, rules, arena, f = () => true) => { let g = 0, n = 0, own = 0, t = [], sp = 0; for (const [x0, y0, i] of starts) { if (!f(x0)) continue; const o = typeof ox === "function" ? ox(x0) : ox; const r = lauf(ch, i, x0, y0, o, inp, rules, arena); const r2 = lauf(ch, 1 - i, x0, y0, o, inp, rules, arena); if (r.g !== r2.g) sp++; g += r.g; own += r.own; n++; if (r.g) t.push(r.T); } console.log(ch.padEnd(11), name.padEnd(26), `${g}/${n}`, own ? "EIGEN " + own : "", t.length ? `${Math.min(...t).toFixed(2)}..${Math.max(...t).toFixed(2)}` : "", sp ? "ungespiegelt " + sp : ""); };
  z("leer", 60); z("steht 900", 900, null, {}, "stadion", x => x < 750); z("steht 1100", 1100, null, {}, "stadion", x => x < 950); z("steht 1300", 1300); z("steht 1500", 1500); z("steht 1580", 1580);
  for (const t of [0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6]) z("1450, springt " + t, 1450, (st, T) => ({ j: T > t }));
  z("Ziel-Laeufer", 1300, (st, T, q, m) => { const b = st.b, d = (b.x - q.x); return { r: d * (q.i ? 1 : 1) > 20, l: d < -20, j: Math.abs(d) < 160 && b.y < 500 }; });
  z("Tor klein", 60, null, { goal: 0.7 }); z("Tor gross", 60, null, { goal: 1.3 }); z("Feld klein", 60, null, { field: 0.8 }, "stadion", x => x < 800); z("Mond", 60, null, {}, "mond"); z("Eis", 60, null, { floor: "ice" }); z("Tiefsee", 60, null, {}, "tiefsee");
}
