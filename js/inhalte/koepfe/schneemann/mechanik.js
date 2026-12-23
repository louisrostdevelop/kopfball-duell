// Super Eimerpost: der Ball rutscht im Eimer übers Gras. Wer ihn tritt, schickt ihn zurück; wer ihn nur mit dem Körper
// trifft, hat den Eimer am Fuß, und der Ball hüpft über ihn hinweg.
// Merker am Ball: fxP 0 Eimer, 1 Hüpfer (seit fxTY); fxK Zahl der Rückgaben; fxBY Höhe beim Zünden; fxDX 1 = der Gegner tritt gerade
import { BAR_T, G, barY, clamp, dhypot, ev, pr } from "../../werkzeug.js";

const SENKEN = 0.2, ANFAHRT = 0.2, V = 860, JE = 130, MAX = 4, HUPF = 0.45, HV = 480, HOCH = 135, DANACH = 360, ENDE = 2.9;
const seite = b => (b.fxO ? -1 : 1);
// Tritt: das Bein schwingt hoch (oder war es bis eben), Grätsche oder Bombe. Ein nur hochgehaltenes Bein zählt nicht
const tritt = p => p.lgS === 1 || (p.lgS === 3 && p.lgT < 0.08 && !p.lgBl) || p.slide > 0 || !!p.bomb;

export default {
  super: {
    groesse: 1.4,
    start(st, p, b) { b.vx = 0; b.vy = 0; b.fxBY = b.y; b.fxDX = 0; },
    flug(st, b, dt) {
      const s = seite(b), T = b.fxT, unten = G - b.r - 2;
      if (b.fxP === 1) {
        const k = (T - b.fxTY) / HUPF; b.ghost = 0.02;
        if (k >= 1) { b.vx = s * DANACH; b.vy = 0; return true; }
        const y = Math.max(barY(st, b.fxO ? 0 : 1) + BAR_T / 2 + b.r + 6, unten - HOCH * 4 * k * (1 - k));
        b.vx = s * HV; b.vy = (Math.min(y, unten) - b.y) / dt; return false;
      }
      // erst senkt sich der Eimer auf den Rasen (nur beim Zünden), dann fährt er an; jede Rückgabe macht ihn schneller
      const neu = !b.fxK, k = neu && T < SENKEN ? 0 : clamp((T - (neu ? SENKEN : 0)) / ANFAHRT, 0, 1);
      b.vx = s * (V + JE * b.fxK) * k; b.vy = ((neu && T < SENKEN ? b.fxBY + (unten - b.fxBY) * T / SENKEN : unten) - b.y) / dt;
      return T > ENDE;
    },
    boden: () => true,
    schon: b => b.fxDX === 1,   // ein Tritt kostet nichts, auch keine Schutzblase
    wirkung: { dauer: 1.2, tempo: 0.85, sprung: 0.6 },
    beruehrt(st, p, b, sicher) {
      if (b.fxP === 1) return true;
      if (b.fxDX === 1) {
        if (b.fxK >= MAX) return false;   // der Boden fällt heraus, der Ball ist frei
        b.fxO = p.i; b.lt = p.i; b.ltk = "super"; b.ltx = p.x; b.fxK++; b.fxT = 0; b.fxDX = 0; b.nhT = 0;
        ev(st, { t: "obs", x: b.x, y: b.y, v: 600, k: "eimer" }); return true;
      }
      if (sicher) return false;   // Schutzblase: der Eimer prallt ab
      b.fxP = 1; b.fxTY = b.fxT; return true;
    },
  },
  // weg: 1, solange der Eimer nicht auf dem Kopf sitzt (nur für das Bild), danach fällt er in 0,4 s zurück
  zustand: () => ({ weg: 0 }), grenzen: { weg: [0, 1] },
  schritt(st, z, dt, i) {
    const b = st.b, los = b.fx === "eimer";
    if ((los && !b.fxK && b.fxO === i) || (z.weg === 1 && (los || st.p.some(p => p.wk && p.wk.k === "eimer")))) z.weg = 1;
    else z.weg = Math.max(0, z.weg - dt * 2.5);
    if (!los) return;
    const q = st.p[1 - b.fxO]; b.fxDX = tritt(q) ? 1 : 0;
    if (dhypot(b.x - q.x, b.y - q.y) < pr(q) + b.r + 60) q.pushCD = Math.max(q.pushCD, 0.02);   // sonst schöbe ihn der Zusammenstoß weg
  },
};
