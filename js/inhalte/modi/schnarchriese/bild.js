// Schlafzimmer eines Riesen in der Winternacht: Sein Kopf liegt auf der Bettkante hinter dem Eis, links das Kissen und der
// Mond als Nachtlicht, rechts die Flickendecke mit den Füßen. Das Gesicht ist die Uhr des Atems (mechanik.js); wohin er
// zieht, zeigen breite Luftströme, Flocken und an jedem Tor eine seiner Socken.
import { FT, G, GOAL_W, INK, TAU, W, blit, box, clamp, ell, feldX, glow, hintenX, inside, layer, lin, linX, mix, poly, rng, shape, smooth, star, streu } from "../../zeichnen.js";

const ID = "schnarchriese-", BODEN = 322;             // Unterkante des Kopfs, hinter der Bettkante
const HAUT = "#8c9ce6", TIEF = "#5560bd", LICHT = "#c3cffd", RAND = "#383b8c", ROSA = "#ff93ab", SCHNEE = "#f4f6ff";
const ZUG = 8, NIES = 0.28;                           // Atemzug wie in mechanik.js; Niesen: Spielzeit nach dem Tor
let M = W / 2;                                        // Feldmitte; folgt der Feldgröße (frisch)
const frisch = () => { M = W / 2; };
const mundOrt = () => [M, BODEN - 58];

// ---------- Atem ----------
/** Werte [Zeit, …] zur Zeit t, weich verbunden; Folge der Punkte nach der Zeit */
function verlauf(t, punkte) {
  for (let i = 1; i < punkte.length; i++) if (t < punkte[i][0]) { const a = punkte[i - 1], b = punkte[i], k = smooth((t - a[0]) / (b[0] - a[0])); return a.map((v, n) => mix(v, b[n], k)); }
  return punkte.at(-1);
}
// Zeit, Backen, Mund breit, Mund hoch, Brust, Brauen, Lippen gespitzt
const GESICHT = [[0, 0, 38, 1, 0, 0, 0], [1.9, 0, 38, 1, 0.06, 0, 0], [2.3, 0.85, 36, 30, 0.15, 1.6, 0], [3.8, 1.2, 40, 36, 0.95, 2.1, 0], [4.1, 1.2, 12, 1, 1, 1.6, 0.3], [4.95, 1.25, 10, 1, 1, 1.4, 0.5], [5.2, 1, 17, 17, 0.96, -0.8, 1], [7.2, 0.05, 14, 14, 0.12, -0.6, 1], [7.8, 0, 38, 1, 0, 0, 0], [8, 0, 38, 1, 0, 0, 0]];
const BLASE = [[0, 0.1], [1.7, 1], [2.25, 0], [8, 0]];
const STARR = [1, 3.6, 4.6, 5.5];                     // „Weniger Bewegung“: vier feste Gesichter
function atem(s) {
  const z = s.z ?? s.st?.ix?.arena, zeit = z ? Math.max(0, s.el - z.ab) % ZUG : s.st ? 5.9 : 0;
  const wind = clamp(Math.min(zeit - 5, 7.5 - zeit) / 0.3, 0, 1) - clamp(Math.min(zeit - 2, 4 - zeit) / 0.3, 0, 1);
  const t = s.calm && z ? STARR[zeit < 2 || zeit >= 7.5 ? 0 : zeit < 4 ? 1 : zeit < 5 ? 2 : 3] : zeit, [, luft, breit, hoch, brust, hebt, spitz] = verlauf(t, GESICHT);
  const nies = !s.calm && !s.wdh && s.st?.ph === "goal" ? 3.7 - s.st.pt : -1;   // Spielzeit seit dem Tor
  return { zeit, wind, blase: verlauf(t, BLASE)[1], luft, breit, hoch, brust, hebt, spitz, nies, wach: s.st?.ph === "end" };
}

// ---------- Kulisse ----------
const mondX = () => M - feldX(560);
function himmel(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#1c1450"], [0.5, "#3c2578"], [0.82, "#7a4499"], [1, "#c07bb4"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  const r = rng(41);
  for (let i = 0; i < 90; i++) { const x = r(R.x0, R.x1), y = r(R.y0, 210), k = r(1, 2.7); b.fillStyle = `rgba(255,246,224,${r(0.35, 0.95)})`; b.beginPath(); if (i % 13) ell(x, y, k)(b); else star(x, y, k * 0.9, k * 3.4, 4)(b); b.fill(); }
  // Schäfchen als Sternbild, wo der Himmel hoch genug ist
  const sx = M + 330, sy = -186, bild = [[4, 44], [10, 20], [34, 22], [44, 4], [66, 14], [84, 0], [102, 16], [124, 12], [128, 34], [126, 58], [98, 66], [70, 62], [44, 68], [18, 62], [4, 44]], beine = [[[128, 34], [142, 20], [168, 28], [174, 46], [152, 56], [126, 58]], [[30, 65], [28, 96]], [[50, 67], [50, 98]], [[92, 65], [92, 98]], [[112, 62], [114, 96]]];
  b.strokeStyle = "rgba(214,206,255,.34)"; b.lineWidth = 2; b.beginPath(); for (const l of [bild, ...beine]) l.forEach(([dx, dy], i) => b[i ? "lineTo" : "moveTo"](sx + dx, sy + dy)); b.stroke();
  b.fillStyle = "#fff6dc"; for (const [dx, dy] of [...bild, ...beine.flat()]) { b.beginPath(); star(sx + dx, sy + dy, 1.8, 6, 4)(b); b.fill(); }
  // Mond als Nachtlicht, an der Kette zum Ausschalten
  const x = mondX(), y = 74;
  glow(b, x, y, 420, "255,217,150", 0.5); shape(b, ell(x, y, 66), lin(b, y - 66, y + 66, [[0, "#fff3cf"], [1, "#ffd27e"]]), INK, 4);
  inside(b, ell(x, y, 64), () => { b.fillStyle = "rgba(222,150,84,.42)"; for (const [dx, dy, q] of [[-24, -20, 15], [22, 12, 19], [12, -36, 8], [-20, 32, 9]]) { b.beginPath(); ell(x + dx, y + dy, q, q * 0.86)(b); b.fill(); } b.fillStyle = "rgba(190,110,90,.25)"; b.beginPath(); ell(x, y, 66)(b); ell(x - 12, y - 10, 62)(b); b.fill("evenodd"); });
  // ferne Gipfel im Dunst
  for (const [base, h, col, f, n] of [[318, 120, "#7b56a8", 0.009, 1], [326, 78, "#6a4ba0", 0.014, 4]]) { b.fillStyle = col; b.beginPath(); b.moveTo(R.x0, FT + 10); for (let q = R.x0; q <= R.x1 + 12; q += 12) b.lineTo(q, base - h * (0.35 + 0.65 * Math.abs(Math.sin(q * f + n))) + Math.sin(q * 0.07) * 4); b.lineTo(R.x1, FT + 10); b.fill(); }
}
function kissen(b) {
  const x = M - 330, p = c => { c.moveTo(x - 322, 128); c.bezierCurveTo(x - 250, 176, x - 190, 132, x - 90, 128); c.bezierCurveTo(x + 60, 116, x + 420, 96, x + 600, 190); c.lineTo(x + 660, 360); c.lineTo(x - 300, 360); c.bezierCurveTo(x - 352, 300, x - 262, 214, x - 322, 128); c.closePath(); };
  shape(b, p, linX(b, x - 330, x + 300, [[0, "#e6e2ff"], [0.5, "#b9b1ec"], [1, "#7f78c8"]]), RAND, 4);
  inside(b, p, () => {
    b.strokeStyle = "rgba(112,124,214,.45)"; b.lineWidth = 11; for (let k = 0; k < 9; k++) { const q = x - 262 + k * 66; b.beginPath(); b.moveTo(q, 110); b.bezierCurveTo(q - 34, 190, q - 40, 270, q - 6, 370); b.stroke(); }
    b.fillStyle = lin(b, 200, 345, [[0, "rgba(82,62,150,0)"], [1, "rgba(82,62,150,.6)"]]); b.fillRect(x - 360, 200, 1040, 160);
    // Mondlicht oben, Falten zu den Zipfeln
    b.strokeStyle = "rgba(255,255,255,.8)"; b.lineWidth = 9; b.beginPath(); b.moveTo(x - 306, 146); b.bezierCurveTo(x - 246, 186, x - 186, 144, x - 90, 138); b.quadraticCurveTo(x + 20, 130, x + 120, 122); b.stroke();
    b.strokeStyle = "rgba(92,78,168,.55)"; b.lineWidth = 5; for (const [ax, ay, bx, by] of [[-298, 156, -238, 214], [-292, 172, -262, 240], [-20, 176, 40, 214], [-34, 206, 24, 252]]) { b.beginPath(); b.moveTo(x + ax, ay); b.quadraticCurveTo(x + (ax + bx) / 2 + 10, (ay + by) / 2 - 12, x + bx, by); b.stroke(); }
  });
  // Zipfel mit Quaste
  for (const a of [2.5, 2.95, 3.4]) shape(b, c => { const q = a, z = q + 0.36; c.moveTo(x - 322, 128); c.lineTo(x - 322 + Math.cos(q) * 40, 128 - Math.sin(q) * 40); c.lineTo(x - 322 + Math.cos(z) * 40, 128 - Math.sin(z) * 40); c.closePath(); }, "#ffd76a", RAND, 2.5);
  shape(b, ell(x - 322, 128, 10), "#ffd76a", RAND, 3);
  // Zugkette des Monds
  const kx = mondX() + 42; b.fillStyle = "#ffe2a0"; for (let k = 0; k < 8; k++) shape(b, ell(kx, 134 + k * 9, 3), "#ffe2a0", RAND, 1.5);
  shape(b, star(kx, 214, 7, 16), "#ffd76a", RAND, 3);
}
const LINIE = "rgba(255,255,255,.88)";
function eis(b, R, L) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, FT, G + 130, [[0, "#d8edff"], [0.3, "#aed3f8"], [0.68, "#86b3ea"], [1, "#4a72c0"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  // Spiegelbild von Riese, Nase, Kissen und Mond, nach unten weicher
  glow(b, M - 20, FT + 10, 520, "66,76,178", 0.95, 0.42); glow(b, M - 480, FT, 300, "240,236,255", 0.8, 0.4); glow(b, M + 560, FT, 460, "66,42,136", 0.85, 0.36);
  glow(b, M, FT + 84, 78, "255,147,171", 0.6, 0.62);
  const mx = hintenX(mondX()); glow(b, mx, FT + 120, 190, "255,222,160", 0.75, 1.5); b.save(); b.globalAlpha = 0.6; b.fillStyle = "#ffe9bd"; for (let k = 0; k < 9; k++) { const q = 60 - k * 3 + (k % 2) * 16; b.beginPath(); ell(mx + (k % 3 - 1) * 9, FT + 32 + k * 23, q, 3.2 + k * 0.4)(b); b.fill(); } b.restore();
  b.fillStyle = "rgba(200,212,255,.35)"; for (let k = 0; k < 8; k++) { b.beginPath(); ell(M + (k % 2 ? 40 : -60), FT + 26 + k * 18, 300 - k * 24, 1.8 + k * 0.3)(b); b.fill(); }
  // Schliff und Kratzer in Laufrichtung
  const r = rng(23); b.lineCap = "round";
  for (let i = 0; i < 64; i++) { const v = r(0.04, 1.25), y = FT + v * (G - FT), x = r(R.x0, R.x1), l = r(40, 190) * (0.4 + v * 0.8), h = r(-9, 9); b.strokeStyle = i % 4 ? `rgba(240,245,255,${r(0.14, 0.42)})` : "rgba(52,56,150,.28)"; b.lineWidth = 1.2 + v * 1.8; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y + h, x + l, y); b.stroke(); }
  for (const [x, y, q] of [[M - 420, 552, 1], [M + 330, 470, 0.7], [M + 560, 600, 1.15]]) { b.strokeStyle = "rgba(245,248,255,.5)"; b.lineWidth = 2.6 * q; for (const a of [0, 0.7]) { b.beginPath(); b.ellipse(x, y, 58 * q, 13 * q, 0, a, a + 4.6); b.stroke(); } }
  b.restore();
  L.fieldLines(b, LINIE, R); L.front(b, R, "", "#1b1650", "", true);
}

// ---------- Decke und Füße ----------
const FLICKEN = ["#51399e", "#3a62ae", "#7a479f", "#2f7a98", "#5c42ab", "#a04d8f"];
const deckeY = x => { const q = (x - M) / feldX(1); return 118 + 62 * Math.cos(clamp((q - 455) / 300, -1.2, 1.25) * 1.9) * -1 + 40 + (q > 640 ? (q - 640) * 0.35 : 0); };
function decke(b) {
  const x0 = M + 150, x1 = M + feldX(622), p = c => { c.moveTo(x0, 380); for (let x = x0; x <= x1; x += 10) c.lineTo(x, deckeY(x)); c.quadraticCurveTo(x1 + 34, 300, x1 + 20, 380); c.closePath(); };
  shape(b, p, FLICKEN[0], null);
  inside(b, p, () => {
    const n = 6, w = (x1 + 40 - x0) / n, y = (x, v) => mix(deckeY(x), 372, v) + Math.sin(x * 0.02 + v * 5) * 5 * v, ecke = (x, v) => [x + (v - 0.5) * 34, y(x + (v - 0.5) * 34, v)];
    for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
      const a = x0 + i * w, e = a + w, v0 = k * 0.46, v1 = k ? 1 : 0.46, q = c => { c.moveTo(...ecke(a, v0)); for (let u = 0; u <= 1; u += 0.25) c.lineTo(...ecke(mix(a, e, u), v0)); for (let u = 1; u >= 0; u -= 0.25) c.lineTo(...ecke(mix(a, e, u), v1)); c.closePath(); };
      const nr = (i * 2 + k * 3) % 6; shape(b, q, FLICKEN[nr], "rgba(30,20,84,.75)", 3);
      inside(b, q, () => { b.strokeStyle = "rgba(200,206,255,.4)"; b.lineWidth = 9; b.setLineDash([12, 10]); b.lineWidth = 2.4; b.save(); b.translate(5, 6); b.beginPath(); q(b); b.stroke(); b.restore(); b.setLineDash([]);
        const [cx, cy] = ecke(a + w / 2, (v0 + v1) / 2); b.fillStyle = "rgba(190,200,255,.24)"; if (nr === 1) { b.beginPath(); star(cx, cy, 11, 25)(b); b.fill(); } if (nr === 4) for (const [dx, dy] of [[-30, -10], [0, 12], [30, -8]]) { b.beginPath(); ell(cx + dx, cy + dy, 8)(b); b.fill(); } });
    }
    // Mondlicht auf dem Rücken, Schatten im Tal
    b.strokeStyle = "rgba(196,205,255,.5)"; b.lineWidth = 12; b.beginPath(); for (let x = x0; x <= x1; x += 10) b.lineTo(x, deckeY(x) + 3); b.stroke();
    b.fillStyle = lin(b, 190, 340, [[0, "rgba(34,20,90,0)"], [1, "rgba(34,20,90,.6)"]]); b.fillRect(x0 - 10, 180, x1 - x0 + 80, 200);
  });
  shape(b, p, null, RAND, 4);
  // Umschlag am Hals
  shape(b, c => { c.moveTo(x0 + 4, deckeY(x0) + 18); c.quadraticCurveTo(x0 + 74, 150, x0 + 152, deckeY(x0 + 152) - 8); c.quadraticCurveTo(x0 + 222, 200, x0 + 214, 372); c.lineTo(x0 + 92, 372); c.closePath(); }, linX(b, x0, x0 + 220, [[0, "#8d86d2"], [1, "#c9c4f6"]]), RAND, 4);
}
/** Ringel wie auf allen Socken des Riesen; Achse vom Bund (0) zur Spitze (l) */
const RINGEL = ["#ff5d73", "#fff3e2"], BUND = "#35b3a4";
function fuss(b, socke) {   // Sohle zu uns, Ferse bei 0, 0, Zehen oben
  const p = c => { c.moveTo(-34, 30); c.bezierCurveTo(-44, -30, -52, -70, -44, -112); c.bezierCurveTo(-36, -146, 44, -146, 48, -108); c.bezierCurveTo(50, -70, 38, -30, 34, 30); c.closePath(); };
  if (!socke) for (const [x, y, r] of [[-34, -134, 19], [-6, -145, 14], [16, -143, 12.5], [34, -135, 11], [48, -122, 10]]) { shape(b, ell(x, y, r, r * 1.12), HAUT, RAND, 3.5); b.fillStyle = SCHNEE; b.beginPath(); b.ellipse(x, y - r * 0.55, r * 0.72, r * 0.5, 0, 0, TAU); b.fill(); }
  shape(b, p, socke ? RINGEL[0] : linX(b, -46, 48, [[0, LICHT], [0.4, HAUT], [1, TIEF]]), RAND, 4);
  inside(b, p, () => {
    if (socke) { b.fillStyle = RINGEL[1]; for (let y = -128; y < 30; y += 38) b.fillRect(-60, y, 120, 19); b.fillStyle = BUND; b.beginPath(); ell(0, 34, 44, 34)(b); b.fill(); b.fillStyle = linX(b, -46, 48, [[0, "rgba(40,20,90,0)"], [1, "rgba(40,20,90,.45)"]]); b.fillRect(-60, -160, 120, 200); }
    else { b.fillStyle = "rgba(255,150,176,.5)"; b.beginPath(); ell(0, -92, 34, 18)(b); ell(0, 0, 24, 24)(b); b.fill(); }
  });
  if (socke) { shape(b, ell(-24, -122, 22, 18), "#3a2c78", RAND, 3); shape(b, ell(-26, -134, 18, 22), HAUT, RAND, 3.5); b.fillStyle = SCHNEE; b.beginPath(); b.ellipse(-26, -148, 12, 7, 0, 0, TAU); b.fill(); }
}

// ---------- Kopf ----------
const KOPF = c => { c.moveTo(-318, 46); c.bezierCurveTo(-372, -40, -346, -132, -286, -178); c.bezierCurveTo(-230, -224, -150, -246, -60, -250); c.bezierCurveTo(70, -256, 190, -236, 262, -188); c.bezierCurveTo(338, -138, 366, -46, 326, 46); c.closePath(); };
function kopf(b) {
  // Ohr auf der freien Seite
  shape(b, c => { c.moveTo(300, -150); c.bezierCurveTo(352, -204, 404, -170, 388, -116); c.bezierCurveTo(376, -74, 350, -62, 322, -72); c.closePath(); }, TIEF, RAND, 4); b.strokeStyle = "rgba(56,59,140,.8)"; b.lineWidth = 4; b.beginPath(); b.moveTo(336, -142); b.quadraticCurveTo(378, -150, 356, -100); b.stroke();
  shape(b, KOPF, linX(b, -350, 350, [[0, "#b9c6fb"], [0.3, "#93a3ea"], [0.66, "#7483d6"], [1, TIEF]]), RAND, 4.5);
  inside(b, KOPF, () => {
    glow(b, -210, -190, 260, "226,232,255", 0.55, 0.6);
    b.strokeStyle = "rgba(226,234,255,.75)"; b.lineWidth = 12; b.beginPath(); b.moveTo(-338, -20); b.bezierCurveTo(-346, -122, -286, -166, -270, -178); b.bezierCurveTo(-222, -214, -150, -234, -60, -239); b.stroke();
    // Stirnfalten und Sommersprossen aus Fels
    b.strokeStyle = "rgba(72,80,174,.42)"; b.lineWidth = 5; for (const [x, y, w] of [[-66, -222, 120], [-34, -206, 96]]) { b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + w / 2, y - 9, x + w, y + 3); b.stroke(); }
    b.fillStyle = "rgba(72,80,174,.34)"; for (const [x, y, q] of [[-92, -100, 6], [-110, -86, 4.5], [-78, -82, 4], [96, -100, 5.5], [114, -86, 4.5], [80, -84, 4]]) { b.beginPath(); ell(x, y, q, q * 0.8)(b); b.fill(); }
    // Dunst zieht unten über das Kinn: er liegt weit weg
    b.fillStyle = lin(b, -120, 30, [[0, "rgba(150,110,200,0)"], [1, "rgba(150,110,200,.55)"]]); b.fillRect(-380, -120, 760, 180);
  });
}
function backe(b, d) {
  // wächst aus der Wange: innen und oben ohne Kante, außen und unten mit
  const rand = b.createLinearGradient(-d * 34, -52, d * 30, 48), haut = b.createLinearGradient(-d * 98, -26, d * 88, 40);
  rand.addColorStop(0, "rgba(56,59,140,0)"); rand.addColorStop(1, RAND);
  if (d < 0) { haut.addColorStop(0, "rgba(147,163,234,0)"); haut.addColorStop(0.36, "rgba(158,174,242,1)"); haut.addColorStop(0.6, "#b2c0fa"); haut.addColorStop(1, "#8593e2"); } else { haut.addColorStop(0, "rgba(124,139,220,0)"); haut.addColorStop(0.42, "rgba(124,139,220,1)"); haut.addColorStop(1, "#5a66c4"); }
  b.fillStyle = haut; b.beginPath(); ell(0, 0, 100, 92)(b); b.fill();
  b.strokeStyle = rand; b.lineWidth = 4; b.beginPath(); b.ellipse(0, 0, 100, 92, 0, 0, TAU); b.stroke();
  b.fillStyle = `rgba(255,255,255,${d < 0 ? 0.6 : 0.3})`; b.beginPath(); b.ellipse(-34, -46, 25, 12, -0.5, 0, TAU); b.fill();
}
function rote(b) { glow(b, 0, 0, 74, "255,116,150", 1, 0.78); }
function nase(b) {
  shape(b, c => { c.moveTo(-50, 6); c.bezierCurveTo(-54, -24, -26, -40, 0, -40); c.bezierCurveTo(28, -40, 54, -24, 50, 6); c.bezierCurveTo(48, 26, 26, 24, 18, 30); c.bezierCurveTo(8, 36, -8, 36, -18, 30); c.bezierCurveTo(-26, 24, -48, 26, -50, 6); c.closePath(); }, linX(b, -50, 50, [[0, "#ffb3c2"], [0.45, ROSA], [1, "#cf5f90"]]), RAND, 4.5);
  b.fillStyle = "#7c2f66"; for (const d of [-1, 1]) { b.beginPath(); b.ellipse(d * 20, 19, 9, 5.5, d * 0.25, 0, TAU); b.fill(); }
  b.fillStyle = "rgba(255,255,255,.85)"; b.beginPath(); b.ellipse(-23, -20, 12, 6.5, -0.5, 0, TAU); b.fill();
  shape(b, c => { c.moveTo(-15, -34); c.quadraticCurveTo(-10, -49, 6, -47); c.quadraticCurveTo(25, -46, 27, -31); c.quadraticCurveTo(18, -25, 12, -30); c.quadraticCurveTo(4, -22, -3, -30); c.quadraticCurveTo(-9, -26, -15, -34); c.closePath(); }, SCHNEE, "rgba(56,59,140,.55)", 2.5);
}
/** Lid mit Wimpern; art: zu, kneif (Niesen), blinzel (Abpfiff) */
function auge(b, d, art) {
  if (art === "kneif") { b.strokeStyle = RAND; b.lineWidth = 9; b.lineJoin = b.lineCap = "round"; b.beginPath(); b.moveTo(-d * -34, -20); b.lineTo(-d * 26, 2); b.lineTo(-d * -34, 20); b.stroke(); return; }
  shape(b, c => { c.moveTo(-46, 4); c.bezierCurveTo(-38, -34, 38, -34, 46, 4); c.bezierCurveTo(28, 22, -28, 22, -46, 4); c.closePath(); }, d < 0 ? "#a5b3f3" : "#6a78cf", "rgba(56,59,140,.45)", 3);
  if (art === "blinzel") { const o = c => { c.moveTo(-44, 3); c.quadraticCurveTo(0, -12, 44, 3); c.bezierCurveTo(28, 24, -28, 24, -44, 3); c.closePath(); }; shape(b, o, "#fffdf4", RAND, 5); inside(b, o, () => { b.fillStyle = "#3d2f86"; b.beginPath(); ell(-4, 8, 14)(b); b.fill(); b.fillStyle = "#fff"; b.beginPath(); ell(-9, 4, 4)(b); b.fill(); }); return; }
  b.strokeStyle = RAND; b.lineCap = "round"; b.lineWidth = 7; b.beginPath(); b.moveTo(-46, 4); b.bezierCurveTo(-28, 22, 28, 22, 46, 4); b.stroke();
  b.lineWidth = 5; b.beginPath(); for (const [x, y, dx, dy] of [[-32, 13, -8, 11], [0, 18, 0, 13], [32, 13, 8, 11]]) { b.moveTo(x, y); b.lineTo(x + dx, y + dy); } b.stroke();
  b.fillStyle = "rgba(255,255,255,.3)"; b.beginPath(); b.ellipse(-12, -12, 17, 5, -0.12, 0, TAU); b.fill();
}
function braue(b, d) {   // Schneewehe; links liegt noch mehr, daran hängen Zapfen
  const h = d < 0 ? 1.3 : 1;
  if (d < 0) for (const [x, l] of [[-44, 22], [-27, 14], [42, 17]]) shape(b, poly([[x - 6, 2], [x + 6, 2], [x, l]]), "#cfe4ff", "rgba(56,59,140,.6)", 2.5);
  shape(b, c => { c.moveTo(-64, 8); c.bezierCurveTo(-76, -10 * h, -54, -22 * h, -40, -17 * h); c.bezierCurveTo(-30, -34 * h, -4, -34 * h, 4, -21 * h); c.bezierCurveTo(18, -31 * h, 42, -24 * h, 44, -11 * h); c.bezierCurveTo(62, -13, 72, 0, 62, 9); c.quadraticCurveTo(0, -9, -64, 8); c.closePath(); }, lin(b, -36, 10, [[0, "#ffffff"], [1, "#c5cffc"]]), "rgba(56,59,140,.75)", 3.5);
}
/** Schnarchblase am Nasenloch: wächst in der Ruhe, das Einatmen zieht sie wieder ein */
function blase(c, q) {
  if (q < 0.05) return; const r = 27 * q, x = 24 + r * 0.75, y = 22 + r * 0.8;
  shape(c, ell(x, y, r, r * 0.95), "rgba(196,238,255,.5)", RAND, 3); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.4, r * 0.24, r * 0.14, -0.6, 0, TAU); c.fill();
}
/** Mund: Lippen um eine Öffnung, fast zu ein Strich */
function mund(c, rx, ry, x = 0, y = 0, spitz = 0) {
  const auf = clamp(ry / 10, 0, 1), lx = rx + 9 + auf * 3 + spitz * 9, ly = ry + 6 + auf * 5 + spitz * 8;
  shape(c, ell(x, y, lx, ly), "#e77fa4", RAND, 4);
  c.fillStyle = "rgba(255,214,226,.7)"; c.beginPath(); c.ellipse(x - lx * 0.36, y - ly * 0.72, lx * 0.3, 2.6, -0.2, 0, TAU); c.fill();
  if (spitz > 0.6) {   // Falten rund um den Kussmund
    c.strokeStyle = "rgba(124,47,102,.75)"; c.lineWidth = 3.5; c.lineCap = "round"; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * TAU, q = Math.cos(a), w = Math.sin(a); c.moveTo(x + q * (rx + 7), y + w * (ry + 7)); c.lineTo(x + q * (lx - 5), y + w * (ly - 5)); } c.stroke();
  }
  if (auf < 0.35) { c.strokeStyle = "#7c2f66"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - rx, y - 1); c.quadraticCurveTo(x, y + 4, x + rx, y - 1); c.stroke(); return; }
  shape(c, ell(x, y, rx, ry), "#4d1f57", "#7c2f66", 3);
  if (ry > 12) inside(c, ell(x, y, rx, ry), () => { c.fillStyle = "#d8527f"; c.beginPath(); c.ellipse(x, y + ry * 0.95, rx * 0.7, ry * 0.45, 0, 0, TAU); c.fill(); });
}
function hand(b, d) {   // Finger über der Bettkante; 0, 0 = Oberkante des Schnees
  for (const [x, l, r] of [[-63, 34, 17], [-23, 44, 19], [19, 45, 19], [59, 37, 17]]) {
    shape(b, box(x - r, -26, r * 2, l + 26, r), linX(b, x - r, x + r, d < 0 ? [[0, LICHT], [0.5, "#9dadf0"], [1, "#7080d4"]] : [[0, "#9dabee"], [0.5, "#7a89da"], [1, TIEF]]), RAND, 4);
    shape(b, box(x - r * 0.55, l - 18, r * 1.1, 13, 6), "#ffc3d2", "rgba(56,59,140,.6)", 2.5);
    b.strokeStyle = "rgba(56,59,140,.4)"; b.lineWidth = 3; b.beginPath(); b.moveTo(x - r * 0.5, 0); b.lineTo(x + r * 0.5, 0); b.stroke();
  }
  shape(b, ell(-d * 78, -2, 24, 17, d * 0.5), d < 0 ? "#9dadf0" : "#7080d4", RAND, 4);
}

// ---------- Haare, Hütte ----------
const TANNE = [["#2aa07f", "#17705f"], ["#23907a", "#145f58"], ["#1c7a6d", "#114f50"]];
function tanne(b, i) {
  const [hell, dunkel] = TANNE[i]; shape(b, box(-5, -8, 10, 18, 2), "#5b3a5f", RAND, 3);
  for (const [y, w, h] of [[-4, 31, 40], [-28, 25, 37], [-52, 18, 36]]) shape(b, c => { c.moveTo(-w, y); c.quadraticCurveTo(-w * 0.35, y - h * 0.4, 0, y - h); c.quadraticCurveTo(w * 0.35, y - h * 0.4, w, y); c.quadraticCurveTo(w * 0.5, y + 5, 0, y + 3); c.quadraticCurveTo(-w * 0.5, y + 5, -w, y); c.closePath(); }, linX(b, -w, w, [[0, hell], [0.55, hell], [0.56, dunkel], [1, dunkel]]), "#1d2c5e", 3.5);
  shape(b, c => { c.moveTo(0, -90); c.lineTo(9, -68); c.quadraticCurveTo(3, -64, 0, -70); c.quadraticCurveTo(-4, -62, -9, -68); c.closePath(); }, SCHNEE, "#1d2c5e", 3);
  b.fillStyle = "rgba(244,246,255,.9)"; for (const [x, y] of [[-19, -34], [-24, -9]]) { b.beginPath(); b.ellipse(x, y, 7, 3.4, -0.6, 0, TAU); b.fill(); }
}
// Orte am Scheitel: x, y, Größe, Drehung, Farbe; die hintere Reihe steht still und ist ein einziges Zwischenbild
const HINTEN = [[-330, -92, 0.7, -1.2, 2], [-232, -190, 0.96, -0.62, 2], [-102, -230, 1.08, -0.2, 2], [-8, -240, 1.12, -0.02, 2], [92, -236, 1.12, 0.16, 2], [180, -214, 1.02, 0.36, 2], [252, -184, 0.94, 0.58, 2], [306, -136, 0.8, 0.9, 2]], WALD = [[-310, -138, 0.86, -0.98, 1], [-268, -170, 1.02, -0.74, 0], [-60, -236, 1.3, -0.1, 1], [38, -240, 1.42, 0.05, 0], [132, -228, 1.26, 0.25, 1], [216, -200, 1.12, 0.47, 0], [282, -160, 0.94, 0.74, 1]];
function hinten(b) { for (const [x, y, k, a, f] of HINTEN) { b.save(); b.translate(x, y + 12); b.rotate(a); b.scale(k, k); tanne(b, f); b.restore(); } }
function huette(b) {
  glow(b, 0, -24, 92, "255,206,110", 0.55);
  shape(b, box(12, -56, 11, 22, 2), "#8a4a5e", INK, 3); shape(b, box(9, -60, 17, 7, 3), SCHNEE, INK, 2.5);
  shape(b, box(-26, -30, 52, 34, 2), "#a85a48", INK, 3.5); b.strokeStyle = "rgba(60,24,60,.5)"; b.lineWidth = 2.5; for (const y of [-20, -9]) { b.beginPath(); b.moveTo(-24, y); b.lineTo(24, y); b.stroke(); }
  shape(b, poly([[-38, -26], [0, -58], [38, -26]]), "#7c3a55", INK, 3.5); shape(b, c => { c.moveTo(-42, -24); c.lineTo(0, -62); c.lineTo(42, -24); c.quadraticCurveTo(32, -20, 25, -29); c.quadraticCurveTo(14, -28, 10, -39); c.quadraticCurveTo(0, -42, -8, -37); c.quadraticCurveTo(-14, -28, -24, -29); c.quadraticCurveTo(-32, -19, -42, -24); c.closePath(); }, SCHNEE, INK, 3);
  shape(b, box(-9, -22, 18, 17, 2), "#ffd76a", INK, 3); b.strokeStyle = INK; b.lineWidth = 2; b.beginPath(); b.moveTo(0, -22); b.lineTo(0, -5); b.moveTo(-9, -13); b.lineTo(9, -13); b.stroke();
}
function kante(b, x0, x1) {   // Schneewall: Bettkante und Bande zugleich
  const p = c => { c.moveTo(x0, FT + 14); c.lineTo(x0, 312); for (let x = x0; x < x1; x += 74) c.quadraticCurveTo(x + 37, 300 + ((x - x0) / 74 % 3) * 3, x + 74, 312); c.lineTo(x1, FT + 14); for (let x = x1; x > x0; x -= 52) c.quadraticCurveTo(x - 26, FT + 22, x - 52, FT + 13); c.closePath(); };
  shape(b, p, lin(b, 304, FT + 18, [[0, "#ffffff"], [0.45, "#dfe5ff"], [1, "#a7b3f2"]]), RAND, 4);
}

/** Der ganze Riese; g aus atem(), leicht: nur, was sich bei niedriger Grafik bewegt */
function riese(c, s, g, leicht) {
  const { t, calm } = s, ruhig = calm || leicht, hoch = ruhig ? 0 : g.brust, n = g.nies, beben = !ruhig && g.zeit > 4.1 && g.zeit < 5 ? Math.sin(t * 38) * 1.6 : 0;
  const hol = n >= 0 && n < NIES ? smooth(n / NIES) : 0, ruck = n >= NIES ? Math.max(0, 1 - (n - NIES) / 0.65) : 0, niest = n >= 0 && n < 1.05;
  const zug = ruhig ? 0 : g.wind, dx = beben, dy = -hoch * 9 - hol * 16 + ruck * ruck * 13, kipp = -0.045 - hol * 0.03 + ruck * 0.02;
  c.save(); c.beginPath(); c.rect(s.x0 - 80, -400, s.x1 - s.x0 + 160, FT + 404); c.clip();   // nichts vom Riesen ragt unter die Bettkante
  if (!leicht) {
    // Füße: wippen mit, die Zehen strecken sich beim Niesen
    for (const [i, x, y, a] of [[1, 662, 326, 0.06], [0, 782, 328, 0.2]]) { c.save(); c.translate(M + feldX(x), y); c.rotate(a + Math.sin(t * 0.8 + i) * (ruhig ? 0 : 0.035) + ruck * (i ? -0.16 : 0.16)); c.scale(1.16, 1.16); blit(c, layer(ID + "fuss" + i, -72, -176, 72, 74, b => fuss(b, i === 1), 1.16)); c.restore(); }
    blit(c, layer(ID + "decke" + W, M + 130, 60, M + feldX(622) + 50, 384, decke), 0, 16 - hoch * 16 + ruck * 6);
  }
  c.save(); c.translate(M + dx, BODEN + dy); c.rotate(kipp);
  if (!leicht) {
    blit(c, layer(ID + "wald", -440, -350, 420, -20, hinten));
    for (const [i, [x, y, k, a, f]] of WALD.entries()) { c.save(); c.translate(x, y + 12); c.rotate(a + (x < 0 ? -1 : 1) * zug * 0.13 + (ruhig ? 0 : Math.sin(t * (zug ? 7 : 1.3) + i * 1.7) * (0.012 + Math.abs(zug) * 0.03)) + ruck * Math.sin(n * 34 + i) * 0.2); c.scale(k, k); blit(c, layer(ID + "tanne" + f, -36, -94, 36, 14, b => tanne(b, f))); c.restore(); }
    // Hütte im Schopf, Rauch dreht sich mit dem Wind
    for (let k = 0; k < 4; k++) { const q = ruhig ? (k + 0.5) / 4 : (t * 0.28 + k / 4) % 1; c.fillStyle = `rgba(222,214,255,${0.5 * (1 - q)})`; c.beginPath(); c.arc(-164 - zug * q * 60 + Math.sin(q * 5 + k) * 5, -304 - q * 52, 5 + q * 11, 0, TAU); c.fill(); }
    c.save(); c.translate(-168, -222); c.rotate(-0.26); c.scale(1.25, 1.25); blit(c, layer(ID + "huette", -94, -118, 94, 70, huette)); c.restore();
  }
  blit(c, layer(ID + "kopf", -376, -262, 408, 50, kopf));
  // Backen: Größe und Röte sagen, wie viel Luft darin ist
  const bk = niest ? 0.35 * hol : g.luft;
  for (const d of [-1, 1]) {
    const k = 0.72 + bk * 0.56; c.save(); c.translate(d * (212 + bk * 34), -58 - bk * 14); c.scale(k * 1.04, k); blit(c, layer(ID + "backe" + d, -104, -96, 104, 96, b => backe(b, d)));
    c.globalAlpha = 0.42 + bk * 0.5; blit(c, layer(ID + "rote", -76, -62, 76, 62, rote, 0.5), d * 10, 12); c.restore();
  }
  // Augen, Brauen, Nase
  const art = d => (niest && n > 0.12 ? "kneif" : g.wach && d < 0 && (s.el * 0.5) % 1 < 0.8 ? "blinzel" : "zu"), hebt = (ruhig && !s.z ? 0 : g.hebt) * 11 + hol * 12;
  for (const d of [-1, 1]) { const a = art(d); blit(c, layer(ID + "auge" + d + a, -54, -40, 54, 42, b => auge(b, d, a)), d * 128, -150 - bk * 7); c.save(); c.translate(d * 128, -192 - hebt); c.rotate(d * (0.1 - hebt * 0.008)); blit(c, layer(ID + "braue" + d, -78, -50, 78, 30, b => braue(b, d))); c.restore(); }
  c.save(); c.translate(0, -130 - hol * 12 + ruck * 5); c.scale(1 + hol * 0.14 + (ruhig ? 0 : g.wind < 0 ? 0.05 : 0), 1 - hol * 0.1); if (!niest) blase(c, g.blase); blit(c, layer(ID + "nase", -58, -54, 58, 42, nase)); c.restore();
  const o = niest ? (n < NIES ? [22 + hol * 10, 6 + hol * 18] : [44 + ruck * 10, 12 + ruck * 24]) : [g.breit, g.hoch];
  mund(c, o[0], o[1], 0, -60 + hoch * 9, niest ? 0 : g.spitz);
  c.restore(); c.restore();
  blit(c, layer(ID + "kante" + W, s.x0 - 20, 294, s.x1 + 20, FT + 26, b => kante(b, s.x0 - 20, s.x1 + 20)));
  for (const d of [-1, 1]) blit(c, layer(ID + "hand" + d, -108, -34, 108, 52, b => hand(b, d)), M + d * 452, 313);
}

// ---------- Wind ----------
const BAHNEN = [[122, 0.47], [276, 0.43], [440, 0.47]];   // Höhe am Tor; so nah kommt die Spitze beim Einatmen dem Mund
/** Luftströme als breite Pfeile: kühl von den Toren zum Mund, warm vom Mund zu den Toren. Bei „Weniger Bewegung“ stehen sie */
function wehen(c, s, g, wolken) {
  const k = Math.abs(g.wind); if (k < 0.02) return;
  const [mx, my] = mundOrt(), aus = g.wind > 0, zeit = g.zeit - (aus ? 5 : 2), steht = s.calm || s.still, lauf = steht ? 1 : smooth(clamp(zeit / 0.5, 0, 1));
  for (const d of [-1, 1]) {
    // Atemwolken, werden nach außen größer und dünner
    if (aus && wolken && !steht) for (let i = 0; i < 4; i++) { const u = (zeit * 0.8 + i * 0.382) % 1; hauch(c, mx + d * (50 + u * 560), my + (i % 3 - 1) * u * 170 + u * 20, 34 + u * 120, 0.8 * k * (1 - u) * clamp(u * 8, 0, 1)); }
    for (const [i, [y1, nah]] of BAHNEN.entries()) strom(c, u => [mx + d * mix(66, M - 62, u), mix(my, y1, 1 - (1 - u) * (1 - u))], aus ? 0.02 : 1, aus ? lauf * 0.93 : mix(0.94, nah, lauf), aus, k, steht ? 0 : zeit + i * 0.13);
  }
}
/** Ein Strom entlang ort(u) von u0 zur Spitze u1 */
function strom(c, ort, u0, u1, aus, k, zeit) {
  const lang = Math.abs(u1 - u0), n = 9, p = []; if (lang < 0.12) return;
  for (let i = 0; i <= n; i++) p.push(ort(mix(u0, u1, i / n)));
  const rand = q => p.map(([x, y], i) => { const [ax, ay] = p[Math.max(0, i - 1)], [bx, by] = p[Math.min(n, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, w = q * mix(5, 21, i / n); return [x - (by - ay) / l * w, y + (bx - ax) / l * w]; });
  const [ex, ey] = p[n], [vx, vy] = p[n - 1], l = Math.hypot(ex - vx, ey - vy) || 1, ux = (ex - vx) / l, uy = (ey - vy) / l;
  c.save(); c.globalAlpha = 0.95 * k; c.lineJoin = c.lineCap = "round";
  shape(c, poly([...rand(1), [ex - uy * 44 - ux * 8, ey + ux * 44 - uy * 8], [ex + ux * 56, ey + uy * 56], [ex + uy * 44 - ux * 8, ey - ux * 44 - uy * 8], ...rand(-1).reverse()]), aus ? "#fff0c2" : "#9fe9ff", INK, 5);
  // Der helle Strich darin läuft in Windrichtung
  c.strokeStyle = "#fff"; c.lineWidth = 7; c.setLineDash([44, 52]); c.lineDashOffset = -zeit * 420; c.beginPath(); p.forEach(([x, y], i) => i > 1 && c.lineTo(x, y)); c.stroke();
  c.restore();
}
/** Eine Socke des Riesen als Windsack an der vorderen Torecke */
function windsocke(c, s, g, d) {
  const x = M + d * (M - GOAL_W - 4), y = 304, zug = s.calm ? g.wind : g.wind * (1 + Math.sin(s.t * 13 + d) * 0.05), richt = zug > 0 ? d : -d, k = Math.abs(zug);
  c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); c.moveTo(x, y + 150); c.lineTo(x, y - 12); c.stroke(); c.strokeStyle = "#ffd76a"; c.lineWidth = 5; c.stroke(); shape(c, ell(x, y - 16, 7.5), "#ffd76a", INK, 3);
  // Glieder vom Bund zur Spitze: hängen in der Ruhe, stehen im Wind waagerecht
  const p = [[x, y]]; let a = Math.PI / 2;
  for (let i = 1; i <= 6; i++) { const ziel = Math.PI / 2 - richt * k * (1.42 - i * 0.02) + (s.calm ? 0 : Math.sin(s.t * (k > 0.1 ? 11 : 1.6) - i * 0.8 + d) * (0.03 + k * 0.05) * i * 0.5); a = ziel; p.push([p[i - 1][0] + Math.cos(a) * 15.5, p[i - 1][1] + Math.sin(a) * 15.5]); }
  const breite = [20, 19, 18, 18, 21, 18, 11], seite = q => p.map(([px, py], i) => { const [ax, ay] = p[Math.max(0, i - 1)], [bx, by] = p[Math.min(6, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1; return [px - (by - ay) / l * breite[i] * q, py + (bx - ax) / l * breite[i] * q]; });
  const o = seite(1), u = seite(-1), form = b => { o.forEach(([px, py], i) => (i ? b.lineTo(px, py) : b.moveTo(px, py))); b.quadraticCurveTo(p[6][0] * 2 - p[5][0], p[6][1] * 2 - p[5][1], ...u[6]); for (let i = 5; i >= 0; i--) b.lineTo(...u[i]); b.closePath(); };
  shape(c, form, BUND, INK, 7);
  for (let i = 1; i < 5; i++) { c.fillStyle = RINGEL[i % 2]; c.beginPath(); c.moveTo(...o[i]); c.lineTo(...o[i + 1]); c.lineTo(...u[i + 1]); c.lineTo(...u[i]); c.closePath(); c.fill(); }
  c.lineWidth = 2.5; c.strokeStyle = INK; c.beginPath(); form(c); c.stroke();
}
const hauch = (c, x, y, r, a) => { c.globalAlpha = a; c.save(); c.translate(x, y); c.scale(r / 50, r / 50); blit(c, layer(ID + "hauch", -56, -56, 56, 56, b => { for (const [dx, dy, q] of [[0, 4, 46], [-20, -10, 28], [18, -14, 30], [22, 16, 24]]) glow(b, dx, dy, q, "242,246,255", 0.8); }, 0.7)); c.restore(); c.globalAlpha = 1; };
/** Niesen: Schneewolke aus dem Mund nach beiden Seiten */
function wolke(c, n) {
  const q = (n - NIES) / 0.8; if (q < 0 || q > 1) return;
  const [mx, my] = mundOrt(), e = 1 - (1 - q) * (1 - q) * (1 - q), r = rng(5);
  for (let i = 0; i < 30; i++) { const a = r(-0.75, 0.7), w = r(60, 620) * e, d = i % 2 ? 1 : -1; hauch(c, mx + d * Math.cos(a) * w, my + Math.sin(a) * w * 0.75, r(50, 110) * (0.4 + e), 1 - q); }
}

export default ({ fieldLines, front }) => ({
  bg(b, R) { frisch(); himmel(b, R); kissen(b); eis(b, R, { fieldLines, front }); },
  mid(c, s) {
    frisch(); const g = atem(s); riese(c, s, g, false); wehen(c, s, g, true); wolke(c, g.nies);
    if (s.st) for (const d of [-1, 1]) windsocke(c, s, g, d);   // ohne st: Standbild unter der niedrigen Grafik, dort zeichnet lite die Socken
  },
  lite(c, s) { frisch(); const g = atem(s); riese(c, s, g, true); wehen(c, s, g, false); for (const d of [-1, 1]) windsocke(c, s, g, d); },
  // Flocken schweben, ziehen zum Mund, bleiben beim Anhalten stehen und fliegen als Striche hinaus
  air(c, s) {
    if (s.calm) return; frisch();
    const g = atem(s), [mx, my] = mundOrt(), sog = verlauf(g.zeit, [[0, 0], [2, 0], [4, 1], [5, 1], [7.4, 0], [8, 0]])[1], n = g.nies;
    c.lineCap = "round";
    for (let i = 0; i < 36; i++) {
      const [sx, sy] = streu(i + 1), x0 = sx * W, y0 = (sy * 640 + s.t * (18 + (i % 5) * 7)) % 640 - 110, k = 1 - 0.4 * sog, x = mx + (x0 - mx) * k + Math.sin(s.t * 0.9 + i) * 12, y = my + (y0 - my) * (1 - 0.25 * sog), r = 1.8 + (i % 3) * 0.9;
      const a = clamp((y0 + 110) / 60, 0, 1) * clamp((530 - y0) / 60, 0, 1) * 0.85; c.fillStyle = c.strokeStyle = `rgba(255,255,255,${a})`;
      const zug = (x0 - mx) * (g.wind > 0 ? 0.05 : -0.022) * Math.abs(g.wind);
      if (Math.abs(zug) > 5) { c.lineWidth = r * 1.7; c.beginPath(); c.moveTo(x - zug, y - (y0 - my) * 0.03 * g.wind); c.lineTo(x, y); c.stroke(); } else { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    }
    // Nach dem Niesen rutscht der Schnee aus den Tannen
    if (n > NIES && n < 3) for (let i = 0; i < 34; i++) { const [sx, sy] = streu(i + 7), q = n - NIES - sy * 0.7; if (q < 0) continue; const y = 70 + sy * 60 + q * 190 + q * q * 160; if (y > 330) continue; c.fillStyle = "rgba(248,250,255,.92)"; c.beginPath(); c.arc(mx + (sx - 0.5) * 660 + Math.sin(q * 4 + i) * 9, y, 3.5 + (i % 4) * 2, 0, TAU); c.fill(); }
  },
  // Heller Rand, damit der Ball vor Mund und Backen nie verschwindet; im Wind zeigt eine Fahne, wohin es ihn schiebt
  amBall(c, b, s) {
    if (b.fx) return; const g = atem(s), hoch = clamp((530 - b.y) / 80, 0, 1), k = Math.abs(g.wind) * hoch;
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, b.r + 2.5, 0, TAU); c.stroke();
    if (k < 0.05 || s.st.ph !== "play") return;
    const d = (b.x < W / 2 ? -1 : 1) * Math.sign(g.wind); c.lineCap = "round"; c.strokeStyle = `rgba(240,246,255,${0.8 * k})`; c.lineWidth = 4;
    for (const [i, y] of [-0.62, 0, 0.62].entries()) { const x = b.x - d * (b.r + 12 + (i === 1 ? 6 : 0) + (s.calm ? 0 : ((s.t * 3 + i * 0.3) % 1) * 10)); c.beginPath(); c.moveTo(x, b.y + y * b.r); c.lineTo(x - d * (i === 1 ? 30 : 20), b.y + y * b.r); c.stroke(); }
  },
  ereignis(e, fx, s) { if (e.k === ID + "hatschi" && !s.calm) fx.shake(10); },
  // Szenen des Labors: Sekunden im Atemzug, Ball hoch in der Luft; „wach“ = nach dem Abpfiff
  szenen: [["ruhe", 1.2, 0.58], ["ein", 2.7, 0.2], ["halt", 4.3, 0.64], ["aus", 5.7, 0.68], ["wach", 0, 0.5]].map(([name, zeit, x]) => ({ name, bild: 26, takte: 480, w: { koepfe: ["tina", "moai"] }, stelle(st, w) {
    if (st.ix) st.ix.arena.ab = st.el - zeit; if (name === "wach") st.ph = "end";
    st.p[0].x = w * 0.3; st.p[1].x = w * 0.76; Object.assign(st.b, { x: w * x, y: 330, vx: 0, vy: -560 });
  } })),
});
