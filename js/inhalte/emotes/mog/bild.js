// Mog: der Kopf wird größer und wirft einen langen Schatten zum Gegner
import { G, TAU } from "../../zeichnen.js";

export default (_c, p, r, k, e) => ({
  sc: 1 + 0.35 * e, dy: -4 * e,
  back: c => { c.fillStyle = "rgba(0,0,0,.28)"; c.beginPath(); c.ellipse(p.x + p.dir * r * 2.2 * e, G - 3, r * 2.2 * e + 1, 9, 0, 0, TAU); c.fill(); },
});
