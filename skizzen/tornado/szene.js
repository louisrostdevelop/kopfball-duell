// Tornado: Ein Papier-Wirbelwind fegt aus dem Tor, saugt beide Spieler vom Rasen und verpufft in einer Zuckerwattewolke zum
// Karussell. Der Schütze reitet jubelnd das Einhorn, der Gegner zuckelt auf der Schnecke hinterher, der Ball sitzt als Knauf
// auf der Dachspitze. Zum Schluss wirft der Wirbel beide ab und zieht sich mit dem Ball ins Tor zurück.
import { COL, ENDE, GOAL_W, INK, L, TAU, W, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rng, rohr, shade, shape, smooth, star, staub, strich } from "../kit.js";
import { drawShoe } from "/js/ui/render/art.js";

const BUNT = ["#ff3f8e", "#ff8a1f", "#ffd83a", "#27c7e8", "#8a4dff"];
const HEBT = [0.05, 0.14];                        // Abheben von Schütze und Gegner
const AUF = 0.55, ZU = 1.27, WIRFT = 1.23, LANDET = 1.46;   // Wirbel wird Karussell, wieder Wirbel; Abwurf und Landung der Spieler
const HEIM = 1.29, PUFF = 1.555;                    // Rückzug ins Tor, letzter Puff
const R = 330, DACH = 300, TRAUFE = -248, BODEN = -30, FIRST = 42, KOPF = 62, HOCH = 286, TEMPO = 2.3;

// ---------- Wirbel aus Papierbändern; 0,0 = Fuß ----------
/** Mitte und halbe Breite des Trichters in der Höhe q (0 unten, 1 oben) */
const mitte = (t, q) => Math.sin(t * 7 - q * 4.2) * 22 * (1 - q * 0.6);
const breite = q => 22 + 160 * q ** 0.9;
function wirbel(c, t, h) {
  const n = 8, bh = h / n;
  // Öffnung oben mit kreisenden Ringen
  const wo = breite(1), xo = mitte(t, 1), ry = wo * 0.17, yo = ry - h;
  shape(c, ell(xo, yo, wo + 6, ry + 8), "#146b80", INK, L + 1);
  c.beginPath(); for (const r of [0.74, 0.42]) { const a = t * 11 + r * 5; c.moveTo(xo + Math.cos(a) * wo * r, yo + Math.sin(a) * ry * r); c.ellipse(xo, yo, wo * r, ry * r, 0, a, a + 4.2); } strich(c, 6, BUNT[0]);
  for (let k = 0; k < n; k++) {
    const q = (k + 0.5) / n, qu = Math.max(0, q - 0.55 / n), w = breite(q), wu = breite(qu), x = mitte(t, q), xu = mitte(t, qu), d = w * 0.45, col = BUNT[k % 5], schraeg = Math.min(20, w * 0.13), seite = k % 2 ? 1 : -1;
    const y = -k * bh, oben = y - bh * 1.25 + (k === n - 1 ? bh * 0.25 + w * 0.17 : 0), li = x - w, re = x + w, zi = 30 * Math.min(1, w / 90) * (0.75 + 0.25 * Math.sin(t * 11 + k * 2));
    // Band: an einer Seite steht ein Papierzipfel ab
    const band = p => {
      p.moveTo(li, oben - seite * schraeg * 0.3);
      if (seite < 0) p.quadraticCurveTo(li - zi, oben + bh * 0.1, li - zi * 1.2, oben + bh * 0.55);
      p.lineTo(xu - wu, y + schraeg * 0.3); p.quadraticCurveTo(x, y + d, xu + wu, y - schraeg * 0.3);
      if (seite > 0) { p.lineTo(re + zi * 1.2, oben + bh * 0.55); p.quadraticCurveTo(re + zi, oben + bh * 0.1, re, oben - schraeg * 0.3); } else p.lineTo(re, oben + schraeg * 0.3);
      p.quadraticCurveTo(x, oben + d, li, oben - seite * schraeg * 0.3); p.closePath();
    };
    shape(c, band, col, null);
    // Schatten rechts unten, darauf wandernde helle Streifen: das dreht sich
    c.beginPath(); c.moveTo(xu - wu, y + schraeg * 0.3); c.quadraticCurveTo(x, y + d, xu + wu, y - schraeg * 0.3); c.lineTo(re, oben + bh * 0.2); c.quadraticCurveTo(x + w * 0.3, y + d * 0.5 - bh * 0.25, xu - wu, y + schraeg * 0.3); c.fillStyle = shade(col, -0.24); c.fill();
    c.beginPath();
    for (let j = 0; j < 3; j++) {
      const a = (t * 11 + k * 1.9 + j * TAU / 3) % TAU; if (a > Math.PI) continue;
      const u0 = -Math.cos(a), u1 = -Math.cos(Math.min(Math.PI, a + 0.5)), um = (u0 + u1) / 2, yy = u => oben + bh * 0.42 + (1 - u * u) * d * 0.5;
      c.moveTo(x + u0 * w * 0.94, yy(u0)); c.quadraticCurveTo(x + um * w * 0.94, yy(um) + 1, x + u1 * w * 0.94, yy(u1));
    }
    strich(c, 8, "rgba(255,255,255,.85)"); shape(c, band, null, INK, L);
  }
}
/** l: je Farbe eine Liste [x, y, Größe, Drehung]; je Farbe ein Pfad */
function schnipsel(c, l) {
  l.forEach((m, k) => {
    c.beginPath(); for (const [x, y, g, d] of m) { const cx = Math.cos(d) * g, sx = Math.sin(d) * g, f = 0.25 + 0.35 * Math.abs(Math.cos(d * 1.7)); c.moveTo(x - cx + sx * f, y - sx - cx * f); c.lineTo(x + cx + sx * f, y + sx - cx * f); c.lineTo(x + cx - sx * f, y + sx + cx * f); c.lineTo(x - cx - sx * f, y - sx + cx * f); c.closePath(); }
    strich(c, 5, INK); c.fillStyle = BUNT[k]; c.fill();
  });
}
/** Papier auf Kreisbahnen um den Trichter, vordere oder hintere Hälfte */
function kreisend(c, t, h, zahl, vorn) {
  const r = rng(77), l = BUNT.map(() => []);
  for (let i = 0; i < zahl; i++) {
    const q = r(0.04, 0.95), a = r(0, TAU) + t * r(5, 9), f = r(1.1, 1.5), g = r(9, 16), d = r(0, 6) + t * r(5, 12); if (Math.sin(a) > 0 !== vorn) continue;
    const w = breite(q) * f + 14; l[i % 5].push([mitte(t, q) + Math.cos(a) * w, -q * h + Math.sin(a) * w * 0.2, g, d]);
  }
  schnipsel(c, l);
}
/** Papier fliegt aus der Wolke nach allen Seiten weg und bleibt liegen; k: Zeit seitdem */
function wurf(c, k, zahl, weg, seed) {
  const r = rng(seed), l = BUNT.map(() => []);
  for (let i = 0; i < zahl; i++) { const e = k - r(0, 0.05), vx = r(-2300, 2300), vy = r(-420, 300), g = r(9, 15) * weg, liegt = r(-14, 34), d = r(0, 6) + e * r(4, 10), z = (1 - Math.exp(-2.6 * e)) / 2.6; if (e > 0 && g > 4) l[i % 5].push([vx * z, Math.min(liegt, -190 + vy * z + 420 * e * e), g, d]); }
  schnipsel(c, l);
}
/** Zuckerwattewolke um 0,0: auf 0..1 quillt sie heraus, weg 0..1 zerfällt sie in Flocken */
function wolke(c, rx, ry, auf, weg) {
  if (auf <= 0 || weg >= 1) return;
  const g = smooth(auf), l = [[0, 0, 0.95 * ry]];
  for (let i = 0; i < 6; i++) { const w = i / 6 * TAU + 0.3; l.push([Math.cos(w) * rx * 0.45, Math.sin(w) * ry * 0.4, 0.6 * ry]); }
  for (let i = 0; i < 11; i++) { const w = i / 11 * TAU; l.push([Math.cos(w) * rx, Math.sin(w) * ry * 0.85, ry * (i % 2 ? 0.36 : 0.5)]); }
  const kreise = (dr, f, dx, dy) => { c.beginPath(); for (const [x, y, r] of l) { const rr = r * g * (1 - weg) * f + dr, s = g * (1 + weg * 0.55); if (rr < 3) continue; const X = x * s + dx * r, Y = y * s + dy * r; c.moveTo(X + rr, Y); c.arc(X, Y, rr, 0, TAU); } };
  kreise(6 * (1 - weg), 1, 0, 0); c.fillStyle = INK; c.fill();
  kreise(0, 1, 0, 0); c.fillStyle = "#ff9cc8"; c.fill();
  kreise(0, 0.8, -0.06 * (1 - weg), -0.13 * (1 - weg)); c.fillStyle = "#ffc4de"; c.fill();
  // Glanz auf den Randbauschen, Kringel wie gesponnener Zucker in der Mitte
  l.splice(0, 7); kreise(0, 0.32, -0.26 * (1 - weg), -0.36 * (1 - weg)); c.fillStyle = "#fff0f7"; c.fill();
  if (weg > 0) return;
  c.beginPath(); for (const [x, y, w] of [[-0.42, -0.2, 0.4], [0.05, -0.38, 2], [0.5, -0.1, 1], [-0.1, 0.3, 3], [0.42, 0.42, 5]]) for (let j = 0; j < 12; j++) { const a = w + j * 0.55, q = ry * g * 0.26 * (1 - j / 13); c[j ? "lineTo" : "moveTo"](x * rx * g + Math.cos(a) * q, y * ry * g + Math.sin(a) * q); } strich(c, 6 * g, "#ff7db4");
}

// ---------- Reittiere; 0,0 = Boden unter der Mitte, Blick nach +x, der Kopf des Reiters kommt darüber ----------
/** Spitzes, geringeltes Horn von der Mitte des Ansatzes zur Spitze, weiß umrandet: hebt sich von jedem Hintergrund ab */
function horn(k, x0, y0, x1, y1, b) {
  const len = Math.hypot(x1 - x0, y1 - y0), form = poly([[0, -b], [len, 0], [0, b]]);
  at(k, x0, y0, Math.atan2(y1 - y0, x1 - x0), 1, () => {
    shape(k, form, "#fff", "#fff", 17); shape(k, form, COL.gold, INK, 8);
    inside(k, form, () => { k.fillStyle = COL.gold; k.fillRect(0, -b, len, b * 2); k.fillStyle = "#ffef9a"; k.fillRect(0, -b, len, b * 0.8); k.beginPath(); for (let i = 0; i < 5; i++) { k.moveTo(4 + i * len / 5, -b); k.lineTo(12 + i * len / 5, b); } strich(k, 5, "#e08a00"); });
  });
}
const TIER = {
  einhorn(k, col) {
    // Schweif, hintere Beine, Leib mit gesenktem Kopf in einem Zug, vordere Beine
    BUNT.slice(0, 4).forEach((f, i) => rohr(k, q => { q.moveTo(-80, -96 + i * 7); q.bezierCurveTo(-116, -116 + i * 12, -98, -62 + i * 10, -130 + i * 8, -40 + i * 12); }, 11, f));
    const bein = (pts, f) => { rohr(k, q => pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))), 17, f); const [x, y] = pts[2]; shape(k, box(x - 13, y - 5, 26, 15, 5), COL.gold, INK, 4); };
    bein([[-46, -62], [-58, -34], [-44, -10]], "#d9d6f2"); bein([[52, -62], [84, -44], [80, -16]], "#d9d6f2");
    const leib = q => {
      q.moveTo(-90, -66); q.bezierCurveTo(-96, -112, -56, -112, -30, -106); q.quadraticCurveTo(10, -98, 40, -108); q.quadraticCurveTo(62, -118, 72, -142);
      q.quadraticCurveTo(84, -176, 116, -168); q.quadraticCurveTo(134, -160, 146, -138); q.quadraticCurveTo(172, -126, 168, -106); q.quadraticCurveTo(160, -88, 132, -98); q.quadraticCurveTo(116, -100, 110, -84);
      q.bezierCurveTo(104, -50, 74, -40, 30, -44); q.quadraticCurveTo(-10, -36, -46, -42); q.quadraticCurveTo(-86, -42, -90, -66); q.closePath();
    };
    shape(k, leib, "#fff", null);
    inside(k, leib, () => {
      k.fillStyle = "#d9d6f2"; k.beginPath(); k.moveTo(-100, -62); k.quadraticCurveTo(-20, -46, 60, -62); k.quadraticCurveTo(88, -72, 100, -98); k.lineTo(150, -92); k.lineTo(110, -20); k.lineTo(-100, -20); k.fill();
      shape(k, ell(161, -110, 18, 17), "#ffc2dc", null);
      // Satteldecke: violett, damit sich der Schuh in der Teamfarbe abhebt
      const decke = q => { q.moveTo(-68, -120); q.lineTo(24, -120); q.quadraticCurveTo(32, -76, 20, -62); q.quadraticCurveTo(-18, -50, -60, -62); q.quadraticCurveTo(-72, -80, -68, -120); };
      shape(k, decke, "#7a3fe0", INK, 16); shape(k, decke, null, COL.gold, 8);
    });
    shape(k, leib, null, INK, L + 1);
    bein([[-72, -60], [-92, -34], [-104, -8]], "#fff"); bein([[72, -56], [112, -62], [118, -32]], "#fff");
    // Zaumzeug in der Teamfarbe, Gesicht, Ohr, Horn, Mähne
    k.beginPath(); k.moveTo(130, -156); k.quadraticCurveTo(124, -128, 132, -100); k.moveTo(126, -124); k.quadraticCurveTo(84, -106, 40, -108); strich(k, 12, INK); strich(k, 6, col);
    shape(k, ell(112, -138, 9.5, 13), INK, null); shape(k, ell(115.5, -143, 4.2), "#fff", null); shape(k, ell(164, -116, 3, 4), "#b0567c", null); shape(k, ell(104, -115, 10, 7), "#ffb0cf", null);
    k.beginPath(); k.arc(148, -110, 12, 0.5, 2); strich(k, 4, INK);
    horn(k, 122, -158, 176, -218, 14);
    shape(k, q => { q.moveTo(84, -160); q.quadraticCurveTo(78, -196, 94, -202); q.quadraticCurveTo(110, -184, 106, -164); q.closePath(); }, "#fff", INK, L);
    [[102, -170, 18, 12, 0.3], [82, -160, 18, 14, 1], [68, -140, 18, 14, 1.3], [58, -118, 18, 13, 1.1]].forEach(([x, y, a, b, w], i) => shape(k, ell(x, y, a, b, w), BUNT[i], INK, 4));
  },
  schnecke(k) {
    const leib = q => { q.moveTo(-164, 2); q.quadraticCurveTo(-120, -28, -40, -34); q.lineTo(46, -36); q.quadraticCurveTo(76, -44, 82, -84); q.quadraticCurveTo(88, -124, 120, -120); q.quadraticCurveTo(154, -114, 148, -68); q.quadraticCurveTo(146, -20, 154, -6); q.quadraticCurveTo(152, 4, 134, 4); q.closePath(); };
    for (const [x, o] of [[102, -14], [132, 14]]) rohr(k, q => { q.moveTo(x, -106); q.quadraticCurveTo(x + o * 0.2, -130, x + o, -150); }, 11, "#a8dc3e");
    shape(k, leib, "#b9ea4c", null); inside(k, leib, () => { k.fillStyle = "#86bf2e"; k.beginPath(); k.moveTo(-170, -8); k.quadraticCurveTo(30, -26, 104, -14); k.quadraticCurveTo(133, -30, 133, -126); k.lineTo(170, -126); k.lineTo(170, 10); k.lineTo(-170, 10); k.fill(); }); shape(k, leib, null, INK, L + 1);
    // genervte Augen: groß, halb zu, Blick zum Reiter hinauf; schiefer Mund
    for (const [x, r] of [[84, 27], [147, 27]]) {
      const a = ell(x, -166, r, r); shape(k, a, "#fff", "#fff", 13);
      shape(k, ell(x - 7, -158, 10, 11), INK, null); shape(k, ell(x - 4, -162, 3.5), "#fff", null);
      inside(k, a, () => { k.fillStyle = "#86bf2e"; k.fillRect(x - r, -200, r * 2, 33); k.fillStyle = "#b9ea4c"; k.fillRect(x - r, -200, r * 2, 18); k.fillStyle = INK; k.fillRect(x - r, -169, r * 2, 6); }); shape(k, a, null, INK, L + 1);
    }
    shape(k, ell(104, -78, 11, 7), "#ff9dbd", null); k.beginPath(); k.moveTo(112, -56); k.quadraticCurveTo(126, -70, 142, -58); strich(k, 6, INK);
    // Haus mit Spirale
    const haus = ell(-104, -68, 60, 58); shape(k, haus, "#ff7fb6", null); inside(k, haus, () => { shape(k, ell(-90, -48, 66, 56), "#e04f92", null); shape(k, ell(-108, -74, 51, 46), "#ff7fb6", null); shape(k, ell(-132, -100, 18, 9, -0.7), "#ffd0e4", null); }); shape(k, haus, null, INK, L + 1);
    k.beginPath(); for (let i = 0; i < 44; i++) { const a = 0.5 + i * 0.3, r = 48 * (1 - i / 46); k[i ? "lineTo" : "moveTo"](-104 + Math.cos(a) * r, -68 + Math.sin(a) * r * 0.96); } strich(k, 7, "#8c1f5c");
  },
};
const tier = (c, name, col) => blit(c, layer("to-" + name + col, -175, -240, 195, 20, k => TIER[name](k, col)));

// ---------- Karussell; dreh: Drehwinkel ----------
/** n Punkte auf der vorderen Hälfte einer Ellipse, wandern mit der Drehung von links nach rechts; [x, y, Nummer] */
const rund = (n, dreh, rx, y, ry) => { const teil = Math.PI / n, v = Math.floor(dreh / teil), l = []; for (let i = 0; i < n; i++) { const w = i * teil + dreh % teil; l.push([-Math.cos(w) * rx, y + Math.sin(w) * ry, i - v + 6000]); } return l; };
/** Lampen: jede dritte strahlt hell, so sieht man die Drehung */
function lampen(c, pts, r) {
  c.beginPath(); for (const [x, y] of pts) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } strich(c, 7, INK); c.fillStyle = "#ffc21a"; c.fill();
  c.beginPath(); for (const [x, y, i] of pts) { if (i % 3) continue; c.moveTo(x + r + 2, y); c.arc(x, y, r + 2, 0, TAU); } c.fillStyle = "#fffde0"; c.fill();
}
function boden(c, s, dreh) {
  const rand = q => { q.ellipse(0, -2, R, 36, 0, 0, Math.PI); q.lineTo(-R, BODEN); q.ellipse(0, BODEN, R, 36, 0, Math.PI, 0, true); q.closePath(); };
  blit(c, layer("to-boden" + s.col, -350, -78, 350, 54, k => {
    shape(k, ell(0, 8, R + 14, 40), "rgba(0,20,30,.3)", null);
    shape(k, rand, s.col, null); inside(k, rand, () => shape(k, q => { q.ellipse(0, 16, R + 6, 36, 0, 0, Math.PI); q.lineTo(-R - 6, 60); q.lineTo(R + 6, 60); }, shade(s.col, -0.28), null)); shape(k, rand, null, INK, L + 2);
    shape(k, ell(0, BODEN, R, 36), "#ffedc4", INK, L + 1); k.beginPath(); k.ellipse(0, BODEN, R - 22, 28, 0, 0, TAU); strich(k, 5, "#e8b566");
  }));
  c.beginPath(); for (let i = 0; i < 9; i++) { const w = i * TAU / 9 - dreh; c.moveTo(Math.cos(w) * 70, BODEN + Math.sin(w) * 7); c.lineTo(Math.cos(w) * (R - 24), BODEN + Math.sin(w) * 27); } strich(c, 4, "#e8b566");
  lampen(c, rund(13, dreh, R - 4, -10, 35), 8);
}
/** Mittelsäule: hell und ruhig, goldene Ringe oben und unten */
const saeule = c => blit(c, layer("to-saeule", -60, TRAUFE - 6, 60, BODEN + 16, k => {
  const s = q => { q.moveTo(-28, TRAUFE); q.lineTo(-28, BODEN - 14); q.quadraticCurveTo(-32, BODEN - 4, -46, BODEN); q.quadraticCurveTo(0, BODEN + 16, 46, BODEN); q.quadraticCurveTo(32, BODEN - 4, 28, BODEN - 14); q.lineTo(28, TRAUFE); q.closePath(); };
  shape(k, s, "#fff4dc", null); inside(k, s, () => { k.fillStyle = "#f0d3a2"; k.fillRect(10, TRAUFE, 50, 300); k.fillStyle = "#fff"; k.fillRect(-20, TRAUFE, 8, 300); }); shape(k, s, null, INK, L);
  for (const y of [TRAUFE + 62, BODEN - 26]) shape(k, box(-34, y, 68, 14, 7), COL.gold, INK, L);
}));
function dach(c, s, dreh) {
  const e = DACH, y = TRAUFE, ry = 28, teil = TAU / 6, spitze = y - FIRST;
  const kante = w => [-Math.cos(w) * e, y + Math.sin(w) * ry], naht = ([x, yy]) => [x * 0.36, mix(yy, spitze, 0.62)];
  const zelt = q => { q.moveTo(0, spitze); q.quadraticCurveTo(...naht(kante(0)), -e, y); q.ellipse(0, y, e, ry, 0, Math.PI, 0, true); q.quadraticCurveTo(...naht(kante(Math.PI)), 0, spitze); q.closePath(); };
  shape(c, zelt, "#fff4dc", null);
  inside(c, zelt, () => {
    // Bahnen in der Teamfarbe wandern mit der Drehung
    c.beginPath(); for (let i = -1; i < 3; i++) { const w = i * teil + dreh % teil, a = kante(clamp(w, 0, Math.PI)), b = kante(clamp(w + teil / 2, 0, Math.PI)); c.moveTo(0, spitze); c.quadraticCurveTo(...naht(a), ...a); c.lineTo((a[0] + b[0]) / 2, y + 60); c.lineTo(...b); c.quadraticCurveTo(...naht(b), 0, spitze); } c.fillStyle = s.col; c.fill();
    c.beginPath(); c.moveTo(0, spitze); c.quadraticCurveTo(66, y - 24, 128, y + 60); c.lineTo(e, y + 60); c.lineTo(e, spitze); c.fillStyle = "rgba(60,14,70,.2)"; c.fill();
  });
  shape(c, zelt, null, INK, L + 2);
  // Volant: die Zacken laufen ebenfalls mit, je Farbe ein Pfad
  const n = 10, tl = Math.PI / n, v = Math.floor(dreh / tl), zacken = [[], []];
  for (let i = -1; i < n; i++) { const w = i * tl + dreh % tl, a = kante(clamp(w, 0, Math.PI)), b = kante(clamp(w + tl, 0, Math.PI)); if (b[0] - a[0] > 2) zacken[Math.abs(i - v) % 2].push([a, b]); }
  zacken.forEach((l, j) => shape(c, q => { for (const [[x0, y0], [x1, y1]] of l) { q.moveTo(x0, y0); q.lineTo(x0, y0 + 10); q.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 42, x1, y1 + 10); q.lineTo(x1, y1); q.closePath(); } }, BUNT[j * 2], INK, L));
  lampen(c, rund(11, dreh, e, y + 2, ry), 8);
}
const stange = (c, x, y0, y1, w) => { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); strich(c, w + 8, INK); strich(c, w, COL.gold); };
const sterne = (c, x, y, t) => { for (let j = 0; j < 3; j++) { const a = t * 6 + j * TAU / 3; shape(c, star(x + Math.cos(a) * 62, y + Math.sin(a) * 14, 9, 22, 5, a), COL.gold, INK, 4); } };

/** Echte Figur: verschwindet, solange die Szene sie fliegen lässt, und landet mit einem Hopser; mit: Andenken auf dem Kopf */
const flug = (ab, mood, mit) => (p, r, k) => {
  if (k < ab) return null;
  if (k < LANDET) return { feet: true, dy: -9999 };
  return { mood, feet: true, dy: -22 * Math.sin(Math.min(1, (k - LANDET) / 0.09) * Math.PI), front: c => { c.lineJoin = "round"; c.translate(p.x, p.y - r); c.scale(r / 54, r / 54); mit(c, k, p); } };
};
/** Ort in der Welt -> Feld */
const imFeld = (s, x) => (x - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir;

const SZENE = {
  dur: ENDE, still: 1.1, hoch: 404, ball: true, react: { me: "abflugMe", opp: "abflugOpp" },
  reaktionen: {
    abflugMe: flug(HEBT[0], "happy", (c, k, p) => horn(c, p.dir * 14, 6, p.dir * 40, -82, 19)),
    abflugOpp: flug(HEBT[1], "sad", (c, k) => sterne(c, 0, -14, k)),
  },
  start(s, a) { s.X = clamp((imFeld(s, s.pos[0]) + imFeld(s, s.pos[1])) / 2 / s.ende, 400, 640); a.shake(14); staub(s, a, 0, 130, 12); },
  /** Wirbel: Ort x, Höhe h, Größe gx und gy, Neigung. Vor der Wolke geht er in die Breite, am Ende zieht er schmal ins Tor. */
  sturm(s) {
    const t = s.t, k = clamp((t - HEIM) / (PUFF - HEIM), 0, 1), breit = t < ZU ? 0.3 * smooth((t - AUF + 0.12) / 0.12) : 0.3 * (1 - smooth((t - ZU) / 0.1));
    return { x: t < ZU ? mix(-90, s.X, eo(t / 0.4)) : mix(s.X, -66, k ** 1.3), h: t < ZU ? HOCH * eo(t / 0.16) : HOCH, gx: (1 + breit) * mix(1, 0.34, k), gy: mix(1, 0.56, k), rot: -0.22 * Math.sin(k * Math.PI) };
  },
  /** Kopf eines Spielers: vom Platz in die Kreisbahn, auf das Tier (sx, sy), am Ende im Bogen zurück. Der Schütze kreist einmal ganz, der Gegner halb. */
  reiter(s, i, sx, sy) {
    const t = s.t, x0 = imFeld(s, s.pos[i ? 1 - s.i : s.i]) / s.gr, y0 = -71 / s.gr, r0 = 54 / s.gr, sturm = SZENE.sturm(s);
    const an = smooth((t - HEBT[i]) / 0.16), w = clamp((t - HEBT[i]) / (0.5 - HEBT[i]), 0, 1.1) * (i ? 1 : 2) * Math.PI, sitzt = smooth((t - AUF + 0.05) / 0.12), f = clamp((t - WIRFT) / (LANDET - WIRFT), 0, 1);
    let x = mix(x0, sturm.x + Math.cos(w) * 205, an), y = mix(y0, i ? -145 + Math.sin(w) * 40 : -212 + Math.sin(w) * 105, an);
    x = mix(mix(x, sx, sitzt), x0, smooth(f)); y = mix(mix(y, sy, sitzt), y0, f) - Math.sin(f * Math.PI) * (i ? 12 : 165);
    return { x, y, r: mix(r0, KOPF, sitzt * (1 - f)), rot: (1 - sitzt) * an * Math.sin(t * 13 + i) * 0.4 + (i ? 0.45 : -0.45) * Math.sin(f * Math.PI), vorn: sitzt > 0 || Math.sin(w) > -0.3, da: t >= HEBT[i] && t < LANDET };
  },
  /** Beide Papierwürfe */
  papier(c, s, a) { if (!a.calm) at(c, s.X, 0, 0, 1, () => [AUF, ZU].forEach((t0, i) => s.t > t0 && wurf(c, s.t - t0, a.n(i ? 26 : 32), aus(s), 58 + i))); },
  abzug(c, s, a) {
    const t = s.t, o = SZENE.sturm(s), fall = Math.max(0, t - PUFF);
    if (t < PUFF) at(c, o.x, 0, o.rot, o.gx, () => { kreisend(c, t, o.h, a.n(20), false); wirbel(c, t, o.h); kreisend(c, t, o.h, a.n(11), true); }, o.gy);
    at(c, -66, -84, 0, 1, () => wolke(c, 62, 50, (t - PUFF + 0.03) / 0.03, (t - PUFF) / 0.045));
    // Der Ball tanzt auf dem Luftstrom, am Ende plumpst er ins Netz
    drawBall(c, s.skin, o.x + mitte(t, 1) * o.gx, Math.min(-27, -(o.h + 6) * o.gy + Math.sin(t * 20) * 7 + 9000 * fall ** 2), 27, t * 9 * (t < ZU ? 1 : -1), s.deck);
  },
  // Hinter den Spielern: Strahlenkranz des Karussells; nach der Landung auch Papier und abziehender Wirbel, damit die Gesichter frei bleiben
  back(c, s, a) {
    const t = s.t, k = a.calm ? 0.7 : smooth((t - AUF) / 0.12) * (1 - smooth((t - ZU + 0.1) / 0.1));
    if (t >= LANDET && !a.calm) feld(c, s, () => { SZENE.papier(c, s, a); SZENE.abzug(c, s, a); });
    if (k > 0.02 && a.hi) feld(c, s, () => at(c, s.X, -160, a.calm ? 0 : t * 0.7, 1, () => {
      c.globalAlpha *= k;
      blit(c, layer("to-strahlen", -440, -440, 440, 440, q => {
        const g = q.createRadialGradient(0, 0, 0, 0, 0, 435); [[0, 0.75], [0.6, 0.5], [1, 0]].forEach(([o, v]) => g.addColorStop(o, `rgba(255,243,168,${v})`));
        q.fillStyle = g; q.beginPath(); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU; q.moveTo(0, 0); q.arc(0, 0, 435, w, w + 0.3); q.closePath(); } q.fill();
      }, 0.5));
    }));
  },
  front(c, s, a) {
    const t = s.t, karussell = t >= AUF && t < ZU, col = [s.col, s.col === COL.p1 ? COL.p2 : COL.p1];
    for (const [name, t0] of [["auf", AUF], ["zu", ZU]]) einmal(s, name, t0, () => { a.shake(20); staub(s, a, s.X, 260, 14, "rgba(255,220,236,.8)"); });
    einmal(s, "ab", LANDET, () => a.shake(8));
    if (t >= LANDET && !a.calm) return;
    // Beide Tiere gehen an ihrer Stange gegenläufig auf und ab: das Einhorn galoppiert, die Schnecke wird mitgeschleppt
    const g = 0.7 + 0.3 * back((t - AUF) / 0.2), dreh = 6 + t * TEMPO, takt = Math.sin((t - 0.79) * 11), ex = s.X + 158 * g, ey = (BODEN - 14 - 17 * takt) * g, nx = s.X - 176 * g, ny = (BODEN + 2 + 14 * takt) * g;
    const ich = SZENE.reiter(s, 0, ex - 30 * g, ey - (152 + 7 * Math.sin((t - 0.72) * 11)) * g), er = SZENE.reiter(s, 1, nx - 20 * g, ny - 98 * g);
    if (karussell) { er.rot += 0.14 * Math.sin(t * 9); ich.rot += 0.08 * takt; }
    // Köpfe blenden nicht mit ein und aus (Weniger Bewegung), sie kommen erst mit dem fast fertigen Bild
    const figur = (p, i) => p.da && s.deck > 0.7 && at(c, p.x, p.y, p.rot, p.r / 54, () => { drawHead(c, i ? s.gegner : s.ch, 0, 0, 54, { dir: 1, mood: i ? "sad" : "happy", look: 0, t }); drawShoe(c, 0, 62, 23, 1, col[i], 0); });
    feld(c, s, () => {
      SZENE.papier(c, s, a);
      if (!ich.vorn) figur(ich, 0);
      if (karussell) {
        at(c, s.X, 0, 0, g, () => {
          boden(c, s, dreh);
          for (let i = 0; i < 5; i++) { const w = i * TAU / 5 - dreh; if (Math.sin(w) < 0) stange(c, Math.cos(w) * (DACH - 30), TRAUFE, BODEN + Math.sin(w) * 24, 7); }
          saeule(c);
          for (const x of [-176, 158]) stange(c, x, TRAUFE, BODEN + 10, 9);
          dach(c, s, dreh);
          shape(c, box(-17, TRAUFE - FIRST - 6, 34, 15, 6), COL.gold, INK, L); drawBall(c, s.skin, 0, TRAUFE - FIRST - 22, 27, t * 2, s.deck);
        });
        at(c, nx, ny, -0.03 * takt, g, () => tier(c, "schnecke", "")); at(c, ex, ey, 0.05 * Math.sin((t - 0.7) * 11), g, () => tier(c, "einhorn", s.col));
      } else SZENE.abzug(c, s, a);
      at(c, s.X, -148, 0, 1, () => { wolke(c, 215, 128, (t - AUF + 0.09) / 0.08, (t - AUF) / 0.14); wolke(c, 295, 134, (t - ZU + 0.08) / 0.07, (t - ZU) / 0.14); });
      figur(er, 1); if (ich.vorn) figur(ich, 0);
      if (t > 0.98 && karussell) sterne(c, er.x, er.y - er.r * 1.35, t);
    });
  },
  ton({ osc, noise }) {
    // Heulender Wind, zwei Schlürfer beim Einsaugen
    noise(0.6, 0.5, "bandpass", 260, 1.4, 0, 1700); osc("sine", 180, 520, 0.5, 0.12);
    HEBT.forEach((t, i) => osc("sine", 260 + i * 60, 1050 + i * 150, 0.14, 0.2, t + 0.03));
    // Plopp und Tusch beim Aufklappen, dann Drehorgel im Walzertakt
    osc("sine", 90, 40, 0.3, 0.6, AUF); noise(0.12, 0.35, "highpass", 3000, 1, AUF); [523, 659, 784].forEach(f => osc("triangle", f, f, 0.2, 0.12, AUF + 0.03));
    [[784, 262], [1047, 523], [1319, 523], [1568, 196], [1319, 494], [1047, 494]].forEach(([f, b], i) => { osc("square", f, f, 0.09, 0.06, 0.7 + i * 0.09); osc("triangle", b, b, 0.09, 0.2, 0.7 + i * 0.09); });
    // Abgang: Plopp, der Wirbel saust ins Tor, zwei Landungen, letzter Puff
    osc("sine", 110, 45, 0.2, 0.45, ZU); noise(0.28, 0.45, "bandpass", 700, 1.2, ZU, 3200); osc("sine", 420, 1500, 0.24, 0.14, HEIM);
    osc("sine", 150, 60, 0.12, 0.45, LANDET); osc("sine", 120, 50, 0.12, 0.4, LANDET + 0.03); osc("sine", 600, 1300, 0.06, 0.2, PUFF);
  },
};
export default SZENE;
