// Gemeinsam für alle Kulissen: Lage zum Feld, Teamfarben, Dauer des Jubels.
// W ist eine Live-Bindung: alles folgt der Feldgröße.
import { COL, W, W0, G } from "../../content/config.js";

export const FT = 330, VY = G - (G - FT) / 0.18;    // hintere Feldkante, Fluchtpunkt
export const JUBEL = 3.4;                           // so lange feiert die Kulisse
export const TEAM = [COL.p1, COL.p2], RGB = ["255,107,26", "34,211,238"];
export const mitte = () => W / 2;
/** Ort bei normaler Feldbreite → Ort jetzt */
export const wx = x => x * W / W0;
/** x an der hinteren Feldkante */
export const px = x => mitte() + (x - mitte()) * 0.82;
export const kAt = y => 1 - 0.18 * (G - y) / (G - FT);
/** x in der Bodenebene auf Bildhöhe y */
export const at = (x, y) => mitte() + (x - mitte()) * kAt(y);
