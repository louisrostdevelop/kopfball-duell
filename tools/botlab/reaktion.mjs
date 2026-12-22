// Reaktion auf Nahschüsse: Der Ball ruht vor dem Bot in der Luft und wird plötzlich auf ihn geschossen. Wie oft und wie
// schnell schwingt er zurück, wie oft trifft er den Ball?
//   node tools/botlab/reaktion.mjs [Versuche=400]
// Vergleich mit einem anderen Stand: HS_ROOT=/pfad/zum/checkout davor setzen
import { P, DT, ROOT, rng, pct, options } from "./lib.mjs";
const { LEVELS } = await import(ROOT + "/js/core/bot/levels.js");
const n = +(options().pos[0] || 400), X = 1200, V = 1700, q = (a, p) => (a.length ? (1000 * a.sort((x, y) => x - y)[Math.floor(a.length * p)]).toFixed(0) + " ms" : "–");
for (const d of [300, 400, 550]) for (const lv of [0, 1, 2, 3]) {
  const swing = []; let shots = 0, hit = 0;
  for (let k = 0; k < n; k++) {
    const R = rng(k), y = 560 + R() * 40, st = P.newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 90, pus: false, golden: false, rules: {}, seed: k, bots: [null, lv] });
    const hold = () => { Object.assign(st.b, { x: X - d, y, vx: 0, vy: 0, lt: 0 }); Object.assign(st.p[1], { x: X, vx: 0, y: 586, onG: true }); st.ev.length = 0; };
    st.ph = "play"; st.p[0].x = X - d - 200; hold();
    for (let t = 0, T = 0.4 + R() * 0.3; t < T; t += DT) { P.step(st, DT, [{}, {}]); hold(); }
    if (st.p[1].lgS) continue;   // schwingt schon vorher
    shots++; Object.assign(st.b, { vx: V, vy: -100, tch: 0 });
    let s = 0, h = 0;
    for (let m = 1; m < 60; m++) { P.step(st, DT, [{}, {}]); for (const e of st.ev.splice(0)) if (e.i === 1) { if (e.t === "swing") s ||= m * DT; if (e.t === "kick") h = 1; } }
    if (s) swing.push(s);
    hit += h;
  }
  console.log(`Flugzeit rund ${(1000 * (d - 100) / V).toFixed(0)} ms, Stufe ${lv} (Reaktionszeit ${1000 * LEVELS[lv].react} ms): schießt in ${pct(hit / shots)} zurück, Schwung im Median nach ${q(swing, 0.5)}, frühestens nach ${q(swing, 0)}`);
}
