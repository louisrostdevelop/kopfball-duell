// Rahmen "Gespenst": runder Goldrahmen mit Schnörkeln. Ein großes Gespenst hält ihn von hinten und duckt sich, ein kleines huscht.
// Einheit = r, Mitte 0/0. Der Rahmen liegt in der vorderen Ebene, die Gespenster bleiben dahinter (nur außerhalb des Rings sichtbar).
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const PI = Math.PI, RAD = PI / 180, STILL = 1.2, INNEN = 0.93, AUSSEN = 1.07;
const WEISS = ["#ffffff", "#b3b0f2", "#8583d6"], ROSA = ["#ffeaf6", "#ff9fd2", "#e4679f"];
const klemm = v => Math.min(1, Math.max(0, v)), weich = v => (v = klemm(v), v * v * (3 - 2 * v)), feder = v => (v = klemm(v), 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2);
const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
/** Weiche geschlossene Kurve durch Punkte */
function glatt(c, p) {
  const n = p.length, P = i => p[(i + n) % n]; c.beginPath(); c.moveTo(...p[0]);
  for (let i = 0; i < n; i++) { const [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  c.closePath();
}
function rand(c, wege, lw) { [["#fff", 4], [INK, 1.9]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = lw * w; wege.forEach(f => { f(); c.stroke(); }); }); }
function verlauf(c, x0, y0, x1, y1, ...f) { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((col, i) => g.addColorStop(i / (f.length - 1), col)); return g; }

// ---------- Goldrahmen ----------
/** Schnörkel: wächst bei Winkel a (Grad) aus dem Ring, läuft in Richtung dir und rollt sich ein. Liefert Punkte [x, y, Breite] */
function schnoerkel(a, dir, lang, rho, w) {
  const M = (s, h) => polar(a * RAD + dir * s / 1.05, 1.05 + h), p = [[...M(0, 0), w * 0.6], [...M(lang * 0.5, 0.04), w * 0.85]];
  for (let i = 0; i <= 16; i++) { const u = i / 16, th = -PI / 2 + u * TAU * 1.02, q = rho * (1 - u * 0.62); p.push([...M(lang + Math.cos(th) * q, rho + Math.sin(th) * q), w * (1 - u * 0.35)]); }
  return p;
}
function schnoerkelMalen(c, liste, gold, lw) {
  [["#fff", lw * 4], [INK, lw * 1.9], [gold, 0]].forEach(([col, mehr]) => liste.forEach(p => {
    c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.strokeStyle = col; c.lineWidth = p[2][2] * 2 + mehr; c.stroke(); const e = p[p.length - 1]; circ(c, e[0], e[1], e[2] * 1.7 + mehr / 2); c.fillStyle = col; c.fill();
  }));
  c.beginPath(); liste.forEach(p => p.slice(2, 11).forEach((q, i) => c[i ? "lineTo" : "moveTo"](q[0] - 0.012, q[1] - 0.014))); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 0.024; c.stroke();
}
function leiste(c, gold, lw) {
  const m = (INNEN + AUSSEN) / 2, b = AUSSEN - INNEN, ring = (R, col, w) => { circ(c, 0, 0, R); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  ring(m, INK, b + lw * 1.9); ring(m, gold, b); ring(m - 0.01, "#b8640a", b * 0.36);
  c.beginPath(); for (let k = 0; k < 28; k++) { const [x, y] = polar(k * TAU / 28, m - 0.01); c.moveTo(x + 0.028, y); c.arc(x, y, 0.028, 0, TAU); } c.fillStyle = "#ffe98a"; c.fill();
  c.beginPath(); c.arc(0, 0, AUSSEN - 0.022, PI * 0.95, PI * 1.72); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.024; c.stroke();
}
/** Muschel mit rosa Stein als Schmuck unten am Rahmen */
function muschel(c, y, s, lw) {
  const bl = [-2, 2, -1, 1, 0].map(k => () => { const w = k * 0.47; c.beginPath(); c.ellipse(-Math.sin(w) * s * 0.56, y + Math.cos(w) * s * 0.56, s * 0.21, s * 0.48, w, 0, TAU); }), stein = () => circ(c, 0, y, s * 0.29);
  rand(c, [...bl, stein], lw); [...bl, stein].forEach((f, i) => { f(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); c.fillStyle = ["#f09a1c", "#e08a10", "#ffc935", "#ffba22", "#ffe574", "#ff5594"][i]; c.fill(); });
  circ(c, -s * 0.09, y - s * 0.1, s * 0.09); c.fillStyle = "#fff"; c.fill();
}

// ---------- Gespenster ----------
/** Gesicht: bx Blick -1..1, art "froh" | "oh" | "zu" */
function gesicht(c, s, bx, art) {
  const oval = (x, y, a, b, col) => { c.beginPath(); c.ellipse(x * s, y * s, a * s, b * s, 0, 0, TAU); c.fillStyle = col; c.fill(); };
  [-1, 1].forEach(d => {
    oval(d * 0.76 + bx * 0.08, 0.3, 0.17, 0.11, "rgba(255,90,145,.6)");
    if (art === "zu") { c.beginPath(); c.arc((d * 0.42 + bx * 0.12) * s, 0.05 * s, s * 0.2, PI, 0); c.strokeStyle = INK; c.lineWidth = s * 0.11; c.stroke(); return; }
    oval(d * 0.42 + bx * 0.12, 0, 0.22, 0.3, INK); oval(d * 0.42 + bx * 0.17 - 0.06, -0.11, 0.095, 0.11, "#fff");
  });
  if (art === "oh") oval(bx * 0.12, 0.4, 0.12, 0.14, "#8a2a62"); else { c.beginPath(); c.arc(bx * 0.12 * s, 0.24 * s, 0.21 * s, 0.05 * PI, 0.95 * PI); c.closePath(); c.fillStyle = "#8a2a62"; c.fill(); }
}
/** Umriss des großen Gespensts als [Winkel, Radius]: Schulter links, Kopf, Schulter rechts, verwehender Saum */
const TUCH = [[-166, 0.96], [-163, 1.12], [-152, 1.24], [-137, 1.25], [-122, 1.18], [-113, 1.33], [-103, 1.46], [-90, 1.5], [-77, 1.46], [-67, 1.33], [-58, 1.18], [-43, 1.25], [-24, 1.27], [-4, 1.23], [12, 1.24], [25, 1.36], [35, 1.54], [38, 1.3], [48, 1.2], [54, 0.98], [0, 0.9], [-90, 0.9]];
function grosses(c, e, blick, art, t, lw) {
  const punkte = TUCH.map(([a, R], i) => { const [x, y] = polar(a * RAD, R + (i > 12 && i < 19 ? Math.sin(t * 2.6 - i * 0.7) * 0.035 : 0)), k = i > 3 && i < 12 ? 1 : i < 20 ? 0.15 : 0; return [x, y + (1 - e) * 0.44 * k]; }), tuch = () => glatt(c, punkte);
  rand(c, [tuch], lw); tuch(); c.fillStyle = verlauf(c, -0.7, -1.4, 1.2, 0.5, WEISS[0], WEISS[0], WEISS[1]); c.fill();
  c.strokeStyle = WEISS[2]; c.lineWidth = 0.05; c.beginPath(); [...(e > 0.9 ? [[-121, 1.1, -134, 1.17], [-59, 1.1, -46, 1.17]] : []), [-10, 1.14, 25, 1.26], [16, 1.12, 40, 1.15]].forEach(([a, R, b, Q]) => { c.moveTo(...polar(a * RAD, R)); c.quadraticCurveTo(...polar((a + b) / 2 * RAD, (R + Q) / 2 - 0.02), ...polar(b * RAD, Q)); }); c.stroke();
  c.save(); c.translate(0, -1.295 + (1 - e) * 0.44); gesicht(c, 0.36, blick, art); c.restore();
}
/** Kleines Gespenst, ganz zu sehen: g Größe, dreh = Neigung */
function kleines(c, x, y, g, dreh, blick, art, t, lw) {
  c.save(); c.translate(x, y); c.rotate(dreh); c.scale(g, g); const s = Math.sin(t * 7) * 0.035;
  const p = () => glatt(c, [[0, -0.23], [0.15, -0.17], [0.2, 0], [0.24, 0.05], [0.19, 0.09], [0.17 + s, 0.21], [0.08 + s, 0.16], [s, 0.24], [-0.08 + s, 0.16], [-0.17 + s, 0.21], [-0.19, 0.09], [-0.24, 0.05], [-0.2, 0], [-0.15, -0.17]]);
  rand(c, [p], lw / g); p(); c.fillStyle = verlauf(c, -0.15, -0.2, 0.15, 0.25, ...ROSA.slice(0, 2)); c.fill(); c.translate(0, -0.05); gesicht(c, 0.2, blick, art); c.restore();
}
/** Hand von hinten über den Goldrand: runder Handrücken, drei Finger */
function hand(c, a, col, lw) {
  c.save(); c.rotate(a * RAD); const finger = () => { c.beginPath(); [-0.1, 0, 0.1].forEach(o => { c.moveTo(1.13, o * 0.8); c.lineTo(0.96 - (o ? 0 : 0.02), o); }); };
  [["#fff", lw * 4], [INK, lw * 1.9]].forEach(([f, m]) => { finger(); c.strokeStyle = f; c.lineWidth = 0.09 + m; c.stroke(); c.beginPath(); c.ellipse(1.14, 0, 0.09, 0.135, 0, 0, TAU); c.lineWidth = m; c.stroke(); });
  c.fillStyle = col; c.beginPath(); c.ellipse(1.14, 0, 0.09, 0.135, 0, 0, TAU); c.fill(); finger(); c.strokeStyle = col; c.lineWidth = 0.09; c.stroke(); c.restore();
}

const umarmung = {
  idee: "Ein großes Gespenst hält den Goldrahmen von hinten und duckt sich dahinter, ein kleines rosa huscht hervor",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const c = ctx, tt = t ?? STILL, lw = lw0 / r; c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
    if (layer === "back") { circ(c, 0, 0, 0.99); c.fillStyle = "#6a5bc4"; c.fill(); c.restore(); return; }
    // Takt groß: gucken, erschrecken, ducken, wieder hoch. Klein: an wechselnden Stellen heraus und zurück
    const u = tt % 4.8, e = u < 3.2 ? 1 : u < 3.45 ? 1 - weich((u - 3.2) / 0.25) : u < 4.1 ? 0 : feder((u - 4.1) / 0.5), v = tt + 0.9, i = Math.floor(v / 3.2), z = v - i * 3.2, k = z < 0.5 ? feder(z / 0.5) : 1 - weich((z - 2.5) / 0.3);
    const gold = verlauf(c, -1.1, -1.1, 1.1, 1.1, "#fff3a0", "#ffd137", "#f2a51d", "#c97608");
    c.save(); c.beginPath(); c.rect(-2, -2, 4, 4); c.arc(0, 0, 1.0, 0, TAU, true); c.clip("evenodd"); circ(c, 0, 0, (INNEN + AUSSEN) / 2); c.strokeStyle = "#fff"; c.lineWidth = AUSSEN - INNEN + lw * 4; c.stroke();
    grosses(c, e, u < 3 ? Math.sin(klemm((u - 0.4) / 2.2) * TAU) : 0, u > 2.8 && u < 3.5 ? "oh" : u > 1.4 && u < 1.56 ? "zu" : "froh", tt, lw);
    if (k > 0.05) { const a = [163, 150, 178][i % 3] + Math.sin(z * 2.4) * 5; kleines(c, ...polar(a * RAD, 0.95 + 0.39 * k), 0.5 + 0.38 * k, Math.sin(z * 4) * 0.12 - 0.12, Math.sin(z * 2.6), z > 2.35 ? "oh" : "froh", tt, lw); }
    c.restore();
    schnoerkelMalen(c, [schnoerkel(90, 1, 0.6, 0.15, 0.045), schnoerkel(90, -1, 0.6, 0.15, 0.045)], gold, lw); leiste(c, gold, lw); muschel(c, 1.02, 0.44, lw);
    const winkt = u > 1.7 && u < 2.7 ? Math.max(0, Math.sin(tt * 9)) * 5 : 0; hand(c, -150 - (1 - e) * 4, "#fff", lw); hand(c, -30 + (1 - e) * 4 - winkt, "#e6e4ff", lw);
    c.restore();
  },
};

export const varianten = [umarmung];
