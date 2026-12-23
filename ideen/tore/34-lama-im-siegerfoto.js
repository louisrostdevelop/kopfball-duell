// Lama im Siegerfoto: Aufstellen, Blitz, und auf dem Abzug ist nur das Lama. Das echte frisst schon am Rand.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, mix, poly, rohr, shape, smooth, star, strich } = K;
const WOLLE = "#fff6e6", WOLLED = "#e3cba8", WOLLEH = "#ffffff", KARA = "#d79255", KARAD = "#ad6636", KARAH = "#f0b87c", ROSA = "#ffa9ae", FLIED = "#b78cf2", FLIEDD = "#8557cf", FLIEDH = "#e0c8ff", HOLZ = "#b26f3c", HOLZD = "#7c4522", PAPIER = "#eaf3ff", PAPIERD = "#a9bde2", RISS = "#ffffff", LEDER = "#3c3350";
const form = (c, pfad, col, innen, lw = 5) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 17) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);
const flausch = (x, y, rx, ry, n, tief = 0.16, a0 = 0) => q => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * TAU, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; if (!i) q.moveTo(px, py); else { const m = a - Math.PI / n, k = 1 + tief * 1.9; q.quadraticCurveTo(x + Math.cos(m) * rx * k, y + Math.sin(m) * ry * k, px, py); } } q.closePath(); };

function bluete(c, x, y, r, rot, i) {
  at(c, x, y, rot, r / 30, () => {
    const p = q => { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; q.moveTo(Math.cos(a) * 17 + 15, Math.sin(a) * 17); q.arc(Math.cos(a) * 17, Math.sin(a) * 17, 15, 0, TAU); } };
    c.beginPath(); p(c); strich(c, 11, INK); c.fillStyle = [FLIED, FLIEDH, "#f7a8d8"][i % 3]; c.beginPath(); p(c); c.fill();
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); c.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); strich(c, 3.5, [FLIEDD, FLIED, "#d873b2"][i % 3]); }
    shape(c, ell(0, 0, 9), "#ffd64a", INK, 3.5);
  });
}
/** Lamagesicht von vorn, 0,0 = Maulmitte. kau: Kiefer seitlich -1..1, happen: Papierfetzen im Maul */
function gesicht(c, { kau = 0, happen = false, blick = 0, fern = 1, halm = true, zwinker = 0 } = {}) {
  const lw = 6 * fern;
  for (const d of [-1, 1]) at(c, d * 84, -196, d * 0.2 + (d > 0 ? 0.16 : 0), 1, () => form(c, q => { q.moveTo(-34, 24); q.bezierCurveTo(-46, -50, -30 + d * 10, -122, d * -8, -150); q.bezierCurveTo(34 + d * 10, -118, 46, -46, 34, 24); q.closePath(); }, WOLLE, () => { c.fillStyle = ROSA; c.beginPath(); c.moveTo(-16, 20); c.bezierCurveTo(-22, -40, -14, -90, d * -6, -118); c.bezierCurveTo(18, -84, 22, -40, 16, 20); c.fill(); c.fillStyle = WOLLED; c.beginPath(); c.ellipse(d * 40, -30, 13, 80, 0, 0, TAU); c.fill(); }, lw));
  form(c, flausch(0, -90, 142, 132, 15, 0.13, 0.2), WOLLE, () => { fleck(c, 0, 50, 190, 70, WOLLED); fleck(c, -128, -60, 36, 110, WOLLED); }, lw);
  // Gesicht in Karamell
  form(c, q => { q.moveTo(-104, -118); q.bezierCurveTo(-96, -196, 96, -196, 104, -118); q.bezierCurveTo(118, -60, 96, -20, 112, 40); q.lineTo(-112, 40); q.bezierCurveTo(-96, -20, -118, -60, -104, -118); q.closePath(); }, KARA, () => { fleck(c, 0, -120, 34, 100, KARAH); fleck(c, -112, -20, 34, 90, KARAD); fleck(c, 112, -20, 34, 90, KARAD); }, lw);
  // Unterkiefer mit schiefen Zähnen, kaut seitlich
  at(c, kau * 26, 0, kau * 0.07, 1, () => {
    form(c, q => { q.moveTo(-88, 30); q.bezierCurveTo(-96, 172, 96, 172, 88, 30); q.closePath(); }, WOLLE, () => { fleck(c, 0, 146, 90, 28, WOLLED); }, lw);
    form(c, q => { q.moveTo(-76, 34); q.bezierCurveTo(-74, 138, 74, 138, 76, 34); q.closePath(); }, "#7a2b45", () => fleck(c, 6, 116, 44, 20, "#ff8a96"), lw * 0.8);
    for (const [x, y, w, h, r] of [[-40, 74, 30, 44, 3.4], [-8, 74, 34, 52, 3.02], [28, 74, 30, 38, 3.3], [54, 116, 23, 34, 0.22], [8, 126, 22, 24, -0.2]]) at(c, x, y, r, 1, () => form(c, box(-w / 2, -h, w, h, 8), "#fff4c4", () => { c.fillStyle = "#e2c87c"; c.fillRect(-w, -11, w * 2, 14); }, lw * 0.72));
  });
  // Fetzen Foto steckt quer im Mundwinkel und ragt zum Bild hin heraus: weißer Rand, Bissspur, ein Stück Sepia
  if (happen) at(c, 74 + kau * 12, 44, 0.2 + kau * 0.09, 1, () => {
    const p = poly([[-60, -34], [176, -52], [190, 60], [164, 82], [138, 66], [112, 94], [84, 72], [56, 98], [28, 74], [-60, 66]]);
    form(c, p, RISS, () => { c.fillStyle = "#d9893f"; c.beginPath(); c.moveTo(-80, -8); c.lineTo(148, -24); c.lineTo(160, 120); c.lineTo(-80, 120); c.fill(); c.fillStyle = "#a35d28"; c.beginPath(); c.moveTo(-80, 40); c.lineTo(160, 24); c.lineTo(160, 130); c.lineTo(-80, 130); c.fill(); c.beginPath(); c.moveTo(-80, -8); c.lineTo(148, -24); c.lineTo(157, 90); strich(c, 4.5, INK); for (const [x, y] of [[164, 82], [138, 66], [112, 94], [84, 72], [56, 98], [28, 74]]) shape(c, ell(x, y + 8, 17), RISS, null); bluete(c, 108, 22, 25, 0.4, 0); }, lw);
  });
  // Halm
  if (halm) { rohr(c, q => { q.moveTo(66, 62); q.quadraticCurveTo(112, 74 + kau * 12, 140, 112 + kau * 20); }, 8, "#9bd04a"); at(c, 140, 114 + kau * 20, -2.3, 1, () => { for (const [x, y] of [[-4, -8], [-18, 3], [-4, 13], [-24, -9]]) shape(c, ell(x, y, 11, 7, 0.3), "#ffd64a", INK, 3.5); }); }
  // Schnauze: viel zu groß
  form(c, q => { q.moveTo(0, 66); q.bezierCurveTo(-26, 90, -122, 84, -130, 26); q.bezierCurveTo(-134, -46, -56, -76, 0, -76); q.bezierCurveTo(56, -76, 134, -46, 130, 26); q.bezierCurveTo(122, 84, 26, 90, 0, 66); q.closePath(); }, WOLLE, () => { fleck(c, 0, 82, 150, 30, WOLLED); fleck(c, -36, -48, 56, 16, WOLLEH, -0.16); }, lw);
  c.beginPath(); c.moveTo(0, 12); c.lineTo(0, 64); strich(c, lw * 0.9, INK);
  if (happen) { // zwei Zähne halten den Fetzen, die andere Backe ist prall
    for (const [x, y, w, h, q] of [[62, 62, 27, 38, -0.05], [92, 52, 25, 33, -0.24]]) at(c, x, y, q, 1, () => form(c, box(-w / 2, -8, w, h, 8), "#fff4c4", () => { c.fillStyle = "#e2c87c"; c.fillRect(-w, h - 18, w * 2, 14); }, lw * 0.72));
    c.beginPath(); c.moveTo(30, 77); c.quadraticCurveTo(100, 80, 122, 46); strich(c, lw, INK);
    const b = 1 + kau * 0.09; at(c, -112, 26, -0.1, b, () => form(c, q => { q.ellipse(0, 0, 58, 54, 0, 0, TAU); }, WOLLE, () => { fleck(c, 0, 46, 60, 20, WOLLED); fleck(c, -14, -34, 28, 10, WOLLEH); }, lw)); c.beginPath(); c.moveTo(-60, -4); c.quadraticCurveTo(-50, 26, -62, 54); strich(c, lw + 5, WOLLE);
  }
  shape(c, q => { q.moveTo(-54, -34); q.quadraticCurveTo(0, -54, 54, -34); q.quadraticCurveTo(40, 14, 0, 16); q.quadraticCurveTo(-40, 14, -54, -34); }, "#8c4b3c", INK, lw * 0.8); for (const d of [-1, 1]) fleck(c, d * 25, -16, 10, 15, INK, d * -0.6); fleck(c, -8, -34, 26, 5, "#c98372");
  for (const d of [-1, 1]) for (const [x, y] of [[78, 8], [98, 20], [80, 34]]) fleck(c, d * x, y, 4, 4, KARAD);
  // Schlafzimmerblick
  for (const d of [-1, 1]) {
    const x = d * 74, y = -104, r = 39; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(x + d * (24 + i * 5), y - 14 + i * 9); c.quadraticCurveTo(x + d * (46 + i * 4), y - 16 + i * 8, x + d * (56 + i), y - 32 + i * 15); } strich(c, 8, INK);
    form(c, ell(x, y, r, r), "#fff", () => { fleck(c, x + blick * 13, y + 12, 21, 22, "#4b2a1c"); fleck(c, x + blick * 13, y + 12, 13, 15, INK); fleck(c, x + blick * 13 + 8, y + 8, 6, 6, "#fff"); at(c, x, y, d * 0.12, 1, () => { c.fillStyle = KARAH; const zw = d > 0 ? zwinker * 26 : 0; c.fillRect(-60, -60, 120, (d > 0 ? 66 : 57) + zw); c.fillStyle = INK; c.fillRect(-60, (d > 0 ? 4 : -5) + zw, 120, 7); }); }, lw);
  }
  // Schopf und Kranz
  form(c, flausch(0, -214, 62, 40, 9, 0.24), WOLLE, () => fleck(c, 0, -178, 70, 22, WOLLED), lw);
  c.beginPath(); c.moveTo(-134, -158); c.quadraticCurveTo(0, -240, 134, -158); strich(c, 19, INK); strich(c, 10, "#4fae52");
  [[-134, -152, 34], [-90, -184, 38], [-40, -204, 36], [12, -208, 41], [64, -196, 35], [110, -172, 38], [142, -140, 30]].forEach(([x, y, r], i) => bluete(c, x, y, r, i * 0.7, i));
}
function kamera(c, t, geht, knips) { // Kasten auf drei Holzbeinen, schaut nach -x
  for (const [i, x] of [[0, 70], [1, -64], [2, 8]]) { const h = geht * Math.max(0, Math.sin(t * 34 + i * 2.1)) * 34, dx = geht * Math.sin(t * 34 + i * 2.1 + 1) * 26; rohr(c, q => { q.moveTo(x * 0.2, -176); q.lineTo(x + dx, -6 - h); }, 13, i === 2 ? HOLZD : HOLZ); shape(c, ell(x + dx, -5 - h, 12, 8), "#ffcf4a", INK, 4); }
  form(c, q => { q.moveTo(30, -306); q.quadraticCurveTo(112, -316, 128, -228); q.lineTo(138, -128); q.quadraticCurveTo(110, -146, 88, -124); q.lineTo(30, -190); q.closePath(); }, "#54466e", () => fleck(c, 122, -200, 26, 100, "#3a2f52"));
  shape(c, box(-40, -188, 88, 20, 5), HOLZD, INK, 5);
  form(c, box(-50, -312, 108, 128, 10), HOLZ, () => { c.fillStyle = "#d9935a"; c.fillRect(-60, -312, 130, 20); c.fillStyle = HOLZD; c.fillRect(-60, -204, 130, 30); });
  form(c, poly([[-50, -298], [-88, -286], [-74, -248], [-88, -210], [-50, -198]]), LEDER, () => { c.fillStyle = "#5c5078"; for (const x of [-60, -76]) c.fillRect(x, -310, 7, 120); });
  form(c, box(-124, -278, 44, 60, 9), "#ffcf4a", () => { c.fillStyle = "#d9932a"; c.fillRect(-130, -236, 60, 30); }); shape(c, ell(-126, -248, 13, 28), "#8fdcff", INK, 5); fleck(c, -129, -257, 4, 8, "#fff");
  // Blitzlampe auf langem Stiel: Schirm offen zur Gruppe, der Blitz sitzt in der Lampe
  rohr(c, q => { q.moveTo(-10, -314); q.lineTo(-10, -384); }, 9, "#ffcf4a");
  if (knips > 0.02) at(c, -58, -402, 0.2, knips, () => { glow(c, 0, 0, 260, "255,250,214", 0.95); shape(c, star(0, 0, 50, 112, 9), "#ffe066", INK, 6); });
  form(c, q => { q.moveTo(8, -424); q.lineTo(-50, -458); q.quadraticCurveTo(-34, -402, -50, -346); q.lineTo(8, -380); q.quadraticCurveTo(22, -402, 8, -424); q.closePath(); }, "#e9edf8", () => fleck(c, -20, -350, 60, 26, "#a9b4d6"), 6);
  shape(c, ell(-50, -402, 16, 56), knips > 0.02 ? "#fffbe0" : "#8fdcff", INK, 6);
}
/** Fotogrinsen: Zähne zeigen, Mund rutscht schief */
function grinsen(c, x, y, r, schief, dreh = 0.14) { at(c, x + r * dreh, y + r * 0.43, schief, r / 60, () => { form(c, q => { q.moveTo(-25, -9); q.quadraticCurveTo(0, -3, 25, -9); q.quadraticCurveTo(24, 16, 0, 16); q.quadraticCurveTo(-24, 16, -25, -9); q.closePath(); }, "#fff", () => { c.beginPath(); for (const u of [-12, 0, 12]) { c.moveTo(u, -12); c.lineTo(u, 20); } c.moveTo(-30, 4); c.lineTo(30, 4); strich(c, 2.5, "#8b93b5"); }, 4.5); }); }

const FX = 850, FB = 760, FH = 524, FY = -112;                         // Abzug: Mitte, Breite, Höhe
// Drei Bisse an der Ecke zum Lama hin: Kreise [x, y, r], die sich schneiden; die Kontur läuft innen von Schnitt zu Schnitt
const L0 = -FB / 2, O0 = -FH, BISS = [[L0 + 268, O0 + 4, 62], [L0 + 148, O0 + 62, 92], [L0 + 38, O0 + 144, 62]];
const treff = ([x, y, r], [u, v, q]) => { const d = Math.hypot(u - x, v - y), a = (r * r - q * q + d * d) / 2 / d, h = Math.sqrt(r * r - a * a), nx = (u - x) / d, ny = (v - y) / d; return [x + a * nx - h * ny, y + a * ny + h * nx]; };
const SCHN = (() => { const [A, B, C] = BISS, p = [[A[0] + Math.sqrt(A[2] ** 2 - (O0 - A[1]) ** 2), O0], null, null, [L0, C[1] + Math.sqrt(C[2] ** 2 - (L0 - C[0]) ** 2)]]; for (const [k, a, b] of [[1, A, B], [2, B, C]]) { const u = treff(a, b), v = treff(b, a); p[k] = u[0] + u[1] > v[0] + v[1] ? u : v; } return p; })();
const bissweg = (q, los) => BISS.forEach(([x, y, r], i) => { const w = P => Math.atan2(P[1] - y, P[0] - x); if (los && !i) q.moveTo(...SCHN[0]); q.arc(x, y, r, w(SCHN[i]), w(SCHN[i + 1]), false); });
const rand0 = q => { q.moveTo(FB / 2, 0); q.lineTo(FB / 2, O0); q.lineTo(...SCHN[0]); bissweg(q); q.lineTo(L0, 0); q.closePath(); };
const ganz = box(-FB / 2, -FH, FB, FH, 4);
function abzug(c, s, t, biss) {
  const p = biss ? rand0 : ganz, X = -FB / 2 + 34, Y = -FH + 34, B = FB - 68, H = FH - 104;
  c.save(); c.translate(-12, 12); c.fillStyle = "rgba(10,10,40,.32)"; c.beginPath(); p(c); c.fill(); c.restore();
  form(c, p, PAPIER, () => {
    c.fillStyle = PAPIERD; c.fillRect(-FB, -16, FB * 2, 30);
    inside(c, box(X, Y, B, H, 4), () => {
      c.fillStyle = lin(c, Y, Y + H, [[0, "#c48a55"], [0.55, "#f6d39c"], [0.56, "#a87a48"], [1, "#d3a262"]]); c.fillRect(X, Y, B, H);
      c.fillStyle = "rgba(110,62,28,.4)"; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(X + 14 + i * 27, Y + 190 + (i % 3) * 9, 17, 0, TAU); c.fill(); }
      // Gegner am linken Bildrand: ein halbes Gesicht. Schütze: nur Haare und der hochgereckte Ball
      drawHead(c, s.gegner, X + B + 14, Y + 226, 96, { dir: -1, mood: "", look: Math.PI, t: 0 });
      rohr(c, q => { q.moveTo(X + 64, Y + H + 20); q.quadraticCurveTo(X + 30, Y + H - 60, X + 52, Y + H - 118); }, 22, s.col);
      drawHead(c, s.ch, X + 170, Y + H - 18, 82, { dir: 1, mood: "", look: 0, t: 0 });
      drawBall(c, s.skin, X + 58, Y + H - 168, 48, 0.4); hand(c, X + 54, Y + H - 116, 25);
      at(c, 54, Y + 246, 0.1, 1.24, () => gesicht(c, { kau: 0.25, blick: -0.15 }));
      c.fillStyle = "rgba(255,196,110,.13)"; c.fillRect(X, Y, B, H); c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(X + B, Y); c.lineTo(X + B - 130, Y); c.lineTo(X + B - 330, Y + H); c.lineTo(X + B - 210, Y + H); c.lineTo(X + B, Y + 150); c.fill();
    });
    shape(c, box(X, Y, B, H, 4), null, INK, 5);
    if (biss) { c.beginPath(); bissweg(c, true); strich(c, 50, INK); strich(c, 41, PAPIERD); strich(c, 30, RISS); }   // Papierkante
  }, 7);
}
function lama(c, t, kau, happen) { // ganzes Tier, steht am Bildrand; Kopf bei 372,-430
  for (const [x, d] of [[-70, 1], [78, 1], [-30, 0], [116, 0]]) form(c, q => { q.moveTo(x - 30, -170); q.quadraticCurveTo(x - 34, -92, x - 17, -72); q.lineTo(x - 17, -16); q.quadraticCurveTo(x - 18, 0, x - 8, 0); q.lineTo(x + 26, 0); q.quadraticCurveTo(x + 34, -12, x + 19, -24); q.lineTo(x + 17, -72); q.quadraticCurveTo(x + 34, -92, x + 30, -170); q.closePath(); }, d ? WOLLED : WOLLE, () => { c.fillStyle = KARAD; c.fillRect(x - 40, -24, 80, 30); });
  // Rumpf, Schwanz und Hals sind ein Umriss, vorn an der Brust hängen Zotteln
  const teile = [flausch(-126, -262, 34, 30, 8, 0.24), flausch(20, -218, 150, 98, 14, 0.13, 0.1), q => { q.moveTo(40, -262); q.bezierCurveTo(104, -320, 112, -420, 176, -520); q.lineTo(306, -470); q.bezierCurveTo(262, -370, 262, -300, 232, -226); q.quadraticCurveTo(238, -204, 222, -196); q.quadraticCurveTo(222, -172, 202, -168); q.quadraticCurveTo(196, -142, 174, -146); q.quadraticCurveTo(160, -122, 138, -134); q.lineTo(60, -160); q.closePath(); }];
  for (const p of teile) { c.beginPath(); p(c); c.lineJoin = "round"; strich(c, 11, INK); } for (const p of teile) { c.beginPath(); p(c); c.fillStyle = WOLLE; c.fill(); }
  inside(c, teile[1], () => { fleck(c, 20, -116, 180, 54, WOLLED); fleck(c, -20, -300, 90, 16, WOLLEH); });
  inside(c, teile[2], () => { c.fillStyle = WOLLED; c.beginPath(); c.moveTo(30, -250); c.bezierCurveTo(108, -330, 110, -420, 160, -540); c.lineTo(212, -520); c.bezierCurveTo(160, -400, 164, -320, 118, -236); c.quadraticCurveTo(90, -190, 20, -180); c.fill(); fleck(c, 256, -404, 70, 44, WOLLED, -0.3); fleck(c, 176, -132, 70, 30, WOLLED, -0.5); });
  c.beginPath(); for (const [x, y] of [[212, -340], [178, -292], [224, -270], [186, -226], [140, -196]]) { c.moveTo(x - 20, y - 10); c.quadraticCurveTo(x - 8, y + 16, x, y - 2); c.quadraticCurveTo(x + 8, y + 16, x + 20, y - 10); } strich(c, 5, "#c9a77c");
  form(c, q => { q.moveTo(-88, -328); q.quadraticCurveTo(-16, -348, 52, -324); q.lineTo(68, -190); q.quadraticCurveTo(-10, -166, -96, -194); q.closePath(); }, FLIED, () => { c.fillStyle = FLIEDD; c.fillRect(-120, -218, 230, 60); c.fillStyle = "#ffd64a"; c.fillRect(-120, -238, 230, 12); c.fillStyle = FLIEDH; c.fillRect(-120, -304, 230, 14); });
  at(c, 262, -436, 0.13 + Math.sin(t * 9) * 0.015, 0.78, () => gesicht(c, { kau, happen, blick: 0.55, fern: 1.15, halm: false, zwinker: smooth((t - 1.28) / 0.05) * (1 - smooth((t - 1.4) / 0.05)) }));
}

export default {
  name: "Lama im Siegerfoto", satz: "Alle stellen sich zum Siegerfoto auf. Zu sehen ist am Ende nur das Lama.",
  momente: [0.32, 0.68, 1.22],
  szene: {
    dur: K.ENDE, still: 1.22, hoch: 372, ball: true, react: { opp: "lfWeg", me: "lfWeg" }, reaktionen: { lfWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { const k = smooth((s.t - 0.85) / 0.25) * aus(s, 0.24); if (k > 0.02) feld(c, s, () => { glow(c, 760, -300, 800, "255,214,150", 0.6 * k, 0.75); glow(c, 540, -520, 280, "255,232,190", k); }); },
    front(c, s, a) {
      const t = s.t, gr = mix(0.8, 1, smooth((t - 0.84) / 0.18)), S = ort(s, s.i) / gr, O = ort(s, 1 - s.i) / gr;
      const zu = smooth(t / 0.24), da = back((t - 0.8) / 0.24), komm = eo((t - 0.86) / 0.24), biss = t > 1.08, ab = clamp((t - 1.4) / 0.2, 0, 1) ** 2, blitz = t > 0.72 ? smooth((t - 0.72) / 0.08) * (1 - smooth((t - 0.82) / 0.2)) : 0, knips = back((t - 0.2) / 0.08) * (1 - smooth((t - 0.38) / 0.1)) + back((t - 0.7) / 0.06) * (t > 0.7 ? 1 : 0);
      K.einmal(s, "steht", 0.3, () => { a.shake(6); K.staub(s, a, 1050 * gr, 80, 7); }); K.einmal(s, "rumms", 0.92, () => { a.shake(16); K.staub(s, a, FX, 380, 16, "rgba(255,244,214,.85)"); }); K.einmal(s, "haps", 1.08, () => a.shake(8));
      feld(c, s, () => {
        c.scale(gr, gr); if (ab > 0) { c.beginPath(); c.rect(-400, -1500, 2600, 1600); c.clip(); c.translate(0, 900 * ab); }
        const kx = mix(1500, 1050, eo(t / 0.2)) + smooth((t - 0.8) / 0.14) * 700, geht = 1 - smooth((t - 0.16) / 0.05);
        if (kx < 1720) { K.schatten(c, kx, 100, 0.28, 6); at(c, kx, 0, geht * Math.sin(t * 34) * 0.05, 1, () => kamera(c, t, geht, knips)); }
        // Abzug schnellt aus dem Blitz
        if (t > 0.8) { K.schatten(c, FX, 330, 0.3, -20); for (const d of [-1, 1]) { rohr(c, q => { q.moveTo(FX + d * 230, -260); q.lineTo(FX + d * 306, mix(-260, -18, Math.min(1, da))); }, 18, HOLZ); }
          at(c, FX, FY, -0.035 + (1 - Math.min(1, da)) * 0.2 + (biss ? Math.exp(-(t - 1.08) * 14) * Math.sin((t - 1.08) * 50) * 0.02 : 0), Math.max(0.01, da), () => abzug(c, s, t, biss)); }
        if (komm > 0) { const x = mix(-420, 84, komm), w = 1 - smooth((t - 1.05) / 0.06); K.schatten(c, x + 10, 170, 0.3, 6); at(c, x, -Math.abs(Math.sin(t * 24)) * 14 * w, Math.sin(t * 24) * 0.02 * w, 1, () => lama(c, t, Math.sin(t * 20) * 0.9, biss)); }
        if (biss) for (let i = 0; i < 3; i++) { const e = t - 1.08 - i * 0.015, y = -330 + 60 * e + 900 * e * e; if (e > 0) at(c, 372 + i * 40 + (i - 1) * 90 * e, Math.min(-6, y + [20, 96, 8][i]), i + e * 7, [1.3, 1.7, 1.45][i], () => shape(c, poly([[-11, -8], [9, -11], [13, 5], [-4, 11]]), i % 2 ? "#d9893f" : RISS, INK, 3.5)); }
        if (t > 1.35) for (let i = 0; i < 9; i++) { const e = t - 1.35, w = -0.9 + i * 0.22; at(c, 400 + Math.cos(w) * e * (900 + i % 3 * 260), -390 + Math.sin(w) * e * 900 + 900 * e * e, i + e * 16, 1.7, () => shape(c, box(-9, -7, 18, 14, 3), [FLIED, "#ffd64a", RISS, "#f7a8d8"][i % 4], INK, 3.5)); }
        // Die echten beiden
        const auf = back((t - 0.44) / 0.18) * (1 - smooth((t - 0.8) / 0.06)), weg = smooth((t - 0.46) / 0.12), vor = smooth((t - 0.8) / 0.12), gross = mix(1, 1.27, vor);
        const sx = mix(mix(mix(S, 540, zu), 392, weg), 812, vor), gx = mix(mix(mix(O, 672, zu), 826, weg), 1030, vor), r = 58, rutsch = smooth((t - 1.05) / 0.12), fy = 20 * vor;
        const lauf = t < 0.24 ? Math.abs(Math.sin(t * 26)) * 10 : 0, hoch = smooth((t - 0.1) / 0.1) * (1 - vor), stutz = weg * (1 - vor);
        const kopf = (x, ch, i, d) => {
          K.schatten(c, x, 62, 0.36, fy + 4); if (vor > 0.5) { c.fillStyle = "rgba(24,30,84,.24)"; c.beginPath(); c.ellipse(x - 20, fy - 6, 84, 12, 0, 0, TAU); c.fill(); }
          at(c, x, fy - lauf, 0.06 * hoch + d * stutz * -0.12 - 0.13 * rutsch, gross, () => {
            if (d > 0 && hoch > 0.05) { rohr(c, q => { q.moveTo(-30, -84); q.quadraticCurveTo(-74, -110, -62, -60 - 128 * hoch); }, 15, s.col); drawBall(c, s.skin, -62, -92 - 128 * hoch, 34, 0.4); hand(c, -62, -62 - 128 * hoch); }
            // erst zur Kamera, dann zum Lama, vor dem Foto hinauf zum kauenden Lama
            const kam = t < 0.46 || (vor > 0.5 && rutsch < 0.5), zum = vor > 0.5 ? -1 : d;
            drawHead(c, ch, 0, -62, r, { dir: kam ? 1 : zum, mood: t < 0.12 ? (d > 0 ? "happy" : "") : "", look: kam ? 0 : vor > 0.5 ? Math.PI * 1.22 : d > 0 ? 0 : Math.PI, t }); drawWornShoe(c, undefined, kam ? 14 : zum * 10, -8, 23, kam ? 1 : zum, team(i), 0, 0);
            if (t > 0.16 && t < 0.46) grinsen(c, 0, -62, r, 0.02, 0.3);
            else if (vor > 0.5) grinsen(c, 0, -62, r, rutsch * -0.24, kam ? 0.2 : -0.2);
            else if (stutz > 0.2) form(c, ell(d * 9, -36, 13, 16 * stutz), "#6e1d38", () => fleck(c, d * 9, -26, 10, 7, "#ff8a96"), 4.5);
            if (rutsch > 0.2) at(c, 46, -108 + rutsch * 12, 0, rutsch, () => shape(c, q => { q.moveTo(0, -18); q.quadraticCurveTo(16, 6, 0, 12); q.quadraticCurveTo(-16, 6, 0, -18); }, "#8fe0ff", INK, 4));
          });
        };
        // Lichtkegel aus der Blitzlampe trifft die beiden
        const hell = t < 0.6 ? clamp(knips, 0, 1) : 0, lx = kx - 58;
        if (hell > 0.02) { c.save(); c.globalAlpha *= hell; c.fillStyle = K.linX(c, 440, lx, [[0, "rgba(255,250,205,.35)"], [0.45, "rgba(255,250,205,.55)"], [1, "rgba(255,252,220,.95)"]]); c.beginPath(); c.moveTo(lx, -440); c.lineTo(500, -250); c.lineTo(420, 24); c.lineTo(750, 34); c.lineTo(lx, -364); c.fill(); c.fillStyle = "rgba(255,250,200,.6)"; c.beginPath(); c.ellipse(596, 14, 176, 26, 0, 0, TAU); c.fill(); c.restore(); }
        kopf(gx, s.gegner, 1 - s.i, -1); kopf(sx, s.ch, s.i, 1);
        if (vor < 0.05 && hoch < 0.05) drawBall(c, s.skin, sx - 62, -40, 30, t * 6); if (vor > 0.5) { K.schatten(c, 668, 42, 0.32, fy + 4); drawBall(c, s.skin, 668, fy - 38, 40, 0.6); }
        // Lichtkante auf der Lampenseite der beiden
        if (hell) for (const x of [gx, sx]) { c.save(); c.globalAlpha *= hell; c.beginPath(); c.arc(x, -62 + fy - lauf, 57, 0, TAU); c.clip(); glow(c, x + 44, -106 + fy - lauf, 86, "255,248,205", 0.85); c.restore(); }
        // Von unten schiebt sich das Lama genau zwischen die beiden vor die Linse
        if (auf > 0.02) at(c, 610, mix(560, -34, auf), 0.05 + Math.sin(t * 20) * 0.03, 1, () => {
          form(c, q => { q.moveTo(-96, 20); q.quadraticCurveTo(-116, 160, -150, 420); q.lineTo(150, 420); q.quadraticCurveTo(116, 160, 96, 20); q.closePath(); }, WOLLE, () => { fleck(c, 0, 84, 130, 64, WOLLED); c.beginPath(); for (const [x, y] of [[-60, 180], [20, 170], [80, 220]]) { c.moveTo(x - 16, y); c.quadraticCurveTo(x, y + 18, x + 16, y); } strich(c, 5, WOLLED); }, 6);
          gesicht(c, { kau: Math.sin(t * 16) * 0.5, blick: 0.6, halm: false });
        });
        // Ein weicher Blitzkreis
        if (blitz > 0.01) { c.save(); c.globalAlpha *= blitz; glow(c, 880, -260, 1300, "255,250,232", 1); glow(c, 880, -260, 760, "255,253,244", 1); c.restore(); }
      });
    },
  },
};
