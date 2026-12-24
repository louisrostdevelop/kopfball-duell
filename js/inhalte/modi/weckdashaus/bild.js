// Weck das Haus: schlafende Straße bei Nacht, in der Mitte ein Haus mit zwölf Fensterläden. Jeder Treffer klappt einen Laden auf,
// Licht fällt auf Wand und Pflaster, ein Kopf schaut heraus. Haus, Räume, Läden und Köpfe kommen aus Zwischenbildern; je Bild
// werden sie nur gesetzt. Alles steht in eigenen Maßen (x ab Feldmitte), im Spiel 1:1, im breiteren Vorschaubild vergrößert.
import { COL, G, INK, TAU, W, back, blit, box, clamp, displayFont, drawHead, ell, eo, glow, inside, layer, lin, linX, poly, rng, shade, shape, smooth, star, trn } from "../../zeichnen.js";

// Orte und Zeiten wie in mechanik.js (der Test vergleicht beide)
const ORTE = [[-194, 284], [-34, 277], [130, 283], [290, 276], [-190, 401], [-30, 396], [126, 402], [286, 396], [-194, 518], [-36, 514], [130, 519], [288, 514]], RADIUS = 48, N = 12;
const DAUER = 45, SERIE_ZEIT = 4, GOLD_ZEIT = 5, FEST = 2.3, UMZUG = 0.7, BREIT = 1640;
const FORM = RADIUS / 53;                                                  // Fenster sind mit Radius 53 gezeichnet
const ort = i => ORTE[i], bit = (v, i) => (v >> i) & 1;
const X0 = -288, X1 = 384, XM = 48, TRAUFE = 214, FUSS = 594;              // Hauswand, Dachkante, Sockel
const AUGEN = [[-88, 172, 28], [182, 165, 28]];                            // Dachgauben: die Augen des Hauses
/** Straße: jedes Haus sieht etwas anders aus */
const HAEUSER = [
  { wand: "#6f4396", tief: "#4a2a78", rand: "#a27bd0", dach: "#2f5fc4", first: "#6f9cf2" },
  { wand: "#2c7487", tief: "#1c4a68", rand: "#6db7bd", dach: "#8d3d86", first: "#cf7ec0" },
  { wand: "#96495a", tief: "#642b50", rand: "#d98f8c", dach: "#2f6b8f", first: "#6fb7cf" },
  { wand: "#4b7560", tief: "#2b4b56", rand: "#93b98d", dach: "#b0533f", first: "#ec9470" },
];
/** Warme Lichtfamilie der Räume: [Mitte, Rand, Licht] */
const LICHT = [["#ffe7a0", "#eba04a", "255,200,90"], ["#ffd9a6", "#e58656", "255,150,80"], ["#fff0b4", "#e3ae4c", "255,222,120"], ["#ffd2b4", "#d9727a", "255,120,120"]];
const LEUTE = ["oma", "raver", "kaktus", "gamer", "magnus", "moai", "emo", "yuki", "kaiser", "brezel", "nala", "flummi", "tina", "rocco", "tank", "bolt", "rapper", "npc", "max", "phantom", "sigma", "crypto"];
/** Bewohner eines Hauses: feste Folge aus dem Startwert des Spiels, ohne den Kopf, der gerade spielt */
let merke = {};
function leute(saat, nr, ich) {
  const key = saat + "|" + nr + "|" + ich; if (merke.key === key || merke.alt === key) return merke.key === key ? merke.wer : merke.wer0;
  const r = rng(saat + nr * 7919), l = LEUTE.filter(x => x !== ich);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r(0, i + 1)) % (i + 1), t = l[i]; l[i] = l[j]; l[j] = t; }
  merke = { key, wer: l.slice(0, N), alt: merke.key, wer0: merke.wer };
  return merke.wer;
}
/** Zeigestand für Vorschaubild und Menü */
const SCHAU = { punkte: 0, t: 45, ser: 1, serT: 0, offen: 0b101111011011, zu: 0, gold: 5, goldT: 5, fest: 0, haus: 1, saat: 4711, seit: Array(N).fill(9), plus: Array(N).fill(0) };

const eigen = (c, fn) => { const k = W / BREIT; c.save(); c.translate(W / 2, G); c.scale(k, k); c.translate(0, -G); fn(k); c.restore(); };
const zaehle = v => { let n = 0; for (; v; v &= v - 1) n++; return n; };

// ---------- Hintergrund ----------
function himmel(b, x0, x1, y0) {
  b.fillStyle = lin(b, Math.min(y0, -80), 600, [[0, "#120a38"], [0.3, "#21135a"], [0.5, "#43297f"], [0.67, "#7a4099"], [0.82, "#bd639a"], [1, "#e58f8f"]]); b.fillRect(x0, y0, x1 - x0, 620 - y0);
  const r = rng(41);
  for (let i = 0; i < 130; i++) { const x = r(-1100, 1100), y = r(-200, 380), q = r(); b.fillStyle = `rgba(255,244,214,${(0.25 + q * 0.6) * clamp((430 - y) / 300, 0.15, 1)})`; b.beginPath(); b.arc(x, y, 0.8 + q * q * 1.9, 0, TAU); b.fill(); }
  for (const [x, y, s] of [[-610, 60, 9], [-420, 214, 7], [-545, 250, 6], [452, 92, 8], [664, 176, 7], [600, 20, 6], [-330, 40, 6]]) shape(b, star(x, y, s, s * 0.22, 4), "#fff3cf", null);
  // Schleierwolken
  for (const [x, y, w] of [[-560, 330, 300], [470, 226, 330], [640, 396, 260], [-640, 160, 240]]) { b.fillStyle = "rgba(190,140,230,.13)"; for (const [dx, dy, ww] of [[0, 0, 1], [0.2, -14, 0.6], [-0.22, 13, 0.7]]) { b.beginPath(); b.ellipse(x + dx * w, y + dy, w * ww / 2, 10, 0, 0, TAU); b.fill(); } }
}
/** Giebelhäuser als Schattenriss, hier und da brennt noch Licht */
function zeile(b, x0, x1, base, h, col, rand, saat, wachAnteil) {
  const r = rng(saat);
  for (let x = -1240; x < 1240; x += 0) {
    const w = r(92, 150), hh = h * r(0.72, 1.12), sp = r(34, 62), y = base - hh; const an = r(), kam = r(0.18, 0.75); x += w - 6;
    if (x < x0 - 160 || x - w > x1 + 160) continue;
    const a = x - w; b.fillStyle = col; b.fillRect(a + w * kam, y - sp * 0.9, 15, sp);
    b.beginPath(); b.moveTo(a, base + 20); b.lineTo(a, y); b.lineTo(a + w / 2, y - sp); b.lineTo(a + w, y); b.lineTo(a + w, base + 20); b.fill();
    b.strokeStyle = rand; b.lineWidth = 3; b.beginPath(); b.moveTo(a - 3, y + 2); b.lineTo(a + w / 2, y - sp); b.lineTo(a + w + 3, y + 2); b.stroke();
    if (an < wachAnteil) for (const [u, v] of an < wachAnteil * 0.4 ? [[0.24, 20], [0.6, 48]] : [[0.3 + an, 22]]) { const fx = a + w * u, fy = y + v; glow(b, fx + 8, fy + 11, 34, "255,180,90", 0.4); b.fillStyle = "#ffc873"; b.fillRect(fx, fy, 16, 22); b.fillStyle = col; b.fillRect(fx + 7, fy, 2, 22); b.fillRect(fx, fy + 10, 16, 2); }
  }
}
function busch(b, x, y, k, col) {
  const p = c => { for (const [dx, dy, r] of [[-46, 0, 34], [0, -22, 44], [48, -2, 36], [18, 8, 40]]) { c.moveTo(x + (dx + r) * k, y + dy * k); c.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } };
  b.lineWidth = 8; b.strokeStyle = INK; b.beginPath(); p(b); b.stroke(); b.fillStyle = col; b.beginPath(); p(b); b.fill();
  inside(b, p, () => { b.fillStyle = "rgba(180,150,255,.16)"; for (const [dx, dy] of [[-50, -14], [-4, -42], [44, -18]]) { b.beginPath(); b.ellipse(x + dx * k, y + dy * k, 24 * k, 11 * k, -0.4, 0, TAU); b.fill(); } b.fillStyle = "rgba(10,8,40,.35)"; b.fillRect(x - 100 * k, y + 12 * k, 220 * k, 60 * k); });
}
function garten(b, x0, x1) {
  busch(b, 690, 512, 1.3, "#2d2464"); busch(b, 900, 506, 1.5, "#2d2464"); busch(b, -470, 548, 1.05, "#2b2262"); busch(b, -760, 540, 1.25, "#2b2262"); busch(b, -960, 530, 1.6, "#2b2262");
  // rechts: Gartenmauer mit Lampe
  const a = 446, e = Math.max(x1 + 40, 860), y = 512; shape(b, box(a, y, e - a, 96, 4), lin(b, y, FUSS, [[0, "#5d4694"], [1, "#392b6c"]]), INK, 4.5);
  const r = rng(12); for (let z = 0; z < 4; z++) for (let x = a + (z % 2 ? 0 : -26); x < e; x += 56) { b.fillStyle = `rgba(${r() < 0.5 ? "190,160,240" : "20,10,60"},${r(0.04, 0.14)})`; b.beginPath(); box(Math.max(a + 4, x + 4), y + 17 + z * 17, 48, 13, 4)(b); b.fill(); }
  shape(b, box(a - 8, y - 8, e - a + 8, 17, 6), "#8468bd", INK, 4.5); b.fillStyle = "rgba(255,240,255,.28)"; b.fillRect(a - 3, y - 5, e - a, 3.5);
  glow(b, MAUERLICHT, 482, 130, "255,190,100", 0.6);
  shape(b, box(MAUERLICHT - 15, 496, 30, 9, 3), "#3a2f70", INK, 4); shape(b, ell(MAUERLICHT, 478, 18), lin(b, 460, 496, [[0, "#fff3c4"], [1, "#ffbf57"]]), INK, 4.5); shape(b, box(MAUERLICHT - 9, 455, 18, 8, 3), "#3a2f70", INK, 3.5);
  // links: Lattenzaun, windschief
  for (let x = -346, k = 0; x > Math.min(x0 - 40, -860); x -= 34, k++) { const h = Math.sin(k * 2.1) * 6; shape(b, c => { c.moveTo(x - 12, FUSS + 6); c.lineTo(x - 13, 536 + h); c.lineTo(x + h * 0.4, 521 + h); c.lineTo(x + 12, 536 + h); c.lineTo(x + 12, FUSS + 6); c.closePath(); }, "#5b4796", INK, 4); }
  shape(b, box(Math.min(x0 - 60, -880), 552, -346 - Math.min(x0 - 60, -880), 13, 3), "#7560b0", INK, 4);
}
const LATERNE = -628, MAUERLICHT = 590;
function laterne(b, x) {
  shape(b, box(x - 5, 338, 10, FUSS - 330, 3), "#2b2358", INK, 4); shape(b, box(x - 15, FUSS - 14, 30, 24, 5), "#3a2f70", INK, 4); shape(b, box(x - 11, 430, 22, 9, 4), "#3a2f70", INK, 3.5);
  shape(b, poly([[x - 21, 292], [x + 21, 292], [x + 13, 338], [x - 13, 338]]), lin(b, 292, 338, [[0, "#fff0b8"], [1, "#ffbf57"]]), INK, 4.5);
  b.strokeStyle = INK; b.lineWidth = 3; b.beginPath(); b.moveTo(x, 292); b.lineTo(x, 338); b.stroke();
  shape(b, poly([[x - 27, 292], [x - 9, 272], [x + 9, 272], [x + 27, 292]]), "#3a2f70", INK, 4.5); shape(b, ell(x, 267, 5), "#ffd36b", INK, 3);
}
function strasse(b, x0, x1, y1) {
  b.fillStyle = lin(b, FUSS, 780, [[0, "#4b3a86"], [0.4, "#3a2c73"], [1, "#1d1549"]]); b.fillRect(x0, FUSS, x1 - x0, y1 - FUSS);
  // Gehweg mit Bordstein
  b.fillStyle = lin(b, FUSS, 618, [[0, "#7a63b4"], [1, "#6852a3"]]); b.fillRect(x0, FUSS, x1 - x0, 24);
  b.strokeStyle = "rgba(24,14,70,.45)"; b.lineWidth = 2.5; b.beginPath(); for (let k = -34; k < 34; k++) { b.moveTo(k * 58, FUSS); b.lineTo(k * 60.5, 618); } b.stroke();
  b.fillStyle = "#9c86d2"; b.fillRect(x0, 617, x1 - x0, 5); b.fillStyle = "#3d2f78"; b.fillRect(x0, 622, x1 - x0, 7); b.fillStyle = INK; b.fillRect(x0, 628, x1 - x0, 3);
  // Kopfsteinpflaster, nach vorn größer
  const r = rng(5); let y = 632;
  for (let z = 0; y < y1 + 10; z++) {
    const h = 13 + z * 2.6, w = 34 + z * 6.4;
    for (let k = Math.floor(x0 / w) - 1; k * w < x1 + w; k++) {
      const x = (k + (z % 2) * 0.5) * w, q = r(); b.fillStyle = q < 0.3 ? "#4f3d8c" : q < 0.65 ? "#45347f" : "#3b2c72"; b.beginPath(); box(x + 1.6, y + 1.2, w - 3.2, h - 2.6, h * 0.42)(b); b.fill();
      b.fillStyle = `rgba(200,175,255,${0.08 + q * 0.12})`; b.beginPath(); b.ellipse(x + w / 2, y + h * 0.27, w * 0.33, h * 0.1, 0, 0, TAU); b.fill();
    }
    y += h;
  }
  b.fillStyle = lin(b, 632, 800, [[0, "rgba(16,8,50,0)"], [1, "rgba(16,8,50,.55)"]]); b.fillRect(x0, 632, x1 - x0, y1 - 632);
}

// ---------- Haus ----------
/** Vorderwand: unten schmal, oben ausladend, mit Bauch */
const wand = c => { c.moveTo(X0 + 16, FUSS + 4); c.quadraticCurveTo(X0 - 26, 430, X0 - 4, TRAUFE - 14); c.lineTo(X1 + 6, TRAUFE - 18); c.quadraticCurveTo(X1 + 24, 410, X1 - 14, FUSS + 4); c.closePath(); };
/** Dach: geschwungen, First hängt durch, Traufen zeigen nach oben */
const dachform = c => { c.moveTo(X0 - 56, TRAUFE - 4); c.quadraticCurveTo(X0 + 60, 196, X0 + 98, 118); c.quadraticCurveTo(XM - 10, 150, X1 - 112, 106); c.quadraticCurveTo(X1 - 66, 186, X1 + 58, TRAUFE - 14); c.quadraticCurveTo(X1 + 20, TRAUFE + 8, XM, TRAUFE + 6); c.quadraticCurveTo(X0 - 20, TRAUFE + 14, X0 - 56, TRAUFE - 4); c.closePath(); };
function hausbau(b, P, nr) {
  // Schatten auf der Straße, Seitenwand
  b.fillStyle = "rgba(14,6,46,.4)"; b.beginPath(); b.ellipse(XM + 20, FUSS + 12, 384, 17, 0, 0, TAU); b.fill();
  shape(b, c => { c.moveTo(X1 + 2, TRAUFE - 6); c.lineTo(X1 + 48, TRAUFE - 14); c.quadraticCurveTo(X1 + 52, 420, X1 + 24, FUSS - 10); c.lineTo(X1 - 18, FUSS + 4); c.closePath(); }, linX(b, X1, X1 + 44, [[0, shade(P.tief, -0.25)], [1, shade(P.tief, -0.5)]]), INK, 5);
  // Vorderwand: Putz, ein paar Ziegel, Gesimse je Etage; im Nachtlicht, warm wird sie erst mit den Fenstern
  shape(b, wand, lin(b, TRAUFE, FUSS, [[0, shade(P.wand, -0.16)], [1, shade(P.tief, -0.1)]]), INK, 5);
  inside(b, wand, () => {
    const r = rng(P.wand.charCodeAt(2) * 31 + 7), L = X0 - 24, B = X1 - X0 + 48;
    for (let i = 0; i < 84; i++) { const z = Math.floor(r(0, 26)), x = L + Math.floor(r(0, 29)) * 25 + (z % 2) * 12, y = TRAUFE + 14 + z * 15; b.fillStyle = r() < 0.55 ? "rgba(255,235,255,.07)" : "rgba(12,4,46,.13)"; b.beginPath(); box(x, y, 22, 12, 3)(b); b.fill(); }
    b.fillStyle = linX(b, L, L + B, [[0, "rgba(255,240,255,.10)"], [0.35, "rgba(255,240,255,0)"], [0.7, "rgba(10,4,44,0)"], [1, "rgba(10,4,44,.34)"]]); b.fillRect(L, TRAUFE - 20, B, FUSS - TRAUFE + 30);
    b.fillStyle = lin(b, TRAUFE + 6, TRAUFE + 60, [[0, "rgba(10,4,40,.62)"], [1, "rgba(10,4,40,0)"]]); b.fillRect(L, TRAUFE - 20, B, 82);   // Schatten des Dachs
  });
  for (let k = 0; k < 13; k++) for (const d of [-1, 1]) { const u = (k + 0.5) / 13, w = k % 2 ? 13 : 20, bauch = 4 * u * (1 - u) * 16, x = d < 0 ? X0 + 2 - bauch + u * 16 : X1 - 2 + bauch - u * 14; b.fillStyle = k % 2 ? P.rand : shade(P.rand, -0.14); b.globalAlpha = 0.42; b.beginPath(); box(d < 0 ? x : x - w, TRAUFE + 14 + k * 28, w, 24, 3)(b); b.fill(); b.globalAlpha = 1; }
  // Sockel mit Efeu
  shape(b, c => { c.moveTo(X0 + 4, FUSS - 18); c.lineTo(X1 - 4, FUSS - 21); c.lineTo(X1 + 4, FUSS + 6); c.lineTo(X0 - 4, FUSS + 6); c.closePath(); }, lin(b, FUSS - 20, FUSS + 6, [[0, shade(P.rand, -0.2)], [1, shade(P.tief, -0.1)]]), INK, 5); b.fillStyle = "rgba(255,255,255,.2)"; b.fillRect(X0 + 8, FUSS - 15, X1 - X0 - 18, 4);
  const r = rng(19); for (let i = 0; i < 46; i++) { const u = i / 46, x = X0 + 8 - 60 * u * (1 - u) + Math.sin(u * 9) * 8 + r(-9, 9), y = FUSS - 8 - u * 270 + r(-6, 6), k = 9 - u * 3.5; shape(b, c => { c.moveTo(x, y + k); c.quadraticCurveTo(x - k * 1.4, y - k * 0.2, x, y - k); c.quadraticCurveTo(x + k * 1.4, y - k * 0.2, x, y + k); }, i % 3 ? "#2f7a5c" : "#46a06c", "#0d2f3a", 2.2); }
  // Fenster: Vordach, Rahmen, Vorhang an der Wand, Fensterbank. Auch geschlossen sind es Fenster, keine Scheiben an einer Wand
  for (let i = 0; i < N; i++) {
    const [x, y] = ort(i); b.save(); b.translate(x, y); b.scale(FORM, FORM); b.rotate(((i * 5) % 7 - 3) * 0.008);
    for (const d of [-1, 1]) vorhang(b, d, "#54305f", "#3a2350");
    shape(b, ell(0, 0, 59), linX(b, -59, 59, [[0, shade(P.rand, 0.05)], [1, shade(P.rand, -0.32)]]), INK, 4.5); shape(b, ell(0, 0, 53.5), "#2a1230", INK, 4);
    shape(b, c => { c.arc(0, 0, 69, -Math.PI * 0.84, -Math.PI * 0.16); c.quadraticCurveTo(52, -26, 47, -25); c.arc(0, 0, 53, -Math.PI * 0.16, -Math.PI * 0.84, true); c.quadraticCurveTo(-52, -26, -60, -33); c.closePath(); }, lin(b, -68, -30, [[0, shade(P.dach, -0.02)], [1, shade(P.dach, -0.38)]]), INK, 4);
    b.restore();
  }
  dach(b, P, nr);
}
/** Vorhang neben dem Fenster, vom Band gerafft */
function vorhang(b, d, hell, tief) {
  shape(b, c => { c.moveTo(d * 40, -48); c.lineTo(d * 78, -46); c.quadraticCurveTo(d * 80, -8, d * 68, 8); c.quadraticCurveTo(d * 82, 26, d * 80, 48); c.lineTo(d * 44, 48); c.closePath(); }, hell, INK, 4);
  b.strokeStyle = tief; b.lineWidth = 3; b.beginPath(); for (const x of [62, 70]) { b.moveTo(d * x, -43); b.quadraticCurveTo(d * (x + 2), -10, d * 64, 6); b.quadraticCurveTo(d * (x + 2), 24, d * (x + 1), 45); } b.stroke();
}
function dach(b, P, nr) {
  // Schornstein, schief
  shape(b, poly([[262, 150], [252, 66], [296, 58], [304, 160]]), linX(b, 254, 304, [[0, "#b75a64"], [1, "#7c3552"]]), INK, 5); shape(b, poly([[244, 72], [241, 54], [302, 43], [305, 61]]), "#d9808a", INK, 5);
  b.fillStyle = "rgba(60,10,40,.4)"; for (const [x, y] of [[260, 80], [278, 92], [262, 104]]) b.fillRect(x, y, 15, 7);
  shape(b, c => { c.moveTo(X1 + 46, TRAUFE - 10); c.lineTo(X1 + 84, TRAUFE - 30); c.quadraticCurveTo(X1 - 20, 184, X1 - 84, 100); c.lineTo(X1 - 114, 106); c.closePath(); }, shade(P.dach, -0.42), INK, 5);
  shape(b, dachform, lin(b, 124, TRAUFE, [[0, shade(P.dach, 0.06)], [1, shade(P.dach, -0.22)]]), INK, 5);
  inside(b, dachform, () => {
    for (let z = 0; z < 7; z++) for (let x = X0 - 70 + (z % 2) * 15; x < X1 + 70; x += 30) { const y = 112 + z * 18 + 18 * (1 - ((x - XM) / 336) ** 2); b.beginPath(); b.moveTo(x, y - 6); b.lineTo(x, y + 3); b.arc(x + 15, y + 3, 15, Math.PI, 0, true); b.lineTo(x + 30, y - 6); b.strokeStyle = "rgba(8,10,60,.42)"; b.lineWidth = 3.4; b.stroke(); b.fillStyle = "rgba(255,255,255,.08)"; b.beginPath(); b.ellipse(x + 15, y + 6, 9, 5, 0, 0, TAU); b.fill(); }
    b.strokeStyle = "rgba(255,240,255,.2)"; b.lineWidth = 10; b.beginPath(); b.moveTo(X0 + 98, 128); b.quadraticCurveTo(X0 + 62, 200, X0 - 40, TRAUFE - 2); b.stroke();
  });
  b.lineCap = "round"; for (const [col, w] of [[INK, 20], [P.first, 12]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.moveTo(X0 + 92, 117); b.quadraticCurveTo(XM - 10, 151, X1 - 106, 105); b.stroke(); }
  // Dachkante, an den Enden hochgezogen
  for (const [col, w] of [[INK, 24], [shade(P.first, -0.12), 15]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.moveTo(X0 - 54, TRAUFE - 8); b.quadraticCurveTo(X0 - 20, TRAUFE + 12, XM, TRAUFE + 4); b.quadraticCurveTo(X1 + 20, TRAUFE + 6, X1 + 56, TRAUFE - 18); b.stroke(); }
  b.strokeStyle = "rgba(255,255,255,.4)"; b.lineWidth = 3; b.beginPath(); b.moveTo(X0 - 50, TRAUFE - 11); b.quadraticCurveTo(X0 - 20, TRAUFE + 8, XM, TRAUFE); b.stroke();
  // Gauben: Rahmen und Dächlein, die Augen kommen je Bild dazu
  for (const [k, [x, y, q]] of AUGEN.entries()) { const d = k ? 1 : -1; shape(b, ell(x, y, q + 7), shade(P.rand, nr % 2 ? 0.1 : 0), INK, 4.5); shape(b, c => { c.moveTo(x - q - 16, y - 3 + d * 5); c.quadraticCurveTo(x - 6, y - q - 26 - d * 3, x + q + 16, y - 3 - d * 5); c.quadraticCurveTo(x, y - q - 12, x - q - 16, y - 3 + d * 5); c.closePath(); }, P.first, INK, 4); }
}
/** Das Haus schläft selbst: Augen in den Gauben, je Etage gehen sie weiter auf, beim Fest lachen sie */
function augen(c, n, fest, e) {
  const auf = fest ? 1 : [0, 0.5, 0.75, 1][n >> 2], blinzelt = !e.calm && auf > 0 && (e.t * 0.8) % 3.7 < 0.13;
  for (const [x, y, q] of AUGEN) {
    const a = Math.atan2(e.by - y, e.bx - x);
    blit(c, layer("weckdashaus-auge" + (auf > 0) + fest, -32, -32, 32, 32, b => shape(b, ell(0, 0, q), auf > 0 ? lin(b, -q, q, [[0, "#fff6cf"], [1, "#ffcf6e"]]) : "#5a4a94", INK, 4)), x, y);
    c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 5.5;
    if (fest || !auf || blinzelt) { c.beginPath(); if (fest) c.arc(x, y + 9, 13, Math.PI * 1.12, Math.PI * 1.88); else c.arc(x, y - 8, 15, Math.PI * 0.14, Math.PI * 0.86); c.stroke(); continue; }
    c.fillStyle = INK; c.beginPath(); c.arc(x + Math.cos(a) * 8, y + 3 + Math.sin(a) * 7, 10.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + Math.cos(a) * 8 - 3.5, y - 1 + Math.sin(a) * 7, 3.4, 0, TAU); c.fill();
    if (auf < 1) { const h = y - q + 2 * q * (1 - auf); shape(c, b => { const w = Math.acos((y - h) / q); b.arc(x, y, q, -Math.PI / 2 - w, -Math.PI / 2 + w); b.closePath(); }, e.P.first, INK, 4); }   // müdes Lid
  }
}

// ---------- Fenster ----------
/** Geschlossener Laden: Zielscheibe aus zwei Flügeln. Nur der goldene leuchtet, die anderen liegen im Nachtlicht */
function laden(b, gold) {
  const [hell, stark, tief] = gold ? ["#fff6c9", "#ffb81f", "#e08a00"] : ["#a79ccf", "#a83a6c", "#4a3275"];
  shape(b, ell(0, 0, 53), hell, INK, 4.5);
  for (const [r, col] of [[42, stark], [28.5, hell], [15, stark]]) { b.fillStyle = col; b.beginPath(); b.arc(0, 0, r, 0, TAU); b.fill(); }
  inside(b, ell(0, 0, 51), () => {
    b.strokeStyle = gold ? "rgba(60,10,50,.13)" : "rgba(30,10,60,.24)"; b.lineWidth = 2.5; b.beginPath(); for (const x of [-34, -17, 17, 34]) { b.moveTo(x, -54); b.lineTo(x, 54); } b.stroke();
    b.fillStyle = gold ? "rgba(40,6,60,.17)" : "rgba(24,8,70,.34)"; b.beginPath(); b.arc(0, 0, 54, 0, TAU); b.arc(-7, -9, 54, 0, TAU, true); b.fill();
    if (!gold) { b.fillStyle = lin(b, -54, 54, [[0, "rgba(24,10,80,.42)"], [0.45, "rgba(24,10,80,.05)"], [1, "rgba(24,10,80,.3)"]]); b.fillRect(-54, -54, 108, 108); }
    b.fillStyle = `rgba(255,255,255,${gold ? 0.55 : 0.2})`; b.beginPath(); b.ellipse(-25, -35, 13, 5, -0.7, 0, TAU); b.fill();
  });
  b.strokeStyle = INK; b.lineWidth = 3.6; b.beginPath(); b.moveTo(0, -52); b.lineTo(0, 52); b.stroke();
  for (const d of [-1, 1]) for (const y of [-26, 26]) shape(b, box(d * 47 - 7, y - 4, 14, 8, 3), tief, INK, 2.6);
  if (gold) shape(b, star(0, 1, 21, 9.5), "#fffbe0", INK, 3.6);
}
/** Zimmer hinter dem Fenster: Laibung, Tapete, Lampe */
function zimmer(b, n) {
  const [mitte, rand] = LICHT[n], g = b.createRadialGradient(0, -14, 6, 0, 0, 54); g.addColorStop(0, mitte); g.addColorStop(1, rand);
  shape(b, ell(0, 0, 53), g, null);
  inside(b, ell(0, 0, 53), () => {
    b.fillStyle = "rgba(120,40,30,.10)"; if (n % 2) for (let x = -52; x < 54; x += 17) b.fillRect(x, -54, 7, 108); else for (let k = 0; k < 40; k++) { b.beginPath(); b.arc(-54 + (k % 8) * 15 + (k >> 3) % 2 * 7, -46 + (k >> 3) * 21, 2.6, 0, TAU); b.fill(); }
    b.fillStyle = "rgba(48,10,50,.34)"; b.beginPath(); b.arc(0, 0, 56, 0, TAU); b.arc(5, 8, 51, 0, TAU, true); b.fill();   // Tiefe der Laibung
  });
  shape(b, ell(0, 0, 53), null, INK, 4.5);
}
/** Fensterbank vor dem Kinn; art: ohne, Blumen, Decke */
function bank(b, art, P) {
  if (art === 1) for (const [x, col] of [[-27, "#ff7fa8"], [-15, "#ffd36b"], [15, "#ff9f6b"], [27, "#ff7fa8"]]) { shape(b, ell(x, 43, 5.4), col, INK, 2.4); b.fillStyle = "#fff6d8"; b.beginPath(); b.arc(x, 43, 1.8, 0, TAU); b.fill(); }
  shape(b, box(-43, 46, 86, 13, 5), linX(b, -43, 43, [[0, shade(P.rand, 0.5)], [1, shade(P.rand, 0.1)]]), INK, 4); b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(-37, 49, 70, 3);
  if (art === 2) { shape(b, c => { c.moveTo(-24, 48); c.lineTo(24, 48); c.lineTo(24, 66); for (let k = 0; k < 4; k++) c.quadraticCurveTo(18 - k * 12, 75, 12 - k * 12, 66); c.closePath(); }, "#ff6f7f", INK, 3.4); b.fillStyle = "rgba(255,250,235,.85)"; for (const x of [-13, 0, 13]) { b.beginPath(); b.arc(x, 59, 3, 0, TAU); b.fill(); } }
}
/** Fensterbank i des Hauses nr, im Nachtlicht dunkler */
const bildBank = (i, nr, pal, P, nacht) => { const art = (i * 7 + nr) % 3; return layer(`weckdashaus-bank${art}${pal}${nacht}`, -48, 34, 48, 78, b => { bank(b, art, P); if (nacht) { b.globalCompositeOperation = "source-atop"; b.fillStyle = "rgba(38,18,96,.5)"; b.fillRect(-48, 34, 96, 44); } }); };
const bildLaden = gold => layer("weckdashaus-laden" + (gold ? 1 : 0), -60, -60, 60, 60, b => laden(b, gold));
/**
 * Bewohner ohne den weißen Rand: den hat nur der Spieler. Die Maske je Kopf ist sein Umriss, ringsum 5,2 schmaler: mehrfach mit
 * sich selbst, leicht verschoben, geschnitten. Im ruhenden Vorschaubild ohne Zwischenspeicher bleibt der Rand stehen
 */
const DUENN = 5.2 / 2.4, SCHNITT = [[1, 0], [0, 1], [0.7, 0.7], [-0.7, 0.7]].flatMap(([x, y]) => [[x, y], [-x, -y]]), KOPFMASS = [-76, -82, 76, 62];
const maske = id => layer("weckdashaus-maske-" + id, ...KOPFMASS, b => {
  drawHead(b, id, 0, 0, 41, { dir: 1, t: 0 }); const s = b.getTransform().a * DUENN;
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = "destination-in"; for (const [x, y] of SCHNITT) b.drawImage(b.canvas, x * s, y * s);
});
const bildKopf = (id, blick, mood, zu, still) => layer(`weckdashaus-kopf-${id}${blick}${mood}${zu ? "z" : ""}`, ...KOPFMASS, b => {
  drawHead(b, id, 0, 0, 41, { dir: 1, look: blick * TAU / 8, mood, blink: zu, t: 0 }); if (!still) { b.globalCompositeOperation = "destination-in"; blit(b, maske(id)); }
});
/** Ein Flügel, um sein Scharnier gedreht: k 1 zu, 0 quer, -0,46 ganz aufgeklappt an der Wand (innen mit Lamellen) */
function fluegel(c, l, d, k) {
  c.save(); c.translate(d * 53, 0); c.scale(k, 1);
  if (k > 0) { c.beginPath(); c.rect(d > 0 ? -53 : 0, -60, 53, 120); c.clip(); c.translate(-d * 53, 0); blit(c, l); if (k < 0.98) { c.fillStyle = `rgba(30,4,50,${0.45 * (1 - k)})`; c.beginPath(); c.arc(0, 0, 53, 0, TAU); c.fill(); } }
  else {
    const p = q => { q.moveTo(d * 2, -52); q.quadraticCurveTo(-d * 62, -40, -d * 62, 0); q.quadraticCurveTo(-d * 62, 40, d * 2, 52); q.closePath(); };
    shape(c, p, "#b23a5c", INK, 6); inside(c, p, () => { for (let y = -40; y < 44; y += 12) { c.fillStyle = "#7d2149"; c.fillRect(-60, y + 6, 120, 4); c.fillStyle = "rgba(255,190,170,.35)"; c.fillRect(-60, y, 120, 3); } });
  }
  c.restore();
}
/** Ein Fenster. seit: Sekunden seit dem Treffer, e: Hausstand { wer, P, fest, t, calm, blickX, blickY, hoch } */
function fenster(c, i, offen, warten, gold, seit, e) {
  const [x, y] = ort(i), l = bildLaden(gold), n = (i * 5 + e.haus) % 4;
  c.save(); c.translate(x, y); c.scale(FORM, FORM); const bankBild = nacht => blit(c, bildBank(i, e.haus, e.pal, e.P, nacht));
  if (!offen && !warten) { const art = (i * 7 + e.haus) % 3; blit(c, layer(`weckdashaus-zu${art}${e.pal}${gold}`, -60, -60, 60, 78, b => { laden(b, gold); blit(b, bildBank(i, e.haus, e.pal, e.P, !gold)); })); c.restore(); return; }
  if (warten) {   // Laden wartet, bis der Ball weg ist
    shape(c, ell(0, 0, 53), "#3b2350", INK, 4.5); for (const d of [-1, 1]) fluegel(c, l, d, 0.3);
    bankBild(true); c.restore(); return;
  }
  const auf = e.calm ? 1 : clamp(seit / 0.2, 0, 1), k = auf < 1 ? 1 - 1.46 * eo(auf) : -0.46 - (seit < 0.75 ? Math.sin((seit - 0.2) * 24) * 0.1 * (1 - (seit - 0.2) / 0.55) : 0);
  // Licht schießt heraus: runder goldener Stern hinter dem Rahmen, nur an diesem Fenster
  if (seit < 0.55 && !e.calm) { const u = eo(seit / 0.22); c.globalAlpha = clamp((0.55 - seit) / 0.2, 0, 1); shape(c, star(0, 0, 66 + 16 * u, 58 + 10 * u, 16, seit * 0.6), "#ffc928", INK, 4); shape(c, star(0, 0, 60 + 12 * u, 54 + 8 * u, 16, seit * 0.6), "#fff1a6", null); c.globalAlpha = 1; }
  const ruht = seit > 0.75 || e.calm;
  if (!ruht) for (const d of [-1, 1]) if (k <= 0) fluegel(c, l, d, k);
  blit(c, layer("weckdashaus-raum" + n + ruht, -88, -60, 88, 60, b => { if (ruht) for (const d of [-1, 1]) fluegel(b, null, d, -0.46); zimmer(b, n); }));
  // Kopf: ploppt mit Überschwung hoch, blinzelt, schaut dann dem Ball nach
  const hoch = e.calm ? 1 : back((seit - 0.1) / 0.34), froh = e.fest || (seit > 0.35 && seit < 1.5), blinzelt = seit < 0.34 || (e.t * 0.9 + i * 1.37) % 4.3 < 0.14;
  const takt = e.calm ? 0 : Math.sin(e.t * TAU + (i % 2) * Math.PI), hopp = e.fest && !e.calm ? Math.abs(Math.sin(e.t * 7 + (i % 3) * 1.05)) * 25 : Math.max(0, takt) * 2.5 + e.hoch[i >> 2] * Math.abs(Math.sin(e.t * 9 + i)) * 8;
  const bl = Math.round(Math.atan2(e.by - y, e.bx - x) / TAU * 8 + 8) % 8, kopf = bildKopf(e.wer[i], froh || blinzelt ? 0 : bl, froh ? "happy" : "", !froh && blinzelt, e.still), kopfY = 8 + (1 - hoch) * 86 - hopp;
  if (hoch < 0.99) { c.save(); c.beginPath(); c.arc(0, 0, 51, 0, Math.PI); c.lineTo(-51, -90); c.lineTo(51, -90); c.clip(); blit(c, kopf, 0, kopfY); c.restore(); }
  else { c.save(); c.translate(0, kopfY); if (!e.calm) c.rotate(takt * (e.fest ? 0.13 : 0.045)); blit(c, kopf); c.restore(); }
  bankBild(false);
  for (const d of [-1, 1]) if (k > 0) fluegel(c, l, d, k);
  c.restore();
}
/** Alles Licht der Fenster in maske: ein kleines Bild je Stand; frisch geöffnete blenden einzeln ein */
function licht(c, z, offen, name, [x0, y0, x1, y1], alpha, eins) {
  let fertig = 0; for (let i = 0; i < N; i++) if (bit(offen, i)) { const k = smooth(z.seit[i] / 0.35); if (k < 1) { c.globalAlpha = alpha * k; eins(c, i); } else fertig |= 1 << i; }
  c.globalAlpha = alpha; if (fertig) blit(c, layer(`weckdashaus-${name}${fertig}`, x0, y0, x1, y1, b => { b.globalCompositeOperation = "lighter"; for (let i = 0; i < N; i++) if (bit(fertig, i)) eins(b, i); }, 0.25));
}
const lampe = () => layer("weckdashaus-schein", -150, -150, 150, 150, b => { const g = b.createRadialGradient(0, 0, 46, 0, 0, 148); for (const [o, a] of [[0, 0.66], [0.35, 0.34], [0.7, 0.09], [1, 0]]) g.addColorStop(o, `rgba(255,150,10,${a})`); b.fillStyle = g; b.beginPath(); b.arc(0, 0, 148, 0, TAU); b.fill(); }, 0.5);
const fleck = n => layer("weckdashaus-fleck" + n, -110, -30, 110, 30, b => { b.save(); b.scale(1, 0.25); const g = b.createRadialGradient(0, 0, 0, 0, 0, 108); for (const [o, a] of [[0, 0.8], [0.45, 0.5], [0.8, 0.14], [1, 0]]) g.addColorStop(o, `rgba(${LICHT[n][2]},${a})`); b.fillStyle = g; b.beginPath(); b.arc(0, 0, 108, 0, TAU); b.fill(); b.restore(); }, 0.5);

const hausEbene = pal => layer("weckdashaus-haus" + pal, X0 - 72, 34, X1 + 92, FUSS + 34, b => hausbau(b, HAEUSER[pal], pal));
/** Haus um seinen Fuß neigen und stauchen */
const kippe = (c, neig, hoch, breit = 2 - hoch, dy = 0) => { c.translate(XM, FUSS + dy); c.transform(breit, 0, neig, hoch, 0, 0); c.translate(-XM, -FUSS); };
/** Ganzes Haus: z Stand, v = { haus, offen, fest, ich, neig, stauch } */
function haus(c, s, z, v) {
  const pal = (v.haus - 1) % HAEUSER.length, P = HAEUSER[pal], { calm, t } = s, bp = s.view?.b || { x: W * 0.3, y: 300 }, wer = leute(z.saat, v.haus, v.ich), n = zaehle(v.offen);
  const reihe = r => { const alle = ((v.offen >> r * 4) & 15) === 15; return alle && !calm ? clamp(1 - Math.min(...z.seit.slice(r * 4, r * 4 + 4)) / 1.1, 0, 1) : 0; };
  const e = { P, pal, wer, haus: v.haus, fest: v.fest, t, calm, still: s.still, bx: bp.x - W / 2, by: bp.y, hoch: [reihe(0), reihe(1), reihe(2)] };
  if (v.fest) strahlen(c, s, z);
  c.save();
  if (v.neig !== undefined) kippe(c, v.neig, v.stauch);
  else if (v.fest && !calm) { const h = Math.abs(Math.sin(t * 7)); kippe(c, Math.sin(t * 7) * 0.014, 1 - 0.03 * (1 - h), 1 + 0.018 * (1 - h), -h * 12); }
  else if (!calm) { const h = Math.min(...z.seit), k = h < 0.7 ? Math.exp(-5 * h) : 0; kippe(c, Math.sin(h * 24) * 0.02 * k, 1 + 0.006 * Math.sin(t * 1.3) * (1 - n / N) - 0.022 * Math.cos(h * 24) * k); }   // atmet im Schlaf, wippt nach einem Treffer
  blit(c, hausEbene(pal));
  if (s.fein) { c.save(); c.globalCompositeOperation = "lighter"; licht(c, z, v.offen, "schein", [X0 - 66, 118, X1 + 66, 664], 0.7, (b, i) => blit(b, lampe(), ...ort(i))); c.restore(); }
  const eng = v.eng && n ? 0.5 + (calm ? 0 : 0.2 * Math.sin(t * TAU - 1.6)) : 0, warm = Math.max(eng, s.fein ? 0 : 0.5 * n / N);   // niedrige Grafik: ein Schein für die ganze Wand; Endspurt: alles wird wärmer
  if (warm) { c.globalAlpha = warm; blit(c, layer("weckdashaus-wand", X0, TRAUFE + 12, X1, FUSS - 20, b => { b.fillStyle = lin(b, TRAUFE, FUSS, [[0, "rgba(255,150,70,.5)"], [0.5, "rgba(255,160,80,.9)"], [1, "rgba(255,140,80,.6)"]]); b.fillRect(X0, TRAUFE, X1 - X0, FUSS - TRAUFE); }, 0.25)); c.globalAlpha = 1; }
  augen(c, n, v.fest, e); katze(c, s, v.fest);
  for (let i = 0; i < N; i++) {
    const gold = i === v.gold && !bit(v.offen, i);
    if (gold && !bit(v.zu, i)) goldschein(c, i, z, s);
    fenster(c, i, bit(v.offen, i), bit(v.zu, i), gold, z.seit[i], e);
  }
  girlande(c, n, v.fest, s);
  c.restore();
}
/** Fest: goldener Strahlenkranz hinter dem Haus */
function strahlen(c, s, z) {
  c.save(); c.globalAlpha = smooth((FEST - z.fest) / 0.3) * smooth((z.fest - UMZUG) / 0.25); c.beginPath(); c.rect(-2000, -800, 4000, 800 + FUSS); c.clip(); c.translate(XM, 350); c.rotate(s.calm ? 0 : s.t * 0.22);
  blit(c, layer("weckdashaus-strahlen", -860, -860, 860, 860, b => {
    const g = b.createRadialGradient(0, 0, 200, 0, 0, 855); for (const [o, a] of [[0, 0.95], [0.5, 0.72], [1, 0]]) g.addColorStop(o, `rgba(255,${190 + 20 * a},60,${a})`);
    b.fillStyle = g; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; b.beginPath(); b.moveTo(0, 0); b.arc(0, 0, 856, a, a + TAU / 28); b.fill(); } glow(b, 0, 0, 700, "255,196,70", 0.8);
  }, 0.5));
  c.restore();
}
function goldschein(c, i, z, s) {
  const [x, y] = ort(i), p = s.calm ? 0.6 : 0.5 + 0.5 * Math.sin(s.t * 5);
  c.globalAlpha = 0.65 + 0.35 * p; blit(c, layer("weckdashaus-goldschein", -106, -106, 106, 106, b => glow(b, 0, 0, 104, "255,201,60", 0.9), 0.5), x, y); c.globalAlpha = 1;
  // Ring: so lange bleibt er golden
  c.lineCap = "round"; c.lineWidth = 11; c.strokeStyle = INK; c.beginPath(); c.arc(x, y, 57, 0, TAU); c.stroke();
  c.lineWidth = 6; c.strokeStyle = "#ffe14d"; c.beginPath(); c.arc(x, y, 57, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(z.goldT / GOLD_ZEIT, 0.02, 1)); c.stroke();
}
const BIRNE = ["#ffd36b", "#ff8f6b", "#ffe9a8", "#ff9fb8"];
/** Lichterkette unter dem Dach: eine Birne je wachem Fenster */
function girlande(c, n, fest, s) {
  const px = i => X0 + 14 + i * (X1 - X0 - 28) / 11, py = i => TRAUFE + 15 + Math.sin(i / 11 * Math.PI * 4) ** 2 * 5 - Math.abs(i - 5.5);
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 12; i++) (i ? c.lineTo(px(i), py(i) - 5) : c.moveTo(px(i), py(i) - 5)); c.stroke();
  for (let i = 0; i < 12; i++) { const an = i < n, g = fest && !s.calm ? 1.25 + 0.3 * Math.sin(s.t * 7 + i * 2.1) : 1; c.save(); c.translate(px(i), py(i)); c.scale(g, g); blit(c, layer("weckdashaus-birne" + (an ? i % 4 : "aus"), -20, -20, 20, 20, b => { if (an) glow(b, 0, 0, 19, "255,214,120", 0.6); shape(b, ell(0, 0, 5.2, 6.4), an ? BIRNE[i % 4] : "#3a2a5e", INK, 2.6); })); c.restore(); }
}

// ---------- Leben auf der Straße ----------
const MOND = [672, 262];
const mondschein = c => blit(c, layer("weckdashaus-mondschein", -192, -192, 192, 192, b => glow(b, 0, 0, 190, "220,190,190", 0.5), 0.25), ...MOND);
function mond(c, s, n, fest) {
  const [x, y] = MOND, r = 66, wach = fest ? 1 : n >= 8 ? 0.5 : 0, atem = s.calm ? 0 : Math.sin(s.t * 1.1) * 1.5, t = s.t;
  c.save(); c.translate(x, y + atem - (fest && !s.calm ? Math.abs(Math.sin(t * 7)) * 8 : 0)); c.scale(0.8, 0.8);
  // Schläft er, hängt er matt im Dunst: der helle Ball muss davor zu sehen sein
  blit(c, layer("weckdashaus-mond" + fest, -74, -74, 74, 74, b => {
    shape(b, ell(0, 0, r), fest ? "#f4dc9e" : "#a893ad", fest ? INK : "#2a1a5c", 5);
    inside(b, ell(0, 0, r - 2), () => { b.fillStyle = "rgba(180,110,90,.32)"; b.beginPath(); b.arc(0, 0, r + 4, 0, TAU); b.arc(-14, -13, r, 0, TAU, true); b.fill(); for (const [a, q, w] of [[-36, -34, 11], [40, -30, 8], [44, 26, 12], [-44, 30, 7], [6, 50, 9]]) { b.fillStyle = "rgba(176,116,86,.38)"; b.beginPath(); b.arc(a, q, w, 0, TAU); b.fill(); b.fillStyle = "rgba(255,248,214,.5)"; b.beginPath(); b.arc(a + 2, q + 2.4, w * 0.78, 0, TAU); b.fill(); } });
  }));
  const bp = s.view?.b, a = bp ? Math.atan2(bp.y - y, bp.x - W / 2 - x) : Math.PI;
  c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 5;
  [-22, 20].forEach((dx, k) => {
    if (wach > k * 0.5 && !(fest && k)) { shape(c, ell(dx, -9, 12, 14), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(dx + Math.cos(a) * 5, -9 + Math.sin(a) * 6, 6, 0, TAU); c.fill(); }
    else { c.beginPath(); if (fest) c.arc(dx, -4, 10, Math.PI * 1.1, Math.PI * 1.9); else c.arc(dx, -12, 10, Math.PI * 0.12, Math.PI * 0.88); c.stroke(); }
  });
  if (fest) shape(c, q => { q.moveTo(-17, 15); q.quadraticCurveTo(0, 48, 17, 15); q.closePath(); }, "#8a2b45", INK, 4); else shape(c, ell(-1, 24, 5 + wach * 3, wach ? 8 : 4 + (s.calm ? 0 : Math.sin(t * 1.1) * 1.4)), "#8a2b45", INK, 3.6);
  c.fillStyle = "rgba(255,120,120,.35)"; for (const dx of [-38, 36]) { c.beginPath(); c.arc(dx, 13, 9, 0, TAU); c.fill(); }
  // Schlafmütze
  if (!fest) blit(c, layer("weckdashaus-muetze", -68, -92, 90, -10, b => { shape(b, q => { q.moveTo(-54, -34); q.quadraticCurveTo(-26, -98, 38, -78); q.quadraticCurveTo(74, -66, 74, -30); q.quadraticCurveTo(58, -48, 46, -46); q.quadraticCurveTo(0, -66, -54, -34); q.closePath(); }, "#4e7be0", INK, 4.5); shape(b, box(-60, -44, 104, 14, 7), "#fff3e0", INK, 4); shape(b, ell(74, -26, 9), "#fff3e0", INK, 4); }), 0, atem * 0.5);
  c.restore();
}
/** Katze auf dem Dach: schaut dem Ball nach, beim Fest tanzt sie */
function katze(c, s, fest) {
  const x = 344, y = 204, t = s.calm ? 0 : s.t, bp = s.view?.b, a = bp ? Math.atan2(bp.y - y + 80, bp.x - W / 2 - x) : Math.PI, wipp = fest ? Math.abs(Math.sin(t * 7)) * 10 : 0, F = "#1d1444";
  c.save(); c.translate(x, y - wipp); c.scale(0.86, 0.86); c.lineCap = c.lineJoin = "round";
  const sw = Math.sin(t * 1.8) * 12; const schwanz = () => { c.beginPath(); c.moveTo(22, -8); c.bezierCurveTo(58, -2, 60 + sw * 0.3, -34, 46 + sw, -58); }; schwanz(); c.strokeStyle = INK; c.lineWidth = 17; c.stroke(); schwanz(); c.strokeStyle = F; c.lineWidth = 9; c.stroke();
  blit(c, layer("weckdashaus-katze", -32, -64, 34, 8, b => { shape(b, q => { q.moveTo(-25, 2); q.quadraticCurveTo(-28, -50, 0, -58); q.quadraticCurveTo(28, -50, 28, 2); q.closePath(); }, F, INK, 4.5); b.strokeStyle = "rgba(180,150,255,.4)"; b.lineWidth = 3.5; b.beginPath(); b.moveTo(-20, -8); b.quadraticCurveTo(-20, -40, -6, -50); b.stroke(); }));
  c.translate(Math.cos(a) * 4, -68 + Math.sin(a) * 3); c.rotate(fest ? Math.sin(t * 7) * 0.16 : Math.cos(a) * Math.sin(a) * 0.1);
  shape(c, q => { q.moveTo(-29, -2); q.lineTo(-27, -40); q.lineTo(-9, -23); q.lineTo(9, -23); q.lineTo(27, -40); q.lineTo(29, -2); q.quadraticCurveTo(26, 22, 0, 22); q.quadraticCurveTo(-26, 22, -29, -2); q.closePath(); }, F, INK, 4.5);
  c.fillStyle = "#ff8fae"; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 23, -30); c.lineTo(d * 22, -17); c.lineTo(d * 13, -21); c.fill(); }
  for (const d of [-1, 1]) if (fest) { c.strokeStyle = "#ffe14d"; c.lineWidth = 4; c.beginPath(); c.arc(d * 12, 1, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else { shape(c, ell(d * 12, -1, 8.5, 9), "#ffe14d", INK, 2.5); c.fillStyle = INK; c.beginPath(); c.ellipse(d * 12 + Math.cos(a) * 3.4, -1 + Math.sin(a) * 3.4, 3, 5.4, 0, 0, TAU); c.fill(); }
  shape(c, poly([[-3.5, 8], [3.5, 8], [0, 12]]), "#ff8fae", null); c.strokeStyle = "rgba(220,200,255,.55)"; c.lineWidth = 2; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 14, 11); c.lineTo(d * 33, 8); c.moveTo(d * 14, 14); c.lineTo(d * 32, 17); } c.stroke();
  c.restore();
}
/** Große Z steigen aus zwei bis drei schlafenden Fenstern auf, zeitversetzt */
function schnarchen(c, z, v, s) {
  let da = 0; const zahl = Math.min(3, Math.ceil((N - zaehle(v.offen)) / 3));
  const Z = layer("weckdashaus-z", -32, -34, 32, 34, b => { b.textAlign = "center"; b.textBaseline = "middle"; text(b, "Z", 0, 0, 50, "#f2f6ff", 13); });
  for (let k = 0; k < N && da < zahl; k++) {
    const t = s.calm ? 0.55 : s.t / 3.6 + da / 3, runde = Math.floor(t), i = [4, 2, 11, 8, 6, 3, 1, 10, 7, 0, 9, 5][(k + (s.calm ? 0 : runde * 3)) % N]; if (bit(v.offen | v.zu, i) || i === v.gold) continue; da++;
    const [x, y] = ort(i); for (let q = 0; q < 3; q++) { const u = clamp((t - runde) * 1.6 - q * 0.26, 0, 1); if (u <= 0 || u >= 1) continue; const X = x + 22 + u * 58 + Math.sin(u * 6 + q) * 7, Y = y - 6 - u * 118; c.globalAlpha = Math.min(1, u * 6, (1 - u) * 4); const g = 0.5 + u * 0.5; c.save(); c.translate(X, Y); c.rotate(0.18 * Math.sin(u * 5 + q)); c.scale(g, g); blit(c, Z); c.restore(); }
  }
  c.globalAlpha = 1;
}
const NOTE = ["#7ff0d0", "#ff9fd0", "#ffe14d", "#8fd0ff"];
function note(c, x, y, k, n, a) {
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(-0.12); c.globalAlpha = a;
  blit(c, layer("weckdashaus-note" + n, -24, -26, 26, 24, b => { const p = q => { q.moveTo(-4, 12); q.ellipse(-10, 12, 7.5, 5.6, -0.3, 0, TAU); q.moveTo(18, 8); q.ellipse(11, 8, 7.5, 5.6, -0.3, 0, TAU); q.moveTo(-3, 11); q.lineTo(-3, -16); q.lineTo(18, -20); q.lineTo(18, 7); q.lineTo(14, 7); q.lineTo(14, -10); q.lineTo(1, -7.5); q.lineTo(1, 11); q.closePath(); }; shape(b, p, null, INK, 7); shape(b, p, NOTE[n], null); }));
  c.restore();
}
/** Noten steigen aus dem Haus, je Etage mehr */
function musik(c, n, fest, s) {
  if (s.calm) return; const m = fest ? 8 : n >> 2;
  for (let i = 0; i < m * 2; i++) { const u = (s.t * (0.22 + (i % 3) * 0.03) + i * 0.37) % 1, d = i % 2 ? 1 : -1; note(c, XM + d * (392 + u * 58) + Math.sin(u * 9 + i) * 12, 430 - (i % 3) * 70 - u * 150, 0.85 + (i % 3) * 0.12, i % 4, Math.sin(u * Math.PI)); }
}
/** Konfetti aus allen Fenstern; g: Sekunden seit dem Fest-Beginn */
function konfetti(c, g, s) {
  const r = rng(77), m = s.fein ? 96 : 40; if (s.calm) return;
  for (let i = 0; i < m; i++) {
    const [x, y] = ort(i % N), vx = r(-250, 250), vy = r(-560, -170), dreh = r(-9, 9), g0 = g - r(0, 0.45), col = ["#ff3b56", "#ffe14d", "#7ff0d0", "#8fd0ff", "#ff9fd0"][i % 5]; if (g0 < 0) continue;
    const X = x + vx * g0 * (1 - g0 * 0.16), Y = y + vy * g0 + 430 * g0 * g0; if (Y > 700) continue;
    c.save(); c.translate(X, Y); c.rotate(dreh * g0); c.scale(1, Math.cos(g0 * 8 + i)); c.fillStyle = col; c.fillRect(-7, -4.5, 14, 9); c.restore();
  }
}
/** Straße im Licht: je wachem Fenster ein Fleck */
function lichtAufStrasse(c, z, v) {
  c.save(); c.globalCompositeOperation = "lighter";
  licht(c, z, v.offen, "pflaster" + v.haus % 4, [-370, 616, 470, 774], 0.62, (b, i) => blit(b, fleck((i * 5 + v.haus) % 4), XM + (ort(i)[0] - XM) * (1.3 - (i >> 2) * 0.1), 740 - (i >> 2) * 45));
  c.restore();
}
/** Flugspur des Balls: warm, läuft spitz aus. Nur Zeichnung, deshalb liegt die Bahn hier und nicht im Spielstand */
const bahn = { st: null, p: [] }, SPUR = 0.34;
function schweif(c, s) {
  const b = s.view?.b; if (!b || !s.st || s.still) return;
  if (bahn.st !== s.st || s.t < (bahn.p[0]?.t ?? 0) || (bahn.p[0] && Math.hypot(b.x - bahn.p[0].x, b.y - bahn.p[0].y) > 260)) { bahn.st = s.st; bahn.p = []; }
  if (bahn.p[0]?.t !== s.t) bahn.p.unshift({ x: b.x, y: b.y, t: s.t });
  const P = bahn.p = bahn.p.filter(q => s.t - q.t < SPUR); if (P.length < 3) return;
  let weg = 0; for (let i = 1; i < P.length; i++) weg += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y);
  const kraft = clamp((weg / (P[0].t - P.at(-1).t) - 260) / 500, 0, 1), e = P.at(-1); if (!kraft) return;
  const band = (breit, stops) => {
    const g = c.createLinearGradient(b.x, b.y, e.x, e.y); for (const [o, col] of stops) g.addColorStop(o, col);
    c.fillStyle = g; c.beginPath(); const seite = (i, d) => { const a = P[Math.max(0, i - 1)], n = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(a.x - n.x, a.y - n.y) || 1, w = b.r * breit * (1 - i / (P.length - 1)) ** 0.8 * d; c.lineTo(P[i].x + (a.y - n.y) / l * w, P[i].y - (a.x - n.x) / l * w); };
    for (let i = 0; i < P.length; i++) seite(i, 1); for (let i = P.length - 1; i >= 0; i--) seite(i, -1); c.closePath(); c.fill();
  };
  c.save(); c.globalAlpha = kraft;
  band(1.2, [[0, "rgba(40,10,40,.55)"], [1, "rgba(40,10,40,0)"]]); band(0.98, [[0, "#ff8a1f"], [0.55, "rgba(255,150,40,.85)"], [1, "rgba(255,140,40,.1)"]]); band(0.6, [[0, "#fff0a8"], [0.6, "rgba(255,214,90,.9)"], [1, "rgba(255,200,80,0)"]]);
  c.restore();
}

const ABSTAND = 860, endspurt = z => z.t <= 5 && z.t > 0 && !z.fest;
/** Staubwolken am Haus, das über das Pflaster rutscht: Fahne hinten, beim Bremsen ein Schwall vorn. da: 0 bis 1 seit dem Halt */
function staub(c, x, u, da) {
  for (const [ort0, d, k] of [[X1 + 34, 1, smooth(u * 4)], [X0 - 4, -1, smooth(da * 5)]]) {
    const puffs = [[0, 24], [34, 19], [66, 14], [18, 15], [94, 9]].map(([w, r], i) => ell(x + ort0 + d * (w * (0.7 + da) + 20 * da), FUSS + 6 - (i === 3 ? 22 : 0) - 26 * da * (i % 2), r * k * (1 - 0.55 * da)));
    c.globalAlpha = k * Math.min(1, (1 - da) * 2.5); for (const p of puffs) shape(c, p, null, INK, 8); for (const p of puffs) shape(c, p, "#cdbbe8", null);
  }
  c.globalAlpha = 1;
}
/** Endspurt: ein Wecker zählt die letzten fünf Sekunden, ein ruhiger Puls je Sekunde */
function wecker(c, z, s) {
  const rest = z.t % 1, k = s.calm ? 1 : 1 + 0.12 * smooth(rest * 1.6 - 0.6), wackel = s.calm ? 0 : Math.sin(s.t * 26) * 0.05 * smooth(rest * 3 - 2);
  c.save(); c.translate(-452, 330); c.scale(k, k); c.rotate(wackel);
  blit(c, layer("weckdashaus-wecker", -86, -96, 86, 84, b => {
    glow(b, 0, 0, 84, "255,150,90", 0.55);
    for (const d of [-1, 1]) { shape(b, poly([[d * 26, 44], [d * 44, 70], [d * 34, 74], [d * 14, 50]]), "#c4324f", INK, 5); b.save(); b.translate(d * 36, -50); b.rotate(d * 0.62); shape(b, c2 => { c2.arc(0, 0, 23, Math.PI, 0); c2.closePath(); }, "#ffc928", INK, 5); b.restore(); }
    shape(b, box(-5, -78, 10, 22, 4), "#ffe9a8", INK, 4); shape(b, ell(0, 0, 57), "#ff4a61", INK, 5.5); shape(b, ell(0, 0, 44), "#fff6df", INK, 4.5);
  }));
  c.textAlign = "center"; c.textBaseline = "middle"; text(c, String(Math.ceil(z.t)), 0, 4, 66, "#d41f45", 0); c.restore();
}
/** Alles hinter den Spielern */
function buehne(c, s) {
  const z = s.z || SCHAU, ich = s.st?.p?.[0]?.ch, fest = z.fest > UMZUG, zieht = z.fest > 0 && !fest;
  eigen(c, k => {
    const e = { ...s, view: s.view && { ...s.view, b: { ...s.view.b, x: (s.view.b.x - W / 2) / k + W / 2 } } }, n = zaehle(z.offen), hell = zieht ? 0 : n;
    mond(c, e, hell, fest); if (s.fein && !zieht) rauch(c, s);
    const v = { haus: z.haus, offen: z.offen, zu: z.zu, gold: z.gold, fest, ich, eng: endspurt(z) };
    if (zieht) {   // das nächste Haus der Straße rückt nach und bremst auf dem Platz, dass es staubt
      const u = 1 - z.fest / UMZUG, alt = { ...v, haus: z.haus - 1, offen: 4095, zu: 0, gold: -1 };
      if (s.calm) haus(c, e, z, u < 0.5 ? alt : v);
      else {
        const da = clamp((u - 0.55) / 0.45, 0, 1), x = ABSTAND * (1 - smooth(u / 0.62)), nick = da ? Math.sin(da * 9) * (1 - da) : 0;
        c.save(); c.translate(x - ABSTAND - 900 * u * u, 0); if (u < 0.85) haus(c, e, z, { ...alt, neig: 0.12 * smooth(u * 4), stauch: 1 }); c.restore();
        c.save(); c.translate(x, 0); haus(c, e, z, { ...v, neig: da ? -0.1 * nick : 0.12 * smooth(u * 5), stauch: 1 - 0.05 * nick }); c.restore();
        staub(c, x, u, da);
      }
    } else {
      if (fest) hausEbene(z.haus % HAEUSER.length);   // das nächste schon malen, sonst ruckelt der Umzug
      haus(c, e, z, v); if (s.fein) lichtAufStrasse(c, z, v);
      if (!fest) schnarchen(c, z, v, s); if (v.eng) wecker(c, z, s);
    }
    musik(c, hell, fest, s); if (fest) konfetti(c, FEST - z.fest, s);
  });
  schweif(c, s);
}
function rauch(c, s) { if (s.calm) return; for (let i = 0; i < 4; i++) { const u = (s.t * 0.16 + i / 4) % 1; c.fillStyle = `rgba(214,196,246,${0.34 * Math.sin(u * Math.PI)})`; c.beginPath(); c.arc(272 + Math.sin(u * 5 + i) * 10 + u * 34, 36 - u * 90, 9 + u * 19, 0, TAU); c.fill(); } }

// ---------- Schrift und Anzeige ----------
function text(c, w, x, y, g, col, rand = g * 0.3) { c.font = `${g}px ${displayFont()}`; c.lineJoin = "round"; if (rand) { c.lineWidth = rand; c.strokeStyle = INK; c.strokeText(w, x, y); } c.fillStyle = col; c.fillText(w, x, y); }
const punkte = n => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
/** Punkte an der Fensterbank des getroffenen Fensters: dort verdecken sie kein Gesicht */
function plus(c, z, s) {
  c.textAlign = "center"; c.textBaseline = "middle";
  for (let i = 0; i < N; i++) {
    const u = z.seit[i] / 0.9; if (u >= 1 || !z.plus[i] || !bit(z.offen, i)) continue;
    const [x, y] = ort(i), gross = z.plus[i] >= 300, k = s.calm ? 1 : back(u * 5); c.save(); c.globalAlpha = clamp((1 - u) * 3, 0, 1); c.translate(x, y + 52 - 12 * eo(u)); c.scale(k, k); text(c, "+" + punkte(z.plus[i]), 0, 0, gross ? 42 : 34, gross ? COL.gold : "#fff", 12); c.restore();
  }
}
const pille = (c, x, y, w, h) => { c.fillStyle = "rgba(0,0,10,.3)"; c.beginPath(); box(x + 2, y + 5, w, h, 18)(c); c.fill(); shape(c, box(x, y, w, h, 18), "rgba(13,12,46,.94)", INK, 4); };
function leiste(c, s) {
  const z = s.z, y = 0, my = 27, rest = Math.ceil(z.t), eng = endspurt(z), rek = s.st.rules.rekord || 0, f = ["#cfd4ff", "#cfd4ff", "#ffe14d", "#ffb03a", "#ff8a3a", "#ff5a6a"][z.ser];
  c.save(); c.translate(W / 2, s.oben - 56); c.scale(1.15, 1.15); c.textBaseline = "middle";
  // Zeit, Punkte, Rekord
  const x = -556; pille(c, x, y, 262, rek ? 84 : 54);
  c.save(); c.translate(x + 26, my); shape(c, ell(0, 0, 16), "#fff", INK, 3); c.fillStyle = eng ? "#ff3b56" : z.fest ? "#ffc928" : "#7a5bd0"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 13, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(z.t / DAUER, 0, 1)); c.fill(); c.restore();
  c.textAlign = "left"; text(c, "0:" + String(rest).padStart(2, "0"), x + 48, my + 1, 28, eng ? "#ff7a86" : "#fff", 0);
  const neu = Math.min(...z.seit), k = s.calm ? 1 : 1 + 0.16 * clamp(1 - neu / 0.25, 0, 1);
  c.textAlign = "center"; c.save(); c.translate(x + 186, my + 1); c.scale(k, k); text(c, punkte(z.punkte), 0, 0, 34, rek && z.punkte > rek ? "#7ff0d0" : COL.gold, 0); c.restore();
  if (rek) { c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(x + 14, 51, 234, 2.5); text(c, trn("modus.rekord", { n: punkte(Math.max(rek, z.punkte)) }), x + 131, 68, 24, "#dcd6ff", 0); }
  // Serie
  const X = 380; if (z.ser > 1 || z.serT) {
    pille(c, X, y, 176, 54); c.save(); c.translate(X + 40, my); c.scale(k, k); text(c, "x" + z.ser, 0, 0, 34, f, 0); c.restore();
    c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); box(X + 74, y + 19, 86, 16, 8)(c); c.fill(); const w = 86 * clamp(z.serT / SERIE_ZEIT, 0, 1); if (w > 2) { c.fillStyle = f; c.beginPath(); box(X + 74, y + 19, Math.max(w, 10), 16, 8)(c); c.fill(); }
  }
  c.restore();
}
/** Fest: Schriftzug über dem First (am Handy auf dem Dach), die Punkte auf einem goldenen Stern neben dem Haus */
function alleWach(c, s) {
  const g = FEST - s.z.fest, a = clamp((s.z.fest - UMZUG) / 0.2, 0, 1), k = s.calm ? 1 : back(g / 0.32); if (!a) return;
  c.save(); c.globalAlpha = a; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  const w = trn("modus.weckdashaus.wach"); c.save(); c.translate(W / 2 + XM, Math.max(70, s.oben - 26)); c.scale(k, k); c.transform(1, 0, -0.14, 1, 0, 0);
  c.font = `92px ${displayFont()}`; const q = Math.min(1, 600 / c.measureText(w).width); c.scale(q, q); c.lineWidth = 27; c.strokeStyle = "#fff"; c.strokeText(w, 0, 0); text(c, w, 0, 0, 92, COL.gold, 15); c.restore();
  if (g > 0.18) {
    const p = s.calm ? 1 : back((g - 0.18) / 0.3); c.translate(W / 2 - 462, 352); c.scale(p, p); c.rotate(-0.1 + (s.calm ? 0 : Math.sin(s.t * 5) * 0.05));
    blit(c, layer("weckdashaus-stern", -118, -118, 118, 118, b => { shape(b, star(0, 0, 112, 90, 14), "#fff", INK, 6); shape(b, star(0, 0, 98, 78, 14), lin(b, -90, 90, [[0, "#ffe14d"], [1, "#ff9d1f"]]), INK, 5); })); text(c, "+" + punkte(1200), 0, 3, 54, "#fff", 14);
  }
  c.restore();
}

export default () => ({
  bg(b, R) {
    eigen(b, k => {
      const x0 = (R.x0 - W / 2) / k - 10, x1 = (R.x1 - W / 2) / k + 10, y0 = G + (R.y0 - G) / k - 10, y1 = G + (R.y1 - G) / k + 10;
      himmel(b, x0, x1, y0); mondschein(b); zeile(b, x0, x1, 600, 250, "#3a2577", "rgba(190,140,240,.22)", 11, 0.4);
      b.fillStyle = lin(b, 380, 600, [[0, "rgba(190,100,170,0)"], [1, "rgba(222,120,150,.45)"]]); b.fillRect(x0, 380, x1 - x0, 220);
      zeile(b, x0, x1, 600, 150, "#281a5c", "rgba(170,130,240,.26)", 29, 0.5);
      garten(b, x0, x1); strasse(b, x0, x1, y1);
      glow(b, LATERNE, 316, 210, "255,206,120", 0.65); laterne(b, LATERNE);
      b.save(); b.globalCompositeOperation = "lighter"; for (const [x, r, a] of [[LATERNE, 330, 0.75], [MAUERLICHT, 260, 0.5]]) glow(b, x, 668, r, "255,170,80", a, 0.24); b.restore();
    });
  },
  mid(c, s) {
    if (!s.still || s.st) buehne(c, { fein: true, ...s });   // still ohne Spielstand: Hintergrund der niedrigen Grafik, alles Übrige zeichnet lite
  },
  lite(c, s) { buehne(c, s); },
  // heller Rand mit dunkler Kante: der Ball sticht vor Fenstern, Laterne und Mond heraus
  amBall(c, b) { for (const [col, w, r] of [["#14092e", 4, 7], ["#fffbe6", 4.5, 2.6]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(b.x, b.y, b.r + r, 0, TAU); c.stroke(); } },
  vorn(c, s) { if (!s.z.fest) eigen(c, () => plus(c, s.z, s)); },
  anzeige(c, s) { leiste(c, s); if (s.z.fest > UMZUG) alleWach(c, s); return true; },
  ereignis(e, fx) {
    if (e.k === "weckdashaus-auf") fx.shake(2);
    if (e.k === "weckdashaus-gold") { fx.shake(6); fx.burst("stomp", e.x, e.y); }
    if (e.k === "weckdashaus-etage") { fx.shake(4); fx.burst("text", e.x, e.y, { text: "+200", col: "#7ff0d0", size: 52 }); }
    if (e.k === "weckdashaus-haus") fx.shake(9);
    if (e.k === "weckdashaus-umzug") fx.shake(3);
  },
  szenen: [
    { name: "lauf", w: { koepfe: ["kalle", "yuki"], bots: [3, null] }, bild: 520, takte: 720 },
    { name: "treffer", stelle: st => stellung(st, 0b000100100101, { gold: 6, ser: 3, serT: 2.4, punkte: 1900 }, [250, 545], [520, 400, 1050, -190]), bild: 20, takte: 150 },
    { name: "letztes", stelle: st => stellung(st, 0b111110111111, { gold: 6, ser: 5, serT: 3.4, punkte: 5400, t: 9.2 }, [1250, 585], [1270, 300, -60, -260]), bild: 24, takte: 120 },
    { name: "fest", stelle: st => stellung(st, 0b111110111111, { gold: 6, ser: 5, serT: 3.4, punkte: 5400, t: 21 }, [420, 520], [845, 388, 700, 40]), bild: 48, takte: 300 },
    { name: "umzug", stelle: st => stellung(st, 4095, { gold: -1, ser: 5, serT: 3, punkte: 9200, t: 20, fest: 0.74, haus: 2 }, [400, 585], [320, 330, 60, -300]), bild: 18, takte: 200 },
    { name: "endspurt", stelle: st => stellung(st, 0b010001100000, { gold: 7, ser: 2, serT: 1.6, punkte: 15300, t: 5.4, haus: 4 }, [1200, 480], [1150, 380, -500, -420]), bild: 60, takte: 420 },
  ],
});
/** Stellung für das Labor: offene Fenster, Werte in z, Spieler [x, y], Ball [x, y, vx, vy] */
function stellung(st, offen, mehr, [x, y], [bx, by, vx, vy]) {
  const z = st.ix.arena; Object.assign(z, { offen, goldT: 3.6, selbst: 0 }, mehr); st.rules.rekord = 5200;
  Object.assign(st.p[0], { x, y, onG: y > 580, vy: 0 }); Object.assign(st.b, { x: bx, y: by, vx, vy });
}
