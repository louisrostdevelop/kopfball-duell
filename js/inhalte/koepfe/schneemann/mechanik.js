// Super Eimerpost: der Ball rutscht im Eimer übers Gras. Wer ihn tritt, schickt ihn zurück; wer ihn nur mit dem Körper
// trifft, hat den Eimer am Fuß, und der Ball springt steil hoch und über ihn hinweg.
// Merker am Ball: fxP 0 Eimer, 1 Hüpfer (seit fxTY, Höhe fxBX); fxK Zahl der Rückgaben; fxBY Höhe bei Zündung, Tritt oder
// Treffer: von dort geht es weich auf die Bahn; fxDX 1 = der Gegner tritt gerade
import { BAR_T, G, GOAL_W, W, barY, clamp, dhypot, ev, pr } from "../../werkzeug.js";

const SENKEN = 0.2, ANFAHRT = 0.2, V = 860, JE = 130, MAX = 4, HUPF = 0.45, HOCH = 205, FLACH = 135, WEIT = 216, DANACH = 360, ENDE = 2.9;
const DRUCK = 300;   // schneller sinkt der Eimer nach der Anfahrt nicht: sonst presst ihn jeder Schritt in eine Rampe, und er klebt fest
const SINK = 1700;   // und auch aus großer Höhe fällt er höchstens so schnell
const seite = b => (b.fxO ? -1 : 1);
// Tritt: das Bein schwingt hoch (oder war es bis eben), Grätsche oder Bombe. Ein nur hochgehaltenes Bein zählt nicht
const tritt = p => p.lgS === 1 || (p.lgS === 3 && p.lgT < 0.08 && !p.lgBl) || p.slide > 0 || !!p.bomb;
/** So lange dauert der Weg von der Höhe fxBY auf den Rasen */
const senken = (b, unten) => Math.max(SENKEN, (unten - b.fxBY) / SINK);

export default {
  super: {
    groesse: 1.4,
    start(st, p, b) { b.vx = 0; b.vy = 0; b.fxBY = b.y; b.fxDX = 0; },
    flug(st, b, dt) {
      const s = seite(b), T = b.fxT, unten = G - b.r - 2;
      if (b.fxP === 1) {
        // Hüpfer: erst fast senkrecht hoch, dann in weitem Bogen hinter den Getroffenen
        const k = clamp((T - b.fxTY) / HUPF, 0, 1); let y = b.fxBY + (unten - b.fxBY) * k - b.fxBX * 4 * k * (1 - k); b.ghost = 0.02;
        if (b.fxBX === FLACH) y = Math.max(y, barY(st, b.fxO ? 0 : 1) + BAR_T / 2 + b.r + 6);
        // gelandet, auch früher auf einer Schräge: ab hier ist es ein normaler Ball
        if (k >= 1 || (k > 0.6 && y - b.y > 45)) { b.vx = s * DANACH; b.vy = 0; return true; }
        b.vx = s * WEIT / HUPF * 2 * k; b.vy = clamp((y - b.y) / dt, -2100, 2100); return false;
      }
      // erst senkt sich der Eimer auf den Rasen (nur beim Zünden), dann fährt er an; jede Rückgabe macht ihn schneller
      const ab = senken(b, unten), los = b.fxK ? 0 : ab;
      b.vx = s * (V + JE * b.fxK) * clamp((T - los) / ANFAHRT, 0, 1);
      b.vy = Math.min((unten - b.y) / dt, T < ab ? Math.max(DRUCK, (unten - b.fxBY) / ab) : DRUCK);
      return T > ENDE;
    },
    boden: () => true,
    schon: b => b.fxDX === 1,   // ein Tritt kostet nichts, auch keine Schutzblase
    wirkung: { dauer: 1.2, tempo: 0.85, sprung: 0.6 },
    beruehrt(st, p, b, sicher) {
      if (b.fxP === 1) return true;
      if (b.fxDX === 1) {
        if (b.fxK >= MAX) return false;   // der Boden fällt heraus, der Ball ist frei
        b.fxO = p.i; b.lt = p.i; b.ltk = "super"; b.ltx = p.x; b.fxK++; b.fxT = 0; b.fxDX = 0; b.nhT = 0; b.fxBY = b.y;
        ev(st, { t: "obs", x: b.x, y: b.y, v: 900, k: "plat" }); return true;   // klingt nach Blech und sprüht Funken
      }
      if (sicher) return false;   // Schutzblase: der Eimer prallt ab
      b.fxP = 1; b.fxTY = b.fxT; b.fxBY = b.y;
      b.fxBX = (b.fxO ? b.x - GOAL_W : W - GOAL_W - b.x) > WEIT + 60 ? HOCH : FLACH;   // dicht vor dem Tor bleibt der Sprung unter der Latte
      p.mood = "sad"; p.moodT = 1.2; return true;   // er ärgert sich (nur fürs Gesicht)
    },
  },
  // weg: 1, solange der Eimer nicht auf dem Kopf sitzt, danach fällt er in 0,4 s zurück; x: wo der Ball zuletzt im Eimer
  // steckte (0 = nicht), dort liegt der Eimer nach einem Tor im Netz. Beides nur für das Bild
  zustand: () => ({ weg: 0, x: 0 }), grenzen: { weg: [0, 1], x: [0, 4000] },
  schritt(st, z, dt, i) {
    const b = st.b, los = b.fx === "eimer";
    if ((los && !b.fxK && b.fxO === i) || (z.weg === 1 && (los || st.p.some(p => p.wk && p.wk.k === "eimer")))) z.weg = 1;
    else z.weg = Math.max(0, z.weg - dt * 2.5);
    z.x = los && !b.fxP && z.weg === 1 ? clamp(b.x, 0, W) : 0;
    if (!los) return;
    const q = st.p[1 - b.fxO]; b.fxDX = tritt(q) ? 1 : 0;
    if (dhypot(b.x - q.x, b.y - q.y) < pr(q) + b.r + 60) q.pushCD = Math.max(q.pushCD, 0.02);   // sonst schöbe ihn der Zusammenstoß weg
  },
};
