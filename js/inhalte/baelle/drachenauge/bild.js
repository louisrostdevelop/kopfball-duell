// Drachenauge: Kugel aus Drachenhaut, darin ein lauerndes Reptilienauge; Treffer: es blinzelt und Schuppen fliegen, Spur aus violettem Drachenfeuer
import { INK, ballBand, ballBlick, ballDeckkraft, ballPunkte, ballTextur, bei, circ, clamp, ell, form, hash, inside, lin, shape, strich, trefferKranz } from "../../zeichnen.js";

const SCHUPPE = form([-1, -0.6], [-1, 0.4, 0, 1.1], [1, 0.4, 1, -0.6], [0, -1, -1, -0.6]);
const haut = () => ballTextur("drachenauge", 256, (x, n) => {
  x.translate(n / 2, n / 2); x.scale(n / 2, n / 2); x.fillStyle = "#1e0d4a"; x.fillRect(-1, -1, 2, 2);
  for (let j = 7; j >= -7; j--) for (let i = -5; i <= 5; i++) {   // von unten nach oben: jede Reihe überdeckt die Spitze der nächsten
    const px = (i + (j & 1 ? 0.5 : 0)) * 0.27, py = j * 0.17, h = hash(i * 3.7 + j * 11.3);
    bei(x, px, py, 0, 0.15, () => { shape(x, SCHUPPE, lin(x, -1, 1.1, [[0, h > 0.7 ? "#a45cff" : "#7a3ae6"], [1, "#3a1690"]]), "#150838", 0.2); });
  }
});
const lid = o => c => { c.moveTo(-0.86, 0.06); c.bezierCurveTo(-0.45, 0.06 - 0.8 * o, 0.4, 0.06 - 0.86 * o, 0.86, -0.12); c.bezierCurveTo(0.5, -0.12 + 0.86 * o, -0.4, 0.06 + 0.74 * o, -0.86, 0.06); c.closePath(); };
/** Lidöffnung 0 bis 1: beim Treffer kurz zu, sonst selten */
const offen = s => clamp(s.hit < 0.3 ? Math.abs(s.hit - 0.12) / 0.12 : Math.abs(s.t % 4.2 - 4.05) / 0.12, 0.06, 1);

export default {
  shade: 0.45,
  draw(c, r, s) {
    const o = offen(s), [lx, ly] = ballBlick(s), weit = s.hit >= 0.24 && s.hit < 0.7 ? 1.8 : 1 + 0.15 * Math.sin(s.t * 2);
    c.save(); c.rotate(s.a); c.drawImage(haut(), -r, -r, 2 * r, 2 * r); c.restore();
    bei(c, 0, 0, 0, r, () => {
      c.lineJoin = c.lineCap = "round";
      shape(c, lid(o), "#150838", "#150838", 0.3); shape(c, lid(o), "#ffb31a", "#c79bff", 0.12);
      inside(c, lid(o), () => {
        const x = lx * 0.14, y = -0.03 + ly * 0.08, g = c.createRadialGradient(x, y, 0.05, x, y, 0.72); g.addColorStop(0, "#fff36b"); g.addColorStop(0.45, "#ffb31a"); g.addColorStop(1, "#d8330c"); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
        c.beginPath(); for (let i = 0; i < 18; i++) { const w = i / 18 * Math.PI * 2 + 0.1; c.moveTo(x + Math.cos(w) * 0.24, y + Math.sin(w) * 0.24); c.lineTo(x + Math.cos(w) * (0.4 + 0.12 * hash(i)), y + Math.sin(w) * (0.4 + 0.12 * hash(i))); } strich(c, 0.035, "rgba(190,50,0,.6)");
        shape(c, ell(x, y, 0.1 * weit, 0.52), INK, null); shape(c, ell(x - 0.2, y - 0.2, 0.09, 0.12, 0.4), "#fff", null);
      });
      shape(c, lid(o), null, INK, 0.06);
    });
  },
  over(c, r, s) { trefferKranz(c, r, s, 6, i => { shape(c, SCHUPPE, "#fff", "#fff", 0.6); shape(c, SCHUPPE, i % 2 ? "#a45cff" : "#ffb31a", INK, 0.24); }, { weit: 0.65, gross: 0.2 }); },
  trail(c, pts, r, t) {
    for (const [farbe, dick, lang] of [["#4a16b8", 1.5, 1], ["#a03cff", 1, 0.8], ["#ffd25a", 0.5, 0.5]]) {
      ballBand(c, pts, (u, p) => r * dick * p.k * Math.max(0, 1 - u / lang), () => farbe); c.fillStyle = farbe;
      ballPunkte(pts, 2, (p, u) => { const v = u / lang; if (v >= 1) return; circ(c, p.x, p.y + Math.sin(p.id * 1.9 + t * 9) * r * 0.3 * dick * (0.3 + v), r * 0.5 * dick * p.k * (1 - v)); c.fill(); });
    }
    c.globalAlpha = ballDeckkraft;
  },
};
