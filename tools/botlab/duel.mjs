// Zwei Spieler gegeneinander, viele Spiele, Köpfe und Seiten gleich verteilt: 924 Spiele = jede der 22 x 21 Kopf-Paarungen
// einmal je Seite. Weniger Spiele decken nicht alle Paarungen ab und können um mehrere Prozentpunkte daneben liegen.
//   node tools/botlab/duel.mjs "n0-n1,n1-n2,n2-n3" [Spiele=924] [Optionen]
// Spieler: n0..n3 = Bot aus diesem Repo (Locker, Normal, Schwer, Legende), o0..o3 = Bot des Vergleichsstands (HS_OLD),
//   ein Name aus --v = Bot aus diesem Repo mit geänderten Stufenwerten, oder eine einfache Spielweise (spieler.mjs)
// Optionen: --v='{"x":{"base":3,"react":0.1}}'  --ar=stadion|<Arena>|mix  --len=60 (s)  --rules='{"floor":"ice"}'
//   --seed=8000  --w=4 (gleichzeitige Prozesse)
// Vergleichsstand: git worktree add --detach /irgendwo/alt <commit>, dann HS_OLD=/irgendwo/alt davor setzen. Beide Stände
// spielen in der Physik dieses Repos; gemessen wird nur der Bot. "selbst" = Eigentore, die ohne die eigene Berührung
// nicht gefallen wären. Rechenzeit je Physikschritt und Bot (nur Vergleiche im selben Lauf gelten).
import { fileURLToPath, pathToFileURL } from "node:url";
import { P, C, DT, ROOT, pool, serve, isMainThread, workerData, wil, pct, rng, options } from "./lib.mjs";
import { SPIELER } from "./spieler.mjs";
const { pos, opt } = isMainThread ? options() : { pos: [], opt: workerData.opt };
const load = async r => ({ b: await import(r + "/js/core/bot/brain.js"), L: (await import(r + "/js/core/bot/levels.js")).LEVELS });
const N = await load(ROOT), O = process.env.HS_OLD ? await load(pathToFileURL(process.env.HS_OLD).href) : null;
const W = await import(ROOT + "/js/core/bot/world.js");
const V = opt.v ? JSON.parse(opt.v) : {}, idx = {};
for (const [k, v] of Object.entries(V)) { idx[k] = N.L.length; N.L.push({ ...N.L[v.base ?? 3], ...v }); }

function player(name, i, st, seed) {
  if (name in SPIELER) { const f = SPIELER[name](i, rng(seed * 7 + 3 + i)); return () => f(st); }
  const old = /^o\d$/.test(name), m = old ? O : N, lv = name in idx ? idx[name] : /^[no]\d$/.test(name) ? +name[1] : NaN;
  if (!m || Number.isNaN(lv)) throw new Error(old ? "HS_OLD fehlt" : `Unbekannter Spieler ${name}`);
  const B = m.b.makeBrain(i, lv, st.rng);
  return () => m.b.brainInput(st, B, DT);
}

function play(j) {
  const st = P.newMatch({ chars: j.ch, arena: j.ar, dur: +(opt.len || 60), golden: true, pus: true, rules: j.rules, seed: j.seed });
  const f = j.p.map((name, i) => player(name, i, st, j.seed));
  const r = { self: [0, 0], sup: [0, 0], supG: [0, 0], ko: [0, 0], us: [0, 0] }, snap = [null, null];
  let since = 0;
  while (st.ph !== "end" && st.el < 400) {
    const inp = f.map((g, i) => { const t = performance.now(), c = g(); r.us[i] += performance.now() - t; return c; });
    const pre = { ...st.b }, lt = st.b.lt;
    P.step(st, DT, inp);
    if (st.b.lt !== lt && st.b.lt >= 0) snap[st.b.lt] = pre;
    if (st.ph === "play") since += DT; else if (st.ph !== "goal") since = 0;
    for (const e of st.ev.splice(0)) {
      if (e.t === "super") r.sup[e.i]++;
      if (e.t !== "goal") continue;
      if (since < 3) r.ko[e.i]++;
      if (e.kind === "super") r.supG[e.i]++;
      // Eigentor: wäre der Ball ohne die letzte Berührung auch reingegangen?
      if (e.kind === "own") { const x = 1 - e.i, s = snap[x]; if (s && W.ballPath(W.ballEnv(st), s, 2, 1 / 60).goal !== e.i) r.self[x]++; }
    }
  }
  return { s: st.s, n: st.el * 120, ...r };
}

if (isMainThread) {
  const n = +(pos[1] || 924), seed = +(opt.seed || 8000), H = C.CHARS.map(c => c.id), AR = C.ARENAS.map(a => a.id), rules = opt.rules ? JSON.parse(opt.rules) : {};
  for (const pair of pos[0].split(",")) {
    const [A, B] = pair.split("-"), jobs = Array.from({ length: n }, (_, k) => {
      const flip = k % 2, h = k >> 1, g = h % H.length, ch = [H[g], H[(g + 1 + Math.floor(h / H.length) % (H.length - 1)) % H.length]];
      return { seed: seed + h, p: flip ? [B, A] : [A, B], ch, ar: opt.ar === "mix" ? AR[h % AR.length] : opt.ar || "stadion", rules };
    });
    const r = await pool(fileURLToPath(import.meta.url), jobs, +(opt.w || 4), { opt });
    const sum = f => r.reduce((s, x, k) => s + f(x, k % 2), 0), avg = f => (sum(f) / n).toFixed(2), both = k => `${avg((x, a) => x[k][a])}:${avg((x, a) => x[k][1 - a])}`;
    const w = sum((x, a) => x.s[1 - a] > x.s[a]), d = sum(x => x.s[0] === x.s[1]), us = i => (1000 * sum((x, a) => x.us[i ? 1 - a : a]) / sum(x => x.n)).toFixed(1);
    console.log(`${B} schlägt ${A}: ${pct(w / n)} [${wil(w, n).map(pct).join(" – ")}], Remis ${d}, ${n} Spiele | Tore ${both("s")} | selbst ${both("self")} | Supers ${both("sup")}, Tore daraus ${both("supG")} | Tore unter 3 s nach Anstoß ${both("ko")} | µs/Schritt ${us(0)}:${us(1)}`);
  }
} else serve(play);
