// 3./4. Spiele zwischen Steuerungen, Rohdaten je Spiel. node games.mjs <auftrag> [n] → out-<auftrag>.json
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { ROOT, P, C, DT, rng, pick, CTL, pool, serve, isMainThread } from "./lib.mjs";
import { TRICKS } from "./tricks.mjs";
const CA = await import(ROOT + "/js/content/career.js"), CR = await import(ROOT + "/js/core/career.js");
Object.assign(CTL, TRICKS);
export function play(j) {
  const R = rng(j.seed * 7 + 3), c = j.ctl, o = { chars: j.ch, arena: j.arena || "stadion", dur: j.dur || 60, golden: !!j.golden, pus: j.pus !== false, rules: j.rules || {}, seed: j.seed, mod: j.mod || null, levels: j.levels, fair: !!j.fair };
  if (c.some(x => x[0] === "b")) o.bots = c.map(x => (x[0] === "b" && x.length === 2 ? +x[1] : x === "keeper" ? { level: 1, keeper: true } : null));
  const st = P.newMatch(o), f = c.map((x, i) => (CTL[x] ? CTL[x](i, R) : () => ({})));
  const r = { j, s: null, sup: [], pu: [], koWin: [], own: [0, 0], kinds: {}, stun: [0, 0], el: 0 }; let playT = 0;
  const open = [];
  while (st.ph !== "end" && st.el < 400) {
    P.step(st, DT, f.map(g => g(st)));
    if (st.ph === "play") { playT += DT; st.p.forEach((p, i) => { if (p.stun > 0 || p.frz > 0) r.stun[i] += DT; }); }
    for (const e of st.ev.splice(0)) {
      if (e.t === "super") { const x = { i: e.i, k: e.k, t: playT, d: Math.abs(e.x - (e.i ? 0 : C.W)), g: 0, own: 0, save: 0 }; r.sup.push(x); open.push({ x, until: playT + 4 }); }
      if (e.t === "save") for (const q of open) if (q.until > playT) q.x.save = 1;
      if (e.t === "pu") r.pu.push({ i: e.i, k: e.k, t: playT, gf: 0, ga: 0 });
      if (e.t === "goal") { r.kinds[e.kind] = (r.kinds[e.kind] || 0) + 1; if (e.kind === "own") r.own[1 - e.i]++;
        for (const q of open.splice(0)) if (q.until > playT) { if (e.i === q.x.i) q.x.g = 1; else q.x.own = 1; }
        for (const u of r.pu) if (playT - u.t < 10 && !u.c) { if (u.i === e.i) u.gf = 1; else u.ga = 1; u.c = 1; }
      }
    }
  }
  r.s = st.s; r.el = playT; r.gold = st.gold; r.stats = st.stats;
  return r;
}
const H = C.CHARS.map(c => c.id);
const JOBS = {
  heads: n => { const R = rng(99), out = []; for (let k = 0; k < n; k++) { const a = H[k % H.length]; let b = pick(R, H); if (a === b) b = H[(k + 7) % H.length] === a ? H[(k + 5) % H.length] : H[(k + 7) % H.length]; out.push({ seed: 1000 + k, ctl: ["b2", "b2"], ch: (Math.floor(k / H.length) % 2) ? [b, a] : [a, b] }); } return out; },
  levels: n => [4, 7, 10].flatMap(lv => Array.from({ length: n }, (_, k) => ({ tag: "lv" + lv, seed: 5000 + k, ctl: ["b2", "b2"], ch: [H[k % 6], H[k % 6]], levels: k % 2 ? [1, lv] : [lv, 1] }))),
  tiers: n => [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]].flatMap(([a, b]) => Array.from({ length: n }, (_, k) => ({ tag: a + "-" + b, seed: 8000 + k, ctl: k % 2 ? ["b" + b, "b" + a] : ["b" + a, "b" + b], ch: [H[k % H.length], H[(k * 5 + 3) % H.length]], golden: true }))),
  tiers2: n => [[1, 2], [2, 3]].flatMap(([a, b]) => Array.from({ length: n }, (_, k) => ({ tag: a + "-" + b, seed: 90000 + k, ctl: k % 2 ? ["b" + b, "b" + a] : ["b" + a, "b" + b], ch: [H[k % H.length], H[(k * 5 + 3) % H.length]], golden: true }))),
  tricks: n => Object.keys(TRICKS).flatMap(t => [0, 1, 2, 3].flatMap(b => Array.from({ length: n }, (_, k) => ({ tag: t + " gegen b" + b, seed: 11000 + k, ctl: k % 2 ? ["b" + b, t] : [t, "b" + b], ch: k % 2 ? [H[(k * 5 + 3) % H.length], "kalle"] : ["kalle", H[(k * 5 + 3) % H.length]], golden: true })))),
  camper: n => ["camper_mensch", "zeitspiel"].flatMap(t => [0, 1, 2, 3].flatMap(b => Array.from({ length: n }, (_, k) => ({ tag: t + " gegen b" + b, seed: 13000 + k, ctl: k % 2 ? ["b" + b, t] : [t, "b" + b], ch: k % 2 ? [H[(k * 5 + 3) % H.length], "kalle"] : ["kalle", H[(k * 5 + 3) % H.length]], golden: true })))),
  career: n => CA.CAREER.flatMap((l, li) => l.games.flatMap((g, gi) => ["b1", "camper_mensch"].flatMap(me => Array.from({ length: n }, (_, k) => { const rules = CR.gameRules(li, gi); return { tag: `${li + 1}.${gi + 1} ${g.ch} Stufe ${g.diff} ${g.arena} ${g.len} ${g.set || ""} ${g.obs || ""}|${me}`, seed: 60000 + k, ctl: [me, "b" + g.diff], ch: [H[k % 3], g.ch], arena: g.arena, dur: P.matchLen(rules).dur, rules, golden: true }; })))),
  mirror: n => Array.from({ length: n }, (_, k) => ({ seed: 30000 + k, ctl: ["b3", "b3"], ch: [H[k % H.length], H[k % H.length]], arena: C.ARENAS[k % C.ARENAS.length].id, rules: k % 2 ? { obs: k % 3 } : {} })),
};
if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , job, n = "100", w = "8"] = process.argv;
  const t0 = Date.now(), out = await pool(fileURLToPath(import.meta.url), JOBS[job](+n), +w);
  fs.writeFileSync(`out-${job}.json`, JSON.stringify(out));
  console.log(job, out.length, "Spiele in", ((Date.now() - t0) / 1000).toFixed(0), "s");
} else if (!isMainThread) serve(play);
