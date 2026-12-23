// Neonstadt bei Regen: Skyline mit leuchtenden Fenstern, Schriftzug, Raster auf dem Boden, pulsierendes Licht. Hindernisse:
// Laserbalken und Neonringe. Leuchten als Verlauf statt shadowBlur (der kostet auf dem Handy je Bild ein Vielfaches).
import { bauBlock, box, displayFont, FT, G, H, INK, rundKasten, streu, TAU, treffer, trefferRing, W } from "../../zeichnen.js";

export default ({ srand, front }) => ({
  bg(b, R) {
    const sky = b.createLinearGradient(0, R.y0, 0, FT);
    sky.addColorStop(0, "#06011a"); sky.addColorStop(0.6, "#250a49"); sky.addColorStop(1, "#4c1068");
    b.fillStyle = sky; b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
    b.fillStyle = "rgba(255,79,216,.16)"; b.beginPath(); b.arc(W * 0.72, 150, 96, 0, TAU); b.fill();
    b.fillStyle = "#ff8be8"; b.beginPath(); b.arc(W * 0.72, 150, 56, 0, TAU); b.fill();
    [[0.55, "#170935", 230], [1, "#0d0524", 130]].forEach(([depth, col, hy]) => {
      let x = R.x0;
      while (x < R.x1) {
        const w = 44 + srand() * 90, h = hy + srand() * 190 * depth;
        b.fillStyle = col; b.fillRect(x, FT - 40 - h, w, h + 40);
        for (let yy = FT - 30 - h; yy < FT - 50; yy += 16) for (let xx = x + 6; xx < x + w - 8; xx += 12) if (srand() > 0.65) { b.fillStyle = srand() > 0.5 ? "rgba(255,79,216,.6)" : "rgba(34,211,238,.5)"; b.fillRect(xx, yy, 5, 7); }
        x += w + 6;
      }
    });
    b.font = `34px ${displayFont()}`; b.textAlign = "center";
    [["HEAD", 260, 200, "#22d3ee"], ["STARS", W - 260, 180, "#ff4fd8"]].forEach(([t, x, y, c]) => { b.shadowColor = c; b.shadowBlur = 24; b.fillStyle = c; b.fillText(t, x, y); });
    b.shadowBlur = 0;
    b.fillStyle = "#120828"; b.fillRect(R.x0, FT - 10, R.x1 - R.x0, G - FT + 10);
    b.strokeStyle = "rgba(255,79,216,.45)"; b.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const t = i / 8, y = FT + (G - FT) * t * t; b.beginPath(); b.moveTo(R.x0, y); b.lineTo(R.x1, y); b.stroke(); }
    for (let i = -24; i <= 24; i++) { b.beginPath(); b.moveTo(W / 2 + i * 44, FT); b.lineTo(W / 2 + i * 150, G); b.stroke(); }
    b.strokeStyle = "#22d3ee"; b.lineWidth = 4; b.shadowColor = "#22d3ee"; b.shadowBlur = 12;
    b.beginPath(); b.moveTo(W / 2, FT); b.lineTo(W / 2, G); b.stroke(); b.shadowBlur = 0;
    front(b, R, "#1c0c3a", "#0b0420", "rgba(255,79,216,.6)");
  },
  mid(c, { t, still }) { // Licht über dem Boden pulsiert (nur im Spiel, nicht im ruhenden Hintergrund)
    if (still) return;
    c.globalCompositeOperation = "lighter";
    const g = c.createLinearGradient(0, FT - 60, 0, G); g.addColorStop(0, "rgba(255,79,216,0)"); g.addColorStop(1, `rgba(255,79,216,${0.07 + Math.sin(t * 2) * 0.03})`);
    c.fillStyle = g; c.fillRect(-900, FT - 60, W + 1800, G - FT + 60);
    c.globalCompositeOperation = "source-over";
  },
  obs(c, o, q, t, el, s) {
    const { hi, farben } = s, x = q.x, y = q.y;
    if (o.t === "plat" && o.block) { bauBlock(c, o, q, t, el, { ...s, kante: 0.9 }); return true; }
    if (o.t === "plat") { // Laserbalken
      const x0 = x - o.w / 2, w = o.w, h = o.h;
      c.globalCompositeOperation = "lighter";
      if (hi) { const gl = c.createLinearGradient(0, y - 14, 0, y + h + 14); gl.addColorStop(0, "rgba(255,79,216,0)"); gl.addColorStop(0.5, "rgba(255,79,216,.45)"); gl.addColorStop(1, "rgba(255,79,216,0)"); c.fillStyle = gl; c.fillRect(x0 - 12, y - 14, w + 24, h + 28); }
      c.fillStyle = farben.edge; c.beginPath(); box(x0, y + h * 0.25, w, h * 0.5, h * 0.25)(c); c.fill();
      c.fillStyle = "#fff"; rundKasten(c, x0 + 6, y + h * 0.42, w - 12, h * 0.16, 2); c.fill();
      c.globalCompositeOperation = "source-over"; c.fillStyle = INK; c.fillRect(x0 - 4, y, 10, h); c.fillRect(x0 + w - 6, y, 10, h);
      return true;
    }
    if (o.t !== "bump") return false;
    // Neonring
    const flash = treffer(o, t), rr = o.r * (1 + 0.12 * flash);
    c.globalCompositeOperation = "lighter";
    if (hi) { const gr = c.createRadialGradient(x, y, rr * 0.6, x, y, rr + 18 + 14 * flash); gr.addColorStop(0, "rgba(34,211,238,.55)"); gr.addColorStop(1, "rgba(34,211,238,0)"); c.fillStyle = gr; c.beginPath(); c.arc(x, y, rr + 18 + 14 * flash, 0, TAU); c.fill(); }
    c.strokeStyle = farben.bump; c.lineWidth = 6; c.beginPath(); c.arc(x, y, rr - 3, 0, TAU); c.stroke();
    c.fillStyle = flash > 0 ? "#fff" : "#ff4fd8"; c.beginPath(); c.arc(x, y, rr * 0.35, 0, TAU); c.fill();
    c.globalCompositeOperation = "source-over";
    trefferRing(c, o, q, flash); return true;
  },
  air(c, { t }) {
    c.strokeStyle = "rgba(180,140,255,.22)"; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < 60; i++) {
      const [sx, sy] = streu(i + 1);
      const x = -200 + sx * (W + 400) - ((t * 120) % 200), y = ((sy * (H + 80) + t * 900) % (H + 80)) - 40;
      c.moveTo(x, y); c.lineTo(x - 6, y + 22);
    }
    c.stroke();
  },
});
