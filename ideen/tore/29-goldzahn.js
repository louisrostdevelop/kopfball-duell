// Goldzahn: Dem Krokodil fehlt ein Zahn, der Ball passt genau. Der Gegner putzt gleich mit, der Schütze hält den Spiegel.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, glow, inside, lin, mix, poly, rohr, shape, smooth, star, strich } = K;
const L = 6, GR = "#4fbf4a", GRH = "#8fe36a", GRD = "#23803f", GRT = "#125a35", BAUCH = "#f3f0a8", MUND = "#8e1f45", MUNDT = "#5c1035", ROSA = "#ff8fa6", ROSAD = "#e2607f", ZUNGE = "#ff5f73", ZUNGEH = "#ff93a0", ZUNGED = "#d13a5c", ZAHN = "#fffdf2", ZAHND = "#d8dcea", GOLD = "#ffc62e", GOLDH = "#fff2a0", GOLDD = "#d88a12", BLAU = "#3aa6e8";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const hand = (c, x, y, r = 16) => form(c, ell(x, y, r, r * 0.94), "#fff", () => fleck(c, x + 2, y + r * 0.8, r, r * 0.45, "#cfd8ea"), 4);
const X = 800, HW = 344, RAST = 0.72, BR = 112, TB = 122;               // Mitte des Krokodils, halbe Maulbreite, Moment des Einrastens, Größe des Goldzahns, seine Tiefe unter der Lippe

/** Lippen: g = -1 traurig .. 1 Grinsen, auf = wie weit offen; u = -1..1 quer */
function maul(auf, g) {
  const q = (g + 1) / 2, eck = mix(-176, -262, q), um = -62, om = mix(um - 26, mix(-366, -384, q), auf), e = mix(mix(-110, eck, 0.5), eck, auf);
  return { e, om, um, oben: u => mix(om, e, Math.abs(u) ** mix(2.3, 3, q)), unten: u => mix(um, e, Math.abs(u) ** 3.4) };
}
const lauf = (q, fn, von, bis, n = 30, erst) => { for (let i = 0; i <= n; i++) { const u = mix(von, bis, i / n); q[erst && !i ? "moveTo" : "lineTo"](u * HW, fn(u)); } };
const zahn = (c, x, y, b, h, rot, dreck, gold) => at(c, x, y, rot, 1, () => form(c, q => { q.moveTo(-b / 2, -Math.sign(h) * 12); q.bezierCurveTo(-b / 2 + 2, h * 0.55, -b * 0.22, h, 0, h); q.bezierCurveTo(b * 0.22, h, b / 2 - 2, h * 0.55, b / 2, 0); q.lineTo(b / 2, -Math.sign(h) * 12); q.closePath(); }, gold ? GOLD : ZAHN, () => { c.fillStyle = gold ? GOLDD : ZAHND; c.fillRect(b * 0.2, -200, b, 400); if (dreck) { fleck(c, -b * 0.1, h * 0.75, b * 0.3, 9, "#d9c25a", 0.2); } c.fillStyle = "#fff"; c.fillRect(-b * 0.32, Math.min(h * 0.15, h * 0.7), 6, Math.abs(h) * 0.5); }, 4.5));

function auge(c, x, y, o, seite, t) {                        // o: { g, blick:[x,y] }
  const r = 58; c.save(); c.translate(x, y); c.scale(0.86, 0.86); c.translate(-x, -y);
  form(c, q => { q.moveTo(x - 86, y + 96); q.bezierCurveTo(x - 104, y - 40, x - 60, y - 84, x, y - 84); q.bezierCurveTo(x + 60, y - 84, x + 104, y - 40, x + 86, y + 96); q.closePath(); }, GR, () => { fleck(c, x - 14, y - 78, 62, 22, GRH, -0.1); fleck(c, x + 84, y + 24, 26, 80, GRD); });
  form(c, ell(x, y, r, r), "#fff", () => {
    const px = x + o.blick[0] * 20, py = y + o.blick[1] * 18; fleck(c, x, y - r, r, 22, "rgba(40,40,90,.2)");
    fleck(c, px, py, 37, 40, "#e8a21c"); fleck(c, px, py + 8, 31, 28, "#ffd75a"); fleck(c, px, py, 13, 34, INK); fleck(c, px - 12, py - 16, 12, 13, "#fff"); fleck(c, px + 12, py + 14, 6, 7, "#fff");
    if (o.g > 0.35) { const f = smooth((o.g - 0.35) / 0.3); c.fillStyle = GR; c.fillRect(x - 80, y - 80, 160, 80 * f); c.fillRect(x - 80, y + 80 - 80 * f, 160, 80 * f + 1); fleck(c, x - 10, y - r, r, 26, GRH); }
    if (o.g < 0) { const d = -o.g; c.save(); c.translate(x, y); c.rotate(seite * 0.42 * d); c.fillStyle = GR; c.fillRect(-120, -170, 240, 170 - 24); c.beginPath(); c.moveTo(-120, -24); c.lineTo(120, -24); strich(c, 6, INK); c.restore(); fleck(c, x, y + r - 5, r * 0.8, 11 * d, "#9fdcff"); }
  }, o.g > 0.6 ? 0.01 : L);
  if (o.g > 0.35) { const f = smooth((o.g - 0.35) / 0.3); c.beginPath(); c.moveTo(x - 52, y + 24); c.quadraticCurveTo(x, y + 24 - 84 * f, x + 52, y + 24); strich(c, 17, INK); c.beginPath(); for (const d of [0, 1]) { c.moveTo(x + seite * 51, y + 18 - d * 3); c.lineTo(x + seite * (70 + d * 4), y + 8 - d * 20); } strich(c, 9, INK); }
  at(c, x + seite * 4, y - 82 - Math.max(0, o.g) * 13, seite * mix(-0.12, 0.3, (1 - o.g) / 2), 1, () => rohr(c, q => { q.moveTo(-44, 8); q.quadraticCurveTo(0, -12 - Math.max(0, o.g) * 12, 44, 8); }, 13, GRT));
  c.restore();
}
function krokodil(c, s, t, o) {                              // 0,0 = Boden, Mitte
  const m = o.m, g = o.g, hoch = m.om - 88;                  // Schnauzenoberkante
  // Schädel weit hinten: Stirnplatte mit Schuppenreihen, Augen dicht beieinander, davor die lange Schnauze
  c.beginPath(); for (const x of [-52, 0, 52]) { c.moveTo(x - 27, hoch - 78); c.quadraticCurveTo(x - 8, hoch - 104, x, hoch - 134); c.quadraticCurveTo(x + 8, hoch - 104, x + 27, hoch - 78); } c.fillStyle = GRD; c.fill(); strich(c, L, INK);
  form(c, q => { q.moveTo(-262, hoch + 60); q.quadraticCurveTo(-206, hoch - 6, -150, hoch - 88); q.quadraticCurveTo(0, hoch - 112, 150, hoch - 88); q.quadraticCurveTo(206, hoch - 6, 262, hoch + 60); q.closePath(); }, GR, () => { fleck(c, 0, hoch - 96, 130, 18, GRH); fleck(c, 0, hoch + 6, 190, 44, GRD); });
  auge(c, -142, hoch - 74, o, -1, t); auge(c, 142, hoch - 74, o, 1, t);
  for (const [x, y, w] of [[-34, -70, 17], [34, -70, 17], [-40, -48, 20], [40, -48, 20], [0, -58, 16]]) { form(c, q => { q.moveTo(x - w, hoch + y + 9); q.quadraticCurveTo(x, hoch + y - 20, x + w, hoch + y + 9); q.closePath(); }, GRD, null, 4); }
  // Kopf aus einem Stück, seitlich Schuppenzacken
  const e = m.e, ob = hoch + 40, sch = Math.min(ob + 40, e - 58), tief = Math.max(-196, e - 10), zk = clamp((-60 - ob) / 350, 0, 1), rand = q => {
    q.moveTo(-HW - 14, 22); q.bezierCurveTo(-HW - 118, -34, -HW - 112, tief, -HW - 58, e - 34); q.bezierCurveTo(-HW - 14, sch, -250, ob + 14, -190, hoch + 10); q.bezierCurveTo(-160, hoch - 16, -130, hoch - 32, -84, hoch - 32); q.quadraticCurveTo(-48, hoch - 36, 0, hoch - 18);
    q.quadraticCurveTo(48, hoch - 36, 84, hoch - 32); q.bezierCurveTo(130, hoch - 32, 160, hoch - 16, 190, hoch + 10); q.bezierCurveTo(250, ob + 14, HW + 14, sch, HW + 58, e - 34); q.bezierCurveTo(HW + 112, tief, HW + 118, -34, HW + 14, 22); q.closePath(); };
  c.beginPath(); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const y = -44 - i * 65 * zk, x = d * (HW + [66, 80, 76, 60][i]); c.moveTo(x, y - 34); c.quadraticCurveTo(x + d * 18, y - 16, x + d * 42, y - 14); c.quadraticCurveTo(x + d * 20, y + 8, x, y + 24); } c.fillStyle = GRD; c.fill(); strich(c, L, INK);
  form(c, rand, GR, () => {
    fleck(c, 0, hoch - 24, 130, 26, GRH); for (const d of [-1, 1]) { fleck(c, d * (HW + 86), -70, 44, 170, GRD); fleck(c, d * (HW - 40), ob + 38, 90, 14, GRH, d * 0.42); if (g > 0) { fleck(c, d * (HW + 34), e - 40, 52 * g, 34 * g, "#ff9c98", d * 0.5); fleck(c, d * (HW + 26), e - 54, 20 * g, 9 * g, "#ffd0c6", d * 0.5); } }
    c.fillStyle = BAUCH; c.beginPath(); c.moveTo(-HW - 40, 40); c.quadraticCurveTo(-HW + 10, -50, -220, -18); c.lineTo(220, -18); c.quadraticCurveTo(HW - 10, -50, HW + 40, 40); c.fill();
    for (const [x, y, r] of [[-150, hoch + 26, 11], [-184, hoch + 50, 8], [-122, hoch + 48, 8], [150, hoch + 26, 11], [184, hoch + 50, 8], [122, hoch + 48, 8]]) fleck(c, x, y, r, r * 0.8, GRD);
  }, L + 1);
  for (const d of [-1, 1]) { form(c, ell(d * 58, hoch + 2, 25, 17, d * 0.35), GRT, null, 5); c.beginPath(); c.arc(d * 58, hoch + 8, 36, d < 0 ? 3.4 : 4.6, d < 0 ? 4.9 : 6); strich(c, 7, GRH); }
  // Maulhöhle
  const loch = q => { lauf(q, m.oben, -1, 1, 34, true); lauf(q, m.unten, 1, -1, 34); q.closePath(); };
  c.beginPath(); loch(c); c.lineJoin = "round"; strich(c, 46, INK); strich(c, 34, ROSA);
  shape(c, loch, MUND, null); inside(c, loch, () => {
    fleck(c, 0, mix(m.om, m.um, 0.42), 250, 105 * o.auf, MUNDT);
    const zy = m.um + 18; // Zunge wie ein Sofa
    form(c, q => { q.moveTo(-290, zy + 40); q.bezierCurveTo(-330, zy - 70, -210, zy - 96, -120, zy - 78); q.quadraticCurveTo(-40, zy - 92, 0, zy - 66); q.quadraticCurveTo(40, zy - 92, 120, zy - 78); q.bezierCurveTo(210, zy - 96, 330, zy - 70, 290, zy + 40); q.closePath(); }, ZUNGE, () => { fleck(c, -130, zy - 76, 96, 13, ZUNGEH, -0.04); fleck(c, 140, zy - 76, 96, 13, ZUNGEH, 0.04); fleck(c, 0, zy + 20, 330, 34, ZUNGED); }, 5); c.beginPath(); c.moveTo(0, zy - 62); c.lineTo(0, zy); strich(c, 6, ZUNGED);
    o.innen?.();
    // Zahnfleisch und Zähne oben, Lücke in der Mitte
    c.beginPath(); lauf(c, u => m.oben(u) + 9, -1, 1, 34, true); strich(c, 42, INK); strich(c, 32, ROSA); c.beginPath(); lauf(c, u => m.oben(u) + 16, -1, 1, 34, true); strich(c, 9, ROSAD);
  });
  for (const [u, b, h] of [[-0.9, 44, 46], [-0.775, 56, 62], [-0.61, 62, 74], [-0.395, 74, 98], [0.395, 74, 98], [0.61, 62, 74], [0.775, 56, 62], [0.9, 44, 46]]) { const y = m.oben(u) + 16, rot = Math.atan2(m.oben(u + 0.02) - m.oben(u - 0.02), 0.04 * HW) * 0.6; zahn(c, u * HW, y, b, h * mix(0.3, 1, o.auf), rot, Math.abs(u) > 0.7 && !(o.sauber && u > 0)); }
}
/** Schwanz: wächst breit aus der Hüfte (0,0), liegt auf dem Rasen und rollt die Spitze vor Freude hoch */
function schwanz(c, k, w) {
  const n = 20, li = [], re = [], za = []; let x = -90, y = -62, a = 0.24; for (let i = 0; i <= n; i++) { const q = i / n, b = mix(84, 8, q ** 0.8); li.push([x + Math.sin(a) * b, y - Math.cos(a) * b]); re.push([x - Math.sin(a) * b, y + Math.cos(a) * b]); za.push([x, y, a, b]); a -= (q < 0.25 ? 0.05 : 0.165) + w * 0.018 * q; x += Math.cos(a) * 21 * k; y += Math.sin(a) * 21 * k; }
  c.beginPath(); for (let i = 5; i < n - 1; i += 2) { const [x1, y1] = re[i - 1], [x2, y2] = re[i + 1], [, , a1, b] = za[i], h = 16 + b * 0.35; c.moveTo(x1, y1); c.lineTo(re[i][0] - Math.sin(a1) * h + Math.cos(a1) * 10, re[i][1] + Math.cos(a1) * h + Math.sin(a1) * 10); c.lineTo(x2, y2); } c.fillStyle = GRD; c.fill(); strich(c, L, INK);
  form(c, poly([...li, ...[...re].reverse()]), GR, () => { c.beginPath(); za.forEach(([px, py, a1, b], i) => c[i ? "lineTo" : "moveTo"](px - Math.sin(a1) * b * 0.8, py + Math.cos(a1) * b * 0.8)); strich(c, 22, GRD); c.beginPath(); za.forEach(([px, py, a1, b], i) => c[i ? "lineTo" : "moveTo"](px + Math.sin(a1) * b * 0.62, py - Math.cos(a1) * b * 0.62)); strich(c, 14, GRH); }, L + 1);
}
/** Tatze mit drei Krallen auf dem Rasen */
function tatze(c, x, d) { at(c, x, 34, 0, d, () => { form(c, q => { q.moveTo(-58, 8); q.bezierCurveTo(-66, -46, -20, -62, 14, -54); q.bezierCurveTo(60, -50, 74, -22, 68, 8); q.closePath(); }, GR, () => { fleck(c, -4, -46, 44, 13, GRH); fleck(c, 4, 10, 80, 15, GRD); }); for (const kx of [-36, 5, 46]) form(c, q => { q.moveTo(kx - 17, 2); q.quadraticCurveTo(kx - 10, -17, kx + 4, -15); q.quadraticCurveTo(kx + 20, -8, kx + 17, 14); q.quadraticCurveTo(kx - 6, 22, kx - 17, 2); q.closePath(); }, ZAHN, () => fleck(c, kx + 2, 16, 20, 9, ZAHND), 4.5); }, 1); }
function unterkiefer(c, m, o) {                              // untere Zähne und Lippe vor dem Gegner
  for (const [u, b, h] of [[-0.74, 50, 40], [-0.57, 58, 46], [-0.38, 60, 44], [-0.19, 58, 42], [0, 58, 42], [0.19, 58, 42], [0.38, 60, 44], [0.57, 58, 46], [0.74, 50, 40]]) { const rot = Math.atan2(m.unten(u + 0.02) - m.unten(u - 0.02), 0.04 * HW) * 0.7; zahn(c, u * HW, m.unten(u) + 2, b, -h, rot, false); }
  c.beginPath(); lauf(c, u => m.unten(u) + 12, -0.86, 0.86, 30, true); strich(c, 36, INK); strich(c, 25, ROSA); c.beginPath(); lauf(c, u => m.unten(u) + 7, -0.7, 0.3, 20, true); strich(c, 6, "#ffc4cf");
}
function laetzchen(c, t) {
  for (const d of [-1, 1]) { rohr(c, q => { q.moveTo(d * 235, -20); q.quadraticCurveTo(d * 330, -34, d * (HW + 38), -84); }, 9, "#fff"); }
  form(c, q => { q.moveTo(-250, -30); q.quadraticCurveTo(0, 6, 250, -30); q.quadraticCurveTo(268, 26, 214, 52); q.quadraticCurveTo(0, 78, -214, 52); q.quadraticCurveTo(-268, 26, -250, -30); q.closePath(); }, "#fff", () => { c.beginPath(); c.moveTo(-238, 24); c.quadraticCurveTo(-190, 44, -190, 40); c.quadraticCurveTo(0, 64, 200, 40); c.lineTo(240, 20); strich(c, 7, BLAU); fleck(c, 220, 60, 90, 30, "#dbe6f5"); }, L);
  for (const [x, y, w] of [[-165, 12, 1], [-82, 24, -1], [0, 26, 1], [82, 24, -1], [165, 12, 1]]) at(c, x, y, x * 0.0006 * -1, w, () => { form(c, q => { q.moveTo(26, 0); q.quadraticCurveTo(4, -21, -14, -2); q.lineTo(-29, -12); q.lineTo(-26, 12); q.lineTo(-14, 3); q.quadraticCurveTo(4, 21, 26, 0); q.closePath(); }, w > 0 ? BLAU : "#ff8a4a", null, 4); fleck(c, 13, -3, 3, 3, INK); }, 1);
}
/** Zahnfleisch umschließt den Goldzahn oben wie eine Fassung */
function fassung(c, m, [bx, by]) {
  const o = m.om, h = by - BR * 0.42, b = BR + 2, bogen = q => q.bezierCurveTo(-b * 0.62, by - BR * 0.62, b * 0.62, by - BR * 0.62, b - 20, h + 2);
  inside(c, q => { lauf(q, m.oben, -1, 1, 34, true); lauf(q, m.unten, 1, -1, 34); q.closePath(); }, () => form(c, q => { q.moveTo(-b - 76, o + 27); q.quadraticCurveTo(-b - 16, o + 34, -b - 5, h); q.quadraticCurveTo(-b + 5, h + 20, -b + 20, h + 2); bogen(q); q.quadraticCurveTo(b - 5, h + 20, b + 5, h); q.quadraticCurveTo(b + 16, o + 34, b + 76, o + 27); q.lineTo(b + 76, o - 30); q.lineTo(-b - 76, o - 30); q.closePath(); }, ROSA, () => { c.beginPath(); c.moveTo(-b + 20, h - 5); c.bezierCurveTo(-b * 0.62, by - BR * 0.69, b * 0.62, by - BR * 0.69, b - 20, h - 5); strich(c, 13, ROSAD); c.beginPath(); c.moveTo(-b + 10, o + 42); c.quadraticCurveTo(-b * 0.5, o + 27, 14, o + 26); strich(c, 9, "#ffd0d8"); }, 5));
}
/** Der Ball als Goldzahn: k 0..1, wie weit die Goldwelle gelaufen ist */
function goldball(c, s, r, a, k, t) {
  if (k < 1) drawBall(c, s.skin, 0, 0, r, a);
  if (k > 0) inside(c, q => q.rect(-r * 1.5, -r * 1.5, r * 3 * k, r * 3), () => {
    const p = ell(0, 0, r); form(c, p, GOLD, () => {
      fleck(c, r * 0.18, r * 0.3, r, r * 0.95, GOLDD); fleck(c, -r * 0.08, -r * 0.1, r * 0.98, r * 0.95, GOLD); fleck(c, -r * 0.2, -r * 0.34, r * 0.66, r * 0.5, "#ffdf62");
      const f = (x, y, q, d) => { c.beginPath(); for (let i = 0; i < 5; i++) { const w = d + i / 5 * TAU; c[i ? "lineTo" : "moveTo"](x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); c.fillStyle = "#b86a0c"; c.fill(); strich(c, 3.5, "#7a430a"); };
      f(0, 0, r * 0.34, -Math.PI / 2); c.beginPath(); for (let i = 0; i < 5; i++) { const w = -Math.PI / 2 + i / 5 * TAU; c.moveTo(Math.cos(w) * r * 0.34, Math.sin(w) * r * 0.34); c.lineTo(Math.cos(w) * r * 0.72, Math.sin(w) * r * 0.72); } strich(c, 4, "#a8620e"); for (let i = 0; i < 5; i++) { const w = -Math.PI / 2 + i / 5 * TAU; f(Math.cos(w) * r * 0.95, Math.sin(w) * r * 0.95, r * 0.3, w + Math.PI); }
      c.beginPath(); c.arc(0, 0, r * 0.82, 3.3, 4.5); strich(c, r * 0.11, "#fffbe0");
    }, 5);
    if (k < 1) { c.fillStyle = "#fffbe0"; c.fillRect(r * 3 * k - r * 1.5 - 9, -r, 9, r * 2); }
  });
}
const blitz = (c, x, y, r, rot) => { shape(c, star(x, y, r * 0.17, r, 4, rot - Math.PI / 2), "#fff", INK, 5); };
function spiegel(c, s, g) {                                  // Handspiegel, 0,0 = Hand; darin groß nur der Goldzahn mit seinen Nachbarn
  const Y = -146; rohr(c, q => { q.moveTo(0, 26); q.lineTo(0, -46); }, 17, "#e8edf8"); form(c, ell(0, Y, 112, 112), "#e8edf8", () => fleck(c, 14, Y + 86, 110, 40, "#aab6d2"));
  form(c, ell(0, Y, 92, 92), MUND, () => {
    fleck(c, 0, Y + 40, 90, 60, MUNDT);
    for (const d of [-1, 1]) zahn(c, d * 78, Y - 30, 58, 84, d * -0.06, false);
    at(c, 0, Y + 6, 0, 1, () => goldball(c, s, 52, 0, 1, 1));
    form(c, q => { q.moveTo(-130, Y - 22); q.quadraticCurveTo(-78, Y - 40, -50, Y - 12); q.quadraticCurveTo(0, Y - 50, 50, Y - 12); q.quadraticCurveTo(78, Y - 40, 130, Y - 22); q.lineTo(130, Y - 130); q.lineTo(-130, Y - 130); q.closePath(); }, ROSA, () => fleck(c, -20, Y - 74, 46, 8, "#ffd0d8", -0.15), 5);
    c.beginPath(); c.moveTo(44, Y + 84); c.lineTo(84, Y + 6); c.moveTo(66, Y + 84); c.lineTo(96, Y + 26); strich(c, 9, "rgba(255,255,255,.6)");
  }, 5);
  blitz(c, -26, Y - 6, 34, 0.12);
}
/** Ruhige, dunkle Tribüne statt Tafel und Fahnen; beim Blitzen setzt das ganze Stadion Sonnenbrillen auf */
function kulisse(c, s, t) {
  const k = smooth((t - 0.86) / 0.12) * aus(s, 0.2), br = back((t - 1.0) / 0.12), mx = (s.dir > 0 ? GOAL_W : W - GOAL_W) + s.dir * X * s.gr; if (k < 0.01) return;
  const rw = [[-74, 13, "#1c2b66"], [-34, 15, "#1f3070"], [10, 17, "#22357a"], [58, 20, "#263c85"]];
  c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, -130, 270, [[0, "rgba(18,26,70,0)"], [0.08, "#121a46"], [1, "#1d2c69"]]); c.fillRect(-300, -130, 2400, 410);
  rw.forEach(([y, r, col], j) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 2300 / (r * 2.5); i++) { const x = -260 + i * r * 2.5 + (j % 2) * r * 1.2, h = y + Math.sin(i * 2.3 + j) * 5; c.moveTo(x + r, h); c.arc(x, h, r, 0, TAU); c.rect(x - r * 1.15, h + r * 0.9, r * 2.3, r * 2.6); } c.fill(); });
  glow(c, mx, 170, 900, "255,214,110", 0.34 * smooth((t - 0.95) / 0.1), 0.62);
  const li = smooth((t - 0.98) / 0.12); c.save(); c.globalCompositeOperation = "screen"; if (li > 0) for (let i = 0; i < 8; i++) { const a = Math.PI * (1.045 + i * 0.12) + (t - 1.2) * 0.12; c.fillStyle = lin(c, -130, 300, [[0, "rgba(255,214,110,0)"], [0.35, `rgba(255,190,60,${0.42 * li})`], [1, `rgba(255,200,70,${0.75 * li})`]]); c.beginPath(); c.moveTo(mx, 380); c.lineTo(mx + Math.cos(a) * 1700, 380 + Math.sin(a) * 1700); c.lineTo(mx + Math.cos(a + 0.17) * 1700, 380 + Math.sin(a + 0.17) * 1700); c.fill(); } c.restore();
  for (const [y, r, st, ver, hell] of [[122, 25, 74, 0, 0], [196, 31, 90, 40, 1]]) for (let i = 0; i < 26; i++) {
    const x = -120 + i * st + ver, h = y + Math.sin(i * 2.7) * 5 - Math.max(0, Math.sin(t * 11 + i * 1.9)) * 5, hf = ["#c99a8c", "#8f6a62", "#dcb39a", "#6f5058"][i % 4]; if (x > 1900) break;
    form(c, box(x - r * 1.1, h + r * 0.75, r * 2.2, r * 3, 14), ["#33499c", "#7d4a52", "#3c5cae", "#56427f"][i % 4], null, 4); form(c, ell(x, h, r, r), hf, () => { fleck(c, x + (x < mx ? 1 : -1) * r * 0.7, h, r * 0.5, r, "rgba(255,214,130,.3)"); fleck(c, x, h - r, r * 1.1, r * 0.5, ["#c08a44", "#6b3030", "#3a2a5c", "#d6b878", "#8a4a2c"][(i * 3 + ver) % 5]); }, 4);
    c.beginPath(); c.arc(x, h + r * 0.28, r * 0.34, 0.3, 2.84); strich(c, 4, INK);
    if (br > 0.02) at(c, x, h - (1 - br) * 40, 0, r / 28, () => { shape(c, q => { q.moveTo(-27, -9); q.lineTo(27, -9); q.quadraticCurveTo(26, 11, 13, 11); q.quadraticCurveTo(3, 11, 1, -2); q.lineTo(-1, -2); q.quadraticCurveTo(-3, 11, -13, 11); q.quadraticCurveTo(-26, 11, -27, -9); q.closePath(); }, "#0d1230", INK, 3); c.beginPath(); for (const d of [-17, 9]) { c.moveTo(d, 3); c.lineTo(d + 8, -5); } strich(c, 4, hell ? "#ffdf62" : "#d9ac3a"); });
  }
  c.fillStyle = "#0d1436"; c.fillRect(-300, 256, 2400, 76); c.fillStyle = "#2a3f8f"; c.fillRect(-300, 264, 2400, 34); c.fillStyle = "#1c2b66"; c.fillRect(-300, 298, 2400, 32); c.restore();
}
export default {
  name: "Goldzahn", satz: "Dem Krokodil fehlte ein Zahn. Der Ball passt genau in die Lücke.",
  momente: [0.3, 0.66, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 580, ball: true, react: { opp: "gzWeg", me: "gzWeg" }, reaktionen: { gzWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { kulisse(c, s, s.t); },
    front(c, s, a) {
      const t = s.t, S = startX(s, s.i), O = startX(s, 1 - s.i), gc = COL[s.i ? "p1" : "p2"], raus = back((t - 0.02) / 0.2) * aus(s, 0.2);
      const auf = mix(0, 1, back((t - 0.12) / 0.17)), g = mix(-1, 1, back((t - RAST - 0.04) / 0.2)), dr = t > RAST ? Math.exp(-(t - RAST) * 10) * Math.sin((t - RAST) * 38) : 0, m = maul(auf * (1 + dr * 0.05), g), putz = Math.sin(t * 21) * smooth((t - 0.95) / 0.05);
      einmal(s, "raus", 0.05, () => { a.shake(16); K.staub(s, a, X * s.gr, 420, 18, "rgba(180,240,150,.8)"); }); einmal(s, "klack", RAST, () => a.shake(18));
      feld(c, s, () => {
        const tief = 640 * (1 - raus), GS = mix(0.8, 1, back((t - 0.86) / 0.16));
        K.schatten(c, X, 440 * clamp(raus, 0, 1), 0.3, 12);
        // Schütze: hüpft zur Seite auf den Hocker
        const hk = smooth((t - 0.12) / 0.2), sx = mix(S, 176, hk), hock = back((t - 0.3) / 0.16) * aus(s, 0.16), hh = 104 * hock, sy = -hh - Math.sin(hk * Math.PI) * 120;
        const sk = back((t - 0.18) / 0.2); if (sk > 0.02) { K.schatten(c, 1290, 74 * sk * clamp(raus, 0, 1), 0.3, 8); inside(c, q => q.rect(X + 200, -900, 900, 940), () => at(c, X + 440 * GS, Math.max(0, tief), 0, GS, () => schwanz(c, sk, g > 0 ? Math.sin(t * 13) * 0.9 : -0.6))); }
        const krok = () => {
          c.save(); c.beginPath(); c.rect(X - 700, -1400, 1400, 1480); c.clip(); c.translate(X, tief + dr * 16 + 34 * (1 - GS)); c.scale(GS, GS);
          const zy = m.um - 52, gx = mix(clamp(O - X, -170, 170), 186, smooth((t - 0.5) / 0.3)), wo = clamp(raus, 0, 1);
          krokodil(c, s, t, { m, g: clamp(g, -1, 1), auf: clamp(auf, 0, 1.1), sauber: t > 1.05, blick: t < 0.55 ? [0, 0.7] : t < RAST ? [0, 0.9] : [mix(0, -0.75, smooth((t - 0.86) / 0.1)), mix(0.9, 0.15, smooth((t - 0.76) / 0.12))] });
          // Gegner auf der Zunge
          const R = 64, sprung = smooth((t - 0.82) / 0.14), hy = mix(zy - R + 30, -134, sprung) - Math.sin(sprung * Math.PI) * 22 - Math.max(0, dr) * 26, da = smooth((t - 0.14) / 0.08), bk = smooth((t - 0.84) / 0.12);
          const gegner = () => at(c, gx, hy, -0.06 * bk + putz * 0.05, 1, () => {
            drawHead(c, s.gegner, 0, 0, R, { dir: 1, mood: bk > 0.5 ? "happy" : "", look: bk > 0.5 ? -0.5 : -1.5, t }); drawWornShoe(c, undefined, 9, R * (0.92 + 0.16 * sprung), 23, 1, gc, 0, t);
            if (bk > 0.05) { // kleiner Schaumbart unter dem Mund
              const l = [[-13, 57, 11], [5, 62, 13], [24, 56, 11]]; c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r * bk, y); c.arc(x, y, r * bk, 0, TAU); } strich(c, 8, INK); c.fillStyle = "#fff"; c.fill(); for (const [x, y, r] of l) fleck(c, x + 2, y + r * 0.5, r * 0.6 * bk, r * 0.3 * bk, "#d5ecfb");
            }
          });
          if (da > 0 && bk <= 0) gegner(); unterkiefer(c, m, {}); if (bk > 0) gegner();   // zum Putzen sitzt er vorn auf der Lippe
          if (bk > 0.02) { // Besenlange Zahnbürste: ein einziger Zahn wird geschrubbt
            const w = 1.02, zx = 306 + putz * 9, yy = -232 + putz * 5, l = 214, fa = s.i ? "#ff8a4a" : BLAU, gr = f => [zx + Math.cos(w) * l * f, yy + Math.sin(w) * l * f], [hx, h2] = gr(0.52);
            rohr(c, q => { q.moveTo(gx + 54, hy + 14); q.quadraticCurveTo(gx + 96, hy + 44, hx, h2); }, 15, gc);
            at(c, zx, yy, w - Math.PI / 2, bk, () => { rohr(c, q => { q.moveTo(0, 8); q.lineTo(0, l); }, 19, fa); c.beginPath(); c.moveTo(4, 22); c.lineTo(4, l * 0.94); strich(c, 4, "rgba(255,255,255,.7)");
              form(c, box(-42, -34, 84, 36, 6), "#fff", () => { c.beginPath(); for (let i = -3; i < 4; i++) { c.moveTo(i * 11, -34); c.lineTo(i * 11, 2); } strich(c, 3.5, "#9fd0f0"); }, 4.5); form(c, box(-47, -4, 94, 26, 12), fa, () => { c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(-38, -1, 64, 5); }, 5); });
            for (const [x, y, r] of [[-46, -22, 11], [-30, -40, 14], [-4, -48, 11], [22, -44, 9]]) form(c, ell(zx + x, yy + y + Math.sin(t * 20 + x) * 3, r * bk, r * bk), "#fff", () => fleck(c, zx + x, yy + y + r * 0.5, r, r * 0.4, "#d5ecfb"), 3.5);
            hand(c, hx, h2, 19);
          }
          // Ball: fliegt in die Lücke, rastet ein, wird zu Gold
          const zb = [0, m.om + TB], f = clamp((t - 0.34) / (RAST - 0.34), 0, 1), bx = mix((S - 70 - X) / GS, zb[0], f), by = mix((-34 - tief) / GS, zb[1], f) - Math.sin(f * Math.PI) * 60;
          if (t >= RAST) { const w = smooth((t - 0.76) / 0.16); if (t > 0.9) { c.save(); c.globalAlpha *= smooth((t - 0.9) / 0.1); glow(c, ...zb, 190, "255,226,110", 0.65); c.restore(); } at(c, ...zb, 0, 1 + 0.14 * Math.max(0, dr), () => goldball(c, s, BR, 0, w, t)); fassung(c, m, zb, w); }
          else if (t > 0.3) s.fl = () => { c.beginPath(); for (let i = 1; i < 5; i++) { const q = Math.max(0, f - i * 0.07), x = mix((S - 70 - X) / GS, 0, q), y = mix((-34 - tief) / GS, zb[1], q) - Math.sin(q * Math.PI) * 60; c[i > 1 ? "lineTo" : "moveTo"](x, y); } strich(c, 26, "rgba(255,255,255,.4)"); at(c, bx, by, 0, 1, () => drawBall(c, s.skin, 0, 0, mix(32 / GS, BR, f), t * 14 * (1 - f))); };
          if (t < RAST && s.fl) s.fl();
          tatze(c, -330, -1); tatze(c, 330, 1); laetzchen(c, t);
          const bz = back((t - 0.96) / 0.14); if (bz > 0.03) { blitz(c, -46, zb[1] - 14, 70 * bz * (1 + 0.06 * Math.sin(t * 14)), 0.12 + (t - 1.2) * 0.3); }
          // Freudenträne direkt am Augenwinkel
          const tr = smooth((t - 0.92) / 0.12); if (tr > 0.02) at(c, 214, m.om - 88 - 34, -0.3, 0.72 * tr, () => form(c, q => { q.moveTo(0, -30); q.bezierCurveTo(5, -12, 19, -3, 18, 9); q.bezierCurveTo(16, 27, -16, 27, -18, 9); q.bezierCurveTo(-19, -3, -5, -12, 0, -30); q.closePath(); }, "#6fd0ff", () => { fleck(c, 4, 19, 18, 8, "#2f93e0"); fleck(c, -6, 5, 4.5, 8, "#fff", 0.3); }, 4.5));
          c.restore();
        };
        if (raus > 0.01) krok();
        if (t < 0.34) drawBall(c, s.skin, S - 70, -34, 32, t * 6);
        // Hocker, Schütze, Spiegel
        if (hock > 0.02) { K.schatten(c, 176, 74 * hock, 0.3, 4); at(c, 176, 0, 0, hock, () => { rohr(c, q => { q.moveTo(-34, -90); q.lineTo(-52, 0); q.moveTo(34, -90); q.lineTo(52, 0); q.moveTo(-44, -36); q.lineTo(44, -36); }, 10, "#e8edf8"); form(c, box(-64, -108, 128, 26, 12), "#ff6f7f", () => { c.fillStyle = "#ffb0b6"; c.fillRect(-60, -106, 120, 7); }, 5); }); } else K.schatten(c, sx, 56, 0.3, 4);
        const R = 70, sp = back((t - 0.84) / 0.18) * aus(s, 0.2), sin = aus(s, 0.12);
        at(c, sx, sy, 0.08 * sp, sin, () => {
          drawHead(c, s.ch, 0, -R - 6, R, { dir: 1, mood: t > RAST ? "happy" : "", look: -0.4, t }); drawWornShoe(c, undefined, 11, -9, 27, 1, s.col, 0, t);
          const st = back((t - 0.8) / 0.14); if (st > 0.03) at(c, 10, -R - 62, 0, 1, () => { rohr(c, q => { q.moveTo(-62, 12); q.quadraticCurveTo(0, -8, 62, 12); }, 9, "#eef2fa"); at(c, 8, -14, 0.1, st, () => { form(c, ell(0, 0, 33, 33), "#eef2fa", () => { fleck(c, 6, 10, 30, 27, "#a9b8d6"); fleck(c, -8, -10, 17, 13, "#fff"); }, 5); fleck(c, 0, 0, 8, 8, INK); }); });
          if (sp > 0.03) { rohr(c, q => { q.moveTo(58, -58); q.quadraticCurveTo(110, -46, 128, -92); }, 15, s.col); at(c, 130, -112, 0.1, sp, () => spiegel(c, s, g)); hand(c, 130, -100, 20); }
        });
      });
    },
  },
};
