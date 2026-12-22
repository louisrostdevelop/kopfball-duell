// Reaktionszeit der Bots: Ball ändert plötzlich seine Bahn (wie bei einem Schuss des Gegners). Wann ändert sich die Eingabe des Bots
// gegenüber demselben Spiel ohne die Änderung? Dazu: Zeit vom Schuss bis zum Drücken des Schusses beim Zurückschlagen
import { P, DT, ROOT, rng } from "./lib.mjs";
const { brainInput } = await import(ROOT + "/js/core/bot/brain.js"); const { clone } = await import(ROOT + "/js/core/rollback.js");
const q = (a, p) => a.sort((x, y) => x - y)[Math.floor(a.length * p)];
const key = c => ["l", "r", "j", "k", "d", "s"].map(k => (c[k] ? 1 : 0)).join("");
for (const lv of [0, 1, 2, 3]) { const t1 = [], tk = [], tj = [], runs = 400;
  for (let k = 0; k < runs; k++) { const R = rng(k + lv * 1000), st = P.newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: k, bots: [null, lv] }); st.ph = "play"; st.b.lt = 0; st.p[0].x = 500; st.p[1].x = 1150 + R() * 300; Object.assign(st.b, { x: 620, y: 590, vx: 0, vy: 0 });
    const warm = 0.3 + R() * 0.4; for (let t = 0; t < warm; t += DT) { P.step(st, DT, [{}, {}]); Object.assign(st.b, { x: 620, y: 590, vx: 0, vy: 0 }); st.ev.length = 0; }
    const a = clone(st), b = clone(st); b.b.vx = 900 + R() * 900; b.b.vy = -(200 + R() * 500); b.b.tch = 0; let d1 = 0, dk = 0, dj = 0;
    for (let n = 1; n < 200; n++) { const ca = brainInput(clone(a), clone(a).bot[1], DT); const x = clone(b), cb = brainInput(x, x.bot[1], DT); if (!d1 && key(ca) !== key(cb)) d1 = n * DT; if (!dk && cb.k) dk = n * DT; if (!dj && cb.j) dj = n * DT; P.step(a, DT, [{}, {}]); Object.assign(a.b, { x: 620, y: 590, vx: 0, vy: 0 }); P.step(b, DT, [{}, {}]); a.ev.length = b.ev.length = 0; if (b.ph !== "play") break; }
    if (d1) t1.push(d1 * 1000); if (dk) tk.push(dk * 1000); if (dj) tj.push(dj * 1000); }
  console.log(`Stufe ${lv}: erste andere Eingabe nach Median ${q(t1, .5).toFixed(0)} ms (10 % unter ${q(t1, .1).toFixed(0)} ms, n=${t1.length})`); }
// Nahschuss: Ball liegt 200 px vor dem Bot in der Luft und wird auf ihn geschossen: wie schnell schwingt er?
for (const lv of [0, 1, 2, 3]) { const tk = []; let n = 0; for (let k = 0; k < 400; k++) { const R = rng(k), st = P.newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: k, bots: [null, lv] }); st.ph = "play"; st.b.lt = 0; st.p[0].x = 700; st.p[1].x = 1200; const by = 560 + R() * 40; const setB = () => Object.assign(st.b, { x: 900, y: by, vx: 0, vy: 0, lt: 0 }); for (let t = 0; t < 0.4 + R() * 0.3; t += DT) { P.step(st, DT, [{}, {}]); setB(); st.p[1].x = 1200; st.p[1].vx = 0; st.p[1].y = 586; st.p[1].onG = true; st.ev.length = 0; } if (st.p[1].lgS) continue; n++; st.b.vx = 1700; st.b.vy = -100; st.b.tch = 0; for (let m = 1; m < 60; m++) { P.step(st, DT, [{}, {}]); if (st.ev.splice(0).some(e => e.t === "swing" && e.i === 1)) { tk.push(m * DT * 1000); break; } } }
  console.log(`Nahschuss (Flugzeit ~120 ms), Stufe ${lv}: schwingt in ${tk.length} von ${n} Fällen, Median ${tk.length ? q(tk, .5).toFixed(0) : "–"} ms, schnellste 10 % ${tk.length ? q(tk, .1).toFixed(0) : "–"} ms nach dem Schuss`); }
