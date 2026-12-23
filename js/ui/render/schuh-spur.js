// Laufspur der Schuhe: merkt sich je Spieler die letzten Fußpunkte am Boden, gezeichnet von spur() des Schuhs
// (js/inhalte/schuhe/<id>/bild.js). Nur Aussehen, nicht Teil des Spielstands.
import { SR } from "../../content/config.js";
import { cosById } from "../../content/cosmetics.js";
import { pr } from "../../core/physics.js";
import { bild } from "./inhalt-bilder.js";
import { clamp } from "./layers.js";

/** Länge der Spur in Sekunden; Tempo, ab dem sie erscheint, und wie weit bis zur vollen Stärke */
export const SPUR = 0.55;
const AB = 110, VOLL = 190, SPRUNG = 160;
// Nummern je Spieler: gemeinsam gezählt bekäme zu zweit einer nur die geraden, und Muster mit id % 4 fehlten beim anderen
let punkte = [[], []];
const nummer = [0, 0];
export const schuhSpurLeer = () => { punkte = [[], []]; };

/** Fußpunkt fortschreiben (feste Rate 60/s wie die Ballspur) und die Spur zurückgeben: neueste zuerst, { id, x, y, age, k, dir }.
 *  Bewegt er sich nicht (Pause, warten auf die Verbindung), kommt kein Punkt dazu und die Spur klingt aus */
export function schuhSpur(p, t) {
  const l = punkte[p.i], y = p.y + pr(p); let vorn = l.at(-1);
  if (vorn && (t < vorn.t0 || Math.hypot(p.x - vorn.x, y - vorn.y) > SPRUNG)) { l.length = 0; vorn = null; }
  if (!vorn || (t - vorn.t0 >= 1 / 61 && (p.x !== vorn.x || y !== vorn.y))) l.push({ id: nummer[p.i]++, x: p.x, y, t0: t, dir: Math.sign(p.vx) || p.dir, k: p.onG && !(p.slide > 0) ? clamp((Math.abs(p.vx) - AB) / VOLL, 0, 1) : 0 });
  while (l.length > 1 && t - l[0].t0 > SPUR) l.shift();   // der letzte bleibt als Vergleich für die nächste Bewegung
  return l.filter(q => q.k > 0 && t - q.t0 <= SPUR).map(({ t0, ...q }) => ({ ...q, age: t - t0 })).reverse();
}

/** Spur des getragenen Schuhs hinter Spieler p; Schuhe ohne spur() lassen keine */
export function drawSchuhSpur(ctx, id, p, t) {
  const skin = cosById(id)?.skin, spur = skin && bild("schuhe", skin)?.spur; if (!spur) return;
  const pts = schuhSpur(p, t); if (!pts.length) return;
  ctx.save(); ctx.lineJoin = ctx.lineCap = "round"; spur(ctx, pts, SR * p.sc, t); ctx.restore();
}
