// Vorhersage der Super-Bahn gegen das echte Spiel (Spieler weit weg): größte Abweichung je Super, dt 1/120, 1/60, 1/40
import { P, C, DT, ROOT } from "./lib.mjs";
const W = await import(ROOT + "/js/core/bot/world.js"), S = await import(ROOT + "/js/core/sim/supers.js");
for (const ch of C.CHARS) { const k = ch.super, out = []; for (const dt of [1 / 120, 1 / 60, 1 / 40]) { let worst = 0, g = 0, n = 0; for (const side of [0, 1]) for (const x of [300, 700, 1100]) for (const y of [600, 480]) for (const ar of ["stadion", "mond"]) {
  const st = P.newMatch({ chars: [ch.id, ch.id], arena: ar, dur: 90, pus: false, golden: false, rules: {}, seed: 3 }); st.ph = "play"; Object.assign(st.b, { x: side ? C.W - x : x, y, vx: 0, vy: 0, lt: 0 }); st.p[side].x = side ? C.W - x + 85 : x - 85; S.fireSuper(st, st.p[side], k); st.p.forEach(p => { p.y = -5000; p.vy = 0; });
  const P1 = W.ballPath(W.ballEnv(st), st.b, 1.6, dt), m = Math.round(dt / DT); let goal = -1; st.hs = 0;
  for (let i = 0; i < P1.pts.length; i++) { for (let q = 0; q < m && st.ph === "play"; q++) { st.p.forEach(p => { p.y = -5000; p.vy = 0; }); P.step(st, DT, [{}, {}]); } if (st.ph !== "play") { goal = st.lastGoal.i; break; } worst = Math.max(worst, Math.hypot(st.b.x - P1.pts[i].x, st.b.y - P1.pts[i].y)); }
  n++; if (P1.goal === goal || (P1.goal === side && goal === -1)) g++; } out.push(`${worst.toFixed(0)} px Tor ${g}/${n}`); } console.log(k.padEnd(10), out.join(" | ")); }
