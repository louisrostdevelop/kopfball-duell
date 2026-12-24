// Zielen und Lenken für Spezialschüsse (supers.js, js/inhalte/koepfe/*/mechanik.js)
import { W, G, GOAL_W, BAR_T, clamp } from "../../content/config.js";
import { datan2, dcos, dhypot, dsin, rnd } from "../../content/dmath.js";
import { barY, ev } from "./base.js";
import { pv } from "./tuning.js";

/** Zielpunkt im Tor, auf das Spieler i schießt; hi: unter die Latte; b: Ball, dessen Bahn frei unter der Latte durchgehen soll */
export function target(st, i, hi, b = null) {
  const side = i ? 0 : 1;
  const x = side ? W - GOAL_W * 0.45 : GOAL_W * 0.45;
  const by = barY(st, side);
  let y = hi ? by + 50 : by + (G - by) * 0.55;
  // Kommt der Ball von schräg oben, den Zielpunkt so weit senken, dass die Bahn unter der Latte durchgeht
  // (sonst prallen Supers aus der Nähe an der Lattenecke ab und rollen zurück)
  if (b && !hi) {
    const gl = side ? W - GOAL_W : GOAL_W, yc = by + BAR_T / 2 + b.r + 6, ahead = (gl - b.x) * (x - b.x) > 0 && Math.abs(gl - b.x) > 1;
    if (ahead && b.y < yc && b.y + (y - b.y) * (gl - b.x) / (x - b.x) < yc) y = Math.min(G - b.r - 2, b.y + (yc - b.y) * (x - b.x) / (gl - b.x));
  }
  return { x, y };
}

export function aim(b, tx, ty, sp) { const dx = tx - b.x, dy = ty - b.y, d = dhypot(dx, dy) || 1; b.vx = dx / d * sp; b.vy = dy / d * sp; }

export function steer(b, tx, ty, rate, sp, dt) {
  const cur = datan2(b.vy, b.vx), want = datan2(ty - b.y, tx - b.x);
  let d = want - cur; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const a = cur + clamp(d, -rate * dt, rate * dt);
  b.vx = dcos(a) * sp; b.vy = dsin(a) * sp;
}

/** Einschlag von oben: Beben; wer am Boden daneben steht, fliegt kurz hoch (in der Vorausrechnung des Bots ohne Spieler) */
export function einschlag(st, b) {
  if (!st.p) return;
  ev(st, { t: "quake", x: b.x, y: G });
  st.p.forEach(p => { if (p.i !== b.fxO && p.onG && Math.abs(p.x - b.x) < 170) { p.stun = 0.4; p.vy = -pv(380); p.onG = false; } });
}

/** Drei Bälle fächern auf dem Weg zum Tor auf, einer ist echt (b.fxK: -1, 0, 1). fxBX, fxBY: Mitte des Fächers, fxDX, fxDY: ihr Tempo */
export const dreifach = {
  start(st, p, b, ziel) { aim(b, ziel.x, ziel.y, 1150); b.fxBX = b.x; b.fxBY = b.y; b.fxDX = b.vx; b.fxDY = b.vy; b.fxK = [-1, 0, 1][Math.floor(rnd(st) * 3)] * (p.i ? -1 : 1); },   // welcher der drei echt ist; für rechts gespiegelt (gleicher Zufall = spiegelbildlich)
  flug(b, dt) {
    b.fxBX += b.fxDX * dt; b.fxBY += b.fxDY * dt;
    const amp = 75 * dsin(Math.min(1, b.fxT / 0.35) * Math.PI / 2);
    const d = dhypot(b.fxDX, b.fxDY) || 1, px = -b.fxDY / d, py = b.fxDX / d;
    const nx = b.fxBX + px * amp * b.fxK, ny = b.fxBY + py * amp * b.fxK;
    b.vx = (nx - b.x) / dt; b.vy = (ny - b.y) / dt;
    b.x = nx - b.vx * dt; b.y = ny - b.vy * dt; // wird gleich wieder addiert
    return b.fxT > 1.8;
  },
  ende(b) { const s = dhypot(b.fxDX, b.fxDY) || 1; b.vx = b.fxDX / s * 900; b.vy = b.fxDY / s * 900; },
};
