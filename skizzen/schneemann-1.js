// Bröckel, der Schneemann, der nie ganz zusammenhält. Entwurf 1 von 3.
// Reine Canvas-2D-Zeichnung ohne Importe. Alle Maße in Kopfradien (r = 1), Blick nach rechts; dir = -1 spiegelt.
// Der Kopf ist ein Baukasten: Eimer, Nase, Augen, Mund und Fäustling haben je eine eigene Lage (o.teile),
// damit Tor, Gegentor und Meister dieselben Teile nur woanders hinlegen.
const INK = "#0a1230", TAU = Math.PI * 2;
const F = { eimer: "#f0323f", eimerD: "#b3163a", eimerH: "#ff7d78", griff: "#ffd23f", rueb: "#ff8a1f", ruebD: "#d95a0c", ruebH: "#ffc070", hand: "#16c1c4", handD: "#0b8a9c", handH: "#8ff0e6", ast: "#7a4a2a", schnee: "#f4fbff", schatten: "#8fc3f0", gruen: "#4fc765" };
const lerp = (a, b, k) => a + (b - a) * k, sin = Math.sin, cos = Math.cos;

// Grundhaltung je Stimmung: Teil: [x, y, Drehung]
const HALTUNG = {
  "":    { eimer: [-0.1, -0.74, -0.2], nase: [0.24, 0.2, -0.03],  hand: [-0.86, -0.78, 0.5],  melt: 0.45, griff: 1 },
  happy: { eimer: [-0.5, -1.16, -0.62], nase: [0.24, 0.17, -0.12],  hand: [-1.13, -0.86, 0.1], melt: 0.35, griff: 1 },
  sad:   { eimer: [0.06, -0.62, 0.13], nase: [0.24, 0.17, 0.62],  hand: [-1.24, 0.52, 2.75],   melt: 1.15, griff: 0 },
  angry: { eimer: [0.05, -0.68, 0.1], nase: [0.24, 0.19, 0.0],  hand: [-1.3, -0.5, -0.25],   melt: 0.3, griff: 0 },
};

/** o: { dir, mood: "" | happy | sad | angry, blink, t, teile?, hut? } */
export function drawKopf(ctx, x, y, r, o = {}) {
  const mood = o.mood || "", t = o.t || 0, H = HALTUNG[mood] || HALTUNG[""], T = o.teile || {};
  const L = { ...H, ...T }, lw = Math.max(1.7, r * 0.08) / r, klein = r < 17;
  const w = sin(t * 3.2), lose = sin(t * 3.2 + 0.9);          // Wackeln: erst der Kopf, dann schleppen die Teile nach
  const zit = mood === "angry" ? sin(t * 17) * 0.012 : 0;
  const c = ctx; c.save(); c.translate(x, y); c.scale(r * (o.dir || 1), r); c.lineJoin = c.lineCap = "round";
  if (T.kopfA) c.rotate(T.kopfA);
  const q = 1 + w * 0.012 + (T.quetsch || 0);
  const A = { c, lw, klein, mood, t, blink: o.blink, L, q, w };
  const an = (p, extra, fn) => { if (!p) return; c.save(); c.translate(p[0], p[1]); c.rotate(p[2] + extra); if (p[3]) c.scale(p[3], p[3]); fn(); c.restore(); };
  // Zwei Durchgänge: erst der weiße Sticker-Rand aller Teile, dann die Teile selbst
  for (const weiss of [true, false]) {
    A.weiss = weiss;
    if (L.hand && !L.ohneArm) arm(A, L.hand, L.schulter);
    if (!L.ohneKopf) { schopf(A); c.save(); c.scale(q, 2 - q); kopf(A); c.restore(); }
    if (!L.ohneKopf && !weiss) { c.save(); c.scale(q, 2 - q); gesicht(A); c.restore(); }
    an(L.eimer, lose * 0.035 + zit, () => (o.hut === "pokal" ? pokal(A) : eimer(A)));
    an(L.nase, lose * 0.03 + zit, () => karotte(A));
    an(L.hand, w * 0.05, () => faust(A, L.griff));
  }
  if (L.melt > 0.8 && !L.ohneKopf) tropfen(A);
  c.restore();
}

// ---------- Werkzeug ----------
/** Form zeichnen; im weißen Durchgang nur den Sticker-Rand */
function teil(A, pfad, farbe, k = 1) {
  const c = A.c; c.beginPath(); pfad(c);
  if (A.weiss) { c.lineWidth = A.lw * 3.1; c.strokeStyle = "#fff"; c.stroke(); return; }
  c.fillStyle = farbe; c.fill(); c.lineWidth = A.lw * k; c.strokeStyle = INK; c.stroke();
}
const innen = (A, pfad, fn) => { if (A.weiss) return; const c = A.c; c.save(); c.beginPath(); pfad(c); c.clip(); fn(c); c.restore(); };
const linie = (c, pts, w, col) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fleck = (c, x, y, a, b, w, col) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); c.fillStyle = col; c.fill(); };

// ---------- Schneekopf ----------
/** Umriss: runde Kugel, von Hand geklopft; unten hinten laufen Schmelz-Nasen heraus */
function umriss(melt, t) {
  return c => {
    for (let i = 0; i <= 120; i++) {
      const a = i / 120 * TAU;
      let q = 1 + 0.012 * sin(a * 5 + 1) + 0.01 * sin(a * 3);
      for (const [wo, br, h, p] of [[1.92, 0.1, 0.17, 0], [2.32, 0.085, 0.27, 1.7], [1.2, 0.09, 0.13, 3.1], [2.72, 0.08, 0.1, 4.4]]) { const d = (a - wo) / br; q += h * melt * (0.85 + 0.15 * sin(t * 1.6 + p)) * Math.exp(-d * d * d * d); }
      const x = cos(a) * q, y = sin(a) * q; if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath();
  };
}
function kopf(A) {
  const c = A.c, U = umriss(A.L.melt, A.t);
  let g = "#fff";
  if (!A.weiss) { g = c.createRadialGradient(0.28, -0.3, 0.1, 0.05, -0.05, 1.18); g.addColorStop(0, "#ffffff"); g.addColorStop(0.55, "#eef8ff"); g.addColorStop(0.8, "#c6e3fb"); g.addColorStop(1, "#86b9ec"); }
  teil(A, U, g);
  innen(A, U, () => {
    // Schattensichel hinten unten, geklopfte Dellen, Glitzer
    c.beginPath(); c.arc(0, 0, 1.4, 0, TAU); c.arc(0.17, -0.15, 1.02, 0, TAU, true); c.fillStyle = "rgba(92,150,220,.5)"; c.fill();
    if (A.klein) return;
    for (const [x, y, s, a] of [[-0.66, 0.1, 0.13, 1.2], [-0.4, 0.66, 0.12, 0.3], [-0.72, -0.24, 0.08, 1.7]]) { c.beginPath(); c.arc(x, y, s, a, a + 2.3); c.lineWidth = 0.045; c.strokeStyle = "rgba(92,150,220,.65)"; c.stroke(); }
    for (const [x, y, s, p] of [[-0.5, -0.02, 0.07, 0], [0.72, 0.42, 0.055, 2], [-0.14, 0.8, 0.06, 4]]) glitzer(c, x, y, s * (0.8 + 0.35 * sin(A.t * 2 + p)), "#fff");
  });
  if (!A.weiss) { c.beginPath(); U(c); c.lineWidth = A.lw; c.strokeStyle = INK; c.stroke(); }
}
function glitzer(c, x, y, s, col) { c.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? s * 0.28 : s, a = k * Math.PI / 4; c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); }
/** Unter dem Eimer: ein einzelner grüner Schopf. Man sieht ihn erst, wenn er grüßt */
function schopf(A) {
  if (A.L.eimer && A.mood !== "happy" && !A.L.nackt) return;
  const s = sin(A.t * 5) * 0.07;
  for (const [a, h] of [[-0.75, 0.36], [0.8, 0.38], [0.03, 0.54]]) teil(A, c => { const ex = 0.12 + sin(a + s) * h, ey = -0.95 - cos(a + s) * h, nx = cos(a) * 0.17, ny = sin(a) * 0.17; c.moveTo(0.12, -0.9); c.quadraticCurveTo(0.12 + sin(a) * h * 0.4 - nx, -0.95 - cos(a) * h * 0.5 - ny, ex, ey); c.quadraticCurveTo(0.12 + sin(a) * h * 0.6 + nx, -0.95 - cos(a) * h * 0.5 + ny, 0.12, -0.9); c.closePath(); }, F.gruen, 0.7);
}
function tropfen(A) {
  const c = A.c;
  for (const [x, p, y0] of [[-0.68, 0, 1.0], [-0.34, 0.55, 1.18]]) {
    const k = (A.t * 0.55 + p) % 1, y = y0 + k * k * 0.42, s = 0.085 * Math.min(1, k * 4);
    if (s < 0.02) continue;
    c.beginPath(); c.moveTo(x, y - s * 1.7); c.quadraticCurveTo(x + s * 1.5, y + s, x, y + s); c.quadraticCurveTo(x - s * 1.5, y + s, x, y - s * 1.7);
    c.lineWidth = A.lw * 1.6; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = A.lw * 0.8; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#8fd6ff"; c.fill();
  }
}

// ---------- Gesicht ----------
function gesicht(A) {
  const { c, mood, L, lw, klein } = A, D = L.gesicht || {};
  const au = D.auge1 || [-0.2, -0.13], av = D.auge2 || [0.5, -0.17], mu = D.mund || [0.18, 0.56];
  // kalte Backen
  if (!D.leer) for (const x of [-0.42, 0.72]) fleck(c, x, 0.27, 0.15, 0.1, 0, mood === "angry" ? "rgba(255,70,90,.62)" : "rgba(255,120,150,.5)");
  // Schatten der Nase
  if (L.nase && !L.nase[4]) { c.save(); c.beginPath(); c.arc(0, 0, 0.95, 0, TAU); c.clip(); c.translate(L.nase[0], L.nase[1] + 0.13); c.rotate(L.nase[2] + 0.12); fleck(c, 0.4, 0, 0.5, 0.14, 0, "rgba(80,135,210,.45)"); c.restore(); }
  if (!D.leer) { auge(A, au[0], au[1], 0.235, -1); auge(A, av[0], av[1], 0.195, 1); }
  if (!D.leer) mund(A, mu[0], mu[1]);
}
/** Augen: zwei Kohlen, nicht ganz gleich groß. Lider sind Schnee, Brauen sind Zweige */
function auge(A, x, y, s, seite) {
  const { c, mood, lw, klein } = A;
  if (A.L.zwinker === seite || (mood === "happy" && !A.L.offen)) { c.beginPath(); c.arc(x, y + s * 0.42, s * 0.82, Math.PI * 1.12, Math.PI * 1.88); c.lineWidth = lw * 1.35; c.strokeStyle = INK; c.stroke(); }
  else if (A.blink) linie(c, [[x - s * 0.8, y], [x + s * 0.8, y]], lw * 1.25, INK);
  else {
    const P = d => { [[0.1, -1.04], [0.72, -0.7], [0.88, 0], [0.62, 0.78], [-0.05, 1], [-0.7, 0.7], [-0.88, -0.05], [-0.62, -0.78]].forEach(([a, b], i, L) => { const n = L[(i + 1) % 8], mx = (a + n[0]) / 2 * s, my = (b + n[1]) / 2 * s; if (!i) d.moveTo(x + (L[7][0] + a) / 2 * s, y + (L[7][1] + b) / 2 * s); d.quadraticCurveTo(x + a * s * 1.06, y + b * s * 1.06, x + mx, y + my); }); d.closePath(); };
    c.beginPath(); P(c); c.fillStyle = INK; c.fill();
    c.save(); c.clip();
    if (!klein) { c.beginPath(); c.moveTo(x - s, y + s * 0.4); c.lineTo(x - s * 0.1, y + s * 0.2); c.lineTo(x + s * 0.7, y + s * 1.2); c.lineTo(x - s, y + s * 1.2); c.closePath(); c.fillStyle = "#2c3f78"; c.fill(); }
    if (mood === "angry") { c.beginPath(); c.moveTo(x - s * 1.2, y - s * 1.3); c.lineTo(x + s * 1.2, y - s * 1.3); c.lineTo(x + s * 1.2, y + (seite < 0 ? 0.02 : -0.72) * s); c.lineTo(x - s * 1.2, y + (seite < 0 ? -0.72 : 0.02) * s); c.closePath(); c.fillStyle = "#d9edfd"; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
    if (mood === "sad") { c.beginPath(); c.moveTo(x - s * 1.2, y - s * 1.3); c.lineTo(x + s * 1.2, y - s * 1.3); c.lineTo(x + s * 1.2, y + (seite < 0 ? -0.95 : -0.3) * s); c.lineTo(x - s * 1.2, y + (seite < 0 ? -0.3 : -0.95) * s); c.closePath(); c.fillStyle = "#d9edfd"; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
    c.restore();
    const gy = mood === "angry" ? 0.14 : mood === "sad" ? 0.02 : -0.32;
    fleck(c, x + s * 0.24, y + s * gy, s * (mood === "sad" ? 0.36 : 0.31), s * (mood === "angry" ? 0.22 : 0.36), 0.3, "#fff");
    if (!klein) fleck(c, x - s * 0.3, y + s * 0.42, s * 0.13, s * 0.13, 0, "#8fb4ff");
  }
  // Zweig-Braue mit kleinem Seitentrieb
  if (A.L.eimer && mood !== "happy") {
    const n = mood === "angry" ? 0.42 : mood === "sad" ? -0.42 : seite > 0 ? 0.02 : 0.08, by = y - s * (mood === "angry" ? 1.12 : mood === "sad" ? 1.42 : seite < 0 ? 1.4 : 1.72), l = s * 1.15, h = -seite * n * s;
    for (const [w, col] of [[lw * 2, INK], [lw * 1.0, "#a8683a"]]) { linie(c, [[x - l, by - h], [x + l, by + h]], w, col); if (!klein) linie(c, [[x + seite * l * 0.35, by + h * seite * 0.35], [x + seite * l * 0.75, by + h * seite * 0.35 - s * 0.52]], w * 0.85, col); }
  }
}
/** Mund: fünf Kiesel, die der Stimmung folgen; beim Lachen klappt er auf */
function mund(A, x, y) {
  const { c, mood, lw, klein, t } = A;
  if (mood === "happy") {
    const P = d => { d.moveTo(x - 0.4, y - 0.13); d.quadraticCurveTo(x, y - 0.02, x + 0.4, y - 0.15); d.quadraticCurveTo(x + 0.3, y + 0.33, x, y + 0.33); d.quadraticCurveTo(x - 0.32, y + 0.31, x - 0.4, y - 0.13); d.closePath(); };
    c.beginPath(); P(c); c.fillStyle = "#23407e"; c.fill(); c.save(); c.clip(); fleck(c, x + 0.03, y + 0.34, 0.24, 0.16, 0, "#7fd3ff"); c.fillStyle = "#fff"; c.fillRect(x - 0.02, y - 0.16, 0.17, 0.2); c.fillRect(x - 0.2, y - 0.16, 0.15, 0.17); c.restore();
    c.beginPath(); P(c); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); return;
  }
  if (mood === "angry") {
    const P = d => { d.moveTo(x - 0.33, y - 0.05); d.quadraticCurveTo(x, y - 0.13, x + 0.35, y - 0.1); d.quadraticCurveTo(x + 0.45, y + 0.04, x + 0.34, y + 0.15); d.quadraticCurveTo(x, y + 0.1, x - 0.32, y + 0.2); d.quadraticCurveTo(x - 0.43, y + 0.08, x - 0.33, y - 0.05); d.closePath(); };
    c.beginPath(); P(c); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip(); linie(c, [[x - 0.4, y + 0.06], [x - 0.26, y + 0.01], [x - 0.13, y + 0.07], [x, y], [x + 0.13, y + 0.06], [x + 0.26, y - 0.01], [x + 0.42, y + 0.05]], lw * 0.7, INK); c.restore();
    c.beginPath(); P(c); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); return;
  }
  const n = 5;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) * 2 - 1; let px = x + u * 0.35, py = y + 0.02, s = 0.072;
    if (mood === "sad") { py = y + 0.02 + u * u * 0.17; if (i === 0) py += 0.1 + 0.03 * sin(t * 4); }
    else { px = x - 0.03 + u * 0.4; py = y + 0.15 - u * u * 0.24; };
    fleck(c, px, py, s * (klein ? 1.25 : 1.1), s * (klein ? 1.25 : 0.95), u, INK); if (!klein) fleck(c, px + 0.02, py - 0.025, 0.02, 0.016, 0, "#9db9ff");
  }
}

// ---------- Teile ----------
/** Karotte: Ansatz im Ursprung, Spitze nach +x, mit leichtem Schwung nach oben */
export function karotte(A) {
  const P = c => { c.moveTo(-0.02, -0.2); c.bezierCurveTo(0.3, -0.24, 0.72, -0.2, 1.22, -0.13); c.quadraticCurveTo(1.32, -0.06, 1.2, -0.02); c.bezierCurveTo(0.8, 0.09, 0.45, 0.2, 0.02, 0.2); c.bezierCurveTo(-0.16, 0.18, -0.17, -0.18, -0.02, -0.2); c.closePath(); };
  teil(A, P, F.rueb);
  innen(A, P, c => {
    c.beginPath(); c.moveTo(-0.3, 0.09); c.bezierCurveTo(0.4, 0.1, 0.8, 0, 1.4, -0.08); c.lineTo(1.4, 0.4); c.lineTo(-0.3, 0.4); c.closePath(); c.fillStyle = F.ruebD; c.fill();
    linie(c, [[0.06, -0.1], [0.62, -0.12]], 0.065, F.ruebH);
    if (!A.klein) for (const [x, y, l] of [[0.24, 0.2, -0.16], [0.44, -0.2, 0.13], [0.62, 0.1, -0.11], [0.86, -0.18, 0.1]]) linie(c, [[x, y], [x + 0.025, y + l]], A.lw * 0.6, "#a83d08");
  });
}
/** Umgedrehter Sandeimer: Ursprung in der Mitte der Öffnung (unten) */
export function eimer(A) {
  const c0 = A.c;
  const P = c => { c.moveTo(-0.66, -0.06); c.lineTo(-0.47, -0.8); c.quadraticCurveTo(0, -0.95, 0.47, -0.8); c.lineTo(0.66, -0.06); c.closePath(); };
  const R = c => { c.moveTo(-0.72, -0.2); c.quadraticCurveTo(0, 0.02, 0.72, -0.2); c.quadraticCurveTo(0.84, -0.1, 0.75, 0.03); c.quadraticCurveTo(0, 0.27, -0.75, 0.03); c.quadraticCurveTo(-0.84, -0.1, -0.72, -0.2); c.closePath(); };
  teil(A, P, F.eimer);
  innen(A, P, c => {
    c.fillStyle = F.eimerD; c.beginPath(); c.moveTo(-0.8, 0.1); c.lineTo(-0.52, -1); c.lineTo(-0.27, -1); c.lineTo(-0.4, 0.1); c.closePath(); c.fill();
    c.fillStyle = F.eimerH; c.beginPath(); c.moveTo(0.3, -1); c.lineTo(0.38, -1); c.lineTo(0.52, 0.1); c.lineTo(0.38, 0.1); c.closePath(); c.fill();
    if (!A.klein) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 0.09 : 0.2; c.lineTo(0.03 + cos(a) * q, -0.48 + sin(a) * q); } c.closePath(); c.fillStyle = F.griff; c.fill(); c.lineWidth = A.lw * 0.6; c.strokeStyle = INK; c.stroke(); }
  });
  if (!A.weiss) { c0.beginPath(); P(c0); c0.lineWidth = A.lw; c0.strokeStyle = INK; c0.stroke(); }
  // Schneehaube auf dem Eimerboden
  teil(A, c => { c.moveTo(-0.52, -0.76); c.quadraticCurveTo(-0.56, -0.98, -0.32, -1.0); c.quadraticCurveTo(-0.12, -1.16, 0.12, -1.04); c.quadraticCurveTo(0.44, -1.1, 0.52, -0.8); c.quadraticCurveTo(0.5, -0.62, 0.38, -0.72); c.quadraticCurveTo(0.3, -0.82, 0.2, -0.76); c.quadraticCurveTo(0.12, -0.6, 0.02, -0.74); c.quadraticCurveTo(-0.14, -0.84, -0.26, -0.72); c.quadraticCurveTo(-0.38, -0.5, -0.52, -0.76); c.closePath(); }, "#fff", 0.9);
  if (!A.weiss && !A.klein) { c0.beginPath(); c0.moveTo(-0.4, -0.85); c0.quadraticCurveTo(-0.2, -0.95, 0.02, -0.87); c0.lineWidth = 0.05; c0.strokeStyle = "#b5dafa"; c0.stroke(); }
  // Rand
  teil(A, R, F.eimer);
  innen(A, R, c => { c.fillStyle = F.eimerD; c.fillRect(-0.9, -0.3, 0.5, 0.7); c.beginPath(); c.moveTo(0.2, -0.06); c.quadraticCurveTo(0.5, -0.09, 0.7, -0.14); c.lineWidth = 0.06; c.strokeStyle = F.eimerH; c.stroke(); });
  if (!A.weiss) { c0.beginPath(); R(c0); c0.lineWidth = A.lw; c0.strokeStyle = INK; c0.stroke(); }
}
/** Meister: der Pokal sitzt als Hut auf dem Kopf (verkehrt herum, wie vorher der Eimer) */
function pokal(A) {
  for (const s of [-1, 1]) { const H = c => { c.moveTo(s * 0.52, -0.2); c.bezierCurveTo(s * 1.02, -0.2, s * 0.98, -0.78, s * 0.42, -0.72); }; const c = A.c; for (const [w, col] of A.weiss ? [[0.16 + A.lw * 4, "#fff"]] : [[0.15 + A.lw * 2, INK], [0.15, "#ffc21a"]]) { c.beginPath(); H(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }
  const P = c => { c.moveTo(-0.66, 0); c.bezierCurveTo(-0.64, -0.7, -0.32, -0.88, -0.13, -0.95); c.lineTo(-0.13, -1.14); c.lineTo(0.13, -1.14); c.lineTo(0.13, -0.95); c.bezierCurveTo(0.32, -0.88, 0.64, -0.7, 0.66, 0); c.quadraticCurveTo(0, 0.2, -0.66, 0); c.closePath(); };
  teil(A, P, "#ffd23f"); innen(A, P, c => { c.fillStyle = "#e08a00"; c.beginPath(); c.moveTo(-0.7, 0.2); c.bezierCurveTo(-0.66, -0.7, -0.4, -0.9, -0.2, -1.2); c.lineTo(-0.06, -1.2); c.bezierCurveTo(-0.2, -0.9, -0.42, -0.7, -0.42, 0.2); c.fill(); linie(c, [[0.4, -0.12], [0.33, -0.55]], 0.08, "#fff6c2"); });
  if (!A.weiss) { A.c.beginPath(); P(A.c); A.c.lineWidth = A.lw; A.c.strokeStyle = INK; A.c.stroke(); }
  teil(A, c => { c.moveTo(-0.36, -1.3); c.lineTo(0.36, -1.3); c.lineTo(0.28, -1.1); c.lineTo(-0.28, -1.1); c.closePath(); }, "#7a4a2a");
}
/** Zweig-Arm von hinten zum Fäustling */
function arm(A, h, sch) {
  const c = A.c, [sx, sy] = sch || [-0.8, 0.42], [hx, hy] = h, mx = Math.min(sx, hx) - 0.3, my = (sy + hy) / 2 + 0.14;
  const wege = d => { d.beginPath(); d.moveTo(sx, sy); d.quadraticCurveTo(mx, my, hx, hy); d.moveTo(mx * 0.5 + (sx + hx) * 0.25, my * 0.5 + (sy + hy) * 0.25); d.lineTo(mx * 0.5 + (sx + hx) * 0.25 - 0.22, my * 0.5 + (sy + hy) * 0.25 - 0.08); };
  for (const [w, col] of A.weiss ? [[0.1 + A.lw * 4, "#fff"]] : [[0.1 + A.lw * 2, INK], [0.1, "#a8683a"]]) { wege(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
}
/** Fäustling: Ursprung am Handgelenk, Hand nach oben */
function faust(A, griff) {
  const M = c => { c.moveTo(-0.2, -0.08); c.bezierCurveTo(-0.34, -0.42, -0.2, -0.62, 0.02, -0.6); c.bezierCurveTo(0.2, -0.6, 0.27, -0.42, 0.24, -0.3); c.bezierCurveTo(0.42, -0.42, 0.52, -0.22, 0.38, -0.12); c.quadraticCurveTo(0.28, -0.02, 0.2, 0.02); c.closePath(); };
  teil(A, M, F.hand);
  innen(A, M, c => { c.beginPath(); c.moveTo(-0.4, 0.1); c.bezierCurveTo(-0.3, -0.2, -0.3, -0.5, -0.05, -0.75); c.lineTo(-0.6, -0.8); c.closePath(); c.fillStyle = F.handD; c.fill(); fleck(c, 0.07, -0.45, 0.07, 0.05, 0.4, F.handH); if (!A.klein) { c.beginPath(); c.moveTo(0.2, -0.3); c.quadraticCurveTo(0.13, -0.2, 0.17, -0.13); c.lineWidth = A.lw * 0.7; c.strokeStyle = INK; c.stroke(); } });
  if (!A.weiss) { A.c.beginPath(); M(A.c); A.c.lineWidth = A.lw; A.c.strokeStyle = INK; A.c.stroke(); }
  teil(A, c => { c.moveTo(-0.27, -0.12); c.lineTo(0.27, -0.02); c.lineTo(0.23, 0.15); c.lineTo(-0.29, 0.05); c.closePath(); }, "#fff", 0.9);
}

// ---------- Bühnenteile für Animationen und Super ----------
const buehne = (c, lw, fn) => { for (const weiss of [true, false]) fn({ c, lw, weiss, klein: false, t: 0, mood: "", L: {} }); };
/** Einzelnes Teil in der Welt: art = "eimer" | "nase" | "faust" */
export function drawTeil(ctx, art, x, y, r, a = 0, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(r * dir, r); ctx.rotate(a); ctx.lineJoin = ctx.lineCap = "round";
  buehne(ctx, Math.max(1.7, r * 0.08) / r, A => (art === "eimer" ? eimer(A) : art === "nase" ? karotte(A) : faust(A)));
  ctx.restore();
}
/** Schneekugel des Körpers; knoepfe: Zahl der Kohleknöpfe */
export function drawKugel(ctx, x, y, r, knoepfe = 0, q = 0, dreh = 0, rand = true) {
  const c = ctx, lw = Math.max(3.2, r * 0.075) / r; c.save(); c.translate(x, y); c.scale(r * (1 + q), r * (1 - q)); c.lineJoin = c.lineCap = "round";
  if (rand) { c.beginPath(); c.arc(0, 0, 1 + lw * 1.4, 0, TAU); c.fillStyle = "#fff"; c.fill(); }
  c.beginPath(); c.arc(0, 0, 1, 0, TAU); const g = c.createRadialGradient(0.25, -0.35, 0.1, 0, 0, 1.1); g.addColorStop(0, "#fff"); g.addColorStop(0.6, "#e6f4ff"); g.addColorStop(1, "#8fc0ee"); c.fillStyle = g; c.fill();
  c.save(); c.clip(); c.beginPath(); c.arc(0, 0, 1.4, 0, TAU); c.arc(0.16, -0.17, 1, 0, TAU, true); c.fillStyle = "rgba(92,150,220,.5)"; c.fill(); c.restore();
  c.save(); c.rotate(dreh); for (const [a, s] of [[2.4, 0.16], [4.1, 0.12], [0.5, 0.13]]) { c.beginPath(); c.arc(cos(a) * 0.62, sin(a) * 0.62, s, a, a + 2.4); c.lineWidth = 0.06; c.strokeStyle = "rgba(92,150,220,.7)"; c.stroke(); }
  for (let k = 0; k < knoepfe; k++) fleck(c, 0.28, (k - (knoepfe - 1) / 2) * 0.55, 0.11, 0.12, 0.2, INK); c.restore();
  c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); c.restore();
}
function brocken(c, x, y, r, n, weit, seed = 1, k = 1) {
  for (let i = 0; i < n; i++) { const a = (i + 0.35 * sin(seed + i * 7)) / n * TAU, d = weit * (0.72 + 0.28 * sin(i * 5.3 + seed)), s = r * (0.09 + 0.07 * Math.abs(sin(i * 3.1 + seed))) * k; c.beginPath(); c.arc(x + cos(a) * d, y + sin(a) * d * 0.85, s, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.lineWidth = Math.max(1.5, r * 0.045); c.strokeStyle = INK; c.stroke(); }
}
export { brocken as drawBrocken };

/** Tor geschossen: Freudensprung sprengt die Teile ab, sie landen falsch, er merkt es, Schlag auf den Eimer, passt. k = 0..1 */
export function drawTor(ctx, x, y, r, k, dir = 1) {
  const c = ctx; c.save(); c.translate(x, y); c.scale(dir, 1);
  if (k < 0.25) drawKopf(c, 0, -r * 0.55, r, { mood: "happy", t: 1.2, teile: { eimer: [-0.55, -1.2, -0.72], hand: [-1.16, -0.9, 0], kopfA: -0.12 } });
  else if (k < 0.5) { // auch die Augen und Kiesel fliegen: der Kopf ist kurz leer
    drawKopf(c, 0, r * 0.05, r, { mood: "", t: 0, teile: { eimer: null, nase: null, hand: [-1.2, -0.62, -0.5], gesicht: { leer: true }, quetsch: 0.05, nackt: true } });
    drawTeil(c, "eimer", -r * 0.82, -r * 1.22, r * 0.82, -2.5); drawTeil(c, "nase", r * 0.95, -r * 0.72, r * 0.8, -1.0);
    for (const [px, py, s] of [[0.02, -1.5, 0.22], [0.5, -1.62, 0.18]]) { fleck(c, px * r, py * r, s * r + r * 0.09, s * r * 1.1 + r * 0.09, 0, "#fff"); fleck(c, px * r, py * r, s * r, s * r * 1.12, 0, INK); fleck(c, (px + 0.05) * r, (py - 0.07) * r, s * r * 0.32, s * r * 0.36, 0, "#fff"); }
    for (const [px, py] of [[1.28, -0.3], [1.46, 0.02], [1.3, 0.36], [-1.3, 0.42], [-1.42, 0.08]]) { fleck(c, px * r, py * r, r * 0.14, r * 0.14, 0, "#fff"); fleck(c, px * r, py * r, r * 0.08, r * 0.08, 0, INK); }
  }
  else if (k < 0.75) // falsch zusammengesetzt: Nase als Horn oben, Mund über den Augen, Eimer am Kinn
    drawKopf(c, 0, -r * 0.5, r, { mood: "", t: 0.4, teile: { eimer: [0.06, 0.62, Math.PI + 0.08], nase: [0.06, -0.84, -1.35, 0, 1], hand: [-1.28, -0.45, 0.25], gesicht: { auge1: [-0.24, 0.16], auge2: [0.52, 0.12], mund: [0.16, -0.54] }, melt: 0, kopfA: 0.1 } });
  else drawKopf(c, 0, 0, r, { mood: "happy", t: 2, teile: { eimer: [-0.06, -0.72, -0.1], nase: [0.24, 0.18, -0.1], hand: [-0.6, -1.42, 0.95], zwinker: 1, offen: true, quetsch: 0.05 } });
  c.restore();
}
/** Gegentor: schmilzt zur Pfütze, der Eimer sinkt mit, am Ende schaut er unter dem Eimer hervor. k = 0..1; y = Boden */
export function drawGegentor(ctx, x, y, r, k, dir = 1) {
  const c = ctx; c.save(); c.translate(x, y); c.scale(dir, 1);
  const pf = b => { c.beginPath(); c.moveTo(-b, -r * 0.03); c.bezierCurveTo(-b * 0.95, -r * 0.24, -b * 0.4, -r * 0.24, 0, -r * 0.25); c.bezierCurveTo(b * 0.5, -r * 0.24, b * 1.05, -r * 0.2, b, 0); c.bezierCurveTo(b * 0.8, r * 0.2, -b * 0.7, r * 0.2, -b, -r * 0.03); c.closePath(); c.lineWidth = r * 0.25; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = r * 0.085 * 2; c.strokeStyle = INK; c.stroke(); const g = c.createLinearGradient(0, -r * 0.25, 0, r * 0.2); g.addColorStop(0, "#eaf7ff"); g.addColorStop(1, "#7fc4f5"); c.fillStyle = g; c.fill(); fleck(c, -b * 0.5, -r * 0.07, r * 0.2, r * 0.035, 0, "#fff"); };
  if (k < 0.25) drawKopf(c, 0, -r, r, { mood: "sad", t: 0.6 });
  else if (k < 0.5) { pf(r * 1.15); c.save(); c.scale(1.08, 0.8); drawKopf(c, 0, -r * 0.86, r, { mood: "sad", t: 1.1, teile: { eimer: [0.1, -0.5, 0.2], nase: [0.24, 0.22, 0.85], melt: 0.9, hand: [-1.28, 0.55, 2.9] } }); c.restore(); }
  else if (k < 0.75) { pf(r * 1.5); c.save(); c.beginPath(); c.rect(-r * 3, -r * 3, r * 6, r * 3 - r * 0.02); c.clip(); c.scale(1.12, 0.62); drawKopf(c, 0, -r * 0.42, r, { mood: "sad", t: 1.6, teile: { eimer: [0.12, -0.3, 0.28], nase: [0.26, 0.12, 0.3], melt: 0, hand: [-1.3, -0.1, -0.9], gesicht: { auge1: [-0.2, 0.02], auge2: [0.55, 0], mund: [0.2, 0.62] } } }); c.restore(); }
  else { // nur noch Eimer: zwei Augen blinzeln aus dem Dunkel darunter
    pf(r * 1.75); drawTeil(c, "nase", r * 0.55, r * 0.0, r * 0.9, -0.08);
    drawTeil(c, "eimer", -r * 0.12, -r * 0.3, r * 1.12, -0.13);
    c.save(); c.translate(-r * 0.12, -r * 0.2); c.rotate(-0.13); c.beginPath(); c.ellipse(0, -r * 0.0, r * 0.72, r * 0.2, 0, 0, TAU); c.fillStyle = INK; c.fill(); for (const s of [-0.18, 0.2]) { fleck(c, s * r, 0, r * 0.12, r * 0.13, 0, "#fff"); fleck(c, s * r + r * 0.04, r * 0.01, r * 0.055, r * 0.07, 0, INK); } c.restore();
    // weiße Fahne aus Fäustling und Zweig
    c.save(); c.translate(-r * 1.2, -r * 0.05); for (const [w, col] of [[0.44, "#fff"], [0.24, INK], [0.1, "#a8683a"]]) linie(c, [[0, 0], [-r * 0.1, -r * 0.62]], r * w, col); c.restore(); drawTeil(c, "faust", -r * 1.31, -r * 0.66, r * 0.95, -0.2);
  }
  c.restore();
}
/** Meister: der Kopf rollt sich in zwei Sätzen einen ganzen Körper zusammen und setzt den Pokal als Hut auf. k = 0..1; y = Boden */
export function drawMeister(ctx, x, y, r, k, dir = 1) {
  const c = ctx; c.save(); c.translate(x, y); c.scale(dir, 1);
  const kugel = (ky, kr, n, q) => drawKugel(c, 0, ky, kr, n, q);
  if (k < 0.25) { // springt ab, unter ihm wächst die erste Kugel
    kugel(-r * 0.62, r * 0.66, 0, 0.1); brocken(c, 0, -r * 0.75, r, 9, r * 1.1, 2);
    drawKopf(c, 0, -r * 2.15, r, { mood: "happy", t: 0.5, teile: { kopfA: -0.1 } });
  } else if (k < 0.5) { // zwei Kugeln, wackelt bedenklich
    drawKugel(c, 0, -r * 1.0, r * 1.02, 2, 0.05); drawKugel(c, r * 0.24, -r * 2.35, r * 0.72, 1, 0.03);
    c.save(); c.translate(r * 0.02, -r * 3.6); c.rotate(-0.24); drawKopf(c, 0, 0, r * 0.9, { mood: "", t: 1.4, teile: { eimer: [-0.3, -1.22, -0.5], hand: [-1.2, -0.72, 0.2], offen: true, gesicht: { mund: [0.2, 0.56] } } }); c.restore();
  } else if (k < 0.75) { // wirft den Eimer weg, der Pokal kommt
    drawKugel(c, 0, -r * 1.0, r * 1.08, 2, 0.02); drawKugel(c, 0, -r * 2.38, r * 0.76, 2, 0);
    drawTeil(c, "eimer", -r * 1.75, -r * 3.7, r * 0.82, -1.4);
    drawKopf(c, 0, -r * 3.55, r * 0.9, { mood: "happy", hut: "pokal", t: 2.2, teile: { eimer: [0.1, -1.24, 0.22], hand: [-1.25, -0.62, -0.3], offen: true, kopfA: -0.08 } });
  } else { // fertig: Pokal als Hut, Eimer schwenken
    drawKugel(c, 0, -r * 0.98, r * 1.08, 2, 0.04); drawKugel(c, 0, -r * 2.3, r * 0.78, 2, 0.02);
    drawTeil(c, "eimer", -r * 1.62, -r * 4.2, r * 0.8, -0.5);
    drawKopf(c, 0, -r * 3.42, r * 0.92, { mood: "happy", hut: "pokal", t: 3, teile: { eimer: [-0.04, -0.78, -0.08], hand: [-1.52, -0.52, -0.1] } });
  }
  c.restore();
}
