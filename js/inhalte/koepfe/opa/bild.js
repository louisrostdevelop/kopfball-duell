// Opa Zwirbel: Schiebermütze, genäht aus seinem ersten Lederball, und ein Schnauzer, der alles kann (Schleuder, Flügel,
// Greifarm). Alles in Kopfradien: Nullpunkt = Kopfmitte, Blick nach +x
import { G, GOAL_W, HR, INK, TAU, W, blit, clamp, ell, eo, fuelle, glow, layer, mix, poly, shape, smooth, star, strich } from "../../zeichnen.js";

const LEDER = "#a8562a", DUNKEL = "#6e3216", NAHT = "#4a1f0d", GRUEN = "#1f6b46", GARN = "#ffe9bd", HELL = "#d98a4a", WEISS = "#ffffff", SCHATTEN = "#cfd7ea", STRICH = "#a9b5cf";
const RAD = Math.PI / 180;

// ---------- Schnauzer ----------
// Eine Haltung: Länge l, halbe Breite w und Richtungen des Haars an fünf Stellen (Grad, 0 = nach außen, 90 = nach oben),
// h vorn, g hinten; e = Breite der Spitze. So lässt sich jede Haltung weich in jede andere überblenden
const STELLEN = [0, 0.17, 0.38, 0.66, 1];
const H = (l, w, h, g = h, e = 0.34) => ({ l, w, h, g, e });
const BART = {
  ruhig: H(2.86, 0.2, [-24, -16, 14, 106, 284], undefined, 0.27),
  froh: H(3.0, 0.2, [0, 4, 34, 120, 306], undefined, 0.27),
  traurig: H(1.04, 0.2, [-12, -46, -78, -84, -72], [-12, -46, -78, -88, -98], 0.06),
  wuetend: H(1.66, 0.225, [2, -8, 34, 62, 66], undefined, 0.05),
  hoch: H(2.15, 0.24, [22, 48, 44, 18, -34], undefined, 0.2),
  tief: H(2.15, 0.24, [-6, -34, -42, -26, 24], undefined, 0.2),
  lang: H(2.35, 0.2, [-14, -52, -84, -74, -4], [-14, -56, -90, -80, -8], 0.12),
  lupf: H(2.6, 0.2, [-10, 6, 58, 112, 214], [-14, -56, -90, -80, -8], 0.2),
  arm: H(2.6, 0.2, [-6, 14, 66, 104, 128], [-24, -16, 22, 116, 312], 0.3),
  armb: H(2.6, 0.2, [-24, -16, 22, 116, 312], [-6, 14, 66, 104, 128], 0.3),
};
const misch = (a, b, k) => H(mix(a.l, b.l, k), mix(a.w, b.w, k), a.h.map((v, i) => mix(v, b.h[i], k)), a.g.map((v, i) => mix(v, b.g[i], k)), mix(a.e, b.e, k));

/** Flügelschlag: die Spitzen kommen später als die Wurzel, wie bei einem Vogel; ph Phase */
const schlag = ph => { const q = BART.tief, w = BART.hoch, h = q.h.map((v, i) => mix(v, w.h[i], 0.5 + 0.5 * Math.sin(ph - i * 0.62))); return H(q.l, q.w, h, h, q.e); };
// Bart am fliegenden Ball: vorn kurz, der hintere Kringel weht lang hinterher
const WEHT = { ...H(2.5, 0.23, [-26, -4, 40, 130, 300], [-24, -12, 8, 84, 268], 0.34), lang: 1.45 };

/** Mittellinie einer Hälfte (s = 1 vorn, -1 hinten): Punkte mit Richtung und halber Breite. wx, wy: Fahrtwind auf die Spitzen */
function haar(P, s, x0, y0, n, zitter, wx, wy) {
  const V = s > 0 ? P.h : P.g, l = P.l * (s < 0 ? P.lang ?? 1 : 1), out = []; let x = x0, y = y0, j = 0;
  for (let i = 0; i <= n; i++) {
    const u = i / n; while (j < 3 && u > STELLEN[j + 1]) j++;
    const a = (mix(V[j], V[j + 1], (u - STELLEN[j]) / (STELLEN[j + 1] - STELLEN[j])) + zitter * u) * RAD, b = u * u;
    const w = P.w * (u < 0.2 ? 0.6 + 0.4 * Math.sin(u / 0.2 * Math.PI / 2) : mix(1, P.e, ((u - 0.2) / 0.8) ** 0.85));
    out.push([x + wx * b, y + wy * b, a, w]); x += Math.cos(a) * s * l / n; y -= Math.sin(a) * l / n;
  }
  return out;
}
const kante = (p, s, v) => [p[0] + Math.sin(p[2]) * s * p[3] * v, p[1] + Math.cos(p[2]) * p[3] * v];
function form(L, s) {
  const f = new Path2D(), e = L[L.length - 1];
  for (const p of L) f.lineTo(...kante(p, s, -1));
  f.arc(e[0], e[1], e[3], 0, TAU);
  for (let i = L.length - 1; i >= 0; i--) f.lineTo(...kante(L[i], s, 1));
  f.closePath(); return f;
}
/** Schnauzer mit Mitte (x, y). lw Kontur, rand: weißer Sticker-Rand (kopf: nur außerhalb des Kopfs), klein: ohne Strähnen */
function schnauzer(c, P, x, y, lw, { rand = true, kopf = false, zitter = 0, wx = 0, wy = 0, klein = false } = {}) {
  c.save(); c.lineJoin = c.lineCap = "round";
  const n = klein ? 20 : 30, T = [-1, 1].map(s => { const L = haar(P, s, x + s * 0.02, y, n, -s * zitter, wx, wy); return [L, form(L, s), s]; });
  if (rand) {
    c.save(); if (kopf) { c.beginPath(); c.rect(-5, -5, 10, 10); c.arc(0, 0, 1, 0, TAU); c.clip("evenodd"); }
    c.lineWidth = lw * 3.6; c.strokeStyle = "#fff"; for (const t of T) c.stroke(t[1]); c.restore();
  }
  c.lineWidth = lw * (klein ? 1.35 : 2); c.strokeStyle = INK; for (const t of T) c.stroke(t[1]);
  for (const [L, f, s] of T) {
    c.fillStyle = WEISS; c.fill(f); if (klein) continue;
    // Schattenseite unten und zwei Strähnen
    c.beginPath(); for (const p of L) c.lineTo(...kante(p, s, 1)); for (let i = n; i >= 0; i--) c.lineTo(...kante(L[i], s, 0.42)); c.closePath(); fuelle(c, SCHATTEN);
    c.beginPath(); for (const [v, a, b] of [[0.2, 0.06, 0.6], [-0.42, 0.16, 0.5]]) { const i0 = Math.round(a * n), i1 = Math.round(b * n); for (let i = i0; i <= i1; i++) { const q = kante(L[i], s, v); if (i === i0) c.moveTo(...q); else c.lineTo(...q); } }
    strich(c, lw * 0.42, STRICH);
  }
  c.restore();
}

// ---------- Leder: Mütze und Ball ----------
const lederGrad = (c, x, y, r) => { const g = c.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.06, x, y, r * 1.15); g.addColorStop(0, "#e3a067"); g.addColorStop(0.4, "#c06a35"); g.addColorStop(0.78, LEDER); g.addColorStop(1, DUNKEL); return g; };
/** Kleine Schnürung aus Garn quer über einen Schlitz, dazu eine Schleife */
function schnur(c, x, y, a, l, lw, klein, schleife = !klein) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = "round"; const n = klein ? 3 : 4, q = klein ? 1.35 : 1;
  c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); strich(c, l * 0.36, NAHT);
  c.beginPath(); for (let i = 0; i < n; i++) { const u = -l * 0.78 + i * l * 1.56 / (n - 1); c.moveTo(u, -l * 0.4); c.lineTo(u, l * 0.4); }
  strich(c, l * 0.34 * q, NAHT); strich(c, l * 0.2 * q, GARN);
  if (schleife) {
    c.translate(l * 0.94, l * 0.1); c.rotate(0.3); c.beginPath();
    for (const s of [-1, 1]) { c.moveTo(0, 0); c.bezierCurveTo(s * l * 0.4, -l * 1.05, s * l * 1.5, -l * 0.35, 0, 0); c.moveTo(0, 0); c.quadraticCurveTo(s * l * 0.12, l * 0.4, s * l * 0.42, l * 0.72); }
    strich(c, lw * 1.1, NAHT); strich(c, lw * 0.52, GARN);
  }
  c.restore();
}
/** Nähte des alten Balls: Streifenfelder; k = 1 Ball, 0 Mütze (die Streifen folgen der Wölbung) */
function lederball(c, r, a, lw, klein = false) {
  c.save(); c.scale(r, r); lw /= r; c.lineJoin = c.lineCap = "round";
  c.beginPath(); c.arc(0, 0, 1, 0, TAU); strich(c, lw * 4.2, "#fff"); fuelle(c, lederGrad(c, 0, 0, 1)); c.save(); c.clip(); c.rotate(a);
  c.beginPath();
  for (const s of [-1, 1]) { c.moveTo(-1.1, s * 0.36); c.quadraticCurveTo(0, s * 0.44, 1.1, s * 0.36); if (!klein) for (const q of [-0.36, 0.36]) { c.moveTo(q, s * 0.4); c.quadraticCurveTo(q * 1.5, s * 0.72, q * 1.1, s * 1.1); } }
  strich(c, lw * 0.95, NAHT); schnur(c, -0.04, 0, 0, 0.44, lw, klein, false);
  c.restore();
  c.beginPath(); c.ellipse(-0.42, -0.6, 0.24, 0.1, -0.6, 0, TAU); fuelle(c, "rgba(255,244,222,.6)");
  c.beginPath(); c.arc(0, 0, 1, 0, TAU); strich(c, lw * 2, INK); c.restore();
}
// Umriss der Mütze als Bezierkurven, damit sie sich zum Ball aufplustern kann; UM: Mitte dieser Verwandlung
const UM = [-0.08, -0.92], MUETZE = [[-1.06, -0.22], [-1.52, -0.46, -1.5, -1.12, -0.86, -1.34], [-0.36, -1.54, 0.36, -1.5, 0.74, -1.28], [1.06, -1.14, 1.28, -0.92, 1.2, -0.7], [1.14, -0.58, 0.96, -0.62, 0.78, -0.66], [0.2, -0.78, -0.52, -0.58, -1.06, -0.22]];
const punkte = (() => { const out = []; let [x, y] = MUETZE[0]; for (const [a, b, d, e, f, g] of MUETZE.slice(1)) { for (let i = 0; i < 24; i++) { const u = i / 24, v = 1 - u; out.push([v * v * v * x + 3 * v * v * u * a + 3 * v * u * u * d + u * u * u * f, v * v * v * y + 3 * v * v * u * b + 3 * v * u * u * e + u * u * u * g]); } x = f; y = g; } return out; })();
function kappe(c, k) {
  c.beginPath();
  if (!k) { c.moveTo(...MUETZE[0]); for (const b of MUETZE.slice(1)) c.bezierCurveTo(...b); }
  else for (const [x, y] of punkte) { const w = Math.atan2(y - UM[1], x - UM[0]), R = 0.62 + 0.24 * Math.sin(k * Math.PI); c.lineTo(mix(x, UM[0] + Math.cos(w) * R, k), mix(y, UM[1] + Math.sin(w) * R, k)); }
  c.closePath();
}
const schirm = c => { c.beginPath(); c.moveTo(0.42, -0.86); c.bezierCurveTo(1.0, -0.98, 1.46, -0.9, 1.66, -0.62); c.quadraticCurveTo(1.72, -0.44, 1.52, -0.42); c.quadraticCurveTo(1.1, -0.56, 0.4, -0.52); c.closePath(); };
/** Mütze, Nullpunkt = Kopfmitte; k: wie weit sie sich zum Ball aufgeplustert hat. Schirm und Knopf bleiben auch am Ball dran */
function muetze(c, lw, klein, k = 0) {
  c.lineJoin = c.lineCap = "round";
  const vorn = 1 - k, sk = 1 - 0.22 * k, knopf = () => { c.beginPath(); c.arc(-0.14 + 0.06 * k, -1.47 - k * 0.08, 0.13 * sk, 0, TAU); };
  const vorschub = () => { c.translate(0.42, -0.7); c.scale(sk, sk); c.translate(-0.42 - 0.12 * k, 0.7); }, teile = f => { c.save(); vorschub(); schirm(c); c.restore(); f(); kappe(c, k); f(); knopf(); f(); };
  teile(() => strich(c, lw * 3.6, "#fff")); teile(() => strich(c, lw * 2, INK));
  // Schirm: oben Leder, unten grünes Futter
  c.save(); vorschub(); schirm(c); fuelle(c, DUNKEL); c.save(); c.clip();
  c.beginPath(); c.moveTo(0.3, -0.62); c.bezierCurveTo(0.9, -0.78, 1.36, -0.7, 1.76, -0.46); c.lineTo(1.76, -0.3); c.lineTo(0.3, -0.3); c.closePath(); fuelle(c, GRUEN); strich(c, lw * 0.8, INK);
  if (!klein) { c.beginPath(); c.moveTo(1.2, -0.84); c.quadraticCurveTo(1.46, -0.78, 1.57, -0.62); strich(c, lw * 0.5, HELL); }
  c.restore(); c.restore();
  knopf(); fuelle(c, GRUEN); if (!klein) { c.beginPath(); c.arc(-0.18 + 0.06 * k, -1.52 - k * 0.08, 0.04 * sk, 0, TAU); fuelle(c, "#8fd0a8"); }
  kappe(c, k); fuelle(c, lederGrad(c, UM[0], UM[1], mix(1.25, 0.7, k)));
  c.save(); c.clip();
  // Felder: vorn und hinten Längsstreifen, dazwischen das Mittelfeld mit der Schnürung quer
  const N = [[-0.56, -1.5, -0.7, -1.0, -0.58, -0.4], [0.5, -1.5, 0.74, -1.1, 0.72, -0.5]], Q = [[-1.6, -0.94, -1.0, -1.02, -0.65, -1.0], [0.68, -1.06, 1.0, -1.04, 1.5, -0.8]];
  c.beginPath(); for (const [a, b, d, e, f, g] of klein ? N : [...N, ...Q]) { c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); }
  const deck = c.globalAlpha; c.globalAlpha = deck * vorn; strich(c, lw * 0.85, NAHT);
  if (!klein) {
    c.setLineDash([0.055, 0.075]); c.beginPath(); for (const [i, [a, b, d, e, f, g]] of N.entries()) { const o = i ? 0.075 : -0.075; c.moveTo(a + o, b); c.quadraticCurveTo(d + o, e, f + o, g); } strich(c, lw * 0.4, GARN); c.setLineDash([]);
    // Schürfstellen vom Bolzplatz, grüner Flicken
    c.beginPath(); for (const [x, y, l, a] of [[-0.95, -1.22, 0.16, -0.5], [-0.86, -1.14, 0.12, -0.5], [0.94, -1.14, 0.13, 0.5], [1.0, -1.05, 0.09, 0.5], [-0.3, -1.38, 0.1, -0.1]]) { c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } strich(c, lw * 0.5, "rgba(255,226,186,.75)");
  }
  if (vorn > 0.02) { c.save(); c.translate(-1.06, -0.66); c.rotate(-0.28); const p = klein ? 0.21 : 0.18; c.beginPath(); c.rect(-p, -p * 0.95, p * 2, p * 1.9); fuelle(c, GRUEN); strich(c, lw * 0.6, INK); if (!klein) { c.setLineDash([0.05, 0.06]); c.beginPath(); c.rect(-p + 0.045, -p * 0.95 + 0.045, p * 2 - 0.09, p * 1.9 - 0.09); strich(c, lw * 0.34, GARN); c.setLineDash([]); } c.restore(); }
  if (k > 0) { c.globalAlpha = deck * k; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(-1.2, UM[1] + s * 0.26); c.quadraticCurveTo(UM[0], UM[1] + s * 0.32, 1.1, UM[1] + s * 0.26); for (const q of [-0.24, 0.24]) { c.moveTo(UM[0] + q, UM[1] + s * 0.29); c.lineTo(UM[0] + q * 1.3, UM[1] + s * 0.8); } } strich(c, lw * 0.85, NAHT); }
  c.restore();
  c.save(); schnur(c, 0.04, mix(-1.02, UM[1], k), 0.05 * vorn, klein ? 0.36 : 0.29, lw, klein, !klein && vorn > 0.5); c.restore();
}

// ---------- Kopf ----------
const STIMMUNG = { happy: "froh", sad: "traurig", angry: "wuetend" };
const buschel = c => { c.beginPath(); c.moveTo(-0.7, -0.6); c.quadraticCurveTo(-1.3, -0.44, -1.2, -0.08); c.quadraticCurveTo(-1.36, 0.02, -1.18, 0.13); c.quadraticCurveTo(-1.24, 0.3, -1.0, 0.32); c.quadraticCurveTo(-0.8, 0.3, -0.7, 0); c.closePath(); };
const scheitel = c => { c.beginPath(); c.moveTo(-1.03, -0.1); c.bezierCurveTo(-1.28, -0.84, -0.6, -1.3, 0.04, -1.16); c.bezierCurveTo(0.6, -1.26, 1.12, -0.86, 0.98, -0.36); c.quadraticCurveTo(0.8, -0.66, 0.36, -0.72); c.quadraticCurveTo(-0.3, -0.66, -0.66, -0.36); c.quadraticCurveTo(-0.84, -0.3, -1.03, -0.1); c.closePath(); };

// Was feld() in diesem Bild über den Kopf weiß (Tempo, Torjubel, Bart unterwegs). feld läuft vor drawPlayer; wieder erkannt
// wird der Kopf an Ort und Zeit. In den Menüs gibt es das nicht: dann ruhige Haltung nach der Stimmung
const wo = [null, null];
const lage = (x, y, o) => wo.find(w => w && w.p.x === x && w.p.y === y && Math.abs(w.t + w.i * 3 - (o.t ?? -1)) < 1e-6);

/** Der alte Trick (Tor opa-meister, u Sekunden): Bartspitze lupft die Mütze (0,06), sie pumpt sich in zwei Stößen zum Ball auf
 *  (0,2 bis 0,46), hüpft zur anderen Spitze und zurück (bis 0,96), plopp, wieder Mütze (1,12), danach lacht und zwinkert er */
function trick(u) {
  const zieh = smooth((u - 0.06) / 0.16), rund = (0.5 * smooth((u - 0.2) / 0.08) + 0.5 * smooth((u - 0.36) / 0.09)) * (1 - smooth((u - 1.01) / 0.1)), heim = smooth((u - 0.94) / 0.18);
  const sp = clamp((u - 0.46) / 0.5, 0, 1) * 2, seg = Math.min(1, sp | 0), f = sp - seg, vorn = [1.42, -1.52], hint = [-1.02, -1.52], tanzt = u >= 0.46 && u < 0.96;
  const von = seg ? hint : vorn, nach = seg ? vorn : hint; let x = mix(von[0], nach[0], f), y = mix(von[1], nach[1], f) - 2.2 * f * (1 - f);
  if (u < 0.46) { x = mix(UM[0], vorn[0], zieh); y = mix(UM[1], vorn[1], zieh) - 0.5 * zieh * (1 - zieh); }
  if (heim > 0) { x = mix(x, UM[0], heim); y = mix(y, UM[1], heim) - 1.8 * heim * (1 - heim); }
  // Die Spitze, auf der der Ball landet, kommt ihm entgegen; die Mütze federt beim Aufsetzen
  const arm = u < 0.46 ? BART.arm : misch(BART.arm, BART.armb, smooth(((seg ? 1 - f : f) - 0.2) / 0.6)), an = smooth((u + 0.02) / 0.1) * (1 - smooth((u - 1.0) / 0.14));
  const q = tanzt ? 0.2 * (1 - smooth(Math.min(f, 1 - f) / 0.16)) : u > 1.12 ? 0.24 * Math.cos((u - 1.12) * 30) * Math.exp((1.12 - u) * 11) : 0;
  return { P: misch(u < 0.9 ? BART.ruhig : BART.froh, arm, an), m: { x: x - UM[0], y: y - UM[1], a: u < 0.46 ? zieh * 0.42 : tanzt ? 0.42 + sp * 4.6 : mix(9.62, 4 * Math.PI, heim), k: rund, q }, mood: u > 0.1 ? "happy" : "", zw: u > 1.14, oben: heim > 0.96 || zieh < 0.02 };
}

/** Haltung in diesem Bild: { P Schnauzer (null = unterwegs), m Mütze { x, y, a, k }, mood, zw zwinkert } */
function haltung(o, mood, w) {
  const t = o.t || 0, m = { x: 0, y: 0, a: 0, k: 0 };
  if (o.trick !== undefined) return trick(o.trick);
  let P = BART[STIMMUNG[mood] || "ruhig"], zw = false;
  const u = w ? w.z.t : 0, ruhig = w && w.calm;
  if (u > 0 && w.p.mood === "happy") {   // Tor: Flügelschlag, Mütze hüpft hoch und sitzt danach schief
    const auf = smooth((u - 0.1) / 0.05) * (1 - smooth((u - 0.8) / 0.12));
    P = misch(P, ruhig ? BART.hoch : schlag(t * 15), auf);
    const flug = smooth((u - 0.16) / 0.12) * (1 - smooth((u - 0.7) / 0.16)); m.y = -0.42 * flug; m.a = -0.16 * flug + 0.26 * smooth((u - 0.7) / 0.16); m.x = 0.12 * smooth((u - 0.7) / 0.16);
    zw = u > 0.9;
  } else if (u > 0 && w.p.mood === "sad") {   // Gegentor: Mütze rutscht über die Augen, der Bart fällt lang; eine Spitze lupft sie, dann zwirbelt er
    const fall = smooth(u / 0.06), lupf = smooth((u - 0.17) / 0.09), rein = smooth((u - 0.42) / 0.3);
    P = misch(misch(misch(BART.ruhig, BART.lang, fall), BART.lupf, lupf), BART.ruhig, rein);
    m.y = 0.5 * fall * (1 - lupf); m.a = 0.12 * fall * (1 - lupf) - 0.2 * lupf * (1 - rein);
  } else if (mood === "happy" && !ruhig) m.y = -0.05 - Math.abs(Math.sin(t * 6)) * 0.05;
  else if (mood === "angry") { m.y = 0.1; m.a = 0.05; }
  else if (mood === "sad") { m.y = 0.05; m.a = -0.05; }
  if (w && (w.z.w || w.z.r > 0.03)) P = null;
  return { P, m, mood, zw, oben: Math.abs(m.y) < 0.3 };
}

function auge(c, lw, klein, s, ex, ey, mood, frei, blick) {
  if (klein) {   // winzig: Weiß, große Pupille, dünner Rand
    c.beginPath(); c.ellipse(ex, ey, 0.25, 0.3, 0, 0, TAU); fuelle(c, "#fff"); strich(c, lw * 0.5, INK); c.beginPath(); c.ellipse(ex + blick[0] * 0.08, ey + 0.03 + blick[1] * 0.08, 0.13, 0.17, 0, 0, TAU); fuelle(c, INK);
    if (mood === "angry" || (!mood && s < 0 && !frei)) { c.beginPath(); c.rect(ex - 0.28, ey - 0.36, 0.56, 0.28); fuelle(c, "#eab48f"); c.beginPath(); c.moveTo(ex - 0.25, ey - 0.08); c.lineTo(ex + 0.25, ey - 0.08); strich(c, lw * 0.6, INK); }
    return;
  }
  const es = 0.225, rx = es * 0.88, ry = es * (s > 0 || frei ? 1.06 : 0.98), rund = () => { c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, TAU); };
  rund(); fuelle(c, "#fff"); c.save(); c.clip();
  const px = ex + blick[0] * 0.075, py = ey + blick[1] * 0.085 + (mood === "sad" ? 0.05 : 0.01), ri = 0.13;
  c.beginPath(); c.arc(px, py, ri, 0, TAU); fuelle(c, "#3f9a5c"); strich(c, lw * 0.35, INK); c.beginPath(); c.arc(px + 0.01, py, 0.074, 0, TAU); fuelle(c, INK);
  c.beginPath(); c.arc(px - 0.045, py - 0.05, 0.042, 0, TAU); fuelle(c, "#fff");
  if (mood === "sad") { c.beginPath(); c.ellipse(ex, ey + 0.21, 0.2, 0.08, 0, 0, TAU); fuelle(c, "#8fd8ff"); }
  // Lider: hinten prüfend halb zu, vorn hellwach
  const lid = mood === "angry" ? 0.36 : mood === "sad" ? 0.3 : frei ? 0 : s < 0 ? 0.4 : 0.05, sch = mood === "angry" ? s * -0.13 : mood === "sad" ? s * 0.13 : 0, ly = ey - es + es * 2 * lid;
  if (lid > 0) { c.beginPath(); c.moveTo(ex - 0.32, ly - sch); c.lineTo(ex + 0.32, ly + sch); c.lineTo(ex + 0.32, -1); c.lineTo(ex - 0.32, -1); c.closePath(); fuelle(c, "#dd9f7a"); strich(c, lw * 0.85, INK); }
  c.restore(); rund(); strich(c, lw * 0.8, INK);
}

const FX = 0.2, NASE = [0.26, 0.2];
function nase(c, lw) {
  c.beginPath(); c.ellipse(NASE[0], NASE[1], 0.18, 0.155, 0, 0, TAU); fuelle(c, "#f09a78"); strich(c, lw * 0.9, INK);
  c.beginPath(); c.ellipse(NASE[0] - 0.05, NASE[1] - 0.055, 0.065, 0.04, -0.4, 0, TAU); fuelle(c, "rgba(255,255,255,.8)");
}
function mund(c, lw, klein, mood, ohne) {
  const y = 0.66; c.beginPath();
  if (ohne && mood !== "sad" && mood !== "happy") { c.ellipse(FX + 0.06, y - 0.1, 0.09, 0.11, 0, 0, TAU); fuelle(c, "#7a1f2b"); strich(c, lw * 0.85, INK); return; }
  if (mood === "happy") {
    const maul = () => { c.beginPath(); c.moveTo(FX - 0.4, y - 0.24); c.quadraticCurveTo(FX + 0.02, y + 0.62, FX + 0.43, y - 0.24); c.closePath(); };
    maul(); fuelle(c, "#7a1f2b"); c.save(); c.clip(); c.beginPath(); c.ellipse(FX, y + 0.2, 0.2, 0.12, 0, 0, TAU); fuelle(c, "#ff7d86"); c.fillStyle = "#fff"; c.fillRect(FX - 0.45, y - 0.26, 0.9, ohne ? 0.17 : 0.24); c.restore(); maul(); strich(c, lw * 0.85, INK);
  } else if (mood === "sad") { c.arc(FX, y + 0.16, 0.14, Math.PI * 1.15, Math.PI * 1.85); strich(c, lw, INK); }
  else if (mood === "angry") {
    c.rect(FX - 0.22, y - 0.05, 0.44, 0.2); fuelle(c, "#fff"); strich(c, lw * 0.85, INK);
    if (!klein) { c.beginPath(); c.moveTo(FX - 0.21, y + 0.05); c.lineTo(FX + 0.21, y + 0.05); for (const q of [-0.07, 0.08]) { c.moveTo(FX + q, y - 0.04); c.lineTo(FX + q, y + 0.14); } strich(c, lw * 0.4, INK); }
  } else { c.moveTo(FX - 0.12, y + 0.06); c.quadraticCurveTo(FX + 0.1, y + 0.17, FX + 0.28, y - 0.02); strich(c, lw, INK); }
}

function gesicht(c, r, dir, lw, o, w) {
  const m0 = c.getTransform(), klein = r * Math.hypot(m0.a, m0.b) < 36, mood0 = o.mood || (o.effort ? "angry" : ""), { P, m, mood, zw, oben } = haltung(o, mood0, w);
  const t = o.t || 0, ohne = !P, frei = ohne && !mood, look = o.look, blick = look === undefined ? [1, 0] : [Math.cos(look) * dir, Math.sin(look)];
  c.scale(dir * r, r); lw /= r; c.lineJoin = c.lineCap = "round";
  c.save(); c.beginPath(); c.arc(0, 0, 1 - lw, 0, TAU); c.clip();
  // Schläfenhaar und Schatten der Mütze
  c.beginPath(); c.moveTo(-1.1, -0.6); c.lineTo(-0.5, -0.6); c.quadraticCurveTo(-0.5, -0.1, -0.64, 0.16); c.quadraticCurveTo(-0.74, 0.34, -0.85, 0.17); c.quadraticCurveTo(-0.92, 0.38, -1.1, 0.27); c.closePath(); fuelle(c, "#eef2fb"); strich(c, lw * 0.75, INK);
  c.beginPath(); c.moveTo(-1.1, -0.04); c.quadraticCurveTo(0.1, -0.52, 1.2, -0.32); c.lineTo(1.2, -1.2); c.lineTo(-1.1, -1.2); fuelle(c, "rgba(90,30,40,.2)");
  c.restore();
  c.beginPath(); for (const s of [-0.48, 0.52]) { c.moveTo(FX + s + 0.17, 0.21); c.ellipse(FX + s, 0.21, 0.17, 0.11, 0, 0, TAU); } fuelle(c, "rgba(255,100,96,.42)");
  if (ohne) { c.beginPath(); c.ellipse(FX + 0.05, 0.42, 0.3, 0.11, 0, 0, TAU); fuelle(c, "rgba(255,240,226,.75)"); }   // blanke Oberlippe
  const ey = klein ? -0.1 : -0.12, gap = klein ? 0.34 : 0.31;
  for (const s of [-1, 1]) {
    const ex = FX + s * gap, zwinkert = zw && s > 0;
    if (mood === "happy" && !(zw && s < 0) || o.blink || zwinkert) {
      c.beginPath(); if (o.blink && mood !== "happy" && !zwinkert) { c.moveTo(ex - 0.17, ey + 0.03); c.quadraticCurveTo(ex, ey + 0.11, ex + 0.17, ey + 0.03); } else c.arc(ex, ey + 0.08, 0.18, Math.PI * 1.06, Math.PI * 1.94);
      strich(c, lw * 1.15, INK);
      if (!klein) { c.beginPath(); for (const k of [-0.05, 0.07]) { c.moveTo(ex + s * 0.27, ey + 0.05 + k); c.lineTo(ex + s * 0.35, ey + 0.03 + k * 2.2); } strich(c, lw * 0.45, INK); }
    } else auge(c, lw, klein, s, ex, ey, mood, frei, blick);
  }
  mund(c, lw, klein, mood, ohne);
  // Mütze: im Spiel als fertiges Bild, sonst direkt
  if (m.y < -0.12 || m.k > 0 || !oben) { c.save(); c.beginPath(); c.rect(-3, -3, 6, 6); c.arc(0, 0, 1, 0, TAU); c.clip("evenodd"); scheitel(c); strich(c, lw * 3.6, "#fff"); c.restore(); scheitel(c); strich(c, lw * 2, INK); fuelle(c, "#eef2fb"); c.beginPath(); for (const [a, b] of [[-0.66, -0.62], [-0.16, -0.84], [0.44, -0.86]]) { c.moveTo(0.34, -0.78); c.quadraticCurveTo(a * 0.6 + 0.1, b - 0.3, a, b); } strich(c, lw * 0.45, STRICH); }
  const setz = () => {
    c.save(); c.translate(m.x, m.y);
    if (m.a) { const [x, y] = o.trick === undefined ? [-0.9, -0.3] : UM; c.translate(x, y); c.rotate(m.a); c.translate(-x, -y); }
    if (m.q) { c.translate(0, -0.5); c.scale(1 + m.q * 0.7, 1 - m.q); c.translate(0, 0.5); }
    if (w && !m.k) { c.scale(1 / HR, 1 / HR); blit(c, layer("opa-muetze" + klein, -92, -96, 116, -10, q => { q.scale(HR, HR); muetze(q, lw, klein); }, 1.25)); }
    else if (o.trick !== undefined && (!m.k || m.k > 0.999)) { const ball = m.k ? 1 : 0; c.scale(1 / HR, 1 / HR); blit(c, layer("opa-trick" + klein + ball, -92, -96, 116, -4, q => { q.scale(HR, HR); muetze(q, lw, klein, ball); }, 1.9)); }
    else muetze(c, lw, klein, m.k);
    c.restore();
  };
  const tief = m.y > 0.2; if (!tief) setz();
  // Buschige Brauen liegen über dem Mützenrand
  if (!tief) for (const s of [-1, 1]) {
    const hoch = mood === "happy" ? -0.07 : mood ? 0 : s > 0 ? -0.1 : frei ? 0 : 0.03, a = mood === "angry" ? s * -0.44 : mood === "sad" ? s * 0.42 : s > 0 ? (frei ? -0.2 : 0.02) : 0.16;
    c.save(); c.translate(FX + s * (gap + 0.02), ey - 0.3 + hoch + (mood === "angry" ? 0.1 : 0)); c.rotate(a);
    c.beginPath(); c.moveTo(-s * 0.21, 0.07); c.quadraticCurveTo(-s * 0.19, -0.12, s * 0.06, -0.12); c.quadraticCurveTo(s * 0.25, -0.11, s * 0.35, -0.02 - (mood === "angry" ? 0.07 : 0)); c.quadraticCurveTo(s * 0.25, 0.04, s * 0.24, 0.09); c.quadraticCurveTo(0, 0.04, -s * 0.21, 0.07); c.closePath();
    strich(c, lw * (klein ? 0.9 : 1.6), INK); fuelle(c, WEISS); c.restore();
  }
  if (tief) setz();
  if (P) {
    const p = w?.p, vx = p && !w.calm ? clamp(p.vx / 700, -1, 1) * dir : 0, vy = p && !w.calm && !p.onG ? clamp(p.vy / 900, -1, 1) : 0, geht = p && p.onG ? Math.abs(vx) : 0;
    const z = w?.calm ? 0 : mood === "angry" ? Math.sin(t * 26) * 3 : Math.sin(t * 2.6) * (mood === "sad" ? 3 : 6);
    schnauzer(c, klein ? { ...P, w: P.w * 0.88 } : P, FX, klein ? 0.46 : 0.37, lw, { kopf: true, klein, zitter: z, wx: -vx * 0.3, wy: -vy * 0.34 + Math.sin(t * 19) * geht * 0.09 });
  }
  nase(c, klein ? lw * 0.6 : lw);
  if (w && w.z.r > 0.03 && !w.z.w) {   // der Bart hüpft wie ein Vogel zu Opa zurück
    const k = smooth(1 - w.z.r / 0.36), x = mix((w.z.x - w.p.x) / r * dir, FX, k), y = mix((w.z.y - w.p.y) / r, 0.37, k) - Math.sin(k * Math.PI) * 2.2;
    schnauzer(c, w.calm ? BART.hoch : schlag(t * 24), x, y, lw);
  }
}

// ---------- Zwirbelschleuder ----------
/** Haarbänder: M = Reihen [x, y, halbe Breite]; lw Kontur */
function baender(c, B, lw) {
  const F = B.map(M => {
    const n = M.length - 1, f = new Path2D(), N = M.map((_, i) => { const a = M[Math.max(0, i - 1)], b = M[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]; });
    M.forEach((p, i) => f.lineTo(p[0] + N[i][0] * p[2], p[1] + N[i][1] * p[2])); f.arc(M[n][0], M[n][1], M[n][2], 0, TAU);
    for (let i = n; i >= 0; i--) f.lineTo(M[i][0] - N[i][0] * M[i][2], M[i][1] - N[i][1] * M[i][2]);
    f.closePath(); return f;
  });
  c.lineJoin = c.lineCap = "round"; c.lineWidth = lw * 3.4; c.strokeStyle = "#fff"; for (const f of F) c.stroke(f);
  c.lineWidth = lw * 2; c.strokeStyle = INK; for (const f of F) c.stroke(f);
  B.forEach((M, k) => {
    c.fillStyle = WEISS; c.fill(F[k]); const n = M.length;
    for (const [v, von, bis, w, col] of [[0.55, 0, n, 1.1, SCHATTEN], [-0.1, 2, n - 6, 0.45, STRICH]]) { c.beginPath(); for (let i = von; i < bis; i++) c.lineTo(M[i][0], M[i][1] + M[i][2] * v); strich(c, lw * w, col); }
  });
}
const lippe = (p, r) => [p.x + p.dir * r * FX, p.y + r * 0.37];
/** Bart als Schleuder: zwei Bänder von der Lippe zum Ball, die Kringel greifen ihn */
function leine(c, p, r, b, t) {
  const [lx, ly] = lippe(p, r), d = Math.hypot(b.x - lx, b.y - ly) || 1, a = Math.atan2(b.y - ly, b.x - lx), R = b.r * 1.3, straff = clamp(300 / d, 0.55, 1), beb = b.fxP === 1 || b.fxP === 2 ? Math.sin(t * 60) * 1.8 : 0;
  baender(c, [-1, 1].map(s => {
    const M = [], n = 22, ex = b.x + Math.cos(a + s * 1.9) * R, ey = b.y + Math.sin(a + s * 1.9) * R, nx = -Math.sin(a) * s, ny = Math.cos(a) * s;
    for (let i = 0; i <= n; i++) { const u = i / n, q = Math.sin(Math.min(1, u * 4) * Math.PI) * r * 0.13 * Math.min(1, d / 90) + Math.sin(u * Math.PI) * beb * s; M.push([mix(lx, ex, u) + nx * q, mix(ly, ey, u) + ny * q, r * (u < 0.25 ? 0.1 + 0.11 * Math.sin(u * 4 * Math.PI) : 0.1) * mix(1, straff, Math.min(1, u * 4))]); }
    for (let i = 1; i <= 16; i++) { const w = a + s * (1.9 - i / 16 * 1.75), q = R + (i > 9 ? (i - 9) * 2.1 : 0); M.push([b.x + Math.cos(w) * q, b.y + Math.sin(w) * q, r * mix(0.1, 0.055, i / 16)]); }
    return M;
  }), r * 0.06);
  c.save(); c.translate(p.x, p.y); c.scale(p.dir * r, r); nase(c, 0.085); c.restore();
}

/** Punkte auf der Bahn, solange der Ball gespannt ist: Hier kommt er flach, wenn du springst */
function punktlinie(c, x0, x1, y, t, a) {
  const s = Math.sign(x1 - x0) || 1, n = Math.floor(Math.abs(x1 - x0) / 44); c.globalAlpha = a;
  c.beginPath(); for (let i = 0; i < n; i++) { const x = x0 + s * (i * 44 + (t * 90) % 44); c.moveTo(x, y); c.lineTo(x + s * 15, y); }
  strich(c, 15, INK); strich(c, 8, "#fff"); c.globalAlpha = 1;
}
/** Ansage: dicke Schiene in Creme mit laufenden Pfeilen */
function schiene(c, x0, x1, y, t, k) {
  const s = Math.sign(x1 - x0) || 1, e = mix(x0, x1, eo(k * 2.4));
  c.beginPath(); c.moveTo(x0, y); c.lineTo(e, y); strich(c, 40, INK); strich(c, 31, HELL); strich(c, 19, GARN);
  const pf = (x, w) => poly([[x - s * w, y - w], [x + s * w * 0.4, y], [x - s * w, y + w], [x - s * w * 0.3, y]]);
  for (let x = x0 + s * (20 + (t * 420) % 78); (e - x) * s > 24; x += s * 78) shape(c, pf(x, 15), LEDER, INK, 3.5);
  shape(c, poly([[e - s * 6, y - 36], [e + s * 44, y], [e - s * 6, y + 36]]), GARN, INK, 8); shape(c, poly([[e, y - 21], [e + s * 28, y], [e, y + 21]]), HELL, null);
}

export default {
  kopf: {
    face: { eye: "shades", brow: "none", blush: false, mouth() { /* Gesicht zeichnet front */ } },
    back(c, d, x, y, r, dir, lw) {
      c.save(); c.translate(x, y); c.scale(dir * r, r); lw /= r;
      buschel(c); strich(c, lw * 3.6, "#fff"); strich(c, lw * 2, INK); fuelle(c, "#dbe2f1"); c.restore();
    },
    front(c, d, x, y, r, dir, lw, o) {
      const w = lage(x, y, o), m = c.getTransform(), q = r * Math.hypot(m.a, m.b), E = 50, feld = layer("opa-mass", 0, 0, 1, 1, () => {}).sc; c.save(); c.translate(x, y);
      if (feld && !w && r > 60 && o.mood === "angry" && q > 36) {   // groß im Schrägband des Supers: der ganze Kopf ist ein Bild aus dem Speicher
        const n = Math.ceil(Math.log(q) / Math.log(1.25)); c.scale(r / E, r / E);
        blit(c, layer(`opa-band${dir}-${n}`, -2.1 * E, -1.8 * E, 2.1 * E, 1.4 * E, b => gesicht(b, E, dir, E * lw / r, { ...o, t: 0 }, null), 1.25 ** n / E / feld));
      } else gesicht(c, r, dir, lw, o, w);
      c.restore();
    },
  },

  // Hinter den Spielern: Vorhersage der Bahn, im Flug der Schweif
  spur(c, o) {
    const b = o.b, s = o.dir, ziel = s > 0 ? W - GOAL_W : GOAL_W;
    if (o.an && b.fxP < 3) {
      const T = b.fxT, ab = b.fxDY + s * 60;
      if (T > 0.42 && b.fxP < 2) punktlinie(c, ab, ziel, G - 38, o.t, smooth((T - 0.42) / 0.1));
      if (b.fxP === 2) { const k = clamp(1 - (b.fxDX - T) / 0.26, 0, 1); schiene(c, ab, ziel - s * 46, b.fxTY, o.t, k); }
      return;
    }
    if (!o.an && o.B[0].u > 0.6) return;
    // Lederner Lichtstreif, spitz auslaufend
    const h = o.B[0], len = Math.min(330, o.B[o.B.length - 1].w + 30), r = o.r, a = o.an ? 1 : 1 - o.B[0].u / 0.6;
    c.globalAlpha = a;
    for (const [q, l, col, lw] of [[1.15, 1, HELL, 7], [0.72, 0.74, GARN, 0]]) shape(c, z => { z.moveTo(h.x, h.y - r * q); z.quadraticCurveTo(h.x - s * len * l * 0.5, h.y - r * q * 0.7, h.x - s * len * l, h.y); z.quadraticCurveTo(h.x - s * len * l * 0.5, h.y + r * q * 0.7, h.x, h.y + r * q); z.arc(h.x, h.y, r * q, Math.PI / 2, -Math.PI / 2, s > 0); z.closePath(); }, col, lw ? INK : null, lw);
    if (o.hi && len > 120) { c.lineCap = "round"; c.beginPath(); for (const [q, v] of [[-1.9, 0.5], [2.0, 0.62]]) { c.moveTo(h.x - s * len * 0.3, h.y + r * q); c.lineTo(h.x - s * len * (0.3 + v), h.y + r * q); } strich(c, 9, INK); strich(c, 4.5, "#fff"); }
    c.globalAlpha = 1;
  },
  // Direkt hinter dem Ball, vor den Spielern: der Bart als Schleuder
  dazu(c, b, t, o) { const p = o.st.p?.[b.fxO]; if (p && b.fxT > 0 && b.fxP < 3) leine(c, p, HR * p.sc, b, t); },
  // Der alte Lederball; im Schuss trägt er den Bart wie ein Gesicht
  kleid(c, r, b, t) {
    const s = b.fxO ? -1 : 1;
    if (b.fxP < 3) { lederball(c, r * 1.06, b.x * 0.012, 4.6); return; }
    const R = r * 1.4; lederball(c, R, s * t * 14, 5);
    c.scale(s * R, R); schnauzer(c, WEHT, 0.12, 0.3, 0.1, { rand: true, zitter: Math.sin(t * 30) * 7 });
    c.beginPath(); c.ellipse(0.18, 0.1, 0.22, 0.18, 0, 0, TAU); fuelle(c, "#f09a78"); strich(c, 0.09, INK);
  },

  // Am Gegner: Der Bart klebt im Gesicht und schlägt in der Luft wie zwei Flügel
  wirkung(c, p, r, t) {
    const k = 1.3 - p.wk.t, an = 1 + 0.5 * (1 - smooth(k / 0.14)), luft = !p.onG, weg = smooth((0.14 - p.wk.t) / 0.14);
    c.translate(p.x, p.y - weg * r * 0.7); c.scale(p.dir * r * an, r * an);
    if (luft && p.vy > 0) { c.save(); c.scale(p.dir, 1); c.beginPath(); for (const [x, l] of [[-1.35, 0.5], [1.35, 0.5], [-0.75, 0.32], [0.75, 0.32]]) { const y = 1.42 + ((t * 1.8 + l) % 0.35); c.moveTo(x, y); c.lineTo(x, y + l); } c.lineCap = "round"; strich(c, 0.17, INK); strich(c, 0.085, "#fff"); c.restore(); }
    const P = luft ? schlag(t * 17) : misch(BART.ruhig, BART.froh, 0.5 + 0.5 * Math.sin(t * 9));
    schnauzer(c, P, 0.17, 0.36, 0.085, { zitter: Math.sin(t * 21) * 4 });
  },

  // Hinter den Spielern: Wind unter den Flügeln, Staub der langen Spitzen
  feld(c, { z, p, i, t, calm, hi }) {
    wo[i] = { z, p, i, t, calm, hi };
    const r = HR * p.sc, u = z.t;
    if (!(u > 0)) return;
    if (p.mood === "happy" && u > 0.14 && u < 0.9) {
      const a = smooth((u - 0.14) / 0.06) * (1 - smooth((u - 0.75) / 0.15)), hub = calm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 15);
      glow(c, p.x, p.y, r * 2.6, "255,233,189", 0.5 * a);
      c.globalAlpha = a; c.lineCap = "round"; c.beginPath();
      for (const s of [-1, 1]) for (const [q, l] of [[1.75, 0.55], [2.15, 0.36]]) { const y = p.y + r * mix(0.5, -0.4, hub); c.moveTo(p.x + s * r * q, y - r * l); c.quadraticCurveTo(p.x + s * r * (q + 0.24), y, p.x + s * r * q, y + r * l); }
      strich(c, 10, INK); strich(c, 5, "#fff");
      // Staubringe am Boden, wo der Wind auftrifft
      const q = calm ? 0.5 : (t * 1.7) % 1; c.globalAlpha = a * (1 - q); c.beginPath(); c.ellipse(p.x, G - 2, r * (0.8 + q * 1.2), 9, 0, 0, TAU); strich(c, 5, "rgba(255,255,255,.8)"); c.globalAlpha = 1;
      for (let j = 0; j < 3; j++) { const w = calm ? j * 0.3 : (t * 0.5 + j / 3) % 1, x = p.x + (j - 1) * r * 1.5, y = p.y - r * (1.7 + w * 0.7); c.globalAlpha = a * Math.sin(w * Math.PI); shape(c, star(x, y, 7, 18, 4), GARN, INK, 4); } c.globalAlpha = 1;
    }
    if (p.mood === "sad" && u > 0.05 && u < 0.3) {   // die langen Spitzen klatschen auf den Rasen
      const k = clamp((u - 0.05) / 0.2, 0, 1); c.globalAlpha = 1 - k;
      for (const s of [-1, 1]) for (const [q, m] of [[1.1, 1], [1.5, 0.7]]) shape(c, ell(p.x + s * r * (q + k * 0.5), G - 6 - k * 14 * m, r * 0.17 * m * (1 + k), r * 0.13 * m * (1 + k)), "#fff", INK, 3.5);
      c.globalAlpha = 1;
    }
  },
};
