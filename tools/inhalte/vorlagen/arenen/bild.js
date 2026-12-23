// Vorlage: Abendwiese mit Hügeln und Heißluftballon. Beim Tor steigt der Ballon und färbt sich in der Farbe des Schützen
import { COL, G, INK, TAU, W, blit, ell, glow, layer, lin, poly, shape } from "../../zeichnen.js";

const huegel = (c, x0, x1, y, h, col, n) => shape(c, q => { q.moveTo(x0, y + 60); for (let x = x0; x <= x1; x += 24) q.lineTo(x, y - h * (0.5 + 0.5 * Math.sin(x * 0.004 * n + n))); q.lineTo(x1, y + 60); q.closePath(); }, col, INK, 4);

function ballon(c, x, y, col) {
  shape(c, ell(x, y, 46, 54), col, INK, 5); shape(c, ell(x, y, 18, 54), "rgba(255,255,255,.35)", null);
  shape(c, poly([[x - 12, y + 66], [x + 12, y + 66], [x + 9, y + 84], [x - 9, y + 84]]), "#b9793f", INK, 4);
}

export default kit => ({
  // Hintergrund: einmal gezeichnet und dann aufkopiert. R = sichtbarer Bereich { x0, x1, y0, y1 }, kit.FT = hintere Feldkante
  bg(b, R) {
    b.fillStyle = lin(b, R.y0, kit.FT, [[0, "#3b2f7a"], [0.6, "#e2668a"], [1, "#ffc56e"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, kit.FT - R.y0);
    glow(b, W * 0.7, 210, 340, "255,226,150", 0.8);
    huegel(b, R.x0, R.x1, 280, 90, "#7a4f8f", 1); huegel(b, R.x0, R.x1, 320, 70, "#4c7a5a", 2);
    kit.pitch(b, R, "#4fa35c", "#479653", null); kit.fieldLines(b, "rgba(255,255,255,.75)", R); kit.front(b, R, "", "#1d3a2a", "", true);
  },
  // Leben hinter dem Feld, jedes Bild (Grafik „Hoch“). s: { t, el, x0, x1, y0, goalT, goalI, calm, st }
  mid(c, s) {
    const boe = Math.max(0, (s.z?.uhr ?? 0) - 7);   // s.z = Zustand aus mechanik.js, fehlt in Vorschaubildern
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 4; c.lineCap = "round";
    if (boe > 0) for (let k = 0; k < 9; k++) { const x = W * (k + 0.5) / 9, y = 300 - boe * 160 - (k % 3) * 30; c.globalAlpha = 1 - boe; c.beginPath(); c.moveTo(x, y + 60); c.quadraticCurveTo(x + 12, y + 30, x, y); c.stroke(); }
    c.globalAlpha = 1;
    const jubel = s.goalT < 3, hoch = jubel && !s.calm ? Math.sin(Math.min(1, s.goalT / 3) * Math.PI) * 70 : 0, col = jubel ? [COL.p1, COL.p2][s.goalI] : "#ffd23f";
    blit(c, layer("ID-ballon" + col, -60, -70, 60, 100, b => ballon(b, 0, 0, col)), W * 0.32, 130 - hoch + (s.calm ? 0 : Math.sin(s.t * 0.7) * 8));
  },
  // Eigene Bauteile zeichnen; true = erledigt, sonst zeichnet das Spiel sie in den Farben aus daten.js
  obs(c, o, q, t) {
    if (o.t !== "ID-kissen") return false;
    const h = 12 + (o.z.leer > 0 ? -6 : Math.sin(t * 3) * 2);
    shape(c, b => b.ellipse(q.x, G, o.w / 2, h, 0, Math.PI, TAU), "#ff7a4a", INK, 4); shape(c, ell(q.x, G - h * 0.55, o.w * 0.3, h * 0.2), "rgba(255,255,255,.5)", null);
    return true;
  },
});
