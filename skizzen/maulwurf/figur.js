// Der Maulwurf und seine Regenwürmer: gemeinsame Figuren der drei Skizzen
import { GOAL_W, W, COL, INK, TAU, L, at, blit, box, ell, inside, layer, poly, rng, rohr, shape, strich, star } from "/skizzen/h.js";
export const FELL = "#75659a", FELLD = "#54467a", ROSA = "#ff9fae", ERDE = "#8a5530", ERDED = "#6a3d22", GRAS = "#3fcf62", GRASD = "#249a48";

/** Abstand von x zum nächsten Spieler, in Feld-Einheiten */
export const luft = (s, x) => Math.min(...s.pos.map(p => Math.abs((p - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende - x)));
/** Kopf, schaut nach +x; Mitte 0,0. blick: froh | zwinker | zu | sauer | gross; hut: helm | muetze */
export const kopf = (c, blick, hut, mund = "grins") => blit(c, layer("mw-kopf" + blick + hut + mund, -130, -130, 140, 90, q => {
  if (hut === "muetze") shape(q, u => { u.moveTo(-50, -34); u.bezierCurveTo(-120, -60, -128, 0, -112, 30); u.bezierCurveTo(-96, 0, -80, 0, -40, 0); }, "#3d8bff", INK, L);
  const k = u => { u.moveTo(-66, 6); u.bezierCurveTo(-70, -70, 40, -86, 66, -26); u.quadraticCurveTo(84, -10, 106, -4); u.quadraticCurveTo(118, 14, 100, 26); u.quadraticCurveTo(70, 40, 48, 48); u.bezierCurveTo(0, 74, -62, 58, -66, 6); u.closePath(); };
  // Mund unter der Schnauze
  if (mund === "grins") { shape(q, u => { u.moveTo(16, 34); u.quadraticCurveTo(54, 46, 84, 28); u.quadraticCurveTo(76, 74, 42, 72); u.quadraticCurveTo(20, 66, 16, 34); }, "#7a1f3a", INK, L); }
  shape(q, k, FELL, null);
  inside(q, k, () => { q.fillStyle = FELLD; q.beginPath(); q.ellipse(-46, 40, 60, 30, 0.5, 0, TAU); q.fill(); q.fillStyle = "#cdbfe6"; q.beginPath(); q.ellipse(66, 26, 48, 22, -0.25, 0, TAU); q.fill(); });
  shape(q, k, null, INK, L + 1);
  if (mund === "grins") { shape(q, u => { u.moveTo(18, 34); u.quadraticCurveTo(54, 48, 86, 30); u.quadraticCurveTo(74, 68, 44, 66); u.quadraticCurveTo(22, 62, 18, 34); }, "#7a1f3a", INK, L); for (const x of [46, 62]) shape(q, box(x - 7, 38 - (x > 50 ? 3 : 0), 15, 17, 3), "#fff", INK, 3); }
  else if (mund === "o") shape(q, ell(56, 42, 11, 13), "#7a1f3a", INK, 4);
  else { q.beginPath(); if (mund === "schief") { q.moveTo(36, 44); q.quadraticCurveTo(56, 28, 78, 38); } else { q.moveTo(36, 34); q.quadraticCurveTo(54, 48, 76, 32); } strich(q, 5, INK); }
  // dicke Brille
  if (blick !== "zu" || hut === "helm") { q.beginPath(); q.moveTo(-8, -14); q.lineTo(-58, -10); strich(q, 7, INK); }
  for (const [x, r] of [[14, 25], [60, 21]]) {
    const offen = blick !== "zu" && !(blick === "zwinker" && x > 30);
    if (hut === "helm" || offen) { shape(q, ell(x, -12, r, r), offen ? "#fff" : "#cdbfe6", INK, 7); }
    if (offen) { const p = blick === "gross" ? 0.46 : 0.55; shape(q, ell(x + 5, -10, r * p), INK, null); shape(q, ell(x + 10, -16, r * 0.17), "#fff", null); if (blick === "sauer") { inside(q, ell(x, -12, r - 2), () => { q.fillStyle = FELL; q.fillRect(x - 30, -40, 60, 24); }); q.beginPath(); q.moveTo(x - r, -16); q.lineTo(x + r, -16); strich(q, 6, INK); } }
    else { q.beginPath(); if (hut === "helm") { q.moveTo(x - 13, -8); q.quadraticCurveTo(x, -26, x + 13, -8); } else { q.moveTo(x - 17, -12); q.quadraticCurveTo(x, 6, x + 15, -12); } strich(q, 7, INK); }
  }
  shape(q, ell(110, 4, 20, 18), "#ff6f8c", INK, L); shape(q, ell(115, -3, 6, 4, -0.4), "#ffd3da", null);
  if (hut === "helm") {
    shape(q, u => { u.moveTo(-68, -34); u.bezierCurveTo(-70, -128, 66, -134, 74, -44); u.quadraticCurveTo(0, -54, -68, -34); }, COL.gold, INK, L + 1);
    q.beginPath(); q.moveTo(-46, -62); q.quadraticCurveTo(-34, -94, -6, -100); strich(q, 9, "#fff6c8");
    rohr(q, u => { u.moveTo(-78, -32); u.quadraticCurveTo(0, -54, 92, -42); }, 9, "#ffb01f");
    shape(q, ell(40, -78, 18), "#dfe6f2", INK, L); shape(q, ell(43, -78, 10), "#fffbe0", INK, 3);
  } else {
    shape(q, u => { u.moveTo(-60, -28); u.bezierCurveTo(-70, -110, 30, -112, 54, -52); u.quadraticCurveTo(-4, -56, -60, -28); }, "#3d8bff", INK, L + 1);
    for (const [x, y] of [[-34, -62], [2, -76], [32, -66]]) shape(q, star(x, y, 4.5, 10), "#fff3a8", null);
    rohr(q, u => { u.moveTo(-62, -30); u.quadraticCurveTo(0, -58, 56, -49); }, 8, "#1f5fd0"); shape(q, star(-112, 34, 10, 22), COL.gold, INK, L);
  }
}));
/** Grabepfote, Handgelenk bei 0,0, Finger nach -y; daumen: Daumen hoch */
export const pfote = (c, x, y, rot = 0, sc = 1) => at(c, x, y, rot, sc, () => blit(c, layer("mw-pfote", -44, -66, 48, 24, q => {
  for (const [a, b, w] of [[-24, -30, -0.35], [-8, -40, -0.1], [10, -40, 0.12], [26, -28, 0.4]]) at(q, a, b, w, 1, () => shape(q, u => { u.moveTo(-8, 8); u.lineTo(0, -20); u.lineTo(8, 8); }, "#fff", INK, 4));
  shape(q, u => { u.moveTo(-18, 14); u.bezierCurveTo(-46, 0, -36, -34, -22, -32); u.quadraticCurveTo(-10, -46, 0, -36); u.quadraticCurveTo(12, -46, 22, -30); u.bezierCurveTo(42, -28, 38, 4, 18, 14); u.closePath(); }, ROSA, INK, L);
  q.beginPath(); for (const a of [-10, 4, 17]) { q.moveTo(a, -28); q.lineTo(a, -16); } strich(q, 3, INK);
})));
export const arm = (c, x0, y0, x1, y1, bx = 0, by = 0) => rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2 + bx, (y0 + y1) / 2 + by, x1, y1); }, 25, FELL);
/** Rumpf, Füße bei 0, 170 hoch */
export const rumpf = (c, pyjama = false) => blit(c, layer("mw-rumpf" + pyjama, -95, -190, 95, 6, q => {
  const r = u => { u.moveTo(-34, -176); u.bezierCurveTo(-84, -130, -96, -14, -40, -10); u.lineTo(40, -10); u.bezierCurveTo(94, -14, 84, -130, 36, -176); u.closePath(); };
  shape(q, r, FELL, null); inside(q, r, () => { q.fillStyle = FELLD; q.fillRect(-100, -180, 42, 190); q.fillStyle = "#cdbfe6"; q.beginPath(); q.ellipse(26, -62, 46, 62, 0, 0, TAU); q.fill(); if (pyjama) { q.fillStyle = "#eaf3ff"; q.fillRect(-100, -190, 200, 200); q.fillStyle = "#3d8bff"; for (let y = -180; y < 0; y += 30) q.fillRect(-100, y, 200, 14); return; } q.fillStyle = "#ff7a2e"; q.fillRect(-100, -132, 200, 26); q.fillStyle = "#fff3a8"; q.fillRect(-100, -123, 200, 8); }); shape(q, r, null, INK, L + 1);
}));
export const fuss = (c, x, y, rot = 0) => at(c, x, y, rot, 1, () => shape(c, u => { u.moveTo(-20, -18); u.quadraticCurveTo(22, -26, 40, -8); u.quadraticCurveTo(42, 2, 30, 2); u.lineTo(-18, 2); u.quadraticCurveTo(-30, -6, -20, -18); }, ROSA, INK, L));
/** Regenwurm schaut h hoch aus der Erde */
export const wurm = (c, x, y, h, t, { hut, mund = true, f = 1 } = {}) => {
  if (h < 8) return; const w = Math.sin(t * 7 + x) * 5;
  at(c, x, y, 0, 1, () => {
    c.scale(f, 1); rohr(c, q => { q.moveTo(0, 0); q.bezierCurveTo(-20, -h * 0.4, 16 + w, -h * 0.6, w, -h); }, 21, "#ff8f7a");
    c.beginPath(); c.moveTo(-12, -h * 0.3); c.lineTo(5, -h * 0.34); c.moveTo(-6, -h * 0.5); c.lineTo(12, -h * 0.52); strich(c, 4, "#d9604f");
    for (const e of [-9, 9]) { shape(c, ell(w + e, -h - 6, 10, 12), "#fff", INK, 3.5); shape(c, ell(w + e + 3, -h - 5, 4), INK, null); }
    if (mund) shape(c, ell(w + 1, -h + 13, 5, 6), "#7a1f3a", INK, 3);
    if (hut) at(c, w, -h - 15, 0, 1, () => shape(c, q => { q.moveTo(-23, 0); q.bezierCurveTo(-30, -36, 30, -36, 23, 0); q.quadraticCurveTo(0, 8, -23, 0); }, hut, INK, 4));
  });
};
/** Nackte Erde von x0 bis x1, Tiefe bis zum Bildrand */
export const erde = (c, x0, x1) => {
  if (x1 - x0 < 12) return;
  const n = Math.ceil((x1 - x0) / 34), zack = q => { q.moveTo(x0, 130); q.lineTo(x0 - 6, 0); for (let i = 0; i < n; i++) q.quadraticCurveTo(x0 + (i + 0.5) * (x1 - x0) / n, i % 2 ? 9 : 2, x0 + (i + 1) * (x1 - x0) / n, i % 3 ? 3 : -2); q.lineTo(x1, 130); q.closePath(); };
  shape(c, zack, ERDE, INK, L); inside(c, zack, () => {
    const m = layer("mw-erde", 0, 0, 400, 110, q => { const r = rng(4); for (let i = 0; i < 16; i++) shape(q, ell(r(14, 386), r(20, 104), r(6, 15), r(4, 9), r(-0.4, 0.4)), i % 3 ? ERDED : "#c9a27c", i % 3 ? null : INK, 3); q.beginPath(); for (let i = 0; i < 7; i++) { const x = r(10, 380), y = r(24, 90); q.moveTo(x, y); q.quadraticCurveTo(x + 12, y + 12, x + 28, y + 2); } strich(q, 4, "#a86c40"); });
    for (let x = Math.floor(x0 / 400) * 400; x < x1; x += 400) blit(c, m, x);
  });
};
/** Maulwurfshügel, k 0..1 */
export const huegel = (c, x, k, b = 1, offen = true) => { if (k > 0.03) at(c, x, 0, 0, b, () => blit(c, layer("mw-huegel" + offen, -130, -74, 130, 16, q => {
  if (offen) shape(q, ell(0, -48, 74, 15), "#3a2016", INK, L);
  const h = u => { u.moveTo(-122, 8); u.quadraticCurveTo(-92, -12, -74, -48); if (offen) u.quadraticCurveTo(0, -22, 74, -48); else u.quadraticCurveTo(0, -82, 74, -48); u.quadraticCurveTo(92, -12, 122, 8); u.closePath(); };
  shape(q, h, ERDE, INK, L + 1); inside(q, h, () => { q.fillStyle = ERDED; q.fillRect(-130, -8, 260, 20); const r = rng(8); for (let i = 0; i < 12; i++) shape(q, ell(r(-90, 90), r(-28, 2), r(6, 12), r(4, 8)), i % 2 ? "#b0764a" : ERDED, null); });
})), b * k); };
export const krumen = (s, a, p, n, kraft = 1) => { for (let i = 0; i < a.n(n); i++) a.P({ type: "rock", ...p, vx: (Math.random() - 0.5) * 900 * kraft, vy: -(250 + Math.random() * 500) * kraft, life: 0.5 + Math.random() * 0.4, size: 6 + Math.random() * 9, col: i % 3 ? ERDE : GRAS, g: 1900, rot: Math.random() * TAU, vr: 8 }); };
