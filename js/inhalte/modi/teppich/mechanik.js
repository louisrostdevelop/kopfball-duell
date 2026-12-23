// Der rote Teppich: Von rechts rollt ein Teppich ins Feld, darauf ist der King (Seite 1) schneller. Grätscht der Spieler
// (Seite 0) an die Fransen, rollt der Teppich zurück, lupft den Ball zum Königstor und wickelt den King ein, der am Boden
// darauf steht: Er fliegt als Rolle über den Spieler hinweg und lässt sein Tor offen.
import { G, GOAL_W, W, clamp, collideRect, ev, footH, pr, pv, rnd, shielded } from "../../werkzeug.js";

const HEIM = 150;        // Platz der Rolle: Abstand von der rechten Wand
const AUS = 900, EIN = 1400, ALLEIN = 1500, REST = 4200;   // Tempo beim Ausrollen, Einrollen, der leeren Rolle, des letzten Stücks
const PAUSE = 5.5, ERSTE = 2.6, WARN = 1.4;   // vom Einrollen bzw. vom Anstoß bis zum Ausrollen, davon Vorwarnung
const GREIF = 45;        // so nah kommt der Schuh der Grätsche an die Fransen
const WICKEL = 1.45;     // so lange ist der King eingewickelt: kurz steht er da, fliegt, landet und kippelt
const STEHT = 0.1, FLUG = 0.86;
const HUELLE = 62;       // so hoch steht der Kopf eingewickelt über dem Boden, darunter ist der Teppich
const WELLE = { warn: 0.8, tempo: 500, sprung: 0.4 };
const SPAET = 600;       // ab dieser Spielzeit entscheidet das nächste Tor, beide Tore sind groß
// Nach Toren des Spielers: Reichweite (Anteil der Feldbreite), Liegezeit, Wellen (Sekunden nach dem Ausrollen), Anteil, mit dem
// der King über das Einrollen springt
const STUFEN = [
  { weit: 0.45, liegt: 7, wellen: [], flink: 0 },
  { weit: 0.6, liegt: 7, wellen: [2, 5], flink: 0.25 },
  { weit: 0.75, liegt: 9, wellen: [1.4, 3.8, 6.4], flink: 0.4 },
];
const stufe = st => STUFEN[st.s[0] >= 4 ? 2 : st.s[0] >= 2 ? 1 : 0];

// Ablauf z.ph: 0 Pause, 1 Warnung, 2 rollt aus, 3 liegt, 4 weggezogen, 5 rollt von selbst ein, 6 Krönung nach dem letzten Tor,
// 7 King eingewickelt (das letzte Stück fliegt ihm hinterher), 8 leere Rolle läuft heim
const kante = z => W - HEIM - z.len;
const liegtAuf = (z, p) => p.onG && p.y > G - footH(p) - 4 && p.x > kante(z) - 10 && p.x < W - HEIM + 40;
const melde = (st, k, x, y = G, v = 1) => ev(st, { t: "modus", k: "teppich-" + k, x, y, v });
const phase = (z, ph) => { z.ph = ph; z.t = 0; };
/** Ball am Boden (rollt, liegt oder hüpft nur noch) und frei? */
const unten = b => b.y + b.r > G - 46 && !b.fx && !b.stick;

/** Ball vom Teppich hochwerfen, als Schuss von Spieler i */
function lupfe(st, i, vx, vy) {
  const b = st.b;
  Object.assign(b, { vx, vy, spin: 0, y: Math.min(b.y, G - b.r - 1), lt: i, ltk: "slide", ltx: b.x, shk: "", tch: 0, nh: i, nhT: 0.25, ghost: i ? 0 : 0.75 });   // beim Zug kommt ihm der hochgeworfene King nicht in die Quere
  melde(st, "lupf", b.x, b.y);
}

/** Die Rolle erreicht den King: einwickeln und über den Spieler werfen, zurück bleibt das offene Tor */
function wickle(st, z, k) {
  phase(z, 7); z.wrap = WICKEL;
  const weg = Math.max(GOAL_W + 200, Math.min(k.x - 160, W - HEIM - z.soll - 210));
  Object.assign(k, { y: k.y - HUELLE, vx: 0, vy: 0, onG: false, coy: 0, jHeld: false, bomb: 0, slide: 0, stun: WICKEL });
  z.wv = clamp((weg - k.x) / FLUG, -1500, -1);
  z.soll = z.len = Math.max(0, W - HEIM - k.x);
  const p = st.p[0]; p.stompImm = Math.max(p.stompImm, WICKEL); p.mood = "happy"; p.moodT = 1.2;   // landet er auf dem Spieler, tut das niemandem etwas
  st.hs = Math.max(st.hs, 0.09); st.slow = Math.max(st.slow, 0.5);
  melde(st, "wickel", k.x, k.y);
}

/** Zieht der Spieler gerade an den Fransen? */
function gezogen(z, p) {
  return p.slide > 0 && p.onG && z.len > 60 && Math.abs(p.x + p.slideDir * pr(p) * 0.95 - kante(z)) <= GREIF;
}
function ziehe(st, z) {
  const [p, k] = st.p, auf = liegtAuf(z, k);
  phase(z, 4); z.soll = z.len; z.wt = 0; z.wx = -1; z.hub = false;
  z.flink = auf && rnd(st) < stufe(st).flink;
  // Er verliert den Halt, bis die Rolle da ist
  if (auf && !z.flink) { k.stun = Math.max(k.stun, (k.x - kante(z)) / EIN + 0.12); k.vx = 0; }
  if (Math.abs(st.b.x - kante(z)) < 130) p.slideHit = true;   // den Ball nimmt der Teppich mit, nicht der Schuh
  st.hs = Math.max(st.hs, 0.06);
  melde(st, "zug", kante(z));
}
/** Die Rolle am Ende läuft heim (z.len wird kleiner) und nimmt auf dem Weg Ball und King mit */
function rolleEin(st, z, dt, zug) {
  const vor = kante(z); z.len = Math.max(0, z.len - (zug ? EIN : AUS) * dt);
  if (zug && st.ph === "play") {
    const b = st.b, k = st.p[1], jetzt = kante(z);
    if (!z.hub && unten(b) && b.x > vor - 60 && b.x < jetzt + 40) { z.hub = true; lupfe(st, 0, clamp((W - 330 - b.x) / 1.5, 300, 680), -780); }
    if (k.x > vor - 60 && k.x < jetzt + 40 && liegtAuf({ len: z.len + 80 }, k) && !shielded(st, k)) { wickle(st, z, k); return; }
  }
  if (z.len === 0) phase(z, 0);
}

function welle(st, z, dt) {
  const { wellen } = stufe(st), k = st.p[1], b = st.b;
  if (z.wt > 0) {
    if (z.wt >= WELLE.sprung && z.wt - dt < WELLE.sprung && k.onG && !(k.stun > 0)) { k.vy = -pv(520); k.onG = false; k.coy = 0; }
    z.wt = Math.max(0, z.wt - dt);
    if (z.wt === 0) { z.wx = clamp(k.x, kante(z) + 60, W - HEIM); melde(st, "stampf", z.wx); }
  } else if (z.wx < 0 && z.wn < wellen.length && z.t >= wellen[z.wn]) { z.wn++; z.wt = WELLE.warn; melde(st, "hol", k.x); }
  if (z.wx < 0) return;
  z.wx -= WELLE.tempo * dt;
  if (unten(b) && Math.abs(b.x - z.wx) < 44) lupfe(st, 1, -450, -700);
  if (z.wx < kante(z)) z.wx = -1;
}

/** Nach dem letzten Jubel springt der Sieger in einem Satz auf den Thron (THRON: Kopfmitte) */
const THRON = 234, SATZ = 0.36;
function aufDenThron(st, p, dt) {
  const u = Math.min(1, dt / Math.max(dt, st.pt - 0.02)), x = (W / 2 - p.x) * u, y = (THRON - p.y) * u;
  Object.assign(p, { x: p.x + x, y: p.y + y, vx: x / dt, vy: y / dt, onG: false, mood: "happy", moodT: 3 });
}
const vorbei = st => (st.ph === "goal" || st.ph === "end") && (Math.max(st.s[0], st.s[1]) >= st.rules.win || (st.el > SPAET && st.s[0] !== st.s[1]));

export default {
  zustand: () => ({ ph: 0, t: PAUSE - ERSTE, len: 0, soll: 0, wt: 0, wx: -1, wn: 0, wrap: 0, wv: 0, flink: false, hub: false }),
  grenzen: { ph: [0, 8], t: [0, 12], len: [0, 4000], soll: [0, 4000], wt: [0, 1], wx: [-1, 4000], wn: [0, 3], wrap: [0, 2], wv: [-1500, 1], flink: true, hub: true },
  // Im Torjubel räumt sich der Teppich selbst weg; nach dem letzten Tor beginnt die Krönung
  vorher(st, z, dt) {
    if (st.ph !== "goal" && st.ph !== "end") return;
    z.t = Math.min(12, z.t + dt); z.wt = 0; z.wx = -1;
    if (z.ph !== 6 && vorbei(st)) { phase(z, 6); z.hub = false; } else if (z.ph === 6 && !z.hub && st.pt < SATZ) { z.hub = true; melde(st, "krone", W / 2, THRON); }
    else if (z.ph === 1 || z.ph === 2 || z.ph === 3) phase(z, 5);
    else if (z.ph === 4 || z.ph === 5) rolleEin(st, z, dt, true);
    else if (z.ph === 7) z.len = Math.max(0, z.len - REST * dt);
  },
  schritt(st, z, dt) {
    if (st.el > SPAET) { st.bigGoal[0] = Math.max(st.bigGoal[0], 0.5); st.bigGoal[1] = Math.max(st.bigGoal[1], 0.5); }
    const [p, k] = st.p, S = stufe(st);
    z.t = Math.min(12, z.t + dt);
    if (z.wrap > 0) { z.wrap = Math.max(0, z.wrap - dt); if (z.wrap === 0) { z.wv = 0; z.len = Math.max(0, W - HEIM - k.x); phase(z, 8); melde(st, "frei", k.x, k.y); } }
    switch (z.ph) {
      case 0: if (z.t >= PAUSE - WARN) { phase(z, 1); melde(st, "warn", W - HEIM); } break;
      case 1: if (z.t >= WARN) { phase(z, 2); z.soll = S.weit * W; z.wn = 0; melde(st, "aus", W - HEIM); } break;
      case 2:
        z.len = Math.min(z.soll, z.len + AUS * dt);
        if (gezogen(z, p)) ziehe(st, z); else if (z.len >= z.soll) { phase(z, 3); melde(st, "liegt", kante(z)); }
        break;
      case 3:
        if (gezogen(z, p)) { ziehe(st, z); break; }
        welle(st, z, dt);
        if (z.t >= S.liegt && z.wt === 0 && z.wx < 0) { phase(z, 5); melde(st, "ein", kante(z)); }
        break;
      case 4: rolleEin(st, z, dt, true); break;
      case 5: rolleEin(st, z, dt, false); break;
      case 7: z.len = Math.max(0, z.len - REST * dt); break;
      case 8: z.len = Math.max(0, z.len - ALLEIN * dt); if (z.len === 0) phase(z, 0); break;
    }
  },
  spieler(st, z, p, dt) {
    if (z.ph === 6 && st.pt < SATZ && p.i === (st.s[0] > st.s[1] ? 0 : 1)) { z.wrap = 0; aufDenThron(st, p, dt); return; }
    if (p.i !== 1) return;
    if (z.wrap > 0) {
      const stand = G - footH(p) - HUELLE, steht = z.wrap > WICKEL - STEHT;
      p.stun = Math.max(p.stun, z.wrap); p.onG = false; p.vx = steht ? 0 : z.wv;
      if (steht) { p.y = stand; p.vy = z.wrap - dt > WICKEL - STEHT ? 0 : -1000; } else if (p.y >= stand && p.vy >= 0) { if (z.wv) melde(st, "landung", p.x); z.wv = 0; p.y = stand; p.vy = 0; }
    } else if ((z.ph === 2 || z.ph === 3) && !(p.stun > 0) && liegtAuf(z, p)) p.x = clamp(p.x + p.vx * 0.2 * dt, pr(p), W - pr(p));
  },
  // Die Hülle unter dem Kopf des Kings hält den Ball auf wie er
  ball(st, z, b) { const k = st.p && st.p[1]; if (z.wrap > 0 && z.wv === 0 && k && !b.fx && !b.stick) collideRect(b, k.x - 44, k.x + 44, k.y, G, 1.5); },
  // Der King hüpft über die Rolle, wenn er den Zug kommen sah
  bot(st, z, p) {
    if (p.i === 1 && z.ph === 4 && z.flink && kante(z) > p.x - 330 && kante(z) < p.x + 60) return { spring: true };
  },
  schluss: st => st.el > SPAET && st.s[0] !== st.s[1],
};
