// Latschen: Badelatsche mit weißer Tennissocke
import { schuhLinien, schuhMaske, schuhTeil, schuhVerlauf } from "../../zeichnen.js";

function sockenForm(c) { c.beginPath(); c.moveTo(-0.95, 0.42); c.lineTo(-1.0, -1.0); c.lineTo(-0.32, -1.0); c.lineTo(-0.28, -0.55); c.quadraticCurveTo(0.5, -0.45, 1.4, -0.22); c.quadraticCurveTo(1.86, -0.06, 1.8, 0.42); c.closePath(); }

export default {
  outline: s => [() => { s.c.beginPath(); s.c.roundRect(-1.16, 0.4, 3.08, 0.36, 0.16); }, () => sockenForm(s.c)],
  draw(s, t, lw) {
    const c = s.c, sock = () => sockenForm(c);
    schuhTeil(c, sock, schuhVerlauf(c, -1, 0.4, [[0, "#ffffff"], [1, "#e9edf3"]]), lw);
    schuhMaske(c, sock, () => {
      c.fillStyle = "#e63946"; c.fillRect(-1.1, -0.9, 0.9, 0.08);
      c.fillStyle = "#2f80ed"; c.fillRect(-1.1, -0.76, 0.9, 0.08);
      schuhLinien(c, "rgba(10,18,48,.12)", 0.03, [[-0.98, -0.6, -0.3, -0.6], [-0.98, -0.5, -0.3, -0.5]]);
    });
    schuhTeil(c, () => { c.beginPath(); c.moveTo(-0.02, 0.44); c.lineTo(0.02, -0.5); c.quadraticCurveTo(0.6, -0.5, 1.18, -0.26); c.lineTo(1.24, 0.44); c.closePath(); }, schuhVerlauf(c, -0.5, 0.4, [[0, "#3557c7"], [1, "#22398f"]]), lw);
    schuhLinien(c, "rgba(255,255,255,.35)", 0.05, [[0.1, -0.38, 1.1, -0.15]]);
    schuhTeil(c, () => { c.beginPath(); c.roundRect(-1.16, 0.4, 3.08, 0.36, 0.16); }, "#1d1f2b", lw);
    schuhLinien(c, "#3b3f55", lw * 0.6, [[-1.0, 0.52, 1.78, 0.52]]);
  },
};
