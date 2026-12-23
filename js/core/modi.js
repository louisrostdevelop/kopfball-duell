// Spielmodi, Freunde-Serie, Minispiele und Bosse (js/inhalte/modi, Anleitung: docs/inhalte.md): Auswahl, Woche, Spielregeln
// und Serienstand als reine Regeln. Ablauf: app/modi.js, Anzeige: ui/modi.js
import { MODUS_BUEHNEN, PARKPLATZ } from "../content/config.js";
import { imSpiel } from "../content/bestand.js";
import { matchLen } from "./sim/rules.js";
import { ev } from "./sim/base.js";

const kennt = new Map(MODUS_BUEHNEN.map(m => [m.id, m]));
export const modusById = id => kennt.get(id) || null;
const da = new Set(imSpiel("modi").map(d => d.id));
/** Was im Spiel auftaucht (ohne Vorrat), nach Art */
export const modiVon = typ => MODUS_BUEHNEN.filter(m => m.typ === typ && da.has(m.id));

const WOCHE = 7 * 864e5, MONTAG = 4 * 864e5;   // 5. Januar 1970: ein Montag
/** Regelsätze, der dieser Woche vorn (wechselt montags 0 Uhr UTC, auf jedem Gerät gleich, ohne Server) */
export function dieseWoche(jetzt = Date.now(), liste = modiVon("regeln")) {
  if (!liste.length) return [];
  const n = Math.floor((jetzt - MONTAG) / WOCHE) % liste.length;
  return [...liste.slice(n), ...liste.slice(0, n)];
}

/** Bühne, Regeln und Länge eines Modus für beginMatch */
export function modusSpiel(id, mehr = {}) {
  const m = modusById(id), rules = { ...m.regeln, ...mehr };
  return { arena: m.id, rules, mod: null, golden: m.golden !== false, dur: matchLen(rules).dur, train: m.typ === "mini" };
}
/** Boss, der ein Karriere-Spiel ("<liga>.<nr>") übernimmt */
export const bossVon = stufe => modiVon("boss").find(m => m.stufe === stufe) || null;

// ---------- Für die Mechanik der Module ----------
/** Spiel beenden (Minispiele haben eine eigene Uhr) */
export function abpfiff(st) { if (st.ph !== "end") { st.ph = "end"; ev(st, { t: "end" }); } }
/** Zweite Figur aus dem Weg (Minispiele ohne Gegner): einmal in zustand(st) genügt, danach bewegt sie sich nicht mehr */
export function parke(p) { p.x = p.y = PARKPLATZ; p.vx = p.vy = p.jx = p.jy = 0; p.onG = false; }

// ---------- Freunde-Serie „Bis 5 Siege“ ----------
export const SERIE_SIEGE = 5;
const LAENGE = 2 * SERIE_SIEGE - 1;
export const neueSerie = id => ({ id, spiele: [] });
/** Siege [Gastgeber, Gast]; stets aus den Spielen gerechnet */
export const siege = s => s.spiele.reduce((n, g) => { n[g.s[0] > g.s[1] ? 0 : 1]++; return n; }, [0, 0]);
export const serieAus = s => Math.max(...siege(s)) >= SERIE_SIEGE;
/** Ein gewertetes Spiel eintragen; gleicher Schlüssel, Gleichstand oder Serie vorbei: unverändert */
export function serieSpiel(s, key, tore, koepfe) {
  if (!key || tore[0] === tore[1] || serieAus(s) || s.spiele.some(g => g.key === key)) return s;
  return { ...s, spiele: [...s.spiele, { key, s: [...tore], ch: [...koepfe] }] };
}
const ganz = v => Number.isInteger(v) && v >= 0 && v <= 99;
const kurz = v => typeof v === "string" && v.length > 0 && v.length <= 24;
/** Fremden Serienstand prüfen: gesäubert oder null */
export function pruefeSerie(v) {
  if (!v || typeof v !== "object" || !kurz(v.id) || !Array.isArray(v.spiele) || v.spiele.length > LAENGE) return null;
  let s = neueSerie(v.id);
  for (const g of v.spiele) {
    if (!g || typeof g !== "object" || !kurz(g.key) || !Array.isArray(g.s) || g.s.length !== 2 || !g.s.every(ganz) || !Array.isArray(g.ch) || g.ch.length !== 2 || !g.ch.every(kurz)) return null;
    const n = serieSpiel(s, g.key, g.s, g.ch);
    if (n === s) return null;
    s = n;
  }
  return s;
}
/** Eigener und fremder Stand derselben Serie: der längere gilt; andere Serie: die des Gastgebers */
export const gleicheAb = (eigen, vomHost) => (eigen && vomHost && eigen.id === vomHost.id && eigen.spiele.length > vomHost.spiele.length ? eigen : vomHost);
/** Stand für die Bühne (st.rules.serie): gespielte Spiele, Siege */
export const serieRegel = s => { const [a, b] = siege(s); return { n: s.spiele.length, a, b }; };
