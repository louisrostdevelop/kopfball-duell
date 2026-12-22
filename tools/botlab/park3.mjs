// H1 umfassend: Spieler führt 1:0, 60 s, steht still; Ball ruht vor ihm / hinter ihm / zwischen Blöcken. Bot-Berührung, Zeit bis dahin, Gegentor
import { fileURLToPath } from "node:url";
import { P, C, DT, rng, pool, serve, isMainThread } from "./lib.mjs";
const SC = { vor: {}, hinter: {}, tiefsee2: { ar: "tiefsee", rules: { obs: 2 } }, tiefseeN: { ar: "tiefsee", rules: { obs: 2 } }, eis: { ar: "eis" }, zappelt: { wig: 1 }, haelt: { held: 1 } };
function one(j) { const s = SC[j.sc], R = rng(j.k), st = P.newMatch({ chars: ["kalle", C.CHARS[j.k % 22].id], arena: s.ar || ["stadion", "strand", "neon", "mond"][j.k % 4], dur: 90, pus: true, golden: true, rules: s.rules || {}, seed: j.k, bots: [null, j.lv] });
  let bx = 200 + R() * 500, hx = Math.max(60, bx - 110); if (j.sc === "hinter") { bx = 170 + R() * 300; hx = bx + 105; } if (j.sc === "tiefsee2") { bx = C.W / 2 - 60 + R() * 120; hx = C.W / 2 - 160; } if (j.sc === "tiefseeN") { bx = C.W / 2 - 60 + R() * 120; hx = 300; }
  st.ph = "play"; st.t = 60; st.s = [1, 0]; st.b.lt = 0; Object.assign(st.b, { x: bx, y: C.G - 24, vx: 0, vy: 0 }); st.p[0].x = hx; if (j.sc === "tiefsee2") st.p[0].y = 560 - 54; st.p[1].x = 1000 + R() * 500; let at = 99, m = 0;
  while (st.ph === "play" && !st.gold && st.el < 70) { m++; const c = s.wig ? { l: m % 60 < 12, r: m % 60 >= 30 && m % 60 < 42 } : {}; P.step(st, DT, [c, {}]); st.ev.length = 0; if (st.b.lt === 1 && at === 99) at = st.el; }
  return { ...j, at, g: st.s[1], lead: st.s[0] > st.s[1] && (st.t <= 0) }; }
if (isMainThread) { const N = +(process.argv[2] || 24), jobs = Object.keys(SC).flatMap(sc => [0, 1, 2, 3].flatMap(lv => Array.from({ length: N }, (_, k) => ({ sc, lv, k })))); const out = await pool(fileURLToPath(import.meta.url), jobs, 4);
  for (const sc of Object.keys(SC)) console.log(sc.padEnd(9), [0, 1, 2, 3].map(lv => { const r = out.filter(o => o.sc === sc && o.lv === lv), t = r.map(o => o.at).sort((a, b) => a - b); return `St.${lv}: berührt ${r.filter(o => o.at < 99).length}/${N} Median ${t[N >> 1].toFixed(1)} s, max ${t[N - 1].toFixed(1)} · Führung gehalten ${r.filter(o => o.lead).length}`; }).join(" | ")); } else serve(one);
