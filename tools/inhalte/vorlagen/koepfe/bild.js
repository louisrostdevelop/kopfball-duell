// Vorlage: Kopf mit Fliegermütze, Super als Papierdrachen mit Schleifenschwanz
import { INK, TAU, blobOut, circ, ell, headClip, poly, shape, stroke, stuecke } from "../../zeichnen.js";

export default {
  // Kopf mit Mitte (x, y) und Radius r; d = daten.js, dir = Blickrichtung, lw = Kontur, o = { t, mood, look, blink, effort }
  kopf: {
    face: { brow: "std" },
    front(c, d, x, y, r, dir, lw, o) {
      const muetze = () => { c.beginPath(); c.arc(x, y, r * 1.02, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(x, y - r * 0.55, x - r * 1.0, y - r * 0.06); c.closePath(); };
      blobOut(c, x, y, r, muetze, d.hair, lw);
      headClip(c, x, y, r, lw); c.fillStyle = "rgba(255,255,255,.25)"; c.beginPath(); c.ellipse(x - r * 0.4, y - r * 0.75, r * 0.3, r * 0.12, -0.5, 0, TAU); c.fill(); c.restore();
      for (const s of [-1, 1]) { circ(c, x + dir * r * 0.1 + s * r * 0.3, y - r * 0.52, r * 0.2); c.fillStyle = d.acc; c.fill(); stroke(c, lw); }
      void o;
    },
  },
  // Spur des Supers: o = { x, y, r, t, B: Bahn (neuester Punkt zuerst), an: fliegt noch, dir, hi: Grafik hoch, a: Deckkraft }
  spur(c, o) {
    stuecke(c, o.B, 4, (p, k, z) => shape(c, poly([[p.x - 12, p.y - 8], [p.x + 12, p.y + 8], [p.x + 12, p.y - 8], [p.x - 12, p.y + 8]]), z > 0.5 ? "#ffd23f" : "#ff6f91", INK, 3));
    if (o.an) shape(c, ell(o.x, o.y, o.r * 1.5), "rgba(90,209,255,.35)", null);
  },
  // Ball im Kostüm, solange der Super läuft (Mitte 0, 0)
  kleid(c, r) { shape(c, poly([[0, -r * 1.3], [r, 0], [0, r * 1.5], [-r, 0]]), "#5ad1ff", INK, 4.5); shape(c, poly([[0, -r * 1.3], [r, 0], [0, 0]]), "#ffd23f", INK, 3); },
  // am Gegner, solange die wirkung aus mechanik.js auf ihm liegt
  wirkung(c, p, r, t) { for (let k = 0; k < 3; k++) { const a = t * 2 + k * TAU / 3; shape(c, poly([[-7, -5], [7, 5], [7, -5], [-7, 5]].map(([x, y]) => [p.x + Math.cos(a) * r * 1.2 + x, p.y - r * 0.9 + Math.sin(a) * 10 + y])), "#ff6f91", INK, 2.5); } },
};
