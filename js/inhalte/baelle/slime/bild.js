// Slime: grüner Schleim mit Blasen, unten hängende und abreißende Tropfen; Spur aus fallenden Tropfen
import { BALL_TINTE, ballDeckkraft, ballGlanz, ballPunkte, circ, TAU, hash } from "../../zeichnen.js";

const BUB = Array.from({ length: 6 }, (_, i) => ({ x: (hash(i * 2.7) * 1.4 - 0.7), y: (hash(i * 9.1) * 1.4 - 0.7), z: 0.08 + hash(i * 4.4) * 0.08, p: 1.4 + hash(i * 6.6) * 1.4, ph: hash(i * 8.8) * 3 }));
// Tropfen gehören zur Silhouette: Ball + Tropfen werden als eine Form umrandet und gefüllt.
// Ablauf je Tropfen: wächst mit Kugel am Ende, Hals wird dünn, reißt ab, Rest schnalzt zurück.
const DRIPS = [{ x: -0.34, w: 0.23, L: 0.6, P: 3.2, ph: 0 }, { x: 0.32, w: 0.17, L: 0.4, P: 2.6, ph: 1.4 }];
function dripState(d, r, t, fl = Infinity) {
  const u = ((t + d.ph) / d.P) % 1, w = d.w * r, x0 = d.x * r, yb = Math.sqrt(r * r - x0 * x0) - w * 0.7, Lm = Math.min(d.L * r, Math.max(0, (fl - yb - w * 0.8) / 1.12));
  let L, rb, nw, drop = null;
  if (u < 0.72) { const g = u / 0.72, e = 1 - (1 - g) * (1 - g); L = Lm * (0.12 + 0.88 * e); rb = w * (0.46 + 0.2 * g); nw = w * (0.46 - 0.14 * g); }
  else if (u < 0.8) { const v = (u - 0.72) / 0.08; L = Lm * (1 + 0.12 * v); rb = w * 0.66; nw = w * (0.32 - 0.26 * v); }
  else { const v = (u - 0.8) / 0.2, e = Math.pow(1 - v, 3); L = Lm * (0.12 + 0.6 * e); rb = w * (0.3 + 0.1 * v); nw = w * (0.24 + 0.16 * v); drop = { y: yb + Lm * 1.12 + v * v * r * 2.2, z: w * 0.55, al: 1 - v * v }; }
  return { x0, yb, w, L, rb, nw: Math.min(nw, rb * 0.92), drop };
}
function dripPath(c, q) {
  const { x0, yb, w, L, rb, nw } = q, cy = yb + L, tL = -Math.acos(-nw / rb), tR = -Math.acos(nw / rb), ny = cy + Math.sin(tL) * rb;
  c.moveTo(x0 - w, yb - w * 0.6);
  c.bezierCurveTo(x0 - w * 0.95, yb + w * 0.5, x0 - nw, ny - (ny - yb) * 0.45, x0 - nw, ny);
  c.arc(x0, cy, rb, tL, tR, true);
  c.bezierCurveTo(x0 + nw, ny - (ny - yb) * 0.45, x0 + w * 0.95, yb + w * 0.5, x0 + w, yb - w * 0.6);
  c.closePath();
}

export default {
  umfang: [-1.16, -1.16, 1.16, 1.95],
  wobble: true, shade: 0.6,
  path(c, r, s) {
    c.moveTo(r, 0); c.arc(0, 0, r, 0, TAU, true); // gleicher Drehsinn wie die Tropfen, sonst Loch in der Vereinigung
    DRIPS.forEach(d => dripPath(c, dripState(d, r, s.t, s.floor)));
  },
  draw(c, r, s) {
    const g = c.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 1.05);
    g.addColorStop(0, "#c6ff6e"); g.addColorStop(0.5, "#62e021"); g.addColorStop(1, "#2a8c0c");
    c.fillStyle = g; c.fillRect(-r * 1.1, -r * 1.1, 2.2 * r, 3.4 * r);
    c.save(); c.beginPath(); c.rect(-2 * r, -2 * r, 4 * r, 5 * r); c.arc(0, 0, r * 0.96, 0, TAU); c.clip("evenodd");
    DRIPS.forEach(d => {
      const q = dripState(d, r, s.t, s.floor), dg = c.createLinearGradient(q.x0 - q.w, 0, q.x0 + q.w, 0);
      dg.addColorStop(0, "#2a8c0c"); dg.addColorStop(0.45, "#4fcf17"); dg.addColorStop(1, "#2a8c0c");
      c.beginPath(); dripPath(c, q); c.fillStyle = dg; c.fill();
      c.beginPath(); c.moveTo(q.x0 - q.w * 0.35, q.yb + q.w * 0.6); c.quadraticCurveTo(q.x0 - q.nw * 0.5, q.yb + q.L * 0.5, q.x0 - q.nw * 0.45, q.yb + q.L - q.rb * 0.9);
      c.strokeStyle = "rgba(235,255,200,.55)"; c.lineWidth = q.w * 0.16; c.lineCap = "round"; c.stroke();
      circ(c, q.x0 - q.rb * 0.35, q.yb + q.L - q.rb * 0.3, q.rb * 0.22); c.fillStyle = "rgba(245,255,220,.85)"; c.fill();
    });
    c.restore();
    c.save(); c.rotate(s.a);
    for (let i = 0; i < 4; i++) {
      const a = s.t * (0.6 + i * 0.2) + i * 1.7, x = Math.cos(a) * r * 0.45, y = Math.sin(a * 1.3) * r * 0.45;
      const bg = c.createRadialGradient(x, y, 0, x, y, r * 0.45); bg.addColorStop(0, "rgba(20,100,0,.38)"); bg.addColorStop(1, "rgba(20,100,0,0)");
      c.fillStyle = bg; c.fillRect(-r, -r, 2 * r, 2 * r);
    }
    BUB.forEach(b => {
      const u = ((s.t + b.ph) / b.p) % 1, x = b.x * r, y = b.y * r;
      if (u < 0.88) {
        const z = b.z * r * (u / 0.88);
        circ(c, x, y, z); c.fillStyle = "rgba(225,255,170,.28)"; c.fill(); c.strokeStyle = "rgba(225,255,170,.85)"; c.lineWidth = r * 0.025; c.stroke();
        circ(c, x - z * 0.35, y - z * 0.35, z * 0.25); c.fillStyle = "rgba(255,255,255,.85)"; c.fill();
      } else {
        const v = (u - 0.88) / 0.12;
        for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circ(c, x + Math.cos(a) * b.z * r * (0.8 + v), y + Math.sin(a) * b.z * r * (0.8 + v), r * 0.02 * (1 - v)); c.fillStyle = "rgba(225,255,170,.9)"; c.fill(); }
      }
    });
    c.restore();
    ballGlanz(c, r, 0.8);
  },
  over(c, r, s) {
    const lw = Math.max(2, r * 0.14);
    DRIPS.forEach(d => {
      const q = dripState(d, r, s.t, s.floor); if (!q.drop || q.drop.y > (s.floor ?? Infinity)) return;
      const { x0 } = q, { y, z, al } = q.drop;
      c.globalAlpha = ballDeckkraft * (al);
      const tear = () => { c.beginPath(); c.moveTo(x0, y - z * 1.7); c.bezierCurveTo(x0 + z * 0.4, y - z * 1.2, x0 + z, y - z * 0.3, x0 + z, y); c.arc(x0, y, z, 0, Math.PI); c.bezierCurveTo(x0 - z, y - z * 0.3, x0 - z * 0.4, y - z * 1.2, x0, y - z * 1.7); c.closePath(); };
      tear(); c.lineJoin = "round"; c.lineWidth = lw * 1.1; c.strokeStyle = "#fff"; c.stroke();
      tear(); c.lineWidth = lw * 0.3; c.strokeStyle = BALL_TINTE; c.stroke(); c.fillStyle = "#4fcf17"; c.fill();
      circ(c, x0 - z * 0.35, y - z * 0.2, z * 0.25); c.fillStyle = "rgba(245,255,220,.9)"; c.fill();
      c.globalAlpha = ballDeckkraft;
    });
  },
  trail(c, pts, r) {
    ballPunkte(pts, 2, (p, u) => {
      const fall = u * u * r * 3, z = r * 0.22 * (1 - u * 0.5), x = p.x + (hash(p.id) - 0.5) * r * 0.6, y = p.y + fall + (hash(p.id * 3) - 0.5) * r * 0.4;
      c.globalAlpha = ballDeckkraft * (p.k * (1 - u));
      c.beginPath(); c.moveTo(x, y - z * 1.8); c.quadraticCurveTo(x + z, y, x, y + z); c.quadraticCurveTo(x - z, y, x, y - z * 1.8); c.fillStyle = "#4cd418"; c.fill();
      circ(c, x - z * 0.25, y, z * 0.22); c.fillStyle = "rgba(230,255,190,.9)"; c.fill();
    });
    c.globalAlpha = ballDeckkraft;
  },
};
