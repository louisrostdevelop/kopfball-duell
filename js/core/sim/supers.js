// Spezialschüsse und was passiert, wenn jemand den Ball berührt (abwehren, auslösen). Was ein Super tut, steht in
// js/inhalte/koepfe/<id>/mechanik.js (Feld super, Vertrag: docs/inhalte.md); hier steht nur, was für alle gilt
import { arenaById, charById, KOEPFE } from "../../content/config.js";
import { ev, pr, shielded, unstick } from "./base.js";
import { dhypot } from "../../content/dmath.js";
import { MECHANIK } from "../../inhalte/_erzeugt/mechanik.js";
import { aim, steer, target } from "./flug.js";
export { aim, steer, target };

// Was ein Super weglässt. Jeder Super bekommt alle Felder (gleiche Form für alle: der Bot liest sie sehr oft)
const STANDARD = { start: null, flug: null, schwerkraft: 0, phasen: true, preis: null, schon: null, wirkung: null, beruehrt: null, boden: null, abprall: 0, haelt: [], groesse: 0, verdeckt: null, ende: null };
// Super, den es nicht (mehr) gibt: der Ball fliegt normal weiter, bis er etwas berührt
const FREMD = { ...STANDARD, start() {}, flug: () => false, schwerkraft: 1, phasen: false };
// nach dem Namen des Supers, erst beim ersten Zugriff gebaut: die Module und diese Datei laden sich gegenseitig
let mech = null;
function sammle() {
  mech = new Map();
  for (const c of KOEPFE) { const m = MECHANIK.koepfe[c.id]; if (m && m.super) mech.set(c.super, { ...STANDARD, ...m.super }); }
  return mech;
}
/** Mechanik eines Supers mit allen Feldern; undefined ohne Super (""), ein unbekannter tut nichts Besonderes */
export const superMech = kind => (kind ? (mech || sammle()).get(kind) || FREMD : undefined);
/** Übersteht der Super eine Berührung mit teil ("wand", "latte", "torwand", "hindernis")? */
export const fxHaelt = (b, teil) => { const M = superMech(b.fx); return !!M && M.haelt.includes(teil); };

export function handleSuper(st, p, c) {
  const press = c.s && !p.lastS; p.lastS = !!c.s;
  if (!press || p.frz > 0 || p.stun > 0) return;
  if (p.full && p.armed <= 0) {
    const b = st.b, nah = dhypot(b.x - p.x, b.y - p.y) < pr(p) + b.r + 90;
    if (!nah && arenaById(st.arena).eigeneLeiste) return;   // dort bleibt die Leiste voll, statt scharf zu stellen
    p.full = false; p.meter = 0;
    if (nah) fireSuper(st, p, charById(p.ch).super);
    else { p.armed = 4; ev(st, { t: "arm", i: p.i }); }
  }
}

export function touch(st, b, p, kind) {
  const prevOwner = b.fxO;
  if (b.fx && prevOwner !== p.i) {
    // Gegner berührt Spezialschuss
    // Jeder Spezialschuss ist abwehrbar. Wer blockt, zahlt einen kleinen Preis; die Schutzblase fängt ihn einmal ab (schon:
    // sie hat es bei diesem Super bereits getan)
    const M = superMech(b.fx), safe = !!(M.preis || M.wirkung) && ((M.schon && M.schon(b)) || shielded(st, p));
    if (!safe) {
      if (M.preis) M.preis(st, p, b, Math.sign(p.x - b.x) || -p.dir);
      if (M.wirkung) { p.wk = { k: b.fx, t: M.wirkung.dauer }; ev(st, { t: "wirkung", i: p.i, k: b.fx, x: p.x, y: p.y }); }
    }
    // Läuft der Super weiter, gehört der Ball weiter dem Schützen (sonst zählte ein Tor danach als Eigentor des Blockers)
    if (M.beruehrt && M.beruehrt(st, p, b, safe)) return true;
    endFx(st);
    ev(st, { t: "save", i: p.i, x: b.x, y: b.y });
  }
  b.lt = p.i; b.ltk = kind; b.ltx = p.x;
  if (p.armed > 0) { p.armed = 0; fireSuper(st, p, charById(p.ch).super); return false; }
  if (p.fireNext && kind === "kick") { p.fireNext = false; p.fireT = 0; fireSuper(st, p, "fire"); return false; }
  return true;
}

/** Schwerkraft des Balls (1 = normal) */
export function fxGravity(b) {
  const M = superMech(b.fx); if (!M) return 1;
  return typeof M.schwerkraft === "function" ? M.schwerkraft(b) : M.schwerkraft;
}

export function fireSuper(st, p, kind) {
  const b = st.b, t = target(st, p.i, false, b), M = superMech(kind);
  b.fx = kind; b.fxT = 0; b.fxO = p.i; b.fxP = 0; b.fxK = 0; b.fxDY = 0;   // Merker vom letzten Super nicht mitschleppen
  b.alpha = 1; b.lt = p.i; b.ltk = "super"; b.ltx = p.x; b.shk = ""; b.spin = 0; unstick(st);   // kein Effet, Magnet lässt los; der Schuss gehört dem Schützen (Tor zählt als Super, nicht als Eigentor)
  // Ball vor den Fuß holen, damit er nicht im Kopf steckt
  if (dhypot(b.x - p.x, b.y - p.y) < pr(p) + b.r + 4) { b.x = p.x + p.dir * (pr(p) + b.r + 6); }
  st.stats[p.i].supers++;
  if (M) { if (M.groesse) b.grow = M.groesse; M.start(st, p, b, t); }
  st.hs = 0.12; st.slow = 0.25;
  ev(st, { t: "super", i: p.i, k: kind, x: b.x, y: b.y });
}

export function superStep(st, b, dt) {
  b.fxT += dt;
  if (superMech(b.fx).flug(st, b, dt, target(st, b.fxO, false, b))) endFx(st);
}

export function endFx(st) {
  const b = st.b, M = superMech(b.fx);
  if (!M) return;
  if (M.ende) M.ende(st, b);
  if (M.groesse) b.grow = Math.max(b.grow, M.groesse);
  b.fx = ""; b.fxO = -1; b.alpha = 1; b.fxP = 0;
}
