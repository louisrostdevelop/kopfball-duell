// Floh-Liga, Siegerfassung: Das Feld ist der gekämmte Rücken eines riesigen Hundes im Abendlicht. Wo die rosa Juckstelle
// anschwillt, kratzt gleich die Hinterpfote, und alles fliegt hoch: Ball, beide Köpfe und die halbe Fankurve der Flöhe.
// Ablauf (10 s, geschlossen): Juckstelle in der Mitte überrascht beide, die zweite nutzt Nala mit Absicht.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, mix, poly, rng, shape, smooth, streu, strich } = K;

// ---------- Farben ----------
const F = { hell: "#ffd694", licht: "#f8ba69", fell: "#e99a48", tief: "#c06d31", creme: "#fff3da", cremeT: "#e9c493", ohr: "#8c4523", ohrH: "#b4622f", ohrT: "#5d2a18", rosa: "#ff9db0", rosaT: "#e56a88", rosaH: "#ffc9d2", tuerkis: "#1bbcb6", tuerkisT: "#0b7d86", tuerkisH: "#7ff0e2", rost: "#c4642c", rostH: "#e18a47", rostT: "#8a3f1f", sonne: "#ffe9a6" };
const SONNE = [884, 62], SCH = "104,40,44";               // Schatten im Fell sind rotviolett, nie grau

// ---------- Zeitplan ----------
const T = 10, VOR = 1.5, KA = 2.6, KB = 6.4, HIEB = 0.42, KR = HIEB * 3;   // Ankündigung, zwei Kratzer, drei Hiebe je Kratzer
const XA = 985, XB = 1335, ph = t => ((t % T) + T) % T;
/** u = Sekunden seit dem ersten Hieb des letzten Kratzers (an x), v = Sekunden bis zum nächsten (negativ, an xv) */
const lauf = t => { const f = ph(t), b = f >= KB; return { b, x: b ? XB : XA, u: f - (b ? KB : KA), v: f < KA ? f - KA : f < KB ? f - KB : f - T - KA, xv: f < KA || b ? XA : XB }; };
const warnung = (u, v) => Math.max(smooth((v + VOR) / 0.3), u < 0 ? 0 : 1 - smooth(u / 0.12));
const ein = u => (u < 0 ? 0 : u < 0.1 ? eo(u / 0.1) : u < KR ? 1 : 1 - smooth((u - KR) / 0.6));
/** 0 = Pfote im Fell, 1 = Pfote hochgerissen */
const hieb = u => (u < 0 || u > KR ? 0 : 0.5 - 0.5 * Math.cos(u / HIEB * TAU));
/** Stoß bei jedem Hieb, klingt rasch aus */
const stoss = u => (u < 0 || u > KR + 0.5 ? 0 : Math.exp(-(u % HIEB) * 7) * (u < KR ? 1 : 0));
const wonneVon = u => (u < 0 ? 0 : smooth(u / 0.1) * (1 - smooth((u - KR - 0.7) / 0.9)));

// ---------- Wege ----------
/** Abschnitte [t, x, y, g, e]: mit g fliegt es im Bogen zum nächsten Punkt, ohne g läuft es weich dorthin; e = Seitwärtsflug spät (2) */
const bahn = P => t => {
  const f = ph(t); let i = 0; while (i < P.length - 2 && f >= P[i + 1][0]) i++;
  const [t0, x0, y0, g, e = 1] = P[i], [t1, x1, y1] = P[i + 1], d = t1 - t0, s = clamp(f - t0, 0, d), k = s / d;
  if (g === "roll") return [mix(x0, x1, k), mix(y0, y1, k)];
  if (!g) return [mix(x0, x1, smooth(k)), mix(y0, y1, smooth(k))];
  return [mix(x0, x1, k ** e), y0 + ((y1 - y0) / d - 0.5 * g * d) * s + 0.5 * g * s * s];
};
const kalle = bahn([[0, 632, 0], [0.45, 668, 0], [1.25, 706, 0], [2.3, 876, 0], [KA, 880, 0, -1890], [KA + 1.44, 736, 0], [5.1, 610, 0], [KB + 0.06, 560, 0, -2300], [KB + 0.56, 540, 0], [7.68, 404, 0, -1900], [8.32, 396, 0], [9.5, 590, 0], [T, 632, 0]]);
const nala = bahn([[0, 1290, 0], [0.9, 1240, 0, -2000], [1.52, 1238, 0], [2.35, 1204, 0], [KA + 0.03, 1204, 0, -1750], [KA + 1.01, 1400, 0], [5.1, 1424, 0], [5.7, 1404, 0], [KB, 1404, 0, -1890], [KB + 1.44, 1236, 0], [9.2, 1290, 0], [T, 1290, 0]]);
const ballBahn = bahn([[0, 700, 612, "roll"], [0.35, 714, 612, 1700], [1.22, 1182, 500, 1800], [1.95, 1046, 612, 1500], [2.28, 1016, 574, 900], [KA, 1022, 570, 2200, 2], [KA + 1, 870, 146, 900], [4.25, 1636, 392, 1500], [5.1, 1344, 606, 1500], [5.42, 1336, 588, 900], [5.7, 1333, 574, "roll"], [KB, 1332, 570, 2200], [KB + 1, 1196, 150, 900], [8, 442, 452, 2100], [8.92, 604, 612, 1900], [9.3, 652, 612, 1500], [9.55, 676, 612, "roll"], [T, 700, 612]]);
const tritt = (t, t0) => { const d = ph(t) - t0; return d < -0.14 || d > 0.3 ? 0 : d < 0 ? smooth((d + 0.14) / 0.14) : 1 - smooth(d / 0.3); };

// ---------- Formen ----------
/** Glatte Kurve durch Punkte */
function kurve(P, zu, n = 14) {
  const L = P.length, a = [], q = i => (zu ? P[(i + L) % L] : P[clamp(i, 0, L - 1)]);
  for (let i = 0; i < (zu ? L : L - 1); i++) { const [A, B, C, D] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let k = 0; k < n; k++) { const u = k / n; a.push(B.map((_, j) => 0.5 * (2 * B[j] + (C[j] - A[j]) * u + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * u * u + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * u ** 3))); } }
  if (!zu) a.push(P[L - 1]);
  return a;
}
/** Kurve mit Fellbüscheln an der Außenseite (links in Laufrichtung). wo(x, y) = Dichte 0..1, h = Länge */
function fluff(pts, seed, h, wo = () => 0.5, neig = 0.7) {
  const r = rng(seed), aus = []; let i = 0;
  while (i < pts.length - 1) {
    aus.push(["l", ...pts[i]]);
    if (r() < wo(...pts[i])) for (let n = 1 + Math.floor(r(0, 2.99)), k = 0; k < n && i < pts.length - 5; k++) {
      let j = i, d = 0; const b = h * r(0.85, 1.25); while (j < pts.length - 1 && d < b) { d += Math.hypot(pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1]); j++; }
      const [ax, ay] = pts[i], [bx, by] = pts[j], l = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / l, ty = (by - ay) / l, H = h * r(0.55, 0.8) * (k === 1 ? 1.15 : 0.9);
      const e = l * (0.62 + neig * 0.42), sx = ax + tx * e + ty * H, sy = ay + ty * e - tx * H;
      aus.push(["q", ax + tx * l * 0.12 + ty * H * 0.72, ay + ty * l * 0.12 - tx * H * 0.72, sx, sy], ["q", ax + tx * l * 0.72 + ty * H * 0.3, ay + ty * l * 0.72 - tx * H * 0.3, bx, by]); i = j;
    }
    i++;
  }
  aus.push(["l", ...pts[pts.length - 1]]);
  return c => aus.forEach(([m, ...v], n) => (n ? m === "l" ? c.lineTo(...v) : c.quadraticCurveTo(...v) : c.moveTo(...v)));
}
/** Sichel innen am Rand: Licht oder Schatten auf der Seite, von der die Form weggeschoben wird */
const mond = (c, p, dx, dy, col) => inside(c, p, () => { c.beginPath(); c.rect(-4000, -4000, 8000, 8000); c.save(); c.translate(dx, dy); p(c); c.restore(); c.fillStyle = col; c.fill("evenodd"); });
/** kleine Fellmarke: drei gebogene Haare */
const haare = (c, x, y, k, col, lw = 3, d = 1) => { c.beginPath(); for (const [dx, h] of [[-9, 9], [0, 14], [9, 10]]) { c.moveTo(x + dx * k, y); c.quadraticCurveTo(x + (dx + d) * k, y + h * 0.7 * k, x + (dx + 7 * d) * k, y + h * k); } strich(c, lw * k, col); };
const zacke = (x, y, w, l, b) => k => { const X = Math.cos(w), Y = Math.sin(w); k.moveTo(x - Y * b, y + X * b); k.quadraticCurveTo(x + X * l * 0.5 - Y * b * 0.9, y + Y * l * 0.5 + X * b * 0.9, x + X * l, y + Y * l); k.quadraticCurveTo(x + X * l * 0.4 + Y * b * 0.4, y + Y * l * 0.4 - X * b * 0.4, x + Y * b, y - X * b); k.closePath(); };
const BUSCH = k => { k.moveTo(-20, 0); k.quadraticCurveTo(-22, -16, -32, -26); k.quadraticCurveTo(-14, -24, -8, -14); k.quadraticCurveTo(-8, -32, 2, -44); k.quadraticCurveTo(10, -30, 9, -14); k.quadraticCurveTo(16, -24, 32, -25); k.quadraticCurveTo(22, -14, 20, 0); k.quadraticCurveTo(0, 8, -20, 0); k.closePath(); };
/** Haarflocke: ausgerissenes Büschel, unten gebunden */
const FLOCKE = k => { k.moveTo(-24, 10); k.bezierCurveTo(-34, -6, -26, -26, -8, -30); k.quadraticCurveTo(4, -32, 14, -40); k.quadraticCurveTo(15, -30, 8, -22); k.quadraticCurveTo(22, -22, 34, -28); k.quadraticCurveTo(31, -14, 18, -8); k.quadraticCurveTo(28, -5, 38, -7); k.quadraticCurveTo(30, 8, 14, 10); k.bezierCurveTo(6, 24, -14, 24, -24, 10); k.closePath(); };
const flocke = (c, x, y, w, k, hell = true, lw = 4.5) => at(c, x, y, w, k, () => { shape(c, FLOCKE, hell ? "#fff4dc" : "#ffcf86", INK, lw); mond(c, FLOCKE, -5, -6, hell ? "rgba(214,140,86,.42)" : "rgba(170,84,36,.38)"); c.beginPath(); c.moveTo(-16, 4); c.quadraticCurveTo(-14, -14, 2, -20); c.moveTo(-5, 8); c.quadraticCurveTo(0, -5, 17, -13); strich(c, 2.6, hell ? "#d99a62" : "#b0622c"); });
/** Schwungbogen: sich verjüngende Sichel um x,y */
const sichel = (c, x, y, r, a0, a1, w, col, sy = 1) => { c.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * sy); } for (let i = n; i >= 0; i--) { const u = i / n, a = mix(a0, a1, u), q = r - w * Math.sin(u * Math.PI); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * sy); } c.closePath(); c.fillStyle = col; c.fill(); };

// ---------- Flöhe ----------
/** Floh: runder Bauch, große Augen, Fühler. o: farbe, schal, arm (0..1 hoch), bx/by Blick, mund (0 zu, 1 jubelt), rot, sy (Stauchung) */
function floh(c, x, y, r, o = {}) {
  at(c, x, y, o.rot || 0, r / 24, () => {
    const f = o.farbe || "#7a3f6d", a = o.arm ?? 0.5, bx = o.bx ?? 0.35, by = o.by ?? 0, m = o.mund ?? 1, bauch = ell(0, 0, 24, 22.5), w = o.wack || 0;
    if (o.sy) { c.translate(0, 22); c.scale(2 - o.sy, o.sy); c.translate(0, -22); }
    c.lineCap = "round";
    c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 9, 17); c.lineTo(d * 13, 27); c.lineTo(d * 20, 27); c.moveTo(d * 20, 3); c.quadraticCurveTo(d * 33, 4 - a * 6, d * (31 - a * 2), 9 - a * 33); c.moveTo(d * 7, -18); c.quadraticCurveTo(d * 9 + w, -31, d * 17 + w * 1.5, -34); } strich(c, 6.2, INK);
    c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 20, 3); c.quadraticCurveTo(d * 33, 4 - a * 6, d * (31 - a * 2), 9 - a * 33); } strich(c, 2, f);
    for (const d of [-1, 1]) shape(c, ell(d * 17 + w * 1.5, -34, 4.6), F.rosa, INK, 2.6);
    shape(c, bauch, f, INK, 4.6);
    mond(c, bauch, -5, -7, "rgba(40,0,50,.26)"); mond(c, bauch, -2.6, 3, "rgba(255,232,160,.7)");
    c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(-8, -14, 9, 4.5, -0.5, 0, TAU); c.fill();
    if (o.schal) shape(c, k => { k.moveTo(-21, 10); k.quadraticCurveTo(0, 21, 21, 10); k.lineTo(20, 17); k.quadraticCurveTo(0, 28, -20, 17); k.closePath(); }, o.schal, INK, 3);
    for (const d of [-8.8, 8.8]) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(d, -5, 8, 9.2 * (o.auf ?? 1), 0, 0, TAU); c.fill(); if ((o.auf ?? 1) > 0.3) { c.fillStyle = INK; c.beginPath(); c.arc(d + bx * 7, -5 + by * 7, 4.1, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(d + bx * 7 + 1.4, -6.6 + by * 7, 1.4, 0, TAU); c.fill(); } }
    if (m > 0.3) { c.fillStyle = "#5b1630"; c.beginPath(); c.moveTo(-8, 5); c.quadraticCurveTo(0, 7.5, 8, 5); c.quadraticCurveTo(6, 6 + 10 * m, 0, 6 + 10 * m); c.quadraticCurveTo(-6, 6 + 10 * m, -8, 5); c.fill(); c.fillStyle = F.rosaT; c.beginPath(); c.ellipse(0, 5 + 8.5 * m, 4, 2, 0, 0, TAU); c.fill(); }
    else { c.beginPath(); c.arc(0, 8, 2.6, 0, TAU); c.fillStyle = "#5b1630"; c.fill(); }
  });
}
const wimpel = (c, x, y, h, col, w) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); strich(c, 7, INK); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); strich(c, 3, F.creme); const p = k => { k.moveTo(x, y - h); k.quadraticCurveTo(x + 20, y - h + 2 + w * 5, x + 46, y - h + 14 + w * 8); k.quadraticCurveTo(x + 20, y - h + 23 + w * 4, x, y - h + 30); k.closePath(); }; shape(c, p, col, INK, 4); mond(c, p, 0, -6, "rgba(20,0,60,.22)"); };
const text = (c, s, x, y, px, col) => { c.font = `${px}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y); };

// ---------- Garten im Abendlicht ----------
const HUETTE = [1118, 264, 0.6];
function garten(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, R.y0, FT, [[0, "#1f8a9c"], [0.24, "#4fbdb4"], [0.46, "#a5e0bd"], [0.66, "#ffe7a6"], [0.86, "#ffd392"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
  const [sx, sy] = SONNE; glow(b, sx, sy, 760, "255,226,140", 0.9);
  b.save(); b.beginPath(); b.rect(R.x0, R.y0, w, FT - R.y0); b.clip();
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + 0.12, d = i % 2 ? 0.07 : 0.045; b.fillStyle = "rgba(255,250,205,.17)"; b.beginPath(); b.moveTo(sx, sy); b.lineTo(sx + Math.cos(a - d) * 1500, sy + Math.sin(a - d) * 1500); b.lineTo(sx + Math.cos(a + d) * 1500, sy + Math.sin(a + d) * 1500); b.fill(); }
  b.fillStyle = "#fffbe2"; b.beginPath(); b.arc(sx, sy, 58, 0, TAU); b.fill();
  // Wolkenbänke, von unten beleuchtet
  for (const [x, y, k] of [[668, -120, 0.8], [1262, -148, 1.05]]) at(b, x, y, 0, k, () => { for (const [dy, col] of [[0, "rgba(255,255,240,.85)"], [9, "rgba(255,226,160,.7)"]]) { b.fillStyle = col; b.beginPath(); for (const [a, c, r] of [[-70, 8, 24], [-34, -8, 34], [8, -14, 40], [50, 0, 30], [82, 10, 20]]) { b.moveTo(a + r, c); b.arc(a, c - dy * 0, r - dy * 0.9, 0, TAU); } b.rect(-84, 8, 176, 22 - dy); b.fill(); } });
  // drei Baumreihen, nach vorn satter; oben ein Lichtsaum
  const reihe = (y, h, col, saum, seed, n) => { const r = rng(seed); for (const [dy, f] of [[0, saum], [7, col]]) { const q = rng(seed); b.fillStyle = f; b.beginPath(); b.moveTo(R.x0, FT); for (let i = 0; i <= n; i++) { const x = R.x0 + i * w / n, hh = h * q(0.55, 1); b.moveTo(x + hh, y + dy); b.arc(x, y + dy, hh, 0, TAU); } b.rect(R.x0, y + dy, w, FT - y); b.fill(); } return r; };
  reihe(150, 92, "#b9e4bd", "#f6f7c4", 11, 17); reihe(196, 84, "#8fd1b2", "#e2f0ba", 23, 22);
  // Zaun: Gegenlicht, helle Kanten zur Sonne hin
  b.fillStyle = "#4e9f96"; b.fillRect(R.x0, 196, w, 90);
  for (let x = 540; x < R.x1; x += 58) { const l = x + 20 < sx; b.fillStyle = "#c3ead2"; b.beginPath(); b.moveTo(x, 300); b.lineTo(x, 142); b.quadraticCurveTo(x + 20, 104, x + 40, 142); b.lineTo(x + 40, 300); b.fill(); b.fillStyle = "#95cfbd"; b.fillRect(l ? x : x + 28, 140, 12, 160); b.fillStyle = "#fffbdc"; b.fillRect(l ? x + 35 : x, 138, 5, 162); b.beginPath(); b.moveTo(x, 142); b.quadraticCurveTo(x + 20, 104, x + 40, 142); strich(b, 5, "#fffbdc"); }
  b.fillStyle = "#a9dcc6"; b.fillRect(520, 176, R.x1 - 520, 17); b.fillStyle = "#f7fbd9"; b.fillRect(520, 173, R.x1 - 520, 5); b.fillStyle = "#79bbb0"; b.fillRect(520, 193, R.x1 - 520, 5);
  // Wiese mit langen Schatten zum Betrachter hin
  b.fillStyle = lin(b, 220, FT, [[0, "#c9eaa0"], [1, "#6fc49b"]]); b.beginPath(); b.moveTo(R.x0, 250); b.quadraticCurveTo(700, 226, 1000, 244); b.quadraticCurveTo(1300, 256, R.x1, 236); b.lineTo(R.x1, FT + 4); b.lineTo(R.x0, FT + 4); b.fill();
  b.fillStyle = "rgba(50,140,130,.22)"; for (let x = 540; x < 1500; x += 58) { const d = (x + 20 - sx) * 0.12; b.beginPath(); b.moveTo(x + 2, 244); b.lineTo(x + 38, 244); b.lineTo(x + 38 + d, 300); b.lineTo(x + 2 + d, 300); b.fill(); }
  huette(b);
  { const r = rng(5); for (let i = 0; i < 34; i++) { const x = r(570, 1230), y = r(256, 298); b.fillStyle = ["#fffbe0", "#ffb9c4", "#fff0a0"][i % 3]; b.beginPath(); b.arc(x, y, r(3, 6), 0, TAU); b.fill(); } }
  baum(b); b.restore();
}
/** Die Hütte steht leer: der Hund ist ja das Spielfeld */
function huette(b) {
  at(b, HUETTE[0], HUETTE[1], 0, HUETTE[2], () => {
    b.fillStyle = "rgba(40,120,120,.3)"; b.beginPath(); b.moveTo(-120, 22); b.lineTo(120, 22); b.lineTo(170, 62); b.lineTo(-60, 62); b.fill();
    b.fillStyle = "#6dbcae"; b.beginPath(); poly([[-116, 24], [-116, -160], [0, -262], [116, -160], [116, 24]])(b); b.fill();
    b.fillStyle = "#4f9f99"; b.beginPath(); poly([[34, 24], [34, -232], [116, -160], [116, 24]])(b); b.fill();
    b.fillStyle = "rgba(255,255,220,.2)"; for (let y = -150; y < 24; y += 34) b.fillRect(-116, y, 150, 5); b.fillStyle = "rgba(20,80,90,.16)"; for (let y = -150; y < 24; y += 34) b.fillRect(34, y, 82, 5);
    b.fillStyle = "#fbfbd0"; b.fillRect(-116, -160, 7, 184);
    b.fillStyle = "#ff9fa9"; b.beginPath(); poly([[-154, -158], [0, -292], [154, -158], [132, -134], [0, -248], [-132, -134]])(b); b.fill(); b.fillStyle = "#e07f93"; b.beginPath(); poly([[0, -292], [154, -158], [132, -134], [0, -248]])(b); b.fill(); b.beginPath(); b.moveTo(-154, -158); b.lineTo(0, -292); strich(b, 7, "#fff2c4");
    b.fillStyle = "#23686f"; b.beginPath(); b.moveTo(-54, 26); b.lineTo(-54, -78); b.arc(0, -78, 54, Math.PI, 0); b.lineTo(54, 26); b.fill(); b.fillStyle = "#33808a"; b.beginPath(); b.moveTo(-54, 26); b.lineTo(-54, -78); b.arc(0, -78, 54, Math.PI, 0); b.arc(10, -70, 54, 0, Math.PI, true); b.lineTo(-44, 26); b.fill();
    b.save(); b.translate(0, -178); b.rotate(-0.06); b.fillStyle = "#fffbe0"; b.beginPath(); for (const [x, y] of [[-24, -8], [-24, 8], [24, -8], [24, 8]]) { b.moveTo(x + 11, y); b.arc(x, y, 11, 0, TAU); } b.rect(-24, -8, 48, 16); b.fill(); b.restore();
  });
}
/** Baum rechts: Stamm hinter der Hüfte, Ast mit Nest nach links */
const NEST = [1420, -22], BAUM = 54;
function baum(b) {
  b.save(); b.translate(0, BAUM);
  const kr = (l, col) => { b.fillStyle = col; b.beginPath(); for (const [x, y, r] of l) { b.moveTo(x + r, y); b.arc(x, y, r, 0, TAU); } b.fill(); };
  b.fillStyle = "#2f7f7c"; b.beginPath(); b.moveTo(1530, 300); b.bezierCurveTo(1552, 180, 1546, 60, 1530, -60); b.lineTo(1640, -90); b.bezierCurveTo(1618, 40, 1624, 180, 1660, 300); b.fill();
  b.beginPath(); b.moveTo(1566, 10); b.bezierCurveTo(1520, -40, 1450, -40, 1352, -66); strich(b, 22, "#2f7f7c"); b.beginPath(); b.moveTo(1470, -42); b.quadraticCurveTo(1440, -90, 1400, -112); strich(b, 12, "#2f7f7c");
  b.beginPath(); b.moveTo(1540, 290); b.bezierCurveTo(1562, 180, 1556, 60, 1552, 8); b.bezierCurveTo(1510, -36, 1450, -44, 1356, -72); strich(b, 6, "#e8f0b0");
  kr([[1640, -150, 150], [1520, -190, 92], [1760, -60, 130], [1800, -190, 130], [1690, -30, 90]], "#3f9c8c"); kr([[1604, -176, 128], [1500, -206, 78], [1730, -90, 106], [1650, -70, 74]], "#5bb79a"); kr([[1566, -196, 90], [1484, -216, 58], [1690, -120, 62]], "#8ed3a4"); kr([[1536, -216, 58], [1470, -226, 40], [1664, -140, 34]], "#d3eeb0");
  for (const [x, y, w] of [[1372, -76, -0.6], [1392, -112, 0.4], [1350, -62, -1.3], [1478, -58, 0.7]]) at(b, x, y, w, 1, () => { b.fillStyle = "#8ed3a4"; b.beginPath(); b.moveTo(0, 0); b.quadraticCurveTo(16, -16, 40, 0); b.quadraticCurveTo(16, 14, 0, 0); b.fill(); });
  b.restore();
}

// ---------- Kleine Geschichten im Garten ----------
/** Katze auf der Hütte: schaut dem Ball nach, beim Kratzen fährt ihr der Schreck ins Fell */
function katze(c, t, u, b) {
  const s = u < 0 ? 0 : smooth(u / 0.08) * (1 - smooth((u - 0.9) / 0.5)), hop = u > 0 && u < 0.6 ? 46 * Math.sin(u / 0.6 * Math.PI) : 0, x = HUETTE[0] + 4, y = HUETTE[1] - 292 * HUETTE[2] + 4 - hop, dk = "#1f5d66", sa = "#ffeeb2";
  at(c, x, y, 0, 1.08, () => {
    const sw = Math.sin(t * 2.2) * 0.3;
    c.beginPath(); c.moveTo(34, -10); if (s > 0.3) c.bezierCurveTo(58, -18, 62, -46, 54, -78 - 6 * s); else c.bezierCurveTo(58, 0, 62 + sw * 10, 24, 48 + sw * 26, 42); strich(c, mix(10, 20, s), dk);
    const L = kurve([[-30, 8], [-34, -14], [-18, -30 - 20 * s], [10, -34 - 26 * s], [32, -20 - 14 * s], [38, 8]], false, 10);
    const p = k => { (s > 0.3 ? fluff(L, 8, 11, () => 1, 0.2) : q => L.forEach(([a, d], i) => q[i ? "lineTo" : "moveTo"](a, d)))(k); if (s > 0.3) { k.lineTo(28, 12); k.lineTo(22, -10); k.lineTo(-16, -10); k.lineTo(-22, 12); } k.closePath(); };
    c.fillStyle = dk; c.beginPath(); p(c); c.fill(); mond(c, p, 2, 3.4, sa);
    const hp = k => { k.moveTo(-50, -38); k.lineTo(-48, -62 - 4 * s); k.lineTo(-34, -53); k.lineTo(-22, -53); k.lineTo(-8, -62 - 4 * s); k.lineTo(-6, -38); k.quadraticCurveTo(-6, -16, -28, -16); k.quadraticCurveTo(-50, -16, -50, -38); k.closePath(); };
    at(c, 0, -6 - 10 * s, 0, 1, () => { c.fillStyle = dk; c.beginPath(); hp(c); c.fill(); mond(c, hp, 2, 3.4, sa);
      const d = Math.atan2(b.y - (y - 40), b.x - (x - 28)), r = mix(6.4, 9.5, s), blinz = Math.sin(t * 1.1) > 0.97 && s < 0.1; for (const e of [-39, -17]) { c.fillStyle = "#fff07a"; c.beginPath(); c.ellipse(e, -38, r, blinz ? 1 : r, 0, 0, TAU); c.fill(); if (!blinz) { c.fillStyle = "#123a44"; c.beginPath(); c.ellipse(e + Math.cos(d) * 2.6, -38 + Math.sin(d) * 2.6, mix(2.6, 2, s), mix(4.6, 2.4, s), 0, 0, TAU); c.fill(); } } });
  });
}
/** Vogel holt sich eine Haarflocke fürs Nest; die Küken melden sich */
const FANG = [1246, -76];
function vogel(c, t, u, x0) {
  const d = 0.32, a = u - d, hin = 0.75, zur = 1.0, fliegt = a > 0 && a < hin + zur;
  const [nx, ny] = NEST; let x = nx - 34, y = ny - 30, da = false, r = 0;
  if (fliegt) { const k = a < hin ? smooth(a / hin) : 1 - smooth((a - hin) / zur); x = mix(nx - 34, FANG[0] + 16, k); y = mix(ny - 30, FANG[1], k) - Math.sin(k * Math.PI) * 30; da = a > hin; r = a < hin ? -0.12 : 0.16; }
  // Flocke steigt vom Kratzpunkt auf, bis der Schnabel zufasst
  if (u > 0 && a < hin) { const k = clamp(u / (hin + d), 0, 1), e = eo(k); flocke(c, mix(x0 + 60, FANG[0], eo(k * 1.4)) + Math.sin(u * 9) * 12 * (1 - k), mix(G - 60, FANG[1] + 8, e), Math.sin(u * 7) * 0.6, 0.85); }
  // Nest mit drei Küken
  const nah = Math.max(fliegt ? smooth(a / 0.5) : 0, u > 0 && u < 3.4 ? 1 - smooth((u - 2.6) / 0.6) : 0);
  for (let i = 0; i < 3; i++) at(c, nx - 31 + i * 31, ny - 9 - 15 * nah - 4 * Math.abs(Math.sin(t * 9 + i * 1.3)) * nah, (i - 1) * 0.16, 1.4, () => { shape(c, ell(0, 0, 13, 14), ["#ffd976", "#ffe59b", "#ffcf5e"][i], INK, 3.4); c.fillStyle = INK; for (const e of [-4.5, 4.5]) { c.beginPath(); c.arc(e * 1.3, -5, 2.3, 0, TAU); c.fill(); } const o = 1 + 5 * nah * Math.abs(Math.sin(t * 9 + i)); shape(c, k => { k.moveTo(-5, 1); k.quadraticCurveTo(0, -3, 5, 1); k.quadraticCurveTo(3, 4 + o, 0, 4 + o); k.quadraticCurveTo(-3, 4 + o, -5, 1); k.closePath(); }, "#ff8a3c", INK, 2); });
  const np = k => { k.moveTo(-54, -8); k.quadraticCurveTo(0, 8, 54, -8); k.bezierCurveTo(52, 30, 26, 40, 0, 40); k.bezierCurveTo(-26, 40, -52, 30, -54, -8); k.closePath(); };
  at(c, nx, ny, 0, 1, () => { shape(c, np, "#a8683a", INK, 5); mond(c, np, -5, -8, "rgba(80,30,30,.35)"); inside(c, np, () => { const q = rng(77); c.beginPath(); for (let i = 0; i < 20; i++) { const X = q(-52, 40), Y = q(0, 34); c.moveTo(X, Y); c.quadraticCurveTo(X + 12, Y + q(-8, 8), X + 26, Y + q(-6, 6)); } strich(c, 3, "#e0a566"); }); for (const [X, w, k] of [[-56, -1, 0.5], [54, 0.2, 0.5]]) flocke(c, X, -8, w, k, true, 7); });
  // Vogel
  at(c, x, y, r, 1, () => {
    const fl = fliegt ? Math.sin(t * 34) : 0, L = fliegt ? 1 : 0, s = da || !fliegt ? 1 : -1; c.scale(s, 1);
    shape(c, k => { k.moveTo(-18, -2); k.lineTo(-44, -12); k.lineTo(-42, 4); k.closePath(); }, "#c93d52", INK, 4);
    const p = ell(0, 0, 25, 22); shape(c, p, "#ff6f61", INK, 4.6); inside(c, p, () => { c.fillStyle = "#fff0cf"; c.beginPath(); c.ellipse(10, 14, 20, 13, -0.2, 0, TAU); c.fill(); }); mond(c, p, s > 0 ? 4 : -4, 4, "rgba(255,240,180,.6)");
    shape(c, k => { k.moveTo(22, -7); k.lineTo(38, -1); k.lineTo(21, 5); k.closePath(); }, "#ffb52e", INK, 3.6); c.fillStyle = "#fff"; c.beginPath(); c.arc(11, -7, 6.4, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(13, -7, 3.4, 0, TAU); c.fill();
    shape(c, k => { k.moveTo(2, -4); k.quadraticCurveTo(-10, mix(6, -46 * fl - 6, L), mix(-22, -30, L), mix(8, -40 * fl, L)); k.quadraticCurveTo(-26, 8, -12, 8); k.closePath(); }, "#e04a56", INK, 4);
    if (da) flocke(c, 42, 8, 0.5, 0.8);
  });
}

// ---------- Fell als Spielfeld ----------
function fellboden(b, R) {
  b.fillStyle = "#efb867"; b.fillRect(R.x0, FT - 24, R.x1 - R.x0, R.y1 - FT + 24);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Gekämmte Streifen wie Mähstreifen: jeder zweite ist gegen den Strich gelegt. Weiche Locken, von vorn nach hinten gemalt.
  const N = 12, r = rng(41), alle = [], seite = (x, y) => Math.floor((M + (x - M) / K.tiefe(y)) / W * N + 20) % 2;
  for (let y = FT - 20; y < R.y1 + 20; y += mix(9, 20, clamp((y - FT) / 380, 0, 1.3))) { const k = clamp((y - FT) / 380, 0, 1.3), bb = mix(34, 80, k); for (let x = R.x0 - 60 - r(0, bb); x < R.x1 + 60; x += bb * r(0.5, 0.95)) alle.push([x, y + r(-9, 9) * (0.5 + k), k, bb * r(0.8, 1.2), mix(26, 60, k) * r(0.75, 1.25), r(), r(-0.35, 0.35)]); }
  alle.sort((p, q) => q[1] - p[1]);
  for (const [x, y, k, bb, hh, v, dr] of alle) {
    const h = seite(x, y), d = h ? 1 : -1, w = d * -0.32 + dr, L = q => { q.moveTo(-bb * 0.5, -6); q.bezierCurveTo(-bb * 0.62, hh * 0.4, -bb * 0.3, hh * 0.62, -bb * 0.12 + d * bb * 0.1, hh * 0.72); q.quadraticCurveTo(d * bb * 0.16, hh * 0.86, d * bb * 0.34, hh); q.quadraticCurveTo(bb * 0.2 + d * bb * 0.22, hh * 0.76, bb * 0.34, hh * 0.6); q.bezierCurveTo(bb * 0.6, hh * 0.4, bb * 0.55, 0, bb * 0.5, -6); q.closePath(); };
    at(b, x, y, w, 1, () => {
      const n = Math.floor(v * 3), g = lin(b, 0, hh, h ? [[0, ["#f2bc70", "#f0b86b", "#f4c178"][n]], [1, ["#fbd596", "#f9cf8c", "#ffdfa6"][n]]] : [[0, ["#e5a558", "#e3a154", "#e8ab60"][n]], [1, ["#f0bb70", "#edb567", "#f5c680"][n]]]);
      b.beginPath(); L(b); b.save(); b.translate(1.5, mix(2, 4.5, k)); b.fillStyle = h ? "rgba(190,112,48,.3)" : "rgba(158,82,36,.3)"; b.fill(); b.restore(); b.beginPath(); L(b); b.fillStyle = g; b.fill();
      if (v > 0.55) { b.beginPath(); for (const o of [-0.18, 0.06, 0.26]) { b.moveTo(o * bb, hh * 0.3); b.quadraticCurveTo(o * bb * 0.9, hh * 0.58, o * bb * 0.5 + d * bb * 0.2, hh * 0.82); } strich(b, mix(1.2, 2.2, k), v > 0.8 ? "rgba(255,244,208,.6)" : "rgba(172,96,42,.34)"); }
    });
  }
  // Licht: Sonne streicht über den Rücken, Kopf links und Hüfte rechts werfen lange Schatten nach vorn
  b.fillStyle = lin(b, FT, FT + 70, [[0, "rgba(176,84,40,.42)"], [1, "rgba(176,84,40,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 70);
  glow(b, 850, 470, 640, "255,246,200", 0.75, 0.42);
  const sch = (pts, seed, a) => { const L = kurve(pts, true, 12), p = fluff([...L, L[0]], seed, 34, () => 0.7, 0.3); b.fillStyle = `rgba(${SCH},${a})`; b.beginPath(); p(b); b.fill(); };
  sch([[R.x0 - 60, 320], [560, 318], [470, 366], [380, 420], [270, 470], [150, 560], [40, 690], [R.x0 - 60, 780]], 3, 0.3);
  sch([[1210, 316], [R.x1 + 60, 316], [R.x1 + 60, 790], [1720, 760], [1640, 610], [1540, 500], [1430, 420], [1310, 366]], 9, 0.3);
  b.restore();
  linien(b, R);
  // Torinnenräume dunkel hinterlegt, damit die weißen Netze stehen
  for (const d of [1, -1]) { b.save(); if (d < 0) { b.translate(W, 0); b.scale(-1, 1); } b.fillStyle = lin(b, 368, 645, [[0, "rgba(88,36,34,.84)"], [1, "rgba(110,50,34,.62)"]]); b.beginPath(); poly([[30, 368], [134, 368], [134, 596], [113, 642], [6, 642], [6, 414]])(b); b.fill(); b.fillStyle = "rgba(60,20,28,.25)"; b.beginPath(); poly([[30, 368], [134, 368], [134, 596], [30, 596]])(b); b.fill(); b.fillStyle = `rgba(${SCH},.3)`; b.beginPath(); poly([[6, 642], [116, 642], [70, 700], [-60, 700]])(b); b.fill(); b.restore(); }
  K.front(b, R, "", "#5a2018", "", true);
}
/** Feldlinien: weiß gepudert, darunter ein brauner Scheitel im Fell */
function linien(b, R) {
  const w = Math.ceil(R.x1 - R.x0), h = Math.ceil(R.y1 - FT), cv = document.createElement("canvas"); cv.width = w * 2; cv.height = h * 2;
  const q = cv.getContext("2d"), zieh = (col, d, dy) => { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w * 2, h * 2); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.setTransform(2, 0, 0, 2, (Math.cos(a) * d - R.x0) * 2, (Math.sin(a) * d * 0.8 - FT) * 2); K.fieldLines(q, col, R); } b.drawImage(cv, R.x0, FT + dy, w, h); };
  zieh("#a9602a", 2.8, 4); zieh("#fffdf2", 2.5, 0);
}

// ---------- Rumpf ----------
const NX = 326;                                           // Mitte des Halses
const RUECKEN = [[-160, 340], [0, 262], [60, 180], [84, 60], [560, 50], [584, 170], [636, 254], [760, 296], [900, 308], [1040, 298], [1160, 262], [1270, 180], [1390, 98], [1530, 64], [1662, 92], [1752, 166], [1832, 272], [1960, 350]];
function koerper(c) {
  const pts = kurve(RUECKEN, false, 16), kante = fluff(pts, 19, 38, x => (x < 40 || (x > 60 && x < 600) ? 0 : 0.2), 0.8), unten = FT + 50;
  const zu = k => { kante(k); k.lineTo(1960, unten); k.lineTo(-160, unten); k.closePath(); };
  const farbe = (o, m) => lin(c, 60, unten, [[0, o], [0.6, m], [0.84, m], [1, "rgba(236,176,98,0)"]]);
  c.beginPath(); zu(c); c.fillStyle = farbe("#f3ab58", "#e79843"); c.fill();
  inside(c, zu, () => {
    // rostroter Sattelfleck über der Hüfte, aus dem später das Bein kommt
    const fl = kurve([[1268, 80], [1300, 190], [1346, 262], [1420, 326], [1540, 356], [1700, 350], [1990, 372], [1990, 0], [1600, -20], [1300, 0]], true, 12), fp = fluff([...fl].reverse().concat([fl[fl.length - 1]]), 33, 42, () => 0.5, 0.3);
    c.beginPath(); fp(c); c.fillStyle = lin(c, 60, 380, [[0, F.rostH], [0.45, F.rost], [0.8, "#a9522a"], [1, "rgba(169,82,42,0)"]]); c.fill();
    // Rundung und Schatten
    c.fillStyle = `rgba(${SCH},.42)`; c.beginPath(); c.ellipse(NX - 10, 206, 236, 92, 0, 0, TAU); c.fill();
    glow(c, 1850, 230, 260, SCH, 0.6, 0.8); glow(c, 1560, 350, 300, SCH, 0.4, 0.4); glow(c, 20, 330, 220, SCH, 0.45, 0.5); glow(c, 1470, 140, 190, "255,206,130", 0.6, 0.6);
    // Haarstriche folgen der Rundung
    const r = rng(8), H = (x, y, l, w, col, lw) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(w - 0.3) * l * 0.5, y + Math.sin(w - 0.3) * l * 0.5, x + Math.cos(w) * l, y + Math.sin(w) * l); strich(c, lw, col); };
    for (let i = 0; i < 260; i++) { const x = r(600, 1790), rost = x > 1330; let o = 330; for (const [a, b] of pts) if (a > x) { o = b; break; } const y = o + 16 + r() ** 1.4 * (unten - o - 40); if (y > unten - 26) continue; H(x, y, r(12, 26), 0.25 + clamp((x - 1500) / 500, -0.5, 0.7) + r(-0.2, 0.2), r() < 0.5 ? (rost ? "rgba(255,178,104,.5)" : "rgba(255,226,160,.6)") : (rost ? "rgba(98,38,22,.42)" : "rgba(158,80,34,.42)"), r(2, 3.6)); }
    // Kantenlicht: am stärksten zur Sonne hin
    c.save(); c.translate(0, 12); c.beginPath(); kante(c); const g = linX(c, 560, 1800, [[0, "rgba(255,236,170,.95)"], [0.28, "rgba(255,246,206,1)"], [0.62, "rgba(255,236,170,.95)"], [0.85, "rgba(255,206,130,.5)"], [1, "rgba(255,206,130,.1)"]]); strich(c, 13, g); c.restore();
  });
  c.beginPath(); kante(c); strich(c, 7, INK);
}
// Halsband: breites Band, hängt in der Mitte durch
const HB = 262, BY = x => 256 + 42 * (1 - ((x - NX) / HB) ** 2), BH = 62;
function band(c) {
  const rand = (k, d) => { for (let i = 0; i <= 30; i++) { const x = NX - HB + i * 2 * HB / 30; k[i ? "lineTo" : "moveTo"](x, BY(x) + d); } };
  const p = k => { rand(k, 0); for (let i = 30; i >= 0; i--) { const x = NX - HB + i * 2 * HB / 30; k.lineTo(x, BY(x) + BH); } k.closePath(); };
  c.save(); c.translate(-10, 24); c.beginPath(); p(c); c.fillStyle = `rgba(${SCH},.4)`; c.fill(); c.restore();
  shape(c, p, linX(c, NX - HB, NX + HB, [[0, "#0d8e92"], [0.45, F.tuerkis], [1, "#35d3c8"]]), INK, 7);
  inside(c, p, () => { c.beginPath(); rand(c, 9); strich(c, 9, F.tuerkisH); c.beginPath(); rand(c, BH - 6); strich(c, 15, F.tuerkisT); c.fillStyle = "rgba(255,250,210,.55)"; c.fillRect(NX + HB - 13, 200, 20, 140); });
  c.setLineDash([13, 11]); c.beginPath(); rand(c, 21); strich(c, 3.2, "#dcfff8"); c.setLineDash([]);
  for (const x of [96, 158, 494, 556]) { shape(c, ell(x, BY(x) + 40, 11.5), "#ffcf4d", INK, 4.4); mond(c, ell(x, BY(x) + 40, 10), -3, -4, "rgba(170,80,10,.5)"); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 3, BY(x) + 36, 3.4, 0, TAU); c.fill(); }
}

// ---------- Kopf ----------
const OHR = kurve([[40, -14], [54, 40], [52, 110], [36, 184], [-10, 226], [-64, 222], [-102, 170], [-104, 90], [-74, 14], [-30, -26]], true, 10);
/** Schlappohr, hängt von 0,0 nach unten; innen = rosa Innenseite sichtbar */
function schlappohr(c, innen, sonne, w) {
  const p = fluff([...OHR, OHR[0]], 5, 40, (x, y) => (y > 150 ? 0.5 : 0), 0.4);
  shape(c, p, lin(c, -20, 230, [[0, F.ohr], [0.6, "#7d3b20"], [1, F.ohrT]]), INK, 7);
  inside(c, p, () => { c.fillStyle = `rgba(200,110,54,.75)`; c.beginPath(); c.ellipse(sonne * 34 - 24, 96, 44, 104, sonne * -0.12, 0, TAU); c.fill(); if (innen > 0.02) { c.globalAlpha = innen; c.fillStyle = "#d9776f"; c.beginPath(); c.ellipse(-26, 118, 46, 82, 0.08, 0, TAU); c.fill(); c.fillStyle = "#f29a90"; c.beginPath(); c.ellipse(-20, 126, 32, 62, 0.08, 0, TAU); c.fill(); c.globalAlpha = 1; } });
  { const X = -10 * sonne, Y = 6; mond(c, p, X * Math.cos(w) + Y * Math.sin(w), Y * Math.cos(w) - X * Math.sin(w), "rgba(255,214,140,.9)"); }
  if (innen < 0.5) { haare(c, -30, 140, 1.5, F.ohrT, 3); haare(c, 4, 70, 1.3, F.ohrT, 3); haare(c, -52, 60, 1.2, F.ohrT, 3); }
}
const KOPF = kurve([[-122, 158], [-184, 118], [-200, 62], [-178, 4], [-152, -52], [-136, -114], [-86, -164], [0, -182], [86, -164], [136, -114], [152, -52], [178, 4], [200, 62], [184, 118], [122, 158], [0, 184]], true, 10);
function auge(c, x, d, o) {                               // o: offen 0..1, px/py Blick -1..1, selig 0..1 (zugekniffen)
  const f = ell(x, -52, 41, 47);
  if (o.selig > 0.5) { c.beginPath(); c.moveTo(x - 40, -38); c.quadraticCurveTo(x, -98, x + 40, -38); strich(c, 10, INK); c.beginPath(); c.moveTo(x + d * 38, -44); c.lineTo(x + d * 56, -56); c.moveTo(x + d * 32, -58); c.lineTo(x + d * 46, -74); strich(c, 6.5, INK); c.beginPath(); c.moveTo(x - 24, -22); c.quadraticCurveTo(x, -14, x + 24, -22); strich(c, 5, "rgba(140,64,28,.6)"); return; }
  if (o.offen < 0.14) { shape(c, ell(x, -50, 40, 42), "#e39344", "rgba(140,64,28,.75)", 4.5); c.beginPath(); c.moveTo(x - 38, -44); c.quadraticCurveTo(x, -10, x + 38, -44); strich(c, 9, INK); return; }   // zu: nur ein Lidbogen
  shape(c, f, "#fff", INK, 6.5);
  inside(c, ell(x, -52, 38, 44), () => {
    c.fillStyle = "rgba(120,110,190,.24)"; c.beginPath(); c.ellipse(x, -92, 46, 26, 0, 0, TAU); c.fill();
    const X = x + o.px * 17, Y = -50 + o.py * 21; c.fillStyle = lin(c, Y - 25, Y + 25, [[0, "#5a2a14"], [0.55, "#94501f"], [1, "#e9a23e"]]); c.beginPath(); c.arc(X, Y, 26, 0, TAU); c.fill(); c.fillStyle = "#1a0e22"; c.beginPath(); c.arc(X, Y, 15, 0, TAU); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(X + 9, Y - 10, 8, 0, TAU); c.moveTo(X - 6, Y + 11); c.arc(X - 9, Y + 11, 4, 0, TAU); c.fill();
    const l = mix(-6, -100, clamp(o.offen, 0, 1)); c.fillStyle = "#dd8a3c"; c.beginPath(); c.ellipse(x, l - 40, 62, 52, d * o.neig, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, l - 40, 62, 52, d * o.neig, 0, TAU); strich(c, 6.5, INK);
    c.fillStyle = "#f3b468"; c.beginPath(); c.ellipse(x, 18 + (1 - o.unten) * 20, 54, 30, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, 18 + (1 - o.unten) * 20, 54, 30, 0, 0, TAU); strich(c, 4.5, "rgba(140,64,28,.8)");
  });
  c.beginPath(); f(c); strich(c, 6.5, INK);
}
function kopf(c, t, s) {                                  // s: { u, x, warn, wonne, ball }
  const { u, warn, wonne: w } = s, atem = Math.sin(t * TAU / 2.5), z = w * Math.sin(u / HIEB * TAU), zitt = warn * Math.sin(t * 40) * 2.2, genuss = u > KR ? w : 0;
  at(c, NX, 58 + atem * 2.5 * (1 - w) + z * 5 - warn * 6, 0.05 + 0.09 * w + z * 0.028 - warn * 0.03, 1.08, () => {
    // rechtes Ohr hinter dem Kopf: schlackert beim Kratzen waagerecht
    const o1 = 0.2 + atem * 0.03 + warn * 0.5 + w * (1.36 + 0.2 * Math.sin(u / HIEB * TAU + 1.2)), o2 = 0.16 + atem * 0.03 + warn * 0.3 + w * (0.34 - 0.22 * Math.sin(u / HIEB * TAU));
    at(c, 128, -126, -o1, 0.94, () => { c.scale(-1, 1); schlappohr(c, smooth((w - 0.4) / 0.4), -1, o1); });
    const sch = fluff([...KOPF, KOPF[0]], 12, 36, (x, y) => (y > 0 && y < 150 && Math.abs(x) > 130 ? 0.6 : 0), 0.2);
    shape(c, sch, F.fell, INK, 7);
    inside(c, sch, () => {
      c.fillStyle = F.licht; c.beginPath(); c.ellipse(26, -66, 158, 128, 0.2, 0, TAU); c.fill(); c.fillStyle = F.hell; c.beginPath(); c.ellipse(70, -122, 70, 40, 0.5, 0, TAU); c.fill();
      c.fillStyle = `rgba(${SCH},.26)`; c.beginPath(); c.moveTo(-230, -90); c.bezierCurveTo(-136, 0, -170, 110, -20, 200); c.lineTo(-240, 220); c.fill(); c.beginPath(); c.ellipse(0, 184, 190, 38, 0, 0, TAU); c.fill();
      c.fillStyle = F.ohrH; c.beginPath(); const ap = kurve([[-150, -60], [-128, -108], [-74, -112], [-38, -70], [-40, -16], [-82, 6], [-134, -10]], true, 8); fluff([...ap, ap[0]], 6, 11, () => 0.8, 0.2)(c); c.fill();   // Augenfleck
      c.fillStyle = F.creme; c.beginPath(); c.moveTo(-18, -190); c.bezierCurveTo(-34, -100, -34, -50, -66, 14); c.lineTo(66, 14); c.bezierCurveTo(34, -50, 34, -100, 24, -190); c.fill();
      c.fillStyle = "rgba(255,110,130,.4)"; for (const x of [-146, 146]) { c.beginPath(); c.ellipse(x, 38, 34, 22, 0, 0, TAU); c.fill(); }
      haare(c, -120, 96, 1.4, "rgba(140,64,28,.7)", 3, -1); haare(c, 138, 96, 1.4, "rgba(168,84,34,.7)", 3); haare(c, 96, -128, 1.3, "rgba(196,110,44,.8)", 3);
    });
    mond(c, sch, -9, 6, "rgba(255,240,186,.95)");
    // Maul: in Ruhe ein Schmunzeln mit Zungenspitze, beim Kratzen weit offen
    const auf = clamp(Math.max(w, 0.16 * (1 - warn)), 0, 1), my = 96 + 92 * auf;
    shape(c, k => { k.moveTo(-88 * mix(0.55, 1, auf), 90); k.quadraticCurveTo(0, 116, 88 * mix(0.55, 1, auf), 90); k.bezierCurveTo(86, my - 24, 48, my, 0, my); k.bezierCurveTo(-48, my, -86, my - 24, -88 * mix(0.55, 1, auf), 90); }, "#6d1c39", INK, 6);
    const zl = mix(136, 226, auf) - warn * 26 + z * 14, zx = z * 10, zp = k => { k.moveTo(-6, 112); k.bezierCurveTo(26, 104, 70, 106, 80, 122); k.bezierCurveTo(94 + zx * 0.4, mix(122, 176, auf), 108 + zx, zl - 44 * auf, 102 + zx, zl - 22); k.bezierCurveTo(96 + zx, zl + 8, 40 + zx, zl + 8, 34 + zx, zl - 22); k.bezierCurveTo(28 + zx * 0.6, zl - 50 * auf, 12, mix(122, 170, auf), -6, 112); };
    if (warn < 0.8) { shape(c, zp, linX(c, 0, 110, [[0, "#f27f99"], [1, "#ffb6c3"]]), INK, 6); mond(c, zp, -8, 0, "rgba(255,240,230,.65)"); c.beginPath(); c.moveTo(40, 122); c.bezierCurveTo(54, mix(126, 160, auf), 62 + zx, mix(128, 190, auf), 66 + zx, zl - 22 * auf - 8); strich(c, 5, "#d4557a"); }
    // Schnauze
    for (const d of [-1, 1]) { const m = ell(d * 54, 64 + zitt * d, 70, 54, d * 0.16); shape(c, m, F.creme, INK, 6.5); mond(c, m, d > 0 ? -7 : 9, -9, "rgba(214,140,86,.45)"); }
    c.fillStyle = F.creme; c.beginPath(); c.ellipse(0, 36, 48, 34, 0, 0, TAU); c.fill(); c.fillStyle = "#fffdf4"; c.beginPath(); c.ellipse(72, 38, 34, 14, 0.35, 0, TAU); c.fill();
    c.fillStyle = "#b8824e"; for (const [x, y] of [[-80, 72], [-58, 86], [-94, 56], [80, 72], [58, 86], [94, 56]]) { c.beginPath(); c.arc(x, y, 4.2, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(0, 44); c.lineTo(0, 82); strich(c, 6.5, INK);
    if (warn < 0.98) for (const d of [-1, 1]) { c.globalAlpha = 1 - warn; c.beginPath(); c.moveTo(d * 120, 82); c.quadraticCurveTo(d * 142, 74, d * 144, 50); strich(c, 6, INK); c.globalAlpha = 1; }   // Mundwinkel
    const na = k => { k.moveTo(-50, 0); k.bezierCurveTo(-46, -30, 46, -30, 50, 0); k.bezierCurveTo(50, 30, 20, 48, 0, 48); k.bezierCurveTo(-20, 48, -50, 30, -50, 0); }; shape(c, na, "#43202f", INK, 6.5); mond(c, na, -6, -9, "rgba(10,0,20,.4)"); c.fillStyle = "#d9a9b6"; c.beginPath(); c.ellipse(17, -9, 19, 7.5, 0.18, 0, TAU); c.fill(); c.fillStyle = "#1c0b18"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 21, 14, 9, 6, d * 0.5, 0, TAU); c.fill(); }
    // Augen: dösen, dann entsetzt zur Juckstelle schielen, dann Wonne
    const blinz = Math.sin(t * 0.9 + 1) > 0.985 && w < 0.1 ? 0 : 1, zu = genuss > 0.35 ? 1 : 0, does = (1 - warn) * (1 - w), offen = (0.8 * does + warn * 1 + w * 0.8) * blinz * (u > KR && warn < 0.1 ? smooth((0.35 - genuss) / 0.3) : 1);
    const bx = clamp((s.ball.x - NX) / 900, -1, 1), px = mix(mix(bx, 0.85, warn), -0.1 + 0.25 * Math.cos(u * 9), w), py = mix(mix(0.25, 0.5, warn), -0.85, w);
    const neig = mix(-0.2, 0.14, warn); auge(c, -84, -1, { neig, offen, px, py, unten: mix(0.2, 1, w) + does * 0.6, selig: zu }); auge(c, 84, 1, { neig, offen, px, py, unten: 0.2 + does * 0.6, selig: zu || (u >= 0 && u < KR && w > 0.3) ? 1 : 0 });
    const br = warn * 16 + w * 8 + does * 9; c.beginPath(); c.moveTo(-122, -118 - br * 0.4); c.quadraticCurveTo(-92, -142 - br, -56, -126 - br); strich(c, 14, F.ohrT); c.beginPath(); c.moveTo(56, -126 - br); c.quadraticCurveTo(92, -142 - br, 122, -118 - br * 0.4); strich(c, 14, F.ohr);
    // Schweißtropfen, solange es juckt
    if (warn > 0.05) at(c, 150, -96 + 8 * Math.sin(t * 5), 0.4, warn, () => shape(c, k => { k.moveTo(0, -20); k.bezierCurveTo(4, -8, 14, 0, 14, 10); k.arc(0, 10, 14, 0, Math.PI); k.bezierCurveTo(-14, 0, -4, -8, 0, -20); }, "#8fe6f2", INK, 4.5));
    at(c, -140, -118, o2, 0.98, () => schlappohr(c, 0, 1, o2));
    // Schopf
    const sp = k => { k.moveTo(-44, -160); k.quadraticCurveTo(-40, -194, -62 + z * 6, -214); k.quadraticCurveTo(-28, -210, -14, -184); k.quadraticCurveTo(-14, -220, 6 + z * 8, -242); k.quadraticCurveTo(22, -212, 20, -186); k.quadraticCurveTo(34, -208, 62 + z * 6, -212); k.quadraticCurveTo(44, -190, 46, -158); k.quadraticCurveTo(0, -140, -44, -160); };
    shape(c, sp, F.licht, INK, 6); inside(c, sp, () => { c.fillStyle = F.creme; c.beginPath(); c.moveTo(-18, -140); c.lineTo(-14, -196); c.lineTo(6, -250); c.lineTo(20, -196); c.lineTo(24, -140); c.fill(); }); mond(c, sp, -5, 6, "rgba(255,246,206,.9)");
    c.fillStyle = F.creme; c.fillRect(-17, -164, 40, 16); c.fillStyle = F.licht; c.beginPath(); c.ellipse(-36, -152, 18, 10, -0.3, 0, TAU); c.ellipse(42, -150, 16, 9, 0.3, 0, TAU); c.fill();
  });
}
function schwanz(c, t, w, warn) {
  const ph0 = Math.sin(t * TAU / 1.25) * 0.13 * (1 - w) * (1 - warn) + w * Math.sin(t * TAU / 0.5) * 0.24;
  for (const [d, al] of w > 0.2 ? [[-0.2, 0.16 * w], [0.18, 0.16 * w], [0, 1]] : [[0, 1]]) { c.save(); c.globalAlpha = al; at(c, 1706, 170, ph0 + d - 0.04, 1.06, () => {
    const L = kurve([[-62, 70], [-66, -10], [-56, -90], [-70, -170], [-90, -232], [-66, -286], [-14, -282], [34, -218], [54, -130], [56, -30], [46, 80]], false, 10), p = k => { fluff(L, 21, 46, (x, y) => (y < 20 ? 0.35 : 0), 0.7)(k); k.closePath(); };
    shape(c, p, linX(c, -80, 60, [[0, F.rostH], [0.5, F.rost], [1, F.rostT]]), al === 1 ? INK : null, 7);
    inside(c, p, () => { c.fillStyle = F.creme; c.beginPath(); poly([[-140, -340], [90, -340], [80, -190], [44, -214], [22, -168], [-8, -206], [-28, -162], [-58, -200], [-120, -170]])(c); c.fill(); c.fillStyle = `rgba(${SCH},.22)`; c.beginPath(); c.moveTo(20, -330); c.bezierCurveTo(-10, -180, 40, -60, 0, 90); c.lineTo(130, 90); c.lineTo(130, -330); c.fill(); });
    if (al === 1) { mond(c, p, 12, 8, "rgba(255,240,190,.95)"); c.beginPath(); p(c); strich(c, 7, INK); haare(c, -14, -100, 1.5, F.rostT); haare(c, 6, -24, 1.5, F.rostT); }
  }); c.restore(); }
}

// ---------- Hinterbein ----------
const dirW = w => [Math.sin(w), -Math.cos(w)], GRAD = Math.PI / 180;
/** Stellung aus Knie k, Knöchel a, Zehenrichtung w (0 = nach oben), Pfotengröße g */
const mixP = (p, q, e) => ({ k: [mix(p.k[0], q.k[0], e), mix(p.k[1], q.k[1], e)], a: [mix(p.a[0], q.a[0], e), mix(p.a[1], q.a[1], e)], w: mix(p.w, q.w, e), g: mix(p.g, q.g, e) });
function stellung(t) {
  const { u, v, x } = lauf(t), dx = x - XA, b = x === XB ? 1 : 0;
  const ruhe = { k: [1376, 226], a: [1430, 322 + Math.sin(t * TAU / 2.5) * 2], w: -98 * GRAD, g: 0.84 }, zuck = Math.sin(t * 38) * 5;
  const heb = { k: [1352, 158], a: [1432 + zuck, 262 + zuck * 0.6], w: (-118 + zuck) * GRAD, g: 0.92 };
  const holt = { k: [1346, 128], a: [1420, 206], w: -84 * GRAD, g: 0.98 };
  const tief = { k: [mix(1258, 1378, b), 152], a: [1082 + dx, 470], w: -152 * GRAD, g: 1.22 }, hoch = { k: [mix(1244, 1370, b), 132], a: [1096 + dx * 0.96, 416], w: -50 * GRAD, g: 1.28 };
  let p = mixP(mixP(ruhe, heb, smooth((v + 1.15) / 0.6)), holt, smooth((v + 0.26) / 0.2));
  if (u >= 0 && u < 2.2) p = mixP(u < 0.3 ? holt : ruhe, mixP(tief, hoch, hieb(u)), ein(u));
  return { ...p, u };
}
function gelenke(p) {
  const { k, a } = p, h = [1580, 214, 126], h2 = [mix(h[0], k[0], 0.46), mix(h[1], k[1], 0.46) - 16, 106], s = [mix(k[0], a[0], 0.52) - 10, mix(k[1], a[1], 0.52) - 10, 54];
  return kurve([h, h2, [...k, 80], s, [...a, 40]], false, 12);
}
/** Umriss als Vereinigung vieler Kreise mit wanderndem Radius; d = Zugabe, dx/dy = Versatz */
const kette = (l, d0 = 0, dx = 0, dy = 0) => c => { for (const [x, y, r0] of l) { const r = Math.max(1, r0 + (typeof d0 === "function" ? d0(x) : d0)); c.moveTo(x + dx + r, y + dy); c.arc(x + dx, y + dy, r, 0, TAU); } };
const dicht = l => { const a = []; for (let i = 0; i < l.length - 1; i++) for (let j = 0; j < 4; j++) a.push(l[i].map((v, n) => mix(v, l[i + 1][n], j / 4))); a.push(l[l.length - 1]); return a; };
const ausl = (c, rgb, x0 = 1440, x1 = 1610) => linX(c, x0, x1, [[0, `rgba(${rgb},1)`], [0.5, `rgba(${rgb},.55)`], [1, `rgba(${rgb},0)`]]);
const ZEHEN = [[-76, -30, -0.5, 33, 43], [76, -30, 0.5, 33, 43], [-29, -78, -0.16, 36, 48], [29, -78, 0.16, 36, 48]];
const BALLEN = k => { k.moveTo(0, -34); k.bezierCurveTo(26, -36, 34, -8, 50, 8); k.bezierCurveTo(66, 26, 54, 54, 28, 50); k.bezierCurveTo(12, 46, -12, 46, -28, 50); k.bezierCurveTo(-54, 54, -66, 26, -50, 8); k.bezierCurveTo(-34, -8, -26, -36, 0, -34); k.closePath(); };
const TELLER = k => { k.moveTo(-76, 22); k.bezierCurveTo(-90, -36, -48, -66, 0, -66); k.bezierCurveTo(48, -66, 90, -36, 76, 22); k.bezierCurveTo(66, 74, 40, 104, 0, 106); k.bezierCurveTo(-40, 104, -66, 74, -76, 22); k.closePath(); };
/** Die Pfote von unten: cremeweiß, vier runde Zehen, rosa Ballen. sp = gespreizt */
function pfote(c, sp, geist) {
  const Z = ZEHEN.map(([x, y, w, a, b]) => [x * (1 + sp * 0.16), y - sp * 4, w * (1 + sp * 0.5), a, b]);
  if (geist) { c.beginPath(); TELLER(c); for (const [x, y, w, a, b] of Z) { c.moveTo(x, y); c.ellipse(x, y, a, b, w, 0, TAU); } c.fillStyle = "#fff3da"; c.fill(); return; }
  for (const [x, y, w, a, b] of Z) at(c, x, y, w, 1, () => shape(c, k => { k.moveTo(-10, -b + 10); k.quadraticCurveTo(-8, -b - 16, 4, -b - 20); k.quadraticCurveTo(12, -b - 8, 11, -b + 10); }, "#6b3f3c", INK, 5));
  c.beginPath(); TELLER(c); strich(c, 14, INK);
  for (const [x, y, w, a, b] of Z) at(c, x, y, w, 1, () => { const e = ell(0, 0, a, b); shape(c, e, F.creme, INK, 7); mond(c, e, 0, -11, "rgba(222,150,100,.45)"); mond(c, e, 5, 5, "#fffef6"); const q = ell(0, -7, a * 0.6, b * 0.56); shape(c, q, F.rosa, "#cf5777", 4.5); mond(c, q, 0, -6, "rgba(214,80,120,.5)"); c.fillStyle = "#ffdbe1"; c.beginPath(); c.ellipse(-6, -18, 7, 4.5, -0.4, 0, TAU); c.fill(); });
  c.beginPath(); TELLER(c); c.fillStyle = F.creme; c.fill(); mond(c, TELLER, -8, -14, "rgba(222,150,100,.4)");
  c.beginPath(); c.moveTo(-74, -10); c.bezierCurveTo(-62, -52, -30, -44, 0, -56); c.bezierCurveTo(30, -44, 62, -52, 74, -10); strich(c, 5, "rgba(170,96,60,.55)");
  shape(c, BALLEN, F.rosa, "#cf5777", 5.5); mond(c, BALLEN, -4, -9, "rgba(214,80,120,.5)"); c.fillStyle = "#ffdbe1"; c.beginPath(); c.ellipse(-22, -4, 14, 7, -0.7, 0, TAU); c.fill();
}
function bein(c, p, l, sp) {
  const D = dicht(l), n = D.length, E = clamp((1408 - p.a[0]) / 180, 0, 1), sock = D.slice(Math.floor(n * 0.84));
  // Fellbüschel an der Rückseite von Schenkel und Unterschenkel
  const zs = [0.42, 0.5, 0.72, 0.78, 0.84].map((q, i) => { const j = Math.floor(q * (n - 2)), [x, y, r] = D[j], [X, Y] = D[j + 1], w = Math.atan2(Y - y, X - x) - Math.PI / 2; return zacke(x + Math.cos(w) * (r - 10), y + Math.sin(w) * (r - 10), w + 0.75, [30, 40, 44, 50, 40][i], 15); });
  const tusche = ausl(c, "11,20,48", 1450, 1530), za = clamp(E * 3, 0, 1);
  c.globalAlpha = za; for (const q of zs) shape(c, q, F.rost, tusche, 14); c.globalAlpha = 1;
  c.beginPath(); kette(D, x => 7 * (1 - smooth((x - 1420) / 110)))(c); c.fillStyle = tusche; c.fill();
  c.globalAlpha = za; for (const q of zs) { c.beginPath(); q(c); c.fillStyle = "#a34d24"; c.fill(); } c.globalAlpha = 1;
  inside(c, kette(D), () => {
    c.fillStyle = ausl(c, "150,68,34"); c.fillRect(700, -100, 1100, 900);
    c.beginPath(); kette(D, -4, -13, -12)(c); c.fillStyle = ausl(c, "196,100,46"); c.fill();
    c.beginPath(); kette(D, -22, -22, -20)(c); c.fillStyle = ausl(c, "222,136,70"); c.fill();
    // Haarstriche längs des Beins
    c.globalAlpha = za; const r = rng(4); for (let i = 0; i < 46; i++) { const j = Math.floor(r(0.22, 0.86) * (n - 3)), [x, y, R] = D[j], [X, Y] = D[j + 3], q = r(-0.75, 0.75), L = Math.hypot(X - x, Y - y) || 1, tx = (X - x) / L, ty = (Y - y) / L, a = x - ty * R * q, b = y + tx * R * q; if (a > 1500) continue; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + tx * 10 - ty * 4, b + ty * 10 + tx * 4, a + tx * 22, b + ty * 22); strich(c, 3, q < 0.1 ? "rgba(255,206,140,.6)" : "rgba(96,36,20,.45)"); }
    // Kantenlicht von der Sonne: links und oben
    c.save(); c.beginPath(); c.rect(0, -400, 2000, 1400); kette(D, -1, 9, 7)(c); c.restore();
    c.lineWidth = 0; c.globalAlpha = 1;
  });
  randlicht(c, D);
  // Socke
  if (za > 0.02) inside(c, kette(sock, 1), () => { c.globalAlpha = za; const [ax, ay] = p.a, [bx, by] = D[Math.floor(n * 0.86)], w = Math.atan2(ay - by, ax - bx) - Math.PI / 2; at(c, bx, by, w, 1, () => { c.fillStyle = F.creme; c.beginPath(); poly([[-100, 200], [-100, 4], [-46, 26], [-34, -14], [-20, 18], [-4, -22], [12, 16], [28, -14], [44, 22], [100, 0], [100, 200]])(c); c.fill(); c.fillStyle = "rgba(222,150,100,.42)"; c.fillRect(14, -30, 90, 240); }); });
  // Übergang in den Rumpf: Hüftbogen läuft weich aus
  c.beginPath(); c.moveTo(1474, 316); c.bezierCurveTo(1550, 352, 1650, 344, 1700, 280); strich(c, 7, ausl(c, "120,48,28", 1500, 1700));
  if (E < 0.4) { c.save(); c.globalAlpha = 1 - E / 0.4; c.beginPath(); c.arc(p.k[0] + 16, p.k[1] + 6, 88, 0.5, 1.9); strich(c, 6, "#6f2f1a"); c.restore(); }
  const [dx, dy] = dirW(p.w), px = p.a[0] + dx * 84 * p.g, py = p.a[1] + dy * 84 * p.g;
  at(c, px, py, p.w, p.g, () => pfote(c, sp));
}
/** heller Saum an der Sonnenseite des Beins (links oben), folgt der Mittellinie */
function randlicht(c, D) {
  const pts = []; for (let i = Math.floor(D.length * 0.2); i < D.length * 0.86; i++) { const [x, y, r] = D[i], [X, Y] = D[i + 1], L = Math.hypot(X - x, Y - y) || 1, nx = (Y - y) / L, ny = -(X - x) / L; if (x < 1500) pts.push([x - nx * -1 * -(r - 9), y - ny * -1 * -(r - 9), nx, ny]); }
  c.beginPath(); pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); strich(c, 7, "rgba(255,226,160,.85)");
}

// ---------- Schatten am Boden ----------
/** Die Sonne steht hinten: Schatten fallen zum Betrachter und von der Mitte weg */
function koerperschatten(c, x, y, r) { const h = G - 54 - y, a = clamp(1 - h / 760, 0.3, 1) * 0.4, dx = (x - SONNE[0]) * 0.05 + h * (x - SONNE[0]) * 0.0004; c.fillStyle = `rgba(${SCH},${a})`; c.beginPath(); c.ellipse(x + dx, G + 14 + Math.min(h, 500) * 0.05, r * (1.15 + h * 0.0006), r * 0.34, 0, 0, TAU); c.fill(); }
function beinschatten(c, p, l) {
  { const [dx, dy] = dirW(p.w), X = p.a[0] + dx * 84 * p.g, Y = p.a[1] + dy * 84 * p.g, n = clamp((Y - 330) / 90, 0, 1); if (n > 0) { c.fillStyle = `rgba(${SCH},${0.42 * n})`; c.beginPath(); c.ellipse(X + 36, G + 32, 190, 30, 0, 0, TAU); c.fill(); } }
  const E = clamp((560 - Math.abs(p.a[1] - 450)) / 560, 0, 1) * clamp((p.a[1] - 300) / 100, 0, 1); if (E <= 0) return;
  c.save(); c.beginPath(); c.rect(-200, FT, 2200, 500); c.clip(); c.globalAlpha = 0.34 * E; c.transform(1, 0, -0.42, -0.13, 0.42 * 640, 660 + 0.13 * 640); c.fillStyle = `rgb(${SCH})`; c.beginPath(); kette(dicht(l), -6)(c); const [dx, dy] = dirW(p.w); c.moveTo(p.a[0], p.a[1]); c.arc(p.a[0] + dx * 100, p.a[1] + dy * 100, 108, 0, TAU); c.fill(); c.restore();
}

// ---------- Juckstelle ----------
/** Rosa Hubbel im zerzausten Fell; k = Schwellung 0..1, a = Deckkraft, warn = es kribbelt, ziel = Countdown 0..1, platt = von der Pfote gedrückt */
function juckstelle(c, x, k, a, t, warn, ziel, platt) {
  const p = warn * Math.sin(t * 15) * 0.03, y = G + 14, rx = mix(70, 116, k) * (1 + p + platt * 0.08), ry = 26, ho = mix(6, 50, k) * (1 + p * 3) * (1 - platt * 0.55);
  c.save(); c.globalAlpha = a;
  if (warn > 0.02) { const q = mix(1.75, 1.08, ziel); glow(c, x, y - 10, 230, "255,110,130", 0.5 * warn, 0.3); for (const [w, col] of [[15, INK], [8, "#ffd23c"]]) { c.beginPath(); c.ellipse(x, y - 4, 116 * q, 40 * q, 0, 0, TAU); c.globalAlpha = a * warn; strich(c, w, col); } c.globalAlpha = a; }
  const r = rng(Math.round(x)), n = 17, auf = 0.4 + 0.6 * k;
  for (let i = 0; i < n; i++) { const w = i / n * TAU + 0.12, sn = Math.sin(w), X = x + Math.cos(w) * rx * 0.94, Y = y + 3 + sn * ry * 0.8, l = r(30, 50) * (sn > 0.3 ? 0.66 : 1) * auf, q = Math.atan2(sn * 0.62 - 0.5, Math.cos(w) * 1.3) + r(-0.2, 0.2) + warn * 0.08 * Math.sin(t * 15 + i); const z = zacke(X, Y, q, l, 14); shape(c, z, i % 2 ? "#ffe3a8" : "#f2ba70", "#8f4c22", 4); }
  const b = q => { q.moveTo(x - rx, y); q.bezierCurveTo(x - rx * 0.98, y - ho * 0.9, x - rx * 0.55, y - ho - 8, x, y - ho - 8); q.bezierCurveTo(x + rx * 0.55, y - ho - 8, x + rx * 0.98, y - ho * 0.9, x + rx, y); q.bezierCurveTo(x + rx, y + ry * 1.25, x - rx, y + ry * 1.25, x - rx, y); q.closePath(); };
  shape(c, b, lin(c, y - ho, y + ry, [[0, "#ff9fb0"], [1, "#e8637f"]]), INK, 6.5);
  inside(c, b, () => { c.fillStyle = "#ffc0ca"; c.beginPath(); c.ellipse(x - 6, y - ho * 0.72, rx * 0.72, ho * 0.42 + 4, 0, 0, TAU); c.fill(); c.fillStyle = "#fff2f0"; c.beginPath(); c.ellipse(x - rx * 0.3, y - ho * 0.86, rx * 0.2, ho * 0.12 + 2, -0.1, 0, TAU); c.fill(); });
  mond(c, b, 0, 5, "rgba(255,244,214,.8)");
  if (warn > 0.05) { c.globalAlpha = a * warn; for (let i = 0; i < 3; i++) { const R = 62 + i * 30, d = 3 * Math.sin(t * 18 + i * 2), q = c => { for (let j = 0; j <= 40; j++) { const w = mix(-0.6, 0.6, j / 40), rr = R + 4 * Math.sin(j / 40 * TAU * (2 + i) + t * 12); c[j ? "lineTo" : "moveTo"](x + d + Math.sin(w) * rr * 1.15, y - ho + 14 - Math.cos(w) * rr); } }; c.beginPath(); q(c); strich(c, 15, INK); c.beginPath(); q(c); strich(c, 7.5, "#ffd23c"); } }
  c.restore();
}
/** Welle durchs Fell: jeder Hieb schickt einen Ring aufgestellter Haare über das Feld */
function wellen(c, x, u) {
  if (u < 0) return; c.save(); c.beginPath(); c.rect(-200, FT + 8, 2200, 500); c.clip();
  for (let n = 0; n < 3; n++) { const v = u - n * HIEB; if (v < 0 || v > 0.85) continue; const k = eo(v / 0.85), rx = mix(120, 900, k), ry = rx * 0.3, a = (1 - smooth(v / 0.85)) * (n ? 0.7 : 1), y = G + 6; c.globalAlpha = a * 0.75; c.beginPath(); c.ellipse(x, y + 7, rx, ry, 0, 0, TAU); strich(c, 20 * (1 - k * 0.5), "rgba(168,84,38,.4)"); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); strich(c, 15 * (1 - k * 0.5), "#fff2c8"); c.globalAlpha = a; const N = 22; for (let i = 0; i < N; i++) { const w = i / N * TAU + n * 0.1, X = x + Math.cos(w) * rx, Y = y + Math.sin(w) * ry; if (Y > G + 64) continue; const s = mix(0.7, 1, (Y - FT) / 310); at(c, X, Y + 8, Math.cos(w) * 0.5, s * (1.05 - k * 0.35), () => { shape(c, BUSCH, "#ffe3a6", "#8f4c22", 3.5); }); } }
  c.restore();
}
/** Spur aus der Bahn: spitz unten, breit am Ding */
function spur(c, weg, t0, t1, w, farben) {
  if (t1 - t0 < 0.02) return; const n = 24, pts = []; for (let i = 0; i <= n; i++) pts.push(weg(mix(t0, t1, i / n)));
  for (const [k, col] of farben) { c.beginPath(); for (const d of [1, -1]) for (let j = 0; j <= n; j++) { const i = d > 0 ? j : n - j, p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = w * k * (i / n) ** 0.8 * d; c.lineTo(p[0] - (b[1] - a[1]) / L * q, p[1] + (b[0] - a[0]) / L * q); } c.closePath(); c.fillStyle = col; c.fill(); }
}

// ---------- Fankurve ----------
function fans(c, t, s) {
  const { u, warn, wonne: w, stoss: st } = s, flug = (i, h) => { const v = u - i * 0.03; return v < 0 || v > 1 ? 0 : h * 4 * v * (1 - v); }, bl = clamp((s.ball.x - NX) / 700, -0.7, 0.9), bh = clamp((s.ball.y - 240) / 500, -0.8, 0.6);
  for (const [i, x, farbe, h] of [[0, 92, "#d9572a", 46], [1, 158, "#f5802f", 104], [2, 222, "#ffa04c", 66], [3, 484, "#1f9fd0", 74], [4, 550, "#41c8e6", 118]]) {
    const li = i < 3, hop = flug(i, h) + 5 * (1 - warn) * (1 - w) * Math.abs(Math.sin(t * TAU / 1.25 + i)), y = BY(x) - 32 - hop + warn * 9, duck = warn * 0.16;
    if (hop < 60) { c.fillStyle = "rgba(0,50,70,.3)"; c.beginPath(); c.ellipse(x - 6, BY(x) + 2, 24, 6, 0, 0, TAU); c.fill(); }
    if (i === 1 || i === 4) wimpel(c, x + (i === 1 ? 38 : 39), y - 4 + warn * 12, 84, li ? "#ff7a2f" : "#22c3e6", Math.sin(t * 6 + i));
    floh(c, x, y, 33, { farbe, schal: li ? F.creme : "#0d4f7a", arm: mix(0.35, 0.05, warn) + w * 0.8, bx: mix(bl, 0.8, warn), by: mix(bh, 0.4, warn), mund: warn > 0.5 ? 0 : 0.6 + 0.4 * w, sy: 1 - duck, rot: (hop > 30 ? Math.sin(u * 8 + i) * 0.35 : 0), wack: Math.sin(t * 5 + i) * 2 });
    if (!i) at(c, x, y, 0, 1.3, () => { const b = Math.sin(t * TAU / 0.42) * (1 - warn), tr = box(-25, 13, 50, 32, 5); shape(c, tr, "#ff8fa6", INK, 4.5); inside(c, tr, () => { c.fillStyle = "#fff"; for (let j = 0; j < 4; j++) { c.beginPath(); poly([[-28 + j * 16, 18], [-20 + j * 16, 42], [-12 + j * 16, 18]])(c); c.fill(); } }); shape(c, ell(0, 14, 26, 7.5), "#fff6e0", INK, 4); for (const d of [-1, 1]) for (const [lw, col] of [[7.5, INK], [3.4, F.creme]]) { c.beginPath(); c.moveTo(d * 32, -10); c.lineTo(d * 10, 10 - Math.max(0, b * d) * 16); strich(c, lw, col); } });
  }
  marke(c, t, s);
}
/** Hundemarke als Anzeigetafel, ein Floh poliert sie */
function marke(c, t, s) {
  const { u, wonne: w } = s, pend = Math.sin(t * TAU / 2.5) * 0.03 + w * 0.09 * Math.sin(u / HIEB * TAU), st = s.stand || [2, 1];
  const p = k => { for (const [x, y] of [[-66, 40], [-66, 84], [66, 84], [66, 40]]) { k.moveTo(x + 27, y); k.arc(x, y, 27, 0, TAU); } k.rect(-66, 26, 132, 72); };
  at(c, NX, BY(NX) + BH - 6, pend, 0.92, () => {
    c.save(); c.translate(-14, 22); c.fillStyle = `rgba(${SCH},.36)`; c.beginPath(); p(c); c.fill(); c.restore();
    c.beginPath(); c.arc(0, 10, 15, 0, TAU); strich(c, 16, INK); c.beginPath(); c.arc(0, 10, 15, 0, TAU); strich(c, 7, "#e4edf2");
    c.beginPath(); p(c); strich(c, 15, INK); c.beginPath(); p(c); c.fillStyle = lin(c, 14, 112, [[0, "#ffe27a"], [0.6, "#ffc02e"], [1, "#e08c12"]]); c.fill();
    inside(c, p, () => { c.fillStyle = "rgba(255,255,235,.75)"; const g = ((t / 5) % 1) * 420 - 200; c.beginPath(); poly([[g, 0], [g + 24, 0], [g - 16, 120], [g - 40, 120]])(c); c.fill(); });
    shape(c, box(-50, 34, 42, 54, 9), "#fffdf0", INK, 4.5); shape(c, box(8, 34, 42, 54, 9), "#fffdf0", INK, 4.5); text(c, String(st[0]), -29, 62, 48, "#f0641e"); text(c, String(st[1]), 29, 62, 48, "#0f9fc6"); c.fillStyle = INK; for (const y of [52, 70]) { c.beginPath(); c.arc(0, y, 4, 0, TAU); c.fill(); }
    const v = u > 0 && u < 0.9 ? 60 * 4 * (u / 0.9) * (1 - u / 0.9) : 0, wi = Math.sin(t * TAU / 0.625) * 7 * (1 - w);
    floh(c, 104 + wi, 24 - v, 25, { farbe: "#8a55b8", arm: 0.55, bx: -0.8, by: 0.5, mund: 0.5 + w * 0.5, rot: v ? 0.3 : -0.12 }); at(c, 80 + wi, 32 - v, 0.2 + wi * 0.02, 1, () => shape(c, k => { k.moveTo(-15, -11); k.quadraticCurveTo(0, -17, 15, -9); k.quadraticCurveTo(13, 4, 17, 14); k.quadraticCurveTo(0, 10, -14, 15); k.quadraticCurveTo(-10, 0, -15, -11); }, "#8ff0e4", INK, 3.6));
  });
}
/** Drei Kampfrichter hinter einem Hundekeks: nach jedem Flug gehen die Noten hoch */
function richter(c, t, s) {
  const { u, warn } = s, hoch = u < 0.28 ? 0 : eo((u - 0.28) / 0.22) * (1 - smooth((u - 2.3) / 0.35)), noten = s.b ? ["10", "10", "10"] : ["9", "10", "9"];
  [[628, 240, "#6fbf4a"], [681, 260, "#e8558a"], [734, 276, "#f2b52c"]].forEach(([x, y, farbe], i) => {
    const v = u - i * 0.03, h = v > 0 && v < 0.7 ? 34 * 4 * (v / 0.7) * (1 - v / 0.7) : 0, ho = hoch * (1 + 0.05 * Math.sin(t * 8 + i));
    if (hoch > 0.01) at(c, x + (i - 1) * 3, y - h - 28 - 38 * ho, (i - 1) * 0.1 + Math.sin(t * 7 + i) * 0.03, mix(0.7, 0.92, hoch), () => { c.beginPath(); c.moveTo(0, 20); c.lineTo(0, 56); strich(c, 8, INK); const k = box(-26, -32, 52, 58, 8); shape(c, k, "#fffdf0", INK, 5); mond(c, k, -4, -5, "rgba(214,150,96,.4)"); text(c, noten[i], 0, -2, 39, farbe); });
    floh(c, x, y - h, 25, { farbe, schal: INK, arm: 0.2 + hoch * 0.85, bx: clamp((s.ball.x - x) / 400, -0.8, 0.8), by: clamp((s.ball.y - y) / 400, -0.9, 0.7), mund: warn > 0.5 ? 0 : 0.3 + hoch * 0.7, sy: 1 - warn * 0.14 });
  });
  // Keks als Tisch
  at(c, 681, 286, 0.32, 0.94, () => { const p = k => { for (const [x, y] of [[-84, -9], [-84, 11], [84, 11], [84, -9]]) { k.moveTo(x + 13, y); k.arc(x, y, 13, 0, TAU); } k.rect(-84, -13, 168, 28); }; c.save(); c.translate(-6, 14); c.beginPath(); p(c); c.fillStyle = `rgba(${SCH},.35)`; c.fill(); c.restore(); c.beginPath(); p(c); strich(c, 11, INK); c.beginPath(); p(c); c.fillStyle = "#c98242"; c.fill(); inside(c, p, () => { c.fillStyle = "#eab06a"; c.fillRect(-110, -24, 220, 17); c.fillStyle = "#8f5226"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-65 + i * 26, 4, 3.2, 0, TAU); c.fill(); } }); });
}
/** Der Floh auf der Nase fliegt hoch und segelt an einer Pusteblume zurück */
function nasenfloh(c, t, s) {
  const { u, warn, wonne: w } = s, z = w * Math.sin(u / HIEB * TAU), x0 = NX + 8, y0 = 10 + z * 5 - warn * 6, oben = 0.5, seg = 2.4;
  let x = x0, y = y0, p = 0, rot = 0;
  if (u > 0 && u < oben + seg) { if (u < oben) { const k = u / oben; y = y0 - 88 * (1 - (1 - k) ** 2); x = x0 + 6 * k; rot = k * 6.28; } else { const k = (u - oben) / seg; y = y0 - 88 * (1 - smooth(k)); x = x0 + 6 + Math.sin(k * TAU * 1.5) * 26 * (1 - k); rot = Math.sin(k * TAU * 1.5 + 0.6) * 0.2; p = smooth(k / 0.035) * (1 - smooth((k - 0.92) / 0.08)); } }
  if (p > 0.02) at(c, x, y, rot, 1, () => { c.beginPath(); c.moveTo(0, -24); c.lineTo(0, -24 - 50 * p); strich(c, 4, INK); for (const [lw, col] of [[7, INK], [3.4, "#fffef2"]]) { c.beginPath(); for (let i = 0; i < 9; i++) { const a = mix(-1.35, 1.35, i / 8) * p; c.moveTo(0, -72); c.lineTo(Math.sin(a) * 42 * p, -72 - Math.cos(a) * 34 * p); } strich(c, lw, col); } c.fillStyle = "#fffef2"; for (let i = 0; i < 9; i++) { const a = mix(-1.35, 1.35, i / 8) * p; c.beginPath(); c.arc(Math.sin(a) * 42 * p, -72 - Math.cos(a) * 34 * p, 5, 0, TAU); c.fill(); } });
  floh(c, x, y, 27, { farbe: "#7d4fa8", schal: "#ffd84f", arm: mix(0.3, 0.05, warn) + (u > 0 && u < 2.8 ? 0.7 : 0), bx: warn > 0.5 ? 0.8 : 0.35, by: warn > 0.5 ? 0.5 : -0.1, mund: warn > 0.5 ? 0 : 1, rot, sy: 1 - warn * 0.15 });
}

// ---------- Alles zusammen ----------
const lage0 = (t, stand, b) => { const l = lauf(t), warn = warnung(l.u, l.v); return { ...l, warn, wonne: wonneVon(l.u) * (l.u < 0.2 ? 1 : 1 - warn), stoss: stoss(l.u), stand, ball: b }; };
const ORTB = t => { const [x, y] = ballBahn(t); return { x, y }; }, kopfOrt = w => t => { const [x, h] = w(t); return [x, G - 54 - Math.abs(h)]; };

export default {
  name: "Floh-Liga", satz: "Ihr spielt auf einem Hund. Juckt es ihn, kickt seine Hinterpfote alles in die Luft.",
  zeit: KA + 0.6, szenen: [0.85, 2.3, KA + 0.62], filmdauer: T,
  arena: {
    bg(b, R) { b.lineJoin = b.lineCap = "round"; garten(b, R); fellboden(b, R); },
    mid(c, s) {
      const t = s.t, z = lage0(t, s.st?.s, ORTB(t)); c.lineJoin = c.lineCap = "round";
      for (let i = 0; i < 26; i++) { const [a, b] = streu(i + 3), x = 600 + ((a * 700 + t * (i % 3 + 1) * 7) % 700), y = 250 - ((b * 380 + t * (i % 4 + 1) * 6) % 380), g = 0.35 + 0.3 * Math.sin(t * 1.5 + i); c.fillStyle = `rgba(255,252,214,${g})`; c.beginPath(); c.arc(x, y, 2 + i % 3, 0, TAU); c.fill(); }
      katze(c, t, z.u, z.ball); schwanz(c, t, z.wonne, z.warn);
      blit(c, layer("floh2-koerper", -70, 0, 1840, 384, koerper)); richter(c, t, z); band(c); kopf(c, t, z); nasenfloh(c, t, z); fans(c, t, z);
      vogel(c, t, z.u, z.x);
    },
  },
  lage(t) {
    const f = ph(t), [ax, ah] = kalle(t), [bx, bh] = nala(t), q = ORTB(t);
    return {
      p: [{ x: ax, h: Math.abs(ah), dir: 1, kick: Math.max(tritt(t, 0.35), tritt(t, KA + 1)), mood: (f > 1.9 && f < 4.3) || f > 8 || f < 0.2 ? "happy" : "" },
        { x: bx, h: Math.abs(bh), dir: -1, kick: tritt(t, KB + 1), mood: f > KA && f < KA + 0.95 ? "happy" : f > 4.9 && f < KB ? "angry" : f >= KB && f < 9 ? "happy" : "", schwindlig: f > KA + 1 && f < 4.5 }],
      b: { ...q, r: 28, a: f * TAU / 2 },
    };
  },
  hinten(c, s) {
    const t = s.t, f = ph(t), z = lage0(t, null, s.b), { u, v, x, xv, b } = z, p = stellung(t), l = gelenke(p), kA = kopfOrt(kalle), kB = kopfOrt(nala); c.save(); c.lineJoin = c.lineCap = "round";
    for (const q of s.p) koerperschatten(c, q.x, q.y, 54); koerperschatten(c, s.b.x, s.b.y - 26, 28);
    wellen(c, x, u);
    if (v > -VOR) juckstelle(c, xv, smooth((v + VOR) / 1.1), smooth((v + VOR) / 0.22), t, z.warn, clamp((v + VOR) / VOR, 0, 1), 0);
    if (u >= 0 && u < KR + 0.75) juckstelle(c, x, 1 - 0.45 * smooth(u / KR), 1 - smooth((u - KR - 0.2) / 0.5), t, u < 0.12 ? z.warn : 0, 1, Math.exp(-(u % HIEB) * 9) * (u < KR ? 1 : 0));
    beinschatten(c, p, l);
    // Wischer: der Weg der Pfote vom Hubbel nach oben
    if (u > 0.05 && u < KR) { const h = hieb(u), [ax, ay] = p.a, w1 = p.w - Math.PI / 2; c.save(); c.globalAlpha = 0.85 * smooth((h - 0.2) / 0.5); for (const [r, w, col] of [[236, 96, "rgba(255,243,218,.55)"], [240, 20, "#fff"], [205, 13, "rgba(255,255,255,.9)"], [166, 10, "rgba(255,255,255,.8)"]]) sichel(c, ax, ay, r * p.g / 1.16, w1 - 1.55, w1 - 0.1, w, col); c.restore(); }
    // Flugspuren
    if (u > 0 && u < 1.05) { const a = 1 - smooth((u - 0.68) / 0.34), t0 = t - u, weg = Math.max(0, u - 0.62) * 0.8; c.save(); c.globalAlpha = a;
      for (const [w, k] of b ? [[kB, 1]] : [[kA, 1], [kB, 0.85]]) spur(c, w, t0 + 0.02 + weg, t, 42 * k, [[1.12, INK], [0.98, "#fff"], [0.6, w === kA ? "#ff8f3c" : "#36cdec"]]);
      spur(c, q => ballBahn(q), t0 + 0.02 + weg, t, 32, [[1.14, INK], [0.96, "#fff"], [0.52, "#ffc21f"]]); c.restore(); }
    // Wirbel um die fliegenden Köpfe
    if (u > 0.08 && u < 1.25) { const a = smooth((u - 0.08) / 0.1) * (1 - smooth((u - 0.95) / 0.3)); c.save(); c.globalAlpha = a; for (const [q, d, an] of [[s.p[0], 1, !b], [s.p[1], -1, b || u < 0.9]]) if (an) for (const o of [0, Math.PI]) { const w = t * 7 * d + o; sichel(c, q.x, q.y, 91, w, w + 1.9, 19, INK); sichel(c, q.x, q.y, 87, w + 0.09, w + 1.81, 11, "#fff"); } c.restore(); }
    // Verwischte Pfoten entlang des Hiebs, dann das Bein
    if (u > 0.03 && u < KR) { for (const [d, a] of [[0.1, 0.22], [0.05, 0.4]]) { const q = stellung(t - d); if (q.u > 0.02) { const [dx, dy] = dirW(q.w); c.save(); c.globalAlpha = a; at(c, q.a[0] + dx * 84 * q.g, q.a[1] + dy * 84 * q.g, q.w, q.g, () => pfote(c, 0.6, true)); c.restore(); } } }
    bein(c, p, l, u > 0 && u < KR ? hieb(u) : z.warn * 0.5);
    // Aufschlag-Stern im ersten Augenblick jedes Hiebs
    if (u >= 0 && u < KR) { const v = u % HIEB, a = 1 - smooth(v / 0.16); if (a > 0.02) { c.save(); c.globalAlpha = a; const R = 90 + 260 * eo(v / 0.16); for (let i = 0; i < 7; i++) { const w = mix(-Math.PI + 0.05, -0.05, i / 6), X = x + Math.cos(w) * R * 0.8, Y = G - 2 + Math.sin(w) * R * 0.4; if (i % 2) shape(c, zacke(X, Y, w, 66, 17), "#ffd23c", INK, 5); else shape(c, ell(X, Y, 24, 21), "#fff4dc", INK, 5); } c.restore(); } }
    // Haarflocken wirbeln aus dem Fell
    if (u > 0 && u < 1.9) [[-240, 250, 1, -0.4, 0], [-262, 190, 1.2, 0.3, 0], [-120, 470, 0.8, 0.6, 0.02], [300, 250, 0.9, 0.5, 0], [-320, 260, 0.8, -0.3, HIEB], [-330, 420, 0.95, 0.8, HIEB], [120, 230, 0.75, 0.4, HIEB], [-280, 200, 0.9, 0.1, 2 * HIEB]].forEach(([dx, h, k, w, d0], i) => { const v = u - d0; if (v < 0 || v > 1.05) return; const e = v / 1.05, X = x + dx * eo(e * 1.2), Y = G - 20 - h * 4 * (e * 0.62) * (1 - e * 0.62), a = 1 - smooth((e - 0.75) / 0.25); c.save(); c.globalAlpha = a; flocke(c, X, Y, w + v * 3 * Math.sign(dx), k * 1.05, i % 3 !== 1); c.restore(); });
    // kräftiger Rand um den Ball
    { const q = s.b; c.fillStyle = INK; c.beginPath(); c.arc(q.x, q.y, 40, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(q.x, q.y, 36, 0, TAU); c.fill(); }
    // Latte klingt nach
    { const v = f - 4.25; if (v > 0 && v < 0.35) { c.save(); c.globalAlpha = 1 - v / 0.35; for (let i = 0; i < 7; i++) { const w = i / 7 * TAU, R = 40 + 90 * eo(v / 0.35); shape(c, zacke(1652 + Math.cos(w) * R, 402 + Math.sin(w) * R, w, 42, 12), "#ffd23c", INK, 4.5); } c.restore(); } }
    c.restore();
  },
  vorn(c, s) {
    c.save(); c.lineJoin = c.lineCap = "round";
    c.save(); c.globalCompositeOperation = "screen"; blit(c, layer("floh2-schleier", 200, -270, 1600, 720, schleier, 0.4)); c.restore();
    blit(c, layer("floh2-schilf", -160, 560, 1930, 880, vordergrund));
    c.restore();
  },
};
/** Gegenlicht: die Sonne legt einen warmen Schleier und schräge Strahlen über das Feld */
function schleier(b) {
  glow(b, SONNE[0], SONNE[1], 520, "255,190,90", 0.2);
  for (const [x0, x1, w, a] of [[700, 420, 110, 0.13], [850, 800, 90, 0.1], [960, 1190, 130, 0.13]]) { b.fillStyle = lin(b, 100, 690, [[0, "rgba(255,214,130,0)"], [0.35, `rgba(255,214,130,${a})`], [1, "rgba(255,214,130,0)"]]); b.beginPath(); poly([[x0 - 18, 100], [x0 + 18, 100], [x1 + w, 690], [x1 - w, 690]])(b); b.fill(); }
}
/** Haarbüschel ganz vorn, dunkel gegen das Licht, mit hellem Saum */
function vordergrund(b) {
  const r = rng(15);
  for (const [x, d] of [[-34, 1], [1797, -1]]) for (const [i, h] of [[4, 78], [0, 176], [3, 104], [1, 150], [2, 128]]) { const X = x + d * i * 40, H = h * r(0.95, 1.05), q = zacke(X, 778, -Math.PI / 2 + d * (0.06 + i * 0.13), H, 40); shape(b, q, lin(b, 772 - H, 772, [[0, "#d98a42"], [1, "#8f4424"]]), INK, 6); mond(b, q, d * -5, 6, "rgba(255,232,170,.9)"); }
}
