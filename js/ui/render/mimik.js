// Mimik der Köpfe im Spiel, rein optisch: errechnet je Bild aus dem gezeigten Spielstand, was ein Gesicht macht. Nichts davon
// steht im Spielstand. Ereignisse (Pfosten, Super) merken sich die Spielzeit st.el: in der Wiederholung kommen sie an derselben
// Stelle noch einmal, nach einer Rollback-Korrektur laufen sie einfach weiter.
import { W, clamp } from "../../content/config.js";
import { back, smooth } from "./layers.js";
import { mieneZu } from "./mienen.js";

const HALTEN = { pfosten: 0.95, erleichtert: 1.1, kampf: 1, schreck: 0.9 };   // Sekunden, danach klingt es ab
const JUBEL_HAND = 1.7;
let meldungen = [], jetzt = 0;
const neu = () => ({ t: -1, el: 0, angst: 0, gespannt: 0, bx: 0, by: 0, an: {} });
const Z = [neu(), neu()];

export function leereMimik() { meldungen = []; jetzt = 0; Z[0] = neu(); Z[1] = neu(); }
function melde(i, miene) {
  if (meldungen.some(m => m.i === i && m.miene === miene && Math.abs(m.el - jetzt) < 0.4)) return;   // nach einer Korrektur noch einmal gemeldet
  meldungen.push({ i, miene, el: jetzt }); if (meldungen.length > 24) meldungen.shift();
}
/** Ball am Tor der Seite side (0 links): wer dort angreift, fasst sich an den Kopf, der andere atmet auf */
export function pfostenMimik(side) { melde(side ? 0 : 1, "pfosten"); melde(side, "erleichtert"); }
export function superMimik(i) { melde(i, "kampf"); melde(1 - i, "schreck"); }

/** Lidschluss 0..1 zur Zeit t: schnell zu, langsamer auf, je Spieler (i) versetzt und unregelmäßig, manchmal doppelt */
export function blinzeln(t, i = 0) {
  const z = t + i * 1.37, n = Math.floor(z / 2.7), h = k => { const v = Math.sin((n * 12.9898 + i * 78.233 + k) * 43.7585) * 43758.5453; return v - Math.floor(v); };
  const zu = a => (a < 0 || a > 0.21 ? 0 : a < 0.06 ? smooth(a / 0.06) : 1 - smooth((a - 0.08) / 0.13)), a = z - n * 2.7 - 0.2 - h(1) * 1.9;
  return Math.max(zu(a), h(2) > 0.85 ? zu(a - 0.27) : 0);
}
/** Große Reaktion: schlägt in gut 0,1 s ein (mit Überschwingen), hält und klingt weich ab */
const einschlag = (a, ruhig) => (a <= 0 ? 0 : ruhig ? smooth(a / 0.2) : back(a / 0.2));
const huelle = (a, halten, ruhig) => einschlag(a, ruhig) * (1 - smooth((a - halten) / 0.45));
/** Zustand an/aus mit weichem Übergang; liefert [Stärke, Sekunden seit dem Wechsel] */
function schalter(S, name, an, t, ruhig, aus = 0.22) {
  const q = (S.an[name] ||= { an: false, seit: -9, von: 0, k: 0 });
  if (q.an !== an) { q.an = an; q.seit = t; q.von = q.k; }
  const a = t - q.seit;
  q.k = an ? q.von + (1 - q.von) * einschlag(a, ruhig) : q.von * (1 - smooth(a / aus));
  return [q.k, a];
}
/** Nähe des Balls zu einem Tor 0..1, stufenlos; fliegt er darauf zu, zählt es mehr */
const naehe = (d, v) => (1 - smooth((d - W * 0.1) / (W * 0.24))) * (0.7 + 0.3 * clamp(v / 500, -1, 1));

/**
 * Mimik von Spieler p im gezeigten Spielstand st zur Anzeigezeit t. mood: Wunsch eines Emotes oder einer Torexplosion, ruhig: „Weniger
 * Bewegung“, live: kein Bild der Wiederholung,
 * zu: ein Emote hält die Augen geschlossen.
 * → { mood, k (Stärke), teile: [[Miene, Stärke], …], lid 0..1, blick: {x, y} in Feldrichtung, haende: { kopf, hoch } je 0..1 }
 */
export function mimik(st, p, t, { mood = "", ruhig = false, live = true, zu = false } = {}) {
  const { i } = p, b = st.b;
  if (Math.abs(st.el - Z[i].el) > 0.6 || t < Z[i].t || t - Z[i].t > 1) Z[i] = neu();   // Schnitt: neues Spiel, Beginn und Ende der Wiederholung
  const S = Z[i], frisch = S.t < 0, dt = frisch ? 9 : Math.min(0.05, t - S.t); S.t = t; S.el = st.el;
  if (live) { jetzt = st.el; meldungen = meldungen.filter(m => m.el < st.el + 0.6); }
  const zieh = (von, nach, tempo) => von + (nach - von) * (1 - Math.exp(-dt * tempo));

  const spielt = st.ph === "play", d = i ? W - b.x : b.x, v = i ? b.vx : -b.vx;   // Weg und Tempo zum eigenen Tor
  S.angst = zieh(S.angst, spielt ? naehe(d, v) : 0, 7);
  S.gespannt = zieh(S.gespannt, spielt ? naehe(W - d, -v) : 0, 7);
  const vor = m => meldungen.reduce((k, q) => (q.i === i && q.miene === m && q.el <= st.el ? Math.max(k, huelle(st.el - q.el, HALTEN[m], ruhig)) : k), 0);
  const an = (name, ja, aus) => schalter(S, name, ja, t, ruhig, aus);
  const [jubel, jubelT] = an("jubel", p.mood === "happy", 0.4), [traurig] = an("traurig", p.mood === "sad", 0.4);
  const kopf = vor("pfosten"), wunsch = mieneZu(mood);
  if (wunsch) S.wunsch = wunsch;
  // von unwichtig nach wichtig: das Spätere überdeckt das Frühere
  const teile = [["gespannt", S.gespannt], ["angst", S.angst], ["kampf", an("bereit", p.armed > 0)[0] * 0.6], ["anstrengung", an("schuss", p.lgS === 1)[0]],
    ["angst", an("eis", p.frz > 0)[0]], ["benommen", an("benommen", p.stun > 0)[0]], ["schreck", vor("schreck")], ["kampf", vor("kampf")],
    ["erleichtert", vor("erleichtert")], ["pfosten", kopf], ["traurig", traurig], ["jubel", jubel], [S.wunsch || "traurig", an("wunsch", !!wunsch, 0.3)[0]]].filter(q => q[1] > 0.002);
  const stark = teile.reduce((k, [n, q]) => (n === "angst" || n === "gespannt" ? k : Math.max(k, q)), 0), [oben, k] = teile.findLast(q => q[1] > 0.3) || ["", 0];
  const wx = b.x - p.x, wy = b.y - p.y, weit = Math.max(90, Math.hypot(wx, wy));
  S.bx = zieh(S.bx, wx / weit, 16); S.by = zieh(S.by, wy / weit, 16);
  return { mood: oben, k, teile, lid: zu ? 1 : blinzeln(t, i) * (1 - clamp(stark * 3, 0, 1)), blick: { x: S.bx, y: S.by }, haende: { kopf: kopf * (1 - clamp(Math.max(jubel, traurig), 0, 1)), hoch: p.mood === "happy" ? huelle(jubelT, JUBEL_HAND, ruhig) : 0 } };
}
