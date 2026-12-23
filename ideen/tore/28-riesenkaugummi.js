// Riesenkaugummi: Die Blase trägt Schütze und Gegner davon, ein Spatz piekst hinein. Danach kleben beide fest, der Spatz bläst selbst und hebt ab.
import * as K from "../kit.js";
import { charById } from "/js/content/config.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, glow, inside, mix, rohr, shape, smooth, star, strich } = K;
const L = 5, PINK = "#ff7ec0", HELL = "#ffb5dc", DUNKEL = "#e2418f", HIMB = "#b3246c", GLANZ = "#fff1f9";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const hand = (c, x, y, r = 15) => form(c, ell(x, y, r, r * 0.94), "#fff", () => fleck(c, x + 2, y + r * 0.8, r, r * 0.45, "#cfd8ea"), 4);
const PLATZ = 0.88;                                          // Moment des Pieksers

// ---------- Kaugummi: erst alle Konturen, dann alle Füllungen, damit alles zu einem Stück verschmilzt ----------
/** Faden von a nach b; durch: Durchhang, w: Dicke an a, an b, in der Mitte */
function faden(ax, ay, bx, by, durch, wa, wb, wm) {
  const n = 22, o = [], u = [], m = [];
  for (let i = 0; i <= n; i++) {
    const q = i / n, x = mix(ax, bx, q), y = mix(ay, by, q) + durch * 4 * q * (1 - q), dx = bx - ax, dy = by - ay + durch * 4 * (1 - 2 * q), l = Math.hypot(dx, dy) || 1;
    const w = (wm + (wa - wm) * (1 - q) ** 5 + (wb - wm) * q ** 5) / 2, nx = dy / l * (dx < 0 ? -1 : 1), ny = -dx / l * (dx < 0 ? -1 : 1); m.push([x, y, nx, ny, w]); o.push([x + nx * w, y + ny * w]); u.push([x - nx * w, y - ny * w]);
  }
  const zug = (q, l) => l.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
  return { pfad: q => { [...o, ...[...u].reverse()].forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); },
    licht(c) {
      c.fillStyle = DUNKEL; c.beginPath(); [...m.map(([x, y, a, b, w]) => [x - a * w * 0.25, y - b * w * 0.25]), ...[...u].reverse()].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
      c.beginPath(); zug(c, m.slice(2, 15).map(([x, y, a, b, w]) => [x + a * w * 0.42, y + b * w * 0.42])); c.moveTo(m[17][0] + m[17][2] * m[17][4] * 0.42, m[17][1] + m[17][3] * m[17][4] * 0.42); c.lineTo(m[19][0] + m[19][2] * m[19][4] * 0.42, m[19][1] + m[19][3] * m[19][4] * 0.42); strich(c, Math.max(3.5, wm * 0.2), GLANZ);
    } };
}
/** Tropfen, der an x,y hängt */
const tropfen = (x, y, l, r) => ({ pfad: q => { q.moveTo(x - r * 1.1, y - 6); q.quadraticCurveTo(x - r * 0.3, y + l * 0.3, x - r * 0.62, y + l * 0.62); q.bezierCurveTo(x - r * 1.5, y + l * 1.02, x + r * 1.5, y + l * 1.02, x + r * 0.62, y + l * 0.62); q.quadraticCurveTo(x + r * 0.3, y + l * 0.3, x + r * 1.1, y - 6); q.closePath(); }, licht(c) { fleck(c, x + r * 0.3, y + l * 0.86, r, r * 0.35, DUNKEL); fleck(c, x - r * 0.32, y + l * 0.68, r * 0.22, r * 0.36, GLANZ, 0.3); } });
const klecks = (x, y, rx, ry, licht = true) => ({ pfad: ell(x, y, rx, ry), licht(c) { fleck(c, x, y + ry * 0.85, rx * 1.1, ry * 0.55, DUNKEL); if (licht) fleck(c, x - rx * 0.35, y - ry * 0.45, rx * 0.34, ry * 0.18, GLANZ, -0.2); } });
function gummi(c, l) { for (const g of l) { c.beginPath(); g.pfad(c); strich(c, 13, INK); } for (const g of l) { shape(c, g.pfad, PINK, null); inside(c, g.pfad, () => g.licht(c)); } }
function blase(c, x, y, r, t, mund, delle) {
  const w = Math.sin(t * 17) * 0.018, p = delle > 0.02 ? q => { for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, d = Math.atan2(Math.sin(a - 0.12), Math.cos(a - 0.12)), z = r * (1 + 0.03 * delle - 0.36 * delle * Math.exp(-((d / 0.3) ** 2))); q[i ? "lineTo" : "moveTo"](x + Math.cos(a) * z, y + Math.sin(a) * z); } q.closePath(); } : ell(x, y, r * (1 + w), r * (1 - w));
  if (mund) { const a = Math.atan2(mund[1] - y, mund[0] - x), q = d => [x + Math.cos(a + d) * r * 0.98, y + Math.sin(a + d) * r * 0.98]; form(c, k => { k.moveTo(...q(-0.24)); k.quadraticCurveTo(mix(x, mund[0], 0.96), mix(y, mund[1], 0.96), mund[0] - 8, mund[1] - 5); k.lineTo(mund[0] + 8, mund[1] + 7); k.quadraticCurveTo(mix(x, mund[0], 0.96), mix(y, mund[1], 0.96), ...q(0.24)); k.closePath(); }, PINK); }
  form(c, p, PINK, () => {
    fleck(c, x + r * 0.1, y + r * 0.16, r * 1.02, r * 1.02, DUNKEL); fleck(c, x - r * 0.06, y - r * 0.09, r * 0.98, r * 0.98, PINK); fleck(c, x - r * 0.2, y - r * 0.26, r * 0.68, r * 0.66, HELL);
    c.beginPath(); c.arc(x, y, r * 0.86, 0.25, 1.25); strich(c, r * 0.05, HELL);
    fleck(c, x - r * 0.42, y - r * 0.5, r * 0.26, r * 0.15, "#fff", -0.7); fleck(c, x - r * 0.68, y - r * 0.16, r * 0.07, r * 0.1, "#fff", 0.2);
  }, r > 60 ? L + 2 : L);
}
// ---------- Spatz, schaut nach +x, 0,0 = Füße ----------
const BR = "#a8622f", BRD = "#6f3c1c", CR = "#f8e6c8", GRAU = "#8f9ab0";
const fluegel = (c, x, y, rot, col, dunkel, k = 1) => at(c, x, y, rot, k, () => {
  form(c, q => { q.moveTo(18, 6); q.quadraticCurveTo(-8, -32, -86, -34); q.quadraticCurveTo(-88, -16, -68, -13); q.quadraticCurveTo(-72, 5, -50, 5); q.quadraticCurveTo(-52, 20, -30, 18); q.quadraticCurveTo(-6, 30, 18, 6); q.closePath(); }, col, () => {
    c.fillStyle = dunkel; c.beginPath(); c.moveTo(-100, -24); c.quadraticCurveTo(-30, -14, 0, 14); c.lineTo(0, 40); c.lineTo(-100, 40); c.fill(); c.beginPath(); c.moveTo(-44, -25); c.quadraticCurveTo(-26, -8, -26, 10); strich(c, 7, "#fff");
  }, 4.5);
});
/** o: schlag (Flügel, 0 = angelegt), backe 0..1, neig (Kopf schief), blick. Schnabelspitze bei SPITZE(o) */
const SPITZE = o => { const l = (o.backe ? 59 : 60), a = o.neig || 0; return [30 + Math.cos(a) * l, -88 + Math.sin(a) * l]; };
function spatz(c, o) {
  const b = o.backe || 0, sch = o.schlag;
  if (sch !== undefined) fluegel(c, 2, -58, sch - 0.42, BRD, "#54290f", 0.98);
  c.beginPath(); for (const [x, d] of [[-12, -16], [8, -8]]) { c.moveTo(x, -14); c.lineTo(x + d, 8); c.moveTo(x + d - 9, 13); c.lineTo(x + d, 8); c.lineTo(x + d + 11, 10); } strich(c, 9.5, INK); strich(c, 4.5, "#ff9a5a");
  form(c, q => { q.moveTo(-28, -46); q.lineTo(-88, -50); q.lineTo(-78, -37); q.lineTo(-86, -24); q.lineTo(-24, -20); q.closePath(); }, BRD, () => { c.beginPath(); c.moveTo(-90, -37); c.lineTo(-30, -34); strich(c, 4, "#4a240f"); }, 4.5);
  const leib = q => { q.moveTo(30, -84); q.bezierCurveTo(58, -52, 44, -6, 2, -6); q.bezierCurveTo(-36, -6, -56, -34, -34, -56); q.quadraticCurveTo(-10, -72, 0, -96); q.closePath(); };
  shape(c, leib, null, INK, 10); at(c, 30, -88, o.neig || 0, 1, () => { shape(c, ell(0, 0, 35, 32), null, INK, 10); if (b) shape(c, ell(19, 13, 31 * b, 27 * b), null, INK, 10); });
  shape(c, leib, CR, null); inside(c, leib, () => { fleck(c, 4, -4, 54, 17, "#dcbc8c"); c.fillStyle = BR; c.beginPath(); c.moveTo(-70, -16); c.quadraticCurveTo(-14, -40, 4, -110); c.lineTo(-80, -110); c.fill(); fleck(c, 36, -52, 18, 12, "#3b2530"); });
  at(c, 30, -88, o.neig || 0, 1, () => {
    if (!b) form(c, q => { q.moveTo(27, -11); q.quadraticCurveTo(46, -9, 60, 0); q.quadraticCurveTo(44, 10, 27, 10); q.closePath(); }, "#ffb52e", () => fleck(c, 42, 9, 26, 6, "#d97a14"), 4);
    shape(c, ell(0, 0, 35, 32), CR, null); inside(c, ell(0, 0, 35, 32), () => { fleck(c, -30, 6, 22, 40, BR); fleck(c, 0, -30, 44, 17, GRAU, 0.06); fleck(c, -6, -36, 30, 10, "#b3bccd"); c.beginPath(); c.moveTo(-24, -12); c.quadraticCurveTo(0, -20, 34, -8); strich(c, 6, BR); });
    if (b) { shape(c, ell(19, 13, 31 * b, 27 * b), CR, null); c.beginPath(); c.ellipse(19, 13, 31 * b, 27 * b, 0, 0.5, 3.5); strich(c, 4, "#c79a68"); fleck(c, 16, 17, 15 * b, 10 * b, "#ff9d92"); fleck(c, 9, 3, 7 * b, 3.5 * b, "#fff", -0.4);
      form(c, q => { q.moveTo(42, -9); q.lineTo(60, 0); q.lineTo(43, 11); q.closePath(); }, "#ffb52e", null, 4); }
    const g = o.gross || 1; form(c, ell(7, -8, 11.5 * g, 13 * g), "#fff", null, 4); fleck(c, 7 + 4.5 * g, -8 + (o.blick || 0) * 5, 6.5 * g, 7.5 * g, INK); fleck(c, 7 + 6.5 * g, -11 + (o.blick || 0) * 5, 2.4 * g, 2.8 * g, "#fff");
    c.beginPath(); c.moveTo(-6, -26 - 3 * g); c.quadraticCurveTo(6, -31 - 5 * g, 18, -25 - 2 * g); strich(c, 4.5, INK);
  });
  if (sch !== undefined) fluegel(c, -8, -50, sch, BR, BRD); else fluegel(c, -4, -44, -0.3, BR, BRD, 0.72);
}
const kopfMit = (c, ch, col, r, o = {}, schuh = [0, 0]) => { drawHead(c, ch, 0, 0, r, { look: 0, t: 1, ...o }); drawWornShoe(c, undefined, (o.dir || 1) * r * 0.14 + schuh[0], r * 0.94 + schuh[1], r * 0.38, o.dir || 1, col, schuh[2] || 0, 1); };

/** Kopf bläst: runde rote Backe und gespitzte Lippen am Rand, Ansatzpunkt der Blase bei (1.16 r, 0.34 r) */
function blaeser(c, ch, col, r, k, kau, schuh) {
  const sk = charById(ch).skin; drawHead(c, ch, 0, 0, r, { dir: 1, mood: "", look: -0.45, t: 1 }); drawWornShoe(c, undefined, r * 0.14 + schuh[0], r * 0.94, r * 0.38, 1, col, schuh[1], 1);
  const bx = r * 0.66, by = r * 0.45 + kau, rx = r * mix(0.4, 0.46, k), ry = r * mix(0.32, 0.42, k);
  fleck(c, r * 0.3, r * 0.46, r * 0.42, r * 0.2, sk);
  form(c, ell(r * 1.12, r * 0.36 + kau * 0.5, r * 0.13, r * 0.18), "#e0607c", null, 4.5);
  shape(c, ell(bx, by, rx, ry), sk, null); inside(c, ell(bx, by, rx, ry), () => { fleck(c, bx, by + ry * 0.95, rx, ry * 0.4, K.shade(sk, -0.14)); fleck(c, bx - rx * 0.45, by + ry * 0.05, rx * 0.4, ry * 0.36, "rgba(255,110,120,.3)"); fleck(c, bx - rx * 0.3, by - ry * 0.5, rx * 0.3, ry * 0.16, "rgba(255,255,255,.75)", -0.3); });
  c.beginPath(); c.ellipse(bx, by, rx, ry, 0, -1.0, 2.3); strich(c, 5, INK);
}
/** Schreckaugen über den normalen */
const augen = (c, x, y, r) => { for (const d of [-1, 1]) { form(c, ell(x + d * r * 0.29, y, r * 0.27, r * 0.33), "#fff", null, 4.5); fleck(c, x + d * r * 0.29 + r * 0.08, y, r * 0.09, r * 0.1, INK); } };
function davor(c, s, t) {                                    // kauen, blasen, abheben
  const S = startX(s, s.i), O = startX(s, 1 - s.i), hoch = smooth((t - 0.38) / 0.32), R = mix(66, 88, hoch), r = mix(10, 108, eo((t - 0.03) / 0.27)) + 48 * smooth((t - 0.36) / 0.34);
  const x = mix(S, 640, hoch), y = -R - 8 - 262 * hoch + Math.sin(t * 9) * 5 * hoch, rot = -0.12 - 0.16 * hoch + Math.sin(t * 10) * 0.03 * hoch, kau = Math.sin(t * 32) * 4 * (1 - smooth((t - 0.1) / 0.1));
  const lok = (dx, dy) => [x + Math.cos(rot) * dx - Math.sin(rot) * dy, y + Math.sin(rot) * dx + Math.cos(rot) * dy], m = lok(R * 1.16, R * 0.34), w = mix(-0.32, -0.24, hoch), bx = m[0] + Math.cos(w) * (r + 12), by = Math.min(m[1] + Math.sin(w) * (r + 12), -r - 6);
  K.schatten(c, mix(x, 700, hoch), 64 + 60 * hoch, 0.3 - 0.08 * hoch, 4);
  // Der Spatz tippt erst einmal an (Delle), weicht zurück, legt den Kopf schief und pickt dann richtig
  const tipp = smooth((t - 0.6) / 0.06) * (1 - smooth((t - 0.67) / 0.05)), stich = smooth((t - PLATZ + 0.06) / 0.06), dl = Math.max(stich, t > 0.63 ? 0.82 + 0.12 * Math.cos((t - 0.66) * 30) : tipp * 0.7);
  // Gegner: wird von der Blase zur Seite gedrückt, springt dann an den Schuh und hält ihn mit beiden Händen
  const sch = lok(R * 0.16, R * 1.0), greif = smooth((t - 0.4) / 0.17), GR = mix(56, 84, greif), pend = (0.46 + Math.sin((t - 0.4) * 9) * 0.1) * greif, weg = Math.max(O, Math.min(bx + r + GR - 4, O + 130));
  const gx = mix(weg, sch[0] - Math.sin(pend) * 150, greif), gy = mix(-GR - 6, sch[1] + Math.cos(pend) * 146, greif) - Math.sin(greif * Math.PI) * 30, lehn = 0.22 * smooth((bx + r + GR - O) / 90) * (1 - greif);
  if (greif < 1) K.schatten(c, gx, 56, 0.25 * (1 - greif), 4);
  const gc = COL[s.i ? "p1" : "p2"], arme = smooth((t - 0.34) / 0.1), ha = d => [mix(gx + d * 62, sch[0] + d * 27 + 6, greif), mix(gy - 10 - 62 * arme, sch[1] + 8 - d * 5, greif)];
  at(c, x, y, rot, 1, () => blaeser(c, s.ch, s.col, R, smooth(t / 0.15), kau, [0, hoch * 0.12]));
  at(c, gx, gy, pend + lehn, 1, () => kopfMit(c, s.gegner, gc, GR, { dir: -1, mood: "", look: greif > 0.4 ? -1.6 : -2.7 }, [0, 0, greif * -0.5]));
  if (arme > 0.02) for (const d of [-1, 1]) { const [ax, ay] = ha(d), ux = gx + d * GR * 0.86, uy = gy - GR * 0.3; rohr(c, q => { q.moveTo(ux, uy); q.quadraticCurveTo(ux + d * 16, mix(uy, ay, 0.7), ax, ay); }, 14, gc); }
  if (arme > 0.02) for (const d of [-1, 1]) { const [ax, ay] = ha(d); hand(c, ax, ay, 17); if (greif > 0.8) { c.beginPath(); for (const k of [-5, 3]) { c.moveTo(ax + k, ay - 12); c.lineTo(ax + k + 1, ay - 2); } strich(c, 3.5, INK); } }
  if (r > 12) blase(c, bx, by, r, t, m, dl);
  drawBall(c, s.skin, mix(-50, 210, eo(t / 0.5)), -28 - Math.abs(Math.sin(t * 9)) * 60 * Math.max(0, 1 - t / 0.6), 30, t * 5 * Math.max(0.3, 1 - t));
  const an = smooth((t - 0.4) / 0.22), o = { schlag: 0.75 + 0.45 * Math.cos((t - 0.74) * 26), neig: -0.34 * smooth((t - 0.66) / 0.06) * (1 - stich), gross: 1.3, blick: 0.4 }, G2 = 1.75, sp = SPITZE(o);
  const rand = bx + r * mix(1, 0.67, dl), luft = mix(46, -4, Math.max(tipp, stich)), zx = rand + luft + sp[0] * G2, zy = by + r * 0.1 - sp[1] * G2 + Math.sin(t * 13) * 5;
  const sx = mix(1680, zx, an), sy = mix(-560, zy, an);
  if (dl > 0.3 && t > 0.62 && t < PLATZ - 0.05) for (const a of [-0.46, 0.7]) { const q = d => [bx + Math.cos(a) * d, by + Math.sin(a) * d]; c.beginPath(); c.moveTo(...q(r + 20)); c.lineTo(...q(r + 48)); strich(c, 18, INK); strich(c, 9, "#fff"); }
  if (t > 0.4) at(c, sx, sy, 0, -G2, () => spatz(c, o), G2);
  if (stich > 0.05) { at(c, x, y, rot, stich, () => augen(c, R * 0.14, -4, R)); at(c, gx, gy, pend + lehn, stich, () => augen(c, -GR * 0.14, -4, GR)); }
  s.bx = bx; s.by = by; s.sx = sx; s.sy = sy;
}
const feldX = (s, x) => (s.dir > 0 ? GOAL_W + x : W - GOAL_W - x);
/** Ruhige, dunkle Tribüne hinter der Pointe, fünf große Kleckse; ein Lichtkegel führt auf Spatz und Köpfe */
function kulisse(c, s, t) {
  const k = smooth((t - PLATZ + 0.06) / 0.1) * aus(s, 0.2), rw = [[-70, 13, "#162253"], [-28, 15, "#18265a"], [18, 17, "#1a2961"], [70, 20, "#1d2e6a"], [128, 24, "#213474"]]; if (k < 0.01) return;
  c.save(); c.globalAlpha *= k; c.fillStyle = K.lin(c, -130, 270, [[0, "rgba(14,20,58,0)"], [0.08, "#0f163c"], [1, "#182458"]]); c.fillRect(-300, -130, 2400, 410);
  rw.forEach(([y, r, col], j) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 2300 / (r * 2.5); i++) { const x = -260 + i * r * 2.5 + (j % 2) * r * 1.2, h = y + Math.sin(i * 2.3 + j) * 5 - Math.max(0, Math.sin(t * 12 + i * 1.7)) * 5; c.moveTo(x + r, h); c.arc(x, h, r, 0, TAU); c.rect(x - r * 1.15, h + r * 0.9, r * 2.3, r * 2.4); } c.fill(); });
  // Vordere Reihe: dunkel gehalten, schaut nach oben zum Spatz
  const FE = ["#8d6a72", "#5f4756", "#9c7d7c", "#4d3b50"], HA = ["#6d5340", "#40243a", "#281f48", "#7c6c62", "#54323a"], sk = back((t - PLATZ - 0.05) / 0.12), voll = [2, 6, 15, 19];
  for (let i = 0; i < 22; i++) {
    const r = 32, x = -90 + i * 96, h = 196 + Math.sin(i * 2.7) * 6 - Math.max(0, Math.sin(t * 11 + i * 1.9)) * 6; if (x > 1880) break;
    form(c, box(x - r * 1.15, h + r * 0.75, r * 2.3, r * 3, 14), ["#26376f", "#53384e", "#2c4580", "#3d3163"][i % 4], null, 4); form(c, ell(x, h, r, r), FE[(i * 3) % 4], () => fleck(c, x, h - r, r * 1.1, r * 0.5, HA[(i * 3) % 5]), 4);
    const d = r * 0.4, staunt = i % 3 === 1; c.beginPath(); for (const q of [-1, 1]) { if (staunt) { c.moveTo(x + q * d, h - 4); c.lineTo(x + q * d, h - 1); } else { c.moveTo(x + q * d - r * 0.2, h + 1); c.quadraticCurveTo(x + q * d, h - r * 0.24, x + q * d + r * 0.2, h + 1); } } strich(c, staunt ? 8 : 4, INK);
    shape(c, staunt ? ell(x, h + r * 0.45, r * 0.15, r * 0.2) : q => { q.moveTo(x - r * 0.34, h + r * 0.3); q.quadraticCurveTo(x, h + r * 0.9, x + r * 0.34, h + r * 0.3); q.closePath(); }, "#3d1630", INK, 3);
    if (sk > 0.05 && voll.includes(i)) { const g = batz(x + 1, h - r * 0.72, r * 1.16 * sk, r * 0.72 * sk, i, 26); c.beginPath(); g.pfad(c); strich(c, 8, INK); shape(c, g.pfad, "#c9549a", null); inside(c, g.pfad, () => { fleck(c, x, h - r * 0.1, r * 1.3, r * 0.4, "#96306f"); fleck(c, x - r * 0.4, h - r * 1.05, r * 0.34, r * 0.13, "#f0a3cf", -0.15); }); }
  }
  c.fillStyle = "#0d1436"; c.fillRect(-300, 262, 2400, 70); c.fillStyle = "#22347a"; c.fillRect(-300, 270, 2400, 30); c.fillStyle = "#182555"; c.fillRect(-300, 300, 2400, 32);
  // Lichtkegel
  const lx = feldX(s, 760); c.fillStyle = K.lin(c, -270, 330, [[0, "rgba(255,226,190,.2)"], [0.6, "rgba(255,226,190,.07)"], [1, "rgba(255,226,190,.03)"]]);
  for (const b of [1, 0.9, 0.8, 0.7]) { c.beginPath(); c.moveTo(lx - 70 * b, -270); c.lineTo(lx + 70 * b, -270); c.lineTo(lx + 540 * b, 330); c.lineTo(lx - 540 * b, 330); c.closePath(); c.fill(); }
  glow(c, lx, 40, 420, "255,214,240", 0.42, 0.8);
  c.restore();
}
/** Flacher Batzen mit weichem Rand; läuft unten in kurzen Nasen aus */
const batz = (x, y, rx, ry, saat = 0, nase = 0) => ({ pfad: q => { for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, z = 1 + 0.08 * Math.sin(a * 3 + saat) + 0.05 * Math.sin(a * 5 + saat * 2), n = Math.max(0, Math.sin(a)) ** 3 * Math.max(0, Math.cos(a * 9 + saat)) * nase * rx / 60; q[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rx * z, y + Math.sin(a) * ry * z + n); } q.closePath(); }, licht(c) { fleck(c, x, y + ry * 0.95, rx * 1.1, ry * 0.5, DUNKEL); fleck(c, x - rx * 0.3, y - ry * 0.42, rx * 0.36, ry * 0.15, GLANZ, -0.12); } });
/** Pfütze auf dem Rasen */
const pfuetze = (x, y, rx, ry, k) => ({ pfad: q => { for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, z = 0.86 + 0.1 * Math.sin(a * 3 + 1) + 0.09 * Math.sin(a * 5 + 2); q[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rx * z * k, y + Math.sin(a) * ry * z * k); } q.closePath(); }, licht(q) { fleck(q, x, y + ry, rx * k, ry * 0.5, DUNKEL); fleck(q, x - rx * 0.55 * k, y - ry * 0.25, rx * 0.2 * k, ry * 0.15, GLANZ, -0.05); } });
/** Kaugummikappe auf dem Haar, 0,0 = Kopfmitte: gewellter Rand mit Nasen, Stirnband bleibt frei. */
function kappe(c, b, unten, hoch, nasen, knoten, dazu = []) {
  const p = q => { q.moveTo(-b, unten); q.bezierCurveTo(-b * 1.12, unten - hoch * 0.7, -b * 0.6, unten - hoch * 1.02, 0, unten - hoch); q.bezierCurveTo(b * 0.6, unten - hoch * 1.02, b * 1.12, unten - hoch * 0.7, b, unten);
    const n = nasen.length; for (let i = 0; i < n; i++) { const x0 = mix(b, -b, i / n), x1 = mix(b, -b, (i + 1) / n), m = (x0 + x1) / 2, h = nasen[i]; q.bezierCurveTo(x0 - 1, unten + h, m + 4, unten + h + 7, m - (x0 - x1) * 0.12, unten + h * 0.7); q.bezierCurveTo(m - (x0 - x1) * 0.25, unten - 4, x1 + 5, unten - 9, x1, unten); } q.closePath(); };
  const kn = knoten ? [-1, 1].map(d => ({ pfad: q => { for (let i = 0; i <= 50; i++) { const a = i / 50 * TAU, z = 1 + 0.16 * Math.max(0, Math.sin(a)) * Math.cos(a * 9); q[i ? "lineTo" : "moveTo"](d * 84 + Math.cos(a) * 45 * z, -98 + Math.sin(a) * 43 * z); } q.closePath(); }, licht(q) { fleck(q, d * 84 + 8, -62, 46, 16, DUNKEL); fleck(q, d * 84 - 14, -122, 13, 7, GLANZ, -0.5); } })) : [];
  gummi(c, [...dazu, ...kn, { pfad: p, licht(q) { fleck(q, b * 0.75, unten - hoch * 0.3, b * 0.4, hoch * 0.6, DUNKEL); fleck(q, 0, unten + 8, b, 9, DUNKEL); fleck(q, -b * 0.4, unten - hoch * 0.72, b * 0.26, hoch * 0.09, GLANZ, -0.32); fleck(q, -b * 0.76, unten - hoch * 0.42, b * 0.06, hoch * 0.13, GLANZ, 0.35); } }]);
}
/** Eckfahne: Stange biegt sich zum Zug hin, Dreieckstuch sitzt fest daran */
function fahne(c, x, zug, col, t) {
  const h = 330, p = q => [x - zug * q * q, 2 - h * q + zug * 0.25 * q * q], bis = (q, a, b) => { for (let i = 0; i <= 14; i++) { const [u, v] = p(mix(a, b, i / 14)); q[i ? "lineTo" : "moveTo"](u, v); } };
  K.schatten(c, x + 6, 44, 0.35, 5); const [ax, ay] = p(0.985), [bx, by] = p(0.66), w = Math.sin(t * 16) * 5, sx = ax + 150, sy = (ay + by) / 2 + 12 + w;
  const tuch = q => { bis(q, 0.66, 0.985); q.bezierCurveTo(ax + 50, ay - 8 - w, ax + 100, ay + 34 + w, sx, sy); q.bezierCurveTo(ax + 104, sy + 8 - w, bx + 50, by - 18 + w, bx, by); q.closePath(); };
  form(c, tuch, col, () => { c.fillStyle = "rgba(60,0,40,.25)"; c.beginPath(); c.moveTo(bx, by - 26); c.quadraticCurveTo(bx + 70, by - 40, sx + 10, sy - 4); c.lineTo(sx, by + 40); c.lineTo(bx - 20, by + 20); c.fill(); fleck(c, ax + 34, ay + 18, 26, 6, "rgba(255,255,255,.5)", 0.2); }, 6);
  rohr(c, q => bis(q, 0, 1), 13, "#fff"); c.beginPath(); for (const [a, b] of [[0.12, 0.24], [0.36, 0.48]]) bis(c, a, b); c.lineCap = "butt"; strich(c, 13, col); c.lineCap = "round";
  form(c, ell(...p(1.01), 12, 12), "#ffd23f", null, 5); form(c, box(x - 20, -18, 40, 22, 8), "#3c4a78", () => fleck(c, x - 6, -14, 12, 3, "#8fa0d8"), 5);
  return p;
}
function danach(c, s, t) {                                   // geplatzt: beide kleben, der Spatz bläst selbst und hebt ab
  const e = t - PLATZ, k = mix(0.5, 1, back(e / 0.15)), kk = Math.max(0.05, k), fed = Math.exp(-e * 6) * Math.sin(e * 34) * 26, x0 = s.bx ?? 900, y0 = s.by ?? -330, p = (x, y, f = 0) => [mix(x0, x, k), mix(y0, y, k) + fed * f], fd = (a, b, d, ...w) => faden(...a, ...b, d * k, ...w);
  const zurueck = aus(s, 0.18); if (zurueck < 0.02) return; c.translate(720, 0); c.scale(zurueck, zurueck); c.translate(-720, 0);
  const R = 116, wa = Math.sin(t * 24) * 0.02, ab = smooth((t - 1.02) / 0.4), gc = COL[s.i ? "p1" : "p2"];
  const [gx, gy] = p(1010, -R - 20, 0.3), [hx, hy] = p(585, -186 - 26 * ab, 1), B = [258, -84 - 10 * ab + fed * 1.3];
  // Licht auf dem Rasen
  glow(c, 790, -10, 620, "255,250,215", 0.34 * clamp(k, 0, 1), 0.24);
  const st = fahne(c, 1400, 62 * k, s.col, t), S1 = st(0.6);
  // Kaugummi am Boden: Pfütze des Gegners, kleiner Fladen unter dem Schützen
  gummi(c, [pfuetze(gx, 14, 210, 32, kk), pfuetze(hx - 6, 14, 120, 22, kk)]); fleck(c, gx, 4, 96 * kk, 11, "rgba(150,20,90,.45)");
  // Fäden zum Tor, der Ball hängt darin
  const T1 = [6, -214], K1 = [hx - 92, hy - 66];
  drawBall(c, s.skin, B[0], B[1] - 14, 50, 0.4 + fed * 0.02);
  // Der Gegner klebt fest, sein Haarknoten hängt an der Fahne
  at(c, gx, gy + Math.sin(t * 18) * 2, 0.05 - wa, kk, () => { kopfMit(c, s.gegner, gc, R, { dir: -1, mood: "happy" }, [0, 4]); });
  const inn = (x, y) => { const w = -(0.05 - wa), u = (x - gx) / kk, v = (y - gy - Math.sin(t * 18) * 2) / kk; return [Math.cos(w) * u - Math.sin(w) * v, Math.sin(w) * u + Math.cos(w) * v]; }, kn = [112, -112], q1 = inn(S1[0], S1[1]);
    at(c, gx, gy + Math.sin(t * 18) * 2, 0.05 - wa, kk, () => kappe(c, 74, -103, 36, [8, 5, 9, 5, 12], 1, [faden(108, -84, q1[0], q1[1] + 20, 44, 26, 10, 5), faden(...kn, ...q1, 26, 44, 13, 6), klecks(q1[0], q1[1] + 4, 14, 31), tropfen(q1[0] + 4, q1[1] + 18, 30, 8), tropfen(mix(kn[0], q1[0], 0.55), mix(kn[1], q1[1], 0.55) + 22, 34, 8)]));
  gummi(c, [-46, -8, 30].map((d, i) => faden(gx + d * kk, 10, gx + d * 0.8 * kk, -14 - i % 2 * 5, 0, 24, 12, 8)));    // die Sohle zieht Fäden
  // Der Spatz: bläst selbst, die Blase zieht ihn schräg nach oben, am Fuß hängt noch der Schütze
  const bl = back((t - 0.93) / 0.2) * (1 + 0.02 * Math.sin(t * 12)) + 0.1 * smooth((t - 1.2) / 0.3), an = eo(e / 0.2), G2 = 1.95, dreh = 0.36 * smooth((t - 0.95) / 0.2);
  const o = { schlag: 0.72 + 0.42 * Math.cos((t - 1.24) * 24), backe: smooth((t - 0.92) / 0.08), gross: 1.15, blick: -0.3 }, px = mix(s.sx ?? 1100, 858, an), py = mix(s.sy ?? -300, -418 - 40 * ab, an);
  const vs = ([a, b]) => { const u = -a * G2, v = b * G2; return [px + Math.cos(dreh) * u - Math.sin(dreh) * v, py + Math.sin(dreh) * u + Math.cos(dreh) * v]; }, fuss = vs([0, 8]), mund = vs(SPITZE(o));
  gummi(c, [faden(hx - 12, hy + R + 8, hx - 8, 10, 0, 34, 44, 11), faden(hx + 26, hy + R, hx + 40, 12, 0, 20, 30, 7)]);
  at(c, hx, hy, -0.07 + wa * 2, kk, () => {
    kopfMit(c, s.ch, s.col, R, { dir: 1, mood: "happy" }, [-4, 26, 0.12]);
    for (const [x, y, w, h, b] of [[-64, -108, -0.6, 62, 20], [-28, -122, -0.2, 66, 22], [70, -104, 0.75, 58, 19]]) at(c, x, y, w, 1, () => form(c, q => { q.moveTo(-b, 14); q.quadraticCurveTo(-b * 0.5, -h * 0.4, 2, -h); q.quadraticCurveTo(b * 0.7, -h * 0.4, b, 14); q.closePath(); }, "#33262a", () => { c.fillStyle = "#5c4642"; c.beginPath(); c.moveTo(-b * 0.6, 12); c.lineTo(0, -h); c.lineTo(0, 12); c.fill(); }, 5));
  });
  const halt = [hx + 30, hy - 124]; gummi(c, [fd(halt, fuss, 10, 60, 16, 8)]);
  at(c, hx, hy, -0.07 + wa * 2, kk, () => { kappe(c, 80, -96, 42, [10, 5, 7, 5, 24], 0); });
  gummi(c, [fd(T1, K1, 14, 12, 34, 6), klecks(16, -214, 62 * kk, 15 * kk), tropfen(44, -204, 34 * kk, 9), fd(T1, [B[0] - 40, B[1] + 8], 26, 18, 18, 7), fd([B[0] + 40, B[1] + 8], K1, 26, 18, 34, 7), tropfen(118, -128, 30, 8), fd([B[0] - 50, B[1] + 2], [B[0] + 50, B[1] + 2], 32, 18, 18, 15), tropfen(B[0] + 6, B[1] + 38, 30, 10), batz(...K1, 32 * kk, 24 * kk, 3, 30)]);
  at(c, px, py, dreh, -G2, () => spatz(c, o), G2);
  if (e > 0.02) gummi(c, [batz(fuss[0], fuss[1] + 4, 20, 12, 1, 16)]);
  if (bl > 0.05) { const r = 170 * bl, w = -0.13, l = r + 34 * Math.min(1, bl); blase(c, mund[0] - Math.cos(w) * l, mund[1] + Math.sin(w) * l, r, t, mund); }
}
export default {
  name: "Riesenkaugummi", satz: "Der Schütze bläst eine Blase, bis er abhebt. Dann kommt ein neugieriger Spatz.",
  momente: [0.3, 0.74, 1.24],
  szene: {
    dur: K.ENDE, still: 1.24, hoch: 620, ball: true, react: { opp: "kgWeg", me: "kgWeg" }, reaktionen: { kgWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { kulisse(c, s, s.t); },
    front(c, s, a) {
      const t = s.t; einmal(s, "platz", PLATZ, () => { a.shake(20); for (let i = 0; i < a.n(16); i++) { const w = i * 2.4, p = K.welt(s, s.bx ?? 560, s.by ?? -330); a.P({ type: "smoke", ...p, vx: Math.cos(w) * 420, vy: Math.sin(w) * 420, life: 0.35, size: 13, col: "rgba(255,140,200,.9)", drag: 3 }); } });
      feld(c, s, () => {
        const b = (t - PLATZ) / 0.1; if (b >= 0 && b < 1) { shape(c, star(s.bx, s.by, 110 + 90 * b, 200 + 120 * b, 11, 0.2), null, INK, 26 * (1 - b)); shape(c, star(s.bx, s.by, 110 + 90 * b, 200 + 120 * b, 11, 0.2), null, "#fff", 16 * (1 - b)); }
        if (t < PLATZ) davor(c, s, t); else danach(c, s, t);
      });
    },
  },
};
