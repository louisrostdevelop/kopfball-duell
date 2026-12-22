// Ganze Spiele in den Spielarten der App, mit fertiger Auswertung.
//   node tools/botlab/games.mjs heads [Spiele=2200]    Siegquote je Kopf (Bot Schwer gegen Bot Schwer, Köpfe reihum)
//   node tools/botlab/games.mjs career [je Spiel=40]   Karriere, Cup und Endlos: wie oft gewinnen verschieden gute Spieler?
// Optionen: --w=4 (gleichzeitige Prozesse), career: --me=anfaenger,b1,b2 (b0..b3 = Bot-Stufe, sonst Name aus spieler.mjs)
import { fileURLToPath } from "node:url";
import { ROOT, P, C, DT, rng, pool, serve, isMainThread, wil, pct, options } from "./lib.mjs";
import { SPIELER } from "./spieler.mjs";
const { CAREER } = await import(ROOT + "/js/content/career.js"), { gameRules } = await import(ROOT + "/js/core/career.js");

function play(j) {
  const bots = j.ctl.map(x => (/^b\d$/.test(x) ? +x[1] : null)), R = rng(j.seed * 7 + 3);
  const st = P.newMatch({ chars: j.ch, arena: j.arena || "stadion", dur: j.dur || 60, golden: true, pus: true, rules: j.rules || {}, seed: j.seed, bots });
  const f = j.ctl.map((x, i) => (bots[i] === null ? SPIELER[x](i, R) : () => ({})));
  const own = [0, 0], sup = [0, 0], supG = [0, 0];
  while (st.ph !== "end" && st.el < 400) {
    P.step(st, DT, f.map(g => g(st)));
    for (const e of st.ev.splice(0)) {
      if (e.t === "super") sup[e.i]++;
      if (e.t === "goal" && e.kind === "super") supG[e.i]++;
      if (e.t === "goal" && e.kind === "own") own[1 - e.i]++;
    }
  }
  return { tag: j.tag, me: j.me, ch: j.ch, s: st.s, el: st.el, own, sup, supG };
}

const H = C.CHARS.map(c => c.id), AR = C.ARENAS.map(a => a.id);
/** Jeder Kopf gleich oft, jede Paarung auf beiden Seiten */
function heads(n) {
  const out = [];
  for (let k = 0; out.length < n; k++) for (const a of H) { const i = H.indexOf(a), b = H[(i + 1 + k % (H.length - 1)) % H.length]; out.push({ seed: 1000 + out.length, ctl: ["b2", "b2"], ch: [a, b] }, { seed: 1000 + out.length, ctl: ["b2", "b2"], ch: [b, a] }); }
  return out.slice(0, n);
}
/** Spieler (links, mit einem der Startköpfe) gegen die Gegner aus Karriere (career.js), Cup und Endlos (js/app/modes.js) */
function career(n, who) {
  const games = CAREER.flatMap((l, li) => l.games.map((g, gi) => { const rules = gameRules(li, gi); return { tag: `Karriere ${li + 1}.${gi + 1} ${g.ch}`, lv: g.diff, arena: g.arena, dur: P.matchLen(rules).dur, rules, opp: () => g.ch }; }));
  for (let r = 0; r < 3; r++) games.push({ tag: `Cup Runde ${r + 1}`, lv: [1, 2, 3][r], dur: 60, rules: {}, opp: k => H[(k * 5 + 3) % H.length], mix: 1 });
  for (const s of [0, 2, 5]) games.push({ tag: `Endlos ab Sieg ${s}`, lv: s < 2 ? 1 : s < 5 ? 2 : 3, dur: 90, rules: { len: "w3", ...(s >= 2 ? { obs: "rnd" } : {}) }, opp: k => H[(k * 5 + 3) % H.length], mix: 1 });
  return games.flatMap(g => who.flatMap(me => Array.from({ length: n }, (_, k) => ({ tag: `${g.tag} | Stufe ${g.lv}`, me, seed: 60000 + k, ctl: [me, "b" + g.lv], ch: [H[k % 3], g.opp(k)], arena: g.mix ? AR[k % AR.length] : g.arena, dur: g.dur, rules: g.rules }))));
}

if (isMainThread) {
  const { pos, opt } = options(), [job, n] = pos, who = (opt.me || "anfaenger,b1,b2").split(",");
  const jobs = job === "heads" ? heads(+(n || 2200)) : job === "career" ? career(+(n || 40), who) : null;
  if (!jobs) { console.error("Aufruf: node tools/botlab/games.mjs heads|career [Spiele]"); process.exit(2); }
  const out = await pool(fileURLToPath(import.meta.url), jobs, +(opt.w || 4));
  if (job === "heads") {
    const rows = H.map(h => { const x = { h, n: 0, w: 0, gf: 0, ga: 0, own: 0, sup: 0, supG: 0 }; for (const r of out) r.ch.forEach((c, i) => { if (c !== h) return; x.n++; x.w += r.s[i] > r.s[1 - i]; x.gf += r.s[i]; x.ga += r.s[1 - i]; x.own += r.own[i]; x.sup += r.sup[i]; x.supG += r.supG[i]; }); return x; });
    console.log(`${out.length} Spiele, Schwer gegen Schwer, links gewinnt ${pct(out.filter(r => r.s[0] > r.s[1]).length / out.length)}`);
    for (const x of rows.sort((a, b) => b.w / b.n - a.w / a.n)) console.log(`${C.charById(x.h).name.padEnd(12)} ${C.charById(x.h).super.padEnd(10)} ${pct(x.w / x.n).padStart(7)} [${wil(x.w, x.n).map(pct).join(" – ")}] n=${x.n} | Tore ${(x.gf / x.n).toFixed(2)}:${(x.ga / x.n).toFixed(2)} | Eigentore ${(x.own / x.n).toFixed(2)} | Supers je Spiel ${(x.sup / x.n).toFixed(2)}, davon Tor ${pct(x.supG / Math.max(1, x.sup))}`);
  } else for (const tag of new Set(out.map(r => r.tag))) console.log(tag.padEnd(34), who.map(me => { const r = out.filter(x => x.tag === tag && x.me === me), a = f => r.reduce((s, x) => s + f(x), 0) / r.length; return `${me} gewinnt ${pct(a(x => x.s[0] > x.s[1])).padStart(7)} (${a(x => x.s[0]).toFixed(1)}:${a(x => x.s[1]).toFixed(1)}, ${a(x => x.el).toFixed(0)} s)`; }).join(" | "));
} else serve(play);
