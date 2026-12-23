// Muster: Kürbis. Zeigt den Aufbau, nicht das Niveau.
import * as K from "../kit.js";
const { INK, G, M, ell, shape } = K;
export default {
  name: "Kürbis Kuno", satz: "Leuchtet von innen, wenn er sich freut.",
  char: { skin: "#ff8a1c", hair: "#3d7a2a", acc: "#ffd23f" },                       // Haut, Haar (Brauen), Leitfarbe
  stil: {                                                                          // x,y Mitte, r Radius, dir Blickrichtung (1/-1), lw Strichstärke, o.mood "", happy, sad, angry; o.t Zeit
    back(c, ch, x, y, r, dir, lw, o) { K.blob(c, () => { c.beginPath(); c.roundRect(x - r * 0.16, y - r * 1.45, r * 0.32, r * 0.6, r * 0.1); }, ch.hair, lw, true); },
    face: { eye: "std", brow: "heavy" },                                           // Gesicht über Schalter, eigener Mund mit mouth(c, ch, x, y, r, dir, lw, o, P)
    front(c, ch, x, y, r, dir, lw, o) { K.headClip(c, x, y, r, lw); c.strokeStyle = "rgba(160,60,0,.5)"; c.lineWidth = lw; for (const k of [0.35, 0.75]) { c.beginPath(); c.ellipse(x, y, r * k, r, 0, 0, K.TAU); c.stroke(); } c.restore(); },
  },
  superName: "Kürbiskern-Salve", superSatz: "Der Ball spuckt Kerne, auf denen der Gegner ausrutscht.", superFarbe: "#ffb01f",
  superbild: {
    zeit: 1, arena: "stadion", chars: ["idee", "nala"],                             // "idee" ist dieser Kopf
    lage: t => ({ p: [{ x: M - 380, dir: 1, mood: "angry", kick: 1 }, { x: M + 330, dir: -1, mood: "sad", schwindlig: true }], b: { x: M - 300 + t * 380, y: 420 - Math.sin(t * 2) * 60 } }),
    hinten(c, s) { for (let i = 0; i < 9; i++) shape(c, ell(s.b.x - 40 - i * 46, s.b.y + i * i * 2, 12, 7, i), "#ffe9b0", INK, 4); }, vorn(c, s) {},
  },
};
