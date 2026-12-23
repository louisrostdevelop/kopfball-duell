// Sterneköchin, Fassung b: Pia Prise. Der Kochhut benimmt sich wie ein Soufflé (geht auf, fällt zusammen),
// die Zöpfe sind Chilischoten. Super: ein Ball mit Pfeffer in der Nase, der sich ins Tor niest.
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead, headClip, star } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = k => 1 - (1 - clamp(k)) ** 3, weich = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const F = { skin: "#f2b98c", hair: "#e2342b" }, GRUEN = "#35b35a", TUCH = "#ffc22e", HUT = "#fffaf0", STAUB = "#eee6da";
const KORN = ["#33241c", "#33241c", "#d8402c", "#6b4a2e"];

/** Vereinigung von Kreisen als eine Form: weißer Rand, Kontur, Fläche */
function ballen(c, K, fill, lw, white) {
  const pfad = () => { c.beginPath(); for (const [x, y, q] of K) { c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } };
  c.lineJoin = "round"; pfad();
  if (white) { c.lineWidth = lw * 3.8; c.strokeStyle = "#fff"; c.stroke(); }
  c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = fill; c.fill();
  return pfad;
}

// ---------- Kopf ----------
// Hut in Einheiten von r, dir = 1 (Rückseite links); Ursprung = Oberkante des Bundes. [x, y, Radius]
const HUT_AUF = [[-.72, -.16, .32], [-.44, -.44, .36], [.08, -.55, .38], [.52, -.37, .35], [.76, -.1, .27], [0, -.2, .46]];
const HUT_ZU = [[-1.08, .44, .26], [-.96, .08, .31], [-.46, -.14, .3], [.1, -.12, .24], [.48, -.05, .19], [-.1, -.02, .3]];
const zopfWinkel = { "": .86, happy: -.42, sad: 1.38, angry: -1.0 };

function zopf(c, x, y, r, s, lw, m, t, o) {
  const wack = Math.sin(t * (m === "happy" ? 9 : m === "angry" ? 14 : 3) + s) * (m === "happy" ? .16 : m === "sad" ? .03 : .06);
  c.save(); c.translate(x + s * r * .93, y + r * (m === "angry" ? -.12 : m === "happy" ? .12 : .02)); c.scale(s * .84, .84); c.rotate((o.zopf ?? zopfWinkel[m] ?? 0) + wack);
  const schote = () => { c.beginPath(); c.moveTo(r * .1, -r * .2); c.bezierCurveTo(r * .34, -r * .27, r * .56, -r * .12, r * .7, -r * .2); c.quadraticCurveTo(r * .84, -r * .28, r * .9, -r * .46); c.bezierCurveTo(r * 1.06, -r * .1, r * .84, r * .2, r * .56, r * .24); c.quadraticCurveTo(r * .3, r * .28, r * .1, r * .2); c.closePath(); };
  const kelch = () => { c.beginPath(); c.moveTo(-r * .16, -r * .09); c.lineTo(r * .02, -r * .1); c.quadraticCurveTo(r * .06, -r * .25, r * .2, -r * .27); c.lineTo(r * .36, -r * .17); c.lineTo(r * .28, -r * .06); c.lineTo(r * .42, r * .03); c.lineTo(r * .28, r * .1); c.lineTo(r * .34, r * .23); c.lineTo(r * .18, r * .26); c.quadraticCurveTo(r * .06, r * .24, r * .02, r * .1); c.lineTo(-r * .16, r * .09); c.closePath(); };
  for (const f of [schote, kelch]) { f(); c.lineWidth = lw * 3.8; c.strokeStyle = "#fff"; c.stroke(); }
  schote(); const g = c.createLinearGradient(0, -r * .3, 0, r * .35); g.addColorStop(0, "#ff5a3c"); g.addColorStop(1, "#c01d22"); c.fillStyle = g; c.fill(); stroke(c, lw);
  c.beginPath(); c.moveTo(r * .48, -r * .06); c.quadraticCurveTo(r * .68, -r * .03, r * .8, -r * .16); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = lw * .75; c.stroke();
  kelch(); c.fillStyle = GRUEN; c.fill(); stroke(c, lw);
  c.restore();
}
function dampf(c, x, y, r, t) {   // zwei Dampfwölkchen aus den Zöpfen, steigen ruhig auf
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
    const k = (t * .9 + i * .5 + (s > 0 ? .2 : 0)) % 1, q = r * (.09 + k * .1);
    c.globalAlpha = clamp((1 - k) * 2); ballen(c, [[x + s * r * (1.36 + k * .1), y - r * (.86 + k * .4), q], [x + s * r * (1.36 + k * .1) + q * .9, y - r * (.82 + k * .4), q * .75]], "#fff", r * .035);
  }
  c.globalAlpha = 1;
}
function ei(c, x, y, r, lw) {   // was unter dem Hut steckt
  c.save(); c.translate(x, y - r * .93); c.beginPath();
  c.moveTo(-r * .62, r * .02); c.bezierCurveTo(-r * .7, -r * .3, -r * .3, -r * .16, -r * .15, -r * .22); c.bezierCurveTo(r * .1, -r * .34, r * .3, -r * .14, r * .5, -r * .16); c.bezierCurveTo(r * .82, -r * .1, r * .66, r * .2, r * .52, r * .3); c.bezierCurveTo(r * .4, r * .42, r * .36, r * .1, r * .12, r * .14); c.bezierCurveTo(-r * .1, r * .2, -r * .5, r * .3, -r * .62, r * .02); c.closePath();
  c.lineWidth = lw * 3.6; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#fff"; c.fill(); stroke(c, lw);
  c.beginPath(); c.ellipse(0, -r * .12, r * .27, r * .22, 0, 0, TAU); c.fillStyle = "#ffb01f"; c.fill(); stroke(c, lw);
  c.beginPath(); c.ellipse(-r * .08, -r * .2, r * .08, r * .05, -.4, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.restore();
}
/** Hut mit Ursprung Kopfmitte. auf: 0 zusammengefallen .. 1 voll; hoch: Streckung nach oben */
function hut(c, r, lw, auf, hoch, t, m, weiss = true) {
  c.save(); c.lineCap = c.lineJoin = "round";
  const atmet = Math.sin(t * (m === "angry" ? 12 : m === "happy" ? 8 : 2.4)) * (m === "sad" ? .01 : .03);
  const K = HUT_AUF.map((a, i) => { const b = HUT_ZU[i], hy = (hoch + atmet); return [mix(b[0], a[0] * (1 - atmet), auf) * r, (-.86 + mix(b[1], a[1] * hy, auf)) * r, mix(b[2], a[2], auf) * r]; });
  // gestreckter Hut: Bauch zwischen Bund und Haube füllen
  if (hoch > 1.4) for (let j = 1; j < 6; j++) K.push([Math.sin(j * 2.4) * r * .1, (-.95 - (hoch - 1) * .55 * j / 5) * r, r * .6]);
  const bund = () => { c.beginPath(); c.moveTo(-r * .8, -r * .5); c.quadraticCurveTo(0, -r * .84, r * .8, -r * .5); c.lineTo(r * .7, -r * 1.0); c.quadraticCurveTo(0, -r * 1.2, -r * .7, -r * 1.0); c.closePath(); };
  if (weiss) { c.save(); c.beginPath(); c.rect(-r * 5, -r * 9, r * 10, r * 14); c.arc(0, 0, r, 0, TAU); c.clip("evenodd"); bund(); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); ballen(c, K, HUT, lw, true); c.restore(); }
  const g = c.createLinearGradient(-r * .5, -r * 2, r * .6, -r * .8); g.addColorStop(0, "#fff"); g.addColorStop(.55, HUT); g.addColorStop(1, "#f3dcb8");
  const pfad = ballen(c, K, g, lw);
  c.save(); pfad(); c.clip();   // Falten und Schatten
  c.strokeStyle = "#d9bd97"; c.lineWidth = lw * .8;
  for (const [a, b] of [[-.36, -.62], [-.02, -.12], [.32, .46]]) { c.beginPath(); c.moveTo(a * r, -r * .98); c.quadraticCurveTo(a * r, -r * (1.05 + .15 * auf), b * r, -r * (1.12 + .3 * auf * Math.min(hoch, 2))); c.stroke(); }
  const L = K[4]; c.fillStyle = "rgba(196,140,86,.22)"; circ(c, L[0] + L[2] * .5, L[1] + L[2] * .5, L[2]); c.fill();
  c.restore();
  const h = K[1]; c.beginPath(); c.arc(h[0], h[1], h[2] * .62, Math.PI * 1.05, Math.PI * 1.55); c.strokeStyle = "#fff"; c.lineWidth = lw * 1.1; c.stroke();
  bund(); const b = c.createLinearGradient(-r * .8, 0, r * .8, 0); b.addColorStop(0, "#fff"); b.addColorStop(.65, HUT); b.addColorStop(1, "#eccfa6"); c.fillStyle = b; c.fill(); stroke(c, lw);
  star(c, r * .16, -r * .86, r * .19, TUCH, lw * .9);
  c.restore();
}
function mund(c, _c, x, y, r, dir, lw, o, P) {
  const mx = P.fx, my = y + r * .44, m = P.mood; c.save(); c.translate(mx, my); c.scale(dir, 1); c.beginPath();
  const zunge = (a, b, q, w) => { c.beginPath(); c.ellipse(a, b, q, q * .8, w, 0, TAU); c.fillStyle = "#ff6f86"; c.fill(); };
  if (m === "happy") {
    const maul = () => { c.beginPath(); c.moveTo(-r * .38, -r * .1); c.quadraticCurveTo(0, r * .02, r * .38, -r * .1); c.bezierCurveTo(r * .36, r * .5, -r * .36, r * .5, -r * .38, -r * .1); c.closePath(); };
    maul(); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); maul(); c.clip(); zunge(r * .04, r * .3, r * .22, 0); c.fillStyle = "#fff"; c.fillRect(-r * .4, -r * .12, r * .8, r * .13); c.restore(); maul(); stroke(c, lw * .85);
  } else if (m === "sad") {
    c.moveTo(-r * .24, r * .13); c.bezierCurveTo(-r * .15, -r * .1, -r * .05, r * .1, 0, 0); c.bezierCurveTo(r * .06, -r * .08, r * .18, -r * .06, r * .24, r * .13); stroke(c, lw);
    c.beginPath(); c.moveTo(-r * .08, r * .2); c.lineTo(r * .08, r * .2); stroke(c, lw * .7);
  } else if (m === "angry") {
    c.moveTo(-r * .3, r * .15); c.quadraticCurveTo(-r * .28, -r * .1, 0, -r * .09); c.quadraticCurveTo(r * .28, -r * .1, r * .3, r * .15); c.quadraticCurveTo(0, r * .06, -r * .3, r * .15); c.closePath(); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * .85);
    c.beginPath(); for (const a of [-.13, .02, .16]) { c.moveTo(a * r, -r * .06); c.lineTo(a * r, r * .06); } stroke(c, lw * .45);
  } else {   // schmeckt ab: schiefes Grinsen, Zunge im Mundwinkel
    c.save(); c.translate(r * .22, -r * .0); c.rotate(-.5); c.beginPath(); c.moveTo(-r * .11, 0); c.lineTo(-r * .1, -r * .1); c.arc(0, -r * .12, r * .1, Math.PI, 0); c.lineTo(r * .11, 0); c.closePath(); c.fillStyle = "#ff6f86"; c.fill(); stroke(c, lw * .7); c.restore();
    c.beginPath(); c.moveTo(-r * .24, 0); c.quadraticCurveTo(r * .04, r * .22, r * .34, -r * .07); stroke(c, lw);
  }
  c.restore();
}
const STIL = {
  back(c, _c, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0;
    for (const s of [-1, 1]) zopf(c, x, y, r, s, lw, m, t, o);
    if (m === "angry") dampf(c, x, y, r, t);
  },
  face: {
    brow: "none", eyeS: 1.2, eyeGap: 1.06, mouth: mund, blushCol: "#ff5a5a",
    under(c, _c, x, y, r, dir, lw, o, P) {
      headClip(c, x, y, r, lw);
      if (P.mood === "angry") { const g = c.createLinearGradient(0, y + r, 0, y - r * .5); g.addColorStop(0, "rgba(238,42,28,.95)"); g.addColorStop(.6, "rgba(245,70,40,.6)"); g.addColorStop(1, "rgba(255,90,50,.15)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
      c.restore();
    },
  },
  front(c, _c, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0; c.save(); c.translate(x, y); c.scale(dir, 1);
    // Haaransatz an den Schläfen und Strähne
    headClip(c, 0, 0, r, lw * .9);
    const haar = () => { c.beginPath(); c.moveTo(-r * 1.1, -r); c.lineTo(-r * 1.1, r * .3); c.quadraticCurveTo(-r * .74, r * .02, -r * .72, -r * .3); c.quadraticCurveTo(-r * .32, -r * .42, -r * .1, -r * .56); c.quadraticCurveTo(r * .3, -r * .46, r * .82, -r * .36); c.quadraticCurveTo(r * .86, -r * .1, r * 1.1, r * .1); c.lineTo(r * 1.1, -r); c.closePath(); };
    haar(); c.fillStyle = F.hair; c.fill(); stroke(c, lw * .85);
    c.beginPath(); c.moveTo(-r * .86, -r * .3); c.quadraticCurveTo(-r * .84, -r * .1, -r * .92, r * .04); c.strokeStyle = "#ff8a63"; c.lineWidth = lw * .6; c.stroke();
    c.restore();
    // Nase mit Mehltupfer
    const fx = r * .14; c.beginPath(); c.ellipse(fx + r * .05, r * .2, r * .13, r * .1, 0, 0, TAU); c.fillStyle = m === "angry" ? "#ff8f6b" : shade(F.skin, -.08); c.fill(); stroke(c, lw * .6);
    c.beginPath(); c.ellipse(fx + r * .02, r * .165, r * .07, r * .045, -.3, 0, TAU); c.fillStyle = "#fff"; c.fill();
    // Mehl auf der Wange
    c.fillStyle = "#fff"; c.globalAlpha = .92; c.beginPath(); c.ellipse(-r * .52, r * .36, r * .13, r * .07, -.5, 0, TAU); c.fill(); circ(c, -r * .4, r * .5, r * .035); c.fill(); circ(c, -r * .64, r * .5, r * .03); c.fill(); c.globalAlpha = 1;
    // Brauen: links gelassen, rechts kritisch hochgezogen
    const B = { "": [[-.36, -.34, -.1, .04], [.42, -.4, -.12, -.09]], happy: [[-.36, -.36, .02, -.08], [.42, -.38, .02, -.08]], sad: [[-.36, -.33, -.3, -.02], [.42, -.33, .3, -.02]], angry: [[-.32, -.24, .36, .02], [.38, -.24, -.36, .02]] }[m] || [];
    for (const [bx, by, w, bg] of B) { c.save(); c.translate((bx + .1) * r * .92 + (bx > 0 ? r * .04 : 0), by * r); c.rotate(w); c.beginPath(); c.moveTo(-r * .19, 0); c.quadraticCurveTo(0, bg * r * 1.6, r * .19, 0); stroke(c, lw * 2.1); c.strokeStyle = "#a81c1f"; c.lineWidth = lw * 1.05; c.stroke(); c.restore(); }
    if (m === "sad") { const k = (t * .5) % 1; c.beginPath(); const ty = r * (.2 + k * .3); c.moveTo(-r * .3, ty - r * .16); c.quadraticCurveTo(-r * .16, ty + r * .1, -r * .3, ty + r * .1); c.quadraticCurveTo(-r * .44, ty + r * .1, -r * .3, ty - r * .16); c.fillStyle = "#7fd4ff"; c.fill(); stroke(c, lw * .5); }
    // Halstuch
    const tuch = () => { c.beginPath(); c.moveTo(-r * .76, r * .68); c.quadraticCurveTo(0, r * 1.1, r * .76, r * .68); c.lineTo(r * .7, r * .86); c.quadraticCurveTo(0, r * 1.26, -r * .7, r * .86); c.closePath(); };
    const zip = Math.sin(t * 5) * .08;
    const zipfel = s => { c.save(); c.translate(r * .2, r * 1.0); c.rotate(s * .95 + zip); c.beginPath(); c.moveTo(-r * .06, 0); c.lineTo(-r * .15, r * .3); c.lineTo(r * .13, r * .27); c.lineTo(r * .06, 0); c.closePath(); c.restore(); };
    c.save(); c.beginPath(); c.rect(-r * 2, -r * 2, r * 4, r * 5); c.arc(0, 0, r, 0, TAU); c.clip("evenodd"); for (const f of [tuch, () => zipfel(1), () => zipfel(-1)]) { f(); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); } c.restore();
    for (const s of [1, -1]) { zipfel(s); c.fillStyle = s > 0 ? "#f0a414" : TUCH; c.fill(); stroke(c, lw * .85); }
    tuch(); c.fillStyle = TUCH; c.fill(); stroke(c, lw * .9);
    circ(c, r * .2, r * .98, r * .12); c.fillStyle = "#ffd95e"; c.fill(); stroke(c, lw * .8);
    if (o.ohneHut) ei(c, 0, 0, r, lw);
    else hut(c, r, lw, o.auf ?? (m === "sad" ? 0 : 1), o.hoch ?? (m === "angry" ? 1.28 : m === "happy" ? 1.12 : 1), t, m);
    c.restore();
  },
};
function kopf(c, x, y, r, o = {}) { drawStyledHead(c, F, STIL, x, y, r, o); }

// ---------- Requisiten ----------
function muehle(c, x, y, s, w, dreh) {   // Pfeffermühle, Auslass unten
  c.save(); c.translate(x, y); c.rotate(w); c.lineJoin = "round"; const lw = s * .085;
  const leib = () => { c.beginPath(); c.moveTo(-s * .36, s); c.bezierCurveTo(-s * .4, s * .5, -s * .14, s * .4, -s * .2, 0); c.lineTo(-s * .3, -s * .3); c.lineTo(s * .3, -s * .3); c.lineTo(s * .2, 0); c.bezierCurveTo(s * .14, s * .4, s * .4, s * .5, s * .36, s); c.closePath(); };
  const kappe = () => { c.beginPath(); c.moveTo(-s * .32, -s * .36); c.bezierCurveTo(-s * .44, -s * .95, s * .44, -s * .95, s * .32, -s * .36); c.closePath(); };
  const knauf = () => circ(c, 0, -s * .9, s * .13);
  for (const f of [leib, kappe, knauf]) { f(); c.lineWidth = lw * 3.4; c.strokeStyle = "#fff"; c.stroke(); }
  const g = c.createLinearGradient(-s * .4, 0, s * .4, 0); g.addColorStop(0, "#c9743a"); g.addColorStop(.35, "#e39a58"); g.addColorStop(1, "#7d3d1c");
  leib(); c.fillStyle = g; c.fill(); stroke(c, lw); knauf(); c.fillStyle = "#cfd8ea"; c.fill(); stroke(c, lw); kappe(); c.fillStyle = g; c.fill(); stroke(c, lw);
  c.fillStyle = "#cfd8ea"; c.beginPath(); c.rect(-s * .33, -s * .4, s * .66, s * .14); c.fill(); stroke(c, lw * .8);
  const q = Math.sin(dreh) * s * .2; c.beginPath(); c.moveTo(q, -s * .5); c.lineTo(q * .7, -s * .7); c.strokeStyle = "#ffd9a8"; c.lineWidth = lw; c.stroke();
  c.restore();
}
function koerner(c, x, y, R, n, seed, k = 0, q = 4) {
  for (let i = 0; i < n; i++) { const a = hash(seed + i) * TAU + k, d = Math.sqrt(hash(seed + i + 50)) * R; c.save(); c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * .72); c.rotate(i); c.fillStyle = KORN[i % 4]; c.fillRect(-q / 2, -q / 2, q, q * (.7 + hash(i) * .5)); c.restore(); }
}
/** Pfefferwolke um (x, y), s = halbe Breite; kringelt langsam */
function wolke(c, x, y, s, t, a = 1, seed = 1) {
  if (a <= 0 || s < 2) return; c.save(); c.globalAlpha *= a;
  const w = i => Math.sin(t * 2.2 + i * 1.7) * s * .04, K = [[-.62, .16, .36], [-.3, -.26, .42], [.26, -.34, .44], [.66, .1, .34], [.1, .2, .46], [-.25, .22, .4]].map(([a, b, q], i) => [x + a * s + w(i), y + b * s + w(i + 3), q * s]);
  const pfad = ballen(c, K, STAUB, Math.min(5, s * .08)); c.save(); pfad(); c.clip();
  c.fillStyle = "#fffdf8"; for (const j of [1, 2]) { circ(c, K[j][0] - s * .06, K[j][1] - s * .1, K[j][2] * .66); c.fill(); }
  c.fillStyle = "rgba(120,100,130,.28)"; c.beginPath(); c.ellipse(x, y + s * .66, s * .95, s * .26, 0, 0, TAU); c.fill();
  koerner(c, x, y, s * .85, 11, seed * 31, Math.sin(t + seed) * .12, Math.max(2.4, s * .09)); c.restore();
  // Kringel: Staub in Bewegung, kein Gebäck
  c.strokeStyle = "#a597a3"; c.lineWidth = Math.min(4.5, s * .06); c.lineCap = "round";
  for (const [kx, ky, q, d] of [[-.32, -.1, .2, 1], [.34, -.02, .24, -1]]) { c.beginPath(); for (let i = 0; i <= 14; i++) { const w = i / 14 * 4.6 + t * .8 * d, e = q * s * (1 - i / 17); c.lineTo(x + kx * s + Math.cos(w * d) * e, y + ky * s + Math.sin(w * d) * e); } c.stroke(); }
  for (let i = 0; i < 7; i++) { const u = (t * .35 + hash(seed + i * 3)) % 1, gx = x + (hash(seed * 7 + i) - .5) * s * 1.9, gy = y - s * (.72 + u * .5); c.globalAlpha = a * clamp((1 - u) * 2); c.fillStyle = KORN[i % 4]; const g = Math.max(2, s * .075); c.fillRect(gx, gy, g, g); }
  c.restore();
}
/** Gesicht auf dem Ball: ein = holt Luft (k 0..1), sonst niest er */
function ballGesicht(c, x, y, r, dir, ein, k) {
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineCap = c.lineJoin = "round"; if (ein) c.rotate(-.35 * k);
  c.fillStyle = "#fffdf6"; c.beginPath(); c.ellipse(r * .12, 0, r * .72, r * .7, 0, 0, TAU); c.fill();
  c.strokeStyle = INK; c.lineWidth = r * .12; c.beginPath();
  if (ein) for (const e of [-.2, .44]) { c.moveTo((e - .15) * r, -r * .22); c.quadraticCurveTo(e * r, -r * .05, (e + .15) * r, -r * .22); }
  else { c.moveTo(-r * .36, -r * .36); c.lineTo(-r * .08, -r * .2); c.lineTo(-r * .36, -r * .04); c.moveTo(r * .62, -r * .36); c.lineTo(r * .34, -r * .2); c.lineTo(r * .62, -r * .04); }
  c.stroke();
  circ(c, r * .13, r * .05, r * .17); c.fillStyle = "#ff4b3e"; c.fill(); c.lineWidth = r * .08; c.stroke();
  c.beginPath(); c.ellipse(r * .13, r * .42, r * (ein ? .12 + .08 * k : .28), r * (ein ? .1 + .14 * k : .16), 0, 0, TAU); c.fillStyle = "#7a1f2b"; c.fill(); c.lineWidth = r * .09; c.stroke();
  c.restore();
}
/** Einfacher grauer Verteidiger; art: "" | luft | hatschi */
function grau(c, x, y, r, dir, art, k = 0) {
  const lw = r * .085; c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(art === "luft" ? -.3 * k : art === "hatschi" ? .3 : 0); c.lineCap = "round";
  if (art === "luft") c.scale(1 + .1 * k, 1 + .1 * k);
  circ(c, 0, 0, r + lw * 1.4); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, r); const g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, "#dde3ee"); g.addColorStop(1, "#8f9ab0"); c.fillStyle = g; c.fill(); stroke(c, lw);
  c.beginPath();
  if (art === "hatschi") { for (const s of [-1, 1]) { const e = r * (.14 + s * .3); c.moveTo(e + s * r * .15, -r * .24); c.lineTo(e - s * r * .12, -r * .08); c.lineTo(e + s * r * .15, r * .08); } stroke(c, lw); }
  else if (art === "luft") { for (const s of [-1, 1]) { const e = r * (.14 + s * .28); c.moveTo(e - r * .15, -r * .14); c.quadraticCurveTo(e, r * .02, e + r * .15, -r * .14); } stroke(c, lw); }
  else for (const s of [-1, 1]) { const e = r * (.14 + s * .27); c.beginPath(); c.ellipse(e, -r * .06, r * .19, r * .23, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * .6); circ(c, e + r * .07, -r * .02, r * .1); c.fillStyle = INK; c.fill(); }
  if (art) { circ(c, r * .16, r * .2, r * .14); c.fillStyle = "#ff4b3e"; c.fill(); stroke(c, lw * .7); c.beginPath(); c.ellipse(r * .16, r * .56, r * (art === "luft" ? .16 : .3), r * (art === "luft" ? .2 : .19), 0, 0, TAU); c.fillStyle = "#7a1f2b"; c.fill(); stroke(c, lw * .8); }
  else { c.beginPath(); c.ellipse(r * .16, r * .42, r * .1, r * .12, 0, 0, TAU); c.fillStyle = "#7a1f2b"; c.fill(); stroke(c, lw * .7); }
  c.restore();
}

// ---------- Super: Hatschi! ----------
// Takt: 0,28 s Luft holen (35 px zurück, Ball schwillt an), Nieser = 330 px Satz in 0,22 s, zweimal; der dritte Nieser schießt aufs Tor.
const LUFT = .28, SATZ = .22, WEIT = 330, ZURUECK = 35, SCHUSS = 1400, X0 = 545, Y0 = 535;
/** Reine Funktion der Zeit: Ort relativ zum Start (vorwärts), Phase */
function bahn(t) {
  let x = 0; for (let n = 0; n < 3; n++) {
    if (t < LUFT) { const k = weich(t / LUFT); return { x: x - ZURUECK * k, dy: -10 * k, ein: true, k, n }; }
    x -= ZURUECK; t -= LUFT;
    if (n === 2) return { x: x + SCHUSS * t, dy: -10 * clamp(1 - t * 6), ein: false, k: t, n, von: x };
    if (t < SATZ) { const k = t / SATZ; return { x: x + WEIT * (1 - (1 - k) ** 1.7), dy: -10 * (1 - k), ein: false, k: t, n, von: x }; }
    x += WEIT; t -= SATZ;
  }
}
function superBild(c, k, Fd) {
  const { W, G, dir } = Fd; c.save(); if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
  c.lineCap = c.lineJoin = "round";
  const t = k * 2.19, B = bahn(t), zielX = W - 62, imTor = X0 + B.x >= zielX, tTor = 3 * LUFT + 2 * SATZ + (zielX - X0 - (2 * WEIT - 3 * ZURUECK)) / SCHUSS;
  const bx = Math.min(zielX, X0 + B.x), by = imTor ? Math.min(G - 24, Y0 + (t - tTor) ** 2 * 1500) : Y0 + B.dy;
  const schatten = (x, y, r) => { c.fillStyle = "rgba(6,30,24,.28)"; c.beginPath(); c.ellipse(x, G + 2, r * clamp(1 - (G - y) / 700, .4, 1), r * .16, 0, 0, TAU); c.fill(); };
  // Verteidiger: springt zu früh, Ball niest sich unter ihm durch, er landet in der Wolke
  let vx = 1350, vy = G - 54, art = "", ak = 0;
  if (t > .95 && t <= 1.6) { const q = (t - .95) / .65; vx = mix(1350, 1165, q); vy -= 175 * 4 * q * (1 - q); }
  else if (t > 1.6 && t <= 1.95) { vx = 1165; art = "luft"; ak = weich((t - 1.6) / .2); }
  else if (t > 1.95) { const q = clamp((t - 1.95) / .32); vx = mix(1165, 1275, q); vy -= 62 * 4 * q * (1 - q); art = "hatschi"; }
  schatten(420, G - 54, 52); schatten(vx, vy, 52); schatten(bx, by, 26);
  // Pfefferwolken: sinken auf den Rasen und bleiben liegen
  for (let n = 0; n < 3; n++) {
    const tn = LUFT * (n + 1) + SATZ * n, alt = t - tn; if (alt < 0) continue;
    const wx = X0 + n * WEIT - (n + 1) * ZURUECK - 14, q = ease(alt / .3); wolke(c, wx, mix(Y0, G - 48, weich(alt / .3)), mix(34, 88, q), t + n, 1, n + 1);
  }
  // Schützin
  const jubel = imTor ? Math.abs(Math.sin((t - tTor) * 9)) * 34 : 0;
  kopf(c, 420, G - 54 - jubel, 54, { dir: 1, look: 0, mood: imTor ? "happy" : t < LUFT + .12 ? "angry" : "", t });
  // Rückstoß: Pfefferstrahl von der Niesstelle bis zum Ball
  if (!B.ein && !imTor) {
    const von = Math.max(X0 + B.von, bx - 330), L = bx - von;
    if (L > 6) {
      c.strokeStyle = "#fff"; c.lineWidth = 6; for (const [s, l] of [[-19, .55], [0, .75], [19, .5]]) { c.beginPath(); c.moveTo(bx - 30, by + s); c.lineTo(bx - 30 - Math.max(0, L - 40) * l, by + s * 1.25); c.stroke(); }
      for (const [u, q] of [[.2, 25], [.42, 18], [.62, 12]]) if (L > 120) ballen(c, [[von + u * L - q * .7, by + 3, q * .8], [von + u * L, by - q * .35, q], [von + u * L + q * .8, by + 4, q * .7]], STAUB, 4.5);
      for (let i = 0; i < 22; i++) { const u = hash(i + 7), s = 6 + hash(i) * 6; c.fillStyle = KORN[i % 4]; c.fillRect(von + u * L, by + (hash(i + 90) - .5) * 84 * (1 - u * .5), s, s * .85); }
    }
  }
  // Mühle mahlt über dem Ball
  if (t < .5) { c.globalAlpha = clamp((.5 - t) * 6); muehle(c, 556, 418 - ease((t - .28) * 4) * 40, 48, .22 + Math.sin(t * 40) * .06, t * 30); c.globalAlpha = 1; if (t < .34) for (let i = 0; i < 12; i++) { const q = (t * 5 + hash(i)) % 1; c.fillStyle = KORN[i % 4]; c.fillRect(538 + (hash(i + 9) - .5) * 36, 470 + q * 44, 7, 6); } }
  // Tor: große Wolke, Netz hustet
  if (imTor) { const q = t - tTor; wolke(c, zielX - 8, 548, 30 + ease(q / .3) * 72, t, clamp(1.6 - q * 1.2), 7); for (let i = 0; i < 5; i++) { const a = Math.PI * (.62 + i * .16), d = 80 + ease(q / .35) * 60; star(c, zielX - 8 + Math.cos(a) * d, 530 - Math.sin(a) * d, 15 + i % 2 * 6, TUCH, 6); } }
  // Ball
  const br = 24 * (B.ein ? 1 + .5 * B.k : 1);
  if (B.ein) { c.strokeStyle = "#fff"; c.lineWidth = 5; for (const s of [-1, 0, 1]) { const d = mix(74, 46, (B.k * 1.0) % 1); c.globalAlpha = .9 * Math.sin(Math.PI * clamp(B.k)); c.beginPath(); c.arc(bx + d * .55, by + s * 20, 14, -2.4 + s * .5, -1 + s * .5); c.stroke(); } c.globalAlpha = 1; }
  drawBall(c, "klassik", bx, by, br, imTor ? t * 4 : 0); if (!imTor) ballGesicht(c, bx, by, br, 1, B.ein, B.k);
  // Verteidiger zuletzt, damit sein Niesen vor der Wolke steht
  if (art === "hatschi") { const q = (t - 1.95) / .32; for (let i = 0; i < 16; i++) { const d = 62 + (30 + hash(i) * 70) * ease(q), g = 7 + hash(i + 3) * 6; c.fillStyle = i % 3 ? KORN[i % 4] : "#fff"; c.fillRect(vx - d, vy + 14 + (hash(i + 20) - .5) * d * .8, g, g); } c.strokeStyle = "#fff"; c.lineWidth = 6; for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(vx - 66, vy + 8 + s * 24); c.lineTo(vx - 84, vy + 10 + s * 34); c.stroke(); } }
  grau(c, vx, vy, 54, -1, art, ak);
  c.restore();
}

// ---------- Jubel ----------
function torreaktion(c, r, k, dir) {   // Der Hut geht auf wie ein Soufflé, ploppt ab, darunter sitzt ein Spiegelei
  c.save(); c.scale(dir, 1); const t = k * 2.2;
  const druck = k < .22 ? weich(k / .16) * (k < .16 ? 1 : 1 - (k - .16) / .06) : 0, auf = weich((k - .18) / .2), los = clamp((k - .44) / .44);
  const y = -r * .38 * Math.abs(Math.sin(clamp((k - .2) / .72) * Math.PI * 2)) + r * .1 * druck, q = r * .82, ab = k > .44 && k < .88;
  c.save(); c.translate(0, y + r * .3); c.scale(1 + druck * .12, 1 - druck * .16);
  kopf(c, 0, 0, q, { dir: 1, look: ab ? -1.3 : 0, mood: ab ? "" : "happy", t, ohneHut: ab, auf: 1 - .75 * druck, hoch: k < .44 ? 1 + 1.0 * auf : 1.12, zopf: ab ? -.8 : undefined });
  c.restore();
  if (ab) {
    const hy = y + r * .3 - Math.sin(los * Math.PI) * r * 1.35;
    c.save(); c.translate(Math.sin(los * Math.PI) * r * .12, hy); c.rotate(Math.sin(los * Math.PI * 2) * .28); const s = q * .8; hut(c, s, s * .085, 1, .9, t, "happy"); c.restore();
  }
  if (k >= .88) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) star(c, s * r * (1.2 + i * .2), -r * (1.2 + i * .75), r * (.17 - i * .03), TUCH, r * .06);
  c.restore();
}
function glocke(c, x, y, R, w) {   // Servierglocke, Ursprung Mitte Unterkante
  c.save(); c.translate(x, y); c.rotate(w); const lw = R * .07, dom = () => { c.beginPath(); c.moveTo(-R, 0); c.bezierCurveTo(-R, -R * 1.2, R, -R * 1.2, R, 0); c.closePath(); }, rand = () => { c.beginPath(); c.roundRect(-R * 1.08, -R * .06, R * 2.16, R * .16, R * .08); }, knauf = () => circ(c, 0, -R * 1.0, R * .13);
  for (const f of [dom, rand, knauf]) { f(); c.lineWidth = lw * 3.2; c.strokeStyle = "#fff"; c.stroke(); }
  const g = c.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, "#aebbd6"); g.addColorStop(.3, "#f4f8ff"); g.addColorStop(.65, "#b9c6de"); g.addColorStop(1, "#6f7fa6");
  knauf(); c.fillStyle = TUCH; c.fill(); stroke(c, lw); dom(); c.fillStyle = g; c.fill(); stroke(c, lw);
  c.beginPath(); c.moveTo(-R * .72, -R * .2); c.quadraticCurveTo(-R * .66, -R * .62, -R * .32, -R * .74); c.strokeStyle = "#fff"; c.lineWidth = lw * 1.4; c.lineCap = "round"; c.stroke(); rand(); c.fillStyle = "#dfe7f6"; c.fill(); stroke(c, lw); c.restore();
}
function meister(c, r, k, dir) {   // Serviert sich selbst: der aufgehende Hut stemmt die Glocke hoch, drei Sterne regnen dazu
  c.save(); c.scale(dir, 1); const t = k * 3, q = r * .8, hy = r * .72, auf = weich((k - .22) / .3), hoch = 1 + 1.15 * auf, stolz = weich((k - .8) / .15), zit = k < .22 ? Math.sin(k * 60) * .04 : 0;
  // Strahlen
  c.save(); c.globalAlpha = auf * .5; c.fillStyle = TUCH; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .15; c.beginPath(); c.moveTo(0, -r * .3); c.lineTo(Math.cos(a) * r * 2.7, -r * .3 + Math.sin(a) * r * 2.7); c.lineTo(Math.cos(a + .22) * r * 2.7, -r * .3 + Math.sin(a + .22) * r * 2.7); c.fill(); } c.restore();
  // Platte
  const py = hy + q * 1.24; c.beginPath(); c.ellipse(0, py, r * 1.85, r * .3, 0, 0, TAU); c.lineWidth = r * .24; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#c3cee4"; c.fill(); stroke(c, r * .08); c.beginPath(); c.ellipse(0, py - r * .04, r * 1.4, r * .17, 0, 0, TAU); c.fillStyle = "#eef3fc"; c.fill();
  const gy = mix(py - r * .02, hy - q * (.95 + .6 * hoch), auf) - r * .16 * stolz;
  const lug = weich((k - .06) / .06) * (1 - weich((k - .22) / .06));   // erst lugt sie durch den Spalt, die Zöpfe schauen heraus
  if (auf <= .02) {
    for (const s of [-1, 1]) zopf(c, s * r * .5, py - r * .3, q, s, q * .085, "", t, { zopf: -.1 });
    c.beginPath(); c.ellipse(0, py - r * .22, r * 1.36, r * .55, 0, 0, TAU); c.fillStyle = "#1b1440"; c.fill();
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * .27, py - r * .3, r * .22, r * .25, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); circ(c, s * r * .27 + r * .06, py - r * .3, r * .11); c.fillStyle = INK; c.fill(); }
  }
  if (auf > .02) kopf(c, 0, hy, q, { dir: 1, look: 0, mood: k > .55 ? "happy" : "", t, hoch, zopf: k < .5 ? .5 - auf : undefined });
  glocke(c, 0, gy - r * .74 * lug, r * mix(1.5, 1.0, auf), zit + auf * Math.sin(t * 5) * .1 - auf * .1);
  [[-1.7, -.85, .58], [1.7, -.85, .68], [0, -3.02, .84]].forEach(([sx, sy, ab], i) => { const s = ease((k - ab) / .16); if (s > 0) star(c, sx * r, mix(i > 1 ? sy * r : -r * 2.4, sy * r, s), r * (i > 1 ? .4 : .44) * s, TUCH, r * .12); });
  c.restore();
}

export default {
  id: "koechin", name: "Pia Prise", superName: "Hatschi!",
  idee: "Eine Köchin mit Chilischoten als Zöpfen, deren Kochhut wie ein Soufflé aufgeht und zusammenfällt: sie pfeffert den Ball, bis er sich selbst ins Tor niest.",
  regel: "Der Ball holt 0,28 s Luft (schwillt an, weicht 35 px zurück) und niest sich 330 px nach vorn, zweimal; der dritte Nieser schießt ihn mit 1400 px/s ins Tor (etwa 1,7 s; steht das Tor näher als 400 px, schießt schon der nächste Nieser). An jeder Niesstelle bleibt 2,5 s eine Pfefferwolke liegen (110 px hoch, überspringbar).",
  abwehr: "Ball jederzeit berühren, am leichtesten beim Luftholen. Wer blockt, niest: 0,35 s halbes Tempo, dann ein Hüpfer 110 px rückwärts. Wer in eine Wolke läuft, niest genauso (jede Wolke wirkt einmal, Pia ist immun).",
  kopf, super: superBild, torreaktion, meister,
};
