// Vorlage: blauer Ring mit drei kreisenden Sternen
import { INK, TAU, rahmenMetallring, shape, star } from "../../zeichnen.js";

// f = daten.js, r = Radius des Avatars, t = Zeit (undefined in stehenden Bildern), ebene: "back" vor dem Kopf, "front" danach
export default (c, f, x, y, r, t, lw, ebene) => {
  if (ebene === "back") { rahmenMetallring(c, x, y, r, r * 1.24, ["#d8f4ff", f.col, "#1f5f9a"], lw); return; }
  for (let k = 0; k < 3; k++) { const a = (t || 0) * 0.8 + k * TAU / 3 - Math.PI / 2; shape(c, star(x + Math.cos(a) * r * 1.14, y + Math.sin(a) * r * 1.14, r * 0.09, r * 0.2), "#ffd23f", INK, lw); }
};
