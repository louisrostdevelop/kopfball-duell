// Opernhaus des Kings: Thron im Lichtkegel, Logen mit gekröntem Publikum, davor der Bühnenrasen. Das hellste Rot im Bild gehört
// allein dem Teppich. Alles Bewegte folgt aus dem Zustand der Mechanik (s.z), sieht in der Wiederholung also genauso aus.
import { COL, FT, G, HAARE, HAUT, HR, INK, JUBEL, SR, TAU, W, back, bigText, blit, box, clamp, displayFont, drawHead, drawShoe, ell, eo, glow, inside, layer, lin, linX, mix, poly, shape, smooth, trn } from "../../zeichnen.js";

const ROT = "#e3203f", ROT_HELL = "#ff4a5e", ROT_TIEF = "#8f1030", GOLD = "#ffcf33", GOLD_HELL = "#fff0a0", GOLD_TIEF = "#c9791a";
const WEIN = "#4c0d2b", WEIN_HELL = "#74173c", WEIN_TIEF = "#2b0619", STEIN = "#2a0f2e";   // Kulisse: gedämpft, Kontur dunkelviolett statt Tinte
const HEIM = 150, WICKEL = 1.45;   // wie in mechanik.js: Platz der Rolle, Dauer des Einwickelns
const OBEN = G - 19, UNTEN = G + 13, DICK = 9;   // Teppich am Boden: hintere und vordere Kante, Höhe der Seitenkante

// ---------- Kulisse ----------
/** Mitten der Logen: je Seite drei, in zwei Reihen (x ab der Feldmitte, y Unterkante der Brüstung) */
const LOGEN = [[128, 0], [286, 1]].flatMap(([y, r]) => [-1, 1].flatMap(d => [0, 1, 2].map(i => ({ d, i, r, x: d * (432 + i * 172), y }))));
const LOGE_B = 148, LOGE_H = 108;
const bogen = (x, y) => c => { const w = LOGE_B / 2; c.moveTo(x - w, y); c.lineTo(x - w, y - LOGE_H * 0.58); c.quadraticCurveTo(x - w, y - LOGE_H, x, y - LOGE_H); c.quadraticCurveTo(x + w, y - LOGE_H, x + w, y - LOGE_H * 0.58); c.lineTo(x + w, y); c.closePath(); };
function saal(b, R, M) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#12041a"], [0.45, "#2a0a2e"], [1, "#5a1638"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  // Stoffmuster der Wand, kaum heller als sie
  b.fillStyle = "rgba(255,170,150,.035)"; for (let y = R.y0, n = 0; y < FT; y += 38, n++) for (let x = R.x0 + (n % 2) * 24; x < R.x1; x += 48) { b.beginPath(); b.ellipse(x, y, 7, 13, 0, 0, TAU); b.fill(); }
  for (const l of LOGEN) {
    const x = M + l.x; shape(b, bogen(x, l.y), "#14041c", STEIN, 5);
    inside(b, bogen(x, l.y), () => { glow(b, x, l.y - 52, 82, "255,150,80", 0.3); b.fillStyle = WEIN; b.beginPath(); b.moveTo(x - 80, l.y - 120); b.lineTo(x + 80, l.y - 120); b.lineTo(x + 80, l.y - 40); b.quadraticCurveTo(x + 52, l.y - 86, x, l.y - 88); b.quadraticCurveTo(x - 52, l.y - 86, x - 80, l.y - 40); b.fill(); });
  }
  for (const d of [-1, 1]) leuchter(b, M + d * 600, -138);
  // Pfeiler zwischen den Logen und Gesims darüber
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const x = M + d * (346 + i * 172); shape(b, box(x - 9, 4, 18, FT - 4, 4), linX(b, x - 9, x + 9, [[0, "#7a4a2a"], [0.4, "#a8703a"], [1, "#4a2420"]]), STEIN, 4); shape(b, box(x - 15, -4, 30, 16, 4), "#a8703a", STEIN, 4); }
  for (const d of [-1, 1]) shape(b, d < 0 ? box(R.x0 - 20, -26, M - 328 - R.x0 + 20, 24, 4) : box(M + 328, -26, R.x1 - M - 308, 24, 4), lin(b, -26, -2, [[0, "#b87d42"], [1, "#5c2f22"]]), STEIN, 4);
}
/** Kronleuchter über den Logen (nur auf hohen Bildern zu sehen) */
function leuchter(b, x, y) {
  b.save(); b.globalCompositeOperation = "lighter"; glow(b, x, y, 230, "255,170,90", 0.34); b.restore();
  b.strokeStyle = STEIN; b.lineWidth = 7; b.beginPath(); b.moveTo(x, y - 400); b.lineTo(x, y); b.stroke(); b.strokeStyle = "#a8703a"; b.lineWidth = 3; b.stroke();
  for (const [ry, w, n] of [[34, 104, 7], [-10, 62, 5]]) {
    shape(b, c => { c.moveTo(x - w, y + ry - 8); c.quadraticCurveTo(x, y + ry + 34, x + w, y + ry - 8); c.quadraticCurveTo(x, y + ry + 14, x - w, y + ry - 8); c.closePath(); }, "#b98242", STEIN, 4);
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, X = x + u * w * 0.94, Y = y + ry - 8 + (1 - u * u) * 15; shape(b, box(X - 4.5, Y - 21, 9, 20, 2), "#e9d2b0", STEIN, 3); shape(b, ell(X, Y - 29, 5.5, 8.5), "#ffd98a", STEIN, 2.5); shape(b, ell(X, Y + 13, 4, 7), "#c9a7d8", STEIN, 2.5); }
  }
  shape(b, ell(x, y - 26, 13, 17), "#b98242", STEIN, 4); shape(b, ell(x, y + 62, 8, 12), "#c9a7d8", STEIN, 3);
}
/** Publikum einer Reihe; die Krönchen liegen in einer eigenen Ebene, sie fliegen einzeln */
const GAESTE = LOGEN.flatMap((l, n) => [-1, 0, 1].map(k => { const q = n * 3 + k + 1; return { x: l.x + k * 43, y: l.y - 52 + (q * 7) % 9, r: l.r, q, krone: q % 5 !== 2 }; }));
function gaeste(c, M) {
  for (const g of GAESTE) {
    const x = M + g.x; shape(c, box(x - 21, g.y + 13, 42, 34, [20, 20, 2, 2]), ["#4a2360", "#24406e", "#5a2a3a", "#1f5148"][g.q % 4], STEIN, 3.5);
    shape(c, ell(x, g.y, 15.5), HAUT[g.q % 5], STEIN, 3.5); c.fillStyle = HAARE[(g.q * 3) % 5]; c.beginPath(); c.arc(x, g.y - 1, 14, Math.PI * 1.04, TAU * 0.98); c.fill();
    c.fillStyle = STEIN; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * 5, g.y + 3, 1.9, 0, TAU); c.fill(); }
  }
}
function bruestung(c, M) {
  for (const l of LOGEN) {
    const x = M + l.x, y = l.y - 22; shape(c, box(x - LOGE_B / 2 - 8, y, LOGE_B + 16, 34, 9), lin(c, y, y + 34, [[0, "#c48a48"], [0.5, "#94602f"], [1, "#5c321f"]]), STEIN, 4);
    c.fillStyle = "rgba(255,226,170,.35)"; c.fillRect(x - LOGE_B / 2, y + 5, LOGE_B, 3);
    for (let k = -1; k < 2; k++) shape(c, ell(x + k * 46, y + 19, 7.5), WEIN, STEIN, 3);
  }
}
/** Krone um 0,0 (Mitte des Reifs), Breite 2 */
function krone(c, r, lw = 4, bunt = true) {
  const p = q => { q.moveTo(-r, r * 0.34); q.lineTo(-r * 1.12, -r * 0.56); q.lineTo(-r * 0.5, -r * 0.1); q.lineTo(0, -r * 0.8); q.lineTo(r * 0.5, -r * 0.1); q.lineTo(r * 1.12, -r * 0.56); q.lineTo(r, r * 0.34); q.quadraticCurveTo(0, r * 0.5, -r, r * 0.34); q.closePath(); };
  shape(c, p, lin(c, -r * 0.8, r * 0.4, [[0, GOLD_HELL], [0.5, GOLD], [1, "#d48a00"]]), bunt ? INK : STEIN, lw);
  if (!bunt) return;
  for (const [x, y] of [[-1.12, -0.56], [0, -0.8], [1.12, -0.56]]) shape(c, ell(x * r, y * r, r * 0.13), GOLD_HELL, INK, lw * 0.6);
  for (const [x, f] of [[-0.56, "#ff3d6e"], [0, "#22d3ee"], [0.56, "#3ddc84"]]) shape(c, ell(x * r, r * 0.16, r * 0.14, r * 0.12), f, INK, lw * 0.6);
}

function thron(b, M) {
  for (let i = 0; i < 3; i++) shape(b, box(M - 170 + i * 36, FT - 18 - i * 17, 340 - i * 72, 24, 4), i % 2 ? "#b98a5a" : "#cfa56e", "#4a2340", 4);
  const y = FT - 52, rand = "#4a2340";
  shape(b, c => { c.moveTo(M - 72, y); c.lineTo(M - 80, 118); c.quadraticCurveTo(M, 40, M + 80, 118); c.lineTo(M + 72, y); c.closePath(); }, lin(b, 60, y, [[0, "#f3d88c"], [1, "#b2743c"]]), rand, 5);
  shape(b, c => { c.moveTo(M - 54, y - 40); c.lineTo(M - 60, 128); c.quadraticCurveTo(M, 74, M + 60, 128); c.lineTo(M + 54, y - 40); c.closePath(); }, lin(b, 84, y, [[0, "#7a4fce"], [1, "#4a2596"]]), rand, 4);
  for (const [dx, dy] of [[-27, 142], [27, 142], [0, 172], [-27, 202], [27, 202]]) shape(b, ell(M + dx, dy, 5), "#e8c47a", rand, 2.5);
  shape(b, box(M - 78, y - 44, 156, 28, 10), "#7f56d6", rand, 4); shape(b, box(M - 70, y - 20, 140, 22, 5), "#a86a3a", rand, 4);
  for (const d of [-1, 1]) { shape(b, box(M + d * 84 - 14, y - 78, 28, 80, 9), "#d8a65e", rand, 4); shape(b, ell(M + d * 84, y - 80, 17, 13), "#f3d88c", rand, 4); shape(b, ell(M + d * 74, 104, 13), "#f3d88c", rand, 4); }
  b.save(); b.translate(M, 62); krone(b, 34, 4, false); b.restore();
}
/** Gerafter Vorhang einer Seite: d = -1 links, 1 rechts */
function vorhang(b, M, d) {
  const X = x => M + d * x, p = c => { c.moveTo(X(330), -80); c.lineTo(X(118), -80); c.bezierCurveTo(X(140), 60, X(232), 130, X(262), 186); c.bezierCurveTo(X(238), 236, X(214), 280, X(204), FT); c.lineTo(X(330), FT); c.closePath(); };
  shape(b, p, linX(b, X(330), X(120), [[0, WEIN_TIEF], [0.5, WEIN], [1, WEIN_HELL]]), STEIN, 5);
  inside(b, p, () => {
    for (let i = 0; i < 7; i++) { const u = i / 7; b.strokeStyle = i % 2 ? "rgba(255,120,130,.13)" : "rgba(16,2,14,.42)"; b.lineWidth = i % 2 ? 9 : 13; b.beginPath(); b.moveTo(X(150 + u * 180), -90); b.bezierCurveTo(X(172 + u * 160), 60, X(248 + u * 84), 130, X(272 + u * 60), 186); b.bezierCurveTo(X(256 + u * 76), 236, X(234 + u * 96), 280, X(226 + u * 104), FT + 10); b.stroke(); }
  });
  shape(b, box(d < 0 ? X(338) : X(248), 174, 90, 24, 11), "#b98242", STEIN, 4);
  shape(b, ell(X(252), 206, 9, 9), "#b98242", STEIN, 3.5); shape(b, poly([[X(243), 212], [X(261), 212], [X(266), 244], [X(238), 244]]), "#b98242", STEIN, 3.5);
}
function buehne(b, R, M) {
  const p = box(M - 330, -90, 660, FT + 90, 0);
  inside(b, p, () => {
    b.fillStyle = lin(b, -90, FT, [[0, "#24093f"], [0.6, "#54205f"], [1, "#8a3a62"]]); b.fillRect(M - 330, -90, 660, FT + 90);
    b.fillStyle = "rgba(255,206,130,.075)"; for (let i = 0; i < 12; i++) { const a = -Math.PI + 0.06 + i * Math.PI / 11.6; b.beginPath(); b.moveTo(M, 190); b.arc(M, 190, 470, a, a + 0.13); b.fill(); }
    glow(b, M, 170, 300, "255,196,110", 0.55);
    thron(b, M);
    b.fillStyle = "rgba(94,40,104,.2)"; b.fillRect(M - 330, -90, 660, FT + 90);   // Dunst: der Thron bleibt hinter Ball und Köpfen zurück
  });
  for (const d of [-1, 1]) vorhang(b, M, d);
  // Schabracke mit Bögen
  for (let i = 0; i < 8; i++) { const x = M - 332 + i * 83; shape(b, c => { c.moveTo(x, R.y0 - 10); c.lineTo(x + 83, R.y0 - 10); c.lineTo(x + 83, -40); c.quadraticCurveTo(x + 76, 14, x + 41.5, 18); c.quadraticCurveTo(x + 7, 14, x, -40); c.closePath(); }, lin(b, -140, 18, [[0, WEIN_TIEF], [1, i % 2 ? WEIN : "#5f1233"]]), STEIN, 4); b.strokeStyle = "#a8703a"; b.lineWidth = 6; b.beginPath(); b.moveTo(x + 3, -36); b.quadraticCurveTo(x + 9, 8, x + 41.5, 11); b.quadraticCurveTo(x + 74, 8, x + 80, -36); b.stroke(); }
  // Säulen links und rechts der Bühne
  for (const d of [-1, 1]) { const x = M + d * 340; shape(b, box(x - 17, R.y0 - 10, 34, FT - R.y0 + 10, 3), linX(b, x - 17, x + 17, [[0, "#6b3c26"], [0.35, "#c08a4c"], [1, "#4a2420"]]), STEIN, 4); for (const y of [-50, FT - 34]) shape(b, box(x - 25, y, 50, 20, 6), "#b98242", STEIN, 4); }
}
function boden(b, R, M, kit) {
  kit.pitch(b, R, "#178a5a", "#147d52", null);
  // Licht vom Thron, Schatten zu den Seiten
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  b.fillStyle = "rgba(255,222,130,.13)"; b.beginPath(); b.moveTo(M - 190, FT); b.lineTo(M + 190, FT); b.lineTo(M + 560, R.y1); b.lineTo(M - 560, R.y1); b.fill();
  b.save(); b.globalCompositeOperation = "lighter"; glow(b, M, 500, 760, "255,200,110", 0.2, 0.34); b.restore();
  for (const d of [-1, 1]) { b.fillStyle = linX(b, M + d * 960, M + d * 330, [[0, "rgba(34,4,44,.62)"], [1, "rgba(34,4,44,0)"]]); b.fillRect(d < 0 ? R.x0 : M, FT, d < 0 ? M - R.x0 : R.x1 - M, R.y1 - FT); }
  b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(40,4,40,.55)"], [1, "rgba(40,4,40,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90);
  b.restore();
  kit.fieldLines(b, "rgba(255,244,214,.62)", R);
  // Rampe mit Muschellichtern
  shape(b, box(R.x0 - 10, FT - 10, R.x1 - R.x0 + 20, 18, 0), lin(b, FT - 10, FT + 8, [[0, "#9a6236"], [1, "#4a2420"]]), STEIN, 4);
  for (let x = M - 11 * 86; x < R.x1; x += 86) if (x > R.x0) { b.save(); b.globalCompositeOperation = "lighter"; glow(b, x, FT + 12, 46, "255,190,90", 0.3, 0.5); b.restore(); shape(b, c => { c.arc(x, FT + 7, 14, Math.PI, 0); c.closePath(); }, "#e8b565", STEIN, 3.5); }
  kit.front(b, R, "", "#1c0626", "", true);
}

// ---------- Teppich ----------
const heim = () => W - HEIM;
const kante = z => heim() - z.len;
/** Teppich als Band von x0 bis x1; hoehe(x) hebt ihn vom Boden (Welle, Zug), n Stützpunkte; naht: Teil eines längeren, ohne Kante an den Enden */
function band(c, x0, x1, hoehe, n, naht = false) {
  if (x1 - x0 < 2) return;
  const xs = Array.from({ length: n + 1 }, (_, i) => x0 + (x1 - x0) * i / n), hs = xs.map(hoehe);
  const linie = (y, vor = true) => xs.forEach((_, i) => { const j = vor ? i : n - i; c.lineTo(xs[j], y - hs[j]); });
  const flaeche = (ya, yb, f) => { c.fillStyle = f; c.beginPath(); linie(ya); linie(yb, false); c.closePath(); c.fill(); };
  c.lineJoin = "round";
  c.fillStyle = "rgba(14,4,24,.36)"; c.beginPath(); box(x0 + 2, OBEN + 8, x1 - x0 - 4, UNTEN + 8 - OBEN, 14)(c); c.fill();
  c.beginPath(); linie(OBEN); if (naht) c.moveTo(x1, UNTEN + DICK - hs[n]); linie(UNTEN + DICK, false); if (!naht) c.closePath(); c.strokeStyle = INK; c.lineCap = "butt"; c.lineWidth = 8; c.stroke();
  flaeche(UNTEN, UNTEN + DICK, ROT_TIEF); flaeche(OBEN, UNTEN, ROT); flaeche(OBEN, OBEN + 8, ROT_HELL); flaeche(OBEN + 6, OBEN + 11, GOLD); flaeche(UNTEN - 8, UNTEN - 2, GOLD);
}
const NICHTS = () => 0;
/** Glatter Teppich mit Rauten, einmal gezeichnet; sichtbar von x0 bis x1 */
function liegend(c, x0, x1) {
  const a = heim(), l = layer("teppich-band", a - W * 0.78, OBEN - 6, a + 280, UNTEN + 20, b => {
    band(b, a - W * 0.78 - 20, a + 300, NICHTS, 1);
    for (let x = a - 40; x > a - W * 0.78; x -= 74) { shape(b, poly([[x - 11, G - 2], [x, G - 8], [x + 11, G - 2], [x, G + 4]]), "#ffd95a", "rgba(120,10,40,.6)", 2); b.fillStyle = "rgba(143,16,48,.5)"; b.beginPath(); b.ellipse(x - 37, G - 2, 4, 2.5, 0, 0, TAU); b.fill(); }
    b.fillStyle = "rgba(255,255,255,.12)"; for (let x = a + 200; x > a - W * 0.78; x -= 260) { b.beginPath(); b.moveTo(x, OBEN); b.lineTo(x + 46, OBEN); b.lineTo(x + 20, UNTEN); b.lineTo(x - 26, UNTEN); b.fill(); }
  });
  c.save(); c.beginPath(); c.rect(x0, OBEN - 10, x1 - x0, 60); c.clip(); blit(c, l); c.restore();
  c.fillStyle = INK; c.fillRect(x0 - 2, OBEN - 2, 4, UNTEN + DICK - OBEN + 4);
}
/** Goldene Fransen links an der Kante x: das Ziel der Grätsche. k: ausgeklappt 0 bis 1, h: Kante schwebt so hoch, hell: Aufleuchten */
function fransen(c, x, k, h, t, hell) {
  if (k < 0.02) return;
  if (hell > 0) { c.save(); c.globalCompositeOperation = "lighter"; glow(c, x - 20, G - 6 - h, 74, "255,196,60", 0.5 * hell, 0.62); c.restore(); }
  const n = 5, l = 54 * k, y0 = OBEN + 1, y1 = UNTEN + DICK - 1;
  const faden = i => { const u = (i + 0.5) / n, y = mix(y0, y1, u), s = Math.sin(t * 2.6 + i * 1.3) * 2.5; c.moveTo(x + 3, y - h); c.quadraticCurveTo(x - l * 0.5, y - h * 0.5 + s, x - l, y + s * 1.3 + (1 - k) * 8); };
  c.lineCap = "round";
  for (const [w, f] of [[12, INK], [6.5, GOLD]]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); for (let i = 0; i < n; i++) faden(i); c.stroke(); }
  for (let i = 0; i < n; i++) shape(c, ell(x - l, mix(y0, y1, (i + 0.5) / n) + Math.sin(t * 2.6 + i * 1.3) * 3.2 + (1 - k) * 8, 6.5, 5), GOLD_HELL, INK, 3);
  shape(c, box(x - 7, OBEN - 3 - h, 13, UNTEN + DICK - OBEN + 6, 5), linX(c, x - 7, x + 6, [[0, GOLD_HELL], [1, GOLD_TIEF]]), INK, 4);
}
/** Teppichrolle: vorn die Schnecke, dahinter ein Stück der Walze; a: Drehung */
function rolle(c, x, y, r, a, fahne = false) {
  const tief = 26; c.lineJoin = c.lineCap = "round";
  c.fillStyle = "rgba(14,4,24,.36)"; c.beginPath(); c.ellipse(x, UNTEN + 10, r * 1.25, 8, 0, 0, TAU); c.fill();
  shape(c, q => { q.arc(x, y - tief, r * 0.96, Math.PI, 0); q.lineTo(x + r, y); q.arc(x, y, r, 0, Math.PI); q.closePath(); }, linX(c, x - r, x + r, [[0, ROT_TIEF], [0.35, ROT_HELL], [0.7, ROT], [1, ROT_TIEF]]), INK, 6);
  c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath(); c.arc(x, y - tief + 7, r * 0.96, Math.PI * 1.04, -Math.PI * 0.04); c.stroke();
  shape(c, ell(x, y, r), ROT, INK, 5);
  c.save(); c.translate(x, y); c.rotate(a);
  c.strokeStyle = GOLD; c.lineWidth = Math.max(2.5, r * 0.1); c.beginPath(); c.arc(0, 0, r * 0.86, 0, TAU); c.stroke();
  c.strokeStyle = ROT_TIEF; c.lineWidth = Math.max(2.5, r * 0.11); c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, q = r * 0.74 * (1 - u * 0.9), w = u * TAU * 2.3; c[i ? "lineTo" : "moveTo"](Math.cos(w) * q, Math.sin(w) * q); } c.stroke();
  if (fahne) { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(r * 0.9, 0); c.lineTo(r * 1.35, r * 0.2); c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke(); }
  c.restore();
}
const rollenR = z => 15 + 33 * Math.sqrt(clamp(z.soll > 0 ? 1 - z.len / z.soll : 1, 0, 1));

/** Zeichen über den Fransen: ruhiger Pfeil; steht der King auf dem Teppich, wird er groß und rot umrandet („jetzt!“) */
function pfeil(c, x, t, jetzt, ruhig, text) {
  const y = 548 + (ruhig ? 0 : Math.sin(t * (jetzt ? 9 : 4)) * (jetzt ? 9 : 5)), k = jetzt ? 1.28 : 1;
  c.save(); c.translate(x, y); c.scale(k, k);
  const p = q => { q.moveTo(-13, -34); q.lineTo(13, -34); q.lineTo(13, -4); q.lineTo(31, -4); q.lineTo(0, 30); q.lineTo(-31, -4); q.lineTo(-13, -4); q.closePath(); };
  shape(c, p, null, INK, 16); if (jetzt) shape(c, p, null, "#fff", 9); shape(c, p, lin(c, -34, 30, [[0, GOLD_HELL], [1, jetzt ? "#ffb400" : GOLD]]), INK, 4);
  if (text) { c.font = `30px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineWidth = 11; c.strokeStyle = INK; c.strokeText(text, 0, -48); c.fillStyle = "#fff"; c.fillText(text, 0, -48); }
  c.restore();
}

function teppich(c, s, n) {
  const { z, calm } = s, t = calm ? 0 : s.t, st = s.view, e = kante(z), hi = heim(), king = st.p[1];
  const weg = W + 90;   // rechtes Ende: hinter dem Tor
  switch (z.ph) {
    case 0: if (z.t < 0.35 && z.soll > 0) { const u = z.t / 0.35; rolle(c, hi + 200 * u, G - 34, 46, u * 5); } break;
    case 1: {   // Vorwarnung: die Rolle kommt herein und wackelt, eine Goldlinie zeigt, wie weit der Teppich reicht
      const st0 = s.st.s[0], x = hi - W * (st0 >= 4 ? 0.75 : st0 >= 2 ? 0.6 : 0.45), k = clamp(z.t / 0.45, 0, 1), an = eo((z.t - 0.15) / 0.5), xa = mix(hi, x, an);
      c.save(); c.globalAlpha = 0.2; c.fillStyle = GOLD; c.fillRect(xa, OBEN, hi + 60 - xa, UNTEN - OBEN); c.globalAlpha = 1;
      for (const [w, f] of [[10, INK], [5, GOLD]]) { c.lineWidth = w; c.strokeStyle = f; c.lineCap = "round"; c.setLineDash([24, 20]); c.lineDashOffset = -t * 60; c.beginPath(); c.moveTo(hi, OBEN); c.lineTo(xa, OBEN); c.moveTo(hi, UNTEN + 4); c.lineTo(xa, UNTEN + 4); c.stroke(); }
      c.setLineDash([]); c.restore();
      if (an > 0.9) for (const [w, f] of [[13, INK], [6, GOLD]]) { c.lineWidth = w; c.strokeStyle = f; c.lineCap = "round"; c.beginPath(); c.moveTo(x, OBEN - 8); c.lineTo(x, UNTEN + 12); c.stroke(); }
      const w = calm ? 0 : Math.sin(z.t * 17) * 5 * smooth((z.t - 0.5) / 0.3), xr = hi + (1 - eo(k)) * 230;
      rolle(c, xr + w, G - 34 - Math.abs(w) * 0.6, 48, (1 - eo(k)) * 5 + w * 0.05, true);
      break;
    }
    case 2: {
      const r = rollenR(z); liegend(c, e, weg); rolle(c, e, UNTEN + 6 - r, r, z.len / -34, true);
      if (!calm) { c.fillStyle = "rgba(255,240,220,.5)"; for (let i = 0; i < 4; i++) { const u = (z.len / 90 + i / 4) % 1; c.beginPath(); c.arc(e + 24 + u * 90, UNTEN + 6 - u * 26, 5 + 9 * u * (1 - u) * 3, 0, TAU); c.fill(); } }
      break;
    }
    case 3: case 5: {
      liegend(c, e, weg);
      if (z.wt > 0 && !(king.stun > 0)) {   // der King holt zum Stampfen aus: Licht unter ihm, der Teppich zittert
        const k = 1 - z.wt / 0.8, x = clamp(king.x, e + 60, hi); c.save(); c.globalCompositeOperation = "lighter"; glow(c, x, G, 60 + 60 * k, "255,200,60", 0.35 + 0.4 * k, 0.4); c.restore();
        c.strokeStyle = GOLD; c.lineWidth = 5; for (const u of [0, 0.5]) { const q = (k + u) % 1; c.globalAlpha = q; c.beginPath(); c.ellipse(x, G + 2, 110 * (1 - q) + 20, 18 * (1 - q) + 4, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
      }
      if (z.wx >= 0) {
        const b = 92, x0 = Math.max(e, z.wx - b), x1 = Math.min(weg, z.wx + b), h = x => 60 * Math.cos(clamp((x - z.wx) / b, -1, 1) * Math.PI / 2) ** 2;
        band(c, x0, x1, h, n, true);
        c.strokeStyle = GOLD_HELL; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); for (let i = -6; i <= 6; i++) { const x = z.wx + i * 7; c.lineTo(x, OBEN + 3 - h(x)); } c.stroke(); c.save(); c.globalCompositeOperation = "lighter"; glow(c, z.wx, OBEN - 34, 60, "255,214,90", 0.6, 0.55); c.restore();
        c.strokeStyle = "rgba(255,246,210,.9)"; c.lineWidth = 4; c.lineCap = "round"; for (const [dx, y, l] of [[66, -52, 34], [84, -34, 46], [98, -16, 30]]) { c.beginPath(); c.moveTo(z.wx + dx, OBEN + y); c.lineTo(z.wx + dx + l, OBEN + y); c.stroke(); }
      }
      if (z.ph === 5) { const r = rollenR(z); rolle(c, e, UNTEN + 6 - r, r, z.len / -34, true); break; }
      const auf = king.onG && king.x > e && king.x < hi + 40, klapp = calm ? 1 : back(z.t / 0.3), hell = auf ? 0.65 + (calm ? 0 : 0.35 * Math.sin(t * 9)) : 0.25;
      fransen(c, e, klapp, 0, t, hell);
      if (z.t > 0.15) pfeil(c, e - 22, t, auf, calm, s.st.s[0] === 0 && z.t < 5 ? trn("touch.slide") : "");
      break;
    }
    case 4: {   // gezogen: eine Woge läuft voraus, die Rolle hinterher
      const r = rollenR(z), k = calm ? 0 : smooth(z.t / 0.05), h = x => { const u = (x - e) / 150; return u < 0 || u > 5 ? 0 : k * 34 * Math.exp(-u * 0.55) * (1 + Math.cos(u * 4.2 + 2.6)) * smooth(u * 1.6); };
      band(c, e, weg, h, n * 2); rolle(c, e, UNTEN + 6 - r, r, (z.soll - z.len) / 34, true); break;
    }
    case 7: { const x0 = hi - z.soll; if (z.len > 0) band(c, x0, x0 + z.len * 1.12, x => 26 * Math.sin((x - x0) / 60) ** 2, n); break; }
    case 8: rolle(c, e, UNTEN + 6 - 30, 30, z.len / -30, true); break;
  }
}

// ---------- King als Rolle ----------
/** Kopf des Kings ohne Krone: Haube darunter, die Krone ausgespart */
function kahl(c, ch, x, y, r, o) {
  const d = o.dir, haube = q => q.ellipse(x, y - r * 0.32, r * 1.0, r * 0.74, 0, 0, TAU);
  shape(c, haube, null, "#fff", r * 0.24); shape(c, haube, "#e8e3d6", INK, r * 0.09);
  c.save(); c.beginPath(); c.rect(x - r * 2, y - r * 2.4, r * 4, r * 4.4);
  c.save(); c.translate(x, y); c.scale(d, 1); c.translate(0.05 * r, -0.86 * r); c.rotate(-0.1); c.moveTo(-0.84 * r, 0.3 * r); c.lineTo(-0.9 * r, -0.62 * r); c.lineTo(0, -0.8 * r); c.lineTo(0.9 * r, -0.62 * r); c.lineTo(0.8 * r, 0.3 * r); c.closePath(); c.restore();
  c.clip("evenodd"); drawHead(c, ch, x, y, r, o); c.restore();
}
/** Schuh des Kings in Ruhe unter dem Kopf */
const schuh = (c, x, y, dir) => drawShoe(c, x - dir * 7, y + HR * 1.25, SR * 1.25, dir, COL.p2);
/** Eingewickelt: Teppich als Hülle unter dem Kopf, oben die Schnecke, Krone über einem Auge. k: 0 eben gewickelt, 1 fällt gleich ab */
function doener(c, ch, x, y, r, rot, t, dir, fest, zappel) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = c.lineCap = "round";
  const hals = r * 0.66, fuss = hals + r * 1.36 * fest, w0 = r * 1.16 * (1 + (1 - fest) * 0.2), w1 = r * 0.84 * (1 + (1 - fest) * 0.5);
  // Schuhe schauen unten heraus
  for (const d of [-1, 1]) { c.save(); c.translate(d * r * 0.42, fuss + r * 0.08 + (d * zappel > 0 ? 3 : 0)); c.rotate(d * zappel * 0.28); c.scale(dir, 1); shape(c, q => { q.moveTo(-r * 0.24, -r * 0.2); q.lineTo(r * 0.12, -r * 0.2); q.quadraticCurveTo(r * 0.5, -r * 0.08, r * 0.46, r * 0.16); q.lineTo(-r * 0.26, r * 0.16); q.closePath(); }, COL.p2, INK, 4); shape(c, box(-r * 0.3, r * 0.1, r * 0.8, r * 0.13, 5), "#fff", INK, 3.5); c.restore(); }
  // hinterer Rand der Hülle
  shape(c, ell(0, hals, w0, r * 0.32), ROT_TIEF, INK, 5);
  kahl(c, ch, 0, 0, r, { dir, look: zappel ? t * 7 : 0.4, mood: "sad", blink: false, t });
  const huelle = q => { q.moveTo(-w0, hals); q.quadraticCurveTo(0, hals + r * 0.5, w0, hals); q.lineTo(w1, fuss - r * 0.08); q.quadraticCurveTo(0, fuss + r * 0.16, -w1, fuss - r * 0.08); q.closePath(); };
  shape(c, huelle, null, "#fff", 13); shape(c, huelle, linX(c, -w0, w0, [[0, ROT_TIEF], [0.28, ROT_HELL], [0.62, ROT], [1, ROT_TIEF]]), INK, 6);
  inside(c, huelle, () => {
    const strich = (h, w, f) => { const q = hals + r * h, a = r * 0.16; c.strokeStyle = f; c.lineWidth = r * w; c.beginPath(); c.moveTo(-w0 - 6, q + a); c.quadraticCurveTo(0, q + r * 0.42, w0 + 6, q - a); c.stroke(); };
    for (const h of [0.44, 1.02]) { strich(h, 0.2, INK); strich(h, 0.12, GOLD); strich(h + 0.17, 0.045, "rgba(90,6,34,.75)"); }
  });
  // Schnecke am oberen Rand und loses Ende mit Fransen
  c.strokeStyle = INK; c.lineWidth = r * 0.2; c.beginPath(); c.ellipse(0, hals, w0 * 0.97, r * 0.3, 0, Math.PI * 0.02, Math.PI * 0.98); c.stroke(); c.strokeStyle = GOLD; c.lineWidth = r * 0.1; c.stroke();
  c.strokeStyle = ROT_TIEF; c.lineWidth = r * 0.07; c.beginPath(); c.ellipse(0, hals - r * 0.04, w0 * 0.84, r * 0.22, 0, Math.PI * 0.1, Math.PI * 0.9); c.stroke();
  c.save(); c.translate(-dir * w0 * 0.92, hals + r * 0.42); c.rotate(-dir * (0.35 + 0.14 * Math.sin(t * 11)) * (1.4 - fest)); shape(c, box(-r * 0.2, -r * 0.1, r * 0.4, r * 0.62, 5), ROT, INK, 4.5);
  for (const [w, f] of [[8, INK], [4, GOLD]]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); for (let i = -1; i < 2; i++) { c.moveTo(i * r * 0.13, r * 0.52); c.lineTo(i * r * 0.17, r * 0.78); } c.stroke(); }
  c.restore();
  c.save(); c.translate(dir * r * 0.24, -r * 0.44); c.rotate(dir * 0.42); shape(c, box(-r * 0.62, -r * 0.05, r * 1.24, r * 0.3, 6), null, "#fff", 8); krone(c, r * 0.6, 4.5); c.restore();
  c.restore();
}
/** Lage der Rolle: im Flug eine Drehung um sich selbst, am Boden kippelt sie aus */
function doenerLage(z) {
  const a = WICKEL - z.wrap;
  if (z.wv !== 0) return { rot: a < 0.1 ? Math.sin(a * 60) * 0.12 : -TAU * smooth((a - 0.12) / 0.76), fest: a < 0.1 ? 0.55 + 0.45 * back(a / 0.08) : 1 };
  return { rot: Math.sin((z.wrap - 0.1) * 11) * 0.2 * clamp(z.wrap / 0.5, 0, 1), fest: clamp(z.wrap / 0.16, 0.12, 1) };
}

// ---------- Publikum und Krönung ----------
/** Krönchen der Logen: fliegen beim Einwickeln und nach dem letzten Tor hoch und landen wieder. a: Sekunden seit dem Anlass */
function kroenchen(c, M, a, hub) {
  const l = layer("teppich-kroenchen", -14, -14, 14, 12, b => krone(b, 10, 3, false));
  for (const g of GAESTE) {
    if (!g.krone) continue;
    const q = a - (g.q % 7) * 0.05, u = clamp(q / 1.1, 0, 1), y = g.y - 19 - 4 * 92 * u * (1 - u);
    if (u > 0 && u < 1) { c.save(); c.translate(M + g.x + Math.sin(g.q) * 40 * u * (1 - u), y); c.rotate(u * TAU * (g.q % 2 ? 1 : -1)); blit(c, l); c.restore(); } else blit(c, l, M + g.x, y - hub);
  }
}
function leute(c, s, M) {
  const huepf = s.goalT < JUBEL && !s.calm ? Math.abs(Math.sin(s.t * 8)) * 7 * clamp(JUBEL - s.goalT, 0, 1) : 0;
  blit(c, layer("teppich-gaeste", M - 880, 50, M + 880, 292, b => gaeste(b, M)), 0, -huepf);
  const z = s.z, a = s.calm || !z ? 9 : z.ph === 6 ? z.t : z.wrap > 0 ? WICKEL - z.wrap : 9;
  kroenchen(c, M, a, huepf);
  blit(c, layer("teppich-bruestung", M - 880, 90, M + 880, 312, b => bruestung(b, M)));
}
/** Nach dem letzten Tor läuft ein Teppich die Stufen herunter; nach der Wiederholung springt der Sieger auf den Thron (mechanik.js) */
const thront = st => (st.ph === "goal" && st.pt < 0.36) || st.ph === "end";
function kroenung(c, s, M) {
  const st = s.st, z = st.ix?.arena; if (s.wdh || !z || z.ph !== 6) return;
  const k = smooth(z.t / 0.8), y1 = mix(FT - 56, 470, k), b = y => (y < FT ? 44 + (y - FT + 56) * 0.25 : 58 + (y - FT) * 0.3);
  // Läufer vom Thron nach vorn
  const p = q => { q.moveTo(M - b(FT - 56), FT - 56); q.lineTo(M + b(FT - 56), FT - 56); q.lineTo(M + b(y1), y1); q.lineTo(M - b(y1), y1); q.closePath(); };
  shape(c, p, lin(c, FT - 56, 480, [[0, "#b81836"], [1, ROT]]), INK, 6);
  for (const d of [-1, 1]) { c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath(); c.moveTo(M + d * (b(FT - 56) - 9), FT - 54); c.lineTo(M + d * (b(y1) - 9), y1 - 3); c.stroke(); }
  if (k < 1) shape(c, box(M - b(y1) - 6, y1 - 15, b(y1) * 2 + 12, 28, 13), lin(c, y1 - 15, y1 + 13, [[0, ROT_HELL], [1, ROT_TIEF]]), INK, 5);
  if (!thront(st)) return;
  const t = s.calm ? 0 : s.t;
  c.save(); c.beginPath(); c.rect(M - 330, s.y0, 660, FT - 10 - s.y0); c.clip(); c.globalCompositeOperation = "lighter"; glow(c, M, 180, 260, "255,214,110", 0.7);
  c.fillStyle = "rgba(255,224,130,.2)"; for (let n = 0; n < 10; n++) { const a = n * TAU / 10 + t * 0.25; c.beginPath(); c.moveTo(M, 190); c.arc(M, 190, 420, a, a + 0.26); c.fill(); } c.restore();
}
/** Die Krone springt vom King, kullert zum Sieger und sitzt dann auf seinem Kopf */
const KULLERT = 0.9;
const siegt = z => z && z.ph === 6;
function kullern(c, s) {
  const { z } = s; if (!siegt(z) || s.st.s[0] <= s.st.s[1] || z.t > KULLERT) return;
  const [p, k] = s.view.p, u = clamp((z.t - 0.05) / (KULLERT - 0.05), 0, 1), x = mix(k.x, p.x, u), hoch = mix(HR * 0.8, HR * 1.9, u * u) + Math.abs(Math.sin(u * Math.PI * 2.5)) * 130 * (1 - u * 0.5);
  c.save(); c.translate(x, G - 26 - hoch); c.rotate(-u * TAU * 2); krone(c, 38, 5); c.restore();
}

// ---------- Anzeige ----------
function edelstein(c, x, y, r, col, an, k) {
  c.save(); c.translate(x, y); c.scale(k, k);
  const p = poly([[-r, -r * 0.3], [-r * 0.55, -r * 0.85], [r * 0.55, -r * 0.85], [r, -r * 0.3], [0, r]]);
  if (!an) { shape(c, p, "rgba(255,255,255,.07)", "rgba(255,255,255,.42)", 2.5); c.restore(); return; }
  shape(c, p, col, INK, 7); shape(c, p, col, "#fff", 2.5); c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); poly([[-r * 0.5, -r * 0.7], [0, -r * 0.7], [-r * 0.28, -r * 0.3], [-r * 0.8, -r * 0.3]])(c); c.fill();
  c.fillStyle = "rgba(0,0,40,.18)"; c.beginPath(); poly([[r * 0.3, -r * 0.3], [r, -r * 0.3], [0, r]])(c); c.fill(); c.restore();
}
function anzeige(c, s) {
  const { st } = s, cx = W / 2, B = 640, H = 58, y = s.oben - 56;
  shape(c, box(cx - B / 2 + 3, y + 5, B, H, 18), "rgba(0,0,0,.35)", null);
  shape(c, box(cx - B / 2, y, B, H, 18), lin(c, y, y + H, [[0, "#2c0c38"], [1, "#160520"]]), INK, 8); shape(c, box(cx - B / 2, y, B, H, 18), null, GOLD, 3.5);
  for (const i of [0, 1]) {
    const d = i ? 1 : -1, col = i ? COL.p2 : COL.p1, p = st.p[i], ax = cx + d * (B / 2 - 38);
    blit(c, layer("teppich-avatar-" + p.ch, -34, -36, 34, 30, b => drawHead(b, p.ch, 0, 2, 19, { dir: 1, mood: "" }), 1.2), ax, y + 30);
    for (let n = 0; n < 5; n++) { const neu = n === st.s[i] - 1 && s.goalI === i && s.goalT < 0.6; edelstein(c, cx + d * (B / 2 - 90 - n * 33), y + 22, 13.5, col, n < st.s[i], neu && !s.calm ? 1 + 0.9 * Math.sin(clamp(s.goalT / 0.6, 0, 1) * Math.PI) : 1); }
    // Super-Leiste
    const bw = 152, voll = p.full || p.armed > 0, bh = voll ? 14 : 8, bx = i ? cx + B / 2 - 74 - bw : cx - B / 2 + 74, by = y + 47 - bh / 2, u = p.armed > 0 ? 1 : p.meter / 100;
    shape(c, box(bx, by, bw, bh, bh / 2), "rgba(255,255,255,.16)", null);
    if (u > 0) { const w = Math.max(bh, bw * u); shape(c, box(i ? bx + bw - w : bx, by, w, bh, bh / 2), voll ? (Math.sin(s.t * 12) > 0 ? COL.gold : "#fff8c0") : col, null); }
    c.textAlign = "center"; c.textBaseline = "middle";
    if (voll) { c.font = `12px ${displayFont()}`; c.fillStyle = INK; c.fillText(trn(p.armed > 0 ? "hud.ready" : "hud.super"), bx + bw / 2, by + bh / 2 + 1); }
    c.font = `38px ${displayFont()}`; c.fillStyle = "#fff"; c.fillText(st.s[i], cx + d * 58, y + 31);
    s.abzeichen(i, y + H + 21, 5);
  }
  c.save(); c.translate(cx, y + 34); krone(c, 24, 4); c.restore();
  if (st.el > 600 && st.ph !== "end") { c.font = `22px ${displayFont()}`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 8; c.strokeStyle = INK; c.strokeText(trn("hud.nextGoalWins"), cx, y + H + 24); c.fillStyle = GOLD; c.fillText(trn("hud.nextGoalWins"), cx, y + H + 24); }
  return true;
}

// ---------- Auftritt ----------
const AUF = 0.35, LAUF = 0.9, STOLPER = 1.75, STEHT = 2.45;   // Vorhang auf, der King kommt, stolpert, steht und rückt die Krone zurecht
/** Der King im Auftritt: { x, y, rot, krone } (Krone: 0 über den Augen, 1 sitzt) */
function einzug(k, p) {
  if (k < STOLPER) { const u = clamp((k - LAUF) / (STOLPER - LAUF), 0, 1); return { x: mix(W + 90, p.x + 150, u), y: p.y - Math.abs(Math.sin(u * Math.PI * 4)) * 16, rot: Math.sin(u * Math.PI * 4) * 0.08, sitzt: 1 }; }
  if (k < STEHT) { const u = (k - STOLPER) / (STEHT - STOLPER); return { x: mix(p.x + 150, p.x, eo(u)), y: p.y - Math.sin(u * Math.PI) * 70, rot: -TAU * smooth(u), sitzt: u < 0.3 ? 1 : 0 }; }
  return { x: p.x, y: p.y, rot: 0, sitzt: smooth((k - STEHT - 0.35) / 0.25) };
}
function auftrittVorhang(c, s, u) {   // u: 0 zu, 1 offen
  const M = W / 2, y1 = G + 200;
  for (const d of [-1, 1]) {
    c.save(); c.translate(M + d * (u * (W / 2 + 160)), 0); c.scale(1 - 0.35 * u, 1);
    blit(c, layer("teppich-vorhang" + d, d < 0 ? -W / 2 - 340 : -8, s.y0 - 40, d < 0 ? 8 : W / 2 + 340, y1, b => {
      const x0 = d < 0 ? -W / 2 - 340 : 0, w = W / 2 + 340; b.fillStyle = WEIN; b.fillRect(x0, s.y0 - 40, w, y1 - s.y0 + 40);
      for (let i = 0; i < 17; i++) { const x = x0 + (i + 0.5) * w / 17; b.fillStyle = linX(b, x - w / 34, x + w / 34, [[0, "rgba(20,2,16,.55)"], [0.45, "rgba(190,40,80,.5)"], [1, "rgba(20,2,16,.55)"]]); b.fillRect(x - w / 34, s.y0 - 40, w / 17 + 1, y1 - s.y0 + 40); }
      b.fillStyle = "#b98242"; b.fillRect(x0, G + 34, w, 14); b.fillStyle = STEIN; b.fillRect(x0, G + 30, w, 4); b.fillRect(x0, G + 48, w, 4);
      b.fillStyle = "#b98242"; b.fillRect(d < 0 ? -12 : 0, s.y0 - 40, 12, y1 - s.y0 + 40);
    }, 0.6)); c.restore();
  }
}

export default kit => ({
  bg(b, R) { const M = W / 2; saal(b, R, M); buehne(b, R, M); boden(b, R, M, kit); },
  mid(c, s) {
    const M = W / 2; leute(c, s, M);
    if (s.z) { kroenung(c, s, M); teppich(c, s, 24); if (s.k !== undefined) laeufer(c, s); return; }
    if (s.st) { const x = W * 0.42; liegend(c, x, W + 90); fransen(c, x, 1, 0, 0, 0.6); }   // Vorschaubild
  },
  lite(c, s) { if (!s.z) return; kroenung(c, s, W / 2); teppich(c, s, 6); if (s.k !== undefined) laeufer(c, s); },
  figur(c, p, s) {
    const { z } = s;
    if (p.i === 0) return false;
    if (s.k !== undefined) {
      const k = s.calm ? 3.3 : s.k, e = einzug(k, p); c.save(); c.translate(e.x, e.y); c.rotate(e.rot);
      if (e.sitzt >= 1) drawHead(c, p.ch, 0, 0, HR, { dir: -1, look: Math.PI, mood: k > STEHT ? "happy" : "", t: s.t });
      else { kahl(c, p.ch, 0, 0, HR, { dir: -1, look: Math.PI, mood: "sad", t: s.t }); c.translate(mix(-10, -2, e.sitzt), mix(-HR * 0.28, -HR * 0.92, e.sitzt)); c.rotate(mix(-0.3, 0.1, e.sitzt)); krone(c, HR * 0.64, 4.5); }
      c.restore(); c.translate(e.x, e.y); c.rotate(e.rot); schuh(c, 0, 0, -1); return true;
    }
    if (z.wrap > 0) { const l = doenerLage(z); doener(c, p.ch, p.x, p.y, HR * p.sc, s.calm ? 0 : l.rot, s.t, p.dir, l.fest, s.calm ? 0 : Math.sin(s.t * 16)); return true; }
    if (siegt(z) && s.st.s[0] > s.st.s[1]) { kahl(c, p.ch, p.x, p.y, HR * p.sc, { dir: p.dir, look: Math.atan2(s.view.p[0].y - p.y, s.view.p[0].x - p.x), mood: "sad", t: s.t }); schuh(c, p.x, p.y, -1); return true; }
    return false;
  },
  amSpieler(c, p, s) { if (p.i === 0 && siegt(s.z) && s.z.t > KULLERT && s.st.s[0] > s.st.s[1]) { c.translate(p.x + 2, p.y - HR * 1.06); c.rotate(-0.06); krone(c, HR * 0.72, 5); } },
  air(c, s) {   // Goldstaub im Licht des Throns
    const t = s.calm ? 2 : s.t, M = W / 2; for (let i = 0; i < 16; i++) { const u = (i * 0.618) % 1, y = ((i * 0.377 + t * 0.02) % 1) * 470 - 40, x = M + (u - 0.5) * (260 + y * 1.1) + Math.sin(t * 0.6 + i * 2) * 20; c.fillStyle = `rgba(255,226,150,${0.2 + 0.25 * Math.abs(Math.sin(t * 0.9 + i))})`; c.beginPath(); c.arc(x, y, 1.6 + (i % 3) * 0.8, 0, TAU); c.fill(); }
  },
  vorn: kullern,
  anzeige,
  auftritt(c, s) {
    const k = s.calm ? 1.6 : s.k;
    if (k < 1.3) auftrittVorhang(c, s, smooth((k - AUF) / 0.85));
    const a = clamp((k - 0.95) / 0.22, 0, 1) * clamp((3.4 - k) / 0.2, 0, 1); if (a > 0) { c.globalAlpha = a; bigText(c, s.namen[1].toUpperCase(), W / 2, Math.max(120, s.oben + 24), 118, GOLD, -0.03, back((k - 0.95) / 0.35)); }
  },
  ereignis(e, fx, s) {
    const was = e.k.slice(8);
    if (was === "zug") { fx.burst("dust", e.x, G, { n: 12 }); fx.burst("stomp", e.x - 20, G - 20); fx.shake(9); fx.punch(0.03); }
    if (was === "wickel") { fx.callout(trn("modus.teppich.wickel"), COL.gold, "", 0.95, 0.62); fx.shake(16); fx.punch(0.06); fx.burst("dust", e.x, G, { n: 14 }); fx.hype(1); }
    if (was === "lupf") { fx.burst("post", e.x, e.y); fx.burst("dust", e.x, G, { n: 6 }); }
    if (was === "stampf") { fx.burst("dust", e.x, G, { n: 12 }); fx.shake(7); }
    if (was === "landung") { fx.burst("dust", e.x, G, { n: 12 }); fx.shake(6); }
    if (was === "liegt" && !s.calm) fx.burst("dust", e.x, G, { n: 6 });
  },
  szenen: SZENEN,
});

/** Im Auftritt läuft der Teppich vor dem King aus und zum Schluss wieder ein */
function laeufer(c, s) {
  const p = s.view.p[1], x = p.x - 130, k = s.calm ? 2 : s.k, u = clamp((k - 0.55) / 0.55, 0, 1), zu = clamp((k - 3.05) / 0.42, 0, 1), e = mix(W + 90, x, eo(u) * (1 - smooth(zu)));
  if (e > W + 60) return;
  liegend(c, e, W + 90); if (u < 1 || zu > 0) { const r = 16 + 24 * Math.max(1 - u, zu); rolle(c, e, UNTEN + 6 - r, r, (e - x) / 34, true); } else fransen(c, e, back((k - 1.1) / 0.25), 0, s.t, 0.2);
  if (k > STOLPER - 0.4 && k < STEHT) { const w = p.x + 175; band(c, w - 60, w + 60, q => 30 * Math.cos((q - w) / 60 * Math.PI / 2) ** 2, 8, true); }   // die Falte, über die er stolpert
}

/** Teppich liegt, King darauf, Spieler davor */
const lage = (st, F, mehr = {}, weit = 0.45) => {
  Object.assign(st.ix.arena, { ph: 3, t: 1, len: weit * F, soll: weit * F, ...mehr }); const e = F - HEIM - weit * F;
  Object.assign(st.p[0], { x: e - 260 }); Object.assign(st.p[1], { x: e + 330 }); Object.assign(st.b, { x: e + 150, y: G - 24, vx: 0, vy: 0 }); return e;
};
const graetsche = st => Object.assign(st.p[0], { slide: 0.3, slideDir: 1, vx: 800 });
const SZENEN = [
  { name: "auftritt", w: { auftritt: true, koepfe: ["nala", "kaiser"], namen: ["Du", "King"] }, stelle(st) { Object.assign(st, { ph: "cd", pt: 3 }); Object.assign(st.b, { vx: 0, vy: 0 }); }, bild: 96, takte: 210 },
  { name: "warnung", w: { koepfe: ["nala", "kaiser"] }, stelle(st) { Object.assign(st.ix.arena, { ph: 1, t: 0 }); }, bild: 62, takte: 200 },
  { name: "liegt", w: { koepfe: ["nala", "kaiser"] }, stelle(st, F) { lage(st, F); }, bild: 24, takte: 120 },
  { name: "zug", w: { koepfe: ["nala", "kaiser"] }, stelle(st, F) { lage(st, F); graetsche(st); }, bild: 22, takte: 60 },
  { name: "wickel", w: { koepfe: ["nala", "kaiser"] }, stelle(st, F) { lage(st, F); graetsche(st); }, bild: 52, takte: 240 },
  { name: "landung", w: { koepfe: ["nala", "kaiser"] }, stelle(st, F) { lage(st, F); graetsche(st); }, bild: 130, takte: 10 },
  { name: "welle", w: { koepfe: ["nala", "kaiser"] }, stelle(st, F) { st.s[0] = 2; lage(st, F, { t: 1.5 }, 0.6); st.b.x -= 40; }, bild: 92, takte: 220 },
  { name: "kroenung", w: { koepfe: ["nala", "kaiser"] }, stelle(st, F) { lage(st, F); Object.assign(st, { s: [5, 3], ph: "goal", pt: 1.5 }); }, bild: 116, takte: 150 },
];
