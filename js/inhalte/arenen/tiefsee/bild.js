// Tiefsee: Lichtstrahlen von oben, Riff mit Wrack und Korallen, Sandboden mit Lichtnetz, aufsteigende Blasen. Hindernisse:
// Korallen-Sims, Fels mit Seetang, Quallen. Blasensäulen zeichnet das Bauteil „bubbles“.
import { bergkette, box, FT, G, hintenX, INK, lin, streu, TAU, treffer, trefferRing, W } from "../../zeichnen.js";

function coral(b, x, y, kind, col, s) {
  b.lineJoin = "round"; b.lineCap = "round";
  if (kind === 0) { // Röhrenkoralle
    [[-14, 40], [0, 58], [14, 46], [-26, 26], [26, 30]].forEach(([dx, h]) => {
      b.fillStyle = col; b.beginPath(); box(x + dx * s - 6 * s, y - h * s, 12 * s, h * s, 6 * s)(b); b.fill(); b.strokeStyle = INK; b.lineWidth = 2.5; b.stroke();
      b.fillStyle = "rgba(0,0,0,.35)"; b.beginPath(); b.ellipse(x + dx * s, y - h * s + 3 * s, 4 * s, 2 * s, 0, 0, TAU); b.fill();
    });
  } else if (kind === 1) { // Fächerkoralle
    b.fillStyle = col; b.beginPath(); b.moveTo(x, y); b.arc(x, y - 6 * s, 52 * s, Math.PI * 1.08, Math.PI * 1.92); b.closePath(); b.fill(); b.strokeStyle = INK; b.lineWidth = 2.5; b.stroke();
    b.strokeStyle = "rgba(0,0,0,.25)"; b.lineWidth = 2; for (let k = -3; k <= 3; k++) { const a = -Math.PI / 2 + k * 0.17; b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a) * 50 * s, y - 6 * s + Math.sin(a) * 50 * s); b.stroke(); }
  } else { // Hirnkoralle
    b.fillStyle = col; b.beginPath(); b.ellipse(x, y, 34 * s, 24 * s, 0, Math.PI, TAU); b.closePath(); b.fill(); b.strokeStyle = INK; b.lineWidth = 2.5; b.stroke();
    b.strokeStyle = "rgba(0,0,0,.22)"; b.lineWidth = 2; for (let k = 0; k < 3; k++) { b.beginPath(); b.ellipse(x, y, (26 - k * 8) * s, (17 - k * 5) * s, 0, Math.PI, TAU); b.stroke(); }
  }
}

export default ({ front }) => ({
  bg(b, R) {
    b.fillStyle = lin(b, R.y0, FT, [[0, "#2ab0de"], [0.3, "#0f78b4"], [0.7, "#08508a"], [1, "#063d6e"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 10);
    // Lichtstrahlen: weich, fächerförmig von oben
    for (let i = 0; i < 8; i++) {
      const x = W * (0.05 + i * 0.13), g = b.createLinearGradient(0, R.y0, 0, FT);
      g.addColorStop(0, "rgba(220,250,255,.16)"); g.addColorStop(1, "rgba(220,250,255,0)");
      b.fillStyle = g; b.beginPath(); b.moveTo(x - 24, R.y0); b.lineTo(x + 24, R.y0); b.lineTo(x + 150, FT); b.lineTo(x + 40, FT); b.closePath(); b.fill();
    }
    // Fischschwarm
    for (let i = 0; i < 26; i++) { const a = i * 2.4, x = W * 0.62 + Math.cos(a) * (40 + i * 4), y = 120 + Math.sin(a * 1.3) * 26 + i * 1.5; b.fillStyle = "rgba(170,225,255,.55)"; b.beginPath(); b.ellipse(x, y, 8, 3.5, 0, 0, TAU); b.fill(); b.beginPath(); b.moveTo(x - 7, y); b.lineTo(x - 13, y - 4); b.lineTo(x - 13, y + 4); b.fill(); }
    // Riff: zwei Ebenen, hinten im Dunst
    bergkette(b, R, FT - 30, x => 70 + Math.abs(Math.sin(x * 0.006 + 1)) * 50 + Math.abs(Math.sin(x * 0.021)) * 14, "#0b5590");
    // Wrack in der Ferne
    b.fillStyle = "#0a4b80"; b.beginPath(); b.moveTo(W * 0.24, FT - 92); b.lineTo(W * 0.38, FT - 104); b.lineTo(W * 0.4, FT - 70); b.lineTo(W * 0.26, FT - 62); b.closePath(); b.fill();
    b.fillRect(W * 0.3, FT - 160, 6, 70); b.fillRect(W * 0.34, FT - 140, 5, 44);
    bergkette(b, R, FT - 6, x => 30 + Math.abs(Math.sin(x * 0.009 + 2)) * 34, "#07406f");
    // Korallen links und rechts (gespiegelt), Seetang am Rand
    for (const [dx, kind, col, s] of [[640, 0, "#ff7a9c", 1], [520, 1, "#c77dff", 0.9], [400, 2, "#ffa94d", 0.9], [690, 2, "#ff6f91", 0.7], [330, 0, "#ffd166", 0.75]]) {
      coral(b, W / 2 - dx, FT - 4, kind, col, s); coral(b, W / 2 + dx, FT - 4, kind, col, s);
    }
    b.lineCap = "round";
    for (const x of [W / 2 - 760, W / 2 - 720, W / 2 + 720, W / 2 + 760]) { b.strokeStyle = "#1f9e6a"; b.lineWidth = 9; b.beginPath(); b.moveTo(x, FT); b.bezierCurveTo(x + 30, FT - 120, x - 30, FT - 220, x + 10, FT - 330); b.stroke(); b.strokeStyle = "#2ec27e"; b.lineWidth = 3; b.stroke(); }
    // Sand in Perspektive mit Rippeln und Lichtnetz
    b.fillStyle = lin(b, FT, G, [[0, "#b99f66"], [1, "#e9d6a0"]]); b.fillRect(R.x0, FT - 4, R.x1 - R.x0, G - FT + 4);
    b.strokeStyle = "rgba(130,100,50,.22)"; b.lineWidth = 3;
    for (let i = 1; i < 10; i++) { const tt = i / 10, y = FT + (G - FT) * tt * tt; b.beginPath(); for (let x = R.x0; x <= R.x1; x += 20) b.lineTo(x, y + Math.sin(x * 0.018 + i * 1.7) * (2 + tt * 4)); b.stroke(); }
    b.strokeStyle = "rgba(255,255,240,.18)"; b.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = R.x0 + ((i * 97) % 1) * 0 + (i / 40) * (R.x1 - R.x0), y = FT + 30 + ((i * 53) % 260); b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + 20, y - 10, x + 44, y + 2); b.quadraticCurveTo(x + 60, y + 12, x + 80, y - 4); b.stroke(); }
    b.strokeStyle = "rgba(255,255,255,.55)"; b.lineWidth = 3.5;
    b.beginPath(); b.moveTo(W / 2, FT + 10); b.lineTo(W / 2, G); b.stroke();
    b.beginPath(); b.ellipse(W / 2, (FT + 14 + G) / 2 + 6, 170, 58, 0, 0, TAU); b.stroke();
    b.beginPath(); b.moveTo(hintenX(-20), FT + 14); b.lineTo(hintenX(W + 20), FT + 14); b.stroke();
    front(b, R, "#bea468", "#062a4f", "rgba(120,220,255,.5)");
  },
  obs(c, o, q, t, el, { farben }) {
    const x = q.x, y = q.y;
    if (o.t === "plat") {
      const x0 = x - o.w / 2, w = o.w, h = o.block ? G - y : o.h;
      if (o.block) { // Fels mit Seetang
        c.fillStyle = lin(c, y, G, [[0, "#7d8b8f"], [1, "#4b5a62"]]);
        c.beginPath(); c.moveTo(x0 - 6, G + 2); c.quadraticCurveTo(x0 - 4, y + 6, x0 + w * 0.3, y); c.quadraticCurveTo(x0 + w * 0.6, y - 6, x0 + w * 0.85, y + 4); c.quadraticCurveTo(x0 + w + 6, y + 14, x0 + w + 6, G + 2); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        c.fillStyle = "rgba(255,255,255,.14)"; c.beginPath(); c.ellipse(x0 + w * 0.35, y + 14, w * 0.18, 5, -0.2, 0, TAU); c.fill();
        c.strokeStyle = "#3ddc84"; c.lineWidth = 4; c.lineCap = "round"; for (let k = 0; k < 3; k++) { const bx = x0 + w * (0.2 + k * 0.3); c.beginPath(); c.moveTo(bx, y + 4); c.quadraticCurveTo(bx + Math.sin(t * 1.5 + k) * 10, y - 14, bx + Math.sin(t * 1.5 + k + 1) * 6, y - 30); c.stroke(); }
      } else { // Korallen-Sims
        c.fillStyle = farben.plat; c.beginPath(); box(x0, y, w, h + 2, 9)(c); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        c.fillStyle = "#ffd6e0"; for (let k = 0; k < Math.floor(w / 18); k++) { c.beginPath(); c.arc(x0 + 10 + k * 18, y + 6 + (k % 2) * 4, 3, 0, TAU); c.fill(); }
        c.strokeStyle = "#ff6f91"; c.lineWidth = 5; c.lineCap = "round"; for (let k = 0; k < 3; k++) { const bx = x0 + w * (0.25 + k * 0.25); c.beginPath(); c.moveTo(bx, y); c.lineTo(bx + (k - 1) * 6, y - 12 - k * 3); c.stroke(); }
      }
      return true;
    }
    if (o.t !== "bump") return false;
    // Qualle
    const flash = treffer(o, t), R2 = o.r * (1 + 0.12 * flash);
    c.strokeStyle = "rgba(255,170,230,.8)"; c.lineWidth = 3; c.lineCap = "round";
    for (let k = 0; k < 5; k++) { const bx = x - R2 * 0.6 + k * R2 * 0.3; c.beginPath(); c.moveTo(bx, y + R2 * 0.3); c.quadraticCurveTo(bx + Math.sin(t * 3 + k) * 8, y + R2 * 0.9, bx + Math.sin(t * 3 + k + 1) * 5, y + R2 * 1.5); c.stroke(); }
    c.fillStyle = flash > 0 ? "#ffe3f6" : "rgba(255,122,217,.85)"; c.beginPath(); c.arc(x, y + R2 * 0.3, R2, Math.PI, TAU); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(x - R2 * 0.3, y - R2 * 0.25, R2 * 0.25, R2 * 0.14, -0.4, 0, TAU); c.fill();
    trefferRing(c, o, q, flash); return true;
  },
  air(c, { t, calm }) {
    if (calm) return;
    c.strokeStyle = "rgba(220,250,255,.45)"; c.lineWidth = 1.5;
    for (let i = 0; i < 34; i++) {
      const [sx, ph] = streu(i + 1), sp = 30 + (i % 6) * 12;
      const x = -200 + sx * (W + 400) + Math.sin(t * 1.1 + i) * 14, y = 680 - ((ph * 740 + t * sp) % 740), r = 2 + (i % 4);
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    }
  },
});
