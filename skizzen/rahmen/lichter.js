// Rahmen "Lichter": Tannenkranz mit Schneehäubchen, bunter Lichterkette, Schleife und Rotkehlchen. Einheit = Avatar-Radius, Mitte 0/0.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, cos = Math.cos, sin = Math.sin;
// Sechs Birnen seitlich und unten, wo keine Frisur sie verdeckt; unten sitzt die Schleife
const BIRNEN = [[2.24, "#ffc400"], [2.79, "#ff3347"], [3.34, "#1f9dff"], [-0.2, "#ffc400"], [0.35, "#1f9dff"], [0.9, "#ff3347"]];
const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };
/** Weißer Rand und Kontur um eine Gruppe von Pfaden */
function sticker(c, lw, ...pfade) { for (const [w, col] of [[3.6, "#fff"], [1.7, INK]]) for (const p of pfade) { p(c); strich(c, lw * w, col); } }
const teil = (c, p, col, lw) => { p(c); fuell(c, col); strich(c, lw, INK); };
const oval = (x, y, a, b, rot = 0) => c => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); };

/** Kranz aus n dicken Zweigbüscheln, im Uhrzeigersinn geneigt: je eine lange und zwei kurze Spitzen */
const zweige = (n, tal, spitze, off = 0) => c => {
  c.beginPath(); const p = TAU / n, h = spitze - tal, P = (a, R) => [cos(a) * R, sin(a) * R];
  for (let k = 0; k < n; k++) for (const [u, v] of [[0, 0], [0.42, 0.75], [0.36, 0.25], [0.86, 1], [0.76, 0.3], [1.14, 0.62]]) c.lineTo(...P((k + off + u) * p, tal + h * v));
  c.closePath();
};
const AUSSEN = zweige(13, 1.3, 1.5), INNEN = zweige(13, 1.13, 1.38, 0.45);
function kranz(c, lw, klein) {
  sticker(c, lw, AUSSEN); fuell(c, "#14894d"); INNEN(c); if (!klein) strich(c, lw * 1.1, "#0b5f3c"); fuell(c, "#3cc463");
  c.beginPath(); for (let k = 0; k < 13; k++) { const a = (k + 0.9) * TAU / 13, b = a + 0.17; c.moveTo(cos(a) * 1.13, sin(a) * 1.13); c.lineTo(cos(b) * 1.24, sin(b) * 1.24); } strich(c, 0.06, "#a0ec7c");
}

/** Eine breite Schneehaube außen auf dem Kranz, von etwa 10 bis 1 Uhr, unten weiche Tropfnasen */
const S0 = -2.72, S1 = -1.08;
const haube = c => {
  c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, a = S0 + (S1 - S0) * u, R = 1.29 + 0.2 * Math.pow(sin(PI * u), 0.35) + 0.018 * cos(u * TAU * 4); c.lineTo(cos(a) * R, sin(a) * R); }
  for (let i = 40; i >= 0; i--) { const u = i / 40, a = S0 + (S1 - S0) * u, R = 1.29 - Math.pow(sin(PI * u), 0.4) * (0.07 + 0.08 * Math.abs(sin(u * PI * 5))); c.lineTo(cos(a) * R, sin(a) * R); }
  c.closePath();
};
function schnee(c, lw) {
  sticker(c, lw, haube); haube(c); fuell(c, "#7dbdf2"); c.save(); c.clip(); c.translate(-0.015, -0.11); haube(c); strich(c, 0.03, "#d3ebff"); fuell(c, "#fff"); c.restore();
}

/** Lichthof in der Farbe der Birne, liegt auf den Nadeln */
function schein(c, a, s, col, an) {
  const x = cos(a) * 1.22, y = sin(a) * 1.22, g = c.createRadialGradient(x, y, s * 0.8, x, y, s * 2); g.addColorStop(0, shade(col, 0.4)); g.addColorStop(1, col + "00");
  c.globalAlpha = an * 0.75; c.globalCompositeOperation = "lighter"; circ(c, x, y, s * 2); fuell(c, g); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
}
/** Glühbirne, Spitze nach außen: an = 0..1. Die Farbe bleibt satt, nur der Kern wird hell */
function birne(c, a, s, col, an, lw) {
  c.save(); c.translate(cos(a) * 1.22, sin(a) * 1.22); c.rotate(a - PI / 2); c.scale(1 + an * 0.08, 1 + an * 0.08);
  const glas = k => { k.beginPath(); k.moveTo(0, s * 1.3); k.bezierCurveTo(-s * 1.5, s * 0.5, -s * 1.1, -s * 0.85, 0, -s * 0.85); k.bezierCurveTo(s * 1.1, -s * 0.85, s * 1.5, s * 0.5, 0, s * 1.3); }, fuss = k => { k.beginPath(); k.roundRect(-s * 0.5, -s * 1.25, s, s * 0.8, s * 0.2); };
  teil(c, fuss, "#26466f", lw * 0.8); teil(c, glas, shade(col, an * 0.1), lw * 0.95);
  c.globalAlpha = an; oval(0, s * 0.1, s * 0.36, s * 0.46)(c); fuell(c, "#fff6b8"); c.globalAlpha = 1; oval(-s * 0.42, -s * 0.22, s * 0.16, s * 0.27, 0.4)(c); fuell(c, "#fff"); c.restore();
}

function schleife(c, s, t, lw) {
  const w = sin(t * 1.6) * 0.06; c.save(); c.translate(0, 1.23); c.rotate(w * 0.5);
  const band = d => k => { const u = d * w; k.beginPath(); k.moveTo(0, -s * 0.1); k.quadraticCurveTo(d * s * 0.45, s * 0.35, d * s * (0.55 + u), s * 1.02); k.lineTo(d * s * (0.86 + u), s * 0.76); k.lineTo(d * s * (1.2 + u), s * 0.76); k.quadraticCurveTo(d * s * 0.9, s * 0.1, 0, -s * 0.1); k.closePath(); };
  const oese = d => k => { k.beginPath(); k.moveTo(0, 0); k.bezierCurveTo(d * s * 0.4, -s * 0.9, d * s * 1.5, -s, d * s * 1.4, -s * 0.15); k.bezierCurveTo(d * s * 1.45, s * 0.65, d * s * 0.5, s * 0.55, 0, 0); k.closePath(); };
  const knoten = k => { k.beginPath(); k.roundRect(-s * 0.3, -s * 0.33, s * 0.6, s * 0.64, s * 0.22); };
  sticker(c, lw, band(-1), band(1), oese(-1), oese(1), knoten);
  for (const d of [-1, 1]) teil(c, band(d), "#c1172f", lw * 0.8);
  for (const d of [-1, 1]) { teil(c, oese(d), "#f5334c", lw * 0.8); oval(d * s * 0.72, -s * 0.08, s * 0.3, s * 0.17, d * -0.15)(c); fuell(c, "#a30f28"); oval(d * s * 0.85, -s * 0.5, s * 0.25, s * 0.07, d * 0.1)(c); fuell(c, "#ffa3ad"); }
  teil(c, knoten, "#ff5468", lw * 0.8); c.restore();
}

/** Rotkehlchen: hüpft alle 4 s zweimal, schlägt dabei mit dem Flügel und blinzelt */
function vogel(c, x, y, s, t, lw) {
  const p = t % 4, h = p < 0.8 ? Math.abs(sin(p / 0.8 * TAU)) : 0, zu = p > 2.3 && p < 2.48, atem = sin(t * 2.2) * 0.02;
  c.save(); c.translate(x, y - h * 0.09); c.scale(s * (1 + atem - h * 0.05), s * (1 - atem + h * 0.07)); c.rotate(0.14); lw /= s;
  const leib = k => { k.beginPath(); k.moveTo(-0.95, 0); k.bezierCurveTo(-1, -1.25, 0.75, -1.3, 0.92, -0.1); k.bezierCurveTo(1.1, 1.15, -0.9, 1.25, -0.95, 0); k.closePath(); };
  const schwanz = k => { k.beginPath(); k.moveTo(0.6, 0.1); k.lineTo(1.3, 0.2 - h * 0.25); k.lineTo(1.28, 0.62 - h * 0.25); k.lineTo(0.5, 0.75); k.closePath(); };
  const schnabel = k => { k.beginPath(); k.moveTo(-0.84, -0.28); k.lineTo(-1.32, -0.06); k.lineTo(-0.84, 0.12); k.closePath(); };
  sticker(c, lw, schwanz, leib, schnabel); teil(c, schwanz, "#6d452c", lw * 0.8); leib(c); fuell(c, "#a56c42");
  c.save(); leib(c); c.clip(); oval(-0.2, 0.92, 0.9, 0.45)(c); fuell(c, "#fff3df"); oval(-0.42, 0.1, 0.92, 0.76)(c); fuell(c, "#ff5a1f"); c.restore();
  leib(c); strich(c, lw * 0.85, INK); teil(c, schnabel, "#ffc93a", lw * 0.8); teil(c, oval(0.6, 0.12 - h * 0.15, 0.33, 0.27, 0.5 - h * 1.3), "#7d5033", lw * 0.7);
  if (zu) { c.beginPath(); c.arc(-0.32, -0.3, 0.18, 0.2, PI - 0.2); strich(c, 0.12, INK); } else { circ(c, -0.32, -0.3, 0.23); fuell(c, INK); circ(c, -0.4, -0.39, 0.09); fuell(c, "#fff"); }
  c.restore();
}

function draw(ctx, f, x, y, r, t = 0, lw, layer) {
  const c = ctx, klein = r < 24, s = klein ? 0.2 : 0.175;
  c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; lw = Math.min(lw / r, 0.075);
  if (layer === "back") {
    kranz(c, lw, klein); schnee(c, lw);
    // Lauflicht: ein weicher Lichtberg wandert in 3,6 s einmal um den Kranz
    const an = BIRNEN.map((_, k) => 0.15 + 0.85 * Math.pow(0.5 + 0.5 * cos((t / 3.6 - k / 6) * TAU), 1.6));
    c.save(); AUSSEN(c); c.clip(); BIRNEN.forEach(([a, col], k) => schein(c, a, s, col, an[k])); c.restore();
    if (!klein) { c.beginPath(); c.arc(0, 0, 1.08, -0.2, 3.34); strich(c, 0.075, INK); strich(c, 0.035, "#ffe9a8"); }
    BIRNEN.forEach(([a, col], k) => birne(c, a, s, col, an[k], lw));
  } else { schleife(c, klein ? 0.32 : 0.28, t, lw); vogel(c, 1.03, -0.87, klein ? 0.27 : 0.24, t, lw); }
  c.restore();
}
export const varianten = [{ idee: "Tannenkranz mit breiter Schneehaube und Schleife; ein Lauflicht wandert durch sechs bunte Birnen, ein Rotkehlchen hüpft", draw }];
