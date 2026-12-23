// Rahmen "Liane": gedrehte Liane als Ring, Fensterblätter, darauf klettert ein Chamäleon, dessen Farbe wandert.
// Einheit = r, Mitte 0/0. Das Chamäleon entsteht in Bogen-Koordinaten: s entlang des Rings, h nach außen.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, RAD = PI / 180, STILL = 1.5, A0 = -86 * RAD, R0 = 1.07;
const HAUT = ["#7be03a", "#ffc21f", "#ff6a9c", "#2fcbe6"], BRAUN = "#b06a35", MOOS = "#3fae4c";
const weich = v => (v = Math.min(1, Math.max(0, v)), v * v * (3 - 2 * v));
const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], M = (s, h) => polar(A0 + s / R0, R0 + h);
const mix = (a, b, k) => "#" + [1, 3, 5].map(i => { const p = parseInt(a.substr(i, 2), 16), q = parseInt(b.substr(i, 2), 16); return Math.round(p + (q - p) * k).toString(16).padStart(2, "0"); }).join("");
/** Weiche geschlossene Kurve durch Punkte */
function glatt(c, p) {
  const n = p.length, P = i => p[(i + n) % n]; c.beginPath(); c.moveTo(...p[0]);
  for (let i = 0; i < n; i++) { const [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  c.closePath();
}
/** Mehrere Formen mit gemeinsamem Sticker-Rand und gemeinsamer Kontur */
function rand(c, wege, lw) { [["#fff", 4], [INK, 1.9]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = lw * w; wege.forEach(f => { f(); c.stroke(); }); }); }
const linie = (c, col, w, ...p) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };

// ---------- Dschungel ----------
/** Fensterblatt, Stiel bei 0/0, Spitze bei x = 1: je Seite drei Finger mit Kerben */
const HALB = [[0.02, 0.36, -0.12, 0.3], [0.3, 0.5, 0.1, 0.56], [0.36, 0.2], [0.62, 0.44, 0.42, 0.56], [0.62, 0.15], [0.86, 0.25, 0.74, 0.42], [1, 0, 0.98, 0.12]];
function blattPfad(c) {
  const q = (p, s) => (p.length > 2 ? c.quadraticCurveTo(p[2], p[3] * s, p[0], p[1] * s) : c.lineTo(p[0], p[1] * s));
  c.beginPath(); [-1, 1].forEach(s => { c.moveTo(0, 0); HALB.forEach(p => q(p, s)); c.lineTo(0.5, 0); });
}
/** Blätter [Winkel, Radius, Drehung, Länge, Farbe] */
function blaetter(c, liste, t, lw) {
  const je = fn => liste.forEach(([a, R, dreh, len, col], i) => { c.save(); c.translate(...polar(a * RAD, R)); c.rotate((a + dreh) * RAD + Math.sin(t * 1.5 + i * 1.7) * 0.06); c.scale(len, len); blattPfad(c); fn(col, lw / len); c.restore(); });
  je((col, w) => { c.strokeStyle = "#fff"; c.lineWidth = w * 4; c.stroke(); });
  je((col, w) => {
    c.strokeStyle = INK; c.lineWidth = w * 1.9; c.stroke(); c.fillStyle = col; c.fill();
    c.save(); c.clip(); c.fillStyle = shade(col, -0.26); c.fillRect(-0.2, 0, 1.3, 0.7); c.restore(); linie(c, shade(col, 0.55), 0.06, [0.05, 0], [0.8, 0]);
  });
}
/** Liane in voller Rahmenbreite: brauner Ring, um den sich ein grüner Trieb windet */
function liane(c, lw) {
  const n = 14, b = 0.1, ring = (R, col, w) => { circ(c, 0, 0, R); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const winde = (da, h0, h1, col, w) => { c.beginPath(); for (let k = 0; k < n; k++) { const a = (k + da) * TAU / n; c.moveTo(...polar(a, 1.045 + h0)); c.bezierCurveTo(...polar(a + 0.02, 1.045), ...polar(a + 0.17, 1.045), ...polar(a + 0.2, 1.045 + h1)); } c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  ring(1.045, "#fff", b * 2 + lw * 4); ring(1.045, INK, b * 2 + lw * 1.9); ring(1.045, BRAUN, b * 2); ring(1.0, shade(BRAUN, -0.3), 0.06);
  c.lineCap = "butt"; winde(0, -b, b, INK, 0.15 + lw * 1.2); winde(0, -b, b, MOOS, 0.15); winde(-0.05, -0.02, b * 0.9, shade(MOOS, 0.4), 0.045); c.lineCap = "round";
}
function bluete(c, a, s, lw) {
  const [x, y] = polar(a * RAD, 1.06), w = [0, 1, 2, 3, 4].map(k => () => circ(c, x + Math.cos(k * TAU / 5 - 0.3) * s * 0.62, y + Math.sin(k * TAU / 5 - 0.3) * s * 0.62, s * 0.46));
  rand(c, w, lw * 0.9); c.fillStyle = "#ff5f9e"; w.forEach(f => { f(); c.fill(); }); circ(c, x, y, s * 0.36); c.fillStyle = "#ffe266"; c.fill();
}

// ---------- Chamäleon ----------
/** Farbe an Stelle q (0 Kopf .. 1 Schwanz): alle 3 s wandert die nächste Farbe vom Kopf zum Schwanz */
function haut(t, q) { const u = t / 3, i = Math.floor(u); return mix(HAUT[i % 4], HAUT[(i + 1) % 4], weich(((u - i - 0.35) / 0.6 * 1.45 - q) / 0.45)); }
function hautVerlauf(c, t, von, bis) {
  if (!c.createConicGradient) return haut(t, 0.3);
  const g = c.createConicGradient(von, 0, 0); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10 * (bis - von) / TAU, haut(t, 1 - i / 10)); return g;
}
/** Ringelschwanz: läuft der Liane nach und rollt sich ein, der Wert dreht die Spitze */
function schwanzPunkte(drall) {
  const p = [], sm = -3.2, rho = 0.225; for (let i = 0; i < 9; i++) { const u = i / 9; p.push([-1.7 + (sm + 1.7) * u, 0.09 - 0.13 * weich(u), 0.115 - 0.05 * u]); }
  for (let i = 0; i <= 26; i++) { const u = i / 26, th = -PI / 2 - u * (TAU * 1.12 + drall), q = rho * (1 - u * 0.66); p.push([sm + Math.cos(th) * q, -0.04 + rho + Math.sin(th) * q, 0.065 - u * 0.025]); }
  return [...p.map(([s, h, w], i) => rechts(p, i, w)), ...p.map(([s, h, w], i) => rechts(p, i, -w)).reverse()].map(q => M(...q));
}
function rechts(p, i, w) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y); return [p[i][0] - y / d * w, p[i][1] + x / d * w]; }
/** Bein mit Zangenfuß, der die Liane umgreift; vor = Knie nach vorn/hinten */
function bein(c, s, vor, col, lw) {
  const fuss = [s, 0], zug = (f, w) => { linie(c, f, 0.12 + w, M(s - vor, 0.15), M(s + vor * 0.5, 0.09), M(...fuss)); [-1, 1].forEach(d => { c.beginPath(); c.moveTo(...M(...fuss)); c.quadraticCurveTo(...M(s + d * 0.13, -0.01), ...M(s + d * 0.1, -0.125)); c.strokeStyle = f; c.lineWidth = 0.082 + w; c.stroke(); }); };
  zug(INK, lw * 1.8); zug(col, 0);
}
function auge(c, x, y, s, t, col, lw) {
  const u = t * 0.9 + 1.3, i = Math.floor(u), w = j => Math.sin(j * 2.4 + 1.3) * 2.6, k = weich((u - i) * 5), a = w(i) * (1 - k) + w(i + 1) * k, rund = (dx, dy, q, f, l) => { circ(c, x + dx * s, y + dy * s, s * q); c.fillStyle = f; c.fill(); if (l) { c.strokeStyle = INK; c.lineWidth = lw * l; c.stroke(); } };
  rund(0, 0, 1, shade(col, -0.2), 1); rund(-0.06, -0.08, 0.84, shade(col, 0.4));
  if (t % 4.3 > 4.14) { c.beginPath(); c.arc(x, y - s * 0.1, s * 0.5, 0.1 * PI, 0.9 * PI); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); return; }
  const px = Math.cos(a) * 0.24, py = Math.sin(a) * 0.24; rund(0, 0, 0.68, "#fff", 0.6); rund(px, py, 0.42, INK); rund(px - 0.13, py - 0.15, 0.16, "#fff");
}

const RUECKEN = [[-1.95, 0.13], [-1.6, 0.21], [-1.1, 0.27], [-0.6, 0.27], [-0.22, 0.23], [-0.06, 0.31], [0.08, 0.405], [0.2, 0.39], [0.36, 0.32], [0.54, 0.24], [0.68, 0.15]];
const BAUCH = [[0.7, 0.05], [0.58, -0.05], [0.34, -0.09], [0.1, -0.07], [-0.12, 0], [-0.6, 0.0], [-1.1, 0.0], [-1.6, 0.01], [-1.95, 0.03]];
const chamaeleon = {
  idee: "Ein Chamäleon klettert auf der gedrehten Liane, die neue Farbe wandert vom Kopf bis in den Ringelschwanz",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const c = ctx, tt = t ?? STILL, lw = lw0 / r; c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
    if (layer === "back") blaetter(c, [[64, 1.06, -26, 0.45, "#1c9c57"], [-20, 1.06, -20, 0.46, "#1c9c57"], [14, 0.98, 6, 0.6, "#43cf5e"]], tt, lw);
    else {
      const atem = Math.sin(tt * 2) * 0.012, ende = schwanzPunkte(Math.sin(tt * 1.6) * 0.45), leib = () => glatt(c, [...RUECKEN.map(([s, h], i) => M(s, h + (i > 0 && i < 5 ? atem : 0))), ...BAUCH.map(p => M(...p))]);
      const sw = () => { c.beginPath(); ende.forEach(q => c.lineTo(...q)); c.closePath(); }, loch = () => circ(c, ...M(-3.2, 0.185), 0.2), kamm = [0, 1, 2, 3, 4, 5, 6].map(i => () => circ(c, ...M(-1.62 + i * 0.22, 0.225 + Math.sin((i + 0.7) / 7.4 * PI) * 0.05 + atem), 0.075));
      liane(c, lw); bluete(c, 41, 0.15 + 0.02 * Math.sin(tt * 2.1), lw);
      rand(c, [sw, ...kamm, leib], lw); loch(); c.fillStyle = "#14533f"; c.fill(); sw(); c.strokeStyle = INK; c.lineWidth = lw * 1.5; c.stroke();
      const farbe = hautVerlauf(c, tt, A0 - 3.4, A0 + 0.7); kamm.forEach(k => { k(); c.fillStyle = farbe; c.fill(); c.fillStyle = "rgba(10,30,60,.32)"; c.fill(); });
      [sw, leib].forEach(w => { w(); c.fillStyle = farbe; c.fill(); });
      // Rücken dunkel, Bauch hell, Tupfen und Schwanzringel
      const bogen = (s0, s1, h, col, w) => { c.beginPath(); c.arc(0, 0, R0 + h, A0 + s0 / R0, A0 + s1 / R0); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
      c.save(); leib(); c.clip(); bogen(-2, 0.02, 0.26, "rgba(10,40,60,.3)", 0.15); bogen(-1.46, 0.7, -0.03, "rgba(255,255,220,.55)", 0.12); bogen(-1.45, -0.75, 0.2, "rgba(255,255,255,.5)", 0.035);
      c.fillStyle = "rgba(255,255,255,.5)"; [-1.42, -1.12, -0.82, -0.52].forEach((s, i) => { circ(c, ...M(s, 0.115), 0.045 + (i % 2) * 0.012); c.fill(); }); c.restore();
      c.save(); sw(); c.clip(); for (let i = 0; i < 5; i++) linie(c, "rgba(10,40,60,.28)", 0.075, M(-2.05 - i * 0.24, -0.1), M(-2.05 - i * 0.24, 0.22)); c.restore();
      bein(c, -0.24, 0.05, shade(haut(tt, 0.25), 0.12), lw); bein(c, -1.42, -0.05, shade(haut(tt, 0.55), 0.12), lw);
      // Gesicht: Helmkante, Lächeln, Wange, Drehauge
      c.beginPath(); c.moveTo(...M(0.02, 0.27)); c.quadraticCurveTo(...M(0.1, 0.36), ...M(0.24, 0.335)); c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 0.04; c.stroke();
      c.beginPath(); c.moveTo(...M(0.69, 0.08)); c.bezierCurveTo(...M(0.56, 0.0), ...M(0.3, -0.06), ...M(0.12, 0.05)); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); circ(c, ...M(0.62, 0.145), lw * 0.45); c.fillStyle = INK; c.fill();
      circ(c, ...M(0.14, -0.01), 0.05); c.fillStyle = "rgba(255,80,110,.55)"; c.fill(); auge(c, ...M(0.29, 0.165), 0.165, tt, haut(tt, 0.08), lw);
    }
    c.restore();
  },
};

export const varianten = [chamaeleon];
