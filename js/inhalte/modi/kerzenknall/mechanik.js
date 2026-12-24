// Kerzenknall: Jede neue Ballberührung zündet eine Kerze an und macht den Ball dicker. Die achte lässt ihn platzen: Der
// kleine Ball springt für den, der ihn berührt hat, nach vorn oben, ein naher Gegner rutscht weg.
import { BR, GOAL_W, W, bv, dhypot, ev, pr, shielded, unstick } from "../../werkzeug.js";

const KERZEN = 8, KLEIN = 30, JE = 9, GROSS = 94;          // Radius: Anfang, je Kerze, Obergrenze (passt noch unter jede Latte)
const PAUSE = 0.25, LOS = 0.1;                             // Abstand zweier Zählungen; so lange muss der Ball frei gewesen sein
const VOR = 260, HOCH = 900, NAH = 300, SCHUB = 300;       // Knall: Tempo des Balls, Reichweite und Tempo des Schubs
const ZEIT = 3, BEIDE = 2;                                 // Uhren laufen bis ZEIT; by = BEIDE: im selben Schritt berührt

/** Alle Kerzen aus (m hatten gebrannt): z.k zählt ab jetzt */
function aus(z, m) { z.m = m; z.k = 0; z.n = 0; }

function knall(st, z) {
  const b = st.b, by = z.by, dir = by === BEIDE ? 0 : by ? -1 : 1;
  z.by = -1; z.kx = b.x; z.ky = b.y; z.wer = by === BEIDE ? -1 : by; aus(z, KERZEN);
  unstick(st); b.r = KLEIN; b.grow = 1; b.spin = 0; b.pw = 0; b.ghost = 0.2; b.vx = dir * VOR; b.vy = -bv(HOCH);
  for (const o of st.p) {
    if (o.i === by || dhypot(o.x - b.x, o.y - b.y) > NAH) continue;
    if (shielded(st, o)) continue;   // wie bei jedem Schubser: Schutzblase fängt ihn ab, Größe zählt
    o.vx = (Math.sign(o.x - b.x) || -o.dir) * SCHUB * (o.bigT > 0 ? 0.6 : o.miniT > 0 ? 1.3 : 1); o.knock = 0.3;
  }
  ev(st, { t: "modus", k: "kerzenknall-knall", v: 1, x: b.x, y: b.y });
}

/** Ein dicker Ball bleibt während des Jubels im Tor stecken, statt vom Netz zurückzuprallen */
function klemme(b) {
  const d = Math.min(b.x, W - b.x);
  if (b.r > GOAL_W / 2 && d < GOAL_W) { b.vx = 0; b.vy *= 0.9; b.x = b.x < W / 2 ? Math.max(b.r, b.x - 4) : Math.min(W - b.r, b.x + 4); }
}

export default {
  // n brennende Kerzen, cd Sperre bis zur nächsten Zählung, frei Zeit ohne Berührung, by wer den Knall ausgelöst hat, wer die
  // letzte Kerze angezündet hat, seit Zeit seitdem; k Zeit seit dem Auspusten, m wie viele da brannten (8 = Knall), kx ky wo
  zustand: () => ({ n: 0, cd: 0, frei: LOS, by: -1, wer: -1, seit: ZEIT, k: ZEIT, m: 0, kx: 0, ky: 0 }),
  grenzen: { n: [0, 7], cd: [0, PAUSE], frei: [0, LOS], by: [-1, BEIDE], wer: [-1, 1], seit: [0, ZEIT], k: [0, ZEIT], m: [0, KERZEN], kx: [0, 3000], ky: [-400, 800] },
  bleibt: true,
  vorher(st, z, dt) {
    z.seit = Math.min(ZEIT, z.seit + dt); z.k = Math.min(ZEIT, z.k + dt);
    // nach dem Torjubel sind die Kerzen aus; der Anstoß beginnt immer mit dem kleinen Ball
    if (z.n && (st.ph === "goal" ? st.pt <= 0.3 : st.ph !== "play" && st.ph !== "end")) { aus(z, z.n); if (st.ph !== "goal") st.b.r = KLEIN; }
    if (st.ph === "goal") klemme(st.b);
    if (st.ph !== "play") { z.by = -1; z.cd = 0; z.frei = LOS; }
  },
  schritt(st, z, dt) {
    z.cd = Math.max(0, z.cd - dt); z.frei = Math.min(LOS, z.frei + dt);
    if (st.b.fx) z.by = -1;   // im selben Schritt gezündeter Super fliegt weiter, die achte Kerze bleibt offen
    if (z.by >= 0) knall(st, z);
  },
  beruehrt(st, z, p, b) {
    const neu = z.frei >= LOS && z.cd <= 0;
    z.frei = 0;
    if (z.by >= 0) { if (z.by !== p.i) z.by = BEIDE; return; }
    if (z.seit === 0 && z.wer !== p.i) z.wer = -1;   // beide haben sie im selben Schritt angezündet
    if (!neu || b.fx) return;
    if (z.n === KERZEN - 1) { z.by = p.i; return; }
    z.n++; z.cd = PAUSE; z.seit = 0; z.wer = p.i;
    ev(st, { t: "modus", k: "kerzenknall-kerze", v: z.n, x: b.x, y: b.y });
  },
  groesse(st, z) {
    const g = st.b && st.b.grow > 1 ? st.b.grow : 1;
    return Math.min(KLEIN + JE * (z ? z.n : 0), GROSS / g) / BR;
  },
  // Letzte Kerze: hin zum Ball, egal von welcher Seite (die leichteste Stufe achtet nicht darauf)
  bot(st, z, p) {
    const b = st.b;
    if (z.n < KERZEN - 1 || b.fx || !(st.bot && st.bot[p.i] && st.bot[p.i].lvl > 0)) return null;
    return { x: b.x, spring: b.vy > 0 && Math.abs(b.x - p.x) < pr(p) + b.r && b.y < p.y - pr(p) - b.r && b.y > p.y - 330 };
  },
  schluss: st => Math.max(st.s[0], st.s[1]) >= 10,
};
