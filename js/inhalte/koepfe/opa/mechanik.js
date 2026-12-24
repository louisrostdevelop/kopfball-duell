// Zwirbelschleuder: „Wer zuerst springt, verliert.“ Der Ball schnellt am Schnauzer vor und zurück (Finte), wird hinter Opa
// gespannt und wartet. Springt der Gegner, saust er sofort flach unter ihm durch. Bleibt er stehen, hebt sich der Ball,
// sagt sich 0,26 s lang oben an und fliegt über Stehende hinweg. Wer abwehrt, hat den Bart im Gesicht und sinkt nur langsam
import { G, GOAL_W, W, barY, clamp, dhypot, dsin, ev, footH, pr } from "../../werkzeug.js";

// Sekunden seit dem Zünden: Ende der Finte, Dauer des Spannens, Beginn der Ansage, Dauer der Ansage; Tempo des Schusses
const FINTE = 0.42, ZUG = 0.12, WARTE = 0.72, ANSAGE = 0.26, V = 2200, ENDE = 2.6;
// flacher Schuss: so hoch liegt der Ball über dem Boden; Sinken mit Schwebebart; Rückweg des Barts
const FLACH = 38, SINK = 170, HEIM = 0.36;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);

export default {
  super: {
    // fxP 0 Finte und Spannen, 1 warten, 2 Ansage oben, 3 Schuss. fxBX/fxBY Start, fxTX Weg der Finte, fxTY Höhe oben,
    // fxDY Spannpunkt, fxDX Ende der Ansage, fxK: der Gegner ist gesprungen
    start(st, p, b) {
      const s = seite(b), q = st.p[1 - p.i], L = (linie(b) - b.x) * s;
      b.fxBX = b.x; b.fxBY = Math.min(b.y, G - b.r - 6); b.vx = 0; b.vy = 0;
      b.fxTX = clamp((q.x - b.x) * s - 160, 60, 290);
      b.fxTY = Math.max(470, barY(st, b.fxO ? 0 : 1) + 50);
      b.fxDY = clamp(b.x - s * 190, GOAL_W + 40, W - GOAL_W - 40);
      if (L < 260) { b.fxP = 2; b.fxDX = 0.4; b.fxDY = b.x; }   // nah am Tor: keine Finte, gleich ansagen
    },
    flug(st, b, dt) {
      if (b.fxP === 3) return b.fxT > ENDE;
      b.ghost = 0.02;   // bis zum Schuss berührt ihn niemand, sonst prallte er am Gegner hinter Opa ins eigene Tor
      const s = seite(b), T = b.fxT; let x = b.fxDY, y = G - FLACH;
      if (b.fxP === 0) {
        if (T < FINTE) { x = b.fxBX + s * b.fxTX * dsin(Math.PI * T / FINTE); y = b.fxBY; }
        else { const k = Math.min(1, (T - FINTE) / ZUG); x = b.fxBX + (b.fxDY - b.fxBX) * k; y = b.fxBY + (y - b.fxBY) * k; if (k === 1) b.fxP = 1; }
      }
      if (b.fxP === 1) {
        if (b.fxK) b.fxP = 3;
        else if (T >= WARTE) { b.fxP = 2; b.fxBY = b.y; b.fxDX = T + ANSAGE; ev(st, { t: "pop", x: b.x, y: b.y }); }
      }
      if (b.fxP === 2) { const k = clamp(1 - (b.fxDX - T) / ANSAGE, 0, 1); y = b.fxBY + (b.fxTY - b.fxBY) * k; if (k === 1) { b.fxP = 3; b.y = b.fxTY; } }
      if (b.fxP === 3) { b.vx = s * V; b.vy = 0; ev(st, { t: "launch", x: b.x, y: b.y }); return false; }
      b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt;
      return false;
    },
    // Wer hält, hat gehalten: Der Ball springt zurück ins Feld (auch wenn er ihn nur von unten streift), aber nicht
    // so hart, dass er am anderen Ende gleich ins Tor geht
    beruehrt(st, p, b) {
      const s = seite(b), hinten = (b.x - p.x) * s > 0;
      b.vx = -s * clamp(-b.vx * s, 240, 800);
      if (hinten) b.vy = Math.min(b.vy, -640);
      return false;
    },
    wirkung: { dauer: 1.3 },
  },

  // Für die Zeichnung: t Sekunden seit einem Tor (0 = keins), w der Bart ist unterwegs, r Rest seines Heimwegs, x y woher
  zustand: () => ({ t: 0, w: 0, r: 0, x: 0, y: 0 }),
  grenzen: { t: [0, 6], w: true, r: [0, 1], x: [-100, 5000], y: [-1500, 1500] },
  schritt(st, z, dt, i) {
    const b = st.b, p = st.p[i], q = st.p[1 - i];
    z.r = Math.max(0, z.r - dt);
    if (b.fx === "zwirbel" && b.fxO === i) {
      const h = G - footH(q) - q.y; b.fxK = (h > 50 && q.vy < 0) || h > 90 ? 1 : 0;
      // zieht durch Opa hindurch, ebenso durch einen Gegner, der hinter dem Zündpunkt steht (Rand größer als ein Schritt bei vollem Tempo)
      if ([p, q].some(o => (o === p || (o.x - b.fxBX) * seite(b) < 0) && dhypot(b.x - o.x, b.y - o.y) < pr(o) + b.r + 36)) b.ghost = 0.02;
      z.w = 1; z.x = b.x; z.y = b.y;
    } else if (q.wk && q.wk.k === "zwirbel") { z.w = 1; z.x = q.x; z.y = q.y; }
    else if (z.w) { z.w = 0; z.r = HEIM; }
  },
  spieler(st, z, p, dt, i) {
    if (p.wk && p.wk.k === "zwirbel") {
      if (p.vy > SINK && !p.bomb) p.vy = SINK;
      if (st.ph === "goal") p.wk.t = Math.min(p.wk.t, 0.02);   // zum Jubel ist der Bart wieder daheim
    }
    if (p.i !== i) return;
    if (st.ph !== "goal") { z.t = 0; return; }
    // Torjubel: Der Bart kommt heim, schlägt wie Flügel und hebt Opa ein Stück vom Rasen (das Spiel ruht)
    z.t = Math.min(6, z.t + dt);
    const q = st.p[1 - i];
    if (z.w && !(q.wk && q.wk.k === "zwirbel")) { z.w = 0; z.r = HEIM; }
    z.r = Math.max(0, z.r - dt * 2.5);
    if (p.mood !== "happy" || p.bomb || p.frz > 0 || p.stun > 0) return;
    if (z.t > 0.14 && z.t < 0.36) p.vy = -440;
    else if (z.t >= 0.36 && z.t < 0.58) p.vy = Math.min(p.vy, 30);
    else if (z.t >= 0.58 && z.t < 1.4) p.vy = Math.min(p.vy, 330);
  },
};
