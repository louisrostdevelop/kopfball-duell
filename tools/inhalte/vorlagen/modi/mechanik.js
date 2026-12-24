// Vorlage: jede dritte Ballberührung ist ein Hüpfer, der Ball springt extra hoch
import { ballG, ev } from "../../werkzeug.js";

const HOCH = 260;   // Höhe des Hüpfers in Pixeln

export default {
  // z reist im Spielstand mit (auch beim Zurückspulen); grenzen sagt, was darin stehen darf
  zustand: () => ({ n: 0 }),
  grenzen: { n: [0, 2] },
  beruehrt(st, z, p, b, neu) {
    if (!neu || b.fx) return;
    z.n = (z.n + 1) % 3; if (z.n) return;
    b.vy = -Math.sqrt(2 * ballG(st) * HOCH);
    ev(st, { t: "modus", x: b.x, y: b.y, v: 1, k: "ID-hopp" });
  },
};
