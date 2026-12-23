// Maus am Plattenteller: der ganze Boden ist eine Schallplatte auf dem Teller. Sie nimmt Köpfe und Ball mit; presst die
// Maus die Pfote darauf, läuft alles ruckartig andersherum. Abend im Wohnzimmer, Licht von der Stehlampe rechts oben.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, mix, poly, rng, shape, smooth, strich } = K;

// ---------- Takt und Drehung ----------
const T = 2.4, START = 1.75, TEMPO = 0.3, RUCK = 0.26;     // Zeit je Richtung, erster Scratch, Drehung je Sekunde, Ruck beim Scratch
/** r = 1: vorn läuft der Boden nach links, -1: nach rechts; u = Zeit seit dem Scratch; phi = Drehwinkel */
function takt(t) {
  const n = Math.floor((t - START) / T), r = n % 2 ? -1 : 1, u = t - START - n * T, weg = TEMPO * u + RUCK * eo(u / 0.3), ganz = TEMPO * T + RUCK;
  return { n, r, u, phi: r > 0 ? weg : ganz - weg };
}
const CX = M, CY = 517, RX = 962, RY = 178;                // Platte als flache Ellipse
const pl = (k, a) => [CX + Math.cos(a) * RX * k, CY + Math.sin(a) * RY * k];
const ring = k => ell(CX, CY, RX * k, RY * k);

// ---------- Ballweg: getragen, scharfe Kehre im Moment des Scratches ----------
const KEHRE = 1322;                                        // hier dreht der Ball um
function ballOrt(t) {
  const { r, u } = takt(t), g = 0.05 * eo(u / 0.34) + 0.95 * u / T, a = r > 0 ? KEHRE : 610, b = r > 0 ? 610 : KEHRE;
  return [mix(a, b, g), 582 - 56 * Math.sin(Math.PI * clamp((u - 0.75) / 1.65, 0, 1))];
}
/** Nachbeben im Raum: 1 beim Scratch, klingt ab */
const beben = u => Math.exp(-Math.max(0, u) * 1.7);

// ---------- Wohnzimmer ----------
function wand(b, R) {
  b.fillStyle = linX(b, 0, W, [[0, "#6e3428"], [0.3, "#a95c26"], [0.76, "#f2b43e"], [1, "#b86c26"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 4);
  // Tapete: große Bögen, Ton in Ton
  for (let j = 0; j < 5; j++) for (let i = -1; i < 11; i++) { const x = i * 184 + (j % 2) * 92, y = -220 + j * 138; for (const [q, f] of [[88, "rgba(120,54,16,.13)"], [62, "rgba(255,214,110,.15)"], [35, "rgba(120,54,16,.14)"]]) { b.fillStyle = f; b.beginPath(); b.arc(x, y, q, Math.PI, 0); b.arc(x, y, q, 0, 0); b.fill(); } }
  b.fillStyle = lin(b, R.y0, FT, [[0, "rgba(70,20,20,.38)"], [0.35, "rgba(70,20,20,0)"], [0.75, "rgba(90,30,20,.06)"], [1, "rgba(80,24,24,.42)"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 4);
}
function lampe(b) {
  const x = 1322, y = -118;
  glow(b, x, y + 90, 560, "255,236,150", 0.85);
  b.fillStyle = lin(b, y + 70, FT, [[0, "rgba(255,244,180,.6)"], [1, "rgba(255,244,180,0)"]]); b.beginPath(); poly([[x - 116, y + 76], [x + 116, y + 76], [x + 330, FT], [x - 330, FT]])(b); b.fill();
  shape(b, box(x - 8, y + 70, 16, 400, 4), "#7a4a22", INK, 5);
}
/** Lampenschirm, wackelt beim Scratch am Ständer */
function schirm(b) {
  const x = 1322, y = -118, sch = c => { c.moveTo(x - 70, y - 78); c.lineTo(x + 70, y - 78); c.quadraticCurveTo(x + 88, y + 10, x + 128, y + 74); c.quadraticCurveTo(x, y + 98, x - 128, y + 74); c.quadraticCurveTo(x - 88, y + 10, x - 70, y - 78); c.closePath(); };
  shape(b, sch, lin(b, y - 78, y + 84, [[0, "#f08a24"], [0.55, "#ffc24a"], [1, "#fff0a8"]]), INK, 6);
  inside(b, sch, () => { b.strokeStyle = "rgba(170,74,14,.35)"; b.lineWidth = 4; b.beginPath(); for (let i = -3; i <= 3; i++) { b.moveTo(x + i * 20, y - 78); b.quadraticCurveTo(x + i * 25, y + 10, x + i * 37, y + 90); } b.stroke(); });
  b.beginPath(); b.moveTo(x - 124, y + 72); b.quadraticCurveTo(x, y + 95, x + 124, y + 72); strich(b, 7, "#c9581c");
}
/** Plattenhülle, leicht gekippt; art = Muster */
function huelle(b, x, w, h, rot, f, art) {
  at(b, x, FT + 6, rot, 1, () => {
    const p = box(-w / 2, -h, w, h, 5); shape(b, p, f[0], INK, 5.5);
    inside(b, p, () => {
      const cy = -h / 2;
      if (art === "sonne") { b.fillStyle = f[1]; b.beginPath(); b.arc(0, cy + 20, w * 0.34, 0, TAU); b.fill(); b.fillStyle = f[0]; for (let i = 0; i < 4; i++) b.fillRect(-w / 2, cy + 22 + i * 15, w, 4 + i * 2); }
      if (art === "bogen") for (const [i, q] of [0.46, 0.34, 0.22, 0.1].entries()) { b.fillStyle = f[1 + i % 3]; b.beginPath(); b.arc(0, 0, w * q * 1.7, 0, TAU); b.fill(); }
      if (art === "zacken") for (let j = 0; j < 7; j++) { b.beginPath(); for (let i = 0; i <= 8; i++) b.lineTo(-w / 2 + i * w / 8, -h + 26 + j * 34 + (i % 2 ? 18 : 0)); strich(b, 13, f[1 + j % 2]); }
      if (art === "punkte") for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { b.fillStyle = f[1 + (i + j) % 2]; b.beginPath(); b.arc(-w / 2 + (i + 0.5) * w / 4, -h + (j + 0.5) * w / 4, w * 0.085, 0, TAU); b.fill(); }
      if (art === "ringe") for (const [i, q] of [0.43, 0.31, 0.19, 0.08].entries()) { b.fillStyle = f[1 + i % 2]; b.beginPath(); b.arc(0, cy, w * q, 0, TAU); b.fill(); }
      b.fillStyle = "rgba(255,226,170,.3)"; b.fillRect(w / 2 - 10, -h, 10, h); b.fillRect(-w / 2, -h, w, 7);
      b.fillStyle = lin(b, -h * 0.5, 0, [[0, "rgba(60,16,40,0)"], [1, "rgba(60,16,40,.5)"]]); b.fillRect(-w / 2, -h, w, h);
    });
  });
}
function skyline(b) {
  // hintere Reihe: nur Umrisse im Dunst
  for (const [x, w, h, rot] of [[930, 170, 282, 0.03], [1120, 160, 244, -0.03], [1390, 160, 214, 0.03]]) at(b, x, FT, rot, 1, () => { b.fillStyle = "#a85c26"; b.fillRect(-w / 2, -h, w, h); b.fillStyle = "rgba(255,206,110,.25)"; b.fillRect(w / 2 - 8, -h, 8, h); });
}
const HUELLEN = [[1206, 170, 188, 0.05, ["#4a4a48", "#a98a62", "#8f5a34", "#6e3a30"], "bogen"], [836, 178, 226, -0.05, ["#54303f", "#a3683a"], "sonne"], [1022, 174, 196, 0.02, ["#7c4430", "#4f2c38", "#a98a62"], "ringe"]];
/** Vordere Plattenhüllen hüpfen im Takt, beim Scratch hoch */
function huellen(c, u, beat) {
  c.fillStyle = "rgba(60,18,24,.6)"; c.fillRect(740, FT - 22, 560, 16);
  HUELLEN.forEach((h, i) => { const hoch = beat * 2 + 30 * beben(u) * Math.abs(Math.sin(u * 7 + i * 1.3)); at(c, h[0], FT - 14 - hoch, Math.sin(u * 9 + i * 2) * 0.05 * beben(u), 1, () => blit(c, layer("huelle-" + i, -125, -265, 125, 12, b => { b.lineJoin = "round"; b.translate(0, -FT - 6); huelle(b, 0, ...h.slice(1)); }))); });
}
const BOXEN = [[4, 236, -196], [1508, 250, -166]];
function boxen(b) {
  for (const [i, [x, w, y]] of BOXEN.entries()) {
    const li = i ? x : x + w;
    shape(b, box(x, y, w, FT - y + 8, 10), linX(b, x, x + w, i ? [[0, "#b06a34"], [1, "#7a3f22"]] : [[0, "#6d361f"], [1, "#a05c2d"]]), INK, 7);
    inside(b, box(x, y, w, FT - y + 8, 10), () => { b.strokeStyle = "rgba(60,22,14,.4)"; b.lineWidth = 4; for (let k = 0; k < 5; k++) { b.beginPath(); b.moveTo(x + 10 + k * w / 4.6, y); b.bezierCurveTo(x + k * w / 4.6, y + 150, x + 30 + k * w / 4.6, y + 300, x + 12 + k * w / 4.6, FT); b.stroke(); } b.fillStyle = "rgba(255,214,130,.55)"; b.fillRect(li - (i ? 0 : 11), y, 11, 700); });
    shape(b, box(x + 22, y + 22, w - 44, FT - y - 34, 14), i ? "#24161f" : "#38222c", INK, 5);
  }
}
const membran = (c, x, y, q, puls, warm = true) => {
  shape(c, ell(x, y, q), warm ? "#c98a48" : "#6f4a3c", INK, 5); shape(c, ell(x, y, q * 0.86), "#241823", INK, 4);
  const z = q * (0.72 + puls * 0.07); shape(c, ell(x, y, z), "#574049", INK, 4); shape(c, ell(x, y, z * 0.72), "#6d5259", null); shape(c, ell(x, y, z * (0.38 + puls * 0.12)), warm ? "#f0902c" : "#8d4a34", INK, 4);
  c.beginPath(); c.arc(x, y, z * 0.86, -1.5, -0.5); strich(c, 4, "rgba(255,222,160,.6)"); c.fillStyle = warm ? "#ffd98a" : "#c98a68"; c.beginPath(); c.arc(x + z * 0.12, y - z * 0.14, z * 0.1, 0, TAU); c.fill();
};

// ---------- Plattenspieler ----------
function deck(b, R) {
  b.fillStyle = lin(b, FT, R.y1, [[0, "#9a5528"], [0.4, "#b96e33"], [1, "#8a4824"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  const r = rng(12); b.lineCap = "round"; for (let i = 0; i < 46; i++) { const y = mix(FT + 14, R.y1, r()), x = r(-60, W), l = r(120, 420); b.beginPath(); b.moveTo(x, y); b.bezierCurveTo(x + l * 0.3, y - 6, x + l * 0.7, y + 7, x + l, y); strich(b, r(2, 5), r() > 0.5 ? "rgba(80,32,16,.32)" : "rgba(255,190,110,.22)"); }
  glow(b, 1500, 372, 420, "255,214,120", 0.5, 0.3);
  kante(b, R.x0, R.x1);
  // Schatten des Tellers, Tellerrand aus Metall
  b.fillStyle = "rgba(50,14,20,.5)"; b.beginPath(); b.ellipse(CX - 14, CY + 26, RX + 44, RY + 26, 0, 0, TAU); b.fill();
  shape(b, ell(CX, CY + 16, RX + 22, RY + 6), linX(b, -80, W + 80, [[0, "#6d5a58"], [0.35, "#c9b49a"], [0.7, "#fff0c4"], [1, "#a08872"]]), INK, 6);
}
const kante = (b, x0, x1) => { shape(b, box(x0 - 20, FT - 8, x1 - x0 + 40, 18, 0), "#d58c44", INK, 5); b.fillStyle = "rgba(255,226,150,.75)"; b.fillRect(x0, FT - 5, x1 - x0, 4); };
function platte(b) {
  shape(b, ring(1), "#241a2b", INK, 7);
  inside(b, ring(1), () => {
    b.fillStyle = lin(b, CY - RY, CY + RY, [[0, "#17101d"], [0.5, "#2a1f33"], [1, "#372941"]]); b.fillRect(-100, 300, W + 200, 420);
    // Glanzkeile gegenüber liegend, warm von der Lampe
    const keil = (a, br, f) => { b.fillStyle = f; b.beginPath(); b.moveTo(CX, CY); b.ellipse(CX, CY, RX * 1.02, RY * 1.02, 0, a - br, a + br); b.closePath(); b.fill(); };
    for (const [a, s] of [[-0.62, 1], [-0.62 + Math.PI, 0.62]]) { keil(a, 0.3, `rgba(255,176,84,${0.2 * s})`); keil(a, 0.18, `rgba(255,196,104,${0.3 * s})`); keil(a, 0.07, `rgba(255,238,184,${0.5 * s})`); }
    for (let k = 0.24; k < 0.985; k += 0.022) { b.beginPath(); ring(k)(b); strich(b, 1.8, "rgba(10,4,14,.5)"); b.beginPath(); ring(k + 0.006)(b); strich(b, 1.3, "rgba(255,216,170,.17)"); }
    for (const [a, q] of [[-0.62, 1], [-0.62 + Math.PI, 0.7]]) { keil(a, 0.2, `rgba(255,150,60,${0.16 * q})`); keil(a, 0.12, `rgba(255,190,90,${0.24 * q})`); keil(a, 0.045, `rgba(255,240,190,${0.4 * q})`); }
    for (const k of [0.46, 0.73]) { b.beginPath(); ring(k)(b); strich(b, 7, "#150d1a"); b.beginPath(); ring(k + 0.008)(b); strich(b, 2.5, "rgba(255,216,160,.42)"); }
  });
  b.beginPath(); b.ellipse(CX, CY, RX - 6, RY - 5, 0, 0.06, Math.PI - 0.06); strich(b, 4, "rgba(255,216,160,.6)");
}
function knopf(b, x, y, q, zeiger) {
  b.fillStyle = "rgba(50,14,20,.45)"; b.beginPath(); b.ellipse(x - 8, y + 12, q * 1.2, q * 0.5, 0, 0, TAU); b.fill();
  const h = q * 0.5; shape(b, c => { c.ellipse(x, y, q, q * 0.38, 0, 0, Math.PI); c.ellipse(x, y - h, q, q * 0.38, 0, Math.PI, TAU); c.closePath(); }, linX(b, x - q, x + q, [[0, "#8a6a58"], [0.6, "#f2dcae"], [1, "#b8977a"]]), INK, 5);
  b.beginPath(); for (let i = -3; i <= 3; i++) { const u = i / 3.6 * q; b.moveTo(x + u, y - h + 12); b.lineTo(x + u, y + q * 0.32 * Math.sqrt(1 - (u / q) ** 2)); } strich(b, 3, "rgba(70,30,30,.5)");
  shape(b, ell(x, y - h, q, q * 0.38), "#fff0cc", INK, 5); b.beginPath(); b.moveTo(x, y - h); b.lineTo(x + Math.cos(zeiger) * q * 0.75, y - h + Math.sin(zeiger) * q * 0.28); strich(b, 7, "#e2582b");
}
/** Was sich mitdreht: Tellerpunkte, Glitzer in den Rillen, Etikett */
function dreht(c, phi) {
  inside(c, k => { k.rect(-100, CY, W + 200, 300); k.ellipse(CX, CY, RX + 3, RY + 3, 0, 0, TAU, true); }, () => {
    c.fillStyle = "#4a3038"; for (let i = 0; i < 90; i++) { const a = ((i * TAU / 90 + phi) % TAU + TAU) % TAU; if (a > Math.PI) continue; c.beginPath(); c.ellipse(CX + Math.cos(a) * (RX + 13), CY + 15 + Math.sin(a) * (RY + 0.5), Math.max(2, 10 * Math.sin(a)), 3.6, 0, 0, TAU); c.fill(); }
  });
  c.lineCap = "round"; for (let i = 0; i < 26; i++) { const [u, v] = K.streu(i + 3), k = 0.27 + 0.68 * v, a = u * TAU + phi; c.beginPath(); c.ellipse(CX, CY, RX * k, RY * k, 0, a, a + 0.05 + 0.07 * u); strich(c, 2.5, "rgba(255,226,176,.38)"); }
}
const EK = 0.205;
function etikett(c, phi) {
  shape(c, ring(EK + 0.012), "#150d1a", null); shape(c, ring(EK), "#ef7a22", INK, 5);
  inside(c, ring(EK - 0.004), () => {
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#ffb63e" : "#ef7a22"; c.beginPath(); c.moveTo(CX, CY); c.ellipse(CX, CY, RX * EK, RY * EK, 0, phi + i * TAU / 8, phi + (i + 1) * TAU / 8); c.fill(); }
    shape(c, ring(EK * 0.62), "#fff0cc", null); c.beginPath(); ring(EK * 0.62)(c); strich(c, 3, "#b8431a");
  });
  c.beginPath(); ring(EK - 0.012)(c); strich(c, 4, "#fff6dc");
  c.fillStyle = INK; c.beginPath(); c.ellipse(CX, CY, 17, 7, 0, 0, TAU); c.fill(); shape(c, box(CX - 9, CY - 26, 18, 27, 8), "#e9dcc4", INK, 4);
}
/** Schwindlige Schnecke: Kringelaugen, kreisende Sternchen; fährt vorn auf dem Etikett hin und her */
function schnecke(c, t, phi) {
  const a = phi + 0.95, x = CX + Math.cos(a) * RX * 0.128, y = CY + Math.sin(a) * RY * 0.128 + 5, sw = Math.sin(t * 5), tk = takt(t), kipp = tk.r * 0.1 * beben(tk.u);
  c.fillStyle = "rgba(60,16,20,.45)"; c.beginPath(); c.ellipse(x - 6, y + 1, 92, 12, 0, 0, TAU); c.fill();
  at(c, x, y, sw * 0.05 + kipp, 1.42, () => {
    const H = "#b6d678", HD = "#86ab52";
    const leib = k => { k.moveTo(-64, 0); k.quadraticCurveTo(-30, -20, 10, -20); k.quadraticCurveTo(18, -54, 42, -54); k.quadraticCurveTo(68, -52, 65, -20); k.quadraticCurveTo(64, 0, 46, 0); k.closePath(); };
    shape(c, leib, H, INK, 4.5); inside(c, leib, () => { c.fillStyle = HD; c.fillRect(-70, -7, 140, 10); });
    shape(c, ell(-14, -42, 38), "#a34a6a", INK, 4.5); inside(c, ell(-14, -42, 36), () => { c.fillStyle = "#7d3150"; c.beginPath(); c.rect(-60, -90, 100, 100); c.arc(-6, -50, 38, 0, TAU, true); c.fill(); });
    c.beginPath(); for (let i = 0; i <= 40; i++) { const q = 29 * (1 - i / 42), w = i * 0.36 + 0.4; c.lineTo(-14 + Math.cos(w) * q, -42 + Math.sin(w) * q); } strich(c, 5, "#f6c7a0");
    // Sternchen hinter den Augen, dann Augen, dann Sternchen davor
    const stern = vorn => { for (let i = 0; i < 4; i++) { const w = t * 3 + 0.5 + i * TAU / 4, h = Math.sin(w); if (h > 0 !== vorn) continue; shape(c, K.star(48 + Math.cos(w) * 50, -116 + h * 11, 4.6, 10.5, 5, w * 0.3), "#ffd84a", INK, 3); } };
    c.beginPath(); c.ellipse(48, -116, 50, 11, 0, Math.PI, TAU); strich(c, 2.5, "rgba(255,226,140,.7)"); stern(false);
    for (const [dx, dy, d] of [[27, -88, 1], [67, -85, -1]]) {
      const wx = dx + sw * 4, k = q => { q.moveTo(dx < 50 ? 34 : 54, -48); q.quadraticCurveTo(dx < 50 ? 38 : 56, -66, wx, dy + 6); };
      c.beginPath(); k(c); strich(c, 14, INK); strich(c, 7, H); shape(c, ell(wx, dy, 18), "#fff", INK, 4);
      c.beginPath(); for (let i = 0; i <= 34; i++) { const q = 13.5 * (i / 34), w = d * (i * 0.42 + t * 5); c.lineTo(wx + Math.cos(w) * q, dy + Math.sin(w) * q); } strich(c, 3.4, INK);
    }
    c.beginPath(); c.ellipse(48, -116, 50, 11, 0, 0, Math.PI); strich(c, 2.5, "rgba(255,226,140,.9)"); stern(true);
    c.beginPath(); c.moveTo(36, -26); c.quadraticCurveTo(41, -34, 46, -26); c.quadraticCurveTo(51, -18, 57, -27); strich(c, 4.5, INK);
    c.fillStyle = "rgba(80,140,60,.7)"; c.beginPath(); c.arc(31, -35, 5.5, 0, TAU); c.arc(61, -37, 4.5, 0, TAU); c.fill();
  });
}
// ---------- Tonarm mit Käsegewicht ----------
function tonarm(c, u) {
  const hops = u < 0.45 ? Math.abs(Math.sin(u * 14)) * 13 * (1 - u / 0.45) : 0, bx = 1500, by = 366, nx = 1158, ny = 458;
  c.fillStyle = "rgba(20,6,14,.5)"; c.beginPath(); c.ellipse(bx - 16, by + 10, 92, 21, 0, 0, TAU); c.fill();
  c.lineCap = "round"; c.beginPath(); c.moveTo(1434, 384); c.quadraticCurveTo(1314, 436, nx + 8, ny + 3); strich(c, 20, "rgba(8,2,10,.6)");
  // Nadelspur: die Rille leuchtet, wo die Nadel sitzt
  c.fillStyle = "rgba(4,0,8,.85)"; c.beginPath(); c.ellipse(nx, ny + 1, 34, 9, 0, 0, TAU); c.fill();
  const kn = Math.hypot((nx - CX) / RX, (ny - CY) / RY), an = Math.atan2((ny - CY) / RY, (nx - CX) / RX);
  c.beginPath(); c.ellipse(CX, CY, RX * kn, RY * kn, 0, an - 0.24, an + 0.24); strich(c, 9, "rgba(255,150,40,.35)"); strich(c, 3.5, "#ffd98a");
  if (u < 1.1) {
    const k = u / 1.1, n = rng(5); c.save(); c.globalAlpha = clamp((1.1 - u) / 0.3, 0, 1); shape(c, K.star(nx, ny - 2, 17, 38, 9, 0.2, 0.6), "#ffb63e", INK, 5); shape(c, K.star(nx, ny - 2, 9, 22, 9, 0.2, 0.6), "#fff6d6", null);
    for (const [i, w] of [-2.95, -2.6, -0.5, -0.12].entries()) { const d = n(66, 80) * (0.85 + 0.3 * k), e = d * 0.62; c.beginPath(); c.moveTo(nx + Math.cos(w) * e, ny + Math.sin(w) * e * 0.8); c.lineTo(nx + Math.cos(w) * d, ny + Math.sin(w) * d * 0.8); strich(c, 13, INK); strich(c, 6, i % 2 ? "#ffd23f" : "#fff6d6"); } c.restore();
  }
  const silber = linX(c, bx - 34, bx + 34, [[0, "#8d8790"], [0.35, "#fffaf0"], [0.7, "#bdb2b4"], [1, "#7a6c76"]]);
  shape(c, k => { k.ellipse(bx, by, 74, 19, 0, 0, Math.PI); k.ellipse(bx, by - 26, 74, 19, 0, Math.PI, TAU); k.closePath(); }, linX(c, bx - 74, bx + 74, [[0, "#8d8790"], [0.35, "#f4ecdf"], [1, "#7a6c76"]]), INK, 6); shape(c, ell(bx, by - 26, 74, 19), "#e6dcd0", INK, 5);
  shape(c, box(bx - 25, 96, 50, by - 118, 8), silber, INK, 6);
  at(c, bx, 104, hops * 0.004, 1, () => {
    const p = k => { k.moveTo(60, -24); k.lineTo(0, 0); k.bezierCurveTo(-130, 52, -150, 60, -210, 150); k.quadraticCurveTo(-246, 210, -302, 246); };
    c.beginPath(); p(c); strich(c, 42, INK); strich(c, 29, "#a59da6"); c.save(); c.translate(-2, -5); strich(c, 15, "#e9e2de"); c.translate(0, -3); strich(c, 5, "#ffffff"); c.restore();
    // Tonkopf mit Nadel: Träger und Spitze stehen tief in der Rille
    at(c, -310, 252, -0.5, 1.12, () => {
      c.beginPath(); c.moveTo(-70, -26); c.quadraticCurveTo(-98, -38, -106, -22); strich(c, 13, INK); strich(c, 5, "#e9e2de");
      shape(c, box(-80, -29, 100, 48, 10), "#22a9a6", INK, 6); inside(c, box(-80, -29, 100, 48, 10), () => { c.fillStyle = "#7fe6d6"; c.fillRect(-80, -29, 100, 16); c.fillStyle = "#14717a"; c.fillRect(-80, 8, 100, 14); });
      shape(c, box(-74, 17, 48, 17, 5), "#4a3340", INK, 5);
    });
    shape(c, poly([[-368, 308], [-328, 292], [-341, 354]]), "#fff6dc", INK, 5); c.beginPath(); c.moveTo(-341, 312); c.lineTo(-341, 342); strich(c, 4, "#ffb63e");
    shape(c, ell(0, 0, 41), "#cfc5c4", INK, 6); shape(c, ell(0, 0, 21), "#ef7a22", INK, 5); c.beginPath(); c.arc(0, 0, 32, -2.2, -1); strich(c, 5, "#fff");
    // Käse: großer Keil als Gegengewicht, das Rohr steckt in der Spitze
    at(c, 104, -46, -0.14, 1.36, () => {
      const vorn = poly([[-66, 4], [64, -16], [64, 40], [-66, 46]]), oben = poly([[-66, 4], [22, -54], [64, -16]]);
      shape(c, vorn, "#ffc62e", INK, 5.5); inside(c, vorn, () => { c.fillStyle = "#f0a51e"; c.beginPath(); poly([[-70, 38], [70, 26], [70, 60], [-70, 60]])(c); c.fill(); for (const [x, y, q] of [[-26, 20, 12], [18, 6, 9], [40, 26, 14], [6, 42, 10], [-54, 46, 9]]) { shape(c, ell(x, y, q), "#c97c10", INK, 3.5); c.beginPath(); c.arc(x, y, q * 0.62, 0.3, 2.4); strich(c, 3, "#f0a51e"); } });
      shape(c, oben, "#fff0a0", INK, 5.5); for (const [x, y, q] of [[14, -28, 9], [-14, -9, 6], [40, -21, 5]]) shape(c, ell(x, y, q, q * 0.55), "#e0a020", INK, 3);
    });
    at(c, 46, -19, -0.38, 1, () => shape(c, box(-9, -22, 18, 44, 6), "#e2582b", INK, 5));
  });
}

// ---------- Die Maus ----------
const MX = 446, FELL = "#c9c3d6", FELL2 = "#9e94b6", ROSA = "#ff9fae", PULLI = "#1f8d92", PULLI2 = "#14606d", PULLI3 = "#4cc0b8";
function koerper(b) {
  const p = c => { c.moveTo(MX - 178, FT + 30); c.bezierCurveTo(MX - 186, 210, MX - 158, 128, MX - 70, 112); c.lineTo(MX + 76, 112); c.bezierCurveTo(MX + 160, 128, MX + 186, 210, MX + 178, FT + 30); c.closePath(); };
  shape(b, p, PULLI, INK, 7);
  inside(b, p, () => { shape(b, c => { c.moveTo(MX - 220, 380); c.lineTo(MX - 220, 90); c.lineTo(MX - 84, 90); c.bezierCurveTo(MX - 108, 200, MX - 94, 300, MX - 66, 380); c.closePath(); }, PULLI2, null); b.beginPath(); b.moveTo(MX + 110, 128); b.bezierCurveTo(MX + 160, 160, MX + 170, 230, MX + 166, 340); strich(b, 12, PULLI3); });
  // Aufdruck: Käse-Platte, Bauchtasche
  shape(b, ell(MX + 4, 232, 47), "#ffcb38", INK, 5); shape(b, ell(MX + 4, 232, 16), "#e2582b", INK, 4); for (const [x, y, q] of [[-24, -12, 8], [22, 22, 9], [18, -26, 6], [-16, 26, 6]]) shape(b, ell(MX + 4 + x, 232 + y, q), "#d98d16", INK, 3);
  // Kapuze im Nacken
  shape(b, c => { c.moveTo(MX - 134, 116); c.bezierCurveTo(MX - 126, 60, MX + 126, 60, MX + 134, 116); c.bezierCurveTo(MX + 90, 178, MX - 90, 178, MX - 134, 116); c.closePath(); }, PULLI2, INK, 6);
  b.beginPath(); b.moveTo(MX - 118, 124); b.bezierCurveTo(MX - 70, 164, MX + 70, 164, MX + 118, 124); strich(b, 6, PULLI3);
  for (const s of [-1, 1]) { b.beginPath(); b.moveTo(MX + s * 42, 150); b.quadraticCurveTo(MX + s * 58, 172, MX + s * 50, 200); strich(b, 12, INK); strich(b, 5, "#fff0cc"); }
}
/** Kopf, Mitte 0,0 */
function kopf(b, druck, blick, vor) {
  // Ohren
  for (const s of [-1, 1]) { shape(b, ell(s * 118, -104, 82, 84), s > 0 ? FELL : FELL2, INK, 7); shape(b, ell(s * 116, -98, 53, 56), ROSA, INK, 4); b.beginPath(); b.arc(s * 118, -104, 71, s > 0 ? -1.3 : -2.2, s > 0 ? -0.1 : -1.2); strich(b, 6, "rgba(255,246,226,.85)"); }
  // Bügel hinter dem Schopf
  b.beginPath(); b.moveTo(-134, 0); b.bezierCurveTo(-128, -166, 128, -166, 134, 0); strich(b, 40, INK); strich(b, 27, "#f0852a"); b.beginPath(); b.moveTo(-20, -128); b.bezierCurveTo(60, -126, 116, -84, 128, -14); strich(b, 7, "#ffcc74");
  const p = c => { c.moveTo(-132, 6); c.bezierCurveTo(-136, -112, -70, -120, 0, -120); c.bezierCurveTo(70, -120, 136, -112, 132, 6); c.bezierCurveTo(128, 72, 66, 116, 0, 118); c.bezierCurveTo(-66, 116, -128, 72, -132, 6); c.closePath(); };
  shape(b, p, FELL, INK, 7);
  inside(b, p, () => { b.fillStyle = FELL2; b.beginPath(); b.moveTo(-160, -120); b.lineTo(-92, -120); b.bezierCurveTo(-128, -10, -90, 84, 30, 130); b.lineTo(-160, 130); b.fill(); shape(b, ell(8, 66, 82, 60), "#f3ecee", null); glow(b, 84, -70, 80, "255,240,190", 0.6); });
  // Schopf
  shape(b, c => { c.moveTo(-34, -112); c.quadraticCurveTo(-40, -146, -14, -154); c.quadraticCurveTo(-14, -136, 0, -132); c.quadraticCurveTo(6, -160, 34, -156); c.quadraticCurveTo(24, -136, 38, -110); c.closePath(); }, FELL2, INK, 5);
  // Augen: konzentriert zur Platte, eins fast zu
  for (const s of [-1, 1]) {
    const x = s * 50, zu = s < 0 ? 0.45 : 0.16;
    shape(b, ell(x, -18, 33, 38), "#fff", INK, 5); inside(b, ell(x, -18, 31, 36), () => { b.fillStyle = INK; b.beginPath(); b.arc(x + 9 + blick * 4, -6, 18, 0, TAU); b.fill(); b.fillStyle = "#fff"; b.beginPath(); b.arc(x + 16 + blick * 4, -13, 6, 0, TAU); b.fill(); b.fillStyle = s < 0 ? FELL2 : FELL; b.fillRect(x - 40, -60, 80, 76 * zu + 4 + druck * 6); });
    b.beginPath(); b.moveTo(x - 31, -56 + 76 * zu + druck * 6); b.lineTo(x + 31, -56 + 76 * zu + druck * 6); strich(b, 5, INK);
    const hb = s > 0 ? 10 + 13 * vor : 0; b.beginPath(); b.moveTo(x + s * 34, -70 - hb); b.quadraticCurveTo(x + s * 4, -90 - hb * 1.3, x - s * 28, -72 + druck * 5 - hb * 0.4); strich(b, 11, "#4a3a62");
  }
  // Schnauze
  shape(b, ell(8, 32, 25, 19), "#ff7d92", INK, 5); b.fillStyle = "#ffd3d8"; b.beginPath(); b.ellipse(16, 25, 8, 5, 0, 0, TAU); b.fill();
  // Zunge im Mundwinkel
  shape(b, c => { c.moveTo(40, 72); c.bezierCurveTo(48, 104, 84, 106, 82, 78); c.quadraticCurveTo(78, 64, 62, 62); c.closePath(); }, "#ff5f7c", INK, 5); b.beginPath(); b.moveTo(60, 73); b.lineTo(67, 87); strich(b, 4, "#c23a5c");
  b.beginPath(); b.moveTo(8, 51); b.lineTo(8, 64); b.moveTo(-36, 66); b.quadraticCurveTo(-16, 80, 8, 65); b.quadraticCurveTo(36, 82, 72, 58); strich(b, 6, INK);
  b.fillStyle = "rgba(255,130,140,.5)"; b.beginPath(); b.ellipse(-84, 34, 20, 13, 0, 0, TAU); b.ellipse(98, 34, 18, 13, 0, 0, TAU); b.fill();
  b.beginPath(); for (const s of [-1, 1]) for (const d of [-1, 0, 1]) { b.moveTo(8 + s * 74, 48 + d * 11); b.quadraticCurveTo(8 + s * 116, 40 + d * 20, 8 + s * 156, 48 + d * 30); } strich(b, 3.5, INK);
  // Hörermuscheln
  for (const s of [-1, 1]) { shape(b, box(s * 136 - 27, -44, 54, 96, 24), "#38222c", INK, 6); shape(b, box(s * 146 - 19, -34, 38, 76, 17), "#f0852a", INK, 5); b.beginPath(); b.moveTo(s * 146 + 6, -20); b.lineTo(s * 146 + 6, 14); strich(b, 5, "#ffcc74"); }
}
/** Hand flach auf der Platte: Daumen und drei kurze runde Finger. spitzen = Fingerkuppen für Rillen und Schatten */
const PS = 1.16, FINGER = [[-34, -10, -62, 0, -84, 18, 40], [-22, 8, -28, 32, -31, 48, 42], [14, 10, 20, 36, 22, 54, 43], [42, 0, 62, 16, 75, 34, 40]];
function pfote(c, x, y, druck) {
  at(c, x, y, 0, PS, () => {
    const weg = f => k => { k.moveTo(f[0], f[1]); k.quadraticCurveTo(f[2], f[3] - (1 - druck) * 8, f[4], f[5] - (1 - druck) * 6); };
    const ruecken = k => { k.moveTo(-34, -62); k.lineTo(44, -62); k.bezierCurveTo(54, -36, 66, -18, 58, 2); k.bezierCurveTo(48, 26, -34, 28, -48, 6); k.bezierCurveTo(-56, -14, -42, -36, -34, -62); k.closePath(); };
    if (druck > 0.3) { c.save(); c.globalAlpha = druck; c.translate(-7, 9); c.beginPath(); ruecken(c); c.fillStyle = "#07020b"; c.fill(); for (const f of FINGER) { c.beginPath(); weg(f)(c); strich(c, f[6] + 13, "#07020b"); } c.restore(); }
    for (const f of FINGER) { c.beginPath(); weg(f)(c); strich(c, f[6] + 11, INK); shape(c, ell(f[4], f[5], f[6] * 0.56 + 6 + druck * 2, f[6] * 0.48 + 6), INK, null); }
    shape(c, ruecken, FELL, INK, 11);
    for (const f of FINGER) { c.beginPath(); weg(f)(c); strich(c, f[6], FELL2); shape(c, ell(f[4], f[5], f[6] * 0.56 + druck * 2, f[6] * 0.48), FELL2, null); }
    c.beginPath(); ruecken(c); c.fillStyle = FELL; c.fill();
    for (const f of FINGER) { c.save(); c.translate(2, -4); c.beginPath(); weg(f)(c); strich(c, f[6] - 8, FELL); c.translate(2, -5); c.beginPath(); c.moveTo(mix(f[0], f[2], 0.8), mix(f[1], f[3], 0.8)); c.quadraticCurveTo(mix(f[2], f[4], 0.3), mix(f[3], f[5], 0.25), mix(f[2], f[4], 0.8), mix(f[3], f[5], 0.78)); strich(c, 5.5, "#f3eef6"); c.restore(); }
    // Knöchel und Hautfalten statt Kuppen
    c.beginPath(); for (const [u, v] of [[-52, 12], [-5, 26], [47, 20]]) { c.moveTo(u, v - 16); c.quadraticCurveTo(u - 1, v - 4, u, v + 5); } strich(c, 4.5, "#7d7298");
    c.beginPath(); c.moveTo(-38, -22); c.quadraticCurveTo(-34, -8, -46, 4); strich(c, 4.5, "#7d7298");
  });
}
/** Rillen geben unter den Fingern nach: Linien weichen den Kuppen aus */
function rillen(c, x, y, druck) {
  c.lineCap = c.lineJoin = "round"; const g = a => linX(c, x - 215, x + 190, [[0, `rgba(255,206,140,0)`], [0.2, `rgba(255,206,140,${a})`], [0.8, `rgba(255,206,140,${a})`], [1, "rgba(255,206,140,0)"]]);
  for (let j = 0; j < 9; j++) {
    const k0 = 0.67 - j * 0.045, N = 90; c.beginPath();
    for (let i = 0; i <= N; i++) { const px = x - 215 + i * 405 / N, py = CY - RY * k0 * Math.sqrt(1 - ((px - CX) / (RX * k0)) ** 2); let v = 0; for (const f of FINGER) { const d = (px - x - f[4] * PS) / 27, e = (py - y - f[5] * PS - 14) / 21; v = Math.max(v, Math.exp(-d * d - e * e)); } c.lineTo(px, py + v * 19 * druck); }
    strich(c, 2.6, g(0.48));
  }
}
/** Ärmel aus einem Guss: Schulter, Ellenbogenknick, Bündchen; Kontur ringsum geschlossen */
function aermel(c, umriss, f, licht, schatten, hell, falten) {
  shape(c, umriss, f, INK, 7);
  inside(c, umriss, () => { shape(c, schatten, PULLI2, null); c.beginPath(); licht(c); strich(c, 12, hell); });
  c.beginPath(); falten(c); strich(c, 5, INK);
}
function armRechts(c, t, tk) {
  // legt sich kurz vor dem Scratch auf, zieht die Platte mit und hebt wieder ab
  const auf = Math.max(smooth((tk.u - T + 0.24) / 0.2), 1 - smooth((tk.u - 0.85) / 0.3)), zug = tk.r * (tk.u < 0.9 ? 34 * eo(tk.u / 0.22) - 17 : -17) * auf;
  const px = 662 + zug, py = 404 - (1 - auf) * (70 + Math.sin(t * TAU * 1.6) * 8), hx = px + 6, hy = py - 62, ex = 762 + zug * 0.4, ey = 226 - (1 - auf) * 34;
  c.fillStyle = `rgba(6,0,10,${0.25 + auf * 0.3})`; c.beginPath(); c.ellipse(px - 6, 430, 126 - (1 - auf) * 36, 46, 0, 0, TAU); c.fill();
  if (auf > 0.6 && tk.u < 1.2) { rillen(c, px, py, auf); scratch(c, px, 424, tk); }
  pfote(c, px, py, auf);
  const S = MX + 92;
  aermel(c, k => {
    k.moveTo(S - 14, 122); k.bezierCurveTo(S + 40, 104, S + 92, 122, S + 128, 146); k.lineTo(ex - 14, ey - 58); k.bezierCurveTo(ex + 26, ey - 40, ex + 40, ey - 4, ex + 22, ey + 26);   // Schulter, Oberarm, Ellenbogen
    k.lineTo(hx + 48, hy); k.lineTo(hx - 42, hy - 6); k.lineTo(ex - 82, ey + 40); k.quadraticCurveTo(ex - 78, ey + 30, ex - 96, ey + 26);                                               // Unterarm, Beuge
    k.lineTo(S + 34, 262); k.bezierCurveTo(S - 4, 236, S - 20, 172, S - 14, 122); k.closePath();
  }, PULLI, k => { k.moveTo(S + 26, 127); k.bezierCurveTo(S + 70, 128, S + 110, 150, ex - 20, ey - 42); k.bezierCurveTo(ex + 14, ey - 28, ex + 22, ey, ex + 6, ey + 24); k.lineTo(hx + 34, hy - 14); },
  k => { k.moveTo(S - 30, 214); k.bezierCurveTo(S + 40, 238, ex - 90, ey - 6, ex - 52, ey + 14); k.lineTo(hx - 12, hy + 10); k.lineTo(hx - 80, hy + 10); k.lineTo(S - 30, 300); k.closePath(); }, PULLI3,
  k => { k.moveTo(ex - 88, ey + 30); k.quadraticCurveTo(ex - 60, ey + 18, ex - 30, ey - 8); k.moveTo(ex - 78, ey + 44); k.quadraticCurveTo(ex - 50, ey + 38, ex - 24, ey + 22); k.moveTo(S + 30, 176); k.quadraticCurveTo(S + 52, 186, S + 74, 184); });
  at(c, hx + 2, hy - 2, 0.07, 1, () => { shape(c, box(-54, -20, 108, 38, 14), PULLI2, INK, 6); c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 19, -10); c.lineTo(i * 19, 9); } strich(c, 4.5, PULLI3); });
}
function armLinks(c, kx, ky) {
  const hx = MX - 182 + kx, hy = 56 + ky, S = MX - 92, ex = MX - 240, ey = 226;
  aermel(c, k => {
    k.moveTo(S + 12, 122); k.bezierCurveTo(S - 10, 108, S - 28, 116, S - 38, 128); k.lineTo(ex + 82, 164);                                        // Schulter, Beuge
    k.lineTo(hx + 20, hy + 66); k.lineTo(hx - 58, hy + 42); k.lineTo(ex - 32, ey - 22); k.bezierCurveTo(ex - 46, ey + 16, ex - 22, ey + 50, ex + 20, ey + 48); // Unterarm, Ellenbogen
    k.lineTo(S - 46, 270); k.bezierCurveTo(S, 244, S + 16, 176, S + 12, 122); k.closePath();
  }, PULLI, k => { k.moveTo(S - 4, 128); k.quadraticCurveTo(S - 24, 126, S - 44, 152); k.moveTo(hx - 40, hy + 60); k.lineTo(ex - 14, ey - 16); },
  k => { k.moveTo(ex - 60, ey + 10); k.quadraticCurveTo(ex + 40, ey + 24, S - 40, 206); k.quadraticCurveTo(S, 190, S + 30, 160); k.lineTo(S + 30, 320); k.lineTo(ex - 60, 320); k.closePath(); }, PULLI3,
  k => { k.moveTo(ex + 81, 166); k.quadraticCurveTo(ex + 58, 186, ex + 22, 190); k.moveTo(ex + 88, 180); k.quadraticCurveTo(ex + 76, 202, ex + 48, 210); });
  // Hand umfasst die Ohrmuschel: Handballen außen, vier Finger quer darüber, Daumen darunter; Kontur läuft bis ins Bündchen
  const F = [[-6, -62, 38, -84], [0, -42, 52, -58], [2, -20, 54, -30], [0, 0, 46, -4]], form = b => {
    for (const f of F) { c.beginPath(); c.moveTo(hx - 14 + f[0], hy + f[1] + 6); c.quadraticCurveTo(hx + f[2] * 0.45, hy + f[3] - 1, hx + f[2], hy + f[3]); strich(c, 25 + b, b ? INK : FELL); }
    c.beginPath(); c.moveTo(hx - 24, hy - 40); c.quadraticCurveTo(hx - 34, hy - 6, hx - 12, hy + 48); strich(c, 50 + b, b ? INK : FELL);
  };
  form(13); form(0);
  c.beginPath(); c.moveTo(hx - 42, hy - 40); c.quadraticCurveTo(hx - 50, hy - 4, hx - 30, hy + 44); strich(c, 11, FELL2);
  c.beginPath(); for (const [x0, y0, x1, y1] of [[-6, -48, 42, -70], [0, -28, 52, -44], [0, -8, 48, -17]]) { c.moveTo(hx + x0, hy + y0); c.quadraticCurveTo(hx + mix(x0, x1, 0.5), hy + mix(y0, y1, 0.7), hx + x1, hy + y1); } strich(c, 5, INK);
  c.beginPath(); for (const f of F) { c.moveTo(hx + f[2] - 20, hy + f[3] - 3); c.lineTo(hx + f[2] - 2, hy + f[3] - 6); } strich(c, 4.5, "#f3eef6");
  at(c, hx - 14, hy + 38, 0.28, 1, () => { shape(c, box(-52, 0, 104, 34, 13), PULLI2, INK, 6); c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 18, 10); c.lineTo(i * 18, 24); } strich(c, 4, PULLI3); });
}
/** Gebogener Doppelpfeil entlang der Rille unter der Hand: hin und her */
function scratch(c, x, y, tk) {
  const a = clamp((1.15 - tk.u) / 0.4, 0, 1), k = 0.75 + 0.25 * eo(tk.u / 0.3), q = Math.hypot((x - CX) / RX, (y - CY) / RY);
  const ort = (px, kk = q) => [px, CY - RY * kk * Math.sqrt(1 - ((px - CX) / (RX * kk)) ** 2)], L0 = x - 168 * k, L1 = x + 146 * k;
  const bogen = (x0, x1, kk) => { c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(...ort(mix(x0, x1, i / 24), kk)); };
  const spitze = (px, d) => { const [, v] = ort(px), [, w] = ort(px + d * 30), h = Math.atan2(w - v, 30) * 1; return z => { const p = (u, n) => [px + d * u - d * Math.sin(h) * n * 0.6, v + Math.sin(h) * u + n]; poly([p(40, 0), p(-6, -23), p(-6, 23)])(z); }; };
  c.save(); c.globalAlpha = a; c.lineJoin = c.lineCap = "round";
  bogen(L0, L1, q); strich(c, 24, INK); for (const [px, d] of [[L0, -1], [L1, 1]]) { c.beginPath(); spitze(px, d)(c); strich(c, 13, INK); }
  bogen(L0, L1, q); strich(c, 13, "#ffd76a"); for (const [px, d] of [[L0, -1], [L1, 1]]) { c.beginPath(); spitze(px, d)(c); c.fillStyle = "#ffd76a"; c.fill(); }
  bogen(x - 176, x - 120, q - 0.13); strich(c, 5, "rgba(255,226,150,.75)"); bogen(x + 112, x + 150, q + 0.13); strich(c, 5, "rgba(255,226,150,.75)");
  c.restore();
}

// ---------- Drehrichtung: drei Pfeilspitzen auf den Rillen ----------
/** Liegen vorn auf der Platte, folgen ihrer Rundung und verblassen nach hinten; enden vor den Köpfen */
function richtung(c, tk) {
  c.save(); if (tk.r < 0) { c.translate(W, 0); c.scale(-1, 1); }   // gezeichnet für „läuft nach links“
  const neu = eo((tk.u + 0.02) / 0.35), K0 = 0.745, K1 = 0.945, KM = 0.848, weg = mix(-0.2, 0, neu) + 0.03 * tk.u;
  [[1.79, 1], [1.61, 0.8], [1.43, 0.55]].forEach(([a0, st]) => {
    const a = a0 + weg, d = 0.075, form = q => { q.moveTo(...pl(KM, a + d)); q.lineTo(...pl(K0, a)); q.lineTo(...pl(K0, a - 0.066)); q.lineTo(...pl(KM, a + d - 0.072)); q.lineTo(...pl(K1, a - 0.066)); q.lineTo(...pl(K1, a)); q.closePath(); };
    c.globalAlpha = st * neu; c.beginPath(); form(c); strich(c, 9, "#1a0f1f"); c.fillStyle = "#ee7d25"; c.fill();
    inside(c, form, () => { for (let k = K0; k < K1; k += 0.022) { c.beginPath(); ring(k)(c); strich(c, 2, "rgba(60,8,20,.4)"); } });
  });
  c.restore();
}

// ---------- Ballschweif und Bremsstaub ----------
function spur(c, t) {
  const tk = takt(t), [bx, by] = ballOrt(t), a = clamp((1.15 - tk.u) / 0.35, 0, 1), d = tk.r, kx = d > 0 ? KEHRE : 610;
  // ruhiger dunkler Hof, damit der Ball das hellste auf der Platte ist
  const g = c.createRadialGradient(bx, by, 10, bx, by, 130); g.addColorStop(0, `rgba(12,4,18,${0.85 * clamp((by - 555) / 25, 0, 1)})`); g.addColorStop(1, "rgba(12,4,18,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(bx, by, 130, 56, 0, 0, TAU); c.fill();
  c.fillStyle = "rgba(4,0,8,.7)"; c.beginPath(); c.ellipse(bx, 638, 28, 5, 0, 0, TAU); c.fill();
  if (a > 0) {
    // Kehre: blass hin, scharf herum, kräftig zurück
    const h = 58, r = h / 2, pts = [], n = 16, l = Math.abs(kx - bx) - r;
    if (l > 0) { for (let i = 0; i <= n; i++) pts.push([bx + d * l * i / n, by]); }
    for (let i = 1; i <= n; i++) { const w = Math.PI / 2 - Math.PI * i / n; pts.push([kx - d * r + d * Math.cos(w) * r, by - r + Math.sin(w) * r]); }
    c.save(); c.globalAlpha = a; const x0 = kx - d * r, x1 = kx - d * 225;
    c.setLineDash([20, 17]); c.beginPath(); c.moveTo(x0 - d * 12, by - h); c.lineTo(x1, by - h); strich(c, 10, linX(c, Math.min(x0, x1), Math.max(x0, x1), d > 0 ? [[0, "rgba(255,240,206,.25)"], [1, "rgba(255,240,206,1)"]] : [[0, "rgba(255,240,206,1)"], [1, "rgba(255,240,206,.25)"]])); c.setLineDash([]);
    const band = (w0, w1, col) => { const o = [], u = []; pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], v = pts[Math.max(i - 1, 0)], z = Math.hypot(q[0] - v[0], q[1] - v[1]) || 1, w = mix(w0, w1, i / (pts.length - 1)) / 2, nx = -(q[1] - v[1]) / z * w, ny = (q[0] - v[0]) / z * w; o.push([p[0] + nx, p[1] + ny]); u.unshift([p[0] - nx, p[1] - ny]); }); c.beginPath(); poly([...o, ...u])(c); c.fillStyle = col; c.fill(); };
    band(56, 17, INK); band(44, 7, "#ff8f26"); band(24, 2, "#fff0b4"); c.restore();
  }
  shape(c, ell(bx, by, 33), "#fff", INK, 5);
}
function bremse(c, p, tk, i) {
  const k = tk.u, a = clamp((1.2 - k) / 0.5, 0, 1); if (a <= 0) return; const d = tk.r, n = rng(60 + i); c.save(); c.globalAlpha = a; c.lineCap = "round";
  // Schleifspuren auf den Rillen
  for (const [dy, l] of [[-6, 118], [4, 150], [14, 106]]) { c.beginPath(); c.moveTo(p.x + d * 24, G + dy - 2); c.quadraticCurveTo(p.x + d * l * 0.6, G + dy + (p.x < M ? -1 : 1) * d * -2, p.x + d * l * (0.4 + 0.6 * eo(k / 0.3)), G + dy - 7); strich(c, 6, "rgba(255,226,170,.85)"); }
  for (let j = 0; j < 6; j++) { const q = n(11, 21) * (0.7 + k * 0.6), x = p.x + d * (46 + j * 16 + k * 40 + n(-6, 6)), y = G - 8 - n(0, 12) - (j % 2) * 16 - k * 26; shape(c, ell(x, y, q, q * 0.86), "#f3dfbe", INK, 4); c.fillStyle = "#fff8e6"; c.beginPath(); c.arc(x + q * 0.2, y - q * 0.28, q * 0.5, 0, TAU); c.fill(); }
  c.restore();
}

export default {
  name: "Maus am Plattenteller", satz: "Der Boden dreht sich wie eine Schallplatte. Scratcht die Maus, läuft er andersherum.",
  zeit: 2.25,
  arena: {
    bg(b, R) {
      b.save(); b.lineJoin = b.lineCap = "round"; wand(b, R); lampe(b); skyline(b); boxen(b); deck(b, R); platte(b);
      knopf(b, 196, 700, 52, 2.4); knopf(b, W - 196, 700, 52, 0.7); K.front(b, R, "", "#2a1018", "", true); b.restore();
    },
    mid(c, s) {
      const t = s.t, tk = takt(t), druck = tk.u < 0.9 ? 1 - smooth((tk.u - 0.6) / 0.3) : 0, beat = Math.max(0, Math.sin(t * TAU * 1.6)) ** 2; c.save(); c.lineJoin = c.lineCap = "round";
      const vor = smooth((tk.u - T + 0.5) / 0.15) + (1 - smooth((tk.u - 0.5) / 0.5)), stoss = beben(tk.u) * (0.5 + 0.5 * Math.cos(tk.u * 12)) * 2.4;
      BOXEN.forEach(([x, w, y], i) => { const m = x + w / 2; membran(c, m, FT - 104, 82, beat + stoss, !i); if (!i) membran(c, m, y + 176, 58, 1 - beat + stoss, true); membran(c, m, y + 72, 32, beat + stoss, !i); });
      at(c, 1322, -44, Math.sin(tk.u * 11 + 2.2) * 0.2 * beben(tk.u), 1, () => blit(c, layer("maus-schirm", -150, -165, 150, 45, b => { b.lineJoin = b.lineCap = "round"; b.translate(-1322, 44); schirm(b); })));
      huellen(c, tk.u, beat); inside(c, box(660, FT - 12, 860, 24, 0), () => kante(c, 0, W));
      dreht(c, tk.phi); etikett(c, tk.phi); richtung(c, tk);
      // Maus steht hinter dem Gehäuse, nickt im Takt
      const nick = -beat * 5, kx = druck * 12, ky = nick + druck * 7;
      blit(c, layer("maus-koerper", MX - 200, 50, MX + 200, FT - 6, koerper));
      at(c, MX + 6 + kx, -4 + ky, 0.05 + druck * 0.05, 1.06, () => kopf(c, druck, 0.6, Math.min(1, vor)));
      armLinks(c, kx, ky);
      inside(c, box(MX - 220, FT - 12, 440, 24, 0), () => kante(c, 0, W));
      tonarm(c, tk.u); armRechts(c, t, tk); schnecke(c, t, tk.phi);
      c.restore();
    },
  },
  lage(t) {
    const tk = takt(t), weg = (tk.phi - 0.5) * 165, neu = tk.u < 1, [x, y] = ballOrt(t);
    return { p: [{ x: 400 - weg, dir: 1, mood: neu ? "sad" : "", kick: neu ? 0.25 : 0 }, { x: 1440 - weg, dir: -1, mood: neu ? "angry" : "" }], b: { x, y, a: -tk.phi * 14 } };
  },
  hinten(c, s) {
    c.save(); c.lineJoin = c.lineCap = "round"; const tk = takt(s.t); spur(c, s.t); const weg = (tk.phi - 0.5) * 165;
    [{ x: 400 - weg }, { x: 1440 - weg }].forEach((p, i) => bremse(c, p, tk, i)); c.restore();
  },
};
