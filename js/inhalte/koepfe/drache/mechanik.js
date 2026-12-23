// Happs: Der Drache behält den Ball im Maul (unberührbar), trägt ihn, holt aus und rülpst ihn gerade unter die Latte.
// Phasen am Ball (b.fxP): 1 volle Backen, 2 ausholen, 3 Schuss, 4 verschluckt (Rempler oder eingefroren)
import { G, GOAL_W, W, aim, barY, clamp, dhypot, ev, pr } from "../../werkzeug.js";

const LADEN = 1.0, FRUEH = 0.35, HOLEN = 0.3, SCHUSS = 1900, NAH = 420;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);
/** Das Maul bleibt immer auf der Feldseite beider Torlinien: So ist der Ball nie im Tor */
const maulX = (b, x) => clamp(x, GOAL_W + b.r + 6, W - GOAL_W - b.r - 6);
const maul = (b, p) => { b.fxBX = maulX(b, p.x + p.dir * 62); b.fxBY = Math.min(p.y + 10, G - b.r - 2); };

export default {
  super: {
    // fxTX, fxTY: erst der Ort, an dem er zuschnappt (für das Bild), beim Ausholen das Ziel
    start(st, p, b) { b.fxTX = b.x; b.fxTY = b.y; b.fxP = 1; b.fxDX = 0; maul(b, p); b.vx = 0; b.vy = 0; },
    flug(st, b) {
      const s = seite(b);
      if (b.fxP === 4) {
        // vor dem eigenen Tor nach vorn, sonst nach hinten heraus: nie ein Eigentor
        const eigen = (b.x - (b.fxO ? W - GOAL_W : GOAL_W)) * s < 300;
        b.vx = s * (eigen ? 160 : -120); b.vy = b.fxK ? -300 : -620; b.ghost = 0.15; return true;
      }
      if (b.fxP === 1 && (b.fxT >= LADEN || (b.fxT > FRUEH && (linie(b) - b.fxBX) * s < NAH))) b.fxP = 2;
      if (b.fxP === 2 && !b.fxDX) { b.fxDX = b.fxT; b.fxTX = linie(b) + s * 10; b.fxTY = barY(st, b.fxO ? 0 : 1) + 56; }
      if (b.fxP < 3) {
        b.ghost = 0.02; b.alpha = 0; b.vx = 0; b.vy = 0; b.x = b.fxBX; b.y = b.fxBY;
        if (b.fxP === 2 && b.fxT >= b.fxDX + HOLEN) { b.fxP = 3; b.ghost = 0; b.alpha = 1; aim(b, b.fxTX, b.fxTY, SCHUSS); ev(st, { t: "launch", x: b.x, y: b.y }); }
      }
      return b.fxT > 2.9;
    },
    boden: (st, b) => b.fxP < 3,
    wirkung: { dauer: 0.8 },   // Wäscheklammer: nur die Uhr, die Schusssperre steht unten in spieler
    preis(st, p, b, away) { p.vx = away * 240; p.knock = Math.max(p.knock, 0.2); if (p.lgS === 1) p.lgHit = true; },
  },
  // Für das Bild: ph wie b.fxP, bleibt nach Schuss und Husten noch kurz stehen; t Sekunden darin; x, y Ort, an dem die Phase begann (Ball beim Zuschnappen, sonst der Kopf)
  zustand: () => ({ ph: 0, t: 0, x: 0, y: 0 }),
  grenzen: { ph: [0, 4], t: [0, 5], x: [-100, 4000], y: [-1000, 700] },
  schritt(st, z, dt, i) {
    const b = st.b, p = st.p[i], q = st.p[1 - i], an = b.fx === "happs" && b.fxO === i;
    z.t = Math.min(5, z.t + dt);
    if (an) {
      if (b.fxP === 3) { if (!b.fxK) { b.fxK = 1; p.vx = -seite(b) * 260; p.knock = Math.max(p.knock, 0.12); } } else {
        maul(b, p);
        if (b.fxP === 1 && b.fxT > FRUEH && p.lgS === 1 && p.lgT <= dt * 1.5) b.fxP = 2;
        const dx = p.x - q.x, nah = dhypot(dx, p.y - q.y) < pr(p) + pr(q) + 4;
        const rammt = nah && (q.vx * Math.sign(dx) >= 150 || (q.vy > 150 && q.y < p.y - 30));   // nur wenn der Gegner kommt
        if (rammt || p.frz > 0) { b.fxP = 4; b.fxK = p.frz > 0 ? 1 : 0; b.ghost = 0.05; if (rammt) ev(st, { t: "save", i: q.i, x: b.x, y: b.y }); }
      }
      if (z.ph !== b.fxP) { const eins = b.fxP === 1; z.ph = b.fxP; z.t = 0; z.x = clamp(eins ? b.fxTX : p.x, -100, 4000); z.y = clamp(eins ? b.fxTY : p.y, -1000, 700); }
    } else if (z.ph && (z.ph < 3 || z.t > 1.2)) { z.ph = 0; z.t = 0; }
  },
  spieler(st, z, p, dt, i) {
    if (p.i === i && z.ph && st.ph !== "play") { z.t = Math.min(5, z.t + dt); if (z.ph < 3 || z.t > 1.2) { z.ph = 0; z.t = 0; } }   // nach dem Tor klingt das Bild aus (schritt ruht dann)
    if (p.wk && p.wk.k === "happs") { p.lgK = true; p.lgBuf = 0; }   // Nase zu: Drücke verfallen, danach zählt nur neu drücken
    const b = st.b; if (b.fx !== "happs" || b.fxO !== i || p.i !== i) return;
    if (b.fxP === 1) p.vx = clamp(p.vx, -400, 400);
    if (b.fxP === 2) { p.vx = 0; if (p.vy > 90) p.vy = 90; }
  },
};
