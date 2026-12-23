// Rahmen „Steuerrad“: Maße in Einheiten von r (Avatar-Radius), Nullpunkt = Gesichtsmitte
import { INK, TAU, shade, circ } from "/js/ui/render/paint.js";

const HOLZ = "#d9853a", GOLD = "#ffc93c", ROT = "#ff3347", N = 6, INNEN = 0.9, AUSSEN = 1.16;
const linie = (c, b, farbe) => { c.lineWidth = b; c.strokeStyle = farbe; c.stroke(); };
const malen = (c, form, farbe, l) => { form(c); c.fillStyle = farbe; c.fill(); if (l) linie(c, l, INK); };
/** weißer Sticker-Rand und Kontur unter einer Gruppe von Formen */
const rand = (c, l, formen) => { for (const [b, farbe] of [[l * 4.4, "#fff"], [l * 2, INK]]) for (const f of formen) { f(c); linie(c, b, farbe); } };
/** Rad wird alle 2,2 s kräftig umgeschlagen und federt nach: Winkel, Pendel des Ankers, Seite, Sekunden seit dem Umschlag */
const steuern = z => {
  const n = Math.floor(z / 2.2), s = z - n * 2.2, seite = n % 2 ? -1 : 1, d = Math.exp(-2.6 * s);
  return { rot: seite * 0.55 * (1 - 2 * d * (Math.cos(6.5 * s) + 0.4 * Math.sin(6.5 * s))), pendel: -seite * 0.6 * Math.exp(-1.5 * s) * Math.sin(5.4 * s), seite, s };
};

// ---------- Rad ----------
/** gedrechselter Griff entlang +x: schlanker Hals, dicker Knauf */
const griff = c => { c.beginPath(); c.moveTo(1.12, -0.09); c.quadraticCurveTo(1.25, -0.045, 1.33, -0.075); c.bezierCurveTo(1.36, -0.2, 1.54, -0.18, 1.54, 0); c.bezierCurveTo(1.54, 0.18, 1.36, 0.2, 1.33, 0.075); c.quadraticCurveTo(1.25, 0.045, 1.12, 0.09); c.closePath(); };
const beschlag = c => { c.beginPath(); c.roundRect(0.94, -0.115, 0.25, 0.23, 0.05); };
const ring = c => { circ(c, 0, 0, AUSSEN); c.moveTo(INNEN, 0); c.arc(0, 0, INNEN, 0, TAU, true); };
function rad(c, l, rot) {
  const jeder = (fn, versatz = 0) => { for (let k = 0; k < N; k++) { const w = rot + (k + versatz) * TAU / N - Math.PI / 2; c.save(); c.rotate(w); fn(k, w); c.restore(); } };
  for (const [b, farbe] of [[l * 4.4, "#fff"], [l * 2, INK]]) { jeder(() => { griff(c); linie(c, b, farbe); }); circ(c, 0, 0, AUSSEN); linie(c, b, farbe); }
  jeder((k, w) => {
    const col = k ? "#b9642a" : ROT, licht = Math.sin(w - Math.PI * 0.75) > 0 ? 1 : -1; // Licht bleibt oben links, egal wie das Rad steht
    malen(c, griff, col); c.save(); c.clip(); c.fillStyle = shade(col, -0.28); c.fillRect(1.1, licht > 0 ? -0.2 : 0.055, 0.5, 0.145); c.restore();
    griff(c); linie(c, l, INK); c.beginPath(); c.ellipse(1.43, licht * 0.06, 0.055, 0.034, 0, 0, TAU); c.fillStyle = shade(col, 0.65); c.fill();
  });
  const g = c.createLinearGradient(-1, -1, 1, 1); g.addColorStop(0, "#f3b06a"); g.addColorStop(0.5, HOLZ); g.addColorStop(1, "#b9642a"); malen(c, ring, g, l);
  c.lineCap = "butt"; circ(c, 0, 0, AUSSEN - 0.045); linie(c, 0.05, "#a9581f"); c.beginPath(); c.arc(0, 0, AUSSEN - 0.045, Math.PI * 0.95, Math.PI * 1.75); linie(c, 0.055, "#ffe0a6");
  jeder(() => { c.beginPath(); c.moveTo(INNEN, 0); c.lineTo(AUSSEN, 0); linie(c, l * 0.8, INK); }, 0.5);
  jeder(() => { malen(c, beschlag, GOLD, l); c.fillStyle = "#fff3bf"; c.fillRect(1.11, -0.075, 0.035, 0.15); circ(c, 1.04, 0, 0.035); c.fillStyle = "#b9701a"; c.fill(); });
  c.lineCap = "round";
}

// ---------- Wasser: das Rad steht im Meer. Zwei Lagen spitzer Kämme, die zur Seite des Umschlags hochschwappen ----------
const BREIT = 1.1;
/** Oberfläche als Punkte [x, y, Kammhöhe 0..1]; tief = Wasserlinie, kipp = Schräglage, vor = Lauf der Kämme */
const flaeche = (tief, hoch, kipp, vor, takt) => {
  const pts = [], n = BREIT * TAU / takt + 1.5;
  for (let i = -90; i <= 90; i++) {
    const w = i / 90 * n, q = w + vor, k = ((1 - Math.cos(q)) / 2) ** 2, x = takt * (w + 0.8 * Math.sin(q)) / TAU + 0.05 * k; if (Math.abs(x) > BREIT) continue; // Trochoide: oben spitz, unten rund
    const seit = x / BREIT, mitte = Math.min(1, 0.25 + Math.abs(x) * 1.3);
    pts.push([x, tief + 0.2 * seit ** 6 - kipp * seit * Math.abs(seit) - hoch * k * mitte * (1 + 1.8 * kipp * seit), k * mitte]);
  }
  return pts;
};
const koerper = pts => c => { const E = Math.acos(BREIT / 1.5); c.beginPath(); for (const [X, Y] of pts) c.lineTo(X, Y); c.arc(0, 0, 1.5, E, Math.PI - E); c.closePath(); };
function lage(c, l, pts, farbe) {
  const form = koerper(pts); malen(c, form, farbe); c.save(); c.clip();
  c.beginPath(); for (const [X, Y] of pts) c.lineTo(X, Y - 0.1); // Schaum: an den Spitzen dicke Kappe, im Tal schmal
  for (const [X, Y, k] of [...pts].reverse()) c.lineTo(X, Y + 0.04 + k * 0.13); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.restore(); form(c); linie(c, l, INK);
}
function meer(c, l, z, { seite, s }) {
  const e = Math.max(0, s - 0.9), schwapp = seite * (0.05 + 0.25 * Math.sin(Math.min(1, s / 0.9) * Math.PI) - 0.07 * Math.sin(e * 4) * Math.exp(-2 * e));
  const hinten = flaeche(1.02, 0.25, schwapp, 1.9 - z * 1.3, 0.72), vorn = flaeche(1.24, 0.17, schwapp * 0.7, 3.4 - z * 2.2, 0.56);
  // Schaumballen an beiden Enden, auf der Seite des Schwapps größer und höher
  const schaum = [-1, 1].flatMap(v => [[1.13, 1.0, 0.1], [0.86, 1.27, 0.1], [1.03, 1.14, 0.15]].map(([X, Y, d], i) => { const q = 1 + 0.9 * Math.max(-0.2, schwapp * v) + 0.06 * Math.sin(z * 3 + i * 2 + v); return [v * X, Y - schwapp * v * (i === 1 ? 0.2 : 0.7), d * q]; }));
  const ballen = c => { c.beginPath(); for (const [X, Y, d] of schaum) { c.moveTo(X + d, Y); c.arc(X, Y, d, 0, TAU); } };
  rand(c, l, [koerper(hinten), ballen]); lage(c, l, hinten, "#6fd8ff"); c.save(); koerper(hinten)(c); c.clip(); lage(c, l, vorn, "#1f74ea"); c.restore();
  ballen(c); linie(c, l * 2, INK); malen(c, ballen, "#a9dcfa"); c.save(); c.clip(); for (const [X, Y, d] of schaum) { circ(c, X - d * 0.18, Y - d * 0.22, d * 0.86); c.fillStyle = "#fff"; c.fill(); } c.restore();
}
/** Tropfen verschiedener Größe fliegen auf der Seite, an der es hochschwappt */
const TROPFEN = [[0.92, -0.05, 0.5, 0.1], [1.05, 0.12, 0.62, 0.065], [1.1, 0.26, 0.4, 0.085], [0.98, 0.3, 0.72, 0.05]];
function gischt(c, l, { seite, s }) {
  const u = (s - 0.2) / 0.85; if (u <= 0 || u >= 1) return;
  const teile = TROPFEN.map(([X, vx, h, d]) => { // Spitze zeigt gegen die Flugrichtung
    const vy = -h * 4 * (1 - 2 * u), x = seite * (X + vx * u), y = 0.82 - h * 4 * u * (1 - u), e = d * Math.min(1, u * 8, (1 - u) * 4), a = Math.atan2(vy, seite * vx);
    return { x, y, e, form: c => { c.beginPath(); c.arc(x, y, e, a - 1.9, a + 1.9); c.lineTo(x - Math.cos(a) * e * 1.9, y - Math.sin(a) * e * 1.9); c.closePath(); } };
  }).filter(p => p.e > 0.02);
  rand(c, l * 0.75, teile.map(p => p.form)); for (const { x, y, e, form } of teile) { malen(c, form, "#5fd0ff"); circ(c, x - e * 0.25, y - e * 0.3, e * 0.36); c.fillStyle = "#fff"; c.fill(); }
}

// ---------- Anker ----------
const oese = c => circ(c, 0, 0, 0.08);
const ankerForm = c => {
  c.beginPath(); c.moveTo(-0.06, 0.08); for (const [p, q] of [[0.06, 0.08], [0.06, 0.13], [0.2, 0.13], [0.2, 0.235], [0.06, 0.235], [0.06, 0.46]]) c.lineTo(p, q);
  c.quadraticCurveTo(0.19, 0.45, 0.24, 0.36); c.lineTo(0.16, 0.34); c.lineTo(0.345, 0.18); c.lineTo(0.41, 0.42); c.lineTo(0.35, 0.4); c.quadraticCurveTo(0.24, 0.62, 0, 0.64);
  c.quadraticCurveTo(-0.24, 0.62, -0.35, 0.4); c.lineTo(-0.41, 0.42); c.lineTo(-0.345, 0.18); c.lineTo(-0.16, 0.34); c.lineTo(-0.24, 0.36); c.quadraticCurveTo(-0.19, 0.45, -0.06, 0.46); c.lineTo(-0.06, 0.235); c.lineTo(-0.2, 0.235); c.lineTo(-0.2, 0.13); c.lineTo(-0.06, 0.13); c.closePath();
};
function anker(c, l) {
  for (const [b, farbe] of [[l * 4, "#fff"], [l * 2, INK]]) { oese(c); linie(c, b + 0.05, farbe); ankerForm(c); linie(c, b, farbe); } oese(c); linie(c, 0.06, "#fff0b0");
  malen(c, ankerForm, GOLD); c.save(); c.clip(); c.translate(0.035, 0.05); c.beginPath(); c.moveTo(-0.36, 0.38); c.quadraticCurveTo(-0.2, 0.6, 0, 0.6); c.quadraticCurveTo(0.24, 0.58, 0.36, 0.36); linie(c, 0.07, "#f08a24"); c.restore();
  ankerForm(c); linie(c, l, INK); c.beginPath(); c.moveTo(-0.015, 0.17); c.lineTo(-0.015, 0.4); linie(c, 0.035, "#fffbe0");
}

export const varianten = [
  { idee: "Steuerrad wird herumgerissen, das Meer schwappt hoch und spritzt, der goldene Anker pendelt dagegen",
    draw(ctx, f, x, y, r, t, lw, layer) {
      const z = t ?? 1.3, st = steuern(z), l = Math.min(lw / r, 0.055);
      ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.lineJoin = ctx.lineCap = "round";
      if (layer === "back") rad(ctx, l, st.rot);
      else { meer(ctx, l, z, st); gischt(ctx, l, st); ctx.translate(0, 1.01); ctx.rotate(st.pendel); ctx.scale(0.78, 0.78); anker(ctx, l); }
      ctx.restore();
    } },
];
