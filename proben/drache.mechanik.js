// Happs: Ball im Maul (geführt), ausholen, gerader Rülpser
import { G, GOAL_W, W, aim, barY, clamp, dhypot, ev, pr } from "../../werkzeug.js";
const LADEN = 1.0, FRUEH = 0.35, HOLEN = 0.3, SCHUSS = 1900, NAH = 420;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);
const maulX = (b, x) => clamp(x, GOAL_W + b.r + 6, W - GOAL_W - b.r - 6);
export default {
  super: {
    start(st, p, b) { b.fxP = 1; b.fxBX = maulX(b, p.x + p.dir * 62); b.fxBY = Math.min(p.y + 10, G - b.r - 2); b.vx = 0; b.vy = 0; b.fxDX = 0; },
    flug(st, b) {
      const s = seite(b);
      if (b.fxP === 4) { b.vx = -s * 120; b.vy = b.fxK ? -300 : -620; b.ghost = 0.15; return true; }
      if (b.fxP === 1 && (b.fxT >= LADEN || (b.fxT > FRUEH && (linie(b) - b.fxBX) * s < NAH))) b.fxP = 2;
      if (b.fxP === 2 && !b.fxDX) { b.fxDX = b.fxT; b.fxTX = linie(b) + s * 10; b.fxTY = barY(st, b.fxO ? 0 : 1) + 56; }
      if (b.fxP < 3) {
        b.ghost = 0.02; b.vx = 0; b.vy = 0; b.x = b.fxBX; b.y = b.fxBY;
        if (b.fxP === 2 && b.fxT >= b.fxDX + HOLEN) { b.fxP = 3; b.ghost = 0; aim(b, b.fxTX, b.fxTY, SCHUSS); ev(st, { t: "launch", x: b.x, y: b.y }); }
      }
      return b.fxT > 2.9;
    },
    boden: (st, b) => b.fxP < 3,
    wirkung: { dauer: 0.8 },
    preis(st, p, b, away) { p.vx = away * 240; p.knock = Math.max(p.knock, 0.2); if (p.lgS === 1) p.lgHit = true; },
  },
  schritt(st, z, dt, i) {
    const b = st.b, p = st.p[i], q = st.p[1 - i];
    if (b.fx !== "happs" || b.fxO !== i) return;
    if (b.fxP === 3) { if (!b.fxK) { b.fxK = 1; p.vx = -seite(b) * 260; p.knock = Math.max(p.knock, 0.12); } return; }
    b.fxBX = maulX(b, p.x + p.dir * 62); b.fxBY = Math.min(p.y + 10, G - b.r - 2);
    if (b.fxP === 1 && b.fxT > FRUEH && p.lgS === 1 && p.lgT <= dt * 1.5) b.fxP = 2;
    const dx = p.x - q.x, rammt = dhypot(dx, p.y - q.y) < pr(p) + pr(q) + 4 && (q.vx * Math.sign(dx) >= 150 || (q.vy > 150 && q.y < p.y - 30));
    if (rammt || p.frz > 0) { b.fxP = 4; b.fxK = p.frz > 0 ? 1 : 0; b.ghost = 0.05; if (rammt) ev(st, { t: "save", i: q.i, x: b.x, y: b.y }); }
  },
  spieler(st, z, p, dt, i) {
    if (p.wk && p.wk.k === "happs") { p.lgK = true; p.lgBuf = 0; }
    const b = st.b; if (b.fx !== "happs" || b.fxO !== i || p.i !== i) return;
    if (b.fxP === 1) p.vx = clamp(p.vx, -400, 400);
    if (b.fxP === 2) { p.vx = 0; if (p.vy > 90) p.vy = 90; }
  },
};
