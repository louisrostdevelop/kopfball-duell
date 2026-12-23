// Lage der Kulisse zum Feld, gemeinsam für alle Arenen mit eigener Kulisse (arena-welten.js, arena-dach.js, arena-jahrmarkt.js).
// W ist eine Live-Bindung: alles folgt der Feldgröße.
import { W, W0, G } from "../../content/config.js";

export const FT = 330, VY = G - (G - FT) / 0.18;    // hintere Feldkante, Fluchtpunkt (wie render.js)
export const mitte = () => W / 2;
/** Ort bei normaler Feldbreite → Ort jetzt */
export const wx = x => x * W / W0;
/** x an der hinteren Feldkante */
export const px = x => mitte() + (x - mitte()) * 0.82;
export const kAt = y => 1 - 0.18 * (G - y) / (G - FT);
/** x in der Bodenebene auf Bildhöhe y */
export const at = (x, y) => mitte() + (x - mitte()) * kAt(y);
