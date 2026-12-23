// Vorlage: Kopf verbeugt sich, der Hut geht hoch
import { INK, box, shape } from "../../zeichnen.js";

// p = Spieler, r = Kopfradius, k = Sekunden seit Beginn (bis 2,2), e = ein- und ausgeblendet 0..1, t = laufende Zeit
export default (c, p, r, k, e) => ({
  rot: p.dir * 0.2 * Math.max(0, Math.sin(k * 4)) * e,
  front(b) {
    const y = p.y - r * (1.05 + 0.35 * Math.max(0, Math.sin(k * 4))) , w = r * 0.62;
    b.globalAlpha = e; shape(b, box(p.x - w, y - r * 0.6, 2 * w, r * 0.6, 5), "#2b2f4a", INK, 4); shape(b, box(p.x - w * 1.5, y - 6, w * 3, 11, 5), "#2b2f4a", INK, 4);
  },
});
