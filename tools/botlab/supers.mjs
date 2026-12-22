// Wie oft hält der Bot jeden Super? Der Schütze zündet aus drei Entfernungen, der Bot steht vor seinem Tor (200 bis 450 px).
//   node tools/botlab/supers.mjs [Versuche je Entfernung=40] [--super=stone,meteor] [--stufen=0,1,2,3] [--w=4]
// Ausgabe je Super: Torquote ins leere Tor und gegen jede Stufe (gehalten = Rest), sortiert nach dem Schnitt der Stufen
import { fileURLToPath } from "node:url";
import { P, C, DT, rng, pool, serve, isMainThread, wil, pct, options } from "./lib.mjs";
const FROM = [400, 880, 1250];   // Abstand des Schützen von der eigenen Wand

function shot(j) {
  const R = rng(j.seed), i = j.side, empty = j.lv === null, m = x => (i ? C.W - x : x);
  const st = P.newMatch({ chars: i ? ["kalle", j.ch] : [j.ch, "kalle"], arena: j.ar, dur: 90, pus: false, golden: false, rules: {}, seed: j.seed, bots: empty ? undefined : i ? [j.lv, null] : [null, j.lv] });
  const a = st.p[i], d = st.p[1 - i];
  st.ph = "play"; st.b.lt = 1 - i; a.full = true; a.meter = 100; a.x = m(j.x); d.x = m(empty ? 200 : C.W - 200 - R() * 250);
  const hold = () => { Object.assign(st.b, { x: m(j.x + 85), y: 470 + R() * 100, vx: 0, vy: 0 }); a.x = m(j.x); if (empty) d.x = m(200); };
  hold();
  for (let t = 0; t < 0.25; t += DT) { P.step(st, DT, [{}, {}]); hold(); }
  st.ev.length = 0;
  for (let t = 0; t < 5; t += DT) {
    P.step(st, DT, t < 0.05 ? [0, 1].map(k => (k === i ? { s: true } : {})) : [{}, {}]);
    for (const e of st.ev.splice(0)) if (e.t === "goal") return e.i === i ? 1 : 0;
  }
  return 0;
}

if (isMainThread) {
  const { pos, opt } = options(), n = +(pos[0] || 40), only = opt.super && opt.super.split(","), lvs = [null, ...(opt.stufen || "0,1,2,3").split(",").map(Number)];
  const ch = C.CHARS.filter(c => !only || only.includes(c.super)), jobs = [];
  for (const c of ch) for (const lv of lvs) for (const x of FROM) for (let k = 0; k < (lv === null ? 6 : n); k++) jobs.push({ ch: c.id, lv, x, seed: 500 + k, side: k % 2, ar: opt.ar || "stadion" });
  const out = await pool(fileURLToPath(import.meta.url), jobs, +(opt.w || 4));
  const rate = (id, lv) => { const g = out.filter((_, k) => jobs[k].ch === id && jobs[k].lv === lv); return [g.reduce((s, x) => s + x, 0), g.length]; };
  const rows = ch.map(c => ({ c, r: lvs.map(lv => rate(c.id, lv)) })), mean = r => r.slice(1).reduce((s, [g, k]) => s + g / k, 0) / (r.length - 1);
  console.log("Super (Kopf)".padEnd(26), lvs.map(l => (l === null ? "leeres Tor" : "Stufe " + l).padStart(10)).join(" "), "   Schnitt   95-%-Bereich je Stufe");
  for (const { c, r } of rows.sort((a, b) => mean(b.r) - mean(a.r))) console.log(`${c.super} (${c.name})`.padEnd(26), r.map(([g, k]) => pct(g / k).padStart(10)).join(" "), pct(mean(r)).padStart(10), "  ", r.slice(1).map(([g, k]) => `±${(50 * (wil(g, k)[1] - wil(g, k)[0])).toFixed(0)}`).join(" "));
  console.log("Schnitt aller Supers".padEnd(26), lvs.map((_, k) => pct(rows.reduce((s, x) => s + x.r[k][0] / x.r[k][1], 0) / rows.length).padStart(10)).join(" "));
} else serve(shot);
