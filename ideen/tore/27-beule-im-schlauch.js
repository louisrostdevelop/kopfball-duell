// Beule im Schlauch: Der Ball rast als Beule durch den Gartenschlauch, vorn schaut der Gegner hinein. Das nächste Ding ist schon unterwegs.
import * as K from "../kit.js";
const { COL, GOAL_W, M, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rohr, shape, smooth, strich } = K;
const L = 5, HAUT = "#ff8c1a", HAUTD = "#cc500c", HAUTH = "#ffc163", STREIF = "#fff0c4", MESS = "#b4c2e0", MESSD = "#6f7fa8", MESSH = "#f2f6ff", ROT = "#f03b36", ROTD = "#ad1c2e", ROTH = "#ff8573", WAS = "#38b6ff", WASD = "#1583e0", WASH = "#b9efff";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 17) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);

// ---------- Schlauchweg: gleichmäßig nach Länge abgetastet ----------
const DX = 690, DY = 14, MUND = DY - 97;                      // Düse: Fuß und Öffnung
const kub = (P, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [a * P[0] + b * P[2] + d * P[4] + e * P[6], a * P[1] + b * P[3] + d * P[5] + e * P[7]]; };
const WEG = (() => {
  // hinten vom Hahn weg, eine Kehre, vorn zurück zur Düse
  const T = [[150, -186, 150, -112, 158, -80, 232, -80], [232, -80, 460, -86, 700, -74, 930, -80], [930, -80, 1142, -84, 1142, 46, 940, 46], [940, 46, 880, 46, 830, 46, 780, 46], [780, 46, 716, 46, DX, 40, DX, DY - 12]], roh = [];
  T.forEach((P, i) => { for (let k = i ? 1 : 0; k <= 40; k++) roh.push(kub(P, k / 40)); });
  let d = 0; const l = roh.map((p, k) => { if (k) d += Math.hypot(p[0] - roh[k - 1][0], p[1] - roh[k - 1][1]); return [...p, d]; }), aus = []; let j = 1;
  for (let x = 0; x <= d; x += 10) { while (j < l.length - 1 && l[j][2] < x) j++; const a = l[j - 1], b = l[j], q = (x - a[2]) / (b[2] - a[2]); aus.push([mix(a[0], b[0], q), mix(a[1], b[1], q)]); }
  return aus;
})();
const N = WEG.length - 1, KEHRE = WEG.findIndex(p => p[0] > 1080) / N, ENTENZIEL = WEG.findIndex(p => p[0] > 900) / N;
const punkt = u => { const n = clamp(u, 0, 1) * N, k = Math.min(N - 1, Math.floor(n)), f = n - k, a = WEG[k], b = WEG[k + 1]; return { x: mix(a[0], b[0], f), y: mix(a[1], b[1], f), rot: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };

/** Schlauch bis Anteil k, mit Beulen [{u, r}]; r = zusätzliche halbe Breite */
function schlauch(c, von, bis, beulen, zitt) {
  const a = Math.floor(von * N), b = Math.ceil(bis * N); if (b - a < 2) return;
  const li = [], re = [], mi = [];
  for (let i = a; i <= b; i++) {
    const p = WEG[i], v = WEG[Math.max(0, i - 1)], n = WEG[Math.min(N, i + 1)], d = Math.hypot(n[0] - v[0], n[1] - v[1]) || 1, nx = -(n[1] - v[1]) / d, ny = (n[0] - v[0]) / d;
    let w = 25; for (const q of beulen) { const e = (i - q.u * N) * 10 / q.l; if (Math.abs(e) < 1) w += q.r * Math.pow(Math.cos(e * Math.PI / 2), 0.85); }
    const z = zitt * Math.sin(i * 0.55); const x = p[0] + nx * z, y = p[1] + ny * z; mi.push([x, y, nx, ny, w]); li.push([x + nx * w, y + ny * w]); re.push([x - nx * w, y - ny * w]);
  }
  const rand = q => { li.forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p))); for (let i = re.length - 1; i >= 0; i--) q.lineTo(...re[i]); q.closePath(); };
  // Licht liegt immer oben, gleich wohin der Schlauch läuft
  const bahn = (o, w, col, dash) => { c.beginPath(); mi.forEach(([x, y, nx, ny, r], i) => { const q = o * r, X = x + (Math.abs(ny) > 0.02 ? -Math.sign(ny) * nx * q * Math.abs(ny) : 0) - Math.abs(nx) * q * 0.7, Y = y - Math.abs(ny) * q; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); if (dash) { c.setLineDash(dash); c.lineCap = "butt"; } strich(c, w, col); c.setLineDash([]); c.lineCap = "round"; };
  c.lineCap = 'butt'; c.beginPath(); for (const l of [li, re]) l.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); strich(c, 12, INK); c.lineCap = 'round'; c.beginPath(); rand(c); c.fillStyle = HAUT; c.fill();
  c.save(); c.beginPath(); rand(c); c.clip(); bahn(-0.95, 20, HAUTD); bahn(-0.1, 7, STREIF); bahn(0.55, 8, HAUTH); c.restore();
}
/** Straff gespannte Stelle: die Haut wird hell und man sieht, was drinsteckt */
function fenster(c, p, r, fn) {
  c.save(); c.translate(p.x, p.y); shape(c, ell(0, 0, r), "#fff3cf", null); inside(c, ell(0, 0, r), () => { fleck(c, 0, r * 0.95, r * 1.2, r * 0.4, "#ffd28a"); fn(); });
  shape(c, ell(0, 0, r), null, HAUTD, 5); c.beginPath(); c.arc(0, 0, r - 8, -2.7, -1.9); strich(c, 7, "rgba(255,255,255,.95)"); c.restore();
}
/** Quietscheente, 0,0 = Mitte, schaut nach +x */
function ente(c, sc = 1) {
  at(c, 0, 0, 0, sc, () => {
    form(c, q => { q.moveTo(-38, -4); q.quadraticCurveTo(-32, 0, -22, 0); q.lineTo(6, 0); q.quadraticCurveTo(38, -2, 34, 16); q.quadraticCurveTo(28, 34, 0, 34); q.quadraticCurveTo(-36, 34, -38, -4); q.closePath(); }, "#ffd91f", () => fleck(c, 0, 34, 40, 10, "#eca50a"), 4.5);
    form(c, q => { q.moveTo(28, -22); q.lineTo(50, -17); q.quadraticCurveTo(50, -8, 28, -9); q.closePath(); }, "#ff5a1f", null, 4);
    form(c, ell(12, -16, 21, 20), "#ffd91f", () => fleck(c, 6, -30, 13, 6, "#fff3a0"), 4.5); c.fillStyle = "#ffd91f"; c.fillRect(-2, 0, 24, 8);
    fleck(c, 19, -19, 4.6, 5.6, INK); fleck(c, 20.5, -21, 1.7, 1.9, "#fff"); c.beginPath(); c.moveTo(-20, 12); c.quadraticCurveTo(-8, 26, 8, 13); strich(c, 4, "#d98f06");
  });
}

// ---------- Hahn: 0,0 = Boden ----------
function hahn(c, dreh, druck) {
  form(c, box(18, -20, 116, 26, 8), "#9aa6c4", () => { c.fillStyle = "#c9d2ea"; c.fillRect(0, -20, 200, 9); }, L);
  const met = (x0, x1) => linX(c, x0, x1, [[0, MESSD], [0.25, MESSH], [0.55, MESS], [1, MESSD]]);
  form(c, box(50, -252, 46, 236, 8), met(50, 96), null, L + 1);
  form(c, q => { q.moveTo(40, -248); q.lineTo(118, -248); q.bezierCurveTo(184, -248, 182, -214, 182, -182); q.lineTo(120, -182); q.quadraticCurveTo(120, -194, 104, -194); q.lineTo(40, -194); q.quadraticCurveTo(28, -221, 40, -248); q.closePath(); }, MESS, () => { c.fillStyle = MESSH; c.fillRect(30, -240, 120, 11); c.fillStyle = MESSD; c.fillRect(20, -206, 104, 16); }, L + 1);
  form(c, box(108, -190, 84, 26, 7), met(108, 192), null, L);
  form(c, box(60, -276, 26, 32, 5), met(60, 86), null, L);
  // rotes Handrad
  at(c, 73, -292, druck * Math.sin(dreh * 5) * 0.04, 1, () => {
    const n = 6; form(c, q => { for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = 62 + 7 * Math.cos(n * a + dreh * n); q.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.5); } q.closePath(); }, ROT, () => { fleck(c, 0, 26, 74, 16, ROTD); fleck(c, -14, -24, 40, 7, ROTH); }, L + 1);
    for (let i = 0; i < 4; i++) { const a = dreh + i * TAU / 4 + 0.4; shape(c, ell(Math.cos(a) * 36, Math.sin(a) * 17, 13, 7), ROTD, INK, 3.5); } shape(c, ell(0, -2, 13, 9), MESS, INK, 4);
  });
}
/** Messingdüse, 0,0 = Fuß, zeigt nach oben */
function duese(c) {
  const g = linX(c, -36, 36, [[0, MESSD], [0.28, MESSH], [0.55, MESS], [1, MESSD]]);
  form(c, q => { q.moveTo(-24, -16); q.lineTo(-24, -40); q.lineTo(-18, -84); q.lineTo(18, -84); q.lineTo(24, -40); q.lineTo(24, -16); q.closePath(); }, g, null, L + 1);
  form(c, box(-36, -26, 72, 34, 8), g, () => { c.beginPath(); for (let x = -28; x < 34; x += 11) { c.moveTo(x, -30); c.lineTo(x, 12); } strich(c, 3.5, MESSD); }, L + 1);
  form(c, box(-29, -99, 58, 20, 8), ROT, () => { c.fillStyle = ROTH; c.fillRect(-40, -99, 80, 6); c.fillStyle = ROTD; c.fillRect(-40, -86, 80, 10); }, L);
}

// ---------- Wasser ----------
const tropfen = (c, x, y, r, rot = 0) => at(c, x, y, rot, r / 10, () => { shape(c, q => { q.moveTo(0, -17); q.quadraticCurveTo(12, -1, 9, 5); q.arc(0, 4, 9.6, 0.1, Math.PI - 0.1); q.quadraticCurveTo(-12, -1, 0, -17); }, WAS, INK, 4.5); fleck(c, -3, 4, 2.6, 4, "#fff"); });
/** Spitz auslaufender Wasserbogen von der Krone nach außen; br Weite, y2 Ende, st Steighöhe */
const bogenPkt = (y1, d, br, y2, vp, v) => { const a = (y2 - y1) / (1 - 2 * vp); return [DX + d * (10 + v * br), y1 - 4 + a * v * v - 2 * a * vp * v]; };
function wasserbogen(c, y1, d, br, y2, st, dick, k, col) {
  const N3 = 30, li = [], re = [], m = []; for (let i = 0; i <= N3; i++) m.push(bogenPkt(y1, d, br, y2, st, i / N3 * k));
  m.forEach((p, i) => { const a = m[Math.max(0, i - 1)], b = m[Math.min(N3, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / N3, w = dick * (1 - 0.72 * u) * Math.min(1, Math.sqrt((1 - u) * 9)) * 0.82, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; li.push([p[0] + nx, p[1] + ny]); re.push([p[0] - nx, p[1] - ny]); });
  form(c, poly([...li, ...re.reverse()]), col, () => { c.beginPath(); m.slice(0, 20).forEach((p, i) => (i ? c.lineTo(p[0], p[1] - 4) : c.moveTo(p[0], p[1] - 4))); strich(c, 8, WASH); }, 4);
}
const BOGEN = [[-1, 196, 4, 0.2, 19, 1], [1, 196, 4, 0.2, 19, 1], [-1, 330, -6, 0.26, 22, 0], [1, 318, -6, 0.26, 22, 0]];
const SPITZ = [0.68, 0.66];
/** Druckvolle Säule: breiter Fuß an der Düse, gerader Strahl, oben Schaum; b = Breite 0..1 */
function strahl(c, y1, k, t, frei) {
  const y0 = MUND + 6, wob = (y, o) => Math.sin(y * 0.03 + t * 32 + o) * 3.5, kk = clamp(k, 0, 1);
  for (const [d, br, y2, st, dick, n] of BOGEN) { const y2b = y2 + 6 * Math.sin(t * 15 + br); wasserbogen(c, y1, d, br * mix(0.5, 1, kk), y2b, st, dick, kk * SPITZ[n], n ? WAS : "#2a9cf0");
    if (kk > 0.8) for (let i = 0; i < 4; i++) { const v = SPITZ[n] + 0.05 + ((t * 1.6 + i / 4 + n * 0.13) % 1) * (1 - SPITZ[n]), p = bogenPkt(y1, d, br, y2b, st, Math.min(1, v)); if (!frei || Math.hypot(p[0] - frei.x, p[1] - frei.y) > 84) tropfen(c, p[0], p[1], 13 - i * 1.3, -d * 0.35); } }
  const N2 = 24, l = [], r = []; for (let i = 0; i <= N2; i++) { const u = i / N2, y = mix(y0, y1, u), b = (u < 0.12 ? mix(24, 47, smooth(u / 0.12)) : mix(47, 58, smooth((u - 0.5) / 0.5))) * mix(0.6, 1, kk); l.push([DX - b + wob(y, 0), y]); r.push([DX + b + wob(y, 1.4), y]); }
  form(c, poly([...l, ...r.reverse()]), linX(c, DX - 56, DX + 56, [[0, WASD], [0.28, WAS], [0.5, WASH], [0.7, WAS], [1, WASD]]), () => {
    // Schwung nach oben: weiße Streifen und Pfeilspitzen im Strahl
    c.beginPath(); for (let i = 0; i < 9; i++) { const v = (t * 3 + i * 0.377) % 1, o = ((i * 17) % 50 - 25) / 25, w = Math.min(1, v + 0.2); c.moveTo(DX + o * 40, mix(y0, y1, v)); c.lineTo(DX + o * 44, mix(y0, y1, w)); } strich(c, 7, "rgba(255,255,255,.92)");
  }, L + 1.5);
  // Spritzer am Fuß
  for (const d of [-1, 1]) for (const [a, w, g] of [[0.95, 78, 13], [0.42, 92, 14], [-0.05, 66, 11]]) { const z = w * (0.86 + 0.14 * Math.sin(t * 40 + a * 9 + d)) * kk, x = DX + d * 22, y = MUND - 2, ex = x + d * Math.cos(a) * z, ey = y - Math.sin(a) * z; form(c, q => { q.moveTo(x, y - g); q.quadraticCurveTo(mix(x, ex, 0.6), mix(y, ey, 0.6) - g * 1.3, ex, ey); q.quadraticCurveTo(mix(x, ex, 0.5), mix(y, ey, 0.5) + g * 0.7, x, y + g * 0.6); q.closePath(); }, a > 0.5 ? WAS : WASH, null, 4.5); }
  // Schaumkrone: flach und breit, der Ball sitzt frei darauf
  const s = q => { for (let i = 0; i < 8; i++) { const a = i / 7 * Math.PI, x = DX - Math.cos(a) * 82 * k, y = y1 + 10 - Math.sin(a) * 4 + Math.sin(t * 22 + i * 2) * 3, z = (16 + (i % 3) * 4) * k; q.moveTo(x + z, y); q.arc(x, y, z, 0, TAU); } };
  c.beginPath(); s(c); strich(c, 12, INK); shape(c, s, "#fff", null); fleck(c, DX, y1 + 20, 70 * k, 7, WASH);
}
/** Schmaler, zarter Regenbogen als Rahmen um den Gegner; die Füße laufen weich aus */
function regenbogen(c, k) {
  if (k < 0.02) return; c.save(); c.globalAlpha *= 0.62; c.lineCap = "butt";
  [["255,96,96"], ["255,170,70"], ["255,229,95"], ["100,222,115"], ["86,188,255"], ["172,132,255"]].forEach(([f], i) => { c.beginPath(); c.arc(DX, -110, 474 - i * 11, Math.PI, Math.PI + Math.PI * k); strich(c, 11.5, lin(c, -580, -200, [[0, `rgba(${f},1)`], [0.6, `rgba(${f},.9)`], [1, `rgba(${f},0)`]])); }); c.restore();
}
function pfuetze(c, k) { if (k < 0.02) return; const p = q => { q.moveTo(DX - 300 * k, 0); q.bezierCurveTo(DX - 250 * k, -34 * k, DX - 90, -44 * k, DX, -38 * k); q.bezierCurveTo(DX + 120, -46 * k, DX + 340 * k, -30 * k, DX + 340 * k, -4); q.bezierCurveTo(DX + 330 * k, 26 * k, DX + 90, 20 * k, DX, 26 * k); q.bezierCurveTo(DX - 110, 20 * k, DX - 290 * k, 24 * k, DX - 300 * k, 0); q.closePath(); }; form(c, p, "#58c4ff", () => { fleck(c, DX - 60, -20 * k, 130 * k, 6, WASH); fleck(c, DX + 130, 2, 80 * k, 5, WASH); }, 4); }

// ---------- Gesicht auf der Fontäne: zwischen Schreck und Spaß, klatschnass ----------
function nassgesicht(c, t) {
  for (const x of [-27, 9]) { shape(c, ell(x, -5, 16.5, 20), "#fff", INK, 4.5); fleck(c, x - 1, 3, 7, 8, INK); fleck(c, x + 2, 0, 2.6, 2.6, "#fff"); }
  form(c, q => { q.moveTo(-36, 20); q.quadraticCurveTo(-9, 13, 19, 20); q.quadraticCurveTo(22, 54, -8, 55); q.quadraticCurveTo(-38, 54, -36, 20); q.closePath(); }, "#7a1530", () => { fleck(c, -8, 54, 20, 13, "#ff6f86"); c.fillStyle = "#fff"; c.fillRect(-30, 12, 44, 12); }, 5);
  // Wasser läuft aus den Haaren über Stirn und Wangen
  for (const [x, y, l, w] of [[-50, -34, 40, 7], [-36, -46, 17, 6], [26, -48, 20, 6], [44, -38, 46, 7.5]]) { const z = l + Math.sin(t * 20 + x) * 4; form(c, q => { q.moveTo(x - w * 0.6, y); q.quadraticCurveTo(x - w * 0.5, y + z * 0.6, x - w, y + z); q.arc(x, y + z, w, Math.PI, 0, true); q.quadraticCurveTo(x + w * 0.5, y + z * 0.6, x + w * 0.6, y); q.quadraticCurveTo(x, y - w, x - w * 0.6, y); }, WASH, () => fleck(c, x - 2, y + z, 2.4, 3.4, "#fff"), 4); }
}
/** Das Guck-Auge: riesig, direkt über der Öffnung */
function guckauge(c, x, y, t, r = 33) {
  shape(c, ell(x, y, r, r * 1.04), "#fff", INK, 6); const z = Math.sin(t * 46) * 1.5; shape(c, ell(x + z, y + 11, 17, 16), "#6b3d1e", INK, 4); fleck(c, x + z, y + 13, 9, 9, INK); fleck(c, x + z + 6, y + 6, 5, 5, "#fff");
  c.beginPath(); c.arc(x, y - 4, r + 9, -2.5, -0.65); strich(c, 7, INK);
}
/** Schirm in Teamfarbe, 0,0 = Hand am Stiel */
function schirm(c, col, t) {
  rohr(c, q => { q.moveTo(0, -150); q.lineTo(0, 34); q.quadraticCurveTo(2, 54, 18, 50); }, 7, "#fff");
  const X = -34, u = -118, R = 128, b = q => { q.moveTo(X - R, u); q.bezierCurveTo(X - R + 4, u - 96, X - 60, u - 122, X, u - 122); q.bezierCurveTo(X + 60, u - 122, X + R - 4, u - 96, X + R, u); for (let i = 0; i < 4; i++) { const x = X + R - i * R / 2; q.quadraticCurveTo(x - R / 4, u - 26, x - R / 2, u); } q.closePath(); };
  form(c, b, col, () => {
    c.fillStyle = "#fff3dc"; for (const [a, e] of [[-1, -0.5], [0, 0.5]]) { c.beginPath(); c.moveTo(X, u - 124); c.quadraticCurveTo(X + R * a * 0.9, u - 96, X + R * a, u + 6); c.lineTo(X + R * e, u + 6); c.quadraticCurveTo(X + R * e * 0.9, u - 96, X, u - 124); c.fill(); }
    fleck(c, X, u + 2, 150, 22, "rgba(110,30,20,.28)"); c.beginPath(); for (const a of [-0.5, 0, 0.5]) { c.moveTo(X, u - 122); c.quadraticCurveTo(X + R * a * 0.9, u - 96, X + R * a, u); } strich(c, 4, INK);
  }, L + 1);
  shape(c, ell(X, u - 126, 8), "#fff", INK, 4);
  // Wasser prasselt darauf und spritzt weg
  for (const [x, y, dx, dy] of [[70, -88, 16, -16], [40, -112, 10, -20], [96, -46, 20, -8]]) { const k = 0.7 + 0.3 * Math.sin(t * 24 + x); c.beginPath(); c.moveTo(X + x + dx * 0.6, u + y + dy * 0.6); c.lineTo(X + x + dx * (0.6 + k), u + y + dy * (0.6 + k)); strich(c, 11, INK); strich(c, 5, WASH); }
}

export default {
  name: "Beule im Schlauch", satz: "Im Gartenschlauch steckt der Ball. Der Gegner schaut vorn hinein, um nachzusehen.",
  momente: [0.4, 0.95, 1.24],
  szene: {
    dur: K.ENDE, still: 1.24, hoch: 390, ball: true, react: { opp: "schlauchWeg", me: "schlauchWeg" }, reaktionen: { schlauchWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) {
      const k = eo((s.t - 1.08) / 0.16), ab = aus(s, 0.14), d = smooth((s.t - 0.86) / 0.14) * ab;
      if (d > 0.02) { c.save(); c.fillStyle = lin(c, -270, 470, [[0, `rgba(8,14,46,${0.45 * d})`], [0.72, `rgba(8,14,46,${0.66 * d})`], [1, "rgba(8,14,46,0)"]]); c.fillRect(-300, -400, W + 600, 870); const g = c.createRadialGradient(M, 48, 60, M, 48, 210); g.addColorStop(0, `rgba(10,16,48,${0.8 * d})`); g.addColorStop(0.75, `rgba(10,16,48,${0.7 * d})`); g.addColorStop(1, "rgba(10,16,48,0)"); c.fillStyle = g; c.fillRect(M - 220, -180, 440, 450); c.restore(); }
      feld(c, s, () => { c.globalAlpha *= ab; regenbogen(c, k); });
    },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), O = ort(s, 1 - s.i), LOS = 1.03;
      K.einmal(s, "rums", 0.12, () => { a.shake(8); K.staub(s, a, 100, 90, 8); }); K.einmal(s, "platsch", LOS, () => { a.shake(22); K.staub(s, a, DX, 130, 14, "rgba(200,240,255,.9)"); });
      const da = back(t / 0.22), legt = eo((t - 0.05) / 0.3), auf = smooth((t - 0.3) / 0.2), druck = smooth((t - LOS) / 0.03), k = Math.min(1.04, back((t - LOS) / 0.15)), voll = smooth((t - LOS) / 0.13);
      // Der Ball rast heran, bremst vor der Düse und steckt kurz fest
      const vorDuese = 0.905, u1 = t < 0.88 ? smooth((t - 0.4) / 0.48) * vorDuese : mix(vorDuese, 1, clamp((t - 0.98) / 0.05, 0, 1) ** 2), da1 = t > 0.42 && t < LOS, steckt = smooth((t - 0.86) / 0.08) * (1 - druck);
      // Ansicht fährt zum Hineinschauen heran und zur Fontäne wieder zurück
      const nah = smooth((t - 0.76) / 0.12) * (1 - smooth((t - LOS + 0.035) / 0.075)), z = 1 + 0.62 * nah;
      feld(c, s, () => {
        c.globalAlpha *= aus(s, 0.14); c.translate(DX * (1 - z), -104 * nah); c.scale(z, z);
        pfuetze(c, voll);
        c.save(); c.translate(6, 22); c.beginPath(); for (let i = 12; i <= legt * N; i++) c.lineTo(...WEG[i]); strich(c, 40, "rgba(0,30,20,.24)"); c.restore();
        // Ente: zweite Beule, ploppt zum Schluss auf den Kopf
        const eu = t < 1.27 ? eo((t - 1.0) / 0.22) * ENTENZIEL + Math.max(0, t - 1.2) * 0.12 : mix(ENTENZIEL + 0.0084, 1, clamp((t - 1.27) / 0.08, 0, 1)), entDa = t > 1.02 && eu < 1;
        const beulen = [...(da1 ? [{ u: u1, r: 36 + steckt * 6 + steckt * Math.sin(t * 60) * 3, l: 100 }] : []), ...(entDa ? [{ u: eu, r: 44, l: 118 }] : [])];
        const zitt = 2 * Math.max(t > LOS && t < 1.2 ? 1 : 0, da1 ? 0.5 : 0) * Math.sin(t * 70);
        const stueck = (v, b) => {
          if (legt > v) schlauch(c, v, Math.min(b, legt), beulen, zitt);
          if (da1 && u1 >= v && u1 < b) fenster(c, punkt(u1), 47 + steckt * 4, () => drawBall(c, s.skin, 0, 0, 38, t < 0.88 ? t * 16 : 0.2));
          if (entDa && eu >= v && eu < b) fenster(c, punkt(eu), 57, () => ente(c, 1.02));
        };
        stueck(0, KEHRE + 0.01);

        const dda = back((t - 0.28) / 0.12), wackel = (1 - druck) * smooth((t - 0.8) / 0.2) * Math.sin(t * 60) * 0.04;
        const top = mix(MUND - 20, -352, k) + Math.sin(t * 11) * 6 * voll;
        // Hahn und Schütze: erst dreht er auf, dann steht er im Trockenen
        const zurSeite = smooth((t - LOS) / 0.12), sx = mix(mix(S, 268, smooth((t - 0.04) / 0.24)), 400, zurSeite), schirmDa = back((t - LOS + 0.01) / 0.13), kurb = auf * (1 - smooth((t - LOS + 0.02) / 0.06)), dreh = smooth((t - 0.36) / 0.56) * 9;
        at(c, 0, 0, 0, 1, () => { K.schatten(c, 80, 90, 0.3, 6); hahn(c, dreh, 1); }, Math.max(0.01, da));

        // Gegner: beugt sich über die Düse, dann reitet er auf der Fontäne
        const hin = smooth((t - 0.26) / 0.2), beug = smooth((t - 0.5) / 0.14), stand = [mix(O, DX + 96, hin), -62], guck = [DX + 40, MUND - 70 + Math.sin(t * 40) * 1.2 - steckt * 2], oben = [DX, top - 160 - 10 * Math.abs(Math.sin(t * 12)) * voll];
        const [hx, hy] = druck > 0 ? [mix(guck[0], oben[0], voll), mix(guck[1], oben[1], Math.min(1.06, k))] : [mix(stand[0], guck[0], beug), mix(stand[1], guck[1], beug) - Math.sin(hin * Math.PI) * 60];
        const rot = druck > 0 ? mix(-0.95, Math.sin(t * 9) * 0.07, voll) : -0.95 * beug, tc = team(1 - s.i), froh = voll > 0.1;
        if (druck < 0.5) K.schatten(c, hx, 60 * (1 - beug * 0.3), 0.3, 6);
        const gegner = () => {
          at(c, hx, hy, rot, 1, () => {
            const w = Math.sin(t * 18) * 8;
            if (froh) for (const d of [-1, 1]) { rohr(c, q => { q.moveTo(d * 50, 14); q.quadraticCurveTo(d * 98, 12, d * 108, -40 - w * d); }, 14, tc); hand(c, d * 108, -46 - w * d, 18); }
            drawHead(c, s.gegner, 0, 0, 64, { dir: -1, mood: "", look: froh ? Math.PI / 2 : Math.PI, t });
            if (froh) nassgesicht(c, t);
            drawWornShoe(c, undefined, froh ? 70 : mix(-10, 32, beug), froh ? 40 : 55, 25, -1, tc, froh ? -0.7 : 0, 0);
          });
          if (druck < 0.1 && beug > 0.6) guckauge(c, DX + 2, MUND - 24, t, 33 * smooth((beug - 0.6) / 0.4));
        };
        if (druck > 0.02) strahl(c, top, mix(0.4, 1, Math.min(1, k)), t, entDa && punkt(eu));
        if (!froh) gegner();
        stueck(KEHRE, 1);
        if (dda > 0.02) at(c, DX, DY + 8, wackel, dda, () => duese(c));
        if (druck < 0.1 && beug > 0.4) { const ax = DX + 26, ay = MUND + 46; rohr(c, q => { q.moveTo(hx + 34, hy + 48); q.quadraticCurveTo(hx + 62, ay + 4, ax, ay); }, 13, tc); hand(c, ax, ay, 16); }
        // Bewegungsstriche hinter der Beule
        if (da1 && t > 0.5) { const p = punkt(u1), d = Math.cos(p.rot) > 0 ? -1 : 1; c.beginPath(); for (const [o, l] of [[-30, 44], [0, 0], [32, 44]]) if (l) { c.moveTo(p.x + d * 56, p.y + o * 1.35); c.lineTo(p.x + d * (56 + l), p.y + o * 1.35); } strich(c, 12, INK); strich(c, 5.5, "#fff"); }
        if (t > 0.38 && t < 0.62) { const u = clamp((t - 0.38) / 0.24, 0, 1); tropfen(c, DX + 26 + u * 20, MUND + u * u * 86, 11 * Math.min(1, u * 5), 0); }
        if (druck > 0.02) drawBall(c, s.skin, DX, top - 41, 46, t * 5);
        if (froh) gegner();
        if (eu >= 1) { const u = clamp((t - 1.35) / 0.08, 0, 1), y = mix(MUND, hy - 92, eo(u)); at(c, DX + Math.sin(u * Math.PI) * 120, y - Math.sin(u * Math.PI) * 60, (1 - u) * 5, 1, () => { c.scale(-1, 1); ente(c, 1.1); }); }

        K.schatten(c, sx, 60, 0.32, 5);
        at(c, sx, 2 - Math.sin(zurSeite * Math.PI) * 46, -0.06 - kurb * 0.12, 1, () => {
          if (kurb > 0.02) { const gx2 = mix(-46, 112 - sx + 8 * Math.cos(dreh * 2), kurb), gy2 = mix(-60, -288 + 8 * Math.sin(dreh * 2), kurb); rohr(c, q => { q.moveTo(-36, -84); q.quadraticCurveTo(-54, -170, gx2, gy2); }, 14, s.col); hand(c, gx2, gy2, 18); }
          const hat = schirmDa > 0.02 && t > LOS - 0.01;
          if (hat) at(c, 72, -72, 0.05 + Math.sin(t * 10) * 0.03, schirmDa, () => schirm(c, s.col, t)); drawHead(c, s.ch, 0, -62, 62, { dir: 1, mood: "happy", look: 0, t }); drawWornShoe(c, undefined, 10, -6, 25, 1, s.col, 0, 0); if (hat) { rohr(c, q => { q.moveTo(48, -38); q.quadraticCurveTo(66, -36, 72, -58); }, 14, s.col); hand(c, 72, -66, 18); }
        });
      });
    },
  },
};
