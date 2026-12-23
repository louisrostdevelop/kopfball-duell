// Muster einer Themenwelt: alles aus einem Guss. Zeigt den Aufbau, nicht das Niveau.
import * as K from "../kit.js";
import arena from "../arenen/00-muster.js";
import kopf from "../koepfe/00-muster.js";
import tor from "../tore/00-muster.js";
const { INK, TAU, ell, shape, box, lin } = K;
export default {
  name: "Musterwelt", satz: "Ein Satz, der die Saison erzählt.", zeit: 2,
  arena: arena.arena, lage: arena.lage, hinten() {}, vorn() {},
  kopf: { name: kopf.name, char: kopf.char, stil: kopf.stil },
  schuh: {                                       // Einheiten von 1 (Spitze nach +x, Boden bei +0.85, etwa -1.1 bis 1.9 breit); s.c ist der Canvas
    outline: s => [() => { const c = s.c; c.beginPath(); c.roundRect(-1, -0.7, 2.8, 1.5, 0.5); }],
    draw(s, t, lw) { const c = s.c; c.beginPath(); c.roundRect(-1, -0.7, 2.8, 1.5, 0.5); c.fillStyle = "#ff8a1c"; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); },
  },
  ball: { draw(c, r, s) { c.fillStyle = "#ffb01f"; c.fillRect(-r, -r, 2 * r, 2 * r); c.save(); c.rotate(s.a); c.fillStyle = "#c85a10"; c.fillRect(-r * 0.15, -r, r * 0.3, 2 * r); c.restore(); } },   // auf den Kreis beschnitten, Licht kommt dazu
  rahmen(c, f, x, y, r, t, lw, layer) { if (layer === "back") { c.beginPath(); c.arc(x, y, r * 1.18, 0, TAU); c.fillStyle = "#ff8a1c"; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } },
  tor: { name: tor.name, satz: tor.satz, momente: tor.momente, szene: tor.szene },
  knopf: "#ffe14d",
  start(c, t, h) { c.fillStyle = lin(c, 0, 720, [[0, "#1d5c78"], [1, "#9be0dd"]]); c.fillRect(0, 0, 1280, 720); shape(c, ell(640, 600, 420, 60), "#cfe4e2", INK, 6); h.kopf(640, 400, 130); h.ball(860, 540, 40); },   // 1280x720; Logo oben Mitte (y 20-110) und Knopf (500-780, 618-700) kommen dazu
};
