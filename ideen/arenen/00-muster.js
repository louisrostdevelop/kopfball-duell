// Muster: Waschsalon. Zeigt den Aufbau, nicht das Niveau.
import * as K from "../kit.js";
const { FT, G, INK, M, W, box, ell, shape, lin, layer, blit } = K;
export default {
  name: "Waschsalon", satz: "Zwei Trommeln schleudern den Ball im Kreis und spucken ihn nach drei Runden wieder aus.",
  zeit: 2,
  arena: {
    bg(b, R) {                                   // steht still, einmal gemalt: Himmel, Wände, Boden
      b.fillStyle = lin(b, R.y0, FT, [[0, "#1d5c78"], [1, "#9be0dd"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
      K.boden(b, R, "#e9f3ee", "#cfe4e2", "rgba(20,80,110,.5)", "#0c2f3a");
    },
    mid(c, s) {                                  // je Bild, hinter Toren und Spielern; s.t Zeit, s.x0/s.x1 Bildrand, s.st Spielstand
      for (const x of [M - 460, M, M + 460]) { shape(c, box(x - 110, 60, 220, 268, 14), "#f5f8ff", INK, 6); shape(c, ell(x, 200, 74), "#5aa7d8", INK, 8); K.at(c, x, 200, s.t * 2, 1, () => shape(c, ell(24, 10, 34, 20), "#ff6b8a", INK, 4)); }
    },
  },
  lage: t => ({ p: [{ x: M - 330, h: 60, dir: 1, kick: 0.7 }, { x: M + 250, dir: -1, mood: "angry" }], b: { x: M - 60 + t * 40, y: 330 } }),
  hinten(c, s) {},                               // Mechanik hinter Spielern und Ball (s.t, s.p, s.b)
  vorn(c, s) {},                                 // Mechanik vor Spielern, aber hinter dem vorderen Tornetz
};
