// Bot gegen einen Spieler, der nichts tut: Tore in 90 s und wie lange der Ball liegen bleibt, je Arena, Layout und Stufe.
// Findet Stellen, an denen der Bot nicht an den Ball kommt.
//   node tools/botlab/idle.mjs [Spiele je Fall=10] [--ar=tiefsee,skate] [--w=4]
import { fileURLToPath } from "node:url";
import { P, C, DT, pool, serve, isMainThread, options } from "./lib.mjs";

function play(j) {
  const st = P.newMatch({ chars: ["kalle", "yuki"], arena: j.ar, dur: 90, pus: true, golden: false, rules: j.li === null ? {} : { obs: j.li }, seed: j.seed, bots: [null, j.lv] });
  let still = 0, worst = 0, lying = 0, time = 0, where = "", x = 0, y = 0;
  while (st.ph !== "end" && st.el < 200) {
    P.step(st, DT, [{}, {}]); st.ev.length = 0;
    if (st.ph !== "play") { still = 0; continue; }
    time += DT;
    if (Math.hypot(st.b.x - x, st.b.y - y) > 40) { x = st.b.x; y = st.b.y; still = 0; continue; }
    still += DT;
    if (still > 3) lying += DT;
    if (still > worst) { worst = still; where = `Ball ${st.b.x.toFixed(0)},${st.b.y.toFixed(0)}, Bot ${st.p[1].x.toFixed(0)},${st.p[1].y.toFixed(0)}`; }
  }
  return { ...j, goals: st.s[1], worst, where, lying, time };
}

if (isMainThread) {
  const { pos, opt } = options(), n = +(pos[0] || 10), only = opt.ar && opt.ar.split(","), jobs = [], LV = [0, 1, 2, 3], LAY = [null, 0, 1, 2];
  const arenas = C.ARENAS.map(a => a.id).filter(a => !only || only.includes(a));
  for (const ar of arenas) for (const li of LAY) for (const lv of LV) for (let k = 0; k < n; k++) jobs.push({ ar, li, lv, seed: 400 + k });
  const out = await pool(fileURLToPath(import.meta.url), jobs, +(opt.w || 4)), sum = (r, f) => r.reduce((s, x) => s + f(x), 0);
  console.log("Arena, Layout".padEnd(16), "Tore des Bots je Stufe 0 bis 3 | Anteil der Zeit, in der der Ball über 3 s liegt | längstes Liegen");
  for (const ar of arenas) for (const li of LAY) {
    const by = LV.map(lv => out.filter(r => r.ar === ar && r.li === li && r.lv === lv)), w = by.flat().reduce((m, r) => (r.worst > m.worst ? r : m));
    console.log(`${ar} ${li ?? "frei"}`.padEnd(16), by.map(r => (sum(r, x => x.goals) / r.length).toFixed(1).padStart(5)).join(" "), "|", by.map(r => `${(100 * sum(r, x => x.lying) / sum(r, x => x.time)).toFixed(0)} %`.padStart(5)).join(" "), "|", `${w.worst.toFixed(0)} s (${w.where}, Stufe ${w.lv}, Startwert ${w.seed})`);
  }
} else serve(play);
