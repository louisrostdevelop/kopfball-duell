// Rahmen "Regenbogen": Lichtwellen laufen den Bogen hinab, die beiden Wolken schlucken die Farben und bunte Farbe tropft zwischen ihnen heraus. Einheit = Avatar-Radius, Mitte 0/0.
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const PI = Math.PI, cos = Math.cos, sin = Math.sin, FARBEN = ["#ff4457", "#ff9427", "#ffdf38", "#3fd06a", "#2f9dff"];
const A0 = PI - 0.7, A1 = TAU + 0.7, AUSSEN = 1.45, BAND = 0.098, BREIT = BAND * 5, MITTE = AUSSEN - BREIT / 2;
const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };
/** Weißer Rand und Kontur um einen Pfad */
const sticker = (c, lw, p) => { p(c); strich(c, lw * 3.6, "#fff"); strich(c, lw * 1.7, INK); };
const oval = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); };
/** 0..1..0 zwischen a und b mit weichen Flanken */
const phase = (u, a, b, w = 0.1) => Math.max(0, Math.min(1, (u - a) / w, (b - u) / w));

function wolkenPfad(c) {
  c.beginPath(); c.moveTo(-0.72, 0.55); c.bezierCurveTo(-1.14, 0.55, -1.18, -0.04, -0.78, -0.1); c.bezierCurveTo(-0.84, -0.56, -0.32, -0.7, -0.12, -0.46);
  c.bezierCurveTo(0.08, -0.94, 0.76, -0.74, 0.68, -0.2); c.bezierCurveTo(1.18, -0.2, 1.16, 0.55, 0.72, 0.55); c.quadraticCurveTo(0.42, 0.74, 0.12, 0.57); c.quadraticCurveTo(-0.3, 0.76, -0.72, 0.55); c.closePath();
}
/** Wolke, Breite etwa 2,2 s. augen: je Auge Öffnung 0..1, zu = lachender Bogen; mund: 1 Lächeln, 2 offenes Lachen */
function wolke(c, x, y, s, lw, { q = 0, dir = 1, augen, mund, klein }) {
  c.save(); c.translate(x, y); c.scale(s * dir * (1 + q), s * (1 - q)); lw /= s;
  sticker(c, lw, wolkenPfad); fuell(c, "#93b4f5"); c.save(); c.clip(); c.translate(-0.05 * dir, -0.2); wolkenPfad(c); strich(c, 0.16, "#cfe2ff"); fuell(c, "#fff"); c.restore();
  if (!klein) { c.beginPath(); c.arc(0.28, -0.32, 0.27, -1, 0.5); strich(c, 0.05, "#a9c6f7"); }
  const g = klein ? 1.35 : 1.1, dick = Math.max(lw * 0.8, 0.075);
  augen.forEach((auf, i) => {
    const d = i * 2 - 1, ex = d * 0.29 * g; oval(c, d * 0.56, 0.25, 0.14, 0.1); fuell(c, "#ff9db4");
    if (auf < 0.4) { c.beginPath(); c.moveTo(ex - 0.15, 0.05); c.quadraticCurveTo(ex, -0.2, ex + 0.15, 0.05); strich(c, dick, INK); }
    else { oval(c, ex, -0.02, 0.11 * g, 0.16 * g * auf); fuell(c, INK); circ(c, ex - 0.035 * dir, -0.08, 0.048 * g); fuell(c, "#fff"); }
  });
  c.beginPath(); c.moveTo(-0.15, 0.18); c.quadraticCurveTo(0, 0.18 + 0.2 * mund, 0.15, 0.18); if (mund > 1.3) { c.closePath(); fuell(c, "#e0405f"); } strich(c, dick, INK);
  c.restore();
}
/** Sonne mit acht dicken, runden Strahlen; froh = lacht mit */
function sonne(c, a, s, t, lw, froh, klein) {
  c.save(); c.translate(cos(a) * 1.28, sin(a) * 1.28);
  sticker(c, lw, k => { k.beginPath(); for (let i = 0; i <= 64; i++) { const w = i * TAU / 64, R = s * (1.2 + 0.2 * cos(w * 8)); k.lineTo(cos(w + t * 0.35) * R, sin(w + t * 0.35) * R); } k.closePath(); });
  fuell(c, "#ffb01c"); circ(c, 0, 0, s * 0.94); fuell(c, "#ffe14a"); oval(c, -s * 0.34, -s * 0.5, s * 0.3, s * 0.17); fuell(c, "#fffbd0");
  if (!klein) {
    for (const d of [-1, 1]) { if (froh) { c.beginPath(); c.arc(d * s * 0.36, 0, s * 0.17, PI, 0); strich(c, s * 0.13, INK); } else { oval(c, d * s * 0.36, -s * 0.06, s * 0.13, s * 0.2); fuell(c, INK); } }
    c.beginPath(); c.arc(0, s * 0.18, s * 0.32, 0.2, PI - 0.2); strich(c, s * 0.13, INK);
  }
  c.restore();
}
/** Bogen in fünf breiten Bändern; welle 0..1 = weiche Lichtwelle vom Scheitel in beide Wolken */
function regenbogen(c, welle, lw) {
  const bogen = (R, w, col, a = A0, b = A1) => { c.beginPath(); c.arc(0, 0, R, a, b); strich(c, w, col); };
  bogen(MITTE, BREIT + lw * 3.6, "#fff"); bogen(MITTE, BREIT + lw * 1.7, INK); c.lineCap = "butt";
  FARBEN.forEach((col, k) => bogen(AUSSEN - BAND * (k + 0.5), BAND * 1.06, col));
  if (welle > 0 && welle < 1) for (const d of [-1, 1]) for (let k = 0; k < 6; k++) { const m = PI * 1.5 + d * welle * 2.5, b = 0.32 - k * 0.05; c.globalAlpha = 0.11 * sin(PI * welle); bogen(MITTE, BREIT, "#fff", m - b, m + b); }
  c.lineCap = "round"; c.globalAlpha = 0.45; bogen(AUSSEN - BAND * 0.55, BAND * 0.5, "#fff", PI * 1.08, PI * 1.36); c.globalAlpha = 1;
}
/** Bunte Farbe quillt unter dem Kinn zwischen den Wolken hervor. plop 0..1: die Nasen dehnen sich, dann fällt je ein Tropfen */
function farbnasen(c, plop, lw) {
  const nasen = [1.27, 1.39, 1.31, 1.41, 1.25].map((y, i) => { const u = Math.max(0, Math.min(1, plop * 1.8 - (i * 2 % 5) * 0.2)); return { col: FARBEN[i], x: (i - 2) * 0.128, u, y: y + (u < 0.4 ? u * 0.12 : 0.08 * (1 - u) - 0.02 * sin(u * PI)) }; });
  const form = n => { c.beginPath(); c.moveTo(n.x, 0.8); c.lineTo(n.x, n.y); };
  for (const [w, col] of [[3.6, "#fff"], [1.7, INK]]) for (const n of nasen) { form(n); strich(c, 0.13 + lw * w, col); }
  for (const n of nasen) { form(n); strich(c, 0.135, n.col); if (n.u > 0.4 && n.u < 1) { const v = (n.u - 0.4) / 0.6; circ(c, n.x, n.y + 0.04 + v * 0.13, 0.068 * Math.sqrt(1 - v)); strich(c, lw * 1.4, INK); fuell(c, n.col); } }
  c.beginPath(); for (const n of nasen) { c.moveTo(n.x - 0.03, n.y - 0.1); c.lineTo(n.x - 0.03, n.y - 0.02); } strich(c, 0.03, "rgba(255,255,255,.75)");
}

function draw(ctx, f, x, y, r, t = 0, lw, layer) {
  const c = ctx, klein = r < 24, u = t % 4, zwinker = phase(u, 2, 2.8), schluck = u > 1.2 && u < 2 ? sin((u - 1.2) / 0.8 * PI) : 0, plop = Math.max(0, Math.min(1, (u - 1.6) / 1.6)), atem = sin(t * PI / 2) * 0.015;
  c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; lw = Math.min(lw / r, 0.08);
  if (layer === "back") { farbnasen(c, plop, lw); regenbogen(c, u / 1.4, lw); }
  else {
    sonne(c, -0.3, klein ? 0.22 : 0.205, t, lw, zwinker > 0.5, klein);
    // Welle kommt an: beide Wolken schlucken (rund, Augen auf), dann zwinkert die rechte und es tropft bunt
    wolke(c, -0.73, 0.93, 0.43, lw, { klein, q: atem - schluck * 0.07, augen: [schluck, schluck], mund: 1 });
    wolke(c, 0.74, 0.94, 0.41, lw, { klein, dir: -1, q: -atem - schluck * 0.07, augen: [1, 1 - zwinker], mund: 1 + zwinker });
  }
  c.restore();
}
export const varianten = [{ idee: "Breiter Regenbogen fließt in zwei Wolken: sie schlucken die Farben und bunte Farbe tropft zwischen ihnen heraus, eine zwinkert der Sonne zu", draw }];
