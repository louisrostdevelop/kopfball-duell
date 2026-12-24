// Arenen auf Fairness prüfen: gleich starke Computer gegeneinander, Köpfe je Spielpaar getauscht.
//   node tools/balance/seiten.mjs [Spiele je Layout=100] [--ar=zug,tisch] [--w=4] [--off] (auch ohne Hindernisse) [--seed=7000]
// Je Layout: Anteil der Tore und Siege links, Tore je Spiel (90 s), Anteil der Spielzeit mit mehr als 3 s ohne
// Ballkontakt, längste Zeit ohne Kontakt und längstes Liegen des Balls (Umkreis 40 px).
import { fileURLToPath } from "node:url";
import { P, C, DT, pool, serve, isMainThread, options } from "../botlab/lib.mjs";

function play(j) {
  const H = C.CHARS.map(c => c.id), a = H[(j.k >> 1) % H.length], b = H[((j.k >> 1) * 7 + 5) % H.length];
  const st = P.newMatch({ chars: j.k % 2 ? [b, a] : [a, b], arena: j.ar, dur: 90, pus: true, golden: false, rules: j.li === null ? {} : { obs: j.li }, seed: j.seed + j.k * 13, bots: [2, 2] });
  let time = 0, gap = 0, idle = 0, worst = 0, touches = 0, x = 0, y = 0, still = 0, lie = 0;
  while (st.ph !== "end" && st.el < 220) {
    P.step(st, DT, [{}, {}]); st.ev.length = 0;
    if (st.ph !== "play") { gap = still = 0; continue; }
    time += DT; gap = st.b.tch < DT * 1.5 ? 0 : gap + DT;
    if (gap > 3) idle += DT;
    if (gap > worst) worst = gap;
    if (Math.hypot(st.b.x - x, st.b.y - y) > 40) { x = st.b.x; y = st.b.y; still = 0; } else { still += DT; if (still > lie) lie = still; }
  }
  for (const s of st.stats) touches += s.shots + s.heads;
  return { ...j, s: st.s, time, idle, worst, lie, touches };
}

if (isMainThread) {
  const { pos, opt } = options(), n = +(pos[0] || 100), only = opt.ar && opt.ar.split(","), jobs = [], LAY = opt.off ? [null, 0, 1, 2] : [0, 1, 2];
  const arenas = C.ARENAS.map(a => a.id).filter(a => !only || only.includes(a));
  for (const ar of arenas) for (const li of LAY) for (let k = 0; k < n; k++) jobs.push({ ar, li, k, seed: +(opt.seed || 7000) });
  const out = await pool(fileURLToPath(import.meta.url), jobs, +(opt.w || 4)), sum = (r, f) => r.reduce((s, x) => s + f(x), 0);
  const line = (name, r) => {
    const l = sum(r, x => x.s[0]), g = l + sum(r, x => x.s[1]), wins = r.filter(x => x.s[0] !== x.s[1]), pc = v => (100 * v).toFixed(1).padStart(5) + " %";
    console.log(name.padEnd(14), `Tore links ${pc(l / g)} | Siege links ${pc(wins.filter(x => x.s[0] > x.s[1]).length / wins.length)} | Tore je Spiel ${(g / r.length).toFixed(1).padStart(4)} | Kontakte/min ${(60 * sum(r, x => x.touches) / sum(r, x => x.time)).toFixed(0)} | ohne Kontakt > 3 s ${pc(sum(r, x => x.idle) / sum(r, x => x.time))} | längste ${Math.max(...r.map(x => x.worst)).toFixed(1)} s | liegt ${Math.max(...r.map(x => x.lie)).toFixed(1)} s`);
  };
  for (const ar of arenas) { for (const li of LAY) line(`${ar} ${li ?? "frei"}`, out.filter(r => r.ar === ar && r.li === li)); line(`${ar} alle`, out.filter(r => r.ar === ar)); }
} else serve(play);
