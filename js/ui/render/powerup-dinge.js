// Die 18 Gegenstände der Power-ups (Flammenschuh, Hufeisenmagnet, Eiswürfel …): farbig, dick konturiert, höchstens drei
// große Formen, damit man sie am Handy in Daumennagelgröße erkennt. Einheiten: Mitte im Ursprung, Kantenlänge etwa 2.
// Reine Zeichnung ohne Spielzustand; powerup-art.js setzt sie in die Sticker, powerup-wirkung.js an Figur und Feld.
import { INK, TAU, circ } from "./paint.js";

const LW = 0.14;
const HAUT = "#ffca94", HAAR = "#6a3a20";
const fertig = (c, col, lw = LW) => { c.fillStyle = col; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const eck = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
const lauf = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q)); return g; };
/** Offener Pfad als farbiges Band mit Kontur */
const band = (c, w, col) => { c.lineWidth = w + 0.24; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const glanz = (c, w, a = 0.8) => { c.lineWidth = w; c.strokeStyle = `rgba(255,255,255,${a})`; c.stroke(); };

/** Dicker Pfeil nach rechts bei (x, y), um a gedreht, halbe Länge s */
export function pfeil(c, x, y, a, s, col) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  eck(c, [[1, 0], [0.05, -0.95], [0.05, -0.42], [-0.85, -0.42], [-0.85, 0.42], [0.05, 0.42], [0.05, 0.95]]);
  c.lineJoin = "round"; fertig(c, col, 0.12 / s); c.restore();
}
function schuh(c, hell, dunkel, akzent = "#fff") {
  c.beginPath(); c.moveTo(-0.85, -0.66); c.lineTo(-0.2, -0.74); c.quadraticCurveTo(-0.02, -0.2, 0.4, -0.14); c.quadraticCurveTo(1.06, -0.05, 1.06, 0.46);
  c.lineTo(-0.9, 0.46); c.quadraticCurveTo(-1, 0, -0.85, -0.66); c.closePath(); fertig(c, lauf(c, -0.7, 0.5, hell, dunkel));
  c.beginPath(); c.moveTo(-0.2, -0.3); c.lineTo(0.12, -0.46); c.moveTo(0.04, -0.06); c.lineTo(0.34, -0.24); c.lineWidth = 0.13; c.strokeStyle = akzent; c.stroke();
  eck(c, [[-1, 0.4], [1.14, 0.4], [1.1, 0.72], [-0.96, 0.72]]); fertig(c, akzent);
}
function kopf(c, x, y, r, haut = HAUT, haar = HAAR) {
  circ(c, x, y, r); fertig(c, lauf(c, y - r, y + r, haut, haut));
  c.beginPath(); c.arc(x, y, r, Math.PI * 1.02, TAU - 0.1); c.quadraticCurveTo(x + r * 0.1, y - r * 0.55, x - r, y - r * 0.06); c.closePath(); fertig(c, haar, LW * 0.8);
  c.fillStyle = INK; for (const d of [0.02, 0.56]) { c.beginPath(); c.ellipse(x + d * r, y + r * 0.12, r * 0.15, r * 0.22, 0, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(x + r * 0.3, y + r * 0.42, r * 0.26, 0.25, Math.PI - 0.25); c.lineWidth = r * 0.15; c.strokeStyle = INK; c.stroke();
}
function ball(c, x, y, r) {
  circ(c, x, y, r); fertig(c, lauf(c, y - r, y + r, "#fff", "#d5dcf0"));
  c.save(); circ(c, x, y, r * 0.93); c.clip(); c.fillStyle = INK;
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 5 - Math.PI / 2, q = i < 5 ? r * 1.02 : 0, s = i < 5 ? 1 : -1;
    c.beginPath(); for (let n = 0; n < 5; n++) { const b = n * TAU / 5 + s * Math.PI / 2; c.lineTo(x + Math.cos(a) * q + Math.cos(b) * r * 0.36, y + Math.sin(a) * q + Math.sin(b) * r * 0.36); } c.fill();
  }
  c.restore();
}
/** Züngelnde Flamme, Fuß bei (0, 0), Spitzen nach oben, Höhe etwa 1,3; w: Wiegen der Spitzen, lw: Kontur */
export function flamme(c, w = 0, lw = LW) {
  c.lineJoin = "round";
  c.beginPath(); c.moveTo(-0.62, 0.1); c.bezierCurveTo(-0.95, -0.4, -0.5, -0.6, -0.66 + w, -1.1); c.bezierCurveTo(-0.3, -0.95, -0.22, -0.8, -0.18, -0.62);
  c.bezierCurveTo(-0.12, -1, 0, -1.2, 0.2 + w, -1.42); c.bezierCurveTo(0.22, -0.95, 0.55, -0.8, 0.5 + w * 0.5, -0.42); c.bezierCurveTo(0.62, -0.5, 0.7, -0.62, 0.72 + w, -0.76);
  c.bezierCurveTo(0.92, -0.35, 0.78, 0, 0.55, 0.15); c.closePath(); fertig(c, lauf(c, -1.3, 0.1, "#ff3d12", "#ff8a1c", "#ffc22e"), lw);
  c.beginPath(); c.moveTo(-0.32, 0.1); c.bezierCurveTo(-0.5, -0.25, -0.28, -0.35, -0.3 + w, -0.55); c.bezierCurveTo(-0.05, -0.4, 0, -0.5, 0.12 + w, -0.75); c.bezierCurveTo(0.2, -0.4, 0.5, -0.3, 0.32, 0.1); c.closePath();
  c.fillStyle = "#fff0a0"; c.fill();
}
/** Flügel, Ansatz bei (0, 0), Federn nach links oben */
export function fluegel(c) {
  c.lineJoin = "round";
  c.beginPath(); c.moveTo(0.15, 0.2); c.bezierCurveTo(-0.4, 0.45, -0.95, 0.3, -0.95, 0); c.bezierCurveTo(-1.3, -0.1, -1.3, -0.45, -1.05, -0.5); c.bezierCurveTo(-1.35, -0.85, -1.05, -1.15, -0.72, -1.05);
  c.bezierCurveTo(-0.2, -0.95, 0.2, -0.5, 0.15, 0.2); c.closePath(); fertig(c, lauf(c, -1, 0.3, "#fff", "#e4f4ff", "#8fcaff"));
  c.beginPath(); c.moveTo(-0.92, -0.02); c.quadraticCurveTo(-0.6, 0.02, -0.38, -0.12); c.moveTo(-1, -0.52); c.quadraticCurveTo(-0.62, -0.42, -0.36, -0.42); c.lineWidth = 0.1; c.strokeStyle = INK; c.stroke();
}
/** Hufeisenmagnet, Pole nach unten */
export function hufeisen(c) {
  c.lineJoin = "round";
  c.beginPath(); c.arc(0, -0.12, 0.92, Math.PI, 0); c.lineTo(0.92, 0.95); c.lineTo(0.34, 0.95); c.lineTo(0.34, -0.1); c.arc(0, -0.1, 0.34, 0, Math.PI, true); c.lineTo(-0.34, 0.95); c.lineTo(-0.92, 0.95); c.closePath();
  fertig(c, lauf(c, -1, 0.9, "#ff5a6e", "#e3203f"), 0.16);
  for (const x of [-0.92, 0.34]) { c.beginPath(); c.rect(x, 0.46, 0.58, 0.49); fertig(c, "#f4f8ff", 0.16); }
  c.beginPath(); c.arc(0, -0.12, 0.66, Math.PI * 1.08, Math.PI * 1.5); glanz(c, 0.15);
}
function eiswuerfel(c) {
  eck(c, [[-1, -0.32], [0.42, -0.32], [0.42, 1], [-1, 1]]); fertig(c, lauf(c, -0.3, 1, "#c9f3ff", "#55bdf7"));
  eck(c, [[-1, -0.32], [-0.46, -0.92], [1, -0.92], [0.42, -0.32]]); fertig(c, "#fff");
  eck(c, [[0.42, -0.32], [1, -0.92], [1, 0.38], [0.42, 1]]); fertig(c, "#2f86dc");
  eck(c, [[-0.8, 0.72], [-0.8, 0.2], [-0.42, -0.12], [0, -0.12]]); c.fillStyle = "#fff"; c.fill();
}
export function sanduhr(c) {
  c.lineJoin = "round";
  c.beginPath(); c.moveTo(-0.62, -0.85); c.lineTo(0.62, -0.85); c.bezierCurveTo(0.68, -0.3, 0.14, -0.2, 0.14, 0); c.bezierCurveTo(0.14, 0.2, 0.68, 0.3, 0.62, 0.85); c.lineTo(-0.62, 0.85); c.bezierCurveTo(-0.68, 0.3, -0.14, 0.2, -0.14, 0); c.bezierCurveTo(-0.14, -0.2, -0.68, -0.3, -0.62, -0.85); c.closePath(); fertig(c, "#fff");
  c.fillStyle = "#ffab1a"; eck(c, [[-0.46, -0.5], [0.46, -0.5], [0.06, -0.06], [0.06, 0.4], [0.52, 0.8], [-0.52, 0.8], [-0.06, 0.4], [-0.06, -0.06]]); c.fill();
  for (const y of [-1.12, 0.78]) { c.beginPath(); c.rect(-0.86, y, 1.72, 0.32); fertig(c, "#1f6fd6"); }
}
function mauer(c) {
  for (const [y, xs] of [[-0.95, [-1, 0.1, 1]], [-0.32, [-1, -0.35, 0.55, 1]], [0.31, [-1, 0.1, 1]]]) for (let i = 1; i < xs.length; i++) {
    c.beginPath(); c.rect(xs[i - 1], y, xs[i] - xs[i - 1], 0.63); fertig(c, i % 2 ? "#2f8fe8" : "#1c62c4");
    c.beginPath(); c.moveTo(xs[i - 1] + 0.16, y + 0.17); c.lineTo(xs[i] - 0.17, y + 0.17); glanz(c, 0.11, 0.75);
  }
}
/** Portal: schräg stehendes Oval mit Strudel */
const oval = (c, x, y, col, hell) => {
  c.save(); c.translate(x, y); c.rotate(0.2); c.beginPath(); c.ellipse(0, 0, 0.46, 0.86, 0, 0, TAU); c.fillStyle = "#1a1440"; c.fill(); band(c, 0.24, col);
  c.beginPath(); for (let i = 0; i <= 26; i++) { const w = i * 0.38, r = 0.04 + i * 0.024; c.lineTo(Math.cos(w) * r * 0.48, Math.sin(w) * r); } c.lineWidth = 0.13; c.strokeStyle = hell; c.stroke(); c.restore();
};
const boe = (c, y, x0, x1, q, w) => { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.arc(x1, y - q, Math.abs(q), q > 0 ? Math.PI / 2 : -Math.PI / 2, q > 0 ? -Math.PI * 0.75 : Math.PI * 0.75, q > 0); band(c, w, "#fff"); };

const DINGE = {
  fire(c) { c.save(); c.translate(-0.06, 0.98); c.scale(1.42, 1.44); flamme(c); c.restore(); ball(c, 0, 0.62, 0.44); },
  boot(c) { c.save(); c.translate(-0.08, 0.02); c.scale(1.42, 1.5); schuh(c, "#fff", "#cfd6ee", "#ff5a1f"); c.restore(); },
  spin(c) {
    ball(c, 0, 0.24, 0.72);
    c.beginPath(); c.arc(0, 0.24, 1.08, Math.PI * 1.02, Math.PI * 1.72); band(c, 0.28, "#ff4a1c"); pfeil(c, 0.84, -0.3, 1.12, 0.46, "#ff4a1c");
  },
  goal(c) {
    c.beginPath(); c.rect(-1.08, -0.2, 2.16, 1.1); c.fillStyle = "#43306e"; c.fill();
    c.beginPath(); for (const x of [-0.6, 0, 0.6]) { c.moveTo(x, -0.2); c.lineTo(x, 0.9); } for (const y of [0.2, 0.6]) { c.moveTo(-1, y); c.lineTo(1, y); } c.lineWidth = 0.09; c.strokeStyle = "#b9b2e8"; c.stroke();
    c.beginPath(); c.moveTo(-1.08, 0.92); c.lineTo(-1.08, -0.2); c.lineTo(1.08, -0.2); c.lineTo(1.08, 0.92); band(c, 0.26, "#fff");
    pfeil(c, 0, -0.42, -Math.PI / 2, 0.82, "#ff3d1c");
  },
  wall: mauer,
  bubble(c) {
    circ(c, 0, 0, 1.16); c.fillStyle = "#8fdcff"; c.fill(); band(c, 0.3, "#fff"); kopf(c, 0, 0.16, 0.56);
    c.beginPath(); c.arc(0, 0, 0.84, Math.PI * 1.06, Math.PI * 1.42); glanz(c, 0.2, 1); c.beginPath(); c.arc(0, 0, 0.84, Math.PI * 1.54, Math.PI * 1.57); glanz(c, 0.2, 1);
  },
  clone(c) {
    kopf(c, 0.62, -0.34, 0.62, "#5cc6ff", "#1450b8"); c.save(); circ(c, 0.62, -0.34, 0.56); c.clip(); c.fillStyle = "rgba(255,255,255,.55)"; for (let y = -0.8; y < 0.3; y += 0.3) c.fillRect(0, y, 1.3, 0.1); c.restore();
    kopf(c, -0.46, 0.3, 0.72);
  },
  time: sanduhr,
  wings(c) { c.save(); c.translate(-0.28, 0.02); c.rotate(0.3); c.scale(1.08, 1.08); fluegel(c); c.restore(); c.save(); c.translate(0.2, 0.3); c.scale(0.92, 0.92); schuh(c, "#ffe04a", "#ffab1f"); c.restore(); },
  head(c) { pfeil(c, -1, 0, Math.PI, 0.64, "#ffd02b"); pfeil(c, 1, 0, 0, 0.64, "#ffd02b"); kopf(c, 0, 0, 0.74); },
  magnet(c) { c.save(); c.rotate(0.38); hufeisen(c); c.restore(); },
  mini(c) { pfeil(c, -0.98, 0, 0, 0.56, "#ff6ad5"); pfeil(c, 0.98, 0, Math.PI, 0.56, "#ff6ad5"); kopf(c, 0, 0, 0.5); },
  ice(c) { c.scale(0.88, 0.88); eiswuerfel(c); },
  quake(c) {
    c.scale(0.8, 0.8); // Rasenblock mit breitem, glühendem Riss, eine Hälfte ist hochgesprungen
    eck(c, [[-0.5, -0.1], [0.5, -0.1], [0.4, 1], [-0.4, 1]]); c.fillStyle = "#ffc32e"; c.fill();
    for (const [y, erde, pts] of [[0.16, "#b9733d", [[-1.2, 0], [-0.32, 0], [-0.06, 0.34], [-0.4, 0.62], [-0.14, 0.9], [-1.12, 0.9]]], [-0.12, "#a5612f", [[1.2, 0], [0.18, 0], [0.42, 0.34], [0.1, 0.62], [0.34, 1.1], [1.12, 1.1]]]]) {
      const [x0, x1] = [pts[0][0], pts[1][0]];
      c.save(); c.translate(0, y); eck(c, pts); fertig(c, erde); eck(c, [[x0 * 1.04, -0.34], [x1, -0.34], [x1 * 0.9, 0.1], [x0 * 1.04, 0.1]]); fertig(c, "#5fdc62"); c.restore();
    }
    for (const [x, y, r] of [[-0.46, -0.78, 0.26], [0.28, -0.98, 0.3]]) { eck(c, [[x - r, y + r * 0.5], [x - r * 0.5, y - r * 0.8], [x + r * 0.7, y - r * 0.6], [x + r, y + r * 0.5], [x, y + r]]); fertig(c, "#d99a5c"); }
  },
  float(c) {
    c.save(); c.rotate(-0.32); c.beginPath(); c.ellipse(0, 0, 1.22, 0.4, 0, Math.PI, TAU); band(c, 0.2, "#ffd24a"); c.restore();
    circ(c, 0, 0, 0.7); fertig(c, lauf(c, -0.7, 0.7, "#f3b3ff", "#c25cf0")); c.beginPath(); c.arc(0, 0, 0.46, Math.PI * 1.05, Math.PI * 1.5); glanz(c, 0.15);
    c.save(); c.rotate(-0.32); c.beginPath(); c.ellipse(0, 0, 1.22, 0.4, 0, -0.1, Math.PI + 0.1); band(c, 0.2, "#ffd24a"); c.restore();
  },
  wind(c) { boe(c, 0.02, -1.02, 0.45, 0.42, 0.32); boe(c, 0.56, -0.6, 0.5, -0.3, 0.28); },
  super(c) { eck(c, [[-0.18, -1.2], [0.72, -1.2], [0.32, -0.34], [0.86, -0.34], [-0.44, 1.2], [-0.12, 0.2], [-0.72, 0.2]]); fertig(c, lauf(c, -1.1, 1.1, "#fffbd0", "#ffe03a", "#ffb400"), 0.16); },
  portal(c) { oval(c, -0.76, 0.3, "#ff8a2b", "#ffd9a8"); oval(c, 0.76, -0.3, "#3fb8ff", "#c9f2ff"); },
};
// Zeichen der Abzeichen: dieselbe Sache als weiße Silhouette mit höchstens einer zweiten Farbe, lesbar ab 20 Pixeln.
// Was hier fehlt, ist als Gegenstand schon einfach genug
const weiss = (c, path) => { c.beginPath(); path(); fertig(c, "#fff", 0.2); };
const gesicht = (c, x, y, r, col = HAUT) => {
  circ(c, x, y, r); fertig(c, col, 0.2); c.fillStyle = INK; for (const d of [-0.36, 0.36]) { c.beginPath(); c.ellipse(x + d * r, y - r * 0.02, r * 0.17, r * 0.27, 0, 0, TAU); c.fill(); }
};
const ZEICHEN = {
  fire(c) { c.translate(-0.05, 0.86); c.scale(1.25, 1.2); flamme(c); },
  boot(c) { c.scale(1.02, 1.18); schuh(c, "#fff", "#fff", "#ffd36b"); },
  spin(c) { c.scale(0.9, 0.9); weiss(c, () => c.arc(0, 0, 0.42, 0, TAU)); c.beginPath(); c.arc(0, 0, 0.86, Math.PI * 0.75, Math.PI * 1.86); band(c, 0.26, "#fff"); pfeil(c, 0.84, -0.1, 1.5, 0.46, "#fff"); },
  goal(c) { c.beginPath(); c.moveTo(-0.92, 0.86); c.lineTo(-0.92, -0.3); c.lineTo(0.92, -0.3); c.lineTo(0.92, 0.86); band(c, 0.24, "#fff"); pfeil(c, 0, -0.1, -Math.PI / 2, 0.86, "#ffd36b"); },
  wall(c) { for (const [x, y, w] of [[-0.9, -0.72, 1.06], [0.16, -0.72, 0.74], [-0.9, 0, 0.74], [-0.16, 0, 1.06]]) weiss(c, () => c.rect(x, y, w, 0.72)); },
  bubble(c) { circ(c, 0, 0, 0.8); fertig(c, "#c4f0ff", 0.2); c.beginPath(); c.arc(0, 0, 0.5, Math.PI * 0.95, Math.PI * 1.5); glanz(c, 0.26, 1); circ(c, 0.34, 0.32, 0.13); c.fillStyle = "#fff"; c.fill(); },
  clone(c) { gesicht(c, 0.44, -0.28, 0.54, "#8fdcff"); gesicht(c, -0.32, 0.2, 0.64); },
  wings(c) { c.translate(0.62, 0.5); c.scale(1.2, 1.2); fluegel(c); },
  head(c) { pfeil(c, -0.56, 0, Math.PI, 0.6, "#fff"); pfeil(c, 0.56, 0, 0, 0.6, "#fff"); },
  mini(c) { pfeil(c, -0.62, 0, 0, 0.6, "#fff"); pfeil(c, 0.62, 0, Math.PI, 0.6, "#fff"); },
  portal(c) { c.beginPath(); c.ellipse(0, 0, 0.56, 0.9, 0, 0, TAU); c.fillStyle = "#1a1440"; c.fill(); band(c, 0.28, "#ff8a2b"); },
};
/** Vereinfachtes Zeichen des Power-ups k für die Abzeichen */
export function zeichen(c, k) { c.save(); c.lineJoin = c.lineCap = "round"; if (ZEICHEN[k]) ZEICHEN[k](c); else { c.scale(0.86, 0.86); ding(c, k); } c.restore(); }
/** Gegenstand des Power-ups k */
export function ding(c, k) { c.save(); c.lineJoin = c.lineCap = "round"; (DINGE[k] || DINGE.super)(c); c.restore(); }
