// Zwirbelschleuder: Finte, spannen, dann flach (Gegner springt) oder angesagt hoch
import { G, GOAL_W, W, barY, clamp, dhypot, dsin, ev, footH, pr } from "../../werkzeug.js";
const FINTE = 0.42, ZUG = 0.12, WARTE = 0.8, ANSAGE = 0.26, V = 2000;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);
export default {
  super: {
    start(st, p, b) {
      const s = seite(b), q = st.p[1 - p.i], L = (linie(b) - b.x) * s, by = barY(st, b.fxO ? 0 : 1);
      b.fxBX = b.x; b.fxBY = Math.min(b.y, G - b.r - 6); b.vx = 0; b.vy = 0; b.fxK = 0;
      b.fxTX = clamp((q.x - b.x) * s - 160, 60, 290);
      b.fxTY = Math.max(470, by + 50);
      b.fxDY = clamp(b.x - s * 190, GOAL_W + 40, W - GOAL_W - 40);
      if (L < 260) { b.fxP = 2; b.fxDX = 0.4; b.fxDY = b.x; }
    },
    flug(st, b, dt) {
      const s = seite(b), T = b.fxT; let x = b.fxDY, y = G - 38;
      if (b.fxP === 3) return T > 2.6;
      if (b.fxP === 0) {
        if (T < FINTE) { x = b.fxBX + s * b.fxTX * dsin(Math.PI * T / FINTE); y = b.fxBY; }
        else { const k = Math.min(1, (T - FINTE) / ZUG); x = b.fxBX + (b.fxDY - b.fxBX) * k; y = b.fxBY + (G - 38 - b.fxBY) * k; if (k === 1) b.fxP = 1; }
      }
      if (b.fxP === 1) {
        if (b.fxK) { b.fxP = 3; b.fxTY = G - 38; }
        else if (T >= WARTE) { b.fxP = 2; b.fxBY = b.y; b.fxDX = T + ANSAGE; ev(st, { t: "obs", x: b.x, y: b.y, v: 300, k: "ansage" }); }
      }
      if (b.fxP === 2) { const k = clamp(1 - (b.fxDX - T) / ANSAGE, 0, 1); y = b.fxBY + (b.fxTY - b.fxBY) * k; if (k === 1) b.fxP = 3; }
      if (b.fxP === 3) { b.vx = s * V; b.vy = 0; ev(st, { t: "launch", x: b.x, y: b.y }); return false; }
      b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt;
      return T > 2.6;
    },
    wirkung: { dauer: 1.1 },
  },
  schritt(st, z, dt, i) {
    const b = st.b, p = st.p[i], q = st.p[1 - i]; if (b.fx !== "zwirbel" || b.fxO !== i) return;
    const h = G - footH(q) - q.y; b.fxK = (h > 50 && q.vy < 0) || h > 90 ? 1 : 0;
    if (dhypot(b.x - p.x, b.y - p.y) < pr(p) + b.r + 14) b.ghost = 0.02;
  },
  spieler(st, z, p) { if (p.wk && p.wk.k === "zwirbel" && p.vy > 170 && !p.bomb) p.vy = 170; },
};
