// duel.mjs "A-B,C-D" n [--v='{"x":{"base":3,"react":0.1}}'] [--ar=stadion|mix] [--len=60] [--seed=8000] [--w=4]
// Spieler: n0..n3 = neuer Stand (HS_ROOT), o0..o3 = Vergleichsstand (HS_OLD), Name aus --v = neuer Stand mit geänderten Werten
import { fileURLToPath, pathToFileURL } from "node:url";
import { P, C, DT, ROOT, pool, serve, isMainThread, workerData, wil, pct } from "./lib.mjs";
const args = process.argv.slice(2), pos = args.filter(a => !a.startsWith("--")), opt = isMainThread ? Object.fromEntries(args.filter(a => a.startsWith("--")).map(a => { const i = a.indexOf("="); return [a.slice(2, i), a.slice(i + 1)]; })) : workerData.opt;
const OLD = process.env.HS_OLD ? pathToFileURL(process.env.HS_OLD).href : ROOT, V = opt.v ? JSON.parse(opt.v) : {};
const N = { b: await import(ROOT + "/js/core/bot/brain.js"), L: (await import(ROOT + "/js/core/bot/levels.js")).LEVELS };
const O = { b: await import(OLD + "/js/core/bot/brain.js"), L: (await import(OLD + "/js/core/bot/levels.js")).LEVELS };
const W = await import(ROOT + "/js/core/bot/world.js");
const idx = {}; for (const [k, v] of Object.entries(V)) { idx[k] = N.L.length; N.L.push({ ...N.L[v.base ?? 3], ...v }); }
const who = s => (s[0] === "o" && s.length === 2 ? { m: O, lv: +s[1] } : s[0] === "n" && s.length === 2 ? { m: N, lv: +s[1] } : { m: N, lv: idx[s] });
const H = C.CHARS.map(c => c.id), AR = C.ARENAS.map(a => a.id);
function play(j) {
  const st = P.newMatch({ chars: j.ch, arena: j.ar, dur: +(opt.len || 60), golden: true, pus: true, rules: j.rules || {}, seed: j.seed });
  const w = j.p.map(who), B = w.map((x, i) => x.m.b.makeBrain(i, x.lv, st.rng));
  const self = [0, 0], own = [0, 0], sup = [0, 0], supG = [0, 0], ko = [0, 0], kinds = [{}, {}], us = [0, 0]; const snap = [null, null]; let koT = 0;
  while (st.ph !== "end" && st.el < 400) {
    const inp = w.map((x, i) => { const t = performance.now(), c = x.m.b.brainInput(st, B[i], DT); us[i] += performance.now() - t; return c; });
    const pre = { ...st.b }, lt = st.b.lt; P.step(st, DT, inp);
    if (st.b.lt !== lt && st.b.lt >= 0) snap[st.b.lt] = pre;
    if (st.ph === "play") koT += DT; else if (st.ph !== "goal") koT = 0;
    for (const e of st.ev.splice(0)) { if (e.t === "super") sup[e.i]++; if (e.t === "goal") { if (koT < 3) ko[e.i]++; kinds[e.i][e.kind] = (kinds[e.i][e.kind] || 0) + 1; if (e.kind === "super") supG[e.i]++; if (e.kind === "own") { const x = 1 - e.i; own[x]++; const s = snap[x]; if (s && W.ballPath(W.ballEnv(st), s, 2, 1 / 60).goal !== e.i) self[x]++; } } }
  }
  return { s: st.s, self, own, sup, supG, ko, kinds, us, n: st.el * 120 };
}
if (isMainThread) {
  const n = +(pos[1] || 100), seed = +(opt.seed || 8000), jobs = [];
  for (const pr of pos[0].split(",")) { const [a, b] = pr.split("-"); for (let k = 0; k < n; k++) { const f = k % 2, h = k >> 1, ch = [H[h % H.length], H[(h * 5 + 3 + Math.floor(h / H.length)) % H.length]]; jobs.push({ tag: pr, f, seed: seed + h, p: f ? [b, a] : [a, b], ch, ar: opt.ar === "mix" ? AR[h % AR.length] : opt.ar || "stadion", rules: opt.rules ? JSON.parse(opt.rules) : {} }); } }
  const out = await pool(fileURLToPath(import.meta.url), jobs, +(opt.w || 4), { opt });
  for (const pr of pos[0].split(",")) { const r = out.filter((_, i) => jobs[i].tag === pr), J = jobs.filter(j => j.tag === pr), A = (x, i) => J[i].f ? 1 : 0, sum = f => r.reduce((s, x, i) => s + f(x, A(x, i)), 0), m = f => (sum(f) / r.length).toFixed(2);
    const wB = sum((x, a) => x.s[1 - a] > x.s[a]), q = f => `${m((x, a) => f(x)[a])}:${m((x, a) => f(x)[1 - a])}`; const ks = ["kick", "head", "super", "own", "slide"].map(k => k + " " + q(x => x.kinds.map(z => z[k] || 0))).join(" ");
    console.log(`${pr}: zweiter gewinnt ${pct(wB / r.length)} [${wil(wB, r.length).map(pct).join("–")}] n=${r.length} Tore ${q(x => x.s)} selbst ${q(x => x.self)} Supers ${q(x => x.sup)} Anstoß ${q(x => x.ko)} | ${ks} | µs/Schritt ${q(x => x.us.map(u => u * 1000 / x.n))}`); }
} else serve(play);
