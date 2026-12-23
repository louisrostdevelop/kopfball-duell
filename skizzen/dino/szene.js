// Dino „Rex-Kopfball“: Der Torschütze reitet einen T-Rex aufs Tor zu. Der Ball prallt aus dem Netz zurück, hüpft bei jedem
// Stampfer höher und wird vom Rex mit der Stirn wieder hineingedonnert. Danach springt der Rex brüllend zum Gegner herum,
// schleckt ihm die Haare steil und rennt davon.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { ENDE, GOAL_W, INK, L, TAU, W, at, auge, back, blit, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rand, rohr, shape, smooth, star, staub, strich, welt } from "../kit.js";

const HAUT = "#ffcb2e", HELL = "#ffe88a", DUNKEL = "#e8982a", FERN = "#b86a1f", BAUCH = "#fff3cf", FALTE = "#e3bd7c", STREIF = "#7a3fd0", ZUNGE = "#ff6f9f", SABBER = "#a9f0ff", STAUB = "rgba(255,244,214,.8)";
const RAND = 15;                                                      // weißer Rand um die ganze Figur
const TRITT = [0.1, 0.26, 0.42, 0.6], KOPF = 0.86, WEITER = 0.91, NETZ = 0.98, SPRUNG = 1.1, LANDE = 1.2, LECK = 1.24, LOS = 1.37;
const X0 = 1200, ZIEL = 470, HUFT = 150;                              // Hüfte: Start, Haltepunkt vor dem Tor, Höhe
const KG = 1.22;                                                      // Größe des Kopfs
const BEULE = [-78, -92];                                             // Einschlag im Netz

// ---------- Bewegung ----------
/** Haltung zu festen Zeiten, dazwischen weich: vor Schub nach vorn, y Stauchen, neig Rumpf, kx/ky Kopfgelenk, kopf Drehung, auf Maul, arm */
const HALTUNG = [
  [0.00, { vor: 0, y: 0, neig: 0.04, kx: 126, ky: -72, kopf: 0.02, auf: 0.26, arm: 0.35 }],
  [0.46, { vor: 0, y: 18, neig: 0.08, kx: 128, ky: -56, kopf: -0.02, auf: 0.22, arm: 0.35 }],       // duckt sich unter dem Schild durch
  [0.62, { vor: 0, y: 14, neig: 0.06, kx: 126, ky: -60, kopf: 0.02, auf: 0.22, arm: 0.35 }],
  [0.79, { vor: -62, y: 34, neig: -0.26, kx: 100, ky: -72, kopf: -0.2, auf: 0.05, arm: 0.9 }],      // ausholen
  [KOPF, { vor: 58, y: 0, neig: 0.12, kx: 158, ky: -84, kopf: 0.42, auf: 0.04, arm: -0.5 }],        // Stoß
  [WEITER, { vor: 60, y: 0, neig: 0.12, kx: 159, ky: -83, kopf: 0.43, auf: 0.04, arm: -0.5 }],      // Standbild
  [0.99, { vor: 40, y: 6, neig: 0.08, kx: 144, ky: -74, kopf: 0.2, auf: 0.12, arm: 0 }],
  [1.08, { vor: 0, y: 24, neig: -0.2, kx: 118, ky: -62, kopf: -0.12, auf: 0.62, arm: -0.5 }],       // brüllen
  [LANDE, { vor: 0, y: 20, neig: -0.04, kx: 126, ky: -66, kopf: 0.02, auf: 0.5, arm: -0.3 }],
  [LECK + 0.02, { vor: 0, y: 12, neig: 0.1, kx: 142, ky: -56, kopf: 0.12, auf: 0.36, arm: 0.2 }],   // schlecken
  [LOS - 0.02, { vor: -20, y: 22, neig: -0.08, kx: 118, ky: -68, kopf: -0.1, auf: 0.4, arm: 0 }],
  [ENDE, { vor: 0, y: 4, neig: 0.06, kx: 140, ky: -72, kopf: -0.04, auf: 0.42, arm: -0.4 }],
];
function haltung(t) {
  const i = Math.max(1, HALTUNG.findIndex(([z]) => z > t)), [z0, a] = HALTUNG[i - 1], [z1, b] = HALTUNG[i], q = smooth((t - z0) / (z1 - z0)), p = {};
  for (const n in a) p[n] = mix(a[n], b[n], q);
  return p;
}
const anlauf = t => (X0 - ZIEL) * (1 - (1 - clamp(t / 0.66, 0, 1)) ** 1.7);
/** Fuß im Anlauf (Strecke ab X0): steht fest, bis er in hohem Bogen zum nächsten Auftritt schwingt */
function schritt(t, plan) {
  let x = plan[0][1], y = 0;
  for (let k = 1; k < plan.length; k++) { const q = clamp((t - plan[k][0]) / 0.16 + 1, 0, 1); if (q > 0) { x = mix(plan[k - 1][1], plan[k][1], smooth(q)); y = -88 * Math.sin(Math.PI * q ** 1.5); } }
  return [x, y];
}
const NAH = [[0, -60], [TRITT[0], anlauf(TRITT[0]) + 95], [TRITT[2], X0 - ZIEL - 66]], WEIT = [[0, 70], [TRITT[1], anlauf(TRITT[1]) + 110], [TRITT[3], X0 - ZIEL + 92]];
/** Lage der ganzen Figur; blick 1 = zum Tor, -1 = ins Feld, dazwischen dreht sie sich im Sprung */
function lage(s, t) {
  const p = haltung(t), los = clamp((t - LOS) / (ENDE - LOS), 0, 1), sprung = clamp((t - SPRUNG) / (LANDE - SPRUNG), 0, 1), hop = Math.sin(sprung * Math.PI);
  let stoss = 0; for (const z of [...TRITT, LANDE]) if (t > z) stoss = Math.max(0, 1 - (t - z) / 0.12);
  p.los = los; p.hop = hop * 26; p.y += stoss * 13 - p.hop; p.neig += los * 0.05; p.wedel = Math.sin(t * 15) * (t > WEITER && t < LOS ? 1 : 0.55);
  p.blick = s.seite < 0 ? Math.cos(smooth(sprung) * Math.PI) : 1; p.jubel = smooth((t - 0.98) / 0.08) * (1 - los);
  p.x = mix(X0 - anlauf(t), s.halt, smooth(sprung)) - p.blick * (p.vor + 1800 * los ** 1.7);
  if (t < LANDE) { p.nah = schritt(t, NAH); p.weit = schritt(t, WEIT); for (const f of [p.nah, p.weit]) { f[0] -= anlauf(t) + p.vor; f[1] -= p.hop; } } else { p.nah = [-66, 0]; p.weit = [92, 0]; }
  if (los > 0) { const w = los * 13, lauf = v => [10 + 125 * Math.cos(w + v), Math.min(0, -85 * Math.sin(w + v))]; p.nah = lauf(2.4); p.weit = lauf(5.5); }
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
  const q = clamp((t - NETZ - 0.14) / 0.22, 0, 1); return [BEULE[0] + 16 * q, mix(BEULE[1], -26, q * q)];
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

/** Schweif: läuft spitz zu und schwingt; w = Ausschlag -1..1 */
function schweif(c, rd, w) {
  const P = [[-10, -8], [-140, 40], [-240, -40 - w * 40], [-372, -96 - w * 70]], N = 12, oben = [], mitte = [], unten = [];
  for (let k = 0; k <= N; k++) {
    const q = k / N, r = 1 - q, x = r ** 3 * P[0][0] + 3 * r * r * q * P[1][0] + 3 * r * q * q * P[2][0] + q ** 3 * P[3][0], y = r ** 3 * P[0][1] + 3 * r * r * q * P[1][1] + 3 * r * q * q * P[2][1] + q ** 3 * P[3][1], b = 70 * r ** 0.85 + 3;
    oben.push([x, y - b]); mitte.push([x, y + b * 0.2]); unten.push([x, y + b]);
  }
  const pfad = poly([...oben, ...unten.toReversed()]);
  if (rd) return teil(c, rd, pfad);
  shape(c, pfad, HAUT, null);
  inside(c, pfad, () => {
    shape(c, poly([...mitte, ...unten.toReversed()]), DUNKEL, null);
    c.fillStyle = STREIF; for (let k = 3; k < N; k += 2) { const [x, y] = oben[k], h = (unten[k][1] - y) * 0.72; c.beginPath(); c.moveTo(x - 15, y - 14); c.lineTo(x + 15, y - 6); c.lineTo(x + 4, y + h); c.fill(); }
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
    c.fillStyle = BAUCH; c.beginPath(); c.moveTo(kx + 44, ky - 10); c.bezierCurveTo(kx - 16, ky + 54, 70, 34, -30, 66); c.lineTo(20, 120); c.lineTo(kx + 90, ky + 90); c.fill();
    c.beginPath(); for (const v of [0.2, 0.42, 0.64, 0.84]) { const x = mix(kx + 4, -6, v), y = mix(ky + 36, 58, v ** 0.7); c.moveTo(x, y); c.lineTo(x + 46, y + 30); } strich(c, 5, FALTE);
  });
  shape(c, pfad, null, INK, L + 1);
  c.beginPath(); c.moveTo(-103, -34); c.bezierCurveTo(-112, 6, -96, 30, -76, 48); strich(c, 18, HAUT);   // Naht zum Schweif
}

/** Kopf mit Maul (0,0 = Kopfgelenk); froh: Augen zu vor Freude */
function kopf(c, rd, p, froh) {
  const kiefer = q => { q.moveTo(-34, -8); q.lineTo(134, 0); q.quadraticCurveTo(164, 12, 142, 38); q.quadraticCurveTo(66, 70, -4, 50); q.quadraticCurveTo(-46, 34, -34, -8); };
  const schaedel = q => { q.moveTo(-46, 40); q.bezierCurveTo(-82, -22, -62, -96, 10, -100); q.quadraticCurveTo(56, -102, 80, -72); q.bezierCurveTo(104, -82, 134, -88, 158, -72); q.bezierCurveTo(186, -54, 184, -6, 158, 8); q.quadraticCurveTo(112, 18, 66, 10); q.quadraticCurveTo(32, 6, 18, 24); q.quadraticCurveTo(0, 52, -46, 40); q.closePath(); };
  if (!rd && p.auf > 0.08) shape(c, q => { q.moveTo(10, 0); q.lineTo(150, 0); q.lineTo(-4 + 132 * Math.cos(p.auf), 16 + 132 * Math.sin(p.auf)); q.lineTo(0, 50); }, "#7d1838", INK, L);
  at(c, -4, 14, p.auf, 1, () => {
    if (!rd) { shape(c, q => { q.moveTo(14, 6); q.bezierCurveTo(50, -34, 92, -18, 124, 10); }, ZUNGE, INK, 4); shape(c, q => { for (const x of [100, 122, 142]) { q.moveTo(x - 9, 6); q.lineTo(x + 1, -13); q.lineTo(x + 9, 8); } }, "#fff", INK, 4); }
    teil(c, rd, kiefer, DUNKEL);
  });
  if (rd) return teil(c, rd, schaedel);
  blit(c, layer("dinoS-kopf", -90, -116, 196, 60, k => {
    shape(k, q => { for (const x of [64, 88, 112, 136, 158]) { q.moveTo(x - 12, 4); q.quadraticCurveTo(x, 42, x + 12, 4); } }, "#fff", INK, 4);
    shape(k, schaedel, HAUT, INK, L + 1);
    inside(k, schaedel, () => {
      k.fillStyle = DUNKEL; k.beginPath(); k.moveTo(-80, 6); k.quadraticCurveTo(40, 26, 190, -26); k.lineTo(190, 60); k.lineTo(-80, 60); k.fill();
      k.fillStyle = HELL; for (const [x, y, w, h] of [[30, -96, 44, 13], [134, -80, 28, 10]]) { k.beginPath(); k.ellipse(x, y, w, h, 0, 0, TAU); k.fill(); }
      k.fillStyle = STREIF; for (const [x, y, w] of [[-52, -72, 0.5], [-26, -92, 0.25], [6, -106, 0]]) at(k, x, y, -w, 1, () => { k.beginPath(); k.moveTo(-13, -14); k.lineTo(13, -14); k.lineTo(3, 44); k.fill(); });
    });
    shape(k, schaedel, null, INK, L + 1); shape(k, ell(156, -48, 8, 6, 0.4), INK, null); shape(k, ell(8, -8, 16, 11), "#ff8f6b", null);
  }, KG));
  if (froh) { c.beginPath(); c.arc(46, -42, 21, Math.PI * 1.08, TAU * 0.96); strich(c, 9, INK); return; }
  auge(c, 44, -46, 24, 0.35); c.beginPath(); c.moveTo(14, -84); c.lineTo(72, -66); strich(c, 11, INK);
}

/** Torschütze im Sattel wie beim Rodeo: eine Hand am Hals, die andere schwenkt den Hut; 0,0 = Sattel */
function reiter(c, s, p, t) {
  const stoss = smooth((t - 0.66) / 0.12) * (1 - smooth((t - 0.95) / 0.06)), h = Math.sin(t * 24), hx = mix(-78, -92, stoss) - 8 * h, hy = mix(-92 - 10 * p.jubel, -46, stoss) + 9 * h;
  c.save(); c.translate(0, -10 * Math.abs(Math.sin(t * 19)) * (1 - stoss));
  rohr(c, q => { q.moveTo(-22, -34); q.quadraticCurveTo(-58, -30, hx, hy); }, 14, s.col);
  at(c, hx - 2, hy - 8, -0.5 - 0.3 * h, 1, () => blit(c, layer("dinoS-hut" + s.col, -48, -48, 48, 20, k => {
    shape(k, q => { q.moveTo(-26, 2); q.quadraticCurveTo(-26, -42, -10, -38); q.quadraticCurveTo(0, -30, 10, -38); q.quadraticCurveTo(26, -42, 26, 2); q.closePath(); }, "#a55a2a", INK, L);
    shape(k, poly([[-25, -12], [25, -12], [26, 2], [-26, 2]]), s.col, INK, 3); shape(k, q => { q.moveTo(-43, -8); q.quadraticCurveTo(0, 6, 43, -8); q.quadraticCurveTo(30, 15, 0, 14); q.quadraticCurveTo(-30, 15, -43, -8); q.closePath(); }, "#c4743a", INK, L);
  })));
  shape(c, ell(hx, hy, 13), "#fff", INK, L);
  shape(c, q => { q.moveTo(-32, 2); q.quadraticCurveTo(-38, -46, 0, -50); q.quadraticCurveTo(38, -46, 32, 2); q.closePath(); }, s.col, INK, L);
  at(c, p.neig * 50, -82, p.neig * 0.7, 1, () => blit(c, layer("dinoS-reiter" + s.ch, -130, -130, 130, 100, k => drawHead(k, s.ch, 0, 0, 49, { dir: 1, mood: "happy", look: 0, t: 0 }))));
  rohr(c, q => { q.moveTo(22, -32); q.quadraticCurveTo(44, -14, p.kx - 40, p.ky + 38); }, 14, s.col); shape(c, ell(p.kx - 40, p.ky + 38, 13), "#fff", INK, L);
  c.restore();
}

function sattel(c, col) {
  blit(c, layer("dinoS-sattel" + col, -66, -36, 66, 84, k => {
    const decke = q => { q.moveTo(-54, -14); q.quadraticCurveTo(0, -2, 54, -26); q.lineTo(58, 50); q.quadraticCurveTo(4, 78, -50, 58); q.closePath(); };
    shape(k, decke, "#fff", INK, L + 1); at(k, 2, 22, 0, 0.8, () => shape(k, q => { q.moveTo(-54, -38); q.lineTo(54, -48); q.lineTo(56, 32); q.quadraticCurveTo(4, 56, -50, 40); q.closePath(); }, col, null));
    shape(k, star(28, 8, 10, 23), "#fff", INK, 4); shape(k, decke, null, INK, L + 1);
  }));
}

function arme(c, rd, p, t) {
  const schlag = Math.sin(t * (p.jubel > 0.4 ? 34 : 20)) * (p.jubel > 0.4 ? 0.42 : 0.16);
  for (const [x, y, col, v] of [[p.kx + 14, p.ky + 88, DUNKEL, -1], [p.kx - 24, p.ky + 112, HAUT, 1]]) at(c, x, y, p.arm + schlag * v, 1, () => {
    const pfad = q => { q.moveTo(0, 0); q.lineTo(36, 6); q.lineTo(52, -12); };
    if (rd) { c.beginPath(); pfad(c); strich(c, 28 + RAND, "#fff"); return; }
    shape(c, q => { q.moveTo(42, -16); q.lineTo(48, -42); q.lineTo(58, -18); q.moveTo(54, -20); q.lineTo(78, -30); q.lineTo(64, -6); }, "#fff", INK, 4); rohr(c, pfad, 19, col);
  });
}

function rex(c, s, p, t) {
  for (const rd of [true, false]) {
    bein(c, rd, 26, -HUFT + 6 + p.y, p.weit, true);
    at(c, 0, -HUFT + p.y, p.neig, 1, () => {
      schweif(c, rd, p.wedel + p.los * 0.6 - p.neig * 1.4); rumpf(c, rd, p);
      if (!rd) { at(c, -4, -40, 0, 1, () => { reiter(c, s, p, t); sattel(c, s.col); }); }
      arme(c, rd, p, t);
      at(c, p.kx, p.ky, p.kopf, KG, () => kopf(c, rd, p, t > KOPF - 0.02));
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
/** Zunge vom Maul [x, y] zum Gegner [gx, gy]: fährt aus, streicht von unten über das Gesicht bis über die Haare */
function zunge(c, [x, y], [gx, gy], r, aus, wisch) {
  const v = Math.sign(gx - x) || 1, tx = mix(x, gx + v * r * 0.15, aus), ty = mix(y, mix(gy + r * 0.9, gy - r * 1.5, wisch), aus), mx = mix(x, tx, 0.6), my = Math.max(y, ty) + 34 * aus, b = 17 + 10 * aus;
  const pfad = q => { q.moveTo(x, y - 15); q.quadraticCurveTo(mx, my - 26, tx - v * b, ty); q.bezierCurveTo(tx - v * b, ty - b * 1.5, tx + v * b, ty - b * 1.5, tx + v * b, ty); q.quadraticCurveTo(mx + v * 30, my + 30, x, y + 17); q.quadraticCurveTo(x - v * 14, y, x, y - 15); };
  shape(c, pfad, ZUNGE, INK, L + 1); c.beginPath(); c.moveTo(x + v * 8, y + 2); c.quadraticCurveTo(mx + v * 6, my + 4, tx, ty - 4); strich(c, 6, "#d8467c");
}

// ---------- Köpfe der echten Spieler ----------
/** Bei jedem Stampfer hüpfen beide Figuren hoch, beim nächsten höher; k = Zeit seit dem Tor */
function huepf(k) { let y = 0; TRITT.forEach((z, i) => { const q = (k - z) / 0.15; if (q > 0 && q < 1) y = -(14 + i * 9) * 4 * q * (1 - q); }); return y; }
/** Nass geschleckt: Haare als steife Sabbertolle, glänzende Spur auf der Wange, Tropfen */
function tolle(c, p, r, k) {
  const auf = back(k / 0.16), schw = 1 + Math.sin(k * 22) * 0.12 * Math.exp(-k * 4);
  c.translate(p.x, p.y); c.scale(p.dir, 1); c.lineJoin = c.lineCap = "round";
  at(c, 0, -r * 0.5, 0, 1, () => {
    const h = r * auf * schw;
    shape(c, q => { q.moveTo(-r * 0.98, r * 0.12); q.quadraticCurveTo(-r * 1.2, -h * 0.5, -r * 1.02, -h * 0.95); q.quadraticCurveTo(-r * 0.75, -h * 0.75, -r * 0.6, -h * 0.62); q.quadraticCurveTo(-r * 0.6, -h * 1.1, -r * 0.3, -h * 1.55); q.quadraticCurveTo(-r * 0.12, -h * 1.05, 0, -h * 0.8); q.quadraticCurveTo(r * 0.12, -h * 1.2, r * 0.52, -h * 1.42); q.quadraticCurveTo(r * 0.5, -h * 0.95, r * 0.6, -h * 0.62); q.quadraticCurveTo(r * 0.8, -h * 0.75, r * 1.12, -h * 0.72); q.quadraticCurveTo(r * 0.98, -h * 0.2, r * 0.98, r * 0.14); q.quadraticCurveTo(r * 0.86, r * 0.42, r * 0.74, r * 0.06); q.quadraticCurveTo(r * 0.4, -r * 0.16, r * 0.24, 0); q.quadraticCurveTo(r * 0.1, r * 0.3, -r * 0.04, -r * 0.06); q.quadraticCurveTo(-r * 0.4, -r * 0.2, -r * 0.62, r * 0.04); q.quadraticCurveTo(-r * 0.8, r * 0.62, -r * 0.98, r * 0.12); q.closePath(); }, SABBER, INK, 5);
    c.beginPath(); c.moveTo(-r * 0.9, -h * 0.24); c.quadraticCurveTo(-r * 0.98, -h * 0.5, -r * 0.92, -h * 0.68); c.moveTo(-r * 0.34, -h * 0.5); c.quadraticCurveTo(-r * 0.38, -h * 0.9, -r * 0.27, -h * 1.16); c.moveTo(r * 0.24, -h * 0.5); c.quadraticCurveTo(r * 0.24, -h * 0.86, r * 0.38, -h * 1.06); strich(c, 7, "#fff");
  });
  for (const [f, o] of [[-1.06, 0.1], [1.1, 0.6]]) { const h = (k * 1.4 + o) % 1; shape(c, q => { const x = f * r, y = -r * 0.1 + h * r * 1.1; q.moveTo(x, y - 13); q.quadraticCurveTo(x + 11, y + 6, x, y + 8); q.quadraticCurveTo(x - 11, y + 6, x, y - 13); }, SABBER, INK, 3); }
}

export default {
  dur: ENDE, still: 0.95, hoch: 370, ball: true, react: { opp: ["dinoOpfer", 0], me: ["dinoHuepf", 0] },
  reaktionen: {
    dinoHuepf: (p, r, k) => (reducedMotion() ? null : { dy: huepf(k), feet: true }),
    dinoOpfer(p, r, k) {
      if (reducedMotion()) return { mood: "sad" };
      const n = k - LECK - 0.05; if (n < 0) return { dy: huepf(k), feet: true };
      return { mood: "sad", rot: Math.sin(n * 34) * 0.16 * Math.exp(-n * 5), face: c => { c.globalAlpha = 0.6; shape(c, ell(p.x + p.dir * r * 0.5, p.y + r * 0.3, r * 0.2, r * 0.5, p.dir * 0.3), SABBER, null); }, front: c => tolle(c, p, r, n) };
    },
  },
  start(s, a) {
    // Gegner im Feld: Der Rex dreht sich zu ihm hin (seite) und landet so, dass die Schnauze vor ihm steht (halt)
    const ox = (s.ox - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende;
    s.xo = ox * s.ende; s.seite = ox < ZIEL - 40 ? 1 : -1; s.halt = clamp(ox + s.seite * 395, 30, ZIEL + 380);
    s.stirn = amKopf(lage(s, KOPF), 88, -98);
    a.shake(8);
  },
  back(c, s, a) {
    const t = s.t, p = lage(s, t), tritt = k => X0 - (k % 2 ? WEIT : NAH)[1 + (k >> 1)][1];
    TRITT.forEach((z, k) => einmal(s, "tritt" + k, z, () => {
      a.shake(12 + k * 4); staub(s, a, tritt(k), 95, 10 + k * 3, STAUB);
      for (let i = 0; i < a.n(7); i++) a.P({ type: "rock", ...welt(s, tritt(k) + rand(-70, 70), -4), vx: rand(-340, 340), vy: rand(-560, -240), life: rand(0.4, 0.7), size: rand(6, 11), col: i % 2 ? "#7a5a40" : "#2f9e4c", g: 1900, rot: rand(0, TAU), vr: rand(-10, 10) });
    }));
    einmal(s, "stoss", KOPF, () => a.shake(20)); einmal(s, "netz", NETZ, () => a.shake(16));
    einmal(s, "lande", LANDE, () => { a.shake(18); staub(s, a, s.halt, 130, 16, STAUB); });
    if (t > LOS && s.staubt !== (s.staubt = Math.floor(t * 30))) staub(s, a, p.x + p.blick * 60, 60, 7, STAUB);
    feld(c, s, () => {
      // Bodenwelle: läuft als heller Ring mit dunkler Kante vom Auftritt weg
      [...TRITT.map((z, k) => [z, tritt(k), 230 + k * 50]), [LANDE, s.halt, 380]].forEach(([z, x, r]) => {
        const q = (t - z) / 0.3; if (q <= 0 || q >= 1 || a.calm) return;
        c.globalAlpha *= 1 - q ** 2; c.beginPath(); c.ellipse(x, 6, 50 + r * eo(q), 12 + 30 * eo(q), 0, 0, TAU); strich(c, 20 * (1 - q) + 5, "#14643a"); strich(c, 11 * (1 - q) + 3, "#fff6d8"); c.globalAlpha = s.deck;
      });
      shape(c, ell(p.x, 5, 215 - p.hop * 2, 18), "rgba(8,30,30,.34)", null);
      const breit = (p.blick < 0 ? -1 : 1) * Math.max(0.6, Math.abs(p.blick));   // beim Drehen nie schmal wie Papier
      at(c, p.x, 0, 0, -breit, () => rex(c, s, p, t), 1);
    });
  },
  front(c, s, a) {
    const t = s.t, b = [s.stirn[0] - 14, s.stirn[1] - 20], [x, y] = ballOrt(t, b), flug = t > WEITER && t < NETZ + 0.1, haelt = t >= KOPF && t < WEITER, e = (t - KOPF) / 0.17;
    feld(c, s, () => {
      if (t > NETZ && t < NETZ + 0.34) netzbeule(c, s, t - NETZ);
      if (flug) {   // Schweif von der Stirn zum Ball, danach zieht er sich nach
        const q = clamp((t - NETZ) / 0.1, 0, 1), vx = mix(b[0], x, q), vy = mix(b[1], y, q), n = Math.hypot(x - b[0], y - b[1]) || 1, nx = -(y - b[1]) / n, ny = (x - b[0]) / n;
        for (const [w, col] of [[31, INK], [25, s.col], [12, "#fff"]]) shape(c, poly([[vx, vy], [x + nx * w, y + ny * w], [x - nx * w, y - ny * w]]), col, null);
      }
      if (e > 0 && e < 1) at(c, b[0] + 6, b[1] + 8, 0.2, back(e * 4) * (1 - smooth((e - 0.55) / 0.45)), () => { shape(c, star(0, 0, 36, 64, 10), "#fff", INK, L); shape(c, star(0, 0, 25, 44, 10), s.col, null); });
      const dr = Math.atan2(BEULE[1] - b[1], BEULE[0] - b[0]);
      drawBall(c, s.skin, x, y, 28, -Math.min(t, NETZ + 0.36) * 9, s.deck, haelt ? { k: 0.7, ang: dr } : flug && t < NETZ ? { k: 1.3, ang: dr } : null, { t });
      if (t > 1.02 && t < SPRUNG + 0.06) {   // Brüllen: Schallbögen vor dem Maul
        const p = lage(s, t), [mx, my] = amKopf(p, 150, 34), k = (t - 1.02) / 0.14; c.beginPath();
        for (const r of [50, 88, 126]) { const g = r * (0.75 + 0.45 * k); c.moveTo(mx - g * Math.cos(0.5), my - g * Math.sin(0.5)); c.arc(mx, my, g, Math.PI + 0.5, Math.PI - 0.5, true); }
        c.globalAlpha *= smooth((1 - k) * 3); strich(c, 20, INK); strich(c, 11, "#fff"); c.globalAlpha = s.deck;
      }
      const leck = smooth((t - LANDE) / 0.05) * (1 - smooth((t - LOS + 0.05) / 0.06));
      if (leck > 0.02 && !a.calm) { const g = 1 / s.gr; zunge(c, amKopf(lage(s, t), 92, 36), [s.xo * g, -76 * g], 54 * g, leck, smooth((t - LECK) / 0.08)); }
    });
    einmal(s, "schleck", LECK + 0.05, () => { for (let i = 0; i < a.n(14); i++) a.P({ type: "dot", x: s.ox + rand(-30, 30), y: welt(s, 0, 0).y - 130, vx: rand(-300, 300), vy: rand(-480, -120), g: 1300, life: rand(0.35, 0.6), size: rand(6, 12), col: i % 2 ? SABBER : "#fff" }); });
  },
  ton({ osc, noise }) {
    TRITT.forEach((z, k) => { osc("sine", 92 + k * 6, 32, 0.24, 0.5 + k * 0.07, z); noise(0.14, 0.3, "lowpass", 240, 0.7, z); });
    osc("triangle", 240, 880, 0.2, 0.16, TRITT[3]); noise(0.12, 0.14, "bandpass", 500, 1.2, 0.74, 1800);                                // Kerze, Ausholen
    osc("square", 420, 130, 0.1, 0.24, KOPF); osc("sine", 170, 46, 0.2, 0.55, KOPF); noise(0.22, 0.22, "bandpass", 2400, 0.8, NETZ);      // Kopfstoß, Netz
    osc("sawtooth", 130, 330, 0.12, 0.17, 1.0); osc("sawtooth", 330, 150, 0.16, 0.16, 1.1); osc("sine", 86, 30, 0.24, 0.55, LANDE);        // Brüllen, Landung
    noise(0.16, 0.3, "bandpass", 500, 3, LECK, 2800); osc("sine", 260, 980, 0.16, 0.2, LECK);                                             // Schlecken
    for (let k = 0; k < 4; k++) osc("sine", 90, 40, 0.07, 0.3 - k * 0.06, LOS + 0.02 + k * 0.055);                                        // Galopp
  },
};
