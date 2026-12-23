// Gemeinsame Teile der drei Hamster-Skizzen: Hamster (Läufer von der Seite, Gesicht von vorn), Laufrad, Glühbirne, Kabel
import { INK, L, TAU, at, auge, blit, box, ell, glow, inside, layer, mix, poly, rohr, shape, star, strich } from "/skizzen/h.js";
export const F = "#f7a23b", D = "#c96f1c", H = "#fff1d6", R = "#ff8fa6";
const pfote = (c, x, y, rot = 0, r = 12) => shape(c, ell(x, y, r * 1.25, r * 0.85, rot), R, INK, 4);
export { pfote };

/** Läufer von der Seite, Mitte des Körpers bei 0,0, Füße bei y = 62; w = Schrittphase */
export function laeufer(c, w, t, eilig = 1) {
  const bein = (x, ph, col) => { const st = Math.sin(w + ph) * 30, he = Math.max(0, Math.cos(w + ph)) * 20; rohr(c, q => { q.moveTo(x, 30); q.lineTo(x + st, 54 - he); }, 15, col); pfote(c, x + st + 6, 56 - he); };
  bein(-26, 0.5, D); bein(34, 3.6, D);
  at(c, 0, Math.sin(w * 2) * 3, 0.1 + Math.sin(w) * 0.05, 1, () => {
    blit(c, layer("hm-lauf", -90, -84, 100, 66, q => {
      shape(q, ell(-66, 14, 12, 9), R, INK, 4);
      for (const [x, y] of [[-2, -54], [34, -58]]) { shape(q, ell(x, y, 17, 19), F, INK, L); shape(q, ell(x + 2, y + 2, 8, 10), R, null); }
      const leib = u => { u.moveTo(-64, 12); u.bezierCurveTo(-66, -40, -20, -60, 22, -56); u.bezierCurveTo(62, -54, 84, -24, 80, 4); u.bezierCurveTo(78, 40, 38, 50, 0, 50); u.bezierCurveTo(-40, 50, -64, 42, -64, 12); u.closePath(); };
      shape(q, leib, F, null);
      inside(q, leib, () => { q.fillStyle = D; q.beginPath(); q.ellipse(-40, -46, 50, 17, -0.5, 0, TAU); q.fill(); q.fillStyle = H; q.beginPath(); q.ellipse(14, 52, 74, 24, 0, 0, TAU); q.ellipse(58, 18, 36, 28, 0, 0, TAU); q.fill(); q.fillStyle = "rgba(255,255,255,.4)"; q.beginPath(); q.ellipse(20, -46, 26, 6, 0, 0, TAU); q.fill(); });
      shape(q, leib, null, INK, L + 1);
      auge(q, 38, -20, 16, 0.35); q.beginPath(); q.moveTo(18, -46); q.lineTo(52, -36); strich(q, 8, INK);
      shape(q, u => { u.moveTo(46, 14); u.quadraticCurveTo(64, 18, 78, 8); u.quadraticCurveTo(74, 40, 58, 36); u.quadraticCurveTo(48, 32, 46, 14); u.closePath(); }, "#7a1f35", INK, 4); shape(q, box(60, 14, 13, 13, 2), "#fff", INK, 3);
      shape(q, ell(82, -4, 9, 7), "#ff5f86", INK, 4); shape(q, ell(34, 12, 10, 6), "rgba(255,110,120,.55)", null);
    }));
  });
  bein(-34, 3.1, F); bein(46, 0.2, F);
  // Schweiß fliegt nach hinten
  if (eilig) for (let k = 0; k < 3; k++) { const q = (t * 2.6 + k / 3) % 1; at(c, -30 - q * 60, -62 - Math.sin(q * 3) * 22 + k * 5, -1.1, 1 - q * 0.5, () => shape(c, u => { u.moveTo(0, -13); u.quadraticCurveTo(10, 4, 0, 7); u.quadraticCurveTo(-10, 4, 0, -13); }, "#8fdcff", INK, 3)); }
}

export const spirale = (c, x, y, r, w) => { shape(c, ell(x, y, r, r * 1.08), "#fff", INK, 4); c.beginPath(); for (let k = 0; k <= 26; k++) { const a = w + k * 0.52, d = r * 0.8 * k / 26; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } strich(c, r * 0.19, INK); };

/** Hamster von vorn, Mitte 0,0, Radius etwa 62. arme/beine: Winkel nach außen (0 = hängt, 1 = gespreizt) */
export function vorn(c, o) {
  const { arme = 0, beine = 0, augen, t = 0 } = o;
  for (const f of [-1, 1]) {
    rohr(c, q => { q.moveTo(f * 26, 40); q.lineTo(f * mix(30, 62, beine), mix(56, 70, beine)); }, 17, D); pfote(c, f * mix(38, 70, beine), mix(60, 76, beine), f * beine * 0.6, 14);
    if (!o.ohneArme) { rohr(c, q => { q.moveTo(f * 48, 6); q.lineTo(f * mix(66, 88, arme), mix(34, -34, arme)); }, 15, F); pfote(c, f * mix(68, 93, arme), mix(38, -42, arme), f * -0.8, 11); }
  }
  blit(c, layer("hm-vorn", -80, -90, 80, 70, q => {
    for (const f of [-1, 1]) { shape(q, ell(f * 40, -56, 19, 21), F, INK, L); shape(q, ell(f * 40, -54, 9, 11), R, null); }
    const leib = u => { u.moveTo(0, -66); u.bezierCurveTo(44, -66, 58, -34, 66, 0); u.bezierCurveTo(74, 44, 34, 62, 0, 62); u.bezierCurveTo(-34, 62, -74, 44, -66, 0); u.bezierCurveTo(-58, -34, -44, -66, 0, -66); u.closePath(); };
    shape(q, leib, F, null);
    inside(q, leib, () => { q.fillStyle = D; q.beginPath(); q.ellipse(0, -66, 15, 30, 0, 0, TAU); q.fill(); q.fillStyle = H; q.beginPath(); q.ellipse(0, 48, 46, 32, 0, 0, TAU); q.ellipse(-30, 6, 32, 24, 0.2, 0, TAU); q.ellipse(30, 6, 32, 24, -0.2, 0, TAU); q.fill(); });
    shape(q, leib, null, INK, L + 1);
  }));
  gesicht(c, augen, t, o.auf);
}
/** Gesicht von vorn: Augenart "spirale" | "gross" | "brille" */
export function gesicht(c, augen, t, auf = 1) {
  for (const f of [-1, 1]) shape(c, ell(f * 46, 10, 11, 8), "rgba(255,90,110,.55)", null);
  shape(c, q => { q.moveTo(-27, 8); q.quadraticCurveTo(0, 16, 27, 8); q.quadraticCurveTo(24, 12 + 26 * auf, 0, 12 + 27 * auf); q.quadraticCurveTo(-24, 12 + 26 * auf, -27, 8); q.closePath(); }, "#7a1f35", INK, 4);
  shape(c, box(-10, 11, 10, 14, 2), "#fff", INK, 3); shape(c, box(0, 11, 10, 14, 2), "#fff", INK, 3);
  if (augen === "spirale") for (const f of [-1, 1]) spirale(c, f * 24, -22, f < 0 ? 21 : 18, t * f * 9);
  else if (augen === "brille") {
    c.beginPath(); c.moveTo(-54, -26); c.lineTo(54, -26); strich(c, 9, INK);
    for (const f of [-1, 1]) { shape(c, u => { u.moveTo(f * 5, -32); u.lineTo(f * 50, -32); u.quadraticCurveTo(f * 50, 0, f * 28, 0); u.quadraticCurveTo(f * 6, 0, f * 5, -32); u.closePath(); }, "#1d2747", INK, L); c.beginPath(); c.moveTo(f * 28 - 11, -10); c.lineTo(f * 28 + 3, -26); strich(c, 6, "#8fdcff"); }
  } else for (const f of [-1, 1]) { shape(c, ell(f * 25, -20, 20, 22), "#fff", INK, 4); shape(c, ell(f * 23, -19, 6, 7), INK, null); }
  shape(c, ell(0, 3, 9, 6), "#ff5f86", INK, 4);
}

/** Laufrad: Mitte bei 0,0; steht = Ständer bis zum Boden (y = boden) */
export function rad(c, r, rot, col, boden) {
  if (boden) { rohr(c, q => { q.moveTo(-r * 0.75, boden - 6); q.lineTo(0, 0); q.lineTo(r * 0.75, boden - 6); }, 13, "#8fa0c4"); }
  at(c, 0, 0, rot, 1, () => blit(c, layer("hm-rad" + col + r, -r - 24, -r - 24, r + 24, r + 24, q => {
    shape(q, ell(0, 0, r), "rgba(28,42,92,.72)", null);
    q.beginPath(); for (let k = 0; k < 3; k++) { const w = k / 3 * Math.PI; q.moveTo(Math.cos(w) * r, Math.sin(w) * r); q.lineTo(-Math.cos(w) * r, -Math.sin(w) * r); } strich(q, 13, INK); strich(q, 6, "#aebbdb");
    q.beginPath(); q.arc(0, 0, r, 0, TAU); strich(q, 28, INK); strich(q, 19, col);
    q.beginPath(); for (let k = 0; k < 24; k++) { const w = k / 24 * TAU; q.moveTo(Math.cos(w) * (r - 9), Math.sin(w) * (r - 9)); q.lineTo(Math.cos(w) * (r + 9), Math.sin(w) * (r + 9)); } q.lineCap = "butt"; strich(q, 6, "#fff");
    shape(q, ell(0, 0, 15), "#ffe14d", INK, L);
  })));
}

/** Glühbirne, Fassung bei 0,0, Kolben nach oben (bis -210); an 0..1 */
export function birne(c, an, t, calm, strahlen = true) {
  if (an > 0.05) { glow(c, 0, -125, 90 + 170 * an, "255,226,90", an);
    if (strahlen && an > 0.6) { c.beginPath(); for (let k = 0; k < 11; k++) { const w = -Math.PI / 2 + (k - 5) * 0.42, a = 104, b = (k % 2 ? 128 : 148) + (calm ? 0 : Math.sin(t * 7 + k * 2) * 5); c.moveTo(Math.cos(w) * a, -125 + Math.sin(w) * a); c.lineTo(Math.cos(w) * b, -125 + Math.sin(w) * b); } strich(c, 17, INK); strich(c, 9, "#ffe14d"); } }
  const glas = u => { u.moveTo(-34, -26); u.bezierCurveTo(-36, -66, -84, -74, -84, -128); u.bezierCurveTo(-84, -236, 84, -236, 84, -128); u.bezierCurveTo(84, -74, 36, -66, 34, -26); u.closePath(); };
  const mal = hell => layer("hm-birne" + hell, -95, -220, 95, 14, q => {
    shape(q, glas, hell ? "#ffe95e" : "#7686b3", null);
    inside(q, glas, () => { q.fillStyle = hell ? "#fffbd0" : "#94a4cf"; q.beginPath(); q.ellipse(0, -132, 54, 54, 0, 0, TAU); q.fill(); });
    q.beginPath(); q.moveTo(-16, -26); q.lineTo(-28, -108); q.lineTo(-14, -132); q.lineTo(0, -108); q.lineTo(14, -132); q.lineTo(28, -108); q.lineTo(16, -26); strich(q, 7, hell ? "#ff8a1c" : INK);
    q.beginPath(); q.arc(0, -128, 65, 3.4, 4.3); strich(q, 11, "rgba(255,255,255,.85)");
    shape(q, glas, null, INK, L + 1); shape(q, box(-38, -32, 76, 40, 8), "#c9d4ea", INK, L); q.beginPath(); q.moveTo(-36, -18); q.lineTo(36, -14); q.moveTo(-36, -4); q.lineTo(36, 0); strich(q, 5, "#6f80a6");
  });
  blit(c, mal(false)); if (an > 0) { c.save(); c.globalAlpha *= an; blit(c, mal(true)); c.restore(); }
}

/** Kabel mit wandernden Stromkugeln; p = 4 Punkte einer Bezierkurve */
export function kabel(c, p, strom, t) {
  rohr(c, q => { q.moveTo(...p[0]); q.bezierCurveTo(...p[1], ...p[2], ...p[3]); }, 8, "#4a5a8c");
  if (strom > 0) for (let k = 0; k < 4; k++) { const q = (t * 1.9 + k / 4) % 1, r = 1 - q, b = [r * r * r, 3 * r * r * q, 3 * r * q * q, q * q * q]; shape(c, star(p.reduce((n, v, i) => n + v[0] * b[i], 0), p.reduce((n, v, i) => n + v[1] * b[i], 0), 6 * strom, 15 * strom, 4), "#ffe14d", INK, 3); }
}
export const sterne = (c, t, r, y, n = 4) => { for (let k = 0; k < n; k++) { const w = t * 6 + k / n * TAU; shape(c, star(Math.cos(w) * r, y + Math.sin(w) * r * 0.26, 6, 15), "#ffe14d", INK, 3.5); } };
