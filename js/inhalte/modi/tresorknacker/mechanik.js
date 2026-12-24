// Tresorknacker: vor jedem Tor steht eine Tresortür. 15 s ist sie zu (harte Schüsse knacken Riegel), dann versinkt sie
// Stufe um Stufe, und das erste Tor gewinnt. spalt ist die Lücke unter der Latte: genau dort prallt der Ball ab, genau
// dort zeichnet bild.js die Kante. Den eigenen Tresor knackt niemand: was der Verteidiger selbst aufs eigene Tor lenkt, hält ein
// Lichtgitter auf (ein geschenktes Tor wäre hier gleich das ganze Spiel). Ein nur abgefälschter Schuss zählt weiter.
import { BAR_T, G, GOAL_H, GOAL_W, PU, W, abpfiff, clamp, dhypot, endFx, ev, fxHaelt, pr } from "../../werkzeug.js";

const ZU = 15, TAKT = 6, RIESIG = 60, SCHLUSS = 240;   // Sekunden: Türen zu, je Stufe, Riesentore, Ende ohne Sieger
const SPALT = [0, 64, 95, 126, 157, 188, 230], OFFEN = 6;
const SINKT = 130, KRACHT = 3600;   // px/s, mit denen der Spalt wächst; beim Siegtor kracht die Tür herunter (in Zeitlupe)
const HART = 900, SPERRE = 2, FREI = 0.03;   // Treffer: Balltempo, Sperrzeit je Tür (s), so lange hat kein Spieler den Ball berührt
const VORN = 4, PRALL = 0.42, KANTE = 40;   // Türfläche vor der Torlinie (wie der Pfosten), Abprall, Schubs von der Kante
const RAUS = 1400;   // px/s, mit denen eine Figur aus dem Tor geschoben wird
const START = 50;   // Super-Leiste beim Anpfiff

const front = s => (s ? W - GOAL_W - VORN : GOAL_W + VORN);
/** Oberkante der Tür s; geschlossen: die Latte */
const kante = (st, z, s) => G - GOAL_H * st.rules.goal + (z.spalt[s] > 0 ? BAR_T / 2 + z.spalt[s] : 0);
/** Unterkante der Latte, auch beim Riesentor (aus der Uhr der Türen: die Vorausrechnung des Bots kennt st.bigGoal nicht) */
const oben = (st, z) => G - GOAL_H * st.rules.goal - (z.t >= RIESIG ? PU.goalUp : 0) + BAR_T / 2;

/** Eigener Ball vor Tor s? Dann ist die Öffnung für ihn zu */
const eigen = (b, s) => b.lt === s && !b.shk && !b.fx;

/** Tür s eine oder mehrere Stufen tiefer */
function tiefer(st, z, s, n) {
  z.stufe[s] = Math.min(OFFEN, z.stufe[s] + n);
  ev(st, { t: "modus", k: "tresorknacker-stufe", v: 1, x: front(s), y: kante(st, z, s), s });
}

/** Schuss des Gegners an Tür s: vor der Öffnung springt ein Riegel ab, danach sinkt sie sofort (Super: zwei Stufen) */
function treffer(st, z, s, n) {
  z.cd[s] = SPERRE;
  if (!z.stufe[s]) {
    if (z.riegel[s] >= 2) { ev(st, { t: "modus", k: "tresorknacker-dumpf", v: 1, x: front(s), y: st.b.y, s }); return; }
    z.riegel[s] = Math.min(2, z.riegel[s] + n);
    ev(st, { t: "modus", k: "tresorknacker-riegel", v: 1, x: front(s), y: st.b.y, s });
  } else {
    ev(st, { t: "modus", k: "tresorknacker-treffer", v: 1, x: front(s), y: st.b.y, s });
    tiefer(st, z, s, n);
  }
}

/** Uhr der Türen: letzte Sekunden ticken, dann auf, je Takt eine Stufe tiefer */
function uhr(st, z, dt) {
  const vor = z.t; z.t = Math.min(SCHLUSS, z.t + dt);
  const um = s => vor < s && z.t >= s, wer = [0, 1];
  for (let n = 1; n <= 3; n++) if (um(ZU - n)) ev(st, { t: "modus", k: "tresorknacker-tick", v: 1, x: W / 2, y: 200, n });
  if (um(ZU)) {
    for (const s of wer) { z.stufe[s] = 1 + z.riegel[s]; z.cd[s] = 0; }
    ev(st, { t: "modus", k: "tresorknacker-auf", v: 1, x: W / 2, y: 200 });
  }
  for (let n = 1; n < OFFEN; n++) if (um(ZU + n * TAKT)) for (const s of wer) if (z.stufe[s] < OFFEN) tiefer(st, z, s, 1);
  if (z.t >= RIESIG) {
    if (vor < RIESIG) ev(st, { t: "modus", k: "tresorknacker-riesig", v: 1, x: W / 2, y: 200 });
    for (const s of wer) st.bigGoal[s] = vor < RIESIG ? 6 : Math.max(5, st.bigGoal[s]);   // bleiben bis zum Schluss
  }
  if (z.t >= SCHLUSS) abpfiff(st);
}

export default {
  // riegel: abgesprungen; vx, v: Ball im vorigen Schritt
  zustand: () => ({ t: 0, stufe: [0, 0], spalt: [0, 0], riegel: [0, 0], cd: [0, 0], vx: 0, v: 0 }),
  grenzen: { t: [0, SCHLUSS], stufe: { liste: 2, von: { eins: SPALT.map((_, n) => n) } }, spalt: { liste: 2, von: [0, 230] }, riegel: { liste: 2, von: { eins: [0, 1, 2] } }, cd: { liste: 2, von: [0, SPERRE] }, vx: [-1e4, 1e4], v: [0, 1e4] },
  vorher(st, z, dt) {
    for (const s of [0, 1]) for (const l of [z.stufe, z.spalt, z.riegel, z.cd]) l[s] ||= 0;   // jede Tür hat jeden Wert
    if (st.ph === "cd") for (const p of st.p) p.meter = Math.max(p.meter, Math.min(START, p.meter + 40 * dt));
    if (st.ph === "goal") {
      const s = st.s[0] > st.s[1] ? 1 : 0;
      if (z.stufe[s] < OFFEN) { z.stufe[s] = OFFEN; ev(st, { t: "modus", k: "tresorknacker-krach", v: 1, x: front(s), y: G, s }); }
      z.spalt[s] = Math.min(SPALT[OFFEN], z.spalt[s] + KRACHT * dt);
    }
  },
  schluss: (st, z) => z.t >= SCHLUSS,
  schritt(st, z, dt) {
    const b = st.b;
    uhr(st, z, dt);
    for (const s of [0, 1]) {
      z.cd[s] = Math.max(0, z.cd[s] - dt);
      z.spalt[s] = Math.min(SPALT[z.stufe[s]], z.spalt[s] + SINKT * dt);
      // Im vorigen Schritt abgeprallt? ball() darf nur den Ball ändern, deshalb verrät es hier die umgekehrte Richtung
      const f = s ? -1 : 1;
      if (z.vx * f >= 0 || b.vx * f <= 0 || (b.x - front(s)) * f > b.r + 24) continue;
      if (z.spalt[s] >= SPALT[OFFEN] || b.y < kante(st, z, s) - b.r) {
        if (eigen(b, s) && z.v > 250 && b.tch >= FREI && b.y > oben(st, z)) ev(st, { t: "modus", k: "tresorknacker-gitter", v: 1, x: front(s), y: b.y, s });
        continue;
      }
      const kraft = b.fx ? 2 : 1;
      if (b.fx && !fxHaelt(b, "torwand")) endFx(st);
      if (b.lt === 1 - s && (kraft > 1 || (z.v >= HART && b.tch >= FREI)) && z.cd[s] === 0) treffer(st, z, s, kraft);
    }
    z.vx = clamp(b.vx, -1e4, 1e4); z.v = Math.min(1e4, dhypot(b.vx, b.vy));
  },
  spieler(st, z, p, dt) {   // die Tür füllt das ganze Tor: niemand steht darin, solange sie da ist (über der Latte ist Platz)
    const s = p.x < W / 2 ? 0 : 1, f = s ? -1 : 1, d = (front(s) - p.x) * f + pr(p) * 0.8;
    if (z.stufe[s] < OFFEN && d > 0 && p.y > G - GOAL_H * st.rules.goal) { p.x += f * Math.min(d, RAUS * dt); if (p.vx * f < 0) p.vx = 0; }
  },
  ball(st, z, b) {
    const s = b.x < W / 2 ? 0 : 1, f = s ? -1 : 1, d = (b.x - front(s)) * f;
    if (d >= b.r || st.ph === "goal") return;
    const zurueck = eigen(b, s);
    if (z.spalt[s] >= SPALT[OFFEN] && !zurueck) return;
    const o = kante(st, z, s), zu = z.spalt[s] < b.r * 2;
    if ((b.y >= o && z.spalt[s] < SPALT[OFFEN]) || (zurueck ? b.y > oben(st, z) : zu && b.y > o - BAR_T)) {   // gegen die Fläche; wer dahinter steckt, kommt vorn heraus
      b.x = front(s) + f * b.r;
      if (b.vx * f < 0) b.vx *= -PRALL;
      return;
    }
    if (!z.spalt[s] || z.spalt[s] >= SPALT[OFFEN]) return;   // geschlossen: oben liegt nur die Latte
    const dx = Math.max(0, d), dy = b.y - o, l = dhypot(dx, dy);
    if (l >= b.r) return;
    const nx = l ? dx / l * f : 0, ny = l ? dy / l : -1, v = b.vx * nx + b.vy * ny;
    b.x = front(s) + f * (d > 0 ? 0 : d) + nx * b.r; b.y = o + ny * b.r;
    if (v < 0) { b.vx -= (1 + PRALL) * v * nx; b.vy -= (1 + PRALL) * v * ny; }
    if (Math.abs(b.vy) < 90 && Math.abs(b.vx) < KANTE) b.vx = f * KANTE;   // bleibt nie auf der Kante liegen
  },
};
