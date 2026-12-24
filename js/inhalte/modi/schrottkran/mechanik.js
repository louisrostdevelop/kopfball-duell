// Schrottkran: Der Riesenmagnet zieht dem Ball nach, warnt, hebt ihn hoch und fährt ihn vor das linke Tor (Magnus steht
// rechts). Jede Berührung reißt den Ball los. z.a sagt, wann der Griff kommt: daraus folgt der ganze Ablauf, deshalb kann
// ball() ihn auch für die Vorausrechnung des Bots nachrechnen, ohne z zu ändern.
import { W, GOAL_W, abpfiff, clamp, dhypot, ev, fw, maxBall } from "../../werkzeug.js";

// Zeiten in Sekunden, Wege in Pixeln
const ERSTE = 4, PAUSE = 8, ANSTOSS = 1.5, WARNUNG = 1.5, STEHT = 0.4, SOG = 1.4, GRIFF = 0.5, STILL = 0.5;
const KREIS = 220, HOEHE = 380, OBEN = 60, LAUERN = 300, FOLGEN = 460, FAHRT = 420, ANLAUF = 0.4, HAERTE = 1300;
const TORNAH = 300, ZIEL = 430, FREI = 1.2;
/** Ab hier gewinnt die Führung bzw. das nächste Tor, dann ist auf jeden Fall Schluss (der Server wertet höchstens 900 s) */
const LANG = 600, AUS = 800;

/** Strecke nach t Sekunden Fahrt, mit weichem Anfahren */
const strecke = t => (t < ANLAUF ? FAHRT * t * t / (2 * ANLAUF) : FAHRT * (t - ANLAUF / 2));
/** Dauer der Fahrt: bis vors Tor, höchstens 2 s; am Ziel hängt er noch kurz, damit man ihn sieht und erreicht */
const dauer = x => clamp(Math.abs(fw(ZIEL) - x) / FAHRT + ANLAUF / 2, 0.8, 2);
/** Ort des Magneten t Sekunden nach dem Griff an der Stelle x */
const ort = (x, t) => { const d = fw(ZIEL) - x; return t <= GRIFF ? x : x + Math.sign(d) * Math.min(Math.abs(d), strecke(t - GRIFF)); };
const tornah = x => Math.min(x, W - x) < GOAL_W + TORNAH;
const greifbar = (b, x) => Math.abs(b.x - x) < KREIS && b.y > OBEN && dhypot(b.vx, b.vy) < HAERTE && !b.fx && !b.stick;

/** Einsatz vorbei; w: 1 nur Schrott, 2 losgerissen, 3 fallen gelassen */
function vorbei(st, z, w) { if (z.p === 3 || z.p === 2) z.x = ort(z.x, st.el - z.a); z.p = 0; z.w = w; z.q = st.el; z.a = st.el + PAUSE; }

const aus = st => st.el > AUS || (st.el > LANG && st.s[0] !== st.s[1]);

export default {
  schluss: aus,
  // p Phase: 0 lauert, 1 warnt, 2 greift, 3 fährt; a: Zeitpunkt der nächsten Warnung (0) bzw. des Griffs; x: Magnet;
  // w Ausgang des letzten, q: wann
  bleibt: true,
  zustand: st => ({ p: 0, a: st.el + 3 + ERSTE, x: W / 2, w: 0, q: 0 }),
  grenzen: { p: [0, 3], a: [0, 1000], x: [0, 3000], w: [0, 3], q: [0, 1000] },
  // Tor und Anstoß unterbrechen ihn, danach hat man erst einmal Ruhe
  vorher(st, z) {
    if (st.ph === "play") return;
    if (z.p) { z.p = 0; z.w = 0; }
    z.a = Math.max(z.a, st.el + ANSTOSS);
  },
  schritt(st, z, dt) {
    if (aus(st)) { abpfiff(st); return; }
    if (st.el > LANG && !st.gold) { st.gold = true; ev(st, { t: "golden" }); }
    const b = st.b, t = st.el - z.a, meld = (k, x, y) => ev(st, { t: "modus", k: "schrottkran-" + k, v: 1, x, y });
    if (z.p < 2 && !(z.p === 1 && t > -STEHT)) {
      const v = (z.p ? FOLGEN : LAUERN) * dt, d = clamp(b.x, GOAL_W + TORNAH, W - GOAL_W - TORNAH) - z.x;
      z.x += clamp(d, -v, v);
    }
    if (z.p === 0) {
      if (t < 0 || b.fx || b.stick || tornah(b.x)) return;
      z.p = 1; z.a = st.el + WARNUNG; meld("warnung", z.x, HOEHE);
    } else if (z.p === 1 && t >= 0) {
      if (greifbar(b, z.x) && !tornah(b.x)) { z.p = 2; z.a = st.el; meld("griff", b.x, b.y); } else if (t > SOG) { vorbei(st, z, 1); meld("schrott", z.x, HOEHE); }
    } else if (z.p >= 2) {
      const x = ort(z.x, t);
      if (b.fx || b.stick || (z.p === 3 && dhypot(b.x - x, b.y - HOEHE) > 90)) { vorbei(st, z, 2); meld("los", b.x, b.y); return; }
      if (t >= GRIFF) z.p = 3;
      if (t >= GRIFF + dauer(z.x)) { b.vx = b.vy = 0; vorbei(st, z, 3); meld("fallen", x, HOEHE); }
    }
  },
  beruehrt(st, z, p, b, neu) {
    if (z.p < 2 || !neu) return;
    vorbei(st, z, 2);
    const v = dhypot(b.vx, b.vy), k = Math.min(FREI, maxBall(st) / Math.max(1, v));
    b.vx *= k; b.vy *= k; ev(st, { t: "modus", k: "schrottkran-los", v: 1, x: b.x, y: b.y });
  },
  /** Der Ball hängt am Magneten: Tempo so, dass er zur Stelle unter den Polen fliegt und dort bleibt */
  ball(st, z, b) {
    if (!z.p || b.fx || b.stick) return;
    const t = st.el - z.a; if (t < 0 || t > (z.p === 1 ? SOG : 0) + GRIFF + dauer(z.x) || (st.s && z.p === 1)) return;
    const x = ort(z.x, t), fahrt = t > GRIFF && Math.abs(x - fw(ZIEL)) > 1 ? Math.sign(fw(ZIEL) - z.x) * Math.min(1, (t - GRIFF) / ANLAUF) * FAHRT : 0;
    // Vorausrechnung ohne Spielzustand (st.s fehlt): Wer ihn dort trifft, hat ihn losgerissen
    if (!st.s && (t <= GRIFF ? !greifbar(b, z.x) : dhypot(b.x - x, b.y - HOEHE) > 60 || dhypot(b.vx - fahrt, b.vy) > 160)) return;
    const vx = (x - b.x) * 12, vy = (HOEHE - b.y) * 12, k = Math.min(1, 860 / Math.max(1, dhypot(vx, vy)));
    b.vx = vx * k + fahrt; b.vy = vy * k;
  },
  /** Magnus drückt beim Griff die Fernsteuerung und steht dabei still */
  bot(st, z, p) { const t = st.el - z.a; return p.i === 1 && z.p >= 2 && t < STILL ? { x: p.x } : null; },
};
