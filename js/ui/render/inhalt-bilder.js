// Zeichnungen der Inhalte (js/inhalte/<art>/<id>/bild.js) nach Art und id. Vertrag je Art: docs/inhalte.md
import { BILDER } from "../../inhalte/_erzeugt/bilder.js";

/** Zeichnung eines Inhalts oder undefined (unbekannt: der Aufrufer nimmt seinen Ersatz) */
export const bild = (art, id) => (Object.hasOwn(BILDER[art], id) ? BILDER[art][id] : undefined);
/** Alle Zeichnungen einer Art: id -> Modul */
export const bilder = art => BILDER[art];
