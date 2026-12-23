// Dino „Rex-Kopfball“: Der Torschütze reitet einen T-Rex aufs Tor zu. Der Ball prallt aus dem Netz zurück, hüpft bei jedem
// Stampfer höher und wird vom brüllenden Rex mit der Stirn wieder hineingedonnert. Danach wirbelt der Rex zum Gegner herum,
// schleckt ihn vom Kinn bis über die Haare hoch, richtet sich stolz auf (die nasse Tolle steht frei da) und rennt davon.
import { charById } from "/js/content/config.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { ENDE, GOAL_W, INK, L, TAU, W, at, auge, back, blit, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, linX, mix, poly, rand, rohr, shade, shape, smooth, star, strich, welt } from "../kit.js";

const HAUT = "#ffcb2e", HELL = "#ffe88a", DUNKEL = "#e8982a", FERN = "#b86a1f", BAUCH = "#fff3cf", FALTE = "#e3bd7c", STREIF = "#7a3fd0", ZUNGE = "#ff6f9f", SABBER = "#a6ecff", STAUB = "#fff1cf";
const RAND = 15;                                                      // weißer Rand um die ganze Figur
const TRITT = [0.09, 0.23, 0.37, 0.52], KOPF = 0.77, WEITER = 0.82, NETZ = 0.89, SPRUNG = 0.94, LANDE = 1.02, LECK = 1.05, OBEN = 1.24, STOLZ = 1.31, LOS = 1.475;
const BILD = 1.2;                                                      // Standbild bei „Weniger Bewegung“: mitten im Schleck
const ZIEL = 470, WEG = 730, HUFT = 150;                              // Haltepunkt vor dem Tor, Anlauf, Höhe der Hüfte
const STAND = [-84, 108];                                             // Füße im Stand: nah, fern
const KG = 1.22;                                                      // Größe des Kopfs
const BEULE = [-78, -92];                                             // Einschlag im Netz

// ---------- Bewegung ----------
/** Haltung zu festen Zeiten, dazwischen weich: vor Schub nach vorn, y Stauchen, neig Rumpf, kx/ky Kopfgelenk, kopf Drehung, auf Maul, arm */
const HALTUNG = [
  [0.00, { vor: 0, y: 0, neig: 0.04, kx: 126, ky: -72, kopf: 0.02, auf: 0.26, arm: 0.35 }],
  [0.4, { vor: 0, y: 18, neig: 0.08, kx: 128, ky: -56, kopf: -0.02, auf: 0.22, arm: 0.35 }],        // duckt sich unter dem Schild durch
  [0.54, { vor: 0, y: 14, neig: 0.06, kx: 126, ky: -60, kopf: 0.02, auf: 0.22, arm: 0.35 }],
  [0.7, { vor: -62, y: 44, neig: -0.22, kx: 106, ky: -66, kopf: -0.18, auf: 0.14, arm: 0.7 }],      // ausholen
  [KOPF, { vor: 58, y: 0, neig: 0.12, kx: 158, ky: -84, kopf: 0.32, auf: 0.42, arm: -0.5 }],        // Stoß
  [WEITER, { vor: 60, y: 0, neig: 0.11, kx: 159, ky: -83, kopf: 0.3, auf: 0.66, arm: -0.6 }],       // brüllt schon
  [SPRUNG - 0.02, { vor: 48, y: 4, neig: 0.02, kx: 148, ky: -78, kopf: 0.12, auf: 0.74, arm: -0.6 }],
  [SPRUNG + 0.03, { vor: 0, y: 40, neig: -0.02, kx: 112, ky: -58, kopf: 0.1, auf: 0.4, arm: 0.5 }], // duckt sich in die Drehung
  [LANDE, { vor: 0, y: 26, neig: 0.02, kx: 130, ky: -72, kopf: 0.06, auf: 0.5, arm: -0.3 }],
  [LECK + 0.03, { vor: 6, y: 14, neig: 0.03, kx: 140, ky: -84, kopf: 0.16, auf: 0.56, arm: 0.2 }],  // schlecken, Kopf zieht mit hoch
  [OBEN, { vor: -24, y: 18, neig: -0.08, kx: 122, ky: -80, kopf: -0.1, auf: 0.5, arm: -0.4 }],
  [STOLZ, { vor: -42, y: 26, neig: -0.15, kx: 104, ky: -74, kopf: 0.02, auf: 0.03, arm: 0.3 }],      // richtet sich auf, Maul zu: die Tolle steht frei
  [LOS - 0.03, { vor: -46, y: 34, neig: -0.15, kx: 104, ky: -72, kopf: 0.05, auf: 0.03, arm: 0.5 }],
  [ENDE, { vor: 0, y: 14, neig: 0.12, kx: 156, ky: -58, kopf: -0.1, auf: 0.46, arm: -0.6 }],
];
function haltung(t) {
  const i = Math.max(1, HALTUNG.findIndex(([z]) => z > t)), [z0, a] = HALTUNG[i - 1], [z1, b] = HALTUNG[i], q = smooth((t - z0) / (z1 - z0)), p = {};
  for (const n in a) p[n] = mix(a[n], b[n], q);
  return p;
}
const anlauf = t => WEG * (1 - (1 - clamp(t / 0.57, 0, 1)) ** 1.7);
/** Fuß im Anlauf (Strecke ab Start): steht fest, bis er in hohem Bogen zum nächsten Auftritt schwingt */
function schritt(t, plan) {
  let x = plan[0][1], y = 0;
  for (let k = 1; k < plan.length; k++) { const q = clamp((t - plan[k][0]) / 0.14 + 1, 0, 1); if (q > 0) { x = mix(plan[k - 1][1], plan[k][1], smooth(q)); y = -88 * Math.sin(Math.PI * q ** 1.5); } }
  return [x, y];
}
const NAH = [[0, -60], [TRITT[0], anlauf(TRITT[0]) + 95], [TRITT[2], WEG + STAND[0]]], WEIT = [[0, 70], [TRITT[1], anlauf(TRITT[1]) + 110], [TRITT[3], WEG + STAND[1]]];
/** Lage der ganzen Figur; blick 1 = zum Tor, -1 = ins Feld, dazwischen dreht sie sich im Sprung */
function lage(s, t) {
  const p = haltung(t), los = clamp((t - LOS) / 0.14, 0, 1), sprung = clamp((t - SPRUNG) / (LANDE - SPRUNG), 0, 1), hop = Math.sin(sprung * Math.PI);
  let stoss = 0; for (const z of [...TRITT, LANDE]) if (t > z) stoss = Math.max(0, 1 - (t - z) / 0.12);
  p.los = los; p.hop = hop * 26; p.y += stoss * 13 - p.hop; p.neig += los * 0.05; p.wedel = Math.sin(t * 15) * (t > WEITER && t < LOS ? 1 : 0.55) + hop * 0.7; p.steil = s.seite < 0 ? smooth(sprung) * (1 - los) : 0;
  p.blick = s.seite < 0 ? Math.cos(smooth(sprung) * Math.PI) : 1; p.jubel = smooth((t - SPRUNG + 0.06) / 0.08) * (1 - los);
  p.x = mix(s.ziel + WEG - anlauf(t), s.halt, smooth(sprung)) - p.blick * (p.vor + 2300 * los ** 1.5);
  if (t < LANDE) { p.nah = schritt(t, NAH); p.weit = schritt(t, WEIT); for (const f of [p.nah, p.weit]) { f[0] -= anlauf(t) + p.vor; f[1] -= p.hop; } } else { p.nah = [STAND[0] - p.vor, 0]; p.weit = [STAND[1] - p.vor, 0]; }
  // Abgang: ein gestreckter Satz über den Gegner hinweg, die Tolle bleibt darunter frei
  const satz = 118 * Math.sin(Math.PI * los ** 0.6), streck = smooth(los * 6); p.y -= satz;
  p.nah = [mix(p.nah[0], -118, streck), mix(p.nah[1], -34 - satz, streck)]; p.weit = [mix(p.weit[0], 142, streck), mix(p.weit[1], -52 - satz, streck)];
  return p;
}
/** Punkt am Kopf (Kopfmaße) -> Feld */
function amKopf(p, x, y) {
  const X = p.kx + (x * Math.cos(p.kopf) - y * Math.sin(p.kopf)) * KG, Y = p.ky + (x * Math.sin(p.kopf) + y * Math.cos(p.kopf)) * KG;
  return [p.x - p.blick * (X * Math.cos(p.neig) - Y * Math.sin(p.neig)), -HUFT + p.y + X * Math.sin(p.neig) + Y * Math.cos(p.neig)];
}
/** Ball: aus dem Netz, zwei Hüpfer, Kerze zur Stirn, Standbild, ab ins Netz, fällt herunter */
function ballOrt(t, b) {
  const wurf = (x0, y0, x1, y1, h, q) => [mix(x0, x1, q), mix(y0, y1, q) - 4 * h * q * (1 - q)];
  const [a, d, e, f] = TRITT;
  if (t < a) return wurf(-60, -120, 20, -26, 0, t / a);
  if (t < d) return wurf(20, -26, 75, -26, 42, (t - a) / (d - a));
  if (t < e) return wurf(75, -26, 122, -26, 78, (t - d) / (e - d));
  if (t < f) return wurf(122, -26, 150, -26, 112, (t - e) / (f - e));
  if (t < KOPF) return wurf(150, -26, b[0], b[1], 108, (t - f) / (KOPF - f));
  if (t < WEITER) return b;
  if (t < NETZ) return wurf(b[0], b[1], BEULE[0], BEULE[1], 0, (t - WEITER) / (NETZ - WEITER));
  const q = clamp((t - NETZ - 0.36) / 0.2, 0, 1); return [BEULE[0] + 16 * q, mix(BEULE[1], -26, q * q)];
}

// ---------- Figur (blickt nach rechts, 0,0 = Boden unter der Hüfte) ----------
/** Fläche mit Kontur; im Durchgang für den weißen Rand nur dessen breiter Strich */
const teil = (c, rd, pfad, col) => (rd ? shape(c, pfad, null, "#fff", RAND + L) : shape(c, pfad, col, INK, L + 1));

const FUSS = q => { q.moveTo(-48, 0); q.quadraticCurveTo(-54, -50, -6, -50); q.quadraticCurveTo(66, -42, 74, 0); q.closePath(); }, KEULE = ell(-6, 0, 82, 54);
const fussBild = (fern, col, dk) => layer("dinoS-fuss" + fern, -58, -58, 88, 8, k => {
  shape(k, FUSS, col, INK, L + 1); inside(k, FUSS, () => { k.fillStyle = dk; k.fillRect(-60, -14, 140, 11); });
  shape(k, q => { for (const x of [16, 43, 70]) { q.moveTo(x - 12, 1); q.quadraticCurveTo(x - 8, -25, x + 9, 1); } }, "#fff", INK, 4);
});
const keuleBild = (fern, col, dk) => layer("dinoS-keule" + fern, -96, -62, 84, 62, k => {
  shape(k, KEULE, dk, INK, L + 1);
  inside(k, KEULE, () => { k.fillStyle = col; k.beginPath(); k.ellipse(-12, -12, 84, 50, 0, 0, TAU); k.fill(); if (!fern) { k.fillStyle = STREIF; for (const x of [-34, 0, 32]) { k.beginPath(); k.moveTo(x - 11, -58); k.lineTo(x + 11, -58); k.lineTo(x + 2, -20); k.fill(); } } });
  shape(k, KEULE, null, INK, L + 1);
});
/** Bein von der Hüfte hx, hy zum Fuß; das Knie ergibt sich aus zwei gleich langen Knochen. fern: hinteres Bein, dunkler */
function bein(c, rd, hx, hy, [fx, fy], fern) {
  const ax = fx - 16, ay = fy - 36, dx = ax - hx, dy = ay - hy, n = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, 84 * 84 - Math.min(168, n) ** 2 / 4)), kx = hx + dx / 2 + dy / n * h, ky = hy + dy / 2 - dx / n * h;
  const col = fern ? DUNKEL : HAUT, dk = fern ? FERN : DUNKEL, unten = v => { c.beginPath(); c.moveTo(kx + v, ky); c.lineTo(ax + v, ay); };
  unten(0); strich(c, rd ? 58 + RAND : 58, rd ? "#fff" : INK);
  at(c, fx, fy, 0, 1, () => (rd ? teil(c, rd, FUSS) : blit(c, fussBild(fern, col, dk))));
  if (!rd) { unten(0); strich(c, 46, dk); unten(6); strich(c, 32, col); }
  at(c, (hx + kx) / 2, (hy + ky) / 2, Math.atan2(ky - hy, kx - hx), 1, () => (rd ? teil(c, rd, KEULE) : blit(c, keuleBild(fern, col, dk))));
}

/** Schweif: läuft spitz zu und schwingt; w = Ausschlag -1..1, steil = 0..1 steigt im Bogen auf, statt hinter dem Tor zu verschwinden */
function schweif(c, rd, w, steil) {
  const P = [[-10, -8], [mix(-140, -150, steil), mix(40, 66, steil)], [mix(-240, -246, steil), mix(-40, 0, steil) - w * 40], [mix(-372, -178, steil), mix(-96, -190, steil) - w * mix(70, 26, steil)]], N = 14, oben = [], mitte = [], unten = [];
  for (let k = 0; k <= N; k++) {
    const q = k / N, r = 1 - q, ort = i => r ** 3 * P[0][i] + 3 * r * r * q * P[1][i] + 3 * r * q * q * P[2][i] + q ** 3 * P[3][i], zug = i => r * r * (P[1][i] - P[0][i]) + 2 * r * q * (P[2][i] - P[1][i]) + q * q * (P[3][i] - P[2][i]);
    const n = Math.hypot(zug(0), zug(1)) || 1, b = 66 * r ** 0.85 + 3, quer = smooth(q * 3), nx = -zug(1) / n * quer * b, ny = mix(-1, zug(0) / n, quer) * b, x = ort(0), y = ort(1);
    oben.push([x + nx, y + ny]); mitte.push([x - nx * 0.2, y - ny * 0.2]); unten.push([x - nx, y - ny]);
  }
  const pfad = poly([...oben, ...unten.toReversed()]);
  if (rd) return teil(c, rd, pfad);
  shape(c, pfad, HAUT, null);
  inside(c, pfad, () => {
    shape(c, poly([...mitte, ...unten.toReversed()]), DUNKEL, null);
    c.fillStyle = STREIF; for (let k = 3; k < N; k += 2) { const [x0, y0] = oben[k - 1], [x1, y1] = oben[k], [x, y] = unten[k]; c.beginPath(); c.moveTo(mix(x0, x1, -0.1), mix(y0, y1, -0.1)); c.lineTo(x1, y1); c.lineTo(mix(x1, x, 0.72), mix(y1, y, 0.72)); c.fill(); }
  });
  shape(c, pfad, null, INK, L + 1);
}

/** Rumpf und Hals in einem Stück, der Hals folgt dem Kopfgelenk */
function rumpf(c, rd, { kx, ky }) {
  const pfad = q => { q.moveTo(-104, -36); q.bezierCurveTo(-62, -92, kx - 118, ky - 2, kx - 58, ky - 56); q.lineTo(kx + 34, ky + 24); q.bezierCurveTo(kx + 34, ky + 92, 122, 66, 26, 78); q.bezierCurveTo(-60, 88, -122, 24, -104, -36); };
  if (rd) return teil(c, rd, pfad);
  shape(c, pfad, HAUT, null);
  inside(c, pfad, () => {
    c.fillStyle = DUNKEL; c.beginPath(); c.ellipse(-30, 84, 150, 46, -0.1, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(kx - 104, ky + 44); c.quadraticCurveTo(kx - 50, ky + 84, kx + 16, ky + 92); c.lineTo(kx + 90, ky + 20); c.lineTo(kx - 40, ky + 22); c.fill();   // Schatten des Kopfs am Hals
    c.fillStyle = BAUCH; c.beginPath(); c.moveTo(kx + 44, ky - 10); c.bezierCurveTo(kx - 16, ky + 54, 70, 34, -30, 66); c.lineTo(20, 120); c.lineTo(kx + 90, ky + 90); c.fill();
    c.beginPath(); for (const v of [0.2, 0.42, 0.64, 0.84]) { const x = mix(kx + 4, -6, v), y = mix(ky + 36, 58, v ** 0.7); c.moveTo(x, y); c.lineTo(x + 46, y + 30); } strich(c, 5, FALTE);
  });
  shape(c, pfad, null, INK, L + 1);
  c.beginPath(); c.moveTo(-103, -34); c.bezierCurveTo(-112, 6, -96, 30, -76, 48); strich(c, 18, HAUT);   // Naht zum Schweif
}

/** Kopf mit Maul (0,0 = Kopfgelenk), hinten ohne Kontur, damit er in den Hals übergeht; miene: wild, froh (Augen zu) oder frech (schielt zum Gegner) */
function kopf(c, rd, p, miene) {
  const kiefer = q => { q.moveTo(-34, -8); q.lineTo(134, 0); q.quadraticCurveTo(164, 12, 142, 38); q.quadraticCurveTo(66, 70, -4, 50); q.quadraticCurveTo(-46, 34, -34, -8); };
  const schaedel = q => { q.moveTo(-46, 40); q.bezierCurveTo(-82, -22, -62, -96, 10, -100); q.quadraticCurveTo(56, -102, 80, -72); q.bezierCurveTo(104, -82, 134, -88, 158, -72); q.bezierCurveTo(186, -54, 184, -6, 158, 8); q.quadraticCurveTo(112, 18, 66, 10); q.quadraticCurveTo(32, 6, 18, 24); q.quadraticCurveTo(0, 52, -46, 40); q.closePath(); };
  const kontur = q => { q.moveTo(-63, -26); q.bezierCurveTo(-62, -65, -37, -97, 10, -100); q.quadraticCurveTo(56, -102, 80, -72); q.bezierCurveTo(104, -82, 134, -88, 158, -72); q.bezierCurveTo(186, -54, 184, -6, 158, 8); q.quadraticCurveTo(112, 18, 66, 10); q.quadraticCurveTo(32, 6, 18, 24); q.quadraticCurveTo(10, 38, -8, 42); };
  if (!rd && p.auf > 0.08) shape(c, q => { q.moveTo(10, 0); q.lineTo(150, 0); q.quadraticCurveTo(70, 34, -4 + 118 * Math.cos(p.auf), 16 + 118 * Math.sin(p.auf)); q.lineTo(0, 50); }, "#7d1838", INK, L);
  at(c, -4, 14, p.auf, 1, () => {
    if (!rd) { shape(c, q => { q.moveTo(14, 6); q.bezierCurveTo(50, -34, 92, -18, 124, 10); }, ZUNGE, INK, 4); shape(c, q => { for (const x of [100, 122, 142]) { q.moveTo(x - 9, 6); q.lineTo(x + 1, -13); q.lineTo(x + 9, 8); } }, "#fff", INK, 4); }
    teil(c, rd, kiefer, DUNKEL);
  });
  if (rd) return teil(c, rd, schaedel);
  blit(c, layer("dinoS-kopf", -90, -116, 196, 60, k => {
    shape(k, q => { for (const x of [64, 88, 112, 136, 158]) { q.moveTo(x - 12, 4); q.quadraticCurveTo(x, 42, x + 12, 4); } }, "#fff", INK, 4);
    shape(k, schaedel, HAUT, null);
    inside(k, schaedel, () => {
      k.fillStyle = DUNKEL; k.beginPath(); k.moveTo(-80, 26); k.quadraticCurveTo(40, 24, 190, -26); k.lineTo(190, 60); k.lineTo(-80, 60); k.fill();
      k.fillStyle = HELL; for (const [x, y, w, h] of [[30, -96, 44, 13], [134, -80, 28, 10]]) { k.beginPath(); k.ellipse(x, y, w, h, 0, 0, TAU); k.fill(); }
      k.fillStyle = STREIF; for (const [x, y, w] of [[-52, -72, 0.5], [-26, -92, 0.25], [6, -106, 0]]) at(k, x, y, -w, 1, () => { k.beginPath(); k.moveTo(-13, -14); k.lineTo(13, -14); k.lineTo(3, 44); k.fill(); });
    });
    shape(k, kontur, null, INK, L + 1); shape(k, ell(156, -48, 8, 6, 0.4), INK, null); shape(k, ell(8, -8, 16, 11), "#ff8f6b", null);
  }, KG));
  if (miene === "froh") { c.beginPath(); c.arc(46, -42, 21, Math.PI * 1.08, TAU * 0.96); strich(c, 9, INK); return; }
  auge(c, 44, -46, 24, miene === "wild" ? 0.35 : 0.5); c.beginPath();
  if (miene === "wild") { c.moveTo(14, -84); c.lineTo(72, -66); } else { c.moveTo(20, -82); c.quadraticCurveTo(46, -98, 70, -80); }
  strich(c, 11, INK);
}

const reitStoss = t => smooth((t - 0.56) / 0.12) * (1 - smooth((t - WEITER - 0.04) / 0.06)) + 0.3 * smooth((t - OBEN) / 0.07) * (1 - smooth((t - LOS) / 0.06)), reitHopp = t => -10 * Math.abs(Math.sin(t * 19)) * (1 - reitStoss(t));
/** Torschütze im Sattel wie beim Rodeo: eine Hand am Hals, die andere schwenkt den Hut; 0,0 = Sattel, rund = Ausgleich der Stauchung im Drehen */
function reiter(c, s, p, t, rund) {
  const stoss = reitStoss(t), h = Math.sin(t * 24), hx = mix(-92, -118, stoss) - 8 * h, hy = mix(-104 - 8 * p.jubel, -78, stoss) + 9 * h, zu = -24 * stoss, gx = p.kx - 86, gy = p.ky + 26 + 18 * stoss;
  rohr(c, q => { q.moveTo(-20 + zu * 0.6, -36); q.quadraticCurveTo(-62 + zu * 0.6, -34, hx, hy); }, 14, s.col);
  at(c, hx - 4, hy - 10, -0.5 - 0.3 * h, 1.12, () => blit(c, layer("dinoS-hut", -52, -52, 52, 24, k => {
    shape(k, q => { q.moveTo(-26, 2); q.quadraticCurveTo(-26, -42, -10, -38); q.quadraticCurveTo(0, -30, 10, -38); q.quadraticCurveTo(26, -42, 26, 2); q.closePath(); }, "#c97f3f", INK, L);
    shape(k, poly([[-26, -15], [26, -15], [27, 1], [-27, 1]]), "#fff6d8", INK, 3); shape(k, q => { q.moveTo(-43, -8); q.quadraticCurveTo(0, 6, 43, -8); q.quadraticCurveTo(30, 15, 0, 14); q.quadraticCurveTo(-30, 15, -43, -8); q.closePath(); }, "#e2a05c", INK, L);
  }, 1.12)));
  shape(c, ell(hx, hy, 13), "#fff", INK, L);
  shape(c, q => { q.moveTo(-32, 2); q.quadraticCurveTo(-38 + zu * 0.6, -46, zu * 0.7, -50); q.quadraticCurveTo(38 + zu * 0.5, -46, 32, 2); q.closePath(); }, s.col, INK, L);
  at(c, p.neig * 50 + zu, -82, p.neig * 0.7, rund, () => blit(c, layer("dinoS-reiter" + s.ch, -130, -130, 130, 100, k => drawHead(k, s.ch, 0, 0, 49, { dir: 1, mood: "happy", look: 0, t: 0 }))), 1);
  rohr(c, q => { q.moveTo(22 + zu * 0.5, -32); q.quadraticCurveTo(34, -8, gx, gy); }, 14, s.col); shape(c, ell(gx, gy, 13), "#fff", INK, L);
}
/** Vorderes Bein über der Decke, der Stiefel mit Stern als Sporn */
const reiterbein = col => layer("dinoS-reiterbein" + col, -30, -30, 84, 84, k => {
  rohr(k, q => { q.moveTo(-6, -8); q.quadraticCurveTo(34, -16, 34, 18); }, 25, col);
  shape(k, star(8, 54, 5, 13, 6), "#ffd84a", INK, 3);
  shape(k, q => { q.moveTo(18, 16); q.lineTo(51, 14); q.lineTo(50, 40); q.quadraticCurveTo(76, 44, 76, 62); q.lineTo(16, 64); q.closePath(); }, "#a55a2a", INK, L);
  inside(k, q => q.rect(20, 18, 52, 43), () => { k.beginPath(); k.moveTo(42, 20); k.lineTo(41, 44); strich(k, 7, "#c4743a"); });
  shape(k, q => { q.moveTo(13, 12); q.lineTo(55, 9); q.lineTo(55, 23); q.lineTo(14, 26); q.closePath(); }, "#c4743a", INK, L); k.beginPath(); k.moveTo(15, 66); k.lineTo(77, 66); strich(k, 7, INK);
});

function sattel(c) {
  blit(c, layer("dinoS-sattel", -66, -36, 66, 84, k => {
    const decke = q => { q.moveTo(-54, -14); q.quadraticCurveTo(0, -2, 54, -26); q.lineTo(58, 50); q.quadraticCurveTo(4, 78, -50, 58); q.closePath(); };
    shape(k, decke, "#fff", INK, L + 1); at(k, 2, 22, 0, 0.8, () => shape(k, q => { q.moveTo(-54, -38); q.lineTo(54, -48); q.lineTo(56, 32); q.quadraticCurveTo(4, 56, -50, 40); q.closePath(); }, "#5a2bab", null));
    shape(k, decke, null, INK, L + 1);
  }));
}

function arme(c, rd, p, t) {
  const schlag = Math.sin(t * (p.jubel > 0.4 ? 34 : 20)) * (p.jubel > 0.4 ? 0.42 : 0.16);
  for (const [x, y, col, v] of [[p.kx + 6, p.ky + 92, DUNKEL, -1], [p.kx - 42, p.ky + 112, HAUT, 1]]) at(c, x, y, p.arm + schlag * v, 1, () => {
    const pfad = q => { q.moveTo(0, 0); q.quadraticCurveTo(28, 26, 58, -4); };
    if (rd) { c.beginPath(); pfad(c); strich(c, 36 + RAND, "#fff"); return; }
    shape(c, q => { for (const [X, Y] of [[62, -18], [73, -2]]) { q.moveTo(X - 9, Y - 3); q.quadraticCurveTo(X + 10, Y - 14, X + 15, Y + 3); q.quadraticCurveTo(X + 8, Y + 9, X - 3, Y + 9); } }, "#fff", INK, 4);
    rohr(c, pfad, 26, col); shape(c, ell(58, -4, 17, 16), col, INK, L); c.beginPath(); c.moveTo(47, 2); c.lineTo(56, 5); strich(c, 10, col);   // Pfote, Naht zum Arm
  });
}

function rex(c, s, p, t, rund) {
  for (const rd of [true, false]) {
    bein(c, rd, 26, -HUFT + 6 + p.y, p.weit, true);
    at(c, 0, -HUFT + p.y, p.neig, 1, () => {
      at(c, 0, 0, -p.neig * p.steil, 1, () => schweif(c, rd, p.wedel + p.los * 0.6 - p.neig * 1.4 * (1 - p.steil), p.steil)); rumpf(c, rd, p);
      if (!rd) { const h = reitHopp(t); at(c, -4, -40 + h, 0, 1, () => reiter(c, s, p, t, rund)); at(c, -4, -40, 0, 1, () => sattel(c)); at(c, -4, -40 + h, 0, 1, () => blit(c, reiterbein(s.col))); }
      arme(c, rd, p, t);
      at(c, p.kx, p.ky, p.kopf, KG, () => kopf(c, rd, p, t < KOPF - 0.02 ? "wild" : t < OBEN + 0.03 || t > LOS ? "froh" : "frech"));
    });
    bein(c, rd, -24, -HUFT + 10 + p.y, p.nah, false);
  }
}

// ---------- Netz und Zunge ----------
/** Netz wölbt sich um den Ball weit auf und federt zurück; k = Zeit seit dem Einschlag */
function netzbeule(c, s, k) {
  const g = 1 / s.gr, x0 = -GOAL_W * 0.94 * g, y0 = -186 * g, [bx, by] = BEULE, wucht = 46 * Math.cos(k * 20) * Math.exp(-k * 5);
  c.save(); c.globalAlpha *= clamp((0.36 - k) / 0.12, 0, 1); c.beginPath();
  for (const steig of [1, -1]) for (let start = y0 - 120; start < 120; start += 27) for (let i = 0, an = false; i <= 14; i++) {
    const x = x0 * (1 - i / 14), y = start + 60 + steig * (x - x0 / 2) * 1.15; if (y < y0 || y > 0) { an = false; continue; }
    const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy) || 1, w = wucht * Math.exp(-((d - 26) ** 2) / 2600), px = x + dx / d * w, py = y + dy / d * w;
    if (an) c.lineTo(px, py); else c.moveTo(px, py); an = true;
  }
  strich(c, 7, "rgba(16,22,58,.55)"); strich(c, 3.5, "#fff"); c.restore();
}
/** Der Schleck: 0 = Kinn, 1 = über den Haaren; dabei hebt die Zunge den Gegner vom Boden (Welt) */
const wisch = t => smooth((t - LECK) / (OBEN - LECK)), hub = t => (t < OBEN ? -44 * wisch(t) : -44 * Math.max(0, 1 - ((t - OBEN) / 0.09) ** 2));
/** Dicke Zunge vom Maul [x, y] zum Gegner [gx, gy] mit Radius r: fährt aus, legt sich ans Kinn und streicht mit breiter Spitze hoch */
function zunge(c, [x, y], [gx, gy], r, aus, w) {
  const v = Math.sign(gx - x) || 1, tx = mix(x, gx, aus), ty = mix(y, mix(gy + r * 0.62, gy - r * 1.75, w), aus);
  const P = [[x, y], [mix(x, x + v * r * 0.3, aus), y + r * 1.1 * aus], [tx - v * r * 0.42 * aus, ty + r * 1.15 * aus], [tx, ty]], N = 14, oben = [], mitte = [], unten = [];
  for (let k = 0; k <= N; k++) {
    const q = k / N, u = 1 - q, ort = i => u ** 3 * P[0][i] + 3 * u * u * q * P[1][i] + 3 * u * q * q * P[2][i] + q ** 3 * P[3][i], zug = i => u * u * (P[1][i] - P[0][i]) + 2 * u * q * (P[2][i] - P[1][i]) + q * q * (P[3][i] - P[2][i]);
    const n = Math.hypot(zug(0), zug(1)) || 1, b = r * mix(0.36, 0.54, smooth(q)) * mix(0.45, 1, aus), nx = zug(1) / n * b, ny = -zug(0) / n * b, X = ort(0), Y = ort(1);
    oben.push([X + nx, Y + ny]); mitte.push([X, Y]); unten.push([X - nx, Y - ny]);
  }
  const [ax, ay] = oben[N], [bx, by] = unten[N], dreh = Math.atan2(ay - by, ax - bx), b = Math.hypot(ax - bx, ay - by) / 2;
  const pfad = q => { oben.forEach(([X, Y], k) => (k ? q.lineTo(X, Y) : q.moveTo(X, Y))); q.arc((ax + bx) / 2, (ay + by) / 2, b, dreh, dreh + Math.PI); for (const [X, Y] of unten.toReversed()) q.lineTo(X, Y); q.closePath(); };
  const linie = (l, f) => { c.beginPath(); l.forEach(([X, Y], k) => { const m = mitte[k]; c.lineTo(mix(m[0], X, f), mix(m[1], Y, f)); }); };
  shape(c, pfad, ZUNGE, INK, L + 5);
  inside(c, pfad, () => { linie(unten, 0.95); strich(c, r * 0.3, "#dc4a80"); linie(oben, 0.62); strich(c, r * 0.13, "#ffb3cd"); linie(mitte, 1); strich(c, 7, "#c93a70"); });
}
/** Faden aus Sabber mit Perlen; hängt um bauch durch */
function faden(c, [x0, y0], [x1, y1], bauch, w) {
  rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + bauch * 2, x1, y1); }, w, SABBER);
  for (const q of [0.35, 0.7]) shape(c, ell(mix(x0, x1, q), mix(y0, y1, q) + 4 * bauch * q * (1 - q) + 3, w * 1.2, w * 1.5), SABBER, INK, 3);
}
/** Drehwirbel hinter dem Körper: zwei durchscheinende Sicheln, an beiden Enden spitz; k = 0..1 */
function wirbel(c, x, k) {
  const d = Math.sin(clamp(k, 0, 1) * Math.PI); if (d < 0.05) return;
  c.save(); c.globalAlpha *= 0.6 * d; c.fillStyle = "#fff";
  for (const [y, rx, o] of [[-190, 250, 2.6], [-70, 290, 5.6]]) {
    const a = o + k * 2.4; c.beginPath(); c.ellipse(x, y, rx, rx * 0.26, -0.08, a, a + 2.4); c.ellipse(x, y, rx * 0.93, rx * 0.17, -0.08, a + 2.4, a, true); c.fill();
  }
  c.restore();
}
/** Staub vom Auftritt: Wölkchen mit Kontur quellen hinter der Ferse weg und schrumpfen; v = Seite, q = 0..1 */
function wolken(c, x, weite, q, v) {
  if (q <= 0 || q >= 1) return;
  const bild = layer("dinoS-wolke", -60, -52, 62, 34, k => {
    const p = q => { for (const [X, Y, R] of [[-30, 6, 20], [0, -14, 30], [32, 2, 23], [2, 8, 20]]) { q.moveTo(X + R, Y); q.arc(X, Y, R, 0, TAU); } };
    shape(k, p, INK, INK, 9); shape(k, p, "#d9b98a", null); inside(k, p, () => shape(k, q => { for (const [X, Y, R] of [[-32, -3, 19], [-3, -23, 30], [31, -7, 22]]) { q.moveTo(X + R, Y); q.arc(X, Y, R, 0, TAU); } }, STAUB, null));
  });
  const g = back(q * 5) * (1 - smooth((q - 0.4) / 0.6));
  for (const [d, h, m] of [[0.5, 6, 0.85], [1.3, 16, 0.55]]) at(c, x + v * (50 + weite * d * eo(q)), -14 - h * eo(q), 0, g * m, () => blit(c, bild));
}
/** Tempolinien hinter dem davonrennenden Rex, laufen durchsichtig aus und bleiben über der Tolle; v = Laufrichtung, k = 0..1 */
function tempo(c, x, v, k) {
  for (const [y, l, w, rgb] of [[-318, 210, 7, "255,255,255"], [-284, 330, 11, "255,214,80"], [-248, 240, 7, "255,255,255"]]) {
    const a = x - v * 130, e = a - v * l * smooth(k * 3); c.fillStyle = linX(c, a, e, [[0, `rgba(${rgb},.95)`], [0.4, `rgba(${rgb},.6)`], [1, `rgba(${rgb},0)`]]);
    c.beginPath(); c.ellipse((a + e) / 2, y, Math.abs(a - e) / 2, w, 0, 0, TAU); c.fill();
  }
}

// ---------- Köpfe der echten Spieler ----------
/** Bei jedem Stampfer hüpfen beide Figuren hoch, beim nächsten höher; k = Zeit seit dem Tor */
function huepf(k) { let y = 0; TRITT.forEach((z, i) => { const q = (k - z) / 0.15; if (q > 0 && q < 1) y = -(14 + i * 9) * 4 * q * (1 - q); }); return y; }
/** Nass geschleckt: die eigenen Haare als eine hohe Welle mit einer einzigen Spitze (Kopfmaße) */
const TOLLE = q => {
  q.moveTo(-1.02, -0.26); q.bezierCurveTo(-1.42, -1.1, -1.05, -1.95, -0.2, -2.2); q.bezierCurveTo(0.5, -2.4, 1.2, -2.2, 1.52, -1.5);
  q.bezierCurveTo(1.16, -1.8, 0.72, -1.72, 0.7, -1.4); q.bezierCurveTo(0.7, -1.16, 1.18, -0.98, 1.03, -0.3); q.quadraticCurveTo(0.5, -0.74, 0, -0.64); q.quadraticCurveTo(-0.5, -0.66, -1.02, -0.26); q.closePath();
};
const GUSS = q => {   // Sabber: dicke Haube auf dem Rücken der Welle mit zwei runden Nasen
  q.moveTo(-1.2, -1.36); q.bezierCurveTo(-1.08, -1.95, -0.7, -2.2, -0.2, -2.29); q.bezierCurveTo(0.42, -2.45, 1, -2.28, 1.33, -1.84); q.bezierCurveTo(0.96, -2.02, 0.62, -2, 0.42, -1.8);
  q.bezierCurveTo(0.24, -1.6, 0.4, -1.2, 0.2, -1.12); q.bezierCurveTo(-0.02, -1.06, -0.04, -1.3, -0.08, -1.5); q.bezierCurveTo(-0.12, -1.74, -0.38, -1.74, -0.46, -1.5); q.bezierCurveTo(-0.56, -1.2, -0.44, -0.82, -0.68, -0.8); q.bezierCurveTo(-0.92, -0.8, -0.8, -1.2, -0.9, -1.36); q.bezierCurveTo(-0.98, -1.5, -1.1, -1.5, -1.2, -1.36); q.closePath();
};
/** Haarfarbe der Tolle samt Schatten und Licht: fast Schwarzes heller, dem Gesicht Ähnliches deutlich dunkler, damit sie sich absetzt */
function haarfarbe({ hair, skin }) {
  const voll = h => (h.length < 5 ? h.replace(/\w/g, "$&$&") : h), hell = h => [1, 3, 5].reduce((n, i) => n + parseInt(voll(h).slice(i, i + 2), 16) / 3, 0);
  const f = hell(hair) < 60 ? 0.16 : Math.abs(hell(hair) - hell(skin)) < 45 ? -0.5 : 0; return [f, f - 0.24, f + 0.22].map(k => shade(voll(hair), k));
}
/** n = Zeit, seit die Zunge die Haare hat; die Welle schnellt hoch und federt nach */
function tolle(c, p, r, n) {
  const zug = smooth(n / 0.13), hoch = mix(0.25, 1, zug) * (1 + Math.sin((n - 0.13) * 26) * 0.16 * Math.exp(-Math.max(0, n - 0.13) * 9) * (n > 0.13)), [haar, dunkel, licht] = haarfarbe(charById(p.ch)), l = w => w / r;
  c.translate(p.x, p.y); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round";
  c.save(); c.translate(0, -0.5); c.transform(1, 0, (1 - hoch) * 0.25, hoch, 0, 0); c.translate(0, 0.5);
  shape(c, TOLLE, null, "#fff", l(17)); shape(c, TOLLE, haar, INK, l(9));
  inside(c, TOLLE, () => {
    c.beginPath(); c.moveTo(1.1, -0.2); c.bezierCurveTo(1, -0.9, 0.3, -1.1, 0.5, -1.7); c.bezierCurveTo(0.8, -2, 1.2, -1.9, 1.6, -1.4); strich(c, 0.34, dunkel);
    c.beginPath(); c.moveTo(-0.3, -0.6); c.quadraticCurveTo(-0.34, -0.86, -0.28, -1.12); c.moveTo(0.42, -0.62); c.quadraticCurveTo(0.44, -0.8, 0.34, -0.96); strich(c, 0.1, licht);
  });
  shape(c, GUSS, SABBER, INK, l(5)); c.beginPath(); c.moveTo(-0.92, -1.72); c.quadraticCurveTo(-0.7, -2.04, -0.3, -2.1); strich(c, 0.13, "#fff");
  c.restore();
  // zwei dicke Tropfen: einer fällt von der Spitze, einer läuft die Wange hinab
  const sp = -0.5 - 1.02 * hoch;
  if (zug > 0.9) tropfen(c, 1.5, sp + 0.24 + 1.5 * clamp((n - 0.24) / 0.3, 0, 1) ** 2, 0.17 * smooth((n - 0.1) / 0.1));
  tropfen(c, -1.04, 0.1 + ((n * 1.3) % 1) * 0.75, 0.15);
}
function tropfen(c, x, y, g) { shape(c, q => { q.moveTo(x, y - g * 1.7); q.bezierCurveTo(x + g * 1.7, y + g * 0.2, x + g * 0.9, y + g * 1.2, x, y + g * 1.2); q.bezierCurveTo(x - g * 0.9, y + g * 1.2, x - g * 1.7, y + g * 0.2, x, y - g * 1.7); }, SABBER, INK, 0.06); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - g * 0.25, y + g * 0.3, g * 0.34, 0, TAU); c.fill(); }
/** Nasser Streifen vom Kinn bis zur Stirn; w = wie weit die Zunge schon ist */
function spur(c, p, r, w) {
  c.translate(p.x, p.y); c.scale(p.dir * r, r); const pfad = q => { q.moveTo(-0.3, 0.92); q.bezierCurveTo(-0.42, 0.4, -0.36, -0.2, -0.42, -0.7); q.lineTo(0.5, -0.7); q.bezierCurveTo(0.44, -0.1, 0.54, 0.3, 0.36, 0.9); q.quadraticCurveTo(0, 1.02, -0.3, 0.92); q.closePath(); };
  inside(c, q => q.rect(-1, 0.95 - 1.7 * w, 2, 2), () => { c.save(); c.globalAlpha *= 0.17; shape(c, pfad, SABBER, null); c.restore(); c.beginPath(); c.moveTo(-0.33, 0.62); c.bezierCurveTo(-0.38, 0.4, -0.34, 0.3, -0.35, 0.22); c.moveTo(0.43, 0.5); c.lineTo(0.44, 0.34); strich(c, 0.075, "#fff"); });
}

export default {
  dur: ENDE, still: BILD, hoch: 386, ball: true, react: { opp: ["dinoOpfer", 0], me: ["dinoHuepf", 0] },
  reaktionen: {
    dinoHuepf: (p, r, k) => (reducedMotion() ? null : { dy: huepf(k), feet: true }),
    dinoOpfer(p, r, k) {
      if (reducedMotion()) k = BILD;
      if (k < LECK) return { dy: huepf(k), feet: true };
      const n = k - LECK - 0.07, w = Math.max(0, k - OBEN);
      return { mood: "sad", dy: hub(k), feet: true, rot: -p.dir * 0.2 * wisch(k) * Math.cos(w * 30) * Math.exp(-w * 14), face: c => spur(c, p, r, wisch(k)), front: c => { if (n > 0) tolle(c, p, r, n); } };
    },
  },
  start(s, a) {
    // Gegner im Feld: Der Rex dreht sich zu ihm hin (seite) und landet so, dass die Schnauze vor ihm steht (halt)
    const ox = (s.ox - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende;
    s.xo = ox * s.ende; s.seite = ox < ZIEL - 40 ? 1 : -1; s.halt = clamp(ox + s.seite * 355, 30, ZIEL + 420);
    // Haltepunkt so, dass kein Spieler vor den Füßen des Rex steht
    const orte = s.pos.map(q => (q - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende), luft = z => Math.min(...orte.flatMap(o => STAND.map(f => Math.min(125, Math.abs(z - f - 8 - o)))));
    s.ziel = [470, 450, 490, 430, 510, 410, 530, 550, 570].reduce((m, z) => (luft(z) > luft(m) ? z : m));
    s.stirn = amKopf(lage(s, KOPF), 88, -98);
    a.shake(8);
  },
  back(c, s, a) {
    const t = s.t, p = lage(s, t), tritt = k => s.ziel + WEG - (k % 2 ? WEIT : NAH)[1 + (k >> 1)][1];
    TRITT.forEach((z, k) => einmal(s, "tritt" + k, z, () => {
      a.shake(12 + k * 4);
      for (let i = 0; i < a.n(7); i++) a.P({ type: "rock", ...welt(s, tritt(k) + rand(-70, 70), -4), vx: rand(-340, 340), vy: rand(-560, -240), life: rand(0.25, 0.42), size: rand(6, 11), col: i % 2 ? "#7a5a40" : "#2f9e4c", g: 1900, rot: rand(0, TAU), vr: rand(-10, 10) });
    }));
    einmal(s, "stoss", KOPF, () => a.shake(20)); einmal(s, "netz", NETZ, () => a.shake(16));
    einmal(s, "lande", LANDE, () => { a.shake(18); });
    feld(c, s, () => {
      // Bodenwelle: läuft als heller Ring mit dunkler Kante vom Auftritt weg
      [...TRITT.map((z, k) => [z, tritt(k), 230 + k * 50]), [LANDE, s.halt, 330]].forEach(([z, x, r]) => {
        const q = (t - z) / 0.3; if (q <= 0 || q >= 1 || a.calm) return;
        c.globalAlpha *= 1 - q ** 2; c.beginPath(); c.ellipse(x, 6, 50 + r * eo(q), 12 + 30 * eo(q), 0, 0, TAU); strich(c, 20 * (1 - q) + 5, "#14643a"); strich(c, 11 * (1 - q) + 3, "#fff6d8"); c.globalAlpha = s.deck;
      });
      const renn = smooth(p.los * 4), lauf = -p.blick;
      shape(c, ell(p.x, 5, 215 - p.hop * 2 - 60 * renn, 18), "rgba(8,30,30,.34)", null);
      const dreh = s.seite < 0 ? (t - SPRUNG) / (LANDE - SPRUNG) : 0;
      if (p.los > 0) tempo(c, p.x, lauf, p.los);
      const breit = (p.blick < 0 ? -1 : 1) * Math.max(0.8, Math.abs(p.blick)) * (1 + 0.14 * renn);   // beim Drehen gestaucht, beim Rennen gestreckt
      if (!a.calm) wirbel(c, p.x, dreh);
      at(c, p.x, 0, 0, -breit, () => rex(c, s, p, t, 1 / Math.abs(breit)), 1 - 0.08 * renn);
      if (a.calm) return;
      TRITT.forEach((z, k) => wolken(c, tritt(k), 80 + k * 22, (t - z) / 0.32, 1));
      wolken(c, s.halt - lauf * 90, 130, (t - LANDE + 0.05) / 0.26, -lauf);
      for (let k = 0; k < 4; k++) { const z = LOS + 0.01 + k * 0.03; if (t > z) wolken(c, lage(s, z).x, 90, (t - z) / 0.2, -lauf); }
    });
  },
  front(c, s, a) {
    const t = s.t, b = [s.stirn[0] - 14, s.stirn[1] - 20], [x, y] = ballOrt(t, b), flug = t > WEITER && t < NETZ + 0.1, haelt = t >= KOPF && t < WEITER, e = (t - KOPF) / 0.14;
    feld(c, s, () => {
      if (t > NETZ && t < NETZ + 0.34) netzbeule(c, s, t - NETZ);
      if (flug) {   // Schweif von der Stirn zum Ball, danach zieht er sich nach
        const q = clamp((t - NETZ) / 0.1, 0, 1), vx = mix(b[0], x, q), vy = mix(b[1], y, q), n = Math.hypot(x - b[0], y - b[1]) || 1, nx = -(y - b[1]) / n, ny = (x - b[0]) / n;
        for (const [w, col] of [[31, INK], [25, s.col], [12, "#fff"]]) shape(c, poly([[vx, vy], [x + nx * w, y + ny * w], [x - nx * w, y - ny * w]]), col, null);
      }
      if (e > 0 && e < 1) at(c, b[0] - 16, b[1] - 16, 0.2, back(e * 4) * (1 - smooth((e - 0.55) / 0.45)), () => { shape(c, star(0, 0, 32, 58, 10), "#fff", INK, L); shape(c, star(0, 0, 23, 41, 10), s.col, null); });
      const dr = Math.atan2(BEULE[1] - b[1], BEULE[0] - b[0]);
      drawBall(c, s.skin, x, y, 28, -Math.min(t, NETZ + 0.36) * 9, s.deck, haelt ? { k: 0.7, ang: dr } : flug && t < NETZ ? { k: 1.3, ang: dr } : null, { t });
      const leck = smooth((t - LANDE + 0.02) / 0.05) * (1 - smooth((t - OBEN) / 0.05)), g = 1 / s.gr;
      if (t > LANDE - 0.02) {
        const maul = amKopf(lage(s, t), 84, 40), xo = s.xo * g, yo = (hub(t) - 76) * g;
        if (t > OBEN + 0.02 && t < STOLZ) faden(c, amKopf(lage(s, t), 140, 20), [xo, yo - 108 * g], 26, 5);
        if (leck > 0.02) zunge(c, maul, [xo, yo], 62 * g, leck, wisch(t));
      }
    });
    einmal(s, "schleck", OBEN - 0.05, () => { for (let i = 0; i < a.n(14); i++) a.P({ type: "dot", x: s.ox + rand(-30, 30), y: welt(s, 0, 0).y - 130, vx: rand(-300, 300), vy: rand(-480, -120), g: 1300, life: rand(0.35, 0.6), size: rand(8, 15), col: i % 2 ? SABBER : "#fff" }); });
  },
  ton({ osc, noise }) {
    TRITT.forEach((z, k) => { osc("sine", 92 + k * 6, 32, 0.24, 0.5 + k * 0.07, z); noise(0.14, 0.3, "lowpass", 240, 0.7, z); });
    osc("triangle", 240, 880, 0.2, 0.16, TRITT[3]); noise(0.12, 0.14, "bandpass", 500, 1.2, KOPF - 0.12, 1800);                         // Kerze, Ausholen
    osc("square", 420, 130, 0.1, 0.24, KOPF); osc("sine", 170, 46, 0.2, 0.55, KOPF); noise(0.22, 0.22, "bandpass", 2400, 0.8, NETZ);      // Kopfstoß, Netz
    osc("sawtooth", 130, 330, 0.1, 0.17, KOPF + 0.03); osc("sawtooth", 330, 150, 0.12, 0.16, KOPF + 0.12); osc("sine", 86, 30, 0.24, 0.55, LANDE);        // Brüllen, Landung
    noise(0.2, 0.32, "bandpass", 500, 3, LECK, 2800); osc("sine", 260, 980, 0.2, 0.2, LECK); osc("sine", 900, 420, 0.07, 0.18, OBEN + 0.01);   // Schlecken
    for (let k = 0; k < 4; k++) osc("sine", 90, 40, 0.07, 0.3 - k * 0.06, LOS + 0.02 + k * 0.055);                                        // Galopp
  },
};
