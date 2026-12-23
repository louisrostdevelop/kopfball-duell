// Unbothered: dreht sich weg und trägt Sonnenbrille
import { sonnenbrille } from "../../zeichnen.js";

export default (_c, p, r, k, e) => ({ dir: -p.dir, rot: -p.dir * 0.1 * e, face: c => sonnenbrille(c, p.x, p.y, r, -p.dir) });
