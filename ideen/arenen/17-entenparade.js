// Entenparade: Reisterrassen im Morgengold. Die Reihe zieht quer durchs flache Wasser, der Ball reitet im Korb der großen Ente mit,
// bis ihn jemand herunterköpft. Die Aufseherin zählt fünf Enten und einen Grünen: den Frosch mit Pappschnabel. Beim Pfiff kehren alle um.
import * as K from "../kit.js";
const { FT, G, GOAL_W, INK, M, TAU, W, at, back, box, clamp, ell, glow, inside, lin, linX, mix, poly, rng, shape, smooth, strich } = K;

const C = { creme: "#fffaec", schatten: "#d3b9b4", mitte: "#f6e2cc", fluegel: "#f7e6cd", orange: "#ff9530", orange2: "#e06a1c", jade: "#35a884", jade2: "#1f7d6b", linie: "#1c5a56", frosch: "#77cc58", frosch2: "#3f9a50" };

// ---------- Ablauf: 5 s nach links, der Frosch fliegt fast auf (1,2 s), Pfiff und kehrt, dann zurück ----------
const T = 6.8, ZUG = 5, KEHR = 6.2, TEMPO = 26;
const zug = t => {
  const u = ((t % (2 * T)) + 2 * T) % (2 * T), hin = u < T, v = hin ? u : u - T, weg = TEMPO * Math.min(v, ZUG), ganz = TEMPO * ZUG, dreh = smooth(clamp((v - KEHR) / (T - KEHR), 0, 1));
  return { off: hin ? 2 * TEMPO - weg : 2 * TEMPO - ganz + weg, dir: (hin ? 1 : -1) * Math.cos(dreh * Math.PI), pfiff: v > KEHR ? (v - KEHR) / (T - KEHR) : 0, ertappt: v > ZUG && v < KEHR ? (v - ZUG) / (KEHR - ZUG) : 0, hin, gang: v < ZUG ? 1 : 0 };
};
/** Die Reihe läuft weit hinten im Feld in einem flachen Bogen: die Dicke vorn, die Enden weiter hinten */
const fuss = x => 508 - 48 * ((x - 850) / 700) ** 2;
const PLATZ = [[292, 0.74], [470, 0.52], [612, 0.55], [846, 1.06], [1076, 0.53], [1290, 0.9], [1496, 0.5]];
/** Die Aufseherin steht auf ihrer Grasinsel und zählt die Reihe, die an ihr vorbeizieht */
const INSEL = [292, 402];
const ente = (i, t) => { const z = zug(t); if (!i) return { x: INSEL[0], y: INSEL[1], s: PLATZ[0][1], dir: -1, ph: 0, w: Math.sin(t * 2.4) * 0.35, hub: z.pfiff ? Math.sin(z.pfiff * Math.PI) * 14 : 0, z: { ...z, gang: 0 } }; const x = PLATZ[i][0] + z.off, y = fuss(x), ph = t * (i === 6 ? 19 : 6.4) + i * 1.9; return { x, y, s: PLATZ[i][1], dir: z.dir, ph, w: Math.sin(ph) * (z.gang ? 1 : 0.2), hub: z.pfiff ? Math.sin(z.pfiff * Math.PI) * 16 : 0, z }; };
const kipp = e => e.w * 0.045 * e.dir;
const KORB = [32, -160], SATTEL = [32, -165], BALL = 35;
const ballOrt = t => { const e = ente(3, t), a = kipp(e), lx = SATTEL[0] * e.dir * e.s, ly = SATTEL[1] * e.s; return { x: e.x + lx * Math.cos(a) - ly * Math.sin(a), y: e.y - e.hub + lx * Math.sin(a) + ly * Math.cos(a) }; };

// ---------- Boden: gleiche Perspektive wie die Feldlinien des Spiels ----------
const VY = G - (G - FT) / 0.18, m = (W - 2 * GOAL_W) / 105, GZ = 1 / (1 - 0.18 * 46 / (G - FT)) - 1, CZ = ((G - VY) / (FT + 14 - VY) - 1 - GZ / 2) / (34 * m), ZA = GZ / 2 / CZ;
const proj = (x, z) => { const k = 1 / (1 + CZ * (ZA + z)); return [W / 2 + (x - W / 2) * k, VY + (G - VY) * k]; };
function reis(b, x, y, s, r, hell) {
    b.beginPath(); for (const q of [-1, -0.35, 0.4, 1]) { const h = (15 + r() * 7) * s; b.moveTo(x + q * 2.5 * s, y); b.quadraticCurveTo(x + q * 4 * s, y - h * 0.6, x + q * 10 * s, y - h * (1 - Math.abs(q) * 0.25)); }
  strich(b, 6.6 * s, "#0d4a50"); strich(b, 3.8 * s, hell ? "#f2f58a" : "#cdee68");
}
function reislinien(b) {
  const r = rng(5), L = GOAL_W, R = W - GOAL_W, back = 34 * m, near = -9 * m, aus = [];
  const wasserlinie = () => { strich(b, 9, "rgba(8,58,68,.35)"); strich(b, 4, "rgba(255,248,196,.85)"); };
  const linie = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, (z1 - z0)) / 21)); b.beginPath(); b.moveTo(...proj(x0, z0)); b.lineTo(...proj(x1, z1)); wasserlinie(); for (let i = 0; i <= n; i++) aus.push(proj(mix(x0, x1, i / n), mix(z0, z1, i / n))); };
  linie(L, near, L, back); linie(R, near, R, back); linie(L, back, R, back); linie(W / 2, near, W / 2, back);
  for (const [g, d] of [[L, 1], [R, -1]]) for (const [z, w] of [[20.16, 16.5]]) { linie(g, z * m, g + d * w * m, z * m); linie(g + d * w * m, z * m, g + d * w * m, near); }
  b.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, p = proj(W / 2 + Math.cos(a) * 9.15 * m, Math.sin(a) * 9.15 * m); if (i) b.lineTo(...p); else b.moveTo(...p); } wasserlinie();
  for (let i = 0; i < 52; i++) { const a = i / 52 * TAU; aus.push(proj(W / 2 + Math.cos(a) * 9.15 * m, Math.sin(a) * 9.15 * m)); }
  aus.filter(p => p[1] < 735).sort((p, q) => p[1] - q[1]).forEach(([x, y]) => reis(b, x, y, mix(0.6, 0.95, clamp((y - FT) / 310, 0, 1)), r, r() > 0.5));
}

// ---------- Kulisse ----------
function berg(b, x, y, w, h, col, hell, r) {
  const n = 9, p = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; p.push([x + u * w / 2, y - h * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.3), 0.8) * (0.93 + r() * 0.12)]); }
  const f = c => { c.moveTo(p[0][0], y); for (let i = 1; i < p.length; i++) { const [a, d] = p[i - 1], [e, g] = p[i]; c.quadraticCurveTo(a, d, (a + e) / 2, (d + g) / 2); } c.lineTo(p[n][0], y); c.closePath(); };
  b.fillStyle = lin(b, y - h, y, [[0, col], [1, "#ffd9ae"]]); b.beginPath(); f(b); b.fill();
  inside(b, f, () => { b.fillStyle = hell; b.beginPath(); b.moveTo(x - w * 0.6, y); b.quadraticCurveTo(x - w * 0.46, y - h * 1.1, x + w * 0.08, y - h * 1.2); b.quadraticCurveTo(x - w * 0.2, y - h * 0.7, x - w * 0.16, y); b.fill(); });
}
const MITTE = 850, HOF = 1452;
/** Kante der Stufe i (0 vorn): vier ruhige, breite Stufen; für die Pagode eine ebene Fläche */
const roh = (i, x) => { const u = Math.abs(x - MITTE) / 900, re = x > MITTE; return 322 - i * 8 - u ** 1.5 * (re ? 40 + i * 84 : 34 + i * 74) + Math.sin(x / (118 + i * 21) + i * 1.7) * 9 * clamp(u * 2 - 0.2, 0, 1); };
const stufe = (i, x) => (i === 2 ? mix(roh(i, x), 206, smooth((205 - Math.abs(x - HOF)) / 70)) : roh(i, x));
const breit = (i, x) => 4 + 15 * clamp(Math.abs(x - MITTE) / 900, 0, 1);
function terrassen(b, R, dazwischen) {
  const farben = [["#1f8a6c", "#0f5a55"], ["#35a274", "#1b7263"], ["#62b67c", "#33896f"], ["#a3c98a", "#66a583"]];
  const a = R.x0 - 20, z = R.x1 + 20, kurve = f => { const p = []; for (let x = a; x <= z; x += 6) p.push([x, f(x)]); return p; };
  for (let i = 3; i >= 0; i--) {
    const oben = kurve(x => stufe(i, x)), kante = kurve(x => stufe(i, x) + breit(i, x)), zug0 = (p, dy = 0) => { b.beginPath(); p.forEach(([x, y], k) => (k ? b.lineTo(x, y + dy) : b.moveTo(x, y + dy))); };
    // schmales Wasserband mit Morgenlicht, darunter eine ruhige grüne Wand
    b.fillStyle = linX(b, a, z, [[0, "#f7a486"], [0.32, "#ffd48a"], [0.5, "#fff2b8"], [0.7, "#ffd48a"], [1, "#f7a486"]]); b.beginPath(); poly([...oben, [z, 340], [a, 340]])(b); b.fill();
    b.fillStyle = lin(b, 290 - i * 70, 335, [[0, farben[i][0]], [1, farben[i][1]]]); b.beginPath(); poly([...kante, [z, 340], [a, 340]])(b); b.fill();
    zug0(kante, 11); strich(b, 14, "rgba(255,226,130,.2)");
    zug0(kante); strich(b, i > 1 ? 8 : 10, i > 2 ? "#4a7f73" : C.linie); zug0(kante, -0.5); strich(b, 4, i > 2 ? "#e4ec9c" : "#c9ec7c");
    if (dazwischen) dazwischen(i);
  }
}
function pavillon(b, x, y, s) {
  at(b, x, y, 0, s, () => {
    b.fillStyle = "rgba(10,60,60,.35)"; b.beginPath(); b.ellipse(6, 26, 122, 9, 0, 0, TAU); b.fill(); shape(b, box(-96, 6, 192, 20, 4), "#c98f7c", INK, 5); shape(b, box(-30, 4, 60, 22, 2), "#f3c9a0", INK, 4); b.beginPath(); b.moveTo(-28, 15); b.lineTo(28, 15); strich(b, 3, "rgba(80,30,50,.5)");
    shape(b, box(-86, -14, 172, 18, 4), "#ffe3bd", INK, 5);
    b.fillStyle = "#ffcf7a"; b.fillRect(-56, -92, 112, 78);
    for (const q of [-60, -20, 20, 60]) shape(b, box(q - 6, -94, 12, 82, 2), "#d8503f", INK, 4);
    shape(b, box(-66, -44, 132, 9, 3), "#d8503f", INK, 4);
    const dach = (w, h, y0) => { const f = c => { c.moveTo(-w, y0 - 12); c.quadraticCurveTo(-w * 0.62, y0 - 8, -w * 0.3, y0 - h); c.lineTo(w * 0.3, y0 - h); c.quadraticCurveTo(w * 0.62, y0 - 8, w, y0 - 12); c.quadraticCurveTo(w * 0.8, y0 + 7, w * 0.7, y0 + 7); c.lineTo(-w * 0.7, y0 + 7); c.quadraticCurveTo(-w * 0.8, y0 + 7, -w, y0 - 12); c.closePath(); }; shape(b, f, "#4a5f96", INK, 5); inside(b, f, () => { b.fillStyle = "#8f93c4"; b.beginPath(); b.ellipse(-w * 0.35, y0 - h, w * 0.5, h * 0.55, 0.2, 0, TAU); b.fill(); b.beginPath(); for (let q = -4; q <= 4; q++) { b.moveTo(q * w * 0.06, y0 - h); b.lineTo(q * w * 0.17, y0 + 6); } strich(b, 2.5, "rgba(20,40,80,.4)"); }); };
    dach(112, 46, -94); dach(66, 40, -138); shape(b, ell(0, -186, 8, 10), C.orange, INK, 4);
  });
}
function bambus(b, x, y0, y1, w, neig, r) {
  const n = 7; for (let i = 0; i < n; i++) { const a = i / n, z = (i + 1) / n, xa = x + neig * a * a, xz = x + neig * z * z, ya = mix(y1, y0, a), yz = mix(y1, y0, z); shape(b, poly([[xa - w, ya], [xz - w * 0.86, yz + 4], [xz + w * 0.86, yz + 4], [xa + w, ya]]), linX(b, x - w - 10, x + w + 10, [[0, "#2f8f68"], [0.45, "#8fdc83"], [1, "#2b8163"]]), INK, 5); shape(b, box(xz - w - 2, yz - 1, w * 2 + 4, 8, 4), "#c9ee9a", INK, 4); }
}
function blaetter(b, x, y, s, r) {
  for (let i = 0; i < 6; i++) at(b, x, y, mix(0.1, 3.05, i / 5) + (r() - 0.5) * 0.3, s * (0.8 + r() * 0.4), () => { shape(b, c => { c.moveTo(0, 0); c.quadraticCurveTo(34, -15, 92, 2); c.quadraticCurveTo(36, 15, 0, 0); c.closePath(); }, i % 2 ? "#3fae78" : "#67c97e", INK, 4.5); });
}
function bueffel(c, x, y, s, t) {
  at(c, x, y, 0, s, () => {
    c.fillStyle = "rgba(15,80,75,.35)"; c.beginPath(); c.ellipse(4, 2, 104, 13, 0, 0, TAU); c.fill();
    const f = d => { d.moveTo(-70, 0); d.bezierCurveTo(-66, -62, -10, -66, 30, -54); d.bezierCurveTo(78, -44, 92, -22, 88, 0); d.closePath(); };
    shape(c, f, "#6d6a8c", INK, 6); inside(c, f, () => { c.fillStyle = "#a596a8"; c.beginPath(); c.ellipse(0, -56, 74, 20, 0.1, 0, TAU); c.fill(); });
    for (const q of [-1, 1]) shape(c, d => { d.moveTo(-78 + q * 14, -58); d.bezierCurveTo(-78 + q * 62, -66, -78 + q * 62, -98, -78 + q * 34, -102); d.bezierCurveTo(-78 + q * 44, -88, -78 + q * 34, -76, -78 + q * 10, -74); d.closePath(); }, "#efe6cf", INK, 5);
    shape(c, box(-108, -72, 60, 66, 26), "#7e7a9c", INK, 6); shape(c, ell(-78, -20, 33, 20), "#c3ccd0", INK, 5);
    c.fillStyle = INK; for (const q of [-90, -66]) { c.beginPath(); c.ellipse(q, -22, 4, 5, 0, 0, TAU); c.fill(); }
    c.beginPath(); for (const q of [-93, -63]) { c.moveTo(q - 7, -48); c.quadraticCurveTo(q, -42, q + 7, -48); } strich(c, 4.5, INK);
    // Vogel schläft auf dem Rücken
    at(c, 26, -56 + Math.sin(t * 2) * 1.5, 0, 1, () => { shape(c, d => { d.moveTo(-22, -16); d.bezierCurveTo(-20, -40, 14, -34, 22, -12); d.lineTo(40, -14); d.bezierCurveTo(24, 6, -20, 6, -22, -16); d.closePath(); }, "#fff", INK, 5); shape(c, poly([[-20, -26], [-38, -18], [-19, -15]]), C.orange, INK, 4); c.beginPath(); c.moveTo(-14, -22); c.quadraticCurveTo(-10, -18, -6, -22); strich(c, 3.5, INK); });
  });
}
const SONNE = [772, 172];
function wasser(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, FT, R.y1, [[0, "#3f9a94"], [0.2, "#23807f"], [0.6, "#17686f"], [1, "#0f4a5a"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  inside(b, c => c.rect(R.x0, FT, w, R.y1 - FT), () => {
    b.fillStyle = "rgba(10,70,70,.45)"; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1 + 20; x += 20) { const u = Math.abs(x - MITTE) / 900; b.lineTo(x, FT + 10 + 70 * u ** 1.6 + Math.sin(x * 0.021) * 4 * u); } b.lineTo(R.x1, FT); b.fill();
    // Lichtstraße der Sonne
    glow(b, SONNE[0], 400, 430, "255,170,90", 0.6, 0.62);
    for (let i = 0; i < 19; i++) { const y = FT + 14 + i * 21, q = 165 - Math.abs(i - 4) * 3 + (i * 37 % 47), k = i / 19; b.fillStyle = `rgba(255,${Math.round(mix(226, 178, k))},${Math.round(mix(150, 110, k))},${mix(0.85, 0.42, k)})`; b.beginPath(); b.ellipse(SONNE[0] + Math.sin(i * 2.1) * 20, y, q, 5 + i * 0.22, 0, 0, TAU); b.fill(); }
    const r = rng(77); for (let i = 0; i < 60; i++) { const y = FT + 12 + r() ** 0.8 * (R.y1 - FT), k = (y - FT) / 310, x = R.x0 + r() * w, l = 30 + 80 * r() * (0.4 + k); b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y - 4 * k - 1, x + l, y); strich(b, 2 + 2 * k, r() > 0.4 ? "rgba(255,205,150,.4)" : "rgba(8,50,65,.35)"); }
  });
}
function insel(b, x, y) {
  b.fillStyle = "rgba(4,44,56,.4)"; b.beginPath(); b.ellipse(x + 4, y + 20, 104, 15, 0, 0, TAU); b.fill();
  const f = d => { d.moveTo(x - 92, y + 10); d.bezierCurveTo(x - 80, y - 14, x - 40, y - 15, x, y - 14); d.bezierCurveTo(x + 44, y - 15, x + 82, y - 12, x + 92, y + 10); d.bezierCurveTo(x + 70, y + 26, x - 70, y + 26, x - 92, y + 10); d.closePath(); };
  shape(b, f, "#2c8a5e", INK, 6); inside(b, f, () => { b.fillStyle = "#9be06a"; b.beginPath(); b.ellipse(x, y - 6, 88, 14, 0, 0, TAU); b.fill(); });
  for (const [q, h] of [[-84, 26], [-74, 34], [-64, 22], [80, 20]]) { b.beginPath(); b.moveTo(x + q, y + 8); b.quadraticCurveTo(x + q - 2, y - h * 0.5, x + q + (q < 0 ? -9 : 9), y - h); strich(b, 9, INK); strich(b, 4.5, "#8fdc68"); }
}
function seerose(b, x, y, s, blume) {
  at(b, x, y, 0, s, () => {
    shape(b, c => { c.moveTo(0, 0); c.ellipse(0, 0, 52, 19, 0, -0.35, TAU - 0.95); c.closePath(); }, "#4dbb7d", INK, 5); b.beginPath(); for (const a of [0.6, 1.5, 2.5, 3.4, 4.3]) { b.moveTo(0, 0); b.lineTo(Math.cos(a) * 38, Math.sin(a) * 13); } strich(b, 2.5, "#2b8b66");
    if (blume) at(b, -10, -6, 0, 1, () => { for (const a of [-1.2, 1.2, -0.6, 0.6, 0]) at(b, 0, 0, a, 1, () => shape(b, ell(0, -17, 9, 18), a ? "#ffe3dc" : "#fffaf0", INK, 4)); shape(b, ell(0, -5, 9, 6), C.orange, INK, 3.5); });
  });
}

// ---------- Enten: Ursprung zwischen den Füßen, Blick nach links ----------
const LW = 6.5;
function bein(c, x, y, ph, gang, col = C.orange, kante = C.orange2) {
  const v = Math.sin(ph) * gang, h = Math.max(0, Math.cos(ph)) * 13 * gang, fx = x - v * 17, fy = y - h;
  c.beginPath(); c.moveTo(x, -42); c.lineTo(fx + 3, fy - 5); strich(c, 17, INK); strich(c, 8, col);
  at(c, fx, fy, h * 0.02, 1, () => { shape(c, d => { d.moveTo(12, -8); d.lineTo(-22, -7); d.quadraticCurveTo(-42, -1, -34, 5); d.lineTo(13, 5); d.closePath(); }, col, INK, 5.5); c.beginPath(); c.moveTo(-6, -4); c.lineTo(-15, 3); c.moveTo(-17, -4); c.lineTo(-26, 3); strich(c, 3, kante); });
}
const LEIB = d => { d.moveTo(-26, -168); d.bezierCurveTo(-26, -134, -20, -113, 12, -112); d.bezierCurveTo(44, -110, 66, -114, 80, -136); d.bezierCurveTo(88, -150, 104, -158, 112, -152); d.bezierCurveTo(112, -140, 122, -140, 121, -130); d.bezierCurveTo(116, -122, 124, -118, 116, -108); d.bezierCurveTo(112, -44, 62, -22, 2, -22); d.bezierCurveTo(-62, -22, -98, -50, -98, -88); d.bezierCurveTo(-98, -120, -88, -130, -88, -168); d.closePath(); };
const kopfForm = (kx, ky) => ell(kx, ky, 43, 40);
/** o: kopf [x, y], schau (1 nach vorn, -1 nach hinten), rot, auge, brust */
function enteMalen(c, e, o) {
  if (e.z.ertappt && e.x !== INSEL[0]) o = { ...o, schau: e.z.hin ? -1 : 1, auge: null, lid: 0, auf: false, blick: [-1, -0.1] };
  const [kx, ky] = o.kopf || [-60, -178], g = e.z.gang, br = o.brust || 0;
  bein(c, 22, 0, e.ph + Math.PI, g); bein(c, -20, 0, e.ph, g);
  c.save(); if (br) { c.translate(0, -40); c.rotate(br); c.translate(0, 40); }
  const kopf = kopfForm(kx, ky);
  shape(c, LEIB, null, INK, LW * 2); c.beginPath(); kopf(c); strich(c, LW * 2, INK);
  shape(c, LEIB, C.creme, null); shape(c, kopf, C.creme, null);
  inside(c, LEIB, () => {
    c.fillStyle = C.mitte; c.beginPath(); c.moveTo(-110, -78); c.bezierCurveTo(-60, -34, 60, -40, 130, -112); c.lineTo(130, 0); c.lineTo(-110, 0); c.fill();
    c.fillStyle = C.schatten; c.beginPath(); c.moveTo(-110, -56); c.bezierCurveTo(-50, -20, 60, -26, 130, -84); c.lineTo(130, 0); c.lineTo(-110, 0); c.fill();
    if (o.halsschatten !== false) { c.fillStyle = "rgba(214,160,140,.42)"; c.beginPath(); c.ellipse(kx + 2, ky + 40, 40, 13, 0, 0, TAU); c.fill(); }
  });
  if (o.band) o.band(c);
  if (!o.arm) fluegel(c, 8, o.fy || -84, o.fl || 0);
  at(c, kx, ky, o.rot || 0, 1, () => { c.scale(o.schau || 1, 1); gesicht(c, o); });
  if (o.arm) o.arm(c);
  c.restore();
}
function fluegel(c, x, y, r) {
  at(c, x, y, r, 1, () => {
    const f = d => { d.moveTo(-40, -8); d.bezierCurveTo(-30, -30, 32, -26, 76, -22); d.quadraticCurveTo(82, -8, 66, -6); d.quadraticCurveTo(68, 8, 50, 8); d.quadraticCurveTo(46, 22, 26, 20); d.bezierCurveTo(-10, 28, -44, 16, -40, -8); d.closePath(); };
    shape(c, f, C.fluegel, INK, 5.5); inside(c, f, () => { c.fillStyle = "#fffdf6"; c.beginPath(); c.ellipse(4, -24, 58, 13, 0.04, 0, TAU); c.fill(); }); c.beginPath(); c.moveTo(62, -7); c.quadraticCurveTo(46, -8, 36, -9); c.moveTo(47, 7); c.quadraticCurveTo(34, 8, 24, 5); strich(c, 4, INK);
  });
}
function gesicht(c, o) {
  c.fillStyle = "rgba(255,140,110,.5)"; c.beginPath(); c.ellipse(-4, 14, 12, 8, 0, 0, TAU); c.fill();
  // Schnabel
  if (o.auf) shape(c, d => { d.moveTo(-28, 6); d.quadraticCurveTo(-56, 16, -64, 32); d.quadraticCurveTo(-40, 36, -24, 20); d.closePath(); }, "#c9463a", INK, 5.5);
  shape(c, d => { d.moveTo(-31, -12); d.quadraticCurveTo(-46, -10, -58, 0); d.quadraticCurveTo(-78, 1, -78, 10); d.quadraticCurveTo(-70, 20, -28, 15); d.quadraticCurveTo(-20, 2, -31, -12); d.closePath(); }, C.orange, INK, 5.5);
  c.beginPath(); c.moveTo(-68, 10); c.quadraticCurveTo(-46, 13, -28, o.froh ? 5 : 9); strich(c, 3.5, C.orange2); c.fillStyle = "#ffd08a"; c.beginPath(); c.ellipse(-44, -2, 8, 3.4, -0.35, 0, TAU); c.fill();
  // Auge
  if (o.auge === "zu") { c.beginPath(); c.moveTo(-28, -14); c.quadraticCurveTo(-15, 0, -1, -14); strich(c, 6, INK); c.beginPath(); c.moveTo(-27, -11); c.lineTo(-33, -6); c.moveTo(-15, -6); c.lineTo(-16, 1); c.moveTo(-3, -11); c.lineTo(3, -6); strich(c, 4, INK); }
  else {
    const E = ell(-14, -14, 14, 16), [bx, by] = o.blick || [-1, 0]; shape(c, E, "#fff", INK, 5); inside(c, E, () => { c.fillStyle = INK; c.beginPath(); c.arc(-14 + bx * 6, -14 + by * 7, 8, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(-16 + bx * 6, -18 + by * 7, 2.8, 0, TAU); c.fill(); if (o.lid) { c.fillStyle = "#f0dfc4"; c.fillRect(-32, -34, 40, 34 * o.lid); } });
    if (o.lid) { c.beginPath(); c.moveTo(-28, -34 + 34 * o.lid); c.lineTo(0, -34 + 34 * o.lid); strich(c, 5, INK); }
  }
  if (o.braue) { c.beginPath(); c.moveTo(-34, -24); c.lineTo(2, -38); strich(c, 8, INK); }
  if (o.schopf !== false) { c.beginPath(); c.moveTo(4, -38); c.quadraticCurveTo(12, -54, 25, -52); c.moveTo(8, -38); c.quadraticCurveTo(20, -44, 30, -40); strich(c, 6.5, INK); }
}
function pfeife(c, x, y, r) { at(c, x, y, r, 1, () => { shape(c, d => { d.moveTo(-30, -11); d.lineTo(4, -11); d.arc(6, 5, 16, -1.6, 2.7); d.lineTo(-9, 3); d.lineTo(-30, 3); d.closePath(); }, "#ffc93c", INK, 5); shape(c, ell(7, 5, 6), "#a8651a", INK, 3); }); }
function frosch(c, e, t) {
  const g = e.z.gang, bl = Math.sin(t * 1.4) > 0 ? -1 : 1;
  for (const [x, p] of [[26, Math.PI], [-20, 0]]) { const v = Math.sin(e.ph + p) * 17 * g, h = Math.max(0, Math.cos(e.ph + p)) * 14 * g; c.beginPath(); c.moveTo(x + 6, -48); c.quadraticCurveTo(x + 34, -26, x - v + 4, -6 - h); strich(c, 23, INK); strich(c, 12, C.frosch2); at(c, x - v, -h, 0, 1, () => shape(c, d => { d.moveTo(14, -9); d.lineTo(-16, -8); d.quadraticCurveTo(-44, -10, -44, -1); d.quadraticCurveTo(-34, 0, -40, 6); d.lineTo(14, 6); d.closePath(); }, C.frosch, INK, 5.5)); }
  // schief angeklebte Federn als Schwanz, jede mit einem Streifen Klebeband
  for (const a of [-1.05, -0.5, 0.12]) at(c, 72, -90, a, 1.1, () => shape(c, d => { d.moveTo(-8, -8); d.quadraticCurveTo(24, -26, 54, -5); d.quadraticCurveTo(28, 15, -8, 8); d.closePath(); }, C.creme, INK, 5.5));
  const L = d => { d.moveTo(-14, -140); d.bezierCurveTo(24, -120, 84, -112, 90, -76); d.bezierCurveTo(92, -40, 46, -24, 0, -24); d.bezierCurveTo(-58, -24, -92, -50, -92, -84); d.bezierCurveTo(-92, -112, -84, -120, -80, -140); d.closePath(); };
  shape(c, L, C.frosch, INK, LW * 2); shape(c, L, C.frosch, null);
  inside(c, L, () => { c.fillStyle = "#e9f5b4"; c.beginPath(); c.ellipse(-66, -62, 48, 54, 0.2, 0, TAU); c.fill(); c.fillStyle = "rgba(20,105,90,.35)"; c.beginPath(); c.moveTo(-110, -52); c.bezierCurveTo(-40, -24, 40, -34, 100, -84); c.lineTo(100, 0); c.lineTo(-110, 0); c.fill(); c.fillStyle = C.frosch2; for (const [x, y, r] of [[36, -104, 9], [58, -84, 7], [16, -108, 6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } });
  // Papierflügel, mit Klebeband befestigt
  at(c, 8, -76, 0.2, 1, () => { fluegel(c, -4, 4, 0); shape(c, box(-44, -14, 30, 13, 2), "#ffe07a", INK, 3.5); });
  at(c, 70, -92, 0.5, 1, () => shape(c, box(-17, -7, 32, 14, 2), "#ffe07a", INK, 3.5));
  // Kopf mit Glupschaugen
  const ab = e.z.pfiff ? Math.sin(e.z.pfiff * Math.PI) : 0, weg = e.z.ertappt ? Math.sin(Math.min(1, e.z.ertappt * 1.15) * Math.PI) : 0, ru = 0.42 + Math.sin(t * 2.2) * 0.07 + ab * 0.6;
  at(c, -44, -160, 0, 1.16, () => {
    for (const x of [-24, 28]) { c.beginPath(); c.arc(x, -32, 25, 0, TAU); strich(c, 13, INK); }
    const H = ell(0, 0, 64, 40); c.beginPath(); H(c); strich(c, 13, INK); shape(c, H, C.frosch, null); c.fillStyle = C.frosch; for (const x of [-24, 28]) { c.beginPath(); c.arc(x, -32, 25, 0, TAU); c.fill(); }
    inside(c, H, () => { c.fillStyle = "#e9f5b4"; c.beginPath(); c.ellipse(-8, 36, 60, 26, 0, 0, TAU); c.fill(); });
    for (const x of [-24, 28]) { shape(c, ell(x, -34, 17, 18), "#fff", INK, 4.5); c.fillStyle = INK; c.beginPath(); c.arc(x + bl * 8, -35, 8.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + bl * 8 - 2, -39, 3, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(-50, 2); c.bezierCurveTo(-36, 16, -26, 0, -12, 10); c.bezierCurveTo(4, 20, 14, 4, 50, 6); strich(c, 5.5, INK);
    // Schnur und Pappschnabel
    c.beginPath(); c.moveTo(-40, 26); c.quadraticCurveTo(14, 32, 62, -8); strich(c, 9, INK); strich(c, 4, "#fff0d0");
    at(c, 63, -8, 0, 1, () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(22, -22, 27, -6); c.quadraticCurveTo(24, 6, 0, 0); c.moveTo(0, 0); c.quadraticCurveTo(12, 16, 26, 20); strich(c, 9, INK); strich(c, 4, "#fff0d0"); });
    // der Pappschnabel ist schon weit nach unten gerutscht
    if (weg) { c.beginPath(); for (const q of [-8, 10]) { c.moveTo(-46, 8 + q); c.lineTo(-40 - weg * 74, 16 + q - weg * 52); } strich(c, 8, INK); strich(c, 3.5, "#fff0d0"); }
    at(c, -34 - weg * 78, 20 + ab * 16 - weg * 54, -ru + weg * 0.9, 1.05, () => { shape(c, d => { d.moveTo(6, -20); d.quadraticCurveTo(-18, -20, -34, -5); d.quadraticCurveTo(-52, -4, -68, -10); d.quadraticCurveTo(-82, 2, -66, 14); d.quadraticCurveTo(-30, 26, 6, 20); d.closePath(); }, C.orange, INK, 6); c.beginPath(); c.moveTo(-66, 3); c.quadraticCurveTo(-36, 9, -14, 5); strich(c, 4, C.orange2); shape(c, box(-13, -8, 15, 13, 2), "#ffe07a", INK, 3); });
    for (const [x, y, p] of [[62, -50, 0], [80, -28, 0.5]]) { const u = (t * 0.8 + p) % 1; at(c, x + u * 8, y + u * 16, -0.5, 1 - u * 0.4, () => shape(c, d => { d.moveTo(0, -15); d.bezierCurveTo(12, 2, 8, 11, 0, 11); d.bezierCurveTo(-8, 11, -12, 2, 0, -15); d.closePath(); }, "#7fdcf0", INK, 4)); }
  });
}
function kleine(c, e, t) {
  // rennt: Beine als Wirbel, Flügel weg, Seerosenblatt fliegt fast davon
  for (let i = 0; i < 5; i++) { const a = e.ph * 0.9 + i * TAU / 5, x = -4 + Math.cos(a) * 32, y = -20 + Math.sin(a) * 20; c.globalAlpha *= i > 1 ? 0.55 : 1; c.beginPath(); c.moveTo(-2, -44); c.lineTo(x, y); strich(c, 15, INK); strich(c, 7, C.orange); at(c, x, y, a * 0 + Math.cos(a) * 0.4, 1, () => shape(c, d => { d.moveTo(10, -7); d.lineTo(-22, -7); d.quadraticCurveTo(-36, 0, -28, 6); d.lineTo(10, 6); d.closePath(); }, C.orange, INK, 5.5)); if (i > 1) c.globalAlpha /= 0.55; }
  c.save(); c.translate(0, -14); c.rotate(-0.17);
  const L = d => { d.moveTo(-20, -110); d.bezierCurveTo(20, -104, 58, -108, 88, -122); d.bezierCurveTo(90, -60, 50, -30, 0, -30); d.bezierCurveTo(-60, -30, -78, -70, -70, -110); d.closePath(); }, H = ell(-48, -138, 54, 50);
  shape(c, L, null, INK, 15); c.beginPath(); H(c); strich(c, 15, INK); shape(c, L, "#ffe27a", null); shape(c, H, "#ffe27a", null);
  inside(c, L, () => { c.fillStyle = "#e9ae4c"; c.beginPath(); c.ellipse(0, -22, 100, 34, -0.15, 0, TAU); c.fill(); });
  at(c, 8, -84, -0.65 + Math.sin(t * 17) * 0.3, 1, () => shape(c, d => { d.moveTo(-14, -10); d.quadraticCurveTo(30, -30, 66, -10); d.quadraticCurveTo(58, 4, 44, 4); d.quadraticCurveTo(20, 20, -14, 10); d.closePath(); }, "#fff6d2", INK, 6));
  at(c, -48, -138, 0, 1.18, () => gesicht(c, { auf: true, blick: [-1, 0.1], schopf: false }));
  at(c, -26, -196, 0.3 + Math.sin(t * 12) * 0.05, 1, () => { const B = d => { d.moveTo(4, -8); d.ellipse(0, 0, 74, 23, 0, -1.1, TAU - 1.7); d.closePath(); }; shape(c, B, "#46b57a", INK, 7); inside(c, B, () => { c.fillStyle = "#8fe08a"; c.beginPath(); c.ellipse(-20, -14, 60, 13, 0, 0, TAU); c.fill(); }); at(c, 34, -12, 0.25, 0.9, () => { for (const a of [-1, 1, 0]) at(c, 0, 0, a, 1, () => shape(c, ell(0, -15, 9, 17), "#ffd9d2", INK, 5)); }); });
  c.restore();
}
function anfuehrerin(c, e, t) {
  const p = e.z.pfiff > 0;
  enteMalen(c, e, {
    braue: true, lid: 0.3, blick: [-1, 0.3], schopf: false, kopf: [-62, -186], halsschatten: false, brust: 0.06,
    band: q => { q.beginPath(); q.moveTo(-90, -146); q.quadraticCurveTo(-58, -126, -26, -142); strich(q, 13, INK); strich(q, 6, C.orange); },
  });
  // Trillerpfeife fest im Schnabel, die Schnur läuft zum Halsband
  at(c, -5, 4, 0.06, 1, () => {
    c.beginPath(); c.moveTo(-150, -164); c.quadraticCurveTo(-138, -112, -88, -142); strich(c, 10, INK); strich(c, 4.5, C.orange);
    at(c, -152, -178, 0, 1, () => { c.scale(-1.55, 1.55); pfeife(c, 0, 0, 0.06); });
    if (p) { c.beginPath(); for (const a of [-0.6, 0, 0.6]) { c.moveTo(-196 - Math.cos(a) * 6, -180 + Math.sin(a) * 30); c.lineTo(-196 - Math.cos(a) * 44, -180 + Math.sin(a) * 66); } strich(c, 9, INK); }
  });
}
/** Zählblase: fünf Striche, dann der sechste in Froschgrün mit Fragezeichen */
function zaehlen(c, e) {
  if (e.z.pfiff) return; const s = e.s;
  at(c, e.x + 92 * s, e.y - 316 * s, 0, 0.98, () => {
    const f = d => { d.moveTo(-92, -20); d.quadraticCurveTo(-92, -48, -62, -48); d.lineTo(76, -48); d.quadraticCurveTo(104, -48, 104, -20); d.lineTo(104, 12); d.quadraticCurveTo(104, 38, 76, 38); d.lineTo(-18, 38); d.lineTo(-44, 64); d.lineTo(-50, 38); d.quadraticCurveTo(-92, 38, -92, 12); d.closePath(); };
    shape(c, f, "#fffdf4", INK, 6);
    c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-66 + i * 19, -27); c.lineTo(-68 + i * 19, 19); } c.moveTo(-78, 15); c.lineTo(4, -23); strich(c, 7.5, INK);
    c.beginPath(); c.moveTo(34, -27); c.lineTo(32, 19); strich(c, 15, INK); strich(c, 8, "#66c94f");
    c.beginPath(); c.moveTo(56, -14); c.bezierCurveTo(56, -36, 88, -34, 84, -14); c.bezierCurveTo(82, -4, 70, -4, 70, 7); strich(c, 7.5, INK); c.beginPath(); c.arc(70, 20, 5, 0, TAU); c.fillStyle = INK; c.fill();
  });
}
const REIHE = [
  anfuehrerin,
  (c, e) => enteMalen(c, e, { blick: [-1, -0.2], froh: true, brust: 0.03 }),
  (c, e) => enteMalen(c, e, { rot: 0.16, blick: [-0.9, -0.5], auf: true, froh: true, kopf: [-60, -182] }),   // schnattert ein Marschlied
  (c, e) => enteMalen(c, e, { auge: "zu", froh: true, brust: 0, rot: 0.22, kopf: [-64, -194], band: gurt, fy: -72 }),
  (c, e, t) => enteMalen(c, e, { lid: 0.62, blick: [-0.6, 0.4], kopf: [-62, -170 + Math.sin(t * 2) * 4], rot: -0.12 }),
  frosch, kleine,
];
const setzen = (c, e, fn) => { c.save(); c.translate(e.x, e.y - e.hub); c.rotate(kipp(e)); c.scale((Math.sign(e.dir || 1) * Math.max(0.6, Math.abs(e.dir))) * e.s, e.s); fn(); c.restore(); };

/** Bauchgurt: hält den Korb, läuft unter dem Flügel durch */
function gurt(c) {
  inside(c, LEIB, () => { const f = d => { d.moveTo(12, -120); d.quadraticCurveTo(-8, -70, 6, -14); d.lineTo(34, -14); d.quadraticCurveTo(20, -70, 40, -120); d.closePath(); }; shape(c, f, "#e8542c", INK, 5.5); c.beginPath(); c.moveTo(20, -118); c.quadraticCurveTo(0, -70, 14, -14); strich(c, 5, "#ff9a55"); });
}
/** Runder Flechtkorb auf dem Rücken: innen (hinter dem Ball) und vorn (vor dem Ball) */
function nest(c, vorn) {
  const [x, y] = KORB, B = 55, H = 13;
  if (!vorn) { shape(c, ell(x, y, B, H), "#6e3518", INK, 6); return; }
  const f = d => { d.moveTo(x - B, y); d.bezierCurveTo(x - B - 4, y + 34, x - 44, y + 58, x - 24, y + 61); d.quadraticCurveTo(x, y + 65, x + 24, y + 61); d.bezierCurveTo(x + 44, y + 58, x + B + 4, y + 34, x + B, y); d.ellipse(x, y, B, H, 0, 0, Math.PI); d.closePath(); };
  shape(c, f, "#d98a35", INK, 6);
  inside(c, f, () => {
    // Geflecht: versetzte helle Bögen in vier Reihen
    for (let k = 0; k < 4; k++) for (let i = -4; i <= 4; i++) { const u = (i + (k % 2) * 0.5) / 4, X = x + Math.sin(u * 1.35) * 56, Y = y + 23 + k * 12.5 - u * u * 11, q = 9.5 * Math.cos(u * 1.2); if (q > 1) shape(c, ell(X, Y, q, 5.6, -u * 0.35), k ? "#f6bd62" : "#ffd384", "#7a3b17", 3.2); }
    c.fillStyle = "rgba(120,40,30,.28)"; c.beginPath(); c.moveTo(x + 22, y); c.quadraticCurveTo(x + 30, y + 40, x + 4, y + 70); c.lineTo(x + 70, y + 70); c.lineTo(x + 70, y - 10); c.fill();
  });
  // Rand als dicker Zopf
  const rand = d => d.ellipse(x, y, B, H, 0, -0.12, Math.PI + 0.12);
  c.beginPath(); rand(c); strich(c, 19, INK); c.beginPath(); rand(c); strich(c, 9.5, "#ffcf73");
  c.beginPath(); for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI, X = x + Math.cos(a) * B, Y = y + Math.sin(a) * H; c.moveTo(X - 4, Y - 4); c.lineTo(X + 4, Y + 4); } strich(c, 3.2, "#a8581f");
}
/** Aufprallkranz am Korbrand: kurze Strahlen und Halme, der Ball ist gerade hineingeplumpst */
function aufprall(c) {
  const [x, y] = KORB, z = [[-0.62, 1.1], [-0.3, 1], [0.02, 0.8], [-0.95, 0.9]];
  for (const [w, h] of [[9 + 7, INK], [8, "#fff3a8"]]) { c.beginPath(); for (const [a, l] of z) { const dx = Math.cos(a), dy = Math.sin(a) * 0.9; c.moveTo(x + dx * 70, y + dy * 62); c.lineTo(x + dx * (70 + 27 * l), y + dy * (62 + 27 * l)); } strich(c, w, h); }
}
/** Zwei Bugwellen vor der Brust: zeigen, wohin die Ente den Ball trägt */
function bug(c, e, t) {
  const d = Math.sign(e.dir) || 1; c.save(); c.translate(e.x, e.y + 4); c.scale(d, 1);
  for (const j of [1, 0]) { const x = -104 - j * 36 - (e.z.gang ? Math.sin(t * 5 - j) * 4 : 0), h = 27 - j * 6; const p = () => { c.beginPath(); c.moveTo(x + 40, -h); c.quadraticCurveTo(x + 4, -h * 0.75, x - 12, 0); c.quadraticCurveTo(x + 4, h * 0.75, x + 40, h); c.quadraticCurveTo(x + 18, h * 0.5, x + 11, 0); c.quadraticCurveTo(x + 18, -h * 0.5, x + 40, -h); c.closePath(); }; p(); strich(c, 7, "#0d4a50"); c.fillStyle = "#fff6d2"; c.fill(); }
  c.restore();
}
/** Echtes Spiegelbild: gekippte Silhouette in dunklem Türkis, von wenigen Wellen zerschnitten, läuft nach unten aus */
function spiegel(c, e, i, t) {
  const len = i === 3 ? 58 : i === 5 ? 118 : 74, s = e.s * (i === 6 ? 0.85 : 1);
  c.save(); c.beginPath();
  for (let y = e.y - 4, k = 0; y < e.y + len; k++) { const h = 17 - k * 1.2, w = 170 * e.s, v = Math.sin(t * 2 + k * 1.7 + i) * 3; c.moveTo(e.x - w, y + v); c.quadraticCurveTo(e.x, y - v, e.x + w, y + v); c.lineTo(e.x + w, y + h - v); c.quadraticCurveTo(e.x, y + h + v, e.x - w, y + h - v); c.closePath(); y += h + 5; }
  c.clip(); c.fillStyle = lin(c, e.y, e.y + len, [[0, "rgba(5,48,64,.5)"], [0.55, "rgba(5,48,64,.36)"], [1, "rgba(5,48,64,0)"]]);
  c.translate(e.x, e.y + 2); c.scale((e.dir < 0 ? -1 : 1) * Math.max(0.6, Math.abs(e.dir)) * s, -0.62 * s); c.beginPath();
  for (const x of [-28, 14]) c.rect(x, -40, 15, 40);
  if (i === 5) { c.moveTo(94, -80); c.ellipse(0, -80, 94, 56, 0, 0, TAU); c.moveTo(30, -160); c.ellipse(-44, -160, 74, 46, 0, 0, TAU); for (const x of [-72, -12]) { c.moveTo(x + 29, -197); c.arc(x, -197, 29, 0, TAU); } poly([[-80, -160], [-80, -118], [-158, -112]])(c); }
  else { LEIB(c); const [kx, ky] = i === 3 ? [-64, -194] : [-60, -178]; c.moveTo(kx + 43, ky); c.ellipse(kx, ky, 43, 40, 0, 0, TAU); poly([[kx - 34, ky - 12], [kx - 34, ky + 16], [kx - 80, ky + 8]])(c); }
  c.fill(); c.restore();
}
/** Der ertappte Frosch */
function quak(c, e) {
  const g = e.z.ertappt; if (g < 0.2 || g > 0.95) return;
  at(c, e.x + 78, e.y - 262, 0.04, back(clamp((g - 0.2) * 5, 0, 1)), () => { shape(c, d => { d.moveTo(-60, -30); d.lineTo(60, -30); d.quadraticCurveTo(78, -30, 78, -10); d.lineTo(78, 10); d.quadraticCurveTo(78, 28, 60, 28); d.lineTo(-20, 28); d.lineTo(-52, 52); d.lineTo(-46, 28); d.quadraticCurveTo(-78, 28, -78, 10); d.lineTo(-78, -10); d.quadraticCurveTo(-78, -30, -60, -30); d.closePath(); }, "#fffdf4", INK, 6); c.fillStyle = "#2f8a43"; c.font = "40px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Quak?", 0, 1); });
}
/** Tritt im flachen Wasser: runder heller Fleck mit Ring, ohne Spitze (sonst liest er sich als Pfeil) */
function tritt(c, x, y, s, a) { c.fillStyle = `rgba(255,220,150,${a * 0.75})`; c.beginPath(); c.ellipse(x, y, 11 * s, 4.2 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y, 20 * s, 7.6 * s, 0, 0, TAU); strich(c, 3.4, `rgba(255,236,196,${a})`); }
function spur(c, e, i, t) {
  // hinter den Füßen: Bugwellen, dann verblassende Fußspuren. Alles öffnet sich nach hinten, die Reihe zieht also nach vorn
  const d = Math.sign(e.dir) || 1, k = e.s;
  c.save(); c.translate(e.x, e.y + 2); c.scale(d, 1);
  c.fillStyle = "rgba(4,38,52,.42)"; c.beginPath(); c.ellipse(4, 3, 92 * k, 12 * k, 0, 0, TAU); c.fill();
  for (let j = 0; j < 3; j++) { const u = (j + (t * 0.8) % 1) / 3, x = (mix(-46, 60, u)) * k, h = mix(6, 25, u) * k; c.globalAlpha = Math.min(1, u * 5) * (1 - u * 0.75); c.beginPath(); c.moveTo(x + h * 3.2, 4 - h); c.quadraticCurveTo(x - h * 1.6, 4, x + h * 3.2, 4 + h); strich(c, 4, "#fff0cc"); }
  c.globalAlpha = 1; for (let j = 0; j < 3; j++) tritt(c, (74 + j * 42) * k, 4 + (j % 2 ? 11 : -5) * k, k * (1.05 - j * 0.2), 0.9 - j * 0.25);
  c.beginPath(); for (const q of [-1, 1]) { c.moveTo(-52 * k, 3 + q * 3); c.quadraticCurveTo(30 * k, 3 + q * 13 * k, 150 * k, 3 + q * 24 * k); } strich(c, 3.4, linX(c, -52 * k, 150 * k, [[0, "rgba(255,240,204,.95)"], [1, "rgba(255,240,204,0)"]]));
  c.restore();
}
/** Flugspur wie ein Kometenschweif: hinten spitz und zart, zum Ball hin breit und deckend; dunkelroter Saum gegen den hellen Himmel */
function flugspur(c, b, d) {
  const n = 30, P = u => [b.x + d * 235 * (1 - Math.cos(u * 1.95)), b.y - Math.sin(u * 1.95) * 238], [ex, ey] = P(1);
  const schweif = (br, u1, col) => {
    const o = [], w = []; for (let i = 0; i <= n; i++) { const u = i / n * u1, [x, y] = P(u), [x1, y1] = P(u + 0.01), l = Math.hypot(x1 - x, y1 - y), q = br * (1 - i / n) ** 0.85; o.push([x - (y1 - y) / l * q, y + (x1 - x) / l * q]); w.unshift([x + (y1 - y) / l * q, y - (x1 - x) / l * q]); }
    const g = c.createLinearGradient(b.x, b.y, ex, ey - 40); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.6, `rgba(${col},.95)`); g.addColorStop(1, `rgba(${col},.35)`); c.fillStyle = g; c.beginPath(); poly([...o, ...w])(c); c.fill();
  };
  schweif(BALL * 1.16, 1, "190,44,84"); schweif(BALL * 0.93, 0.93, "255,122,72"); schweif(BALL * 0.62, 0.8, "255,250,226");
}

export default {
  name: "Entenparade", satz: "Sieben Enten watscheln durchs Feld. Landet der Ball auf einer, reitet er mit.",
  zeit: 2,
  arena: {
    bg(b, R) {
      const w = R.x1 - R.x0, r = rng(31);
      const [sx, sy] = SONNE;
      b.fillStyle = lin(b, R.y0, FT, [[0, "#e8637a"], [0.3, "#f98d74"], [0.62, "#ffbd78"], [1, "#ffe39a"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
      // Morgensonne mit Strahlen
      glow(b, sx, sy, 640, "255,236,150", 0.85);
      inside(b, d => d.rect(R.x0, R.y0, w, FT - R.y0), () => { for (let i = 0; i < 15; i++) { const a = Math.PI + (i + 0.5) / 15 * Math.PI, q = 0.055 + (i % 3) * 0.012; b.fillStyle = (() => { const g = b.createRadialGradient(sx, sy, 100, sx, sy, 980); g.addColorStop(0, "rgba(255,246,190,.6)"); g.addColorStop(1, "rgba(255,236,170,.06)"); return g; })(); b.beginPath(); b.moveTo(sx, sy); b.lineTo(sx + Math.cos(a - q) * 1300, sy + Math.sin(a - q) * 1300); b.lineTo(sx + Math.cos(a + q) * 1300, sy + Math.sin(a + q) * 1300); b.fill(); } });
      for (const [x, y, l] of [[400, -178, 170], [1350, -190, 200], [560, -60, 120]]) { b.fillStyle = "rgba(255,226,190,.75)"; b.beginPath(); b.ellipse(x, y, l, 10, 0, 0, TAU); b.ellipse(x + l * 0.3, y - 13, l * 0.5, 11, 0, 0, TAU); b.fill(); }
      const nebel = (y, a) => { b.fillStyle = lin(b, y - 70, y + 60, [[0, "rgba(255,226,160,0)"], [0.6, `rgba(255,226,160,${a})`], [1, "rgba(255,226,160,0)"]]); b.fillRect(R.x0, y - 70, w, 130); };
      for (const [x, q, h] of [[180, 400, 330], [470, 230, 210], [1230, 270, 330], [1580, 400, 430]]) berg(b, x, 300, q, h, "#e58b8e", "rgba(255,214,150,.35)", r);
      nebel(170, 0.55);
      b.fillStyle = lin(b, sy - 118, sy + 118, [[0, "#fffdf0"], [1, "#ffe57e"]]); b.beginPath(); b.arc(sx, sy, 118, 0, TAU); b.fill();
      for (const [x, q, h] of [[325, 270, 215], [620, 180, 130], [1110, 190, 170], [1400, 320, 260]]) berg(b, x, 320, q, h, "#b0688c", "rgba(255,190,150,.38)", r);
      nebel(255, 0.7);
      terrassen(b, R, i => { if (i === 2) pavillon(b, HOF, 200, 0.92); });
      // Bambus als Rahmen
      const rb = rng(8); for (const [x, q, n] of [[132, 10, -36], [84, 14, -16], [26, 17, 18]]) bambus(b, x, R.y0 - 20, FT + 12, q, n, rb);
      for (const [x, y, s] of [[60, -120, 1], [120, -190, 1.05], [30, -10, 0.8], [96, 60, 0.7], [10, -215, 1.15]]) blaetter(b, x, y, s, rb);
      for (const [x, q, n] of [[1722, 14, 14], [1762, 17, -10]]) bambus(b, x, R.y0 - 20, FT + 12, q, n, rb);
      for (const [x, y, s] of [[1730, -170, 1.05], [1712, -40, 0.8], [1770, -225, 1.1]]) blaetter(b, x, y, s, rb);
      wasser(b, R);
      // Damm an der hinteren Feldkante
      b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1 + 30; x += 30) b.lineTo(x, FT + Math.sin(x * 0.02) * 2); strich(b, 19, C.linie); strich(b, 9, "#58b868");
      b.beginPath(); for (let x = R.x0; x < R.x1; x += 13) { b.moveTo(x, FT - 3); b.lineTo(x + (r() - 0.5) * 9, FT - 8 - r() * 10); } strich(b, 4, C.jade2);
      reislinien(b);
      insel(b, ...INSEL);
      K.front(b, R, "", "#0d3f4c", "", true);
      for (const [x, y, s, f] of [[60, 700, 1.05, 1], [1700, 694, 1.1, 1], [1600, 716, 0.8, 0], [1236, 704, 0.8, 0]]) seerose(b, x, y, s, f);
    },
    mid(c, s) {
      const t = s.t;
      for (const [y, v, a, l] of [[205, 9, 0.5, 330], [262, -6, 0.42, 270]]) for (let i = 0; i < 3; i++) { const p = 1000, x = (((i * p + t * v * 2 + y) % (3 * p)) + 3 * p) % (3 * p) - 600; c.fillStyle = `rgba(255,232,190,${a})`; c.beginPath(); c.ellipse(x, y, l, 13, 0, 0, TAU); c.ellipse(x + 80, y - 13, l * 0.5, 11, 0, 0, TAU); c.fill(); }
      bueffel(c, 545, stufe(2, 545) + 16, 0.5, t);
      for (let i = 0; i < 4; i++) { const x = 1060 - ((t * 26 + i * 52) % 1500) + (i % 2) * 14, y = -64 + Math.abs(i - 1) * 21 + Math.sin(t + i) * 5, f = Math.sin(t * 6 + i) * 9; c.beginPath(); c.moveTo(x - 19, y - f); c.quadraticCurveTo(x - 8, y - 9, x, y + 3); c.quadraticCurveTo(x + 8, y - 9, x + 19, y - f); strich(c, 5, "#8a3f5e"); }
      for (let i = 0; i < 9; i++) { const u = (t * 0.35 + i * 0.37) % 1, x = 90 + (i * 613 % 1600), y = 360 + (i * 97 % 90); c.globalAlpha = Math.sin(u * Math.PI) * 0.8; c.beginPath(); c.ellipse(x, y, 40 * u + 10, 2.5, 0, 0, TAU); c.fillStyle = "#ffe0a8"; c.fill(); } c.globalAlpha = 1;
    },
  },
  lage(t) {
    const z = zug(t), b = ballOrt(t);
    return { p: [{ x: 262 + Math.sin(t * 3) * 6, h: 0, dir: 1, kick: 0, mood: "sad" }, { x: 1300 + z.off * 0.6, h: 0, dir: -1, mood: "angry" }], b: { ...b, r: BALL, a: 0.25 - z.off * 0.004, vx: 0, vy: 0 } };
  },
  hinten(c, s) {
    const t = s.t, es = REIHE.map((_, i) => ente(i, t));
    es.forEach((e, i) => { if (i) { spiegel(c, e, i, t); spur(c, e, i, t); } });
    if (!es[3].z.pfiff) bug(c, es[3], t);
    for (const i of [0, 1, 2, 3, 4, 5, 6]) setzen(c, es[i], () => REIHE[i](c, es[i], t));
    // Spritzer der Kleinen
    const e = es[6]; for (let i = 0; i < 7; i++) { const u = (t * 1.9 + i / 7) % 1, d = Math.sign(e.dir) || 1; K.shape(c, ell(e.x + d * (18 + u * (40 + i * 9)), e.y - Math.sin(u * Math.PI) * (16 + i * 6), 7.5 * (1 - u * 0.5)), "#8fe3ea", INK, 3.5); }
    zaehlen(c, es[0]); quak(c, es[5]);
    const d3 = es[3].dir < 0 ? -1 : 1; setzen(c, es[3], () => nest(c, false));
    if (es[3].z.gang) { flugspur(c, ballOrt(t), d3); setzen(c, es[3], () => aufprall(c)); }
  },
  vorn(c, s) {
    // vorderer Rand des Nests: der Ball sitzt sicher darin
    setzen(c, ente(3, s.t), () => nest(c, true));
  },
};
