// Spuren der Supers: jede mit eigener Form, passend zur Wirkung, gezeichnet in bild.js des Kopfs (js/inhalte/koepfe,
// Helfer in spur-werkzeug.js). Reine Zeichnung aus der Bahn des Balls, ohne eigenen Zufall und ohne Teilchen:
// Wiederholung, 60 und 144 Hz und Korrekturen online zeigen dasselbe.
// Die Teile bleiben an ihrem Ort in der Welt liegen (Punkt-Nummer id) und vergehen mit ihrem Alter.
import { KOEPFE } from "../../content/config.js";
import { bild } from "./inhalt-bilder.js";
import { bahn } from "./spur-werkzeug.js";

const LEBEN = 0.5;   // so lange bleibt ein Stück der Spur
const KOPF_ZU = new Map(KOEPFE.map(c => [c.super, c.id]));
/** Zeichnung zum Super aus bild.js seines Kopfs: { spur, dazu, kleid, wirkung } oder undefined */
export const superBild = kind => bild("koepfe", KOPF_ZU.get(kind));
/** Für die Prüfung: jeder Super hat seine eigene Spur */
export const TRAIL_KINDS = [...KOPF_ZU.keys()].filter(k => superBild(k)?.spur);

/** Spur hinter Spielern und Ball. pts: Bahn (neuester Punkt zuerst: x, y, r, fx, id, age, a), b: Ball, t: Zeit, hi: Grafik hoch, calm: weniger Bewegung */
export function drawSuperTrail(c, b, pts, t, hi, calm = false) {
  if (calm) t *= 0.15;   // Flattern und Funken (bis 14 je Sekunde) bleiben so unter 3 Hz
  const kind = b.fx || (pts.find(p => p.fx) || {}).fx, f = superBild(kind)?.spur; if (!f) return;
  // Nur das Stück mit diesem Super; nach dem Ende (Tor, Parade) läuft der Rest aus
  const own = pts.filter(p => p.fx === kind); if (!own.length) return;
  const alt = own[0].age; if (!b.fx && alt > 0.3) return;
  const B = bahn(own, LEBEN, b.vx || 0, b.vy || 0); if (B.length < 2) return;
  const h = own[0], an = !!b.fx, dir = an ? (b.fxO ? -1 : 1) : Math.sign(B[0].x - B[B.length - 1].x) || 1;
  c.save(); c.lineJoin = "round";
  if (!hi && B.length > 16) B.length = 16;
  // o: { b, t, x, y, r, a (Deckkraft), B (Bahn), hi (Grafik hoch), an (Super läuft noch), dir }
  f(c, { b, t, x: h.x, y: h.y, r: b.r, a: an ? b.alpha ?? 1 : 0, B, hi, an, dir });
  c.restore();
}
