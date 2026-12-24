// Mond: Sternenhimmel mit Erde, Krater und Hügel, Fahne in den Farben beider Seiten. Hindernisse: Fels, Mondhügel, Asteroiden.
import { COL, FT, G, INK, TAU, treffer, trefferRing, W } from "../../zeichnen.js";

export default ({ srand, front }) => ({
  bg(b, R) {
    if (R.himmel) R.himmel(b, R); else {
      b.fillStyle = "#03030a"; b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 40);
      for (let i = 0; i < 260; i++) { const s = srand() * 2.5 + 0.5; b.fillStyle = `rgba(255,255,255,${0.3 + srand() * 0.7})`; b.fillRect(R.x0 + srand() * (R.x1 - R.x0), R.y0 + srand() * (FT - R.y0), s, s); }
    }
    if (!R.ohne?.includes("erde")) {
      const ex = W * 0.76, ey = 190;
      const eg = b.createRadialGradient(ex - 30, ey - 30, 10, ex, ey, 90); eg.addColorStop(0, "#5ab0ff"); eg.addColorStop(1, "#103a8a");
      b.fillStyle = "rgba(90,176,255,.18)"; b.beginPath(); b.arc(ex, ey, 104, 0, TAU); b.fill();
      b.fillStyle = eg; b.beginPath(); b.arc(ex, ey, 88, 0, TAU); b.fill();
      b.fillStyle = "#3ddc84"; [[-30, -20, 30], [25, 20, 26], [-5, 45, 16]].forEach(([dx, dy, r]) => { b.beginPath(); b.ellipse(ex + dx, ey + dy, r, r * 0.6, dx, 0, TAU); b.fill(); });
      b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(ex + 10, ey - 40, 40, 8, 0.2, 0, TAU); b.fill();
    }
    b.fillStyle = "#353745"; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 60) b.lineTo(x, FT - 30 - Math.abs(Math.sin(x * 0.007)) * 80); b.lineTo(R.x1, FT); b.fill();
    const gr = b.createLinearGradient(0, FT, 0, G); gr.addColorStop(0, "#6a6c7c"); gr.addColorStop(1, "#a5a7b4");
    b.fillStyle = gr; b.fillRect(R.x0, FT - 4, R.x1 - R.x0, G - FT + 4);
    for (let i = 0; i < 26; i++) { const x = R.x0 + srand() * (R.x1 - R.x0), y = FT + 20 + srand() * (G - FT - 30), r = 10 + srand() * 34; b.fillStyle = "rgba(0,0,0,.16)"; b.beginPath(); b.ellipse(x, y, r, r * 0.3, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(255,255,255,.12)"; b.beginPath(); b.ellipse(x, y + 3, r * 0.8, r * 0.2, 0, 0, Math.PI); b.fill(); }
    b.strokeStyle = "rgba(255,255,255,.4)"; b.lineWidth = 3; b.setLineDash([10, 10]); b.beginPath(); b.moveTo(W / 2, FT); b.lineTo(W / 2, G); b.stroke(); b.setLineDash([]);
    b.fillStyle = "#ddd"; b.fillRect(W / 2 - 2, FT - 110, 4, 110); b.fillStyle = COL.p1; b.fillRect(W / 2 + 2, FT - 110, 50, 16); b.fillStyle = COL.p2; b.fillRect(W / 2 + 2, FT - 94, 50, 16);
    front(b, R, "#8a8c99", "#1d1e28", "rgba(255,255,255,.25)");
  },
  obs(c, o, q, t, el, { farben }) {
    const x = q.x, y = q.y;
    if (o.t === "plat") {
      const x0 = x - o.w / 2, w = o.w, h = o.block ? G - y : o.h;
      if (o.block) { // Mondhügel
        c.fillStyle = farben.block; c.beginPath(); c.moveTo(x0 - 10, G); c.quadraticCurveTo(x0, y - 6, x, y - 4); c.quadraticCurveTo(x0 + w, y - 6, x0 + w + 10, G); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        c.fillStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.ellipse(x - w * 0.15, y + h * 0.35, w * 0.12, 5, 0, 0, TAU); c.fill();
      } else { // Fels
        c.fillStyle = farben.plat; c.beginPath(); c.moveTo(x0, y + h); c.lineTo(x0 + 8, y); c.lineTo(x0 + w - 12, y - 2); c.lineTo(x0 + w, y + h); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      }
      return true;
    }
    if (o.t !== "bump") return false;
    // Asteroid
    const flash = treffer(o, t), rr = o.r * (1 + 0.12 * flash);
    c.fillStyle = farben.bump; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, rk = rr * (0.88 + 0.12 * Math.sin(k * 2.7)); c.lineTo(x + Math.cos(a) * rk, y + Math.sin(a) * rk); } c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.arc(x - rr * 0.3, y - rr * 0.2, rr * 0.22, 0, TAU); c.arc(x + rr * 0.35, y + rr * 0.3, rr * 0.14, 0, TAU); c.fill();
    trefferRing(c, o, q, flash); return true;
  },
  air(c, { t, calm }) {
    if (calm) return;
    for (let i = 0; i < 18; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * (1 + i % 4) + i)); c.fillStyle = `rgba(255,255,255,${a})`; const x = (i * 211) % W, y = 40 + (i * 97) % 300; c.fillRect(x, y, 3, 3); }
  },
});
