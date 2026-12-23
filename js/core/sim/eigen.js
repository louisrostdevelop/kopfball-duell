// Eigene Mechanik von Arenen, Spielmodi und Köpfen aus js/inhalte/<art>/<id>/mechanik.js (Vertrag: docs/inhalte.md). Der Zustand
// eines Moduls liegt im Spielzustand (st.ix.arena, st.ix.k0, st.ix.k1): so reist er in Kopie, Prüfsumme und Korrektur mit.
// Wer keine eigene Mechanik hat, lässt den Spielzustand unverändert (kein Feld ix).
import { MECHANIK } from "../../inhalte/_erzeugt/mechanik.js";

const KEIN = {};
/** Mechanik der Arena bzw. des Kopfs (leer, wenn es keine gibt) */
const arenaM = st => MECHANIK.arenen[st.arena] || MECHANIK.modi[st.arena] || KEIN;
const kopfM = (st, i) => MECHANIK.koepfe[st.p[i].ch] || KEIN;
/** fn(Mechanik, Schlüssel in st.ix, Seite) für Arena und beide Köpfe */
function jede(st, fn) { fn(arenaM(st), "arena", -1); fn(kopfM(st, 0), "k0", 0); fn(kopfM(st, 1), "k1", 1); }
const z = (st, key) => (st.ix ? st.ix[key] : undefined);

/** Spielbeginn (neu) und jeder Anstoß: Zustand der Module anlegen; bleibt: true behält ihn über den Anstoß */
export function eigenStart(st, neu) {
  jede(st, (m, key, i) => {
    if (!m.zustand || (!neu && m.bleibt)) return;
    (st.ix ||= {})[key] = m.zustand(st, i);
  });
}
/** Einmal je Physikschritt im laufenden Spiel */
export function eigenSchritt(st, dt) { jede(st, (m, key, i) => { if (m.schritt) m.schritt(st, z(st, key), dt, i); }); }
// Nur für die Bühne (Arena oder Spielmodus):
/** Ganz am Anfang jedes Physikschritts, in jeder Phase */
export function eigenVorher(st, dt) { const m = arenaM(st); if (m.vorher) m.vorher(st, z(st, "arena"), dt); }
/** Eingaben beider Spieler, wie die Bühne sie zulässt (eingabe in mechanik.js); auch die des Bots */
export function eigenEingabe(st, inp) { const m = arenaM(st); return m.eingabe ? st.p.map((p, i) => m.eingabe(st, z(st, "arena"), p, inp[i] || {})) : inp; }
/** Spieler p hat den Ball gerade berührt (womit: st.b.ltk); neu: kein Nachschritt derselben Berührung */
export function eigenBeruehrt(st, p, b, neu) { const m = arenaM(st); if (m.beruehrt) m.beruehrt(st, z(st, "arena"), p, b, neu); }
/** Faktor für die Ballgröße (1, solange die Bühne noch keinen Zustand hat) */
export const eigenGroesse = st => { const m = arenaM(st), v = z(st, "arena"); return m.groesse && (v || !m.zustand) ? m.groesse(st, v) : 1; };
/** Nach einem Torjubel: ist das Spiel damit aus? */
export const eigenSchluss = st => { const m = arenaM(st); return !!(m.schluss && m.schluss(st, z(st, "arena"))); };
/** Nach der Bewegung eines Spielers (nicht in der Vorausrechnung des Bots: dort ist st.obs null) */
export function eigenSpieler(st, p, dt) { if (st.obs) jede(st, (m, key, i) => { if (m.spieler) m.spieler(st, z(st, key), p, dt, i); }); }
/** Wirkt ein Modul auf den Ball? */
export const eigenAmBall = st => !!(arenaM(st).ball || (st.p && (kopfM(st, 0).ball || kopfM(st, 1).ball)));
/**
 * Ball gegen eigene Dinge der Module; läuft auch in der Vorausrechnung des Bots und ändert deshalb nur den Ball. Eine
 * Berührung löscht den Effet, ball() → true heißt: nur geschoben (Wind), er bleibt
 */
export function eigenBall(st, b, dt) {
  const { vx, vy } = b; let schub = true;
  const a = arenaM(st); if (a.ball) schub = a.ball(st, z(st, "arena"), b, dt, -1) === true;
  if (st.p) for (let i = 0; i < 2; i++) { const m = kopfM(st, i); if (m.ball && m.ball(st, z(st, "k" + i), b, dt, i) !== true) schub = false; }
  if (!schub && (b.vx !== vx || b.vy !== vy)) b.spin = 0;
}

/** Rat der Module an den Bot, der nach ziel laufen will: { x, spring } */
export function eigenBot(st, p, ziel) {
  const r = { x: ziel, spring: false };
  jede(st, (m, key, i) => { const q = m.bot && m.bot(st, z(st, key), p, r.x, i); if (q) { if (q.x !== undefined) r.x = q.x; if (q.spring) r.spring = true; } });
  return r;
}

let typen = null;
/** Eigene Bauteile der Arenen (hindernisse in mechanik.js), nach dem Namen des Bauteils */
export const bauteil = t => { if (!typen) typen = new Map([...Object.values(MECHANIK.arenen), ...Object.values(MECHANIK.modi)].flatMap(m => Object.entries(m.hindernisse || {}))); return typen.get(t); };

/**
 * Liegt ein Zustand im Rahmen? g beschreibt ihn: [min, max] = Zahl, true = Ja/Nein oder 0/1, { … } = Objekt mit genau
 * diesen Feldern, { liste: n, von: … } = Liste mit höchstens n Einträgen, { eins: [...] } = einer dieser Werte
 */
export function imRahmen(v, g) {
  if (Array.isArray(g)) return typeof v === "number" && v >= g[0] && v <= g[1];
  if (g === true) return v === true || v === false || v === 0 || v === 1;
  if (!g || typeof g !== "object") return false;
  if (g.eins) return g.eins.includes(v);
  if (g.liste !== undefined) return Array.isArray(v) && v.length <= g.liste && v.every(x => imRahmen(x, g.von));
  if (v === null || typeof v !== "object" || Array.isArray(v)) return false;
  const k = Object.keys(g);
  return Object.keys(v).length === k.length && k.every(f => imRahmen(v[f], g[f]));
}
/** Eigener Zustand einer Korrektur vom Host (rbfix.js): dieselben Module, jeder Wert im Rahmen */
export function eigenOk(own, fix) {
  if (!own.ix !== !fix.ix) return false;
  if (own.ix) {
    if (typeof fix.ix !== "object" || Object.keys(own.ix).sort().join() !== Object.keys(fix.ix).sort().join()) return false;
    let ok = true; jede(own, (m, key) => { if (own.ix[key] !== undefined && !imRahmen(fix.ix[key], m.grenzen)) ok = false; });
    if (!ok) return false;
  }
  return (fix.obs || []).every(o => { const b = o && bauteil(o.t); return b ? (b.grenzen ? imRahmen(o.z, b.grenzen) : o.z === undefined) : !o || o.z === undefined; });
}
