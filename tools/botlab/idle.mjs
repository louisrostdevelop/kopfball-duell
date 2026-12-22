// 4. Bot gegen einen Spieler, der nichts tut: Tore in 90 s und längste Zeit, die der Ball liegt, je Arena/Layout/Stufe
import { fileURLToPath } from "node:url";
import { P, C, DT, pool, serve, isMainThread } from "./lib.mjs";
function one(j) {
  const st = P.newMatch({ chars: ["kalle", "yuki"], arena: j.ar, dur: j.dur || 90, pus: true, golden: false, rules: { ...(j.li === null ? {} : { obs: j.li }), ...(j.rules || {}) }, seed: j.seed, bots: [null, j.lv] });
  let still = 0, worst = 0, tot = 0, play = 0, where = "", ax = 0, ay = 0;
  while (st.ph !== "end" && st.el < 200) { P.step(st, DT, [{}, {}]); st.ev.length = 0; if (st.ph !== "play") { still = 0; continue; } play += DT;
    if (Math.hypot(st.b.x - ax, st.b.y - ay) > 40) { ax = st.b.x; ay = st.b.y; still = 0; } else { still += DT; if (still > 3) tot += DT; if (still > worst) { worst = still; where = `Ball ${st.b.x.toFixed(0)},${st.b.y.toFixed(0)} Bot ${st.p[1].x.toFixed(0)},${st.p[1].y.toFixed(0)} (${st.bot[1].plan.k})`; } } }
  return { ...j, s: st.s, worst, where, tot, play };
}
if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const N = +(process.argv[2] || 10), jobs = [];
  for (const a of C.ARENAS) for (const li of [null, 0, 1, 2]) for (const lv of [0, 1, 2, 3]) for (let k = 0; k < N; k++) jobs.push({ ar: a.id, li, lv, seed: 400 + k });
  const out = await pool(fileURLToPath(import.meta.url), jobs, 4);
  console.log("Arena/Layout".padEnd(16), "Tore des Bots je 90 s (Leicht/Mittel/Schwer/Profi) | Anteil Zeit, in der der Ball >3 s liegt | längstes Liegen");
  for (const a of C.ARENAS) for (const li of [null, 0, 1, 2]) {
    const c = [0, 1, 2, 3].map(lv => out.filter(r => r.ar === a.id && r.li === li && r.lv === lv));
    const w = c.flat().reduce((m, r) => (r.worst > m.worst ? r : m));
    console.log(`${a.id} ${li === null ? "frei" : li}`.padEnd(16), c.map(x => (x.reduce((s, r) => s + r.s[1], 0) / x.length).toFixed(1).padStart(5)).join(" "), "|", c.map(x => (100 * x.reduce((s, r) => s + r.tot, 0) / x.reduce((s, r) => s + r.play, 0)).toFixed(0).padStart(3) + "%").join(" "), "|", w.worst.toFixed(0) + " s", w.where, "Stufe " + w.lv, "Startwert " + w.seed);
  }
} else if (!isMainThread) serve(one);
