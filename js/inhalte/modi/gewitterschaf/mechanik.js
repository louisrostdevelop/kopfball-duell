// Gewitterschaf: Bolt (rechts) lädt sich am Riesenschaf auf und schickt einen Funken durchs Gras. Wer springt, dem passiert
// nichts. Gezählt wird in ganzen Schritten (1/120 s), damit Vorwarnung und Funke auf jedem Gerät gleich lang sind.
import { G, GOAL_W, W, bv, ev, footH, fw, rnd, rrange, shielded } from "../../werkzeug.js";

// Zeiten in Schritten: bis zum ersten Funken, nach einem Anstoß mindestens, je Fellstufe
const ERSTE = 600, ANSTOSS = 360, STUFE = 42, WARNUNG = 3 * STUFE, LANGE = 1200;
const PAUSE = [780, 1020];
/** Tempo (px/s), Trefferweite, so hoch darf ein Fuß noch als „im Gras“ gelten, Betäubung (s) */
const TEMPO = 620, WEITE = 50, GRAS = 12, STUN = 0.5;
/** Ball: Höhe über dem Boden, bis zu der er hüpft, und Tempo nach oben */
const BALLHOCH = 70, HOPS = 620;
/** Bot auf der Spielerseite: so lange vorher springt er; so oft verpasst er es je Stufe (von 1000) */
const VORLAUF = 0.2, VERPASST = [450, 280, 140, 30];

const meld = (st, k, x, y, v = 1) => ev(st, { t: "modus", k: "gewitterschaf-" + k, v, x, y });
const imGras = p => p.y + footH(p) > G - GRAS;
const hilflos = p => p.frz > 0 || p.stun > 0 || p.yarnT > 0;
/** Bolt steht frei am Boden und nichts Wichtigeres läuft */
const bereit = st => { const p = st.p[1]; return p.onG && imGras(p) && !hilflos(p) && !(p.charmT > 0) && p.slide <= 0 && !p.bomb && !st.b.fx && st.p.every(q => !(q.armed > 0)); };
/** Funke vorbei: neue Pause; e: 0 verpufft, 1 getroffen, 2 ausgewichen */
function ende(st, z) { z.ph = 0; z.n = Math.round(rrange(st, ...PAUSE)); }
const merke = (z, e) => { z.e = e; z.t = 0; };

export default {
  // ph: 0 Pause, 1 Vorwarnung, 2 Funke; n: Schritte (Pause: noch übrig, sonst: seit Beginn); x, dir: Funke; k: wie viele
  // Funken schon; fertig: am Spieler vorbei; ball: hat ihn schon angehoben; w: Zufallszahl des Funkens (Bot); e, t: wie
  // der letzte ausging und wie lange das her ist
  bleibt: true,
  zustand: () => ({ ph: 0, n: ERSTE, x: 0, dir: -1, k: 0, fertig: false, ball: false, w: 0, e: 0, t: LANGE }),
  grenzen: { ph: [0, 2], n: [0, LANGE], x: [-100, 4000], dir: [-1, 1], k: [0, 999], fertig: true, ball: true, w: [0, 1000], e: [0, 2], t: [0, LANGE] },
  // Tor und Anstoß löschen den Funken, danach hat man erst einmal Ruhe
  vorher(st, z) {
    if (z.t < LANGE) z.t++;
    if (st.ph === "play") return;
    if (z.ph) { if (z.ph === 2) meld(st, "aus", z.x, G - 20); z.ph = 0; z.n = 0; }
    z.n = Math.max(z.n, ANSTOSS);
  },
  /** Beim Aufladen bleibt Bolt am Boden und darf schießen; ab der zweiten Fellstufe steht er still. Stünde er von Anfang an,
      gewänne man gegen ihn leichter als auf derselben Stufe ohne Schaf */
  eingabe: (st, z, p, c) => (p.i !== 1 || z.ph !== 1 ? c : z.n < STUFE ? { l: c.l, r: c.r, k: c.k, s: c.s } : { k: c.k, s: c.s }),
  schritt(st, z, dt) {
    const [p, bolt] = st.p, b = st.b;
    if (z.ph === 0) {
      if (z.n > 0) z.n--;
      else if (bereit(st)) { z.ph = 1; meld(st, "puff", bolt.x, bolt.y, 1); }
    } else if (z.ph === 1) {
      // Wer ihm auf den Kopf springt oder ihn umgrätscht, löscht den Funken
      if (hilflos(bolt)) { ende(st, z); merke(z, 2); meld(st, "aus", bolt.x, bolt.y); return; }
      if (z.n < WARNUNG) { z.n++; if (z.n % STUFE === 0 && z.n < WARNUNG) meld(st, "puff", bolt.x, bolt.y, 1 + z.n / STUFE); }
      if (z.n < WARNUNG || b.fx) return;
      Object.assign(z, { ph: 2, n: 0, x: bolt.x, dir: p.x > bolt.x ? 1 : -1, k: Math.min(999, z.k + 1), fertig: false, ball: false, w: Math.floor(rnd(st) * 1000) });
      meld(st, "los", bolt.x, G - 30, z.dir);
    } else {
      z.n = Math.min(LANGE, z.n + 1); z.x += z.dir * TEMPO * dt;
      if (!z.ball && Math.abs(b.x - z.x) < b.r + 14 && b.y > G - BALLHOCH && !b.fx && !b.stick && b.x > GOAL_W + fw(70) && b.x < W - GOAL_W - fw(70)) {
        z.ball = true; b.vy = Math.min(b.vy, -bv(HOPS)); b.spin = 0; meld(st, "hops", b.x, b.y);
      }
      if (!z.fertig && Math.abs(p.x - z.x) < WEITE && imGras(p)) {
        z.fertig = true;
        if (!hilflos(p)) {
          if (!shielded(st, p)) p.stun = Math.max(p.stun, STUN);
          merke(z, 1); meld(st, "treffer", p.x, G - 30); ende(st, z); return;
        }
      } else if (!z.fertig && (z.x - p.x) * z.dir > WEITE) {
        z.fertig = true; merke(z, 2); bolt.mood = "sad"; bolt.moodT = 1.6; meld(st, "daneben", p.x, p.y);
      }
      if (z.x < 20 || z.x > W - 20) { meld(st, "aus", z.x, G - 20); ende(st, z); }
    }
  },
  /** Rat an einen Bot auf der Spielerseite (Demo, Messläufe): kurz vor dem Funken springen */
  bot(st, z, p) {
    if (p.i || z.ph !== 2 || z.fertig) return null;
    const weg = (p.x - z.x) * z.dir - WEITE, tempo = TEMPO - p.vx * z.dir;
    return weg / tempo < VORLAUF && z.w >= VERPASST[Math.max(0, Math.min(3, st.bot[p.i].lvl))] ? { spring: true } : null;
  },
};
