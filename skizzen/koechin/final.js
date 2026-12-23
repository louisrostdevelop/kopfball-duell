// Pia Prise, ausgearbeitete Fassung. Kochmütze = Soufflé (geht auf, fällt zusammen), Zöpfe = Chilischoten.
// Super "Hatschi!": Der Ball hat Pfeffer in der Nase und niest sich in Sätzen zum Tor.
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead, star } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = k => 1 - (1 - clamp(k)) ** 3, weich = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const phase = (k, a, b) => clamp((k - a) / (b - a)), feder = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-5 * k) * Math.cos(k * 11);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const KLEIN = 18, FEIN = 24;   // Radius in px: darunter vereinfachte Zeichnung bzw. ohne Mehl und Falten
const FARBE = { skin: "#f4bd92", hair: "#e5322c" };
const ROT = "#e5322c", GRUEN = "#2fae55", GOLD = "#ffc928", HUT = "#fffefb", KUEHL = "#cbdaf5", STAUB = "#f4ecdf", MAUL = "#7a1f2b", ZUNGE = "#ff6f86", NASE = "#ff6d5e";
const KORN = ["#33241c", "#d8402c", "#6b4a2e"];

// ---------- Kopf (alles in Kopfradien, Blick nach rechts, Ursprung Kopfmitte) ----------
// Zopf: Wurzel, Führungspunkt, Spitze der rechten Schote; die linke ist gespiegelt
const ZOPF = {
  "": [1.05, -.08, 1.33, .12, 1.42, .76],
  happy: [.95, .2, 1.18, .42, 1.28, -.62],
  sad: [1.05, .14, 1.32, .5, 1.2, 1.06],
  angry: [.95, -.2, 1.2, -.42, 1.27, -1.0],
};
const zopfDaten = (o, m, t, s) => {
  const p = Array.isArray(o.zopf) ? o.zopf : ZOPF[o.zopf ?? m] || ZOPF[""], w = Math.sin(t * (m === "happy" ? 9 : m === "angry" ? 13 : 2.6) + s) * (m === "happy" ? .05 : m === "sad" ? .015 : .025);
  return [p[0], p[1], p[2] + w * .4, p[3] + w, p[4] - Math.abs(w) * .5, p[5] + w * 1.6];
};
const DICKE = [.17, .235, .25, .225, .17, .1, 0];
/** Umriss der Schote: Mittellinie mit nach vorn schwindender Dicke */
function schote(c, r, p, s) {
  const L = [], R = [];
  for (let i = 0; i < 7; i++) {
    const k = .1 + i * .15, u = 1 - k, x = u * u * p[0] + 2 * u * k * p[2] + k * k * p[4], y = u * u * p[1] + 2 * u * k * p[3] + k * k * p[5];
    const dx = u * (p[2] - p[0]) + k * (p[4] - p[2]), dy = u * (p[3] - p[1]) + k * (p[5] - p[3]), d = Math.hypot(dx, dy) || 1, q = DICKE[i];
    L.push([s * r * (x + dy / d * q), r * (y - dx / d * q)]); R.push([s * r * (x - dy / d * q), r * (y + dx / d * q)]);
  }
  const zug = P => { for (let i = 1; i < P.length - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); };
  c.beginPath(); c.moveTo(...L[0]); zug(L); c.lineTo(...L[6]); R.reverse(); c.lineTo(...R[0]); zug(R); c.lineTo(...R[6]); c.closePath();
}
/** Grüner Stielansatz mit drei Zacken über dem dicken Ende */
function kelch(c, r, p, s) {
  const a = Math.atan2(p[3] - p[1], p[2] - p[0]), C = Math.cos(a), S = Math.sin(a);
  c.beginPath();
  for (const [u, v] of [[-.17, -.08], [-.02, -.12], [.04, -.27], [.3, -.29], [.21, -.12], [.38, 0], [.21, .12], [.3, .29], [.04, .27], [-.02, .12], [-.17, .08]]) c.lineTo(s * r * (p[0] + u * C - v * S), r * (p[1] + u * S + v * C));
  c.closePath();
}
function zopf(c, r, p, s, lw) {
  schote(c, r, p, s); c.fillStyle = "#ee3527"; c.fill(); stroke(c, lw);
  // ein einziges helles Glanzlicht
  const g = (k, d) => { const u = 1 - k; return [s * r * (u * u * p[0] + 2 * u * k * p[2] + k * k * p[4] + d), r * (u * u * p[1] + 2 * u * k * p[3] + k * k * p[5])]; };
  c.beginPath(); c.moveTo(...g(.42, s * .07)); c.quadraticCurveTo(...g(.56, s * .06), ...g(.7, s * .03)); c.strokeStyle = "#ffc3b0"; c.lineWidth = lw * .85; c.stroke();
  kelch(c, r, p, s); c.fillStyle = GRUEN; c.fill(); stroke(c, lw * .9);
}

// Haube: Ansatz links, dann vier Bäusche als Bézierkurven bis Ansatz rechts. AUF: prall, ZU: nach hinten umgekippt
const AUF = [-.72, -.78, -1.3, -.7, -1.42, -1.34, -.84, -1.3, -.82, -1.6, -.2, -1.68, .02, -1.42, .24, -1.68, .86, -1.6, .86, -1.28, 1.42, -1.32, 1.3, -.7, .72, -.78];
const ZU = [-.72, -.78, -.86, -.3, -1.4, -.14, -1.54, -.56, -1.68, -1.0, -1.24, -1.44, -.66, -1.36, -.3, -1.32, -.06, -1.3, .16, -1.2, .46, -1.2, .86, -1.08, .72, -.78];
/** Punkte der Haube. auf 0..1, stiel: Höhe des Soufflés über dem Bund, platt 0..1: zusammengedrückt, b: Breite */
function haube(r, { auf = 1, stiel = 0, platt = 0, b = 1, atmet = 0, neig = 0 }) {
  const P = [];
  for (let i = 0; i < 26; i += 2) {
    const px = mix(ZU[i], AUF[i], auf), py = mix(ZU[i + 1], AUF[i + 1], auf), h = -.78 - py, w = clamp(Math.abs(h) * 3);
    const rand = i === 0 || i === 24;
    P.push(r * (px * mix(1, b * (1 + platt * .22 - atmet * .5), w) + neig * h), r * (-.78 - h * (1 - platt * .62) * (1 + atmet) * (1 + stiel * .18) - (rand ? 0 : stiel)));
  }
  return P;
}
function haubePfad(c, P, r, stiel = 0) {
  c.beginPath(); c.moveTo(P[0], P[1]); if (stiel > .05) c.lineTo(P[0] * .9, P[1] - r * stiel);
  for (let i = 2; i < 26; i += 6) { if (i === 20 && stiel > .05) { c.bezierCurveTo(P[20], P[21], P[22], P[23], -P[0] * .9, P[1] - r * stiel); c.lineTo(P[24], P[25]); } else c.bezierCurveTo(P[i], P[i + 1], P[i + 2], P[i + 3], P[i + 4], P[i + 5]); }
  c.closePath();
}
const bund = (c, r, o = -.5) => { c.beginPath(); c.moveTo(-r * .87, r * o); c.quadraticCurveTo(0, r * (o - .36), r * .87, r * o); c.lineTo(r * .78, -r * .8); c.quadraticCurveTo(0, -r * 1.1, -r * .78, -r * .8); c.closePath(); };
function hut(c, r, lw, H, m, t) {
  const P = haube(r, H), st = H.stiel || 0, pfad = () => haubePfad(c, P, r, st), klein = r < KLEIN;
  pfad(); c.fillStyle = HUT; c.fill();
  if (!klein) {   // kühler Schatten unten rechts: Form minus nach links oben versetzte Form
    c.save(); c.clip(); c.translate(-r * .15, -r * .13); pfad(); c.rect(-r * 3, -r * 6, r * 6, r * 8); c.fillStyle = m === "angry" ? "#ffc9bd" : KUEHL; c.fill("evenodd"); c.restore();
    if (r >= FEIN) { c.beginPath();   // Falten
    const y0 = -r * 1.0, q = (H.auf ?? 1) * (1 - (H.platt || 0));
    if (q > .5) for (const [a, b, h] of [[-.42, -.56, .22], [.0, .0, .28], [.42, .56, .22]]) { c.moveTo(a * r, y0 + Math.abs(a) * r * .14); c.quadraticCurveTo(a * r * 1.05, y0 - r * (.1 + st * .5), b * r, y0 - r * (h * q + st * .92)); }
    else if (q > 0 || H.auf === 0) { c.moveTo(-r * .74, -r * .9); c.quadraticCurveTo(-r * 1.0, -r * .86, -r * 1.16, -r * .58); c.moveTo(-r * .3, -r * 1.0); c.quadraticCurveTo(-r * .62, -r * 1.14, -r * .98, -r * 1.04); }
    stroke(c, lw * .62); }
  }
  pfad(); stroke(c, lw);
  bund(c, r); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * .9);   // ein weißer Bund, darunter gleich das rote Haar
  const S = r * (klein ? .4 : m === "happy" ? .34 : .31);
  c.save(); c.translate(r * .14, -r * .79); c.rotate(m === "happy" ? .12 * Math.sin(t * 9) : m === "sad" ? -.25 : 0); star(c, 0, 0, S, GOLD, lw * 1.25);
  if (!klein) { c.beginPath(); c.moveTo(-S * .3, -S * .1); c.lineTo(-S * .04, -S * .4); c.strokeStyle = "#fff6c0"; c.lineWidth = lw * .6; c.stroke(); }
  c.restore();
}
/** Mützenform je Stimmung; o.hut überschreibt */
function hutForm(o, m, t) {
  const atmet = Math.sin(t * (m === "angry" ? 12 : m === "happy" ? 8 : 2.4)) * (m === "sad" ? .01 : .02);
  return { auf: m === "sad" ? 0 : 1, stiel: 0, platt: m === "" ? .12 : m === "angry" ? .06 : .04, b: m === "angry" ? .82 : .93, neig: m === "" ? -.04 + .02 * Math.sin(t * 1.9) : 0, atmet, ...o.hut };
}
const tuch = (c, r) => { c.beginPath(); c.moveTo(-r * .78, r * .6); c.quadraticCurveTo(0, r * 1.06, r * .78, r * .6); c.lineTo(r * .7, r * .78); c.quadraticCurveTo(0, r * 1.27, -r * .7, r * .78); c.closePath(); };
function dampf(c, r, t, lw) {   // je zwei Puffs, die aus der Schotenspitze quellen und dabei wachsen
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
    const k = (t * .7 + i * .5 + (s > 0 ? .12 : 0)) % 1, q = r * (.1 + .13 * weich(k * 1.4)) * clamp((1 - k) * 6), x = s * r * (1.25 + .05 * Math.sin(k * 7)), y = -r * (1.06 + k * .44);
    const B = [[0, 0, 1], [-.85, .25, .62], [.85, .2, .66], [.1, -.6, .72]], P = d => { c.beginPath(); for (const [a, b, e] of B) { c.moveTo(x + a * q + e * q + d, y + b * q); c.arc(x + a * q, y + b * q, e * q + d, 0, TAU); } c.fill(); };
    c.fillStyle = INK; P(lw * .62); c.fillStyle = "#fff"; P(0);
  }
}
/** Spiegelei: unregelmäßiger Rand, läuft in drei Nasen über die Stirn */
const ei = (c, r) => {
  const P = [[-.74, -.66], [-.8, -.94], [-.5, -1.0], [-.3, -1.24], [.1, -1.16], [.42, -1.26], [.62, -1.02], [.9, -.92], [.86, -.6], [.74, -.42], [.7, -.14], [.54, -.2], [.5, -.5], [.24, -.54], [.12, -.34], [-.04, -.38], [-.1, -.56], [-.36, -.52], [-.42, -.24], [-.58, -.22], [-.58, -.5]], n = P.length, M = i => [(P[i % n][0] + P[(i + 1) % n][0]) / 2 * r, (P[i % n][1] + P[(i + 1) % n][1]) / 2 * r];
  c.beginPath(); c.moveTo(...M(n - 1)); for (let i = 0; i < n; i++) c.quadraticCurveTo(P[i][0] * r, P[i][1] * r, ...M(i)); c.closePath();
};

function mund(c, _c, x, y, r, dir, lw, o, P) {
  const m = P.mood, klein = r < KLEIN; c.save(); c.translate(P.fx, y + r * .5); c.scale(dir, 1); c.beginPath();
  if (m === "happy") {
    c.moveTo(-r * .36, -r * .1); c.quadraticCurveTo(0, 0, r * .36, -r * .1); c.bezierCurveTo(r * .32, r * .42, -r * .32, r * .42, -r * .36, -r * .1); c.closePath(); c.fillStyle = MAUL; c.fill();
    if (!klein) { c.beginPath(); c.ellipse(0, r * .19, r * .17, r * .08, 0, 0, TAU); c.fillStyle = ZUNGE; c.fill(); c.beginPath(); c.moveTo(-r * .32, -r * .08); c.quadraticCurveTo(0, r * .01, r * .32, -r * .08); c.quadraticCurveTo(r * .3, r * .02, r * .26, r * .05); c.quadraticCurveTo(0, r * .1, -r * .26, r * .05); c.closePath(); c.fillStyle = "#fff"; c.fill(); }
    c.beginPath(); c.moveTo(-r * .36, -r * .1); c.quadraticCurveTo(0, 0, r * .36, -r * .1); c.bezierCurveTo(r * .32, r * .42, -r * .32, r * .42, -r * .36, -r * .1); c.closePath(); stroke(c, lw * .85);
  } else if (m === "sad") {
    c.moveTo(-r * .22, r * .14); c.bezierCurveTo(-r * .14, -r * .08, -r * .05, r * .08, 0, 0); c.bezierCurveTo(r * .06, -r * .08, r * .17, -r * .05, r * .22, r * .14); stroke(c, lw);
  } else if (m === "angry") {
    c.moveTo(-r * .3, r * .14); c.quadraticCurveTo(-r * .28, -r * .09, 0, -r * .08); c.quadraticCurveTo(r * .28, -r * .09, r * .3, r * .14); c.quadraticCurveTo(0, r * .06, -r * .3, r * .14); c.closePath(); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * .85);
    if (!klein) { c.beginPath(); for (const a of [-.13, .02, .16]) { c.moveTo(a * r, -r * .05); c.lineTo(a * r, r * .07); } stroke(c, lw * .45); }
  } else {   // schmeckt ab: schiefes Lächeln, Zunge im Mundwinkel
    if (!klein) { c.save(); c.translate(r * .2, -r * .01); c.rotate(-.5); c.moveTo(-r * .1, 0); c.lineTo(-r * .09, r * .08); c.arc(0, r * .09, r * .09, Math.PI, 0, true); c.lineTo(r * .1, 0); c.closePath(); c.restore(); c.fillStyle = ZUNGE; c.fill(); stroke(c, lw * .7); }
    c.beginPath(); c.moveTo(-r * .24, -r * .02); c.quadraticCurveTo(r * .04, r * .17, r * .32, -r * .1); stroke(c, lw);
  }
  c.restore();
}
const BRAUE = { "": [[-.17, -.33, -.06, .05], [.45, -.37, -.06, .07]], happy: [[-.17, -.35, -.05, .09], [.45, -.35, .05, .09]], sad: [[-.17, -.31, -.32, .03], [.45, -.31, .32, .03]], angry: [[-.14, -.25, .36, -.01], [.42, -.25, -.36, -.01]] };
const STIL = {
  back(c, _c, x, y, r, dir, lw, o) {   // weißer Rand von allem, was übersteht
    const m = o.mood || "", t = o.t || 0, H = hutForm(o, m, t); c.save(); c.translate(x, y); c.scale(dir, 1);
    c.strokeStyle = "#fff"; c.lineWidth = lw * 2.8;
    for (const s of [-1, 1]) { const p = zopfDaten(o, m, t, s); schote(c, r, p, s); c.stroke(); kelch(c, r, p, s); c.stroke(); }
    if (o.ohneHut) { ei(c, r); c.stroke(); } else { haubePfad(c, haube(r, H), r, H.stiel); c.stroke(); bund(c, r); c.stroke(); }
    tuch(c, r); c.stroke();
    if (m === "angry" && r >= KLEIN) dampf(c, r, t, lw);
    c.restore();
  },
  face: {
    brow: "none", eyeS: 1.3, eyeGap: 1.13, eyeY: .08, mouth: mund, blushCol: "#ff4a4a",
    under(c, _c, x, y, r, dir, lw, o, P) {
      if (P.mood !== "angry") return;
      const g = c.createLinearGradient(0, y + r, 0, y - r * .5); g.addColorStop(0, "#f03222"); g.addColorStop(1, "rgba(255,110,70,.55)"); circ(c, x, y, r - lw); c.fillStyle = g; c.fill();
    },
  },
  front(c, _c, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0, klein = r < KLEIN; if (klein) lw *= .72; c.save(); c.translate(x, y); c.scale(dir, 1);
    // rote Haare: Scheitel und Schläfen, aus denen die Zöpfe wachsen
    c.beginPath(); c.arc(0, 0, r - lw * .5, Math.PI * .9, Math.PI * 2.08); c.quadraticCurveTo(r * .84, r * .06, r * .79, -r * .2); c.quadraticCurveTo(r * .56, -r * .5, r * .1, -r * .56); c.quadraticCurveTo(-r * .36, -r * .5, -r * .6, -r * .22); c.quadraticCurveTo(-r * .62, r * .12, -r * .91, r * .29); c.closePath(); c.fillStyle = FARBE.hair; c.fill(); stroke(c, lw * .85);
    if (!klein) {
      c.beginPath(); c.moveTo(-r * .72, -r * .24); c.quadraticCurveTo(-r * .72, -r * .04, -r * .84, r * .1); c.strokeStyle = "#ff8a63"; c.lineWidth = lw * .6; c.stroke();
      const fx = r * .16; c.beginPath(); c.ellipse(fx, r * .29, r * .085, r * .065, 0, 0, TAU); c.fillStyle = m === "angry" ? "#ff8f6b" : shade(FARBE.skin, -.1); c.fill(); stroke(c, lw * .5);
      if (r >= FEIN && m !== "sad") { c.beginPath(); c.fillStyle = "#fff"; for (const [a, b, q] of [[-.5, .42, .085], [-.4, .5, .055], [-.58, .53, .045]]) { c.moveTo(r * (a + q), r * b); c.arc(r * a, r * b, r * q, 0, TAU); } c.fill(); }   // Mehl
    }
    // schmale Brauen
    if (!klein || m) { c.beginPath(); for (const [bx, by, w, bg] of BRAUE[m] || BRAUE[""]) { const C = Math.cos(w) * r * .15, S = Math.sin(w) * r * .15, Y = r * (by - (klein ? .03 : 0)); c.moveTo(bx * r - C, Y - S); c.quadraticCurveTo(bx * r, Y - bg * r * 1.6, bx * r + C, Y + S); }
    c.strokeStyle = "#6d0f1c"; c.lineWidth = lw * (klein ? .9 : 1); c.stroke(); }
    if (m === "sad") { const ty = r * (.3 + (t * .5 % 1) * .26); c.beginPath(); c.moveTo(-r * .3, ty - r * .15); c.quadraticCurveTo(-r * .16, ty + r * .1, -r * .3, ty + r * .1); c.quadraticCurveTo(-r * .44, ty + r * .1, -r * .3, ty - r * .15); c.fillStyle = "#7fd4ff"; c.fill(); stroke(c, lw * .5); }
    // Halstuch
    tuch(c, r); c.fillStyle = GOLD; c.fill(); stroke(c, lw * .9);
    if (!klein) { circ(c, r * .18, r * .93, r * .11); c.fillStyle = "#ffe27a"; c.fill(); stroke(c, lw * .8); }
    for (const s of [-1, 1]) zopf(c, r, zopfDaten(o, m, t, s), s, lw);
    if (o.ohneHut) { ei(c, r); c.fillStyle = "#fff"; c.fill(); stroke(c, lw); c.beginPath(); c.ellipse(r * .1, -r * .86, r * .42, r * .3, 0, 0, TAU); c.fillStyle = "#ffb01f"; c.fill(); stroke(c, lw * .9); c.beginPath(); c.ellipse(-r * .06, -r * .98, r * .12, r * .06, -.4, 0, TAU); c.fillStyle = "#fff"; c.fill(); }
    else hut(c, r, lw, hutForm(o, m, t), m, t);
    c.restore();
  },
};
const STIL_KLEIN = { ...STIL, face: { ...STIL.face, eyeS: 1.46, eyeGap: 1.2, blush: false } };
function kopf(c, x, y, r, o = {}) { drawStyledHead(c, FARBE, r < KLEIN ? STIL_KLEIN : STIL, x, y, r, o); }

// ---------- Bahn (reine Funktion der Zeit) ----------
export const LUFT = .28, SATZ = .22, WEIT = 330, ZURUECK = 35, SCHUSS = 1400, NAH = 400, DAUER = 2.1;
const LIEGT = 1.8, SINKT = .3;   // Pfefferwolke: Lebensdauer, Zeit bis zum Rasen
const torlinie = F => F.dir < 0 ? F.GOAL_W : F.W - F.GOAL_W;
/** Zielpunkt im Tor wie target() im Spiel; (x, y) nur für den Schuss: Bahn bleibt unter der Latte */
function ziel(F, x, y) {
  const zx = F.dir < 0 ? F.GOAL_W * .45 : F.W - F.GOAL_W * .45, gl = torlinie(F), yc = F.latte + 7 + 24 + 6; let zy = F.latte + (F.G - F.latte) * .55;
  if (y != null && y < yc && Math.abs(gl - x) > 1 && y + (zy - y) * (gl - x) / (zx - x) < yc) zy = Math.min(F.G - 26, y + (yc - y) * (zx - x) / (gl - x));
  return { x: zx, y: zy };
}
/** Ball zur Zeit T (s). phase: "luft" | "satz" | "schuss" | "tor"; q 0..1 in der Phase, n Nummer des Niesers, vx/vy Ort des Niesers, tTor nur in "tor" */
export function bahn(T, x0, y0, F) {
  const s = F.dir < 0 ? -1 : 1, gl = torlinie(F), hoehe = ziel(F).y; let x = x0, y = y0, t = Math.max(0, T);
  for (let n = 0; ; n++) {
    const letzter = n >= 2 || s * (gl - x) < NAH, zur = n ? ZURUECK : 0;
    if (t < LUFT) return { x: x - s * zur * weich(t / LUFT), y, phase: "luft", q: t / LUFT, n, letzter };
    t -= LUFT; x -= s * zur;
    if (letzter) {
      const Z = ziel(F, x, y), dx = Z.x - x, dy = Z.y - y, d = Math.hypot(dx, dy) || 1, dauer = d / SCHUSS;
      if (t < dauer) return { x: x + dx * t / dauer, y: y + dy * t / dauer, phase: "schuss", q: t / dauer, n, vx: x, vy: y };
      const f = t - dauer; return { x: Z.x, y: Math.min(F.G - 24, Z.y + 1200 * f * f), phase: "tor", q: f, n, vx: x, vy: y, tTor: T - f };
    }
    if (t < SATZ) { const q = t / SATZ; return { x: x + s * WEIT * (1 - (1 - q) ** 2), y: mix(y, hoehe, weich(q)), phase: "satz", q, n, vx: x, vy: y }; }
    t -= SATZ; x += s * WEIT; y = hoehe;
  }
}
/** Pfefferwolken des Supers: [{ x, y, t0 }] (höchstens zwei, keine näher als 250 px vor dem Tor) */
export function wolken(x0, y0, F) {
  const s = F.dir < 0 ? -1 : 1, gl = torlinie(F), W = []; let x = x0, y = y0, t = 0;
  for (let n = 0; n < 2 && s * (gl - x) >= NAH; n++) { t += LUFT; x -= n ? s * ZURUECK : 0; if (s * (gl - x) >= 250) W.push({ x, y, t0: t }); x += s * WEIT; t += SATZ; y = ziel(F).y; }
  return W;
}

// ---------- Requisiten ----------
const koernerPfad = (c, L, i) => { c.beginPath(); for (let j = i; j < L.length; j += 3) { const [x, y, q] = L[j]; c.rect(x - q / 2, y - q / 2, q, q * .85); } };
/** Pfefferkörner als drei Farbpfade; L: [x, y, Größe] */
const koerner = (c, L) => { for (let i = 0; i < 3; i++) { koernerPfad(c, L, i); c.fillStyle = KORN[i]; c.fill(); } };
const BUCKEL = [[-.86, .5], [-.94, -.04], [-.44, -.5], [.2, -.56], [.78, -.18], [.88, .5]];
/** Staubwolke: ein einziger bogiger Umriss, dadurch durchscheinend ohne Nähte. s = halbe Breite */
function puff(c, x, y, s, t = 0, lw = 5, fill = STAUB) {
  const P = BUCKEL.map(([a, b], i) => [x + s * (a + .03 * Math.sin(t * 2.2 + i * 1.7)) * .92, y + s * (b + .03 * Math.sin(t * 1.9 + i * 2.3)) * .92]);
  c.beginPath(); c.moveTo(...P[0]);
  for (let i = 1; i < 6; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], nx = (by - ay) * .62, ny = -(bx - ax) * .62; c.bezierCurveTo(ax + nx, ay + ny, bx + nx, by + ny, bx, by); }
  c.quadraticCurveTo(x, y + s * .64, ...P[0]); c.closePath(); c.fillStyle = fill; c.fill(); c.lineJoin = "round"; stroke(c, lw);
}
/** Liegende Pfefferwolke (etwa 150 breit, höchstens 90 hoch): entsteht am Nieser, sinkt, bleibt deckend liegen, schrumpft erst ganz am Ende weg */
export function pfefferwolke(c, w, t, G) {
  const alt = t - w.t0; if (alt < 0 || alt > LIEGT) return;
  const q = weich(alt / SINKT), weg = weich((LIEGT - alt) / .16), s = mix(36, 74, ease(alt / SINKT)) * mix(.2, 1, weg), x = w.x, y = mix(w.y, G - s * .49, q), a = .96 * clamp(weg * 4);
  c.save(); c.globalAlpha *= a; puff(c, x, y, s, t, 6);
  c.beginPath(); for (const [kx, ky, k, d] of [[-.34, .04, .19, 1], [.32, .06, .22, -1]]) for (let i = 0; i < 9; i++) { const v = i * .55 + t * .8 * d, e = k * s * (1 - i / 11); c[i ? "lineTo" : "moveTo"](x + kx * s + Math.cos(v * d) * e, y + ky * s + Math.sin(v * d) * e); }
  c.strokeStyle = "#a597a3"; c.lineWidth = 4; c.lineCap = "round"; c.stroke();
  c.globalAlpha = Math.min(1, a * 1.5); const L = [];
  for (let i = 0; i < 15; i++) L.push([x + (hash(i + 3) - .5) * s * 1.5 + Math.sin(t * 2 + i) * 3, y + (hash(i + 40) - .45) * s * .8 + Math.cos(t * 1.7 + i) * 3, 8 + hash(i) * 4]);
  koerner(c, L); c.restore();
}
function muehle(c, x, y, s, w, dreh) {   // Pfeffermühle: Holzleib, Metallkopf mit Kurbel; Auslass unten
  c.save(); c.translate(x, y); c.rotate(w); c.lineJoin = c.lineCap = "round"; const lw = s * .08, kx = Math.cos(dreh) * s * .62, ky = -s * .98 - Math.sin(dreh) * s * .07;
  const leib = () => { c.beginPath(); c.moveTo(-s * .46, s * .78); c.bezierCurveTo(-s * .5, s * .34, -s * .24, s * .3, -s * .28, 0); c.lineTo(-s * .4, -s * .3); c.lineTo(s * .4, -s * .3); c.lineTo(s * .28, 0); c.bezierCurveTo(s * .24, s * .3, s * .5, s * .34, s * .46, s * .78); c.closePath(); };
  const fuss = () => { c.beginPath(); c.roundRect(-s * .52, s * .74, s * 1.04, s * .24, s * .08); }, kappe = () => { c.beginPath(); c.moveTo(-s * .46, -s * .28); c.bezierCurveTo(-s * .5, -s * .98, s * .5, -s * .98, s * .46, -s * .28); c.closePath(); };
  const kurbel = () => { c.beginPath(); c.moveTo(0, -s * .76); c.lineTo(0, -s * .98); c.lineTo(kx, ky); }, griff = () => circ(c, kx, ky - s * .1, s * .16);
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.4; for (const f of [leib, fuss, kappe, griff]) { f(); c.stroke(); } kurbel(); c.lineWidth = lw * 5; c.stroke();
  kurbel(); c.strokeStyle = INK; c.lineWidth = lw * 3; c.stroke(); c.strokeStyle = "#dfe7f6"; c.lineWidth = lw * 1.2; c.stroke();
  griff(); c.fillStyle = ROT; c.fill(); stroke(c, lw);
  leib(); c.fillStyle = "#c9743a"; c.fill(); stroke(c, lw); fuss(); c.fillStyle = "#cfd8ea"; c.fill(); stroke(c, lw); kappe(); c.fillStyle = "#cfd8ea"; c.fill(); stroke(c, lw);
  c.beginPath(); c.moveTo(-s * .28, s * .6); c.quadraticCurveTo(-s * .28, s * .38, -s * .12, s * .2); c.strokeStyle = "#f0b27c"; c.lineWidth = lw * 1.4; c.stroke();
  c.beginPath(); c.moveTo(-s * .24, -s * .44); c.quadraticCurveTo(-s * .2, -s * .64, 0, -s * .67); c.strokeStyle = "#fff"; c.stroke(); c.restore();
}
/** Gesicht auf dem Ball, immer aufrecht. ein 0..1: holt Luft; ein = null: niest; ein = "froh": erleichtert */
function ballGesicht(c, x, y, r, dir, ein) {
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineCap = c.lineJoin = "round";
  c.beginPath(); c.ellipse(r * .06, 0, r * .84, r * .82, 0, 0, TAU); c.fillStyle = "#fffdf6"; c.fill();
  if (ein === "froh") {
    c.fillStyle = "#ffb3ab"; for (const e of [-.5, .72]) { circ(c, e * r, r * .2, r * .15); c.fill(); }
    c.beginPath(); for (const e of [-.26, .5]) { c.moveTo((e - .2) * r, -r * .16); c.quadraticCurveTo(e * r, -r * .56, (e + .2) * r, -r * .16); } stroke(c, r * .15);
    c.beginPath(); c.moveTo(-r * .2, r * .24); c.quadraticCurveTo(r * .13, r * .32, r * .46, r * .24); c.quadraticCurveTo(r * .4, r * .7, r * .13, r * .7); c.quadraticCurveTo(-r * .14, r * .7, -r * .2, r * .24); c.closePath(); c.fillStyle = MAUL; c.fill(); stroke(c, r * .1);
    circ(c, r * .13, r * .04, r * .12); c.fillStyle = NASE; c.fill(); stroke(c, r * .08); c.restore(); return;
  }
  c.beginPath();
  if (ein != null) for (const e of [-.26, .5]) { c.moveTo((e - .2) * r, -r * .28); c.quadraticCurveTo(e * r, -r * (.28 - .3), (e + .2) * r, -r * .3); }
  else { c.moveTo(-r * .46, -r * .5); c.lineTo(-r * .08, -r * .28); c.lineTo(-r * .46, -r * .06); c.moveTo(r * .74, -r * .5); c.lineTo(r * .36, -r * .28); c.lineTo(r * .74, -r * .06); }
  stroke(c, r * .15);
  const k = ein ?? 0; c.beginPath(); c.ellipse(r * .13, r * .46, r * (ein != null ? .2 + .14 * k : .42), r * (ein != null ? .12 + .17 * k : .2), 0, 0, TAU); c.fillStyle = MAUL; c.fill(); stroke(c, r * .1);
  circ(c, r * .13, -r * (.0 + .04 * k), r * .13); c.fillStyle = NASE; c.fill(); stroke(c, r * .08);
  c.restore();
}

// ---------- Preis: über jeden Kopf gezeichnet ----------
export const PREIS = .65, HAAA = .35;
/** Zusatzbild über einem beliebigen Kopf. k 0..1 über 0,65 s: bis 0,54 "Haaa" (Luft holen), dann der Nieser; dir = Blickrichtung (Standard rechts).
 *  Eigene große Comic-Augen decken Augen, Brille und Visier ab, der Mund sitzt auch auf Bart und Kinn. */
export function preis(c, x, y, r, t, k, dir = 1) {
  const luft = clamp(k * PREIS / HAAA), raus = clamp((k * PREIS - HAAA) / (PREIS - HAAA)), niest = k * PREIS >= HAAA, lw = Math.max(2, r * .085), zitter = niest ? 0 : Math.sin(t * 38) * r * .015 * luft;
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineCap = c.lineJoin = "round";
  const auf = clamp(k * 12), nase = r * (niest ? .15 : .12 + .06 * luft), my = r * .62, ey = -r * (.02 + (niest ? 0 : .06 * luft));
  if (!niest) {   // Körner werden eingesogen
    const L = []; for (let i = 0; i < 12; i++) { const u = (t * 2.2 + hash(i)) % 1, d = r * mix(1.25, .25, u), a = -1.15 + hash(i + 9) * 2.1 + u * .5; L.push([r * .3 + Math.cos(a) * d, r * .2 + Math.sin(a) * d, r * .13 * Math.min(1, u * 5)]); } koerner(c, L);
  } else {   // Sprühstoß nach vorn
    const e = ease(raus), a = clamp((1 - raus) * 2.5); c.globalAlpha = a;
    puff(c, r * (1.0 + .75 * e), r * .52, r * (.26 + .26 * e), t, lw * .8);
    c.beginPath(); for (const s of [-1, 0, 1]) { c.moveTo(r * (.95 + e * .3), my + s * r * .24); c.lineTo(r * (1.35 + e * .9), my + s * r * (.42 + .3 * e)); } c.strokeStyle = "#fff"; c.lineWidth = lw * 1.1; c.stroke();
    const L = []; for (let i = 0; i < 15; i++) { const d = r * (.75 + (.5 + hash(i) * 1.1) * e), w = (hash(i + 20) - .5) * 1.1; L.push([Math.cos(w) * d + r * .15, my + Math.sin(w) * d, r * (.09 + hash(i + 3) * .07)]); } koerner(c, L); c.globalAlpha = 1;
  }
  c.translate(zitter, 0); c.scale(auf, auf);
  // zugekniffene Augen auf hellen Lidern
  c.beginPath(); for (const s of [-1, 1]) { const ex = r * (.14 + s * .34); c.moveTo(ex + r * .31, ey); c.ellipse(ex, ey, r * .31, r * .29, 0, 0, TAU); }
  c.lineWidth = lw * 1.7; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#fffaf0"; c.fill();
  c.beginPath();
  for (const s of [-1, 1]) { const ex = r * (.14 + s * .34); if (niest) { c.moveTo(ex + s * r * .17, ey - r * .15); c.lineTo(ex - s * r * .12, ey); c.lineTo(ex + s * r * .17, ey + r * .15); } else { c.moveTo(ex - r * .17, ey - r * .04); c.quadraticCurveTo(ex, ey + r * .16, ex + r * .17, ey - r * .04); } }
  stroke(c, lw * 1.05);
  if (!niest) { c.beginPath(); for (const s of [-1, 1]) { const ex = r * (.14 + s * .34); c.moveTo(ex - s * r * .16, ey - r * (.38 + .12 * luft)); c.lineTo(ex + s * r * .16, ey - r * .34); } stroke(c, lw * 1.1); }
  // Mund: erst wird er groß und rund, dann breit
  const mw = r * (niest ? .38 : .12 + .16 * luft), mh = r * (niest ? .22 : .1 + .17 * luft);
  c.beginPath(); c.ellipse(r * .14, my, mw, mh, 0, 0, TAU); c.lineWidth = lw * 1.6; c.strokeStyle = INK; c.stroke(); c.fillStyle = MAUL; c.fill();
  c.beginPath(); c.ellipse(r * .14, my + mh * .5, mw * .6, mh * .36, 0, 0, TAU); c.fillStyle = ZUNGE; c.fill();
  // rote Pfeffernase
  circ(c, r * .14, r * .22, nase); c.fillStyle = NASE; c.fill(); stroke(c, lw * .8); circ(c, r * .14 - nase * .35, r * .22 - nase * .35, nase * .24); c.fillStyle = "#fff"; c.fill();
  c.restore();
}
/** Einfacher grauer Verteidiger; p: Fortschritt des Preises oder null */
function grau(c, x, y, r, dir, t, p) {
  const lw = r * .085, w = p == null ? 0 : p < .54 ? -.3 * weich(p / .5) : .3 * (1 - phase(p, .7, 1)); c.save(); c.translate(x, y); c.rotate(w * dir); c.lineCap = "round";
  circ(c, 0, 0, r + lw * 1.4); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, r - lw * .5); c.fillStyle = "#b4bccb"; c.fill(); stroke(c, lw);
  if (p == null) { for (const s of [-1, 1]) { const e = r * (dir * .14 + s * .27); c.beginPath(); c.ellipse(e, -r * .02, r * .2, r * .24, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * .6); circ(c, e + dir * r * .07, r * .02, r * .1); c.fillStyle = INK; c.fill(); } c.beginPath(); c.ellipse(dir * r * .14, r * .45, r * .1, r * .12, 0, 0, TAU); c.fillStyle = MAUL; c.fill(); stroke(c, lw * .7); }
  else preis(c, 0, 0, r, t, p, dir);
  c.restore();
}

// ---------- Super: Hatschi! ----------
/** Spur und Ball zur Zeit t (auch für das Spiel brauchbar): Vorwarnung beim Luftholen, Staubstoß beim Satz */
export function ballBild(c, B, t, dir) {
  c.save(); c.lineCap = c.lineJoin = "round";
  if (B.phase === "luft") {
    const k = weich(B.q / .8), R = 24 * (1 + .7 * k), L = [];
    c.beginPath(); for (let i = 0; i < 3; i++) { const u = (B.q * 1.6 + i / 3) % 1, d = mix(92, 44, u), w = .5 * Math.min(1, u * 3); for (const a of [-.95, 0, .95]) { if ((i + (a > 0 ? 1 : 0)) % 2) continue; const m = a; c.moveTo(B.x + dir * Math.cos(m - w * .5) * d, B.y + Math.sin(m - w * .5) * d); c.arc(B.x, B.y, d, dir > 0 ? m - w * .5 : Math.PI - m + w * .5, dir > 0 ? m + w * .5 : Math.PI - m - w * .5, dir < 0); } }
    c.strokeStyle = "#fff"; c.lineWidth = 5; c.globalAlpha = Math.min(1, B.q * 5) * .9; c.stroke(); c.globalAlpha = 1;
    for (let i = 0; i < 18; i++) { const u = (B.q * 1.5 + hash(i)) % 1, a = hash(i + 30) * TAU + u * 1.6, d = mix(100, 28, u * u); L.push([B.x + Math.cos(a) * d, B.y + Math.sin(a) * d * .85, 9 * Math.min(1, u * 4)]); }
    koerner(c, L); drawBall(c, "klassik", B.x, B.y, R, 0); ballGesicht(c, B.x, B.y, R, dir, k);
  } else if (B.phase !== "tor") {
    const L = Math.min(300, Math.hypot(B.x - B.vx, B.y - B.vy)), a = Math.atan2(B.y - B.vy, B.x - B.vx), blass = B.phase === "satz" ? 1 - .5 * B.q : 1;
    if (L > 20) {
      c.save(); c.translate(B.x, B.y); c.rotate(a); c.globalAlpha = blass;
      // Rückstoß: Staubballen, hinten groß, zum Ball hin kleiner, dazu Tempostriche
      c.beginPath(); for (const [v, l] of [[-17, .5], [0, .8], [17, .42]]) { c.moveTo(-30, v); c.lineTo(-30 - Math.max(0, L - 40) * l, v * 1.3); } c.strokeStyle = "#fff"; c.lineWidth = 6; c.stroke();
      for (const [u, q] of [[.95, 38], [.72, 31], [.52, 24], [.34, 17]]) if (L * u > 42) puff(c, -L * u, 0, q, t * 3 + u * 9, 4.5);
      const K = []; for (let i = 0; i < 21; i++) { const u = hash(i + 7); K.push([-26 - u * L * .95, (hash(i + 90) - .5) * (30 + 62 * u), 7 + hash(i) * 5]); } koerner(c, K); c.restore();
    }
    drawBall(c, "klassik", B.x, B.y, 24, 0); ballGesicht(c, B.x, B.y, 24, dir, null);
  } else { const R = 24 * (1 + .35 * feder(B.q / .3)); drawBall(c, "klassik", B.x, B.y, R, 0); ballGesicht(c, B.x, B.y, R, dir, B.q < .06 ? null : "froh"); }   // erleichtert
  c.restore();
}
const X0 = 550, Y0 = 520;
function superBild(c, k, Fd) {
  const { W, G, dir } = Fd, F1 = { ...Fd, dir: 1 }; c.save(); if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
  c.lineCap = c.lineJoin = "round";
  const t = k * DAUER, B = bahn(t, X0, Y0, F1), tor = B.phase === "tor";
  const schatten = (x, y, r) => { c.fillStyle = "rgba(6,30,24,.28)"; c.beginPath(); c.ellipse(x, G + 2, r * clamp(1 - (G - y) / 700, .4, 1), r * .16, 0, 0, TAU); c.fill(); };
  // Verteidiger: läuft heran, springt über den luftholenden Ball und landet in der liegenden Wolke
  let vx = 1350 - 110 * weich((t - .35) / .5), vy = G - 54, p = null;
  if (t > .9) { const q = clamp((t - .9) / .6); vx = mix(1240, 912, q); vy -= 200 * 4 * q * (1 - q); }
  if (t > 1.5) { p = Math.min(1, (t - 1.5) / PREIS); const q = clamp((t - 1.5 - HAAA) / .3); vx += 110 * q; vy -= 62 * 4 * q * (1 - q); if (p >= 1) p = null; }
  schatten(410, G - 54, 52); schatten(vx, vy, 52); schatten(B.x, B.y, 26);
  for (const w of wolken(X0, Y0, F1)) pfefferwolke(c, w, t, G);
  const jubel = tor ? Math.abs(Math.sin(B.q * 9)) * 30 : 0;
  kopf(c, 410, G - 54 - jubel, 54, { dir: 1, look: 0, mood: tor ? "happy" : t < LUFT + .14 ? "angry" : "", t });
  grau(c, vx, vy, 54, -1, t, p);
  if (t < .62) {   // Mühle über ihrer Mütze, Auslass zum Ball
    const g = 1 - weich((t - .5) / .12), mx = 468, my = 428, w = -1.0 + Math.sin(t * 40) * .03; if (g > .02) muehle(c, mx, my, 60 * g, w, t * 22);
    if (t < LUFT + .04) { const L = []; for (let i = 0; i < 14; i++) { const u = (t * 5 + hash(i)) % 1, v = hash(i + 9) - .5; L.push([mix(524, 552, u) + v * 40, mix(452, 500, u) - v * 26, 9]); } koerner(c, L); }
  }
  if (tor) {   // letzter Nieser im Netz
    const q = B.q, zx = B.x - 84, zy = G - 74; c.globalAlpha = clamp((.44 - q) / .05); puff(c, zx, zy, 40 + ease(q / .25) * 60, t, 6);
    const L = []; for (let i = 0; i < 18; i++) { const a = -Math.PI * hash(i), d = (70 + hash(i + 5) * 70) * ease(q / .35); L.push([zx + Math.cos(a) * d * .85, zy + Math.sin(a) * d, 10]); } koerner(c, L); c.globalAlpha = 1;
    B.x = mix(B.x, zx, ease(q / .22)); B.y = mix(B.y, zy + 8, weich(q / .22));   // prallt vom Netz zurück und bleibt vor der Wolke liegen
    for (let i = 0; i < 4; i++) { const a = Math.PI * (.6 + i * .17), d = 70 + ease(q / .35) * 72; star(c, zx + Math.cos(a) * d, zy - Math.sin(a) * d, 16 + i % 2 * 6, GOLD, 6); }
  }
  ballBild(c, B, t, 1);
  c.restore();
}

// ---------- Jubel ----------
function torreaktion(c, r, k, dir) {   // Soufflé: Mütze ganz platt, dann Plopp; darunter sitzt ein Spiegelei
  c.save(); c.scale(dir, 1); const t = k * 2.2, q = r * .82;
  const druck = weich(phase(k, 0, .14)) * (1 - phase(k, .18, .24)), auf = feder(phase(k, .2, .5)), ab = k > .46 && k < .88, los = phase(k, .46, .88), land = k >= .88 ? 1 - feder(phase(k, .88, 1)) : 0;
  const y = r * .42 - r * .34 * Math.abs(Math.sin(phase(k, .22, .92) * TAU));
  c.save(); c.translate(0, y + q); c.scale(1 + druck * .14, 1 - druck * .2); c.translate(0, -q);
  kopf(c, 0, 0, q, { dir: 1, look: ab ? -1.3 : 0, mood: ab ? "" : "happy", t, ohneHut: ab, zopf: ab ? "happy" : druck > .3 ? "" : undefined, hut: { platt: druck + land * .6, stiel: k < .46 ? .62 * auf : 0 } });
  c.restore();
  if (ab) { const h = Math.sin(los * Math.PI); c.save(); c.translate(h * r * .1, y - h * r * 1.15); c.rotate(Math.sin(los * TAU) * .28); const lw = q * .085, H = { platt: .1 }; c.lineJoin = "round"; c.strokeStyle = "#fff"; c.lineWidth = lw * 2.8; haubePfad(c, haube(q, H), q); c.stroke(); bund(c, q); c.stroke(); hut(c, q, lw, H, "happy", t); c.restore(); }
  if (k > .2 && k < .46) { const e = phase(k, .2, .42); c.lineCap = "round"; c.beginPath(); for (const s of [-1, 1]) for (const a of [.35, .8]) { const d = r * (1.15 + e * .5); c.moveTo(s * Math.sin(a) * d, y - r * .9 - Math.cos(a) * d * .7); c.lineTo(s * Math.sin(a) * (d + r * .26), y - r * .9 - Math.cos(a) * (d + r * .26) * .7); } c.lineWidth = r * .17; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * .08; c.strokeStyle = GOLD; c.stroke(); }
  if (k >= .86) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) star(c, s * r * (1.4 - i * .12), -r * (1.0 + i * .8), r * (.23 - i * .04) * ease((k - .86) / .1), GOLD, r * .08);
  c.restore();
}
function glocke(c, x, y, R, w) {   // Servierglocke, Ursprung Mitte Unterkante
  c.save(); c.translate(x, y); c.rotate(w); const lw = R * .07, dom = () => { c.beginPath(); c.moveTo(-R, 0); c.bezierCurveTo(-R, -R * 1.2, R, -R * 1.2, R, 0); c.closePath(); }, rand = () => { c.beginPath(); c.roundRect(-R * 1.08, -R * .06, R * 2.16, R * .16, R * .08); }, knauf = () => circ(c, 0, -R * 1.0, R * .13);
  for (const f of [dom, rand, knauf]) { f(); c.lineWidth = lw * 3.2; c.strokeStyle = "#fff"; c.stroke(); }
  const g = c.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, "#aebbd6"); g.addColorStop(.3, "#f4f8ff"); g.addColorStop(.65, "#b9c6de"); g.addColorStop(1, "#6f7fa6");
  knauf(); c.fillStyle = GOLD; c.fill(); stroke(c, lw); dom(); c.fillStyle = g; c.fill(); stroke(c, lw);
  c.beginPath(); c.moveTo(-R * .72, -R * .2); c.quadraticCurveTo(-R * .66, -R * .62, -R * .32, -R * .74); c.strokeStyle = "#fff"; c.lineWidth = lw * 1.4; c.lineCap = "round"; c.stroke(); rand(); c.fillStyle = "#dfe7f6"; c.fill(); stroke(c, lw); c.restore();
}
function meister(c, r, k, dir) {   // Serviert sich selbst: Augen unter der Glocke, dann stemmt das Soufflé sie hoch, drei Sterne mit je einem Ruck
  c.save(); c.scale(dir, 1); const t = k * 3, q = r * 1.06, hy = r * .56, py = hy + q * 1.17;
  const auf = weich((k - .22) / .28), steig = feder(phase(k, .32, .62)), weg = phase(k, .6, .84), voll = feder(phase(k, .6, .84)), stiel = .72 * steig, STERN = [.62, .74, .86];
  let ruck = 0; for (const s of STERN) ruck += Math.sin(phase(k, s, s + .1) * Math.PI);
  c.save(); c.globalAlpha = auf * .5; c.fillStyle = GOLD; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .15, R = r * 3; c.moveTo(0, -r * .3); c.lineTo(Math.cos(a) * R, -r * .3 + Math.sin(a) * R); c.lineTo(Math.cos(a + .22) * R, -r * .3 + Math.sin(a + .22) * R); c.closePath(); } c.fill(); c.restore();
  c.beginPath(); c.ellipse(0, py, r * 1.85, r * .3, 0, 0, TAU); c.lineWidth = r * .24; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#c3cee4"; c.fill(); stroke(c, r * .08); c.beginPath(); c.ellipse(0, py - r * .04, r * 1.4, r * .17, 0, 0, TAU); c.fillStyle = "#eef3fc"; c.fill();
  const lug = weich((k - .05) / .06) * (1 - weich((k - .2) / .05)), kopfoben = hy - q * (1.36 + stiel * 1.1), gy = mix(py - r * .02, kopfoben, auf) - r * .2 * ruck;
  if (auf <= .02) {   // sie lugt durch den Spalt, die Schotenspitzen schauen heraus
    c.save(); c.translate(0, py - r * .34); c.lineJoin = "round"; for (const s of [-1, 1]) { const p = [1.0, .1, 1.7, .5, 1.86, -.2]; schote(c, r * .84, p, s); c.lineWidth = r * .24; c.strokeStyle = "#fff"; c.stroke(); zopf(c, r * .84, p, s, r * .07); } c.restore();
    c.beginPath(); c.ellipse(0, py - r * .22, r * 1.36, r * .55, 0, 0, TAU); c.fillStyle = "#1b1440"; c.fill();
    const blick = Math.sin(k * 45) * r * .08; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * .29, py - r * .32, r * .24, r * .27, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); circ(c, s * r * .29 + blick, py - r * .3, r * .12); c.fillStyle = INK; c.fill(); }
  } else {   // unter der Glocke noch geduckt, wächst mit ihr hoch
    const hoch = mix(.42, 1, auf); c.save(); c.translate(0, py); c.scale(mix(.85, 1, auf), hoch); c.translate(0, -py);
    kopf(c, 0, hy - r * .12 * ruck, q, { dir: 1, look: 0, mood: k > .5 ? "happy" : "", t, zopf: "happy", hut: { stiel, platt: .34 * (1 - voll), b: mix(.8, 1.06, voll) } }); c.restore();
  }
  if (weg < 1) { c.save(); c.translate(r * 2.1 * weg, gy - r * .74 * lug - r * (2.2 * weg - 1.0 * weg * weg)); c.scale(1 - .35 * weg, 1 - .35 * weg); glocke(c, 0, 0, r * mix(1.6, 1.0, auf), (k < .06 ? Math.sin(k * 90) * .04 : 0) + auf * (1 - weg) * Math.sin(t * 5) * .06 + weg * 1.5); c.restore(); }
  [[-1.76, -.74], [1.76, -.74], [0, -2.95]].forEach(([sx, sy], i) => { const s = feder(phase(k, STERN[i], STERN[i] + .15)); if (s <= 0) return; c.save(); c.translate(sx * r, sy * r); c.rotate((1 - s) * 1.2 + sx * .1); const S = r * (i > 1 ? .4 : .5) * s; star(c, 0, 0, S * 1.05, "#fff", r * .32); star(c, 0, 0, S, GOLD, r * .12); c.restore(); });
  c.restore();
}

export default {
  id: "koechin", name: "Pia Prise", superName: "Hatschi!",
  idee: "Eine Köchin mit Chilischoten als Zöpfen und einer Mütze, die wie ein Soufflé aufgeht: Sie pfeffert den Ball, bis er sich selbst ins Tor niest.",
  regel: "Der Ball holt 0,28 s Luft (schwillt an, Körner und Ton als Vorwarnung) und niest sich in 0,22 s 330 px nach vorn, zweimal; der dritte Nieser schießt mit 1400 px/s (etwa 1,7 s; näher als 400 px am Tor sofort). Wo er losspringt, liegt 1,8 s lang eine überspringbare Pfefferwolke, höchstens zwei.",
  abwehr: "Ball berühren, am leichtesten beim Luftholen. Wer blockt oder in eine Wolke läuft, niest (einmal je Super): 0,35 s halbes Tempo ohne Sprung, dann ein Hüpfer 110 px zurück.",
  kopf, super: superBild, torreaktion, meister, bahn, preis,
};
