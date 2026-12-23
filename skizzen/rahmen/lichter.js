// Rahmen "Lichter": Tannenkranz mit Schneehäubchen, bunter Lichterkette, Schleife und Rotkehlchen. Einheit = Avatar-Radius, Mitte 0/0.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, cos = Math.cos, sin = Math.sin;
const GRUEN = ["#15794c", "#27a55c", "#66d17a"], BIRNEN = ["#ff3b4e", "#ffd021", "#2fa8ff", "#ff8a1f"];
const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };
/** Weißer Rand und Kontur um eine Gruppe von Pfaden */
function sticker(c, lw, ...pfade) { for (const [w, col] of [[3.6, "#fff"], [1.7, INK]]) for (const p of pfade) { p(c); strich(c, lw * w, col); } }
const teil = (c, p, col, lw) => { p(c); fuell(c, col); strich(c, lw, INK); };
const oval = (x, y, a, b, rot = 0) => c => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); };

/** Kranz aus n Tannenbüscheln (je fünf Spitzen) als ein einziger Pfad */
const bueschel = (n, R, s, dreh, off) => c => {
  c.beginPath();
  for (let k = 0; k < n; k++) {
    const a = (k + off) * TAU / n, x = cos(a) * R, y = sin(a) * R, b = a + dreh;
    c.moveTo(x - cos(b) * s * 0.5, y - sin(b) * s * 0.5);
    for (let i = -4; i <= 4; i++) { const w = b + i * 0.3, l = s * (i % 2 ? 0.66 : 1 - Math.abs(i) * 0.05); c.lineTo(x + cos(w) * l, y + sin(w) * l); }
    c.closePath();
  }
};
const DUNKEL = bueschel(13, 1.1, 0.34, 0.4, 0), MITTE = bueschel(13, 1.05, 0.29, 0.5, 0.5), HELL = bueschel(13, 0.98, 0.25, 0.3, 0.05);

/** Schneehäubchen: runde Kuppe, unten drei weiche Tropfnasen */
const haube = (w, h) => c => {
  c.beginPath(); c.moveTo(-w, 0); c.bezierCurveTo(-w * 1.05, -h * 1.25, w * 1.05, -h * 1.25, w, 0);
  [0.55, 0.85, 0.5].forEach((d, i) => { const x0 = w - i * w * 2 / 3, x1 = x0 - w * 2 / 3; c.bezierCurveTo(x0, h * d, x1, h * d, x1, 0); });
  c.closePath();
};
function schnee(c, a, w, h, lw) {
  const p = haube(w, h); c.save(); c.translate(cos(a) * 1.33, sin(a) * 1.33); c.rotate((a + PI / 2) * 0.28);
  p(c); strich(c, lw * 1.8, INK); fuell(c, "#a9d6f8"); c.clip(); c.translate(-0.012, -h * 0.28); p(c); fuell(c, "#fff"); c.restore();
}

/** Glühbirne, Spitze nach außen: an = 0..1 schaltet Farbe, Kern und knappen Lichthof */
function birne(c, a, s, col, an, lw) {
  c.save(); c.rotate(a - PI / 2); c.translate(0, 1.2);
  if (an > 0.05) for (const [q, al] of [[2.35, 0.38], [1.75, 0.8]]) { c.globalAlpha = al * an; circ(c, 0, s * 0.15, s * q * (0.8 + 0.2 * an)); fuell(c, shade(col, 0.55)); }
  c.globalAlpha = 1; teil(c, k => { k.beginPath(); k.roundRect(-s * 0.5, -s * 1.3, s, s * 0.8, s * 0.2); }, "#26466f", lw * 0.8);
  teil(c, k => { k.beginPath(); k.moveTo(0, s * 1.4); k.bezierCurveTo(-s * 1.5, s * 0.5, -s * 1.05, -s * 0.85, 0, -s * 0.85); k.bezierCurveTo(s * 1.05, -s * 0.85, s * 1.5, s * 0.5, 0, s * 1.4); }, shade(col, an * 0.22 - 0.2 * (1 - an)), lw * 0.8);
  c.globalAlpha = an; oval(0, 0.05 * s, s * 0.5, s * 0.62)(c); fuell(c, "#fffbe2"); c.globalAlpha = 1 - an; oval(-s * 0.35, -s * 0.2, s * 0.17, s * 0.26, 0.4)(c); fuell(c, "#fff");
  c.restore();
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
  const schwanz = k => { k.beginPath(); k.moveTo(0.6, 0.1); k.lineTo(1.38, -0.28 - h * 0.25); k.lineTo(1.48, 0.12 - h * 0.25); k.lineTo(0.7, 0.6); k.closePath(); };
  const schnabel = k => { k.beginPath(); k.moveTo(-0.84, -0.28); k.lineTo(-1.32, -0.06); k.lineTo(-0.84, 0.12); k.closePath(); };
  sticker(c, lw, schwanz, leib, schnabel); teil(c, schwanz, "#6d452c", lw * 0.8); leib(c); fuell(c, "#a56c42");
  c.save(); leib(c); c.clip(); oval(-0.3, 0.8, 0.9, 0.55)(c); fuell(c, "#fff3df"); oval(-0.5, 0.08, 0.74, 0.66)(c); fuell(c, "#ff642a"); c.restore();
  leib(c); strich(c, lw * 0.85, INK); teil(c, schnabel, "#ffc93a", lw * 0.8); teil(c, oval(0.48, 0.2 - h * 0.15, 0.4, 0.28, 0.5 - h * 1.3), "#7d5033", lw * 0.7);
  if (zu) { c.beginPath(); c.arc(-0.32, -0.3, 0.18, 0.2, PI - 0.2); strich(c, 0.12, INK); } else { circ(c, -0.32, -0.3, 0.23); fuell(c, INK); circ(c, -0.4, -0.39, 0.09); fuell(c, "#fff"); }
  c.restore();
}

function draw(ctx, f, x, y, r, t = 0, lw, layer) {
  const c = ctx, klein = r < 24, n = klein ? 7 : 9, platz = k => PI / 2 + k * TAU / n; // Platz 0 gehört der Schleife
  c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; lw = Math.min(lw / r, 0.075);
  if (layer === "back") {
    sticker(c, lw, DUNKEL, k => circ(k, 0, 0, 1.15)); circ(c, 0, 0, 1.15); fuell(c, GRUEN[0]);
    [DUNKEL, MITTE, HELL].forEach((p, i) => { p(c); fuell(c, GRUEN[i]); });
    if (!klein) for (const [a, w, h] of [[-2.92, 0.16, 0.13], [-2.27, 0.19, 0.14], [-1.57, 0.17, 0.12], [-0.2, 0.16, 0.13]]) schnee(c, a, w, h, lw);
    c.beginPath(); for (let k = 0; k < n; k++) { const a = platz(k), b = platz(k + 1), m = (a + b) / 2; c.moveTo(cos(a) * 1.08, sin(a) * 1.08); c.quadraticCurveTo(cos(m) * 1.46, sin(m) * 1.46, cos(b) * 1.08, sin(b) * 1.08); }
    strich(c, 0.075, INK); strich(c, 0.032, "#ffe9a8");
    // Lauflicht: zwei Lichtberge wandern in 5 s einmal rundherum
    for (let k = 1; k < n; k++) birne(c, platz(k), klein ? 0.17 : 0.14, BIRNEN[k % 4], Math.min(1, Math.max(0, 0.5 + 1.1 * cos((t / 5 - k / n) * TAU * 2))), lw);
  } else { schleife(c, klein ? 0.3 : 0.27, t, lw); vogel(c, 0.86, -0.98, klein ? 0.25 : 0.215, t, lw); }
  c.restore();
}
export const varianten = [{ idee: "Tannenkranz mit Schneehäubchen und Schleife; bunte Birnen gehen reihum an, ein Rotkehlchen hüpft", draw }];
