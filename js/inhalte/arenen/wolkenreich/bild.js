// Wolkenreich, vorläufige Zeichnung aus einfachen Formen: Himmel mit Regenbogen, Schäfchenwolken und Heißluftballon.
// Alles Bewegte kommt aus dem Zustand der Bauteile (o.z, beschrieben in mechanik.js)
import { COL, INK, TAU, W, box, ell, glow, lin, poly, shape } from "../../zeichnen.js";

const BOGEN = ["#ff6b6b", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"];
const HUELLE = ["#ff8fb8", "#ffe066", "#74c0fc"];

// Wolke mit Schäfchengesicht: x, Rücken y, Breite w, tief = eingedrückt (px), wach 0 bis 1
function wolke(c, x, y, w, tief, wach) {
  const h = 74, r = w / 7;
  c.save(); c.translate(x, y + tief * 0.6); c.scale(1 + tief / 400, 1 - tief / 180);
  shape(c, b => { for (let k = 0; k < 6; k++) { const px = -w / 2 + r + (w - 2 * r) * k / 5; b.moveTo(px + r, r); b.arc(px, r + (k % 2 ? 0 : 6), r, 0, TAU); } b.rect(-w / 2 + r, r, w - 2 * r, h - r * 1.2); }, "#ffffff", INK, 5);
  shape(c, box(-w / 2 + r, r * 0.8, w - 2 * r, h - r, 18), "#ffffff", null);
  shape(c, ell(0, h * 0.62, 26, 20), "#5b4a68", INK, 4);
  for (const s of [-1, 1]) { if (wach > 0.3) shape(c, ell(s * 9, h * 0.58, 4, 5 * wach), "#ffffff", null); else { c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.beginPath(); c.arc(s * 9, h * 0.56, 4, 0.2, Math.PI - 0.2); c.stroke(); } }
  c.restore();
}
function ballon(c, x, y, r) {
  shape(c, poly([[x - r * 0.45, y + r * 0.8], [x + r * 0.45, y + r * 0.8], [x + r * 0.2, y + r * 1.4], [x - r * 0.2, y + r * 1.4]]), "#f1dcb8", INK, 3);
  shape(c, ell(x, y, r, r), HUELLE[0], INK, 5); shape(c, ell(x, y, r * 0.62, r), HUELLE[1], null); shape(c, ell(x, y, r * 0.24, r), HUELLE[2], null);
  shape(c, box(x - r * 0.24, y + r * 1.38, r * 0.48, r * 0.36, 5), "#b9793f", INK, 4);
}

export default kit => ({
  bg(b, R) {
    b.fillStyle = lin(b, R.y0, kit.FT, [[0, "#4aa8f0"], [0.6, "#9bdcff"], [1, "#fff0f7"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, kit.FT - R.y0);
    glow(b, W * 0.8, 120, 320, "255,246,200", 0.9);
    b.lineWidth = 20; BOGEN.forEach((col, k) => { b.strokeStyle = col; b.globalAlpha = 0.75; b.beginPath(); b.arc(W / 2, kit.FT + 260, W * 0.46 - k * 19, Math.PI, TAU); b.stroke(); }); b.globalAlpha = 1;
    kit.pitch(b, R, "#a9e4ff", "#93d8fb", null); kit.fieldLines(b, "rgba(255,255,255,.9)", R); kit.front(b, R, "", "#6fb7e6", "", true);
  },
  obs(c, o, q, t) {
    if (o.t === "wolkenreich-wolke") {
      const z = o.z || { auf: 0, tief: 0, nach: 1, kraft: 0 }, nach = z.nach < 0.7 && !z.tief ? -12 * z.kraft * Math.sin(z.nach * 18) * Math.exp(-z.nach * 6) : 0;
      wolke(c, q.x, q.y, o.w, Math.max(0, z.tief) + nach, z.auf); return true;
    }
    if (o.t !== "wolkenreich-ballon") return false;
    const z = o.z; if (!z || !z.ph) return true;
    // kommt klein und blass aus der Ferne, wird fest, verschwindet genauso
    const nah = z.ph === 1 ? z.k : z.ph === 3 ? 1 - z.k : 1, s = 0.4 + 0.6 * nah;
    c.save(); c.globalAlpha = z.ph === 2 ? 1 : 0.15 + 0.5 * nah; c.translate(q.x + z.rx * z.ruck * 8, q.y - (1 - nah) * 70 + z.ry * z.ruck * 8); c.scale(s, s); c.rotate(z.rx * z.ruck * 0.12 + Math.sin(t) * 0.02); ballon(c, 0, 0, o.r); c.restore();
    return true;
  },
  // Torjubel: Konfetti-Wölkchen in der Farbe des Schützen
  mid(c, s) {
    if (!(s.goalT < 2) || s.calm) return;
    c.globalAlpha = Math.max(0, 1 - s.goalT / 2);
    for (let k = 0; k < 10; k++) shape(c, ell(W * (k + 0.5) / 10, 330 - s.goalT * 90 - (k % 3) * 30, 16, 11), k % 2 ? "#ffffff" : [COL.p1, COL.p2][s.goalI], null);
    c.globalAlpha = 1;
  },
});
