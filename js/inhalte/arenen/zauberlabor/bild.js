// Zauberlabor, vorläufig: einfache Formen, die jeden Zustand der Mechanik zeigen (Trank, Ankündigung, Schlucken, Auswurf)
import { G, INK, TAU, W, box, ell, glow, lin, shape } from "../../zeichnen.js";

const FARBE = { 1: "#7be04b", "-1": "#c77bff" };   // Wachstrank grün, Schrumpftrank lila

function kessel(c, o, x, y, t, calm) {
  const z = o.z || { k: 1, bis: 8, hicks: 0, rein: 0, raus: 0 }, w = o.w, h = o.h, warn = z.hicks > 0;
  const puls = warn && !calm ? Math.abs(Math.sin((2 - z.bis) * Math.PI * 1.5)) : 0, kick = Math.max(z.rein, z.raus) * 16, col = FARBE[z.k];
  if (o.haengt) for (const s of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x + s * w * 0.42, y); c.lineTo(x + s * w * 0.3, -300); c.stroke(); }
  shape(c, box(x - w / 2, y, w, h, [10, 10, Math.min(36, h * 0.5), Math.min(36, h * 0.5)]), "#3d3a55", INK, 5);
  shape(c, ell(x, y, w / 2 - 4, 11 + kick * 0.4), col, INK, 4);
  // Blasen: Farbe des Tranks, bei der Ankündigung die des nächsten
  for (let i = 0; i < 4; i++) { const q = calm ? 0.4 : (t * 0.7 + i * 0.27) % 1; shape(c, ell(x + (i - 1.5) * w * 0.17, y - 6 - q * (22 + kick), 5 + i % 2 * 3, 5 + i % 2 * 3), i < z.hicks ? FARBE[-z.k] : col, INK, 2.5); }
  // Zeichen auf dem Bauch: großer oder kleiner Ball; bei der Ankündigung der nächste
  const k = warn ? -z.k : z.k, r = (k > 0 ? 18 : 8) + puls * 4;
  shape(c, ell(x, y + h * 0.58, r, r), FARBE[k], "#fff", 4);
}

export default kit => ({
  bg(b, R) {
    b.fillStyle = lin(b, R.y0, kit.FT, [[0, "#1c1533"], [0.7, "#3a2a5c"], [1, "#57407a"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, kit.FT - R.y0);
    glow(b, W * 0.5, 260, 420, "150,110,230", 0.5);
    for (let i = 0; i < 3; i++) shape(b, box(W * (0.18 + i * 0.3), 190, W * 0.12, 14, 4), "#7a5a3c", INK, 4);
    kit.pitch(b, R, "#4a4766", "#433f5e", null); kit.fieldLines(b, "rgba(255,255,255,.75)", R); kit.front(b, R, "", "#1a1530", "", true);
  },
  obs(c, o, q, t, el, s) {
    if (o.t === "zauberlabor-kessel") { kessel(c, o, q.x, q.y, t, s.calm); return true; }
    if (o.t !== "plat") return false;
    if (Math.abs(q.x - W / 2) > 1) return true;   // Block unter dem stehenden Kessel: der Kessel zeichnet sich selbst
    ["#b8503f", "#3f7db8", "#d9a13a"].forEach((f, i) => shape(c, box(q.x - o.w / 2 + (i % 2) * 5, q.y + o.h * i / 3, o.w - (i % 2) * 10, o.h / 3, 4), f, INK, 4));
    return true;
  },
  // Trank am Ball läuft bald ab: Ring um den Ball
  air(c, s) {
    const z = s.z, b = s.st?.b; if (!z?.k || !b || z.flug > 0) return;
    c.strokeStyle = FARBE[z.k]; c.lineWidth = 5; c.globalAlpha = 0.9; c.beginPath(); c.arc(b.x, Math.min(b.y, G), b.r + 7, -TAU / 4, -TAU / 4 + TAU * z.rest / 5); c.stroke(); c.globalAlpha = 1;
  },
});
