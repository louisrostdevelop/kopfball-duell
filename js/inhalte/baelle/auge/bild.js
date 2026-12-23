// Augapfel: Adern drehen mit, die Iris schaut in Flugrichtung, das Lid blinzelt beim Aufprall; Spur aus zwei roten Adern
import { BALL_TINTE, circ, SPUR_DAUER, TAU, hash } from "../../zeichnen.js";

const VEINS = (() => {
  const out = []; let sd = 7; const R = () => hash(sd++);
  for (let i = 0; i < 7; i++) {
    let rr = 1.02, ang = i / 7 * TAU + R() * 0.5; const pts = [];
    while (rr > 0.5) { pts.push([Math.cos(ang) * rr, Math.sin(ang) * rr]); rr -= 0.08 + R() * 0.06; ang += (R() - 0.5) * 0.35; }
    out.push({ pts, w: 0.035 + R() * 0.02 });
    const bp = pts[1 + Math.floor(R() * (pts.length - 2))];
    out.push({ pts: [bp, [bp[0] * 0.88 + (R() - 0.5) * 0.14, bp[1] * 0.88 + (R() - 0.5) * 0.14], [bp[0] * 0.76 + (R() - 0.5) * 0.18, bp[1] * 0.76 + (R() - 0.5) * 0.18]], w: 0.022 });
  }
  return out;
})();
const LOOK = new WeakMap();

export default {
  draw(c, r, s) {
    const g = c.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.7, "#fbeeee"); g.addColorStop(1, "#efb8b8");
    c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.save(); c.rotate(s.a); c.strokeStyle = "rgba(200,16,46,.75)"; c.lineCap = "round"; c.lineJoin = "round";
    VEINS.forEach(v => { c.beginPath(); v.pts.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r))); c.lineWidth = v.w * r; c.stroke(); });
    c.restore();
    // Blick: in Flugrichtung, in Ruhe schaut er sich um
    const sp = Math.hypot(s.vx, s.vy); let lx, ly;
    if (sp > 80) { const m = Math.min(1, sp / 400); lx = s.vx / sp * m; ly = s.vy / sp * m; } else { lx = Math.sin(s.t * 0.9 + s.seed) * 0.45; ly = Math.sin(s.t * 0.6 + 1) * 0.3; }
    let L = LOOK.get(s); if (!L || !Number.isFinite(L.x + L.y)) { L = { x: lx, y: ly }; LOOK.set(s, L); }
    L.x += (lx - L.x) * 0.25; L.y += (ly - L.y) * 0.25;
    const m = Math.min(1, Math.hypot(L.x, L.y)), ox = L.x * r * 0.42, oy = L.y * r * 0.42, ri = r * 0.44;
    c.save(); c.translate(ox, oy); c.rotate(Math.atan2(L.y, L.x)); c.scale(1 - 0.28 * m, 1);
    const ig = c.createRadialGradient(0, 0, 0, 0, 0, ri);
    ig.addColorStop(0, "#0d4f3c"); ig.addColorStop(0.45, "#1fbf8a"); ig.addColorStop(0.85, "#0b6e50"); ig.addColorStop(1, "#06281f");
    circ(c, 0, 0, ri); c.fillStyle = ig; c.fill();
    c.strokeStyle = "rgba(220,255,240,.22)"; c.lineWidth = ri * 0.05;
    for (let k = 0; k < 22; k++) { const a = k / 22 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * ri * 0.3, Math.sin(a) * ri * 0.3); c.lineTo(Math.cos(a) * ri * 0.88, Math.sin(a) * ri * 0.88); c.stroke(); }
    circ(c, 0, 0, ri * 0.95); c.strokeStyle = "#04221a"; c.lineWidth = ri * 0.1; c.stroke();
    const pr = ri * (0.46 - 0.18 * (s.hit < 1 ? Math.exp(-s.hit * 3) : 0));
    circ(c, 0, 0, pr); c.fillStyle = "#05070a"; c.fill();
    c.restore();
    circ(c, ox - ri * 0.3, oy - ri * 0.36, ri * 0.17); c.fillStyle = "rgba(255,255,255,.92)"; c.fill();
    circ(c, ox + ri * 0.22, oy + ri * 0.2, ri * 0.07); c.fill();
    // Lid: beim Aufprall und ab und zu
    let cl = s.hit < 0.22 ? Math.sin(s.hit / 0.22 * Math.PI) : 0;
    const bt = (s.t + s.seed * 3) % 3.9; if (bt < 0.16) cl = Math.max(cl, Math.sin(bt / 0.16 * Math.PI));
    if (cl > 0.02) {
      const yy = -r * 1.1 + 2.3 * r * cl;
      c.beginPath(); c.moveTo(-r * 1.1, -r * 1.1); c.lineTo(r * 1.1, -r * 1.1); c.lineTo(r * 1.1, yy); c.quadraticCurveTo(0, yy + r * 0.45, -r * 1.1, yy); c.closePath();
      c.fillStyle = "#f2b08f"; c.fill();
      c.beginPath(); c.moveTo(r * 1.1, yy); c.quadraticCurveTo(0, yy + r * 0.45, -r * 1.1, yy); c.strokeStyle = BALL_TINTE; c.lineWidth = r * 0.07; c.stroke();
    }
  },
  trail(c, pts, r) {
    c.lineCap = "round";
    [-1, 1].forEach(j => {
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1], u = p.age / SPUR_DAUER; if (u >= 1 || p.k <= 0.01) continue;
        const off = (k, id) => (Math.sin(id * 0.45 + j * 2.1) * 0.22 + j * 0.28) * r * (1 - u * 0.4) * k;
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
        c.beginPath(); c.moveTo(p.x + nx * off(1, p.id), p.y + ny * off(1, p.id)); c.lineTo(q.x + nx * off(1, q.id), q.y + ny * off(1, q.id));
        c.strokeStyle = `rgba(214,18,52,${p.k * (1 - u)})`; c.lineWidth = r * 0.12 * (1 - u * 0.6); c.stroke();
      }
    });
  },
};
