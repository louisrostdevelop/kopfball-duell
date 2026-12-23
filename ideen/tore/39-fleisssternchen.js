// Fleißsternchen: Das Stadion ist ein gebastelter Schuhkarton. Eine Riesenkinderhand drückt dem Schützen einen Stern auf, dem Gegner schwirrt ein Bienchen auf die Backe.
import * as K from "../kit.js";
const { INK, TAU, COL, GOAL_W, W, at, aus, back, blit, box, clamp, drawHead, drawWornShoe, einmal, ell, eo, feld, glow, inside, layer, lin, linX, mix, poly, shape, smooth, star, strich } = K;
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const PAPPE = "#d39a5c", PHELL = "#edbd82", PTIEF = "#a26a37", KLEBE = "rgba(255,250,225,.82)", PAPIER = "#5cc759", MARINE = "#2b3f86", CREME = "#fff3da", HAUT = "#f2b489", HHELL = "#ffd2ad", HTIEF = "#d98a62", GOLD = "#ffcc2b", GHELL = "#fff08a", GTIEF = "#ee9a12";
const FILZ = ["#e8453c", "#2f6fe0", "#f29a1c", "#2e9c56", "#8a4fd0", "#e0509a"];

const streifen = (c, x, y, w, rot) => at(c, x, y, rot, 1, () => { const p = poly([[-w, -14], [-w + 5, -8], [-w, -2], [-w + 5, 5], [-w, 14], [w, 14], [w - 5, 6], [w, 0], [w - 5, -7], [w, -14]]); shape(c, p, KLEBE, "rgba(120,90,50,.55)", 3); c.beginPath(); c.moveTo(-w + 12, -6); c.lineTo(w - 14, -8); strich(c, 4, "rgba(255,255,255,.8)"); });
// ---------- Schuhkarton: Rückwand, zwei Seitenwände, dicke Pappkante; alles in Feldmaßen ----------
const HL = 44, HR = 1212, HB = -112, HO = -372, TIEF = 0.76;            // hintere Ecken (x), Bodenkante, Oberkante; Seiten laufen schräg nach vorn
const VX = 400;                                                        // so weit laufen die Seitenwände nach außen
/** Punkt auf einer Seitenwand: k = 0 hinten bis 1 weit vorn, h = 0 Boden bis 1 Oberkante */
const seitP = (f, k, h) => [f < 0 ? HL - k * VX : HR + k * VX, mix(HB + k * VX / TIEF, HO - k * VX * 0.62, h)];
const wellen = (c, a, b, d) => {   // Schnittkante: helle Deckschichten, dazwischen die Welle
  const [x0, y0] = a, [x1, y1] = b, n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 17)); const kante = q => { q.moveTo(x0, y0); q.lineTo(x1, y1); q.lineTo(x1, y1 - d); q.lineTo(x0, y0 - d); q.closePath(); };
  shape(c, kante, PHELL, INK, 7); c.beginPath(); for (let k = 0; k <= n * 2; k++) { const z = k / (n * 2), x = mix(x0, x1, z), y = mix(y0, y1, z) - (k % 2 ? d - 6 : 6); (k ? c.lineTo : c.moveTo).call(c, x, y); } strich(c, 4.5, PTIEF); shape(c, kante, null, INK, 7);
};
const rueckwand = c => {
  const p = box(HL, HO, HR - HL, HB - HO, 0); shape(c, p, lin(c, HO, HB, [[0, "#e6b174"], [1, "#c98d4f"]]), INK, 7);
  inside(c, p, () => { c.beginPath(); for (let x = HL; x < HR; x += 15) { c.moveTo(x, HO); c.lineTo(x, HB); } strich(c, 2.5, "rgba(140,84,36,.17)"); c.fillStyle = linX(c, HL, HL + 90, [[0, "rgba(80,40,20,.35)"], [1, "rgba(80,40,20,0)"]]); c.fillRect(HL, HO, 90, 300); c.fillStyle = linX(c, HR - 90, HR, [[0, "rgba(80,40,20,0)"], [1, "rgba(80,40,20,.35)"]]); c.fillRect(HR - 90, HO, 90, 300); });
  shape(c, p, null, INK, 7); wellen(c, [HL - 4, HO], [HR + 4, HO], 24);
};
const seitenwand = (c, f) => {
  const P = [seitP(f, 0, 0), seitP(f, 0, 1), seitP(f, 1, 1), seitP(f, 1, 0)]; shape(c, poly(P), linX(c, P[0][0], P[2][0], [[0, f < 0 ? "#a8703a" : "#b87f45"], [0.4, "#c98f52"]]), INK, 7);
  // mit Filzstift gemaltes Tor
  const g = (k, h) => seitP(f, k, h), ln = (...q) => q.forEach(([x, y], j) => (j ? c.lineTo : c.moveTo).call(c, x, y));
  c.beginPath(); for (let j = 1; j < 6; j++) { const k = 0.05 + j * 0.033; ln(g(k, 0.02), g(k, 0.47)); } for (let j = 1; j < 6; j++) ln(g(0.05, j * 0.08), g(0.25, j * 0.08)); strich(c, 4, "rgba(255,255,255,.75)"); c.beginPath(); ln(g(0.05, 0), g(0.05, 0.48), g(0.25, 0.48), g(0.25, 0)); strich(c, 13, "#2f6fe0"); c.beginPath(); ln(g(0.05, 0.02), g(0.05, 0.47), g(0.25, 0.47)); strich(c, 4, "#8fb6ff");
  const a = seitP(f, 0, 1), b = seitP(f, 1, 1); wellen(c, a, b, 26);
};
/** Filzstift-Zuschauer, 0,0 = Kopfmitte; hoch: Arme oben */
const fan = (c, f, hoch) => {
   c.beginPath(); c.arc(1, 0, 19, 0.3, 6.5); c.moveTo(-6, -5); c.lineTo(-6, -2); c.moveTo(7, -5); c.lineTo(7, -2); c.moveTo(-8, 5); c.quadraticCurveTo(0, hoch ? 17 : 11, 9, 4); c.moveTo(0, 20); c.lineTo(0, 40); c.moveTo(0, 29); c.lineTo(-25, hoch ? -8 : 38); c.moveTo(0, 29); c.lineTo(25, hoch ? -8 : 38); c.moveTo(0, 40); c.lineTo(-8, 52); c.moveTo(0, 40); c.lineTo(8, 52); strich(c, 3.6, f); c.globalAlpha *= 0.28; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fillStyle = f; c.fill();
};
// ---------- Schultisch dahinter: Deckel, Becher mit Buntstiften, Klebestift ----------
const deckel = c => {
  const p = box(-250, -150, 500, 330, 10); shape(c, p, "#e8574f", INK, 8); inside(c, p, () => { c.fillStyle = "#ff7a6b"; c.fillRect(-250, -150, 500, 42); c.fillStyle = "#fff3da"; c.fillRect(-250, -92, 500, 13); c.fillRect(-250, -70, 500, 7); });
  shape(c, box(-226, -44, 150, 92, 8), "#fff", INK, 5); at(c, -152, 4, 0, 1, () => { shape(c, q => { q.moveTo(-52, 20); q.lineTo(-52, -22); q.quadraticCurveTo(-30, -14, -16, -24); q.quadraticCurveTo(2, 2, 40, 2); q.quadraticCurveTo(56, 6, 54, 20); q.closePath(); }, "#ff8a2a", INK, 5); shape(c, box(-55, 18, 112, 11, 5), "#fff", INK, 4); });
};
const becher = c => {
  [[-46, -0.2, "#ff5a5f"], [-16, -0.06, "#ffcc2b"], [16, 0.07, "#3fb96b"], [48, 0.2, "#3f8cff"]].forEach(([x, w, f]) => at(c, x, -40, w, 1, () => { shape(c, box(-16, -170, 32, 190, 2), f, INK, 6); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(-10, -166, 7, 180); shape(c, poly([[-16, -168], [16, -168], [4, -212], [-4, -212]]), "#f3d3a0", INK, 6); shape(c, poly([[-7, -198], [7, -198], [0, -220]]), f, INK, 4); }));
  const p = q => { q.moveTo(-84, -96); q.lineTo(84, -96); q.lineTo(74, 120); q.lineTo(-74, 120); q.closePath(); }; shape(c, p, linX(c, -84, 84, [[0, "#7fd6e8"], [0.4, "#c9f4fb"], [1, "#3f9fb8"]]), INK, 7); shape(c, box(-92, -110, 184, 24, 10), "#e6fbff", INK, 6);
};
const klebestift = c => { shape(c, box(-30, -120, 60, 60, 12), "#fffef4", INK, 6); shape(c, box(-40, -74, 80, 200, 8), linX(c, -40, 40, [[0, "#ffd84a"], [0.35, "#fff0a0"], [1, "#e8a51c"]]), INK, 7); c.fillStyle = "#e8453c"; c.fillRect(-36, -20, 72, 60); };
const watte = c => { const T = [[-58, 6, 32], [-24, -16, 40], [20, -20, 44], [58, 2, 34], [0, 14, 42]]; T.forEach(([x, y, r]) => shape(c, ell(x, y, r), "#fff", INK, 10)); T.forEach(([x, y, r]) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }); T.forEach(([x, y, r]) => { c.beginPath(); c.arc(x + 3, y + 3, r * 0.66, 0.5, 2.4); strich(c, 5, "#cfdcf2"); }); c.beginPath(); for (const [x, y] of [[-84, -14], [86, -18], [40, -62], [-40, -56]]) { c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 11, x + 16, y - 3); } strich(c, 4, "#fff"); };
const knetball = (c, r) => { shape(c, q => { for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, d = r * (1 + Math.sin(a * 5) * 0.035 + Math.sin(a * 3 + 1) * 0.03); (k ? q.lineTo : q.moveTo).call(q, Math.cos(a) * d, Math.sin(a) * d); } q.closePath(); }, "#f4f1ea", INK, 5); inside(c, ell(0, 0, r * 0.95), () => { c.fillStyle = "rgba(120,110,140,.28)"; c.beginPath(); c.arc(0, 0, r * 1.2, 0, TAU); c.arc(-r * 0.2, -r * 0.25, r, 0, TAU, true); c.fill(); for (const [x, y, s] of [[0, 0, 0.36], [0.8, -0.35, 0.3], [-0.72, -0.55, 0.28], [-0.62, 0.66, 0.3], [0.5, 0.82, 0.28]]) shape(c, ell(x * r, y * r, s * r, s * r * 0.86, x), "#3a3a52", null); c.beginPath(); for (const q of [5, 10, 15]) c.ellipse(r * 0.42, r * 0.28, q * 0.7, q, 0.5, 2.6, 5.6); strich(c, 2.4, "rgba(100,90,120,.55)"); }); };
const bienchen = c => {   // Aufkleber: Biene mit weißem Rand, 0,0 = Mitte
  c.fillStyle = "#fff"; const um = q => { q.ellipse(0, 3, 29, 22, 0, 0, TAU); q.moveTo(8, -14); q.ellipse(-7, -17, 17, 15, -0.3, 0, TAU); q.ellipse(13, -17, 16, 14, 0.4, 0, TAU); }; c.beginPath(); um(c); strich(c, 13, INK); c.beginPath(); um(c); strich(c, 6, "#fff"); c.fill();
  for (const [x, w] of [[-6, -0.35], [11, 0.35]]) shape(c, ell(x, -17, 10, 13, w), "#c9efff", INK, 3.5);
  shape(c, ell(0, 3, 23, 16), "#ffd23f", INK, 4); inside(c, ell(0, 3, 21, 14), () => { c.fillStyle = INK; c.fillRect(-13, -20, 7, 50); c.fillRect(0, -20, 7, 50); }); c.fillStyle = INK; c.beginPath(); c.arc(14, 0, 2.8, 0, TAU); c.fill(); c.beginPath(); c.arc(14, 5, 5, 0.2, 2.2); strich(c, 2.6, INK);
};
const goldstern = (c, r) => {   // Klebestern mit weißem Stanzrand
  const p = star(0, 0, r * 0.53, r, 5); c.lineJoin = "round"; c.beginPath(); p(c); strich(c, r * 0.34, INK); c.beginPath(); p(c); strich(c, r * 0.22, "#fff"); shape(c, p, lin(c, -r, r, [[0, GHELL], [0.45, GOLD], [1, GTIEF]]), INK, 4.5);
  inside(c, p, () => { c.fillStyle = "rgba(255,255,255,.42)"; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5, b = a - Math.PI / 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(b) * r * 0.53, Math.sin(b) * r * 0.53); c.fill(); } });
  c.beginPath(); c.ellipse(-r * 0.2, -r * 0.26, r * 0.13, r * 0.06, -0.7, 0, TAU); c.fillStyle = "#fff"; c.fill();
};
/** Kinderhand mit Zeigegeste von oben gesehen, 0,0 = Kuppe des Zeigefingers, zeigt nach unten; drei Finger zur Faust gerollt, der Daumen liegt am Zeigefinger an */
const ZEIGE = [[0, -30], [2, -110], [-6, -236]], DAUMEN = [[-6, -300], [84, -262], [57, -150]], ROLL = [[-62, -206, 60], [-112, -218, 56], [-156, -238, 48]];
const zugP = (c, p) => { c.beginPath(); c.moveTo(...p[0]); c.quadraticCurveTo(...p[1], ...p[2]); };
const ballen = q => { q.moveTo(28, -236); q.bezierCurveTo(46, -290, 40, -330, 18, -372); q.lineTo(-146, -372); q.bezierCurveTo(-166, -340, -190, -300, -181, -244); q.bezierCurveTo(-130, -222, -40, -216, 28, -236); q.closePath(); };
const faust = (c, dx, dy, w, f) => ROLL.forEach(([x, y, br]) => { c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + 5 + dx, -276 + dy); strich(c, br + w, f); });
const nagel = (c, x, y, w, b, h) => at(c, x, y, w, 1, () => { const p = q => { q.moveTo(-b, -h * 0.35); q.quadraticCurveTo(-b, -h, 0, -h); q.quadraticCurveTo(b, -h, b, -h * 0.35); q.lineTo(b * 0.92, h * 0.55); q.quadraticCurveTo(0, h * 1.25, -b * 0.92, h * 0.55); q.closePath(); }; shape(c, p, "#ffe3da", HTIEF, 5); c.beginPath(); c.moveTo(-b * 0.42, -h * 0.5); c.lineTo(-b * 0.42, h * 0.35); strich(c, 5, "#fff"); });
const riesenhand = c => {
  c.lineCap = c.lineJoin = "round";
  c.beginPath(); ballen(c); strich(c, 15, INK); faust(c, 0, 0, 15, INK); zugP(c, DAUMEN); strich(c, 72, INK); zugP(c, ZEIGE); strich(c, 75, INK);
  c.beginPath(); ballen(c); c.fillStyle = HAUT; c.fill();
  // Faust: kurze Fingerglieder, unten weggerollt (Schatten), oben Knöchel
  faust(c, 0, 0, 0, HTIEF); faust(c, 2, -15, -7, HAUT);
  c.beginPath(); for (const x of [-89, -136]) { c.moveTo(x - 2, x < -100 ? -210 : -194); c.quadraticCurveTo(x, -240, x + 6, -264); } strich(c, 6.5, INK);
  c.beginPath(); for (const [x, y, br] of ROLL) { c.moveTo(x - br * 0.26, y - 2); c.quadraticCurveTo(x + 2, y + 8, x + br * 0.28, y - 3); } strich(c, 5, "#b9694a");
  c.beginPath(); for (const [x] of ROLL) { c.moveTo(x - 9, -262); c.quadraticCurveTo(x + 2, -270, x + 13, -263); } strich(c, 9, HHELL);
  // Daumen liegt seitlich an
  zugP(c, DAUMEN); strich(c, 57, HTIEF); c.save(); c.translate(-4, -4); zugP(c, DAUMEN); strich(c, 46, HAUT); c.restore();
  c.fillStyle = HAUT; c.beginPath(); c.ellipse(-22, -306, 52, 40, 0.2, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(44, -268); c.quadraticCurveTo(66, -248, 66, -214); strich(c, 10, HHELL); nagel(c, 59, -156, 0.16, 14, 17);
  zugP(c, ZEIGE); strich(c, 75, INK); zugP(c, ZEIGE); strich(c, 60, HTIEF); c.save(); c.translate(-3, -4); zugP(c, ZEIGE); strich(c, 50, HAUT); c.restore();
  c.fillStyle = HAUT; c.beginPath(); c.ellipse(-20, -268, 44, 38, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-17, -84); c.lineTo(-18, -200); strich(c, 10, HHELL);
  c.beginPath(); for (const [x, y, w] of [[0, -166, 13], [0, -177, 10], [-6, -262, 14], [-60, -290, 11], [-108, -293, 11], [-150, -296, 9]]) { c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 8, x + w, y); } strich(c, 5, HTIEF);
  nagel(c, 0, -37, 0, 18, 21);
  c.fillStyle = "#3f8cff"; for (const [x, y, r] of [[-84, -336, 11], [-64, -326, 5]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  // Pflaster am Zeigefinger
  at(c, 0, -112, 0.06, 1, () => { shape(c, box(-42, -18, 84, 36, 14), "#ffe08a", INK, 5.5); shape(c, box(-15, -13, 30, 26, 4), "#fff6d8", "#d8a94a", 3); c.fillStyle = "#e8453c"; for (const x of [-28, 28]) { c.beginPath(); c.arc(x, 0, 5, 0, TAU); c.fill(); } });
};
/** Ringelärmel: vom Handgelenk gerade nach oben aus dem Bild */
const aermel = c => {
  const p = q => { q.moveTo(-160, -366); q.quadraticCurveTo(-64, -330, 34, -366); q.lineTo(112, -1300); q.lineTo(-250, -1300); q.closePath(); };
  shape(c, p, CREME, INK, 8);
  inside(c, p, () => { c.lineCap = "butt"; for (let k = 0; k < 11; k++) { const y = -446 - k * 80; c.beginPath(); c.moveTo(-280, y); c.quadraticCurveTo(-64, y + 46, 150, y); strich(c, 38, MARINE); } c.lineCap = "round"; c.fillStyle = "rgba(20,30,90,.22)"; c.beginPath(); c.moveTo(-160, -340); c.lineTo(-270, -1310); c.lineTo(-170, -1310); c.lineTo(-112, -340); c.fill(); });
  shape(c, p, null, INK, 8);
  shape(c, q => { q.moveTo(-172, -390); q.quadraticCurveTo(-64, -346, 46, -390); q.lineTo(40, -342); q.quadraticCurveTo(-64, -304, -164, -342); q.closePath(); }, MARINE, INK, 7); c.beginPath(); for (let k = 0; k < 8; k++) { const x = -146 + k * 24, b = Math.sin(k / 7 * 3.1) * 18; c.moveTo(x, -372 + b); c.lineTo(x, -350 + b); } strich(c, 4.5, "#6d84d6");
};
/** Schattenriss von Hand und Ärmel */
const handschatten = c => { const f = "#0d2145"; c.lineCap = c.lineJoin = "round"; c.fillStyle = f; c.beginPath(); ballen(c); c.fill(); faust(c, 0, 0, 8, f); zugP(c, DAUMEN); strich(c, 66, f); zugP(c, ZEIGE); strich(c, 68, f); c.beginPath(); poly([[-172, -350], [46, -350], [70, -760], [-210, -760]])(c); c.fill(); };
/** Zahnstocher mit Papierfähnchen */
const stocher = (c, w) => { shape(c, poly([[-5, 2], [-5, -128], [0, -146], [5, -128], [5, 2]]), "#f0cf95", INK, 4.5); shape(c, poly([[5, -132], [64 + w, -112 + w], [5, -90]]), "#ff5a5f", INK, 5); shape(c, ell(0, 4, 19, 10), "#ff9ac0", INK, 4.5); };

/** Figur mit angehobenem Kopf, damit der Schuh das Gesicht frei lässt */
const KOPF = 1.26, figur = (c, ch, col, r, o = {}) => { const d = o.dir || 1; drawWornShoe(c, undefined, d * r * 0.1, -r * 0.13, r * 0.38, d, col, 0, 1); drawHead(c, ch, 0, -r * KOPF, r, { dir: 1, look: 0, t: 1, ...o }); };
const PX = 292, GX = 720, RP = 88, RG = 84, DREH = -0.58;               // Plätze und Größen, Neigung der Hand
const aufbau = (s, t) => ({ klapp: back((t - 0.08) / 0.2) * aus(s, 0.2), boden: eo(t / 0.16) * aus(s, 0.2), ende: aus(s, 0.2) });
/** Tonpapier als Rasen, läuft nach vorn aus dem Bild */
const rasen = (c, boden) => {
  const y1 = 190, k1 = (y1 - HB) * TIEF, bp = poly([[HL, HB], [HR, HB], [HR + k1, y1], [HL - k1, y1]]);
  c.save(); c.globalAlpha *= clamp(boden * 1.5, 0, 1); shape(c, bp, PAPIER, INK, 6);
  inside(c, bp, () => { c.fillStyle = "#74d868"; for (let k = -4; k < 5; k += 2) { const q = (x, y) => 628 + x * (1 + (y - HB) * TIEF / 584), z = k * 130 + 65; c.beginPath(); c.moveTo(q(z, HB), HB); c.lineTo(q(z + 130, HB), HB); c.lineTo(q(z + 130, y1), y1); c.lineTo(q(z, y1), y1); c.fill(); } c.fillStyle = "rgba(20,70,40,.22)"; c.fillRect(-300, HB, 2200, 22); c.save(); c.setLineDash([46, 5]); c.beginPath(); c.moveTo(628, HB + 8); c.lineTo(628, y1); c.moveTo(808, -34); c.ellipse(628, -34, 180, 48, 0, 0, TAU); c.moveTo(-60, HB + 30); c.lineTo(1400, HB + 30); strich(c, 7, "rgba(255,255,255,.85)"); c.restore(); });
  c.restore();
};
/** Der Schatten der Hand fällt über beide und zieht sich dann zur echten Hand zusammen */
const schattenriss = (c, t, ruhig) => { const k = smooth((t - 0.14) / 0.2), hs = k * (1 - smooth((t - 0.56) / 0.2)), w = smooth((t - 0.5) / 0.24); if (hs < 0.01) return; c.save(); c.globalAlpha *= 0.5 * hs; at(c, mix(745, 330, w) + (ruhig ? 0 : Math.sin(t * 9) * 6) - (1 - k) * 260, mix(-44, 20, w) - (1 - k) * 120, mix(-1.02, -0.58, w), mix(2.35, 1.3, w), () => blit(c, layer("fs-schatten", -240, -770, 110, 12, handschatten, 0.6))); c.restore(); };
/** Seitenwände klappen von der hinteren Ecke auf */
const seiten = (c, k) => { for (const f of [-1, 1]) { const x = f < 0 ? HL : HR; c.save(); c.translate(x, HB); c.scale(1, Math.max(0.02, k)); c.translate(-x, -HB); blit(c, layer("fs-seite" + f, f < 0 ? HL - VX - 10 : HR - 10, HO - VX * 0.62 - 40, f < 0 ? HL + 10 : HR + VX + 10, HB + VX / TIEF + 10, q => seitenwand(q, f), 0.7)); c.restore(); } };

export default {
  name: "Fleißsternchen", satz: "Das Stadion ist ein Schuhkarton. Eine Riesenhand klebt dem Schützen einen Stern auf.",
  momente: [0.4, 0.8, 1.22],
  szene: {
    dur: K.ENDE, still: 1.22, hoch: 372, ball: true, react: { opp: ["daWeg", 0], me: ["daWeg", 0] }, reaktionen: { daWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s, a) {   // liegt hinter dem TOR-Band: Zimmer, Tisch, Karton
      const t = s.t, { klapp, boden, ende } = aufbau(s, t), ruhig = a.calm; if (boden < 0.02) return;
      feld(c, s, () => {
        c.save(); c.globalAlpha *= clamp(boden, 0, 1); c.fillStyle = lin(c, -760, -300, [[0, "#211b45"], [0.6, "#3b2f63"], [1, "#6a4c74"]]); c.fillRect(-900, -1500, 3200, 1900); glow(c, 1010, -560, 560, "255,196,120", 0.5); c.restore();
        // Riesige Bastelsachen hinter dem Karton
        const hint = back((t - 0.2) / 0.22) * ende; if (hint > 0.02) { c.save(); c.globalAlpha *= ende; c.beginPath(); c.rect(-900, -1500, 3200, 1500 + HB); c.clip(); at(c, 690, mix(-200, -430, hint), -0.07, 1, () => blit(c, layer("fs-deckel", -262, -162, 262, 190, deckel))); at(c, 1130, mix(-160, -470, hint), 0.03, 1, () => blit(c, layer("fs-becher", -130, -262, 130, 130, becher))); at(c, 985, mix(-180, -440, hint), -0.04, 0.95, () => blit(c, layer("fs-kleber", -48, -130, 48, 132, klebestift))); c.restore(); }
        rasen(c, boden);
        if (klapp > 0.02) {
          at(c, 0, HB, 0, 1, () => { c.translate(0, -HB); blit(c, layer("fs-rueck", HL - 14, HO - 34, HR + 14, HB + 8, rueckwand));
            // Heller Fleck hinter dem Schützen, daneben blasse Buntstift-Männchen, die eine Welle machen
            c.save(); c.beginPath(); c.rect(HL, HO, HR - HL, HB - HO); c.clip(); glow(c, PX, -215, 300, "255,240,205", 0.95); c.restore(); c.save(); c.globalAlpha *= 0.5;
            for (let j = 0; j < 3; j++) for (let k = 0; k < 18; k++) { const x = HL + 46 + k * 62 + (j % 2) * 26, w = ruhig ? (k + j) % 3 === 0 ? 1 : 0 : clamp(Math.sin(t * 9 - k * 0.55) * 2.2, 0, 1), y = HO + 50 + j * 72 - w * 13; if (x > HR - 30 || Math.abs(x - PX - 8) < 165) continue; const n = (k * 5 + j * 2) % 6, h = w > 0.45 ? 1 : 0; blit(c, layer(`fs-fan${n}${h}`, -32, -24, 32, 58, q => fan(q, FILZ[n], h)), x, y); } c.restore();
          }, klapp);
          seiten(c, klapp);
        }
        if (klapp > 0.6) { for (const [x, w] of [[150, 0.05], [520, -0.04], [900, 0.03]]) streifen(c, x, HB, 46, w); for (const [x, w] of [[HL, 1.5], [HR, 1.64]]) streifen(c, x, -290, 38, w); }
        schattenriss(c, t, ruhig);
        // Wattewolke am Faden, an die Kante geklebt
        if (hint > 0 && ende > 0.6) at(c, 1080, HO - 10, Math.sin(t * 5) * 0.05, Math.min(1, hint), () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 60); strich(c, 4, "#fff"); at(c, 0, 92, 0, 0.86, () => blit(c, layer("fs-watte", -110, -80, 120, 70, watte))); streifen(c, 0, 2, 24, 0.1); });
      });
    },
    front(c, s, a) {
      const t = s.t, { klapp, boden, ende } = aufbau(s, t), i = s.i, kP = s.col, kG = i ? COL.p1 : COL.p2, ruhig = a.calm, r0 = 54 / s.gr;
      einmal(s, "wand", 0.22, () => { a.shake(9); }); einmal(s, "kleb", 1.04, () => a.shake(13));
      feld(c, s, () => {
        if (boden < 0.02) return;
        // Seitenwände noch einmal vor die echten Tore, unterhalb des TOR-Bands
        if (klapp > 0.02) { c.save(); c.beginPath(); c.rect(-900, -330, 900 + HL, 900); c.rect(HR, -330, 1300, 900); c.clip(); rasen(c, boden); seiten(c, klapp); c.restore(); }
        const zs = back((t - 0.4) / 0.16) * ende; if (zs > 0.02) at(c, 1130, 6, 0.06, zs, () => stocher(c, Math.sin(t * 10) * 4));
        // Weg der Hand: herein, zielen, ausholen, fest aufdrücken und halten
        const da = eo((t - 0.5) / 0.24), hol = smooth((t - 0.84) / 0.13), k1 = smooth((t - 0.98) / 0.06), druck = k1 * (1 - 0.5 * smooth((t - 1.06) / 0.1)), klebt = t >= 1.035, zl = smooth(t / 0.3), rP = mix(r0, RP, zl * ende), rG = mix(r0, RG, zl * ende);
        const stirn = [PX + 10, -RP * (KOPF + 0.96)]; let hx = mix(PX - 330, PX - 4, da) - hol * (1 - k1) * 22, hy = mix(-900, stirn[1] - 92, da) - hol * (1 - k1) * 34; if (!ruhig && t < 0.98) hy += Math.sin(t * 14) * 4 * da; hx = mix(hx, stirn[0], k1); hy = mix(hy, stirn[1] + druck * 9, k1); hy -= (1 - ende) * 700; hx -= (1 - ende) * 460;
        // Schatten der Hand auf dem Feld
        const sa = smooth((t - 0.6) / 0.2) * ende; c.fillStyle = `rgba(20,40,70,${0.32 * sa})`; c.beginPath(); c.ellipse(mix(330, 200, da), -22, mix(520, 260, da), mix(80, 40, da), 0, 0, TAU); c.fill();
        for (const [x, r] of [[mix(startX(s, i), PX, zl), rP], [mix(startX(s, 1 - i), GX, zl), rG]]) { c.fillStyle = `rgba(10,50,30,${0.35 * ende})`; c.beginPath(); c.ellipse(x, 2, r * 0.9, 13, 0, 0, TAU); c.fill(); }
        // Knetball rollt aus
        const kb = eo(t / 0.4); at(c, mix(-40, 508, kb), -26 - Math.abs(Math.sin(kb * 9)) * 60 * (1 - kb), kb * 7, mix(0.6, 1.25, kb) * ende, () => knetball(c, 34));
        // Gegner: heil und rund, schaut zum Stern hinüber und grinst verlegen
        const gx = mix(startX(s, 1 - i), GX, zl * ende), biene = clamp((t - 0.95) / 0.2, 0, 1), sitzt = biene >= 1, wo = [GX + RG * 0.8, -RG * (KOPF - 0.4)], ruck = sitzt && !ruhig ? Math.sin((t - 1.15) * 40) * 0.05 * Math.exp(-(t - 1.15) * 12) : 0;
        at(c, gx, 0, ruck, 1, () => {
          figur(c, s.gegner, kG, rG, { dir: -1, mood: "", look: t > 0.24 && t < 1.02 ? Math.PI + 1.1 : Math.PI + 0.5, t });
          if (t > 1.02 && ende > 0.3) { const mx = -rG * 0.14, my = -rG * (KOPF - 0.4), w = rG * 0.36; const p = q => { q.moveTo(mx - w, my - 9); q.quadraticCurveTo(mx, my + 8, mx + w, my - 13); q.quadraticCurveTo(mx + w * 0.8, my + 21, mx - 2, my + 21); q.quadraticCurveTo(mx - w * 0.85, my + 21, mx - w, my - 9); }; shape(c, p, "#fff", INK, 5.5); inside(c, p, () => { c.beginPath(); for (const x of [-0.5, 0, 0.5]) { c.moveTo(mx + w * x, my - 20); c.lineTo(mx + w * x, my + 24); } c.moveTo(mx - w, my + 6); c.lineTo(mx + w, my + 5); strich(c, 3, INK); }); shape(c, p, null, INK, 5.5); c.fillStyle = "rgba(255,90,110,.55)"; c.beginPath(); c.ellipse(mx - w - 12, my - 12, 15, 9, 0, 0, TAU); c.fill(); }
        });
        const oh = (r, d) => { const k = back((t - 0.28) / 0.1) * (1 - smooth((t - (d > 0 ? 1.0 : 0.98)) / 0.04)); if (k > 0.02) at(c, d * r * 0.14, -r * (KOPF - 0.46), 0, k, () => { shape(c, ell(0, 0, r * 0.2, r * 0.22), "#7d1f33", INK, 5.5); c.fillStyle = "#ff8f8f"; c.beginPath(); c.ellipse(0, r * 0.12, r * 0.12, r * 0.07, 0, 0, TAU); c.fill(); }); };
        at(c, gx, 0, 0, 1, () => oh(rG, -1));
        // Bienchen-Aufkleber schwirrt mit Kringel vom Ärmel herüber auf die Backe
        const flug = q => { const z = [[GX + 330, -250], [GX + 232, -112], [GX + 184, -66], [GX + 132, -112], [GX + 178, -168], [GX + 222, -110], [GX + 150, -56], wo], u = Math.min(6.999, q * 7), k = Math.floor(u), e = u - k, g = n => z[clamp(n, 0, 7)], P = [g(k - 1), g(k), g(k + 1), g(k + 2)]; return [0, 1].map(m => 0.5 * (2 * P[1][m] + (P[2][m] - P[0][m]) * e + (2 * P[0][m] - 5 * P[1][m] + 4 * P[2][m] - P[3][m]) * e * e + (3 * P[1][m] - P[0][m] - 3 * P[2][m] + P[3][m]) * e ** 3)); };
        if (biene > 0 && ende > 0.5) {
          const spur = () => { c.beginPath(); for (let k = 9; k <= 60 * biene - 4; k++) { const [x, y] = flug(k / 60); (k > 9 ? c.lineTo : c.moveTo).call(c, x, y); } }; c.save(); c.setLineDash([2, 17]); spur(); strich(c, 12, INK); spur(); strich(c, 6, "#fff"); c.restore();
          const [x, y] = sitzt ? wo : flug(biene); at(c, x, y, sitzt ? 0.12 : Math.sin(t * 40) * 0.2, sitzt ? 1.42 + 0.3 * Math.exp(-(t - 1.15) * 30) : 1.35, () => bienchen(c));
        }
        // Schütze: schaut hoch, bekommt den Stern auf die Stirn gedrückt und schielt stolz hinauf
        const px = mix(startX(s, i), PX, zl * ende);
        at(c, px, 0, 0, 1 + druck * 0.07, () => {
          figur(c, s.ch, kP, rP, { dir: 1, mood: "", look: t > 0.24 ? -1.45 : 0, t });
          oh(rP, 1);
          if (klebt && ende > 0.03) {
            const m = -rP * KOPF; for (const f of [-1, 1]) { const x = rP * (0.14 + f * 0.27), y = m + rP * 0.03; shape(c, ell(x, y, rP * 0.2, rP * 0.235), "#fff", INK, 5); c.fillStyle = INK; c.beginPath(); c.arc(x - f * rP * 0.085, y - rP * 0.1, rP * 0.105, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - f * rP * 0.085 + 3, y - rP * 0.14, rP * 0.035, 0, TAU); c.fill(); }
            const n = m + rP; shape(c, q => { q.moveTo(-rP * 0.2, n - rP * 0.64); q.quadraticCurveTo(rP * 0.14, n - rP * 0.52, rP * 0.5, n - rP * 0.66); q.quadraticCurveTo(rP * 0.4, n - rP * 0.2, rP * 0.14, n - rP * 0.21); q.quadraticCurveTo(-rP * 0.12, n - rP * 0.22, -rP * 0.2, n - rP * 0.64); }, "#7d1f33", INK, 5.5); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-rP * 0.13, n - rP * 0.59); c.quadraticCurveTo(rP * 0.15, n - rP * 0.49, rP * 0.43, n - rP * 0.61); c.lineTo(rP * 0.37, n - rP * 0.47); c.quadraticCurveTo(rP * 0.14, n - rP * 0.38, -rP * 0.08, n - rP * 0.47); c.fill();
          }
        }, 1 - druck * 0.07);
        // Riesiger Handschatten liegt auch auf den Köpfen, dem Ball und der vorderen Seitenwand
        c.save(); c.beginPath(); for (const [x, y, r] of [[px, -rP * KOPF, rP], [gx, -rG * KOPF, rG], [mix(-40, 508, kb), -26, 34 * mix(0.6, 1.25, kb)]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.rect(-900, -330, 900 + HL, 900); c.clip(); schattenriss(c, t, ruhig); c.restore();
        // Strahlen beim Aufdrücken
        const str = clamp((t - 1.04) / 0.08, 0, 1) * clamp((ende - 0.75) * 4, 0, 1); if (str > 0) { const z = () => { c.beginPath(); for (let k = 0; k < 11; k++) { const w = Math.PI * (0.98 + k * 0.104) + 0.0, r1 = 100 + (k % 2) * 6, r2 = r1 + (k % 2 ? 26 : 44) * str; if (k > 2 && k < 6) continue; c.moveTo(stirn[0] + Math.cos(w) * r1, stirn[1] + Math.sin(w) * r1); c.lineTo(stirn[0] + Math.cos(w) * r2, stirn[1] + Math.sin(w) * r2); } }; z(); strich(c, 18, INK); z(); strich(c, 9, "#fff08a"); }
        const stern = (x, y) => at(c, x, y, 0.24, (1.04 + druck * 0.05) * (ende < 1 ? 0.3 + 0.7 * ende : 1), () => blit(c, layer("fs-stern", -112, -112, 112, 112, q => goldstern(q, 68))));
        if (klebt) stern(px + (stirn[0] - PX), ende < 1 ? stirn[1] * ende : stirn[1]);
        // Riesenhand
        if (da > 0 && ende > 0.02) { if (!klebt) stern(hx, hy); at(c, hx, hy, DREH, 0.98, () => { blit(c, layer("fs-aermel", -262, -1310, 124, -290, aermel, 0.7)); blit(c, layer("fs-hand", -200, -385, 165, 16, riesenhand)); }); }
      });
    },
  },
};
