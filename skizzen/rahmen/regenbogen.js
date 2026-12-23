// Rahmen "Regenbogen": Bogen über dem Kopf, große und kleine Wolke (die kleine zwinkert), Sonne auf dem Bogen. Einheit = Avatar-Radius, Mitte 0/0.
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const PI = Math.PI, cos = Math.cos, sin = Math.sin, FARBEN = ["#ff4457", "#ff9427", "#ffdf38", "#3fd06a", "#2fb0ff", "#9a63ff"];
const A0 = PI - 0.78, A1 = TAU + 0.76, AUSSEN = 1.47, BAND = 0.068, INNEN = AUSSEN - BAND * 6, MITTE = (AUSSEN + INNEN) / 2;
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
  sticker(c, lw, wolkenPfad); fuell(c, "#b3d6fb"); c.save(); c.clip(); c.translate(-0.05 * dir, -0.17); wolkenPfad(c); fuell(c, "#fff"); c.restore();
  if (!klein) { c.beginPath(); c.arc(0.28, -0.32, 0.27, -1, 0.5); strich(c, 0.05, "#b9d8f6"); }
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
  c.save(); c.translate(cos(a) * 1.29, sin(a) * 1.29);
  sticker(c, lw, k => { k.beginPath(); for (let i = 0; i <= 64; i++) { const w = i * TAU / 64, R = s * (1.2 + 0.2 * cos(w * 8)); k.lineTo(cos(w + t * 0.35) * R, sin(w + t * 0.35) * R); } k.closePath(); });
  fuell(c, "#ffb01c"); circ(c, 0, 0, s * 0.94); fuell(c, "#ffe14a"); oval(c, -s * 0.34, -s * 0.5, s * 0.3, s * 0.17); fuell(c, "#fffbd0");
  if (!klein) {
    for (const d of [-1, 1]) { if (froh) { c.beginPath(); c.arc(d * s * 0.36, 0, s * 0.17, PI, 0); strich(c, s * 0.13, INK); } else { oval(c, d * s * 0.36, -s * 0.06, s * 0.13, s * 0.2); fuell(c, INK); } }
    c.beginPath(); c.arc(0, s * 0.18, s * 0.32, 0.2, PI - 0.2); strich(c, s * 0.13, INK);
  }
  c.restore();
}
function funke(c, a, R, s) {
  const x = cos(a) * R, y = sin(a) * R; c.beginPath(); c.moveTo(x, y - s);
  for (const [u, v] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) c.quadraticCurveTo(x, y, x + u * s, y + v * s); fuell(c, "#fff");
}
function regenbogen(c, u, lw, klein) {
  const band = (R, w, col, a = A0, b = A1) => { c.beginPath(); c.arc(0, 0, R, a, b); strich(c, w, col); };
  band(MITTE, BAND * 6 + lw * 3.6, "#fff"); band(MITTE, BAND * 6 + lw * 1.7, INK); c.lineCap = "butt";
  FARBEN.forEach((col, k) => band(AUSSEN - BAND * (k + 0.5), BAND * 1.06, col));
  const lauf = A0 - 0.2 + u * 2.4; // schmaler, klarer Glanz läuft in gut 2 s über den Bogen und weckt Funkelsterne
  if (lauf < A1) { c.globalAlpha = 0.85; for (const [d, w] of [[0, 0.075], [0.12, 0.03]]) band(MITTE, BAND * 6, "#fff", Math.max(A0, lauf - d - w), Math.max(A0, lauf - d)); c.globalAlpha = 1; }
  c.lineCap = "round"; if (klein) return;
  band(AUSSEN - 0.036, 0.026, "rgba(255,255,255,.7)", PI * 1.1, PI * 1.3);
  [[3.25, 1.33], [3.75, 1.2], [4.35, 1.38], [5.05, 1.27], [6.35, 1.18]].forEach(([a, R]) => { const v = (lauf - a) / 1.5; if (v > 0 && v < 1) funke(c, a, R, 0.13 * sin(PI * Math.sqrt(v))); });
}

function draw(ctx, f, x, y, r, t = 0, lw, layer) {
  const c = ctx, klein = r < 24, u = t % 4, zwinker = phase(u, 1.9, 2.6), staunt = phase(u, 2.35, 3.5), hopp = Math.max(0, sin((u - 1.9) / 0.7 * TAU)) * zwinker, atem = sin(t * PI / 2) * 0.02;
  c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; lw = Math.min(lw / r, 0.08);
  if (layer === "back") regenbogen(c, u, lw, klein);
  else {
    sonne(c, -0.46, klein ? 0.215 : 0.19, t, lw, zwinker > 0.5, klein);
    // die große Wolke döst zufrieden, bis die kleine ihr zuzwinkert
    wolke(c, -0.68, 0.98, 0.44, lw, { klein, q: atem + 0.05 * sin(staunt * PI), augen: [staunt, staunt], mund: 1 });
    wolke(c, 0.76, 0.99 - hopp * 0.07, 0.34, lw, { klein, dir: -1, q: -atem - hopp * 0.07, augen: [1, 1 - zwinker], mund: 1 + zwinker });
  }
  c.restore();
}
export const varianten = [{ idee: "Breiter Regenbogen auf zwei Wolken: die kleine zwinkert, die große wacht davon auf, Sonne lacht mit", draw }];
