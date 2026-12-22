import { P, DT } from "./lib.mjs";
const [ar, li, lv, seed, thr = "4", cnt = "14"] = process.argv.slice(2);
const st = P.newMatch({ chars: ["kalle", "yuki"], arena: ar, dur: 90, pus: true, golden: false, rules: { obs: +li }, seed: +seed, bots: [null, +lv] });
console.log(JSON.stringify(st.obs.map(o => ({ t: o.t, x: Math.round(o.x), y: o.y, w: o.w, h: o.h, block: o.block, top: o.top, mv: !!o.mv }))), "P0", st.p[0].x);
let still = 0, ax = 0, ay = 0, n = 0, m = 0; while (st.ph !== "end" && st.el < 200 && n < +cnt) { P.step(st, DT, [{}, {}]); const ev = st.ev.splice(0).map(e => e.t).join(); if (st.ph !== "play") { still = 0; continue; } if (Math.hypot(st.b.x - ax, st.b.y - ay) > 40) { ax = st.b.x; ay = st.b.y; still = 0; } else still += DT;
  if (still > +thr && m++ % 24 === 0) { n++; const B = st.bot[1], p = st.p[1]; console.log(st.el.toFixed(2), "ball", st.b.x.toFixed(0), st.b.y.toFixed(0), "bot", p.x.toFixed(0), p.y.toFixed(0), "vx", p.vx.toFixed(0), p.onG, "tx", B.tx.toFixed(0), "still", B.still.toFixed(1), B.plan.k, B.plan.tx.toFixed(0), "v", B.plan.v.toFixed(2), "ct", B.plan.ct.toFixed(2), "press", B.press.toFixed(1), "lg", p.lgS, "o", st.p[0].x.toFixed(0), ev); } }
