// Vulkan: rauchender Krater mit Lavaströmen, Feuerschalen, Boden aus Obsidian mit glühenden Fugen, Glut in der Luft.
// Geysire zeichnet das Bauteil „geyser“, Platten die Standardzeichnung.
import { bergkette, box, FT, G, hintenX, INK, lichtfleck, lin, streu, TAU, treffer, trefferRing, W } from "../../zeichnen.js";

export default ({ srand, front, pitch }) => ({
  bg(b, R) {
    const cx = W / 2, rim = 168;
    b.fillStyle = lin(b, R.y0, FT, [[0, "#0a0210"], [0.4, "#250616"], [0.72, "#5e1216"], [1, "#b23a1a"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
    // Sterne ganz oben, kaum zu sehen
    for (let i = 0; i < 40; i++) { b.fillStyle = `rgba(255,200,180,${0.1 + srand() * 0.25})`; b.fillRect(R.x0 + srand() * (R.x1 - R.x0), R.y0 + srand() * 90, 2, 2); }
    // Rauchsäule aus dem Krater
    for (let k = 11; k >= 0; k--) { const y = rim - 16 - k * 26, x = cx + Math.sin(k * 0.8) * k * 7, r = 46 + k * 15; lichtfleck(b, x, y, r, `rgba(${40 + k * 3},16,22,.9)`, 0.75); }
    lichtfleck(b, cx, rim - 10, 230, "rgba(255,110,40,.55)");
    // Bergketten: hinten dunstig rot, vorne dunkel, mit Glutkante
    bergkette(b, R, FT - 40, x => 120 + Math.abs(Math.sin(x * 0.0031 + 0.6)) * 70 + Math.abs(Math.sin(x * 0.013)) * 22, "#4a1218", "rgba(255,120,60,.35)");
    // Vulkan: steile Spitze, breiter Fuß
    b.beginPath(); b.moveTo(cx - 760, FT); b.bezierCurveTo(cx - 420, FT - 30, cx - 210, rim + 60, cx - 118, rim);
    b.lineTo(cx + 118, rim); b.bezierCurveTo(cx + 210, rim + 60, cx + 420, FT - 30, cx + 760, FT); b.closePath();
    const vg = b.createLinearGradient(cx - 500, 0, cx + 500, 0); vg.addColorStop(0, "#1a080a"); vg.addColorStop(0.5, "#33100f"); vg.addColorStop(1, "#1a080a");
    b.fillStyle = vg; b.fill();
    // Glanz vom Krater auf den Flanken
    b.save(); b.clip(); lichtfleck(b, cx, rim + 40, 300, "rgba(255,90,30,.35)"); b.restore();
    // Krater
    b.fillStyle = "#ff8a2a"; b.beginPath(); b.ellipse(cx, rim + 1, 120, 13, 0, 0, TAU); b.fill();
    b.fillStyle = "#ffe07a"; b.beginPath(); b.ellipse(cx, rim + 2, 80, 7, 0, 0, TAU); b.fill();
    // Lavaströme: glatte, leuchtende Bänder, zur Mitte gespiegelt
    b.lineCap = "round"; b.lineJoin = "round";
    for (const [s, x0, x1, y1, w] of [[-1, 70, 330, FT - 6, 11], [-1, 20, 120, FT - 22, 7], [1, 60, 300, FT - 8, 10], [1, 100, 470, FT - 4, 8]]) {
      const path = () => { b.beginPath(); b.moveTo(cx + s * x0, rim + 4); b.bezierCurveTo(cx + s * (x0 + 30), rim + 70, cx + s * (x1 - 60), y1 - 70, cx + s * x1, y1); };
      b.shadowColor = "#ff5a14"; b.shadowBlur = 20; path(); b.strokeStyle = "#d8380e"; b.lineWidth = w + 4; b.stroke();
      b.shadowBlur = 0; path(); b.strokeStyle = "#ff7a1e"; b.lineWidth = w; b.stroke();
      path(); b.strokeStyle = "#ffd65a"; b.lineWidth = w * 0.3; b.stroke();
    }
    // Feuerschalen auf Steinsäulen links und rechts (symmetrisch)
    for (const x of [W * 0.18, W * 0.82]) {
      b.fillStyle = lin(b, FT - 150, FT, [[0, "#3a1a16"], [1, "#1c0b0a"]]); b.beginPath(); box(x - 18, FT - 150, 36, 150, 4)(b); b.fill();
      b.fillStyle = "#4a2420"; b.fillRect(x - 26, FT - 156, 52, 10); b.fillRect(x - 24, FT - 14, 48, 14);
      lichtfleck(b, x, FT - 175, 90, "rgba(255,140,50,.6)");
      b.fillStyle = "#ff7a1e"; b.beginPath(); b.moveTo(x - 20, FT - 158); b.quadraticCurveTo(x - 16, FT - 190, x - 4, FT - 200); b.quadraticCurveTo(x - 2, FT - 182, x + 6, FT - 206); b.quadraticCurveTo(x + 18, FT - 186, x + 20, FT - 158); b.closePath(); b.fill();
      b.fillStyle = "#ffe07a"; b.beginPath(); b.moveTo(x - 9, FT - 158); b.quadraticCurveTo(x - 6, FT - 180, x + 2, FT - 186); b.quadraticCurveTo(x + 10, FT - 172, x + 9, FT - 158); b.closePath(); b.fill();
    }
    // Boden: Obsidian-Platten in Perspektive, Fugen glühen schwach
    pitch(b, R, "#2c1813", "#25130f", "rgba(255,160,80,.55)");
    b.strokeStyle = "rgba(255,110,40,.22)"; b.lineWidth = 2;
    for (let i = -6; i <= 22; i += 2) { const xa = i * W / 16; b.beginPath(); b.moveTo(hintenX(xa), FT); b.lineTo(xa, G); b.stroke(); }
    b.save(); b.globalCompositeOperation = "lighter"; lichtfleck(b, W / 2, G + 10, 700, "rgba(255,80,20,.12)"); b.restore();
    front(b, R, "#2b1410", "#160709", "rgba(255,106,26,.6)", true);
  },
  obs(c, o, q, t) {
    const x = q.x, y = q.y;
    if (o.t === "plat" && o.block) { // Lavafels: kantig, mit glühenden Adern
      const x0 = x - o.w / 2, w = o.w, h = G - y;
      const rock = () => { c.beginPath(); c.moveTo(x0 - 6, G + 2); c.lineTo(x0 + 2, y + 10); c.lineTo(x0 + w * 0.28, y - 2); c.lineTo(x0 + w * 0.62, y + 3); c.lineTo(x0 + w - 2, y + 8); c.lineTo(x0 + w + 6, G + 2); c.closePath(); };
      rock(); c.fillStyle = lin(c, y, G, [[0, "#5a3a32"], [1, "#2a1612"]]); c.fill();
      c.save(); rock(); c.clip();
      c.fillStyle = "rgba(255,255,255,.08)"; c.beginPath(); c.moveTo(x0 + 2, y + 10); c.lineTo(x0 + w * 0.28, y - 2); c.lineTo(x0 + w * 0.36, y + h * 0.5); c.lineTo(x0 + 4, y + h * 0.6); c.fill();
      c.shadowColor = "#ff5a14"; c.shadowBlur = 8; c.strokeStyle = "#ff8a2a"; c.lineWidth = 3; c.lineJoin = "round";
      c.beginPath(); c.moveTo(x0 + w * 0.3, y + 2); c.lineTo(x0 + w * 0.42, y + h * 0.35); c.lineTo(x0 + w * 0.34, y + h * 0.7); c.lineTo(x0 + w * 0.46, G + 2); c.moveTo(x0 + w * 0.42, y + h * 0.35); c.lineTo(x0 + w * 0.7, y + h * 0.5); c.stroke();
      c.shadowBlur = 0; c.restore();
      rock(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      return true;
    }
    if (o.t !== "bump") return false;
    // Magmakugel
    const flash = treffer(o, t), R2 = o.r * (1 + 0.12 * flash);
    const g = c.createRadialGradient(x - R2 * 0.3, y - R2 * 0.3, 2, x, y, R2); g.addColorStop(0, "#fff0a0"); g.addColorStop(0.45, "#ff9a2a"); g.addColorStop(1, "#c2340f");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, R2, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = "rgba(40,10,5,.55)"; [[-0.3, 0.3, 0.22], [0.35, -0.1, 0.18], [0.1, 0.45, 0.14]].forEach(([dx, dy, s]) => { c.beginPath(); c.arc(x + dx * R2, y + dy * R2, s * R2, 0, TAU); c.fill(); });
    trefferRing(c, o, q, flash); return true;
  },
  air(c, { t }) {
    for (let i = 0; i < 46; i++) {
      const [sx, ph] = streu(i + 1), sp = 40 + (i % 7) * 14;
      const x = -200 + sx * (W + 400) + Math.sin(t * 1.3 + i) * 20, y = 700 - ((ph * 760 + t * sp) % 760);
      c.fillStyle = `rgba(255,${140 + (i % 5) * 20},60,${0.35 + 0.4 * Math.abs(Math.sin(t * 3 + i))})`; c.fillRect(x, y, 3, 3);
    }
  },
});
