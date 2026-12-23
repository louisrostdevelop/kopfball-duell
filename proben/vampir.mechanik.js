// Kringelhalm: unberührbar durch den Halm, Pause in der Mündung, Schuss
import { GOAL_W, W, aim, barY, clamp, dcos, dsin, ev, pr, shielded } from "../../werkzeug.js";
const AUS = 0.25, FAHRT = 0.7, PAUSE = 0.2, OBEN = 215, R = 70, MY = 452, SCHUSS = 1800;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);
// Ort im Halm nach dem Anteil k (0 bis 1) der Weglänge: hoch, waagerecht mit Kringel in der Mitte, hinunter
function halm(b, k) {
  const s = seite(b), up = Math.max(0, b.fxBY - OBEN), quer = (b.fxTX - b.fxBX) * s, ring = quer >= 300 ? 2 * Math.PI * R : 0, ab = b.fxTY - OBEN;
  let w = k * (up + quer + ring + ab);
  if (w <= up) return [b.fxBX, b.fxBY - w]; w -= up;
  if (w <= quer / 2) return [b.fxBX + s * w, OBEN]; w -= quer / 2;
  if (w < ring) { const a = w / R; return [b.fxBX + s * (quer / 2 + R * dsin(a)), OBEN + R * (1 - dcos(a))]; } w -= ring;
  if (w <= quer / 2) return [b.fxBX + s * (quer / 2 + w), OBEN]; w -= quer / 2;
  return [b.fxTX, OBEN + w];
}
export default {
  super: {
    start(st, p, b) {
      const s = seite(b), L = (linie(b) - b.x) * s; b.vx = 0; b.vy = 0; b.fxBX = b.x; b.fxBY = b.y;
      b.fxTX = linie(b) - s * (L < 640 ? Math.max(150, L * 0.45) : 330); b.fxTY = MY; b.fxDX = L < 260 ? 1 : 0;
    },
    flug(st, b, dt) {
      const s = seite(b), T = b.fxT;
      if (b.fxP === 3) { b.vx = -s * 160; b.vy = 0; return true; }
      if (b.fxP === 2) return T > 2.4;
      b.ghost = 0.02;
      const los = b.fxDX ? 0.35 : AUS + FAHRT + PAUSE, [x, y] = b.fxDX ? [b.fxBX, b.fxBY] : halm(b, clamp((T - AUS) / FAHRT, 0, 1));
      b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt;
      if (!b.fxDX && T >= AUS + FAHRT) b.fxP = 1;
      if (T >= los) { b.fxP = 2; b.ghost = 0; b.x = x; b.y = y; aim(b, linie(b), barY(st, b.fxO ? 0 : 1) + 56, SCHUSS); ev(st, { t: "launch", x, y }); }
      return false;
    },
    boden: (st, b) => b.fxP < 2,
    wirkung: { dauer: 0.8 },
  },
  schritt(st, z, dt, i) {
    const b = st.b, q = st.p[1 - i]; if (b.fx !== "halm" || b.fxO !== i || b.fxDX || b.fxP > 1 || b.fxT < 0.55) return;
    if (q.vy < 0 && !q.onG && Math.abs(q.x - b.fxTX) < pr(q) + 23 && q.y - pr(q) < b.fxTY && q.y - pr(q) > b.fxTY - 120) {
      b.x = b.fxTX; b.y = b.fxTY; b.fxP = 3; b.ghost = 0.02; b.lt = q.i; b.ltk = "head"; b.ltx = q.x; q.vy = 0;
      if (!shielded(st, q)) q.wk = { k: "halm", t: 0.4 };
      ev(st, { t: "save", i: q.i, x: b.x, y: b.y });
    }
  },
  spieler(st, z, p) { if (p.wk && p.wk.k === "halm" && p.onG) p.slick = true; },
};
