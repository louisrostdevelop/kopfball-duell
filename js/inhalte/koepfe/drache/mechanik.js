// Happs: Der Drache behält den Ball im Maul (unberührbar), trägt ihn, holt aus und rülpst ihn gerade unter die Latte.
// Phasen am Ball (b.fxP): 1 volle Backen, 2 ausholen, 3 Schuss, 4 verschluckt (Rempler oder eingefroren)
import { G, GOAL_W, W, aim, barY, clamp, dhypot, ev, pr } from "../../werkzeug.js";

const LADEN = 0.8, FRUEH = 0.35, HOLEN = 0.26, SCHUSS = 2200, NAH = 420;
/** Ball noch im Maul: zählt nicht als Parade, wenn der Gegner ihn im Moment des Zuschnappens mit berührt */
const drin = b => b.fxP !== 3;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);
/** Das Maul bleibt immer auf der Feldseite beider Torlinien: So ist der Ball nie im Tor */
const maulX = (b, x) => clamp(x, GOAL_W + b.r + 6, W - GOAL_W - b.r - 6);
const vorm = b => (linie(b) - b.fxBX) * seite(b), latte = (st, b) => barY(st, b.fxO ? 0 : 1);
/** Nah vor dem Tor über Lattenhöhe: erst sinken, von dort oben ginge der Schuss an die Latte oder vor die Linie */
const hoch = (st, b) => b.fxT < 1.6 && vorm(b) < 380 && b.fxBY < latte(st, b) + 45;
const maul = (b, p) => { b.fxBX = maulX(b, p.x + p.dir * 62); b.fxBY = Math.min(p.y + 10, G - b.r - 2); };

export default {
  super: {
    // fxTX, fxTY: erst der Ort, an dem er zuschnappt (für das Bild), beim Ausholen das Ziel
    start(st, p, b) { b.fxTX = b.x; b.fxTY = b.y; b.fxP = 1; b.fxDX = 0; maul(b, p); b.vx = 0; b.vy = 0; },
    flug(st, b) {
      const s = seite(b);
      if (b.fxP === 4) {
        // nach vorn heraus, vom eigenen Tor weg: Fiele er dem Drachen auf den Hinterkopf, spränge er ins eigene Tor
        b.vx = s * ((b.x - W / 2) * s < 0 ? 160 : 30); b.vy = b.fxK ? -300 : -620; b.ghost = 0.15; return true;
      }
      if (b.fxP === 1 && !hoch(st, b) && (b.fxT >= LADEN || (b.fxT > FRUEH && vorm(b) < NAH))) b.fxP = 2;
      if (b.fxP === 2 && !b.fxDX) {   // knapp unter die Latte; ganz nah flach geradeaus, sonst ginge es fast senkrecht hoch
        const flach = vorm(b) < 250, oben = latte(st, b) + 56; b.fxDX = b.fxT;
        b.fxTX = linie(b) + s * (flach ? 40 : 10); b.fxTY = flach ? clamp(b.fxBY, oben, G - b.r - 2) : oben;
      }
      if (b.fxP < 3) {
        b.ghost = 0.02; b.alpha = 0; b.vx = 0; b.vy = 0; b.x = b.fxBX; b.y = b.fxBY;
        if (b.fxP === 2 && b.fxT >= b.fxDX + HOLEN) { b.fxP = 3; b.ghost = 0; b.alpha = 1; aim(b, b.fxTX, b.fxTY, SCHUSS); ev(st, { t: "launch", x: b.x, y: b.y }); }
      }
      return b.fxT > 2.9;
    },
    boden: (st, b) => b.fxP < 3,
    schon: drin, beruehrt: (st, p, b) => drin(b),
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
        if (b.fxP === 1 && b.fxT > FRUEH && p.lgS === 1 && p.lgT <= dt * 1.5 && !hoch(st, b)) b.fxP = 2;
        const dx = p.x - q.x, nah = dhypot(dx, p.y - q.y) < pr(p) + pr(q) + 4;
        const rammt = nah && (q.vx * Math.sign(dx) >= 150 || (q.vy > 150 && q.y < p.y - 30));   // nur wenn der Gegner kommt
        if (rammt || p.frz > 0) { b.fxP = 4; b.fxK = p.frz > 0 ? 1 : 0; b.ghost = 0.05; if (rammt) { p.vx = Math.sign(dx) * 340; p.knock = Math.max(p.knock, 0.18); ev(st, { t: "save", i: q.i, x: b.x, y: b.y }); } }
      }
      if (z.ph !== b.fxP) { const eins = b.fxP === 1; z.ph = b.fxP; z.t = 0; z.x = clamp(eins ? b.fxTX : p.x, -100, 4000); z.y = clamp(eins ? b.fxTY : p.y, -1000, 700); }
    } else if (z.ph && (z.ph < 3 || z.t > 1.2)) { z.ph = 0; z.t = 0; }
  },
  // Computer als Drache: mit vollen Backen nach vorn laufen und so abspringen, dass er oben ausholt und über den Gegner hinweg schießt
  bot(st, z, p, x, i) { const b = st.b; if (p.i === i && b.fx === "happs" && b.fxO === i && b.fxP === 1) return { x: linie(b), spring: b.fxT > LADEN - 0.34 }; },
  spieler(st, z, p, dt, i) {
    if (p.i === i && z.ph && st.ph !== "play") { z.t = Math.min(5, z.t + dt); if (z.ph < 3 || z.t > 1.2) { z.ph = 0; z.t = 0; } }   // nach dem Tor klingt das Bild aus (schritt ruht dann)
    if (p.wk && p.wk.k === "happs") { p.lgK = true; p.lgBuf = 0; }   // Nase zu: Drücke verfallen, danach zählt nur neu drücken
    const b = st.b; if (b.fx !== "happs" || b.fxO !== i || p.i !== i) return;
    if (b.fxP === 1) p.vx = clamp(p.vx, -400, 400);
    if (b.fxP < 3) {   // mit vollem Maul bleibt er vor dem Tor stehen (stand er schon darin, rutscht er heraus): Sonst läge der Ball hinter seinem Gesicht
      const s = seite(b), zuWeit = (p.x - linie(b)) * s + 100; if (zuWeit > 0) { p.x -= s * Math.min(zuWeit, 700 * dt); p.vx = 0; }
    }
    if (b.fxP === 2) {
      p.vx = 0; if (p.vy < 0 && vorm(b) < 380) p.vy = 0;   // nah am Tor nicht mehr über die gezeigte Linie steigen
      if (p.vy > 90 && (vorm(b) > 300 || p.y > latte(st, b) + 40)) p.vy = 90; p.bomb = 0; p.bombLock = true;   // auch keine Arschbombe: er flattert
    }
  },
};
