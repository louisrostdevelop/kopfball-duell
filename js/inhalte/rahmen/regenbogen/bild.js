// Regenbogen rund ums Gesicht: Zwei Lichter laufen vom Scheitel hinunter, beide Wolken staunen, unten blitzt ein Stern, dann zwinkert eine Wolke
import { INK, TAU, circ, clamp, ell, rahmenFuell, rahmenFunkeln, rahmenPunkt, rahmenRand, rahmenRaum, rahmenSchattiert, rahmenStern, shape, strich } from "../../zeichnen.js";

const { PI, cos, sin } = Math;
const FARBEN = [["#ff4457", "#ff98a2"], ["#ff9427", "#ffc68a"], ["#ffdf38", "#fff6b4"], ["#3fd06a", "#a0f0b4"], ["#2f9dff", "#9cd3ff"], ["#a05cff", "#d6b6ff"]];
const AUSSEN = 1.46, BAND = 0.084, BREIT = BAND * 6, MITTE = AUSSEN - BREIT / 2, SCHEITEL = PI * 1.5;
/** 0..1..0 zwischen a und b mit weichen Flanken */
const phase = (u, a, b) => clamp(Math.min(u - a, b - u) / 0.1, 0, 1);

/** Sechs Farbringe mit gemeinsamem weißem Rand */
function ringe(c, lw) {
  const ring = (R, w, farbe) => { circ(c, 0, 0, R); strich(c, w, farbe); };
  ring(MITTE, BREIT + lw * 3.6, "#fff"); ring(MITTE, BREIT + lw * 1.7, INK);
  FARBEN.forEach(([farbe], k) => ring(AUSSEN - BAND * (k + 0.5), BAND * 1.08, farbe));
}
/** Helle Striche, die auf jedem Band vom Scheitel nach unten fließen */
function fluss(c, t) {
  c.save(); c.setLineDash([0.16, 0.66]);
  for (const d of [-1, 1]) FARBEN.forEach(([, hell], k) => {
    c.beginPath(); c.arc(0, 0, AUSSEN - BAND * (k + 0.5), SCHEITEL, SCHEITEL + d * PI, d < 0);
    c.lineDashOffset = -t * 0.55 - k * 0.31; strich(c, BAND * 0.34, hell);
  });
  c.restore();
}
/** Schmales Lichtband je Seite, u 0..1 vom Scheitel bis ganz unten */
function lichtband(c, u) {
  if (u >= 1) return;
  c.save(); c.lineCap = "butt"; c.globalAlpha *= 0.42;
  for (const d of [-1, 1]) for (const [versatz, breite] of [[0, 0.09], [-0.1, 0.03]]) {
    const m = SCHEITEL + d * (u * PI + versatz);
    c.beginPath(); c.arc(0, 0, MITTE, m - breite, m + breite); strich(c, BREIT, "#fff");
  }
  c.restore();
}

const WOLKE = c => {
  c.moveTo(-0.72, 0.55); c.bezierCurveTo(-1.14, 0.55, -1.18, -0.04, -0.78, -0.1); c.bezierCurveTo(-0.84, -0.56, -0.32, -0.7, -0.12, -0.46);
  c.bezierCurveTo(0.08, -0.94, 0.76, -0.74, 0.68, -0.2); c.bezierCurveTo(1.18, -0.2, 1.16, 0.55, 0.72, 0.55);
  c.quadraticCurveTo(0.42, 0.74, 0.12, 0.57); c.quadraticCurveTo(-0.3, 0.76, -0.72, 0.55); c.closePath();
};
/** Wolke, etwa 2,2 s breit; quetsch = Stauchung, augen je Auge Öffnung 0..1 (zu = lachender Bogen), mund 1 Lächeln bis 2 Lachen */
function wolke(c, x, y, s, lw, { quetsch, dir, augen, mund, klein }) {
  const g = klein ? 1.35 : 1.1, w = lw / s, dick = Math.max(w * 0.8, 0.075);
  c.save(); c.translate(x, y); c.scale(s * dir * (1 + quetsch), s * (1 - quetsch));
  rahmenRand(c, w, [WOLKE]); rahmenSchattiert(c, WOLKE, "#93b4f5", "#fff", -0.05 * dir, -0.2, "#cfe2ff", 0.16);
  if (!klein) { c.beginPath(); c.arc(0.28, -0.32, 0.27, -1, 0.5); strich(c, 0.05, "#a9c6f7"); }
  augen.forEach((auf, i) => {
    const d = i * 2 - 1, ex = d * 0.29 * g;
    shape(c, ell(d * 0.56, 0.25, 0.14, 0.1), "#ff9db4", null);
    if (auf < 0.4) { c.beginPath(); c.moveTo(ex - 0.15, 0.05); c.quadraticCurveTo(ex, -0.2, ex + 0.15, 0.05); strich(c, dick, INK); }
    else { shape(c, ell(ex, -0.02, 0.11 * g, 0.16 * g * auf), INK, null); circ(c, ex - 0.035 * dir, -0.08, 0.048 * g); rahmenFuell(c, "#fff"); }
  });
  c.beginPath(); c.moveTo(-0.15, 0.18); c.quadraticCurveTo(0, 0.18 + 0.2 * mund, 0.15, 0.18);
  if (mund > 1.3) { c.closePath(); rahmenFuell(c, "#e0405f"); }
  strich(c, dick, INK); c.restore();
}

/** Sonne mit acht runden Strahlen; froh = lacht mit geschlossenen Augen */
function sonne(c, s, t, lw, froh, klein) {
  const strahlen = k => { for (let i = 0; i < 64; i++) k.lineTo(...rahmenPunkt(i * TAU / 64 + t * 0.35, s * (1.2 + 0.2 * cos(i * PI / 4)))); k.closePath(); };
  c.save(); c.translate(...rahmenPunkt(-0.3, 1.28));
  rahmenRand(c, lw, [strahlen]); rahmenFuell(c, "#ffb01c"); circ(c, 0, 0, s * 0.94); rahmenFuell(c, "#ffe14a");
  shape(c, ell(-s * 0.34, -s * 0.5, s * 0.3, s * 0.17), "#fffbd0", null);
  if (!klein) {
    for (const d of [-1, 1]) {
      if (froh) { c.beginPath(); c.arc(d * s * 0.36, 0, s * 0.17, PI, 0); strich(c, s * 0.13, INK); }
      else shape(c, ell(d * s * 0.36, -s * 0.06, s * 0.13, s * 0.2), INK, null);
    }
    c.beginPath(); c.arc(0, s * 0.18, s * 0.32, 0.2, PI - 0.2); strich(c, s * 0.13, INK);
  }
  c.restore();
}

export default (ctx, f, x, y, r, t, lw, ebene) => {
  const klein = r < 24, zeit = t ?? 0.55, u = zeit % 4, zwinker = phase(u, 2.2, 3.1), atem = sin(zeit * PI / 2) * 0.015;
  const schluck = u > 0.75 && u < 1.6 ? sin((u - 0.75) / 0.85 * PI) : 0, treffen = u > 1.3 && u < 2.1 ? sin((u - 1.3) / 0.8 * PI) : 0;
  rahmenRaum(ctx, x, y, r, lw, w => {
    if (ebene === "back") {
      ringe(ctx, w); fluss(ctx, zeit); lichtband(ctx, u / 1.4);
      if (treffen > 0) rahmenStern(ctx, 0, MITTE, 0.26 * treffen, "#fff", 0, 4);
      return;
    }
    // Das Licht läuft durch beide Wolken (sie werden rund und machen die Augen auf), danach zwinkert die rechte
    sonne(ctx, klein ? 0.22 : 0.205, zeit, w, zwinker > 0.5, klein);
    wolke(ctx, -0.76, 0.94, 0.43, w, { klein, dir: 1, quetsch: atem - schluck * 0.07, augen: [schluck, schluck], mund: 1 });
    wolke(ctx, 0.77, 0.95, 0.41, w, { klein, dir: -1, quetsch: -atem - schluck * 0.07, augen: [1, 1 - zwinker], mund: 1 + zwinker });
  }, 0.08);
  if (ebene === "back") rahmenFunkeln(ctx, x, y, r * MITTE, 5, t, "#fff", r * 0.15);
};
