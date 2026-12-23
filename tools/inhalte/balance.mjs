// Balance eines Kopfs oder einer Arena, Computer gegen Computer (Stufe Schwer), jede Paarung auf beiden Seiten:
//   npm run labor -- balance koepfe/<id>    Siegquote gegen alle aktiven Köpfe (Ziel 45 bis 55 %), Trefferquote des Supers
//   npm run labor -- balance arenen/<id>    Tore und Ballkontakte je Minute, Siege links, je Layout; zum Vergleich das Stadion
// Köpfe in tools/botlab/supers.mjs und games.mjs, Arenen in tools/balance/arenas.mjs genauer
import { fileURLToPath } from "node:url";
import { C, P, isMainThread, pool, serve } from "../botlab/lib.mjs";

const CONTACT = new Set(["kick", "head", "poke", "squash", "smash"]);
function spiel({ chars, arena = "stadion", obs = "off", seed, super: fall }) {
  if (fall) return schuss(fall);
  const st = P.newMatch({ chars, arena, dur: 60, pus: false, golden: false, rules: { obs }, seed, bots: [2, 2] }); let kontakte = 0;
  for (let f = 0; st.ph !== "end" && f < 60 * 100; f++) { P.tick(st, [{}, {}]); for (const e of st.ev.splice(0)) if (CONTACT.has(e.t)) kontakte++; }
  return { s: st.s, kontakte, sek: 60 };
}
/** Super aus dem Mittelfeld: Tor? leer = niemand im Weg, sonst steht ein Bot vor seinem Tor */
function schuss({ ch, i, leer, seed }) {
  const st = P.newMatch({ chars: [ch, ch], arena: "stadion", dur: 60, pus: false, seed, bots: leer ? undefined : i ? [2, null] : [null, 2] }), p = st.p[i], q = st.p[1 - i], m = x => (i ? C.W - x : x);
  Object.assign(st, { ph: "play", pt: 0 }); p.x = m(520 + (seed % 5) * 90); q.x = m(leer ? 90 : C.W - 330); p.full = true; p.meter = 100; Object.assign(st.b, { x: p.x + p.dir * 85, y: 500, vx: 0, vy: 0 });
  for (let f = 0; f < 240; f++) { const c = [{}, {}]; if (f < 3) c[i] = { s: true }; P.tick(st, c); const tor = st.ev.splice(0).find(e => e.t === "goal"); if (tor) return { tor: tor.i === i ? 1 : 0 }; }
  return { tor: 0 };
}
if (!isMainThread) serve(spiel);

const pct = v => (100 * v).toFixed(0) + " %", summe = (l, f) => l.reduce((a, x) => a + f(x), 0);
export async function balance(art, id, runden = 6) {
  const lauf = jobs => pool(fileURLToPath(import.meta.url), jobs, 3);
  if (art === "koepfe") {
    const jobs = C.CHARS.filter(c => c.id !== id).flatMap((c, k) => Array.from({ length: runden }, (_, r) => ({ chars: r % 2 ? [c.id, id] : [id, c.id], ich: r % 2, seed: 100 + k * 31 + r })));
    const r = await lauf(jobs);
    const sieg = summe(r.map((x, n) => { const a = x.s[jobs[n].ich], b = x.s[1 - jobs[n].ich]; return a > b ? 1 : a === b ? 0.5 : 0; }), v => v) / r.length;
    const quote = async (ch, leer) => { const s = await lauf(Array.from({ length: 40 }, (_, n) => ({ super: { ch, i: n % 2, leer, seed: 50 + n } }))); return summe(s, x => x.tor) / s.length; };
    const andere = C.CHARS.filter((c, n) => c.id !== id && n % 5 === 0), vergleich = []; for (const c of andere) vergleich.push(await quote(c.id, false));
    console.log(`${id}: Siege ${pct(sieg)} aus ${r.length} Spielen (Streuung ±${(100 / Math.sqrt(r.length)).toFixed(0)} %), Super ins leere Tor ${pct(await quote(id, true))}, gegen Torwart ${pct(await quote(id, false))} (andere im Mittel ${pct(summe(vergleich, v => v) / vergleich.length)})`);
    return sieg;
  }
  const paare = C.CHARS.slice(0, 8), zeilen = [];
  for (const [arena, obs] of [["stadion", "off"], [id, "off"], [id, 0], [id, 1], [id, 2]]) {
    const r = await lauf(Array.from({ length: runden * 4 }, (_, n) => { const a = paare[(n >> 1) % 8].id, b = paare[((n >> 1) * 3 + 1) % 8].id; return { chars: n % 2 ? [b, a] : [a, b], arena, obs, seed: 200 + (n >> 1) }; }));
    zeilen.push({ arena, layout: obs === "off" ? "frei" : obs + 1, "Tore/min": +(summe(r, x => x.s[0] + x.s[1]) / r.length).toFixed(1), "Kontakte/min": +(summe(r, x => x.kontakte) / r.length).toFixed(0), "Tore links": pct(summe(r, x => x.s[0]) / Math.max(1, summe(r, x => x.s[0] + x.s[1]))) });
  }
  console.table(zeilen); return zeilen;
}
