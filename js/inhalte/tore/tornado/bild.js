// Zuckerwatte-Karussell: Ein Papier-Wirbel saugt Ball und Spieler auf und verpufft zum Karussell. Der Schütze reitet jubelnd das
// Einhorn, der Gegner hockt auf der mürrischen Schnecke. Danach behält der eine das Horn, der andere sieht Sterne.
import {
  aus, back, bei, blit, box, clamp, COL, drawBall, drawHead, einmal, ell, ENDE, eo, feld, GOAL_W, INK, inside, layer, mix, poly, rng, rohr, shade, shape, smooth, star, staub, strich, TAU, W,
} from "../../zeichnen.js";

// Zeitplan: Abheben von Schütze und Gegner, Wirbel wird Karussell und wieder Wirbel, Abwurf und Landung der Spieler, Puff im Netz, Kehraus
const HEBT = [0.05, 0.14], AUF = 0.55, ZU = 1.21, WIRFT = 1.17, LANDET = 1.37, PUFF = 1.46, KEHRAUS = 1.53;
const L = 5;   // Kontur
const BUNT = ["#ff3f8e", "#ff8a1f", "#ffd83a", "#27c7e8", "#8a4dff"];
const ROSA = ["#f571a9", "#ff9dc9", "#ffcbe2"], TIEFROSA = ["#d9508f", "#f078ae", "#ff9dc9"];   // Schatten, Fläche, Licht
/** Umriss aus Punkten: 2 Zahlen gerade Linie, 4 oder 6 Kurve mit Griffen davor */
const zug = (punkte, offen = false) => c => {
  punkte.forEach((p, i) => (i ? p.length === 2 ? c.lineTo(...p) : p.length === 4 ? c.quadraticCurveTo(...p) : c.bezierCurveTo(...p) : c.moveTo(...p)));
  if (!offen) c.closePath();
};

// ---------- Zuckerwatte ----------
const BAUSCH = [[0, 0, 0.72], [-0.52, -0.1, 0.5], [0.52, -0.08, 0.52], [-0.2, -0.48, 0.5], [0.3, -0.44, 0.46], [-0.32, 0.38, 0.46], [0.3, 0.4, 0.48]];
/** Bäusche [x, y, Größe]. Erst alle Konturen, dann die Flächen: Was sich berührt, wird eine Wolke */
function watte(c, liste, toene = ROSA) {
  const l = liste.filter(b => b[2] > 10); if (!l.length) return;
  const kreise = (col, anteil, dx, dy, zahl, rand = 0) => {
    c.beginPath();
    for (const [x, y, g] of l) for (const [u, v, q] of BAUSCH.slice(0, zahl)) {
      const X = x + (u + dx) * g, Y = y + (v + dy) * g, r = q * g * anteil + rand;
      c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU);
    }
    c.fillStyle = col; c.fill();
  };
  kreise(INK, 1, 0, 0, 7, 6); kreise(toene[0], 1, 0, 0, 7); kreise(toene[1], 0.86, -0.05, -0.12, 7); kreise(toene[2], 0.62, -0.1, -0.2, 5);
  // Kringel wie gesponnener Zucker
  c.beginPath();
  for (const [x, y, g] of l) if (g > 26) for (let j = 0; j < 10; j++) {
    const a = x + j * 0.6, r = g * 0.27 * (1 - j / 11);
    c[j ? "lineTo" : "moveTo"](x + g * 0.08 + Math.cos(a) * r, y + g * 0.12 + Math.sin(a) * r);
  }
  strich(c, 5, toene[0]);
}
/** Große Wolke um 0,0: auf 0..1 quillt sie heraus, weg 0..1 reißt sie auseinander, kleine Bäusche fliegen am weitesten */
function wolke(c, rx, ry, auf, weg) {
  if (auf <= 0 || weg >= 1) return;
  const g = smooth(auf), w = eo(weg), hinten = [], vorn = [[-rx * 0.28, 6, ry * 0.8 * g * (1 - weg) ** 3], [rx * 0.3, 14, ry * 0.74 * g * (1 - weg) ** 3]];
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * TAU + 0.2, dick = [0.68, 0.4, 0.56, 0.32][i % 4], wurf = 1 + w * (1.7 - dick);
    (Math.sin(a) < 0 ? hinten : vorn).push([Math.cos(a) * rx * 0.76 * g * wurf, Math.sin(a) * ry * 0.66 * g * wurf, ry * dick * g * (1 - weg) ** 0.8]);
  }
  watte(c, hinten, TIEFROSA); watte(c, vorn);
}

// ---------- Papierschnipsel ----------
/** l: je Farbe eine Liste [x, y, Größe, Drehung] */
function schnipsel(c, l) {
  l.forEach((m, k) => {
    c.beginPath();
    for (const [x, y, g, d] of m) {
      const cx = Math.cos(d) * g, sx = Math.sin(d) * g, f = 0.25 + 0.35 * Math.abs(Math.cos(d * 1.7));
      c.moveTo(x - cx + sx * f, y - sx - cx * f); c.lineTo(x + cx + sx * f, y + sx - cx * f); c.lineTo(x + cx - sx * f, y + sx + cx * f); c.lineTo(x - cx - sx * f, y - sx + cx * f); c.closePath();
    }
    strich(c, 5, INK); c.fillStyle = BUNT[k]; c.fill();
  });
}
/** Papier auf Kreisbahnen um den Trichter, vordere oder hintere Hälfte */
function kreisend(c, t, h, zahl, vorn) {
  const r = rng(77), l = BUNT.map(() => []);
  for (let i = 0; i < zahl; i++) {
    const q = r(0.04, 0.95), a = r(0, TAU) + t * r(5, 9), w = breite(q) * r(1.1, 1.5) + 14, g = r(9, 16), d = r(0, 6) + t * r(5, 12);
    if (Math.sin(a) > 0 === vorn) l[i % 5].push([mitte(t, q) + Math.cos(a) * w, -q * h + Math.sin(a) * w * 0.2, g, d]);
  }
  schnipsel(c, l);
}
/** Beide Papierwürfe aus der Wolke: fliegen nach allen Seiten weg und bleiben liegen */
function papier(c, s, a) {
  [[AUF, 32, 58], [ZU, 26, 59]].forEach(([t0, zahl, saat]) => {
    const r = rng(saat), l = BUNT.map(() => []);
    for (let i = 0; i < a.n(zahl); i++) {
      const e = s.t - t0 - r(0, 0.05), vx = r(-2300, 2300), vy = r(-420, 300), g = r(9, 15) * aus(s), liegt = r(-14, 34), d = r(0, 6) + e * r(4, 10);
      const weit = (1 - Math.exp(-2.6 * e)) / 2.6;
      if (e > 0 && g > 4) l[i % 5].push([s.X + vx * weit, Math.min(liegt, -190 + vy * weit + 420 * e * e), g, d]);
    }
    schnipsel(c, l);
  });
}

// ---------- Wirbel aus Papierbändern; 0,0 = Fuß ----------
/** Mitte und halbe Breite des Trichters in der Höhe q (0 unten, 1 oben) */
const mitte = (t, q) => Math.sin(t * 7 - q * 4.2) * 22 * (1 - q * 0.6);
const breite = q => 22 + 160 * q ** 0.9;
/** Öffnung oben mit kreisenden Ringen; w 0..1: Zuckerwatte quillt heraus */
function schlund(c, t, h, w) {
  const wo = breite(1), xo = mitte(t, 1), ry = wo * 0.17, yo = ry - h;
  shape(c, ell(xo, yo, wo + 6, ry + 8), "#146b80", INK, L + 1);
  for (const r of [0.74, 0.42]) { const a = t * 11 + r * 5; c.beginPath(); c.ellipse(xo, yo, wo * r, ry * r, 0, a, a + 4.2); strich(c, 6, BUNT[0]); }
  watte(c, [[-0.3, -26, 70], [0.36, -24, 66], [-0.62, 0, 58], [0.66, 0, 56], [0.02, 4, 66]].map(([x, y, g]) => [xo + x * wo, yo + y * w, g * w]));
}
/** Papierbänder des Trichters */
function baender(c, t, h) {
  const n = 8, bh = h / n;
  for (let k = 0; k < n; k++) {
    const q = (k + 0.5) / n, qu = Math.max(0, q - 0.55 / n), w = breite(q), wu = breite(qu), x = mitte(t, q), xu = mitte(t, qu), d = w * 0.45;
    const seite = k % 2 ? 1 : -1, li = x - w, re = x + w, y = -k * bh, oben = y - bh * 1.25 + (k === n - 1 ? bh * 0.25 + w * 0.17 : 0), schraeg = Math.min(20, w * 0.13) * 0.3;
    const zipfel = 30 * Math.min(1, w / 90) * (0.75 + 0.25 * Math.sin(t * 11 + k * 2));
    const unten = p => { p.lineTo(xu - wu, y + schraeg); p.quadraticCurveTo(x, y + d, xu + wu, y - schraeg); };
    // An einer Seite steht ein Papierzipfel ab
    const band = p => {
      p.moveTo(li, oben - seite * schraeg);
      if (seite < 0) p.quadraticCurveTo(li - zipfel, oben + bh * 0.1, li - zipfel * 1.2, oben + bh * 0.55);
      unten(p);
      if (seite > 0) { p.lineTo(re + zipfel * 1.2, oben + bh * 0.55); p.quadraticCurveTo(re + zipfel, oben + bh * 0.1, re, oben - schraeg); } else p.lineTo(re, oben + schraeg);
      p.quadraticCurveTo(x, oben + d, li, oben - seite * schraeg); p.closePath();
    };
    shape(c, band, BUNT[k % 5], null);
    shape(c, p => { unten(p); p.lineTo(re, oben + bh * 0.2); p.quadraticCurveTo(x + w * 0.3, y + d * 0.5 - bh * 0.25, xu - wu, y + schraeg); }, shade(BUNT[k % 5], -0.24), null);
    // Wandernde helle Streifen: das dreht sich
    c.beginPath();
    for (let j = 0; j < 3; j++) {
      const a = (t * 11 + k * 1.9 + j * TAU / 3) % TAU; if (a > Math.PI) continue;
      const u0 = -Math.cos(a), u1 = -Math.cos(Math.min(Math.PI, a + 0.5)), um = (u0 + u1) / 2, hoehe = u => oben + bh * 0.42 + (1 - u * u) * d * 0.5;
      c.moveTo(x + u0 * w * 0.94, hoehe(u0)); c.quadraticCurveTo(x + um * w * 0.94, hoehe(um) + 1, x + u1 * w * 0.94, hoehe(u1));
    }
    strich(c, 8, "rgba(255,255,255,.85)"); shape(c, band, null, INK, L);
  }
}
/** Zuckerfäden wickeln sich um den Trichter; w 0..1 */
function faeden(c, t, h, w) {
  c.beginPath();
  [0.93, 0.7, 0.48, 0.28].forEach((q, k) => {
    const b = breite(q) + 12, bis = -1 + 2 * smooth(w * 1.6 - k * 0.2);
    for (let j = 0; j <= 14; j++) { const u = mix(-1, bis, j / 14); c[j ? "lineTo" : "moveTo"](mitte(t, q) + u * b, -q * h + (1 - u * u) * b * 0.2 - u * 10 + Math.sin(u * 8 - t * 16 + k) * 4); }
  });
  strich(c, 25, INK); strich(c, 16, ROSA[1]); c.translate(-1, -3); strich(c, 7, "#ffd3e6"); c.translate(1, 3);
}
/** Ort x, Höhe h, Maße und Neigung: duckt sich vor der Wolke und geht in die Breite, zieht am Ende schmal ins Tor */
function sturm({ t, X }) {
  const vorher = t < ZU, heim = clamp((t - ZU) / (PUFF - ZU), 0, 1), dick = 0.3 * (vorher ? smooth((t - AUF + 0.12) / 0.12) : 1 - smooth((t - ZU) / 0.1));
  return {
    x: vorher ? mix(-90, X, eo(t / 0.4)) : mix(X, -66, heim ** 1.15), h: vorher ? 286 * eo(t / 0.16) - 46 * smooth((t - 0.36) / 0.12) : 286,
    quer: (1 + dick) * mix(1, 0.34, heim), hoch: mix(1, 0.56, heim), rot: -0.22 * Math.sin(heim * Math.PI),
  };
}
/** Wirbel mit Ball auf dem Luftstrom, der am Ende im Netz in einen Bausch plumpst; imSchlund zeichnet, was im Trichter sitzt */
function wirbel(c, s, a, imSchlund) {
  const t = s.t, o = sturm(s), w = t < ZU ? smooth((t - 0.2) / 0.28) : 0, fall = Math.max(0, t - PUFF), k = eo(fall / 0.06) * (1 - smooth((t - KEHRAUS) / 0.06));
  const trichter = fn => bei(c, o.x, 0, o.rot, o.quer, fn, o.hoch), imNetz = l => watte(c, l.map(([x, y, g]) => [-66 + x * k, -52 + y * k, g * k]));
  if (!fall) {
    trichter(() => { kreisend(c, t, o.h, a.n(20), false); schlund(c, t, o.h, w); }); imSchlund?.();
    trichter(() => { baender(c, t, o.h); if (w > 0) faeden(c, t, o.h, w); kreisend(c, t, o.h, a.n(11), true); });
  }
  imNetz([[-50, -66, 26], [52, -74, 24], [-4, -112, 22], [-34, 4, 44], [36, 4, 44]]);
  drawBall(c, s.skin, o.x + mitte(t, 1) * o.quer, Math.min(-78, -(o.h + 6 + 44 * w) * o.hoch + Math.sin(t * 20) * 7 + 16000 * fall ** 2), 27, t * 9 * (t < ZU ? 1 : -1), s.deck);
  imNetz([[0, 18, 42]]);
}

// ---------- Reittiere; 0,0 = Boden unter der Mitte, Blick nach +x ----------
/** Geringeltes Horn vom Ansatz zur Spitze, weiß umrandet: hebt sich von jedem Hintergrund ab */
function horn(c, x0, y0, x1, y1, b) {
  const len = Math.hypot(x1 - x0, y1 - y0), form = poly([[0, -b], [len, 0], [0, b]]);
  bei(c, x0, y0, Math.atan2(y1 - y0, x1 - x0), 1, () => {
    shape(c, form, "#fff", "#fff", 17); shape(c, form, COL.gold, INK, 8);
    inside(c, form, () => {
      c.fillStyle = COL.gold; c.fillRect(0, -b, len, b * 2); c.fillStyle = "#ffef9a"; c.fillRect(0, -b, len, b * 0.8);
      c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(4 + i * len / 5, -b); c.lineTo(12 + i * len / 5, b); } strich(c, 5, "#e08a00");
    });
  });
}
function einhorn(c, col) {
  const FELL = "#d9d6f2";
  BUNT.slice(0, 4).forEach((f, i) => rohr(c, zug([[-80, -96 + i * 7], [-116, -116 + i * 12, -98, -62 + i * 10, -130 + i * 8, -40 + i * 12]], true), 11, f));
  const bein = (f, x0, y0, x1, y1, x2, y2) => { rohr(c, zug([[x0, y0], [x1, y1], [x2, y2]], true), 17, f); shape(c, box(x2 - 13, y2 - 5, 26, 15, 5), COL.gold, INK, 4); };
  bein(FELL, -46, -62, -58, -34, -44, -10); bein(FELL, 60, -62, 96, -46, 94, -16);
  const leib = zug([
    [-90, -66], [-96, -112, -56, -112, -30, -106], [8, -99, 36, -106], [72, -116, 88, -160], [102, -200, 136, -194], [154, -186, 166, -164],
    [192, -152, 188, -132], [180, -114, 152, -124], [136, -126, 132, -104], [130, -56, 90, -38, 34, -44], [-10, -36, -46, -42], [-86, -42, -90, -66],
  ]);
  shape(c, leib, "#fff", null);
  inside(c, leib, () => {
    shape(c, zug([[-100, -62], [-20, -46, 60, -62], [108, -74, 120, -124], [170, -118], [110, -20], [-100, -20]]), FELL, null);
    shape(c, ell(181, -136, 18, 17), "#ffc2dc", null);
    // Satteldecke: violett, damit sich der Schuh in der Teamfarbe abhebt
    const decke = zug([[-68, -120], [24, -120], [32, -76, 20, -62], [-18, -50, -60, -62], [-72, -80, -68, -120]]);
    shape(c, decke, "#7a3fe0", INK, 16); shape(c, decke, null, COL.gold, 8);
  });
  shape(c, leib, null, INK, L + 1);
  bein("#fff", -72, -60, -92, -34, -104, -8); bein("#fff", 88, -58, 132, -68, 140, -38);
  // Zaumzeug in der Teamfarbe, Gesicht, Horn, Ohr, Mähne
  c.beginPath(); c.moveTo(150, -182); c.quadraticCurveTo(144, -154, 152, -126); c.moveTo(146, -150); c.quadraticCurveTo(100, -116, 40, -106); strich(c, 12, INK); strich(c, 6, col);
  for (const [x, y, a, b, f] of [[132, -164, 9.5, 13, INK], [135.5, -169, 4.2, 4.2, "#fff"], [184, -142, 3, 4, "#b0567c"], [124, -141, 10, 7, "#ffb0cf"]]) shape(c, ell(x, y, a, b), f, null);
  c.beginPath(); c.arc(168, -136, 12, 0.5, 2); strich(c, 4, INK);
  horn(c, 142, -184, 194, -246, 14);
  shape(c, zug([[104, -186], [98, -222, 114, -228], [130, -210, 126, -190]]), "#fff", INK, L);
  [[120, -196, 0.3], [98, -187, 1], [82, -164, 1.3], [70, -140, 1.2], [54, -118, 0.9]].forEach(([x, y, w], i) => shape(c, ell(x, y, 20, 14, w), BUNT[i], INK, 4));
}
function schnecke(c) {
  const HELL = "#b9ea4c", DUNKEL = "#86bf2e";
  const leib = zug([
    [-164, 2], [-120, -28, -40, -34], [46, -36], [76, -44, 82, -84], [88, -124, 120, -120], [154, -114, 148, -68], [146, -20, 154, -6], [152, 4, 134, 4],
  ]);
  for (const [x, o] of [[102, -14], [132, 14]]) rohr(c, zug([[x, -106], [x + o * 0.2, -130, x + o, -150]], true), 11, "#a8dc3e");
  shape(c, leib, HELL, null);
  inside(c, leib, () => shape(c, zug([[-170, -8], [30, -26, 104, -14], [133, -30, 133, -126], [170, -126], [170, 10], [-170, 10]]), DUNKEL, null));
  shape(c, leib, null, INK, L + 1);
  // Genervte Augen: halb zu, Blick zum Reiter hinauf; schiefer Mund
  for (const x of [84, 147]) {
    const a = ell(x, -166, 27); shape(c, a, "#fff", "#fff", 13);
    shape(c, ell(x - 7, -158, 10, 11), INK, null); shape(c, ell(x - 4, -162, 3.5), "#fff", null);
    inside(c, a, () => [[-200, 33, DUNKEL], [-200, 18, HELL], [-169, 6, INK]].forEach(([y, h, f]) => { c.fillStyle = f; c.fillRect(x - 27, y, 54, h); }));
    shape(c, a, null, INK, L + 1);
  }
  shape(c, ell(104, -78, 11, 7), "#ff9dbd", null); c.beginPath(); c.moveTo(112, -56); c.quadraticCurveTo(126, -70, 142, -58); strich(c, 6, INK);
  // Haus mit Spirale
  const haus = ell(-104, -68, 60, 58); shape(c, haus, "#ff7fb6", null);
  inside(c, haus, () => { shape(c, ell(-90, -48, 66, 56), "#e04f92", null); shape(c, ell(-108, -74, 51, 46), "#ff7fb6", null); shape(c, ell(-132, -100, 18, 9, -0.7), "#ffd0e4", null); });
  shape(c, haus, null, INK, L + 1);
  c.beginPath();
  for (let i = 0; i < 44; i++) { const a = 0.5 + i * 0.3, r = 48 * (1 - i / 46); c[i ? "lineTo" : "moveTo"](-104 + Math.cos(a) * r, -68 + Math.sin(a) * r * 0.96); }
  strich(c, 7, "#8c1f5c");
}

// ---------- Karussell; 0,0 = Boden unter der Mitte, dreh = Drehwinkel ----------
const R = 362, DACH = 340, TRAUFE = -238, SPITZE = -308, BODEN = -30, CREME = "#fff4dc";
/** Lampenkette auf der vorderen Hälfte einer Ellipse, wandert mit; eine hellere Gruppe macht die Drehung sichtbar */
function lampen(c, dreh, rx, y, ry) {
  const teil = Math.PI / 13, versatz = Math.floor(dreh / teil), hell = i => (((i - versatz) % 13) + 13) % 13 < 4;
  const kette = (r, wahl) => {
    c.beginPath();
    for (let i = 0; i < 13; i++) if (wahl(i)) { const w = i * teil + dreh % teil, x = -Math.cos(w) * rx, yy = y + Math.sin(w) * ry; c.moveTo(x + r, yy); c.arc(x, yy, r, 0, TAU); }
  };
  kette(8, () => true); strich(c, 7, INK); c.fillStyle = "#ffc21a"; c.fill();
  kette(10, hell); c.fillStyle = "#fffde0"; c.fill();
}
function plattform(c, s, dreh) {
  blit(c, layer("tornado-plattform" + s.col, -385, -78, 385, 58, k => {
    const rand = q => { q.ellipse(0, -2, R, 36, 0, 0, Math.PI); q.lineTo(-R, BODEN); q.ellipse(0, BODEN, R, 36, 0, Math.PI, 0, true); q.closePath(); };
    shape(k, ell(0, 8, R + 14, 40), "rgba(0,20,30,.3)", null); shape(k, rand, s.col, null);
    inside(k, rand, () => shape(k, q => { q.ellipse(0, 16, R + 6, 36, 0, 0, Math.PI); q.lineTo(-R - 6, 60); q.lineTo(R + 6, 60); }, shade(s.col, -0.28), null));
    shape(k, rand, null, INK, L + 2); shape(k, ell(0, BODEN, R, 36), "#ffedc4", INK, L + 1); shape(k, ell(0, BODEN, R - 22, 28), null, "#e8b566", 5);
  }));
  shape(c, q => { for (let i = 0; i < 6; i++) { const w = i * TAU / 6 - dreh; q.moveTo(0, BODEN); q.ellipse(0, BODEN, R - 24, 27, 0, w, w + TAU / 12); q.closePath(); } }, "#f3c67c", null);
  lampen(c, dreh, R - 4, -10, 35);
}
const stange = (c, x, y0, y1) => { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); strich(c, 16, INK); strich(c, 8, COL.gold); };
/** Umlaufende Dachstangen, vordere oder hintere Hälfte */
function stangen(c, dreh, vorn) {
  for (let i = 0; i < 6; i++) { const w = i * TAU / 6 + dreh; if (Math.sin(w) > 0 === vorn) stange(c, -Math.cos(w) * (DACH - 14), TRAUFE, BODEN + Math.sin(w) * 26); }
}
/** Mittelsäule wie eine Zuckerstange: die Streifen wandern nach oben */
function saeule(c, dreh) {
  const form = zug([
    [-28, TRAUFE], [-28, BODEN - 14], [-32, BODEN - 4, -46, BODEN], [0, BODEN + 16, 46, BODEN], [32, BODEN - 4, 28, BODEN - 14], [28, TRAUFE],
  ]);
  shape(c, form, CREME, null);
  inside(c, form, () => {
    for (let y = BODEN + 60 - dreh * 32 % 64; y > TRAUFE - 40; y -= 64) shape(c, poly([[-50, y], [50, y - 44], [50, y - 14], [-50, y + 30]]), "#ff7fb6", null);
    c.fillStyle = "rgba(90,20,80,.2)"; c.fillRect(10, TRAUFE, 50, 300);
  });
  shape(c, form, null, INK, L); shape(c, box(-34, BODEN - 26, 68, 14, 7), COL.gold, INK, L);
}
function dach(c, s, dreh) {
  const bahn = TAU / 6, kante = w => { const v = clamp(w, 0, Math.PI); return [-Math.cos(v) * DACH, TRAUFE + Math.sin(v) * 30]; }, naht = ([x, y]) => [x * 0.4, mix(y, SPITZE, 0.5)];
  const bogen = (q, a) => q.quadraticCurveTo(...naht(a), ...a), zurSpitze = (q, a) => q.quadraticCurveTo(...naht(a), 0, SPITZE);
  const zelt = q => { q.moveTo(0, SPITZE); bogen(q, kante(0)); q.ellipse(0, TRAUFE, DACH, 30, 0, Math.PI, 0, true); zurSpitze(q, kante(Math.PI)); q.closePath(); };
  shape(c, zelt, CREME, null);
  // Bahnen in der Teamfarbe; ihre geraden Unterkanten verdeckt der Volant
  shape(c, q => { for (let i = -1; i < 3; i++) { const w = i * bahn + dreh % bahn, b = kante(w + bahn / 2); q.moveTo(0, SPITZE); bogen(q, kante(w)); q.lineTo(...b); zurSpitze(q, b); } }, s.col, null);
  shape(c, q => { q.moveTo(0, SPITZE); q.quadraticCurveTo(80, TRAUFE - 30, ...kante(2)); q.lineTo(...kante(2.5)); q.lineTo(DACH, TRAUFE); zurSpitze(q, kante(Math.PI)); }, "rgba(60,14,70,.2)", null);
  shape(c, zelt, null, INK, L + 2);
  // Volant: die Zacken laufen mit, je Farbe ein Pfad
  const teil = Math.PI / 9, versatz = Math.floor(dreh / teil), zacken = [[], [], []];
  for (let i = -1; i < 9; i++) { const w = i * teil + dreh % teil, a = kante(w), b = kante(w + teil); if (b[0] - a[0] > 2) zacken[(((i - versatz) % 3) + 3) % 3].push([a, b]); }
  zacken.forEach((l, j) => shape(c, q => {
    for (const [[x0, y0], [x1, y1]] of l) { q.moveTo(x0, y0); q.lineTo(x0, y0 + 10); q.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 44, x1, y1 + 10); q.lineTo(x1, y1); q.closePath(); }
  }, BUNT[[0, 2, 3][j]], INK, L));
  lampen(c, dreh, DACH, TRAUFE + 2, 30);
  shape(c, box(-17, SPITZE - 6, 34, 15, 6), COL.gold, INK, L); drawBall(c, s.skin, 0, SPITZE - 22, 27, s.t * 2, s.deck);
}
/** Größe, Drehung und die Plätze beider Tiere: Sie rücken mit der Drehung vor und gehen gegenläufig auf und ab */
function fahrt({ t, X }) {
  const g = (0.7 + 0.3 * back((t - AUF) / 0.2)) * (1 - 0.4 * smooth((t - ZU + 0.05) / 0.05)), vor = mix(-28, 32, (t - AUF) / (ZU - AUF));
  const phase = (t - 1) * 12.5 + 1.2, takt = Math.sin(phase), nick = Math.cos(phase);
  return {
    g, dreh: 6 + t * 3.2, takt, nick,
    einhorn: [X + (146 + vor) * g, (BODEN - 20 - 25 * takt) * g], schnecke: [X + (vor - 180) * g, (BODEN - 6 + 21 * takt) * g],
  };
}
function karussell(c, s, { g, dreh, nick, einhorn: e, schnecke: n }) {
  bei(c, s.X, 0, 0, g, () => {
    plattform(c, s, dreh); stangen(c, dreh, false); saeule(c, dreh); stangen(c, dreh, true);
    stange(c, (e[0] - s.X) / g + 38, TRAUFE, BODEN + 16); stange(c, (n[0] - s.X) / g - 56, TRAUFE, BODEN + 16);
    dach(c, s, dreh);
  });
  const tier = (name, [x, y], x0, y0, x1, malen) => bei(c, x, y, -0.1 * nick, g, () => blit(c, layer("tornado-" + name, x0, y0, x1, 14, malen)));
  tier("schnecke", n, -170, -206, 186, schnecke); tier("einhorn" + s.col, e, -146, -266, 208, k => einhorn(k, s.col));
}

// ---------- Spieler ----------
function schuh(c, col) {
  const oben = zug([[-23, 9], [-24, -8], [-24, -18, -17, -18], [-8, -10, 1, -17], [18, -12, 32, -6], [44, -1, 42, 9]]);
  const sohle = box(-26, 6, 70, 11, 5);
  shape(c, oben, "#fff", "#fff", 11); shape(c, sohle, "#fff", "#fff", 11); shape(c, oben, col, null);
  inside(c, oben, () => { shape(c, ell(38, 8, 16, 15), shade(col, 0.42), INK, 3); c.fillStyle = "rgba(10,18,48,.18)"; c.fillRect(-26, -18, 13, 30); });
  shape(c, oben, null, INK, 4); shape(c, sohle, "#f7f5ef", INK, 4);
  c.beginPath(); for (const [x, y] of [[2, -11], [9, -9], [16, -6]]) { c.moveTo(x, y - 2); c.lineTo(x + 4, y + 2); } strich(c, 5, INK); strich(c, 2.5, "#fff");
}
/** Kopf mit Schuh, Halbmesser 54 */
const figur = (c, kopf, mood, col) => blit(c, layer(`tornado-figur${kopf}${mood}${col}`, -130, -150, 130, 100, k => {
  drawHead(k, kopf, 0, 0, 54, { dir: 1, mood, look: 0, t: 1.1 }); k.translate(0, 62); schuh(k, col);
}));
function sterne(c, x, y, t, weite, gross) {
  for (let j = 0; j < 3; j++) {
    const a = t * 6 + j * TAU / 3, f = star(x + Math.cos(a) * weite, y + Math.sin(a) * 11, gross * 0.46, gross, 5, a);
    shape(c, f, "#fff", "#fff", 14); shape(c, f, COL.gold, INK, 5);
  }
}
const imFeld = (s, x) => (x - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir;
/** Fliegender Spieler (i: 0 Schütze, 1 Gegner): vom Platz in die Kreisbahn um den Trichter, auf seinen Sitz, am Ende im Bogen zurück */
function flieger(s, i, sitzX, sitzY, sitzR) {
  const t = s.t, startX = imFeld(s, s.pos[i ? 1 - s.i : s.i]) / s.gr, startY = -71 / s.gr, startR = 54 / s.gr;
  const o = sturm(s), an = smooth((t - HEBT[i]) / 0.16);
  // Der Schütze kreist einmal ganz und sitzt hinten im Schlund wie in einer Wanne, der Gegner huscht spät und schnell hinter dem Trichter vorbei
  const runde = clamp((t - HEBT[i]) / (0.5 - HEBT[i]), 0, 1.1), w = i ? -Math.PI * runde ** 1.7 : runde * TAU, vorn = Math.sin(w) > 0;
  const sitzt = smooth((t - AUF + 0.05) / 0.12), f = clamp((t - WIRFT) / (LANDET - WIRFT), 0, 1);
  const kreisX = o.x + Math.cos(w) * (i ? 235 : vorn ? 205 : 165), kreisY = i ? -150 + Math.sin(w) * 40 : -212 + Math.sin(w) * (vorn ? 105 : 78);
  return {
    x: mix(mix(mix(startX, kreisX, an), sitzX, sitzt), startX, smooth(f)), y: mix(mix(mix(startY, kreisY, an), sitzY, sitzt), startY, f) - Math.sin(f * Math.PI) * (i ? 12 : 165),
    r: mix(startR, sitzR, sitzt * (1 - f)), rot: (1 - sitzt) * an * Math.sin(t * 13 + i) * 0.4 + (i ? 0.45 : -0.45) * Math.sin(f * Math.PI),
    vorn: sitzt > 0 || Math.sin(w) > -0.3, da: t >= HEBT[i] && t < LANDET,
  };
}
/** Echte Figur: versteckt, solange die Szene sie fliegen lässt, landet dann mit einem Hopser und ihrem Andenken auf dem Kopf */
const reaktion = (hebtAb, mood, andenken) => (p, r, k, e, s) => {
  const weg = { feet: true, dy: -9999 };
  if (s.calm) return s.deck > 0.7 ? weg : null;
  if (k < hebtAb) return null;
  if (k < LANDET) return weg;
  const g = r / 54 * (1 - smooth((k - KEHRAUS) / 0.06));
  return {
    mood, feet: true, dy: -22 * Math.sin(Math.min(1, (k - LANDET) / 0.09) * Math.PI),
    front: c => { if (g > 0.02) bei(c, p.x, p.y - r, 0, g, () => { c.lineJoin = "round"; andenken(c, k, p.dir); }); },
  };
};

export default {
  vorschau: [150, 1010],
  dur: ENDE, still: 1, hoch: 434, ball: true,
  react: {
    me: reaktion(HEBT[0], "happy", (c, k, dir) => horn(c, dir * 14, 6, dir * 40, -82, 19)),
    opp: reaktion(HEBT[1], "sad", (c, k) => sterne(c, 0, -14, k, 52, 22)),
  },
  start(s, a) {
    s.calm = a.calm; s.X = clamp((imFeld(s, s.pos[0]) + imFeld(s, s.pos[1])) / 2 / s.ende, 420, 660);
    a.shake(14); staub(s, a, 0, 130, 12);
  },
  // Hinter den Spielern: Strahlenkranz; nach der Landung auch Papier und abziehender Wirbel, damit die Gesichter frei bleiben
  back(c, s, a) {
    const t = s.t, k = s.calm ? 0.7 : smooth((t - AUF) / 0.12) * (1 - smooth((t - ZU + 0.1) / 0.1));
    feld(c, s, () => {
      if (t >= LANDET) { papier(c, s, a); wirbel(c, s, a); }
      if (k < 0.02 || !a.hi) return;
      c.globalAlpha *= k;
      const licht = c.createRadialGradient(s.X, -160, 0, s.X, -160, 435); for (const [o, v] of [[0, 0.75], [0.6, 0.5], [1, 0]]) licht.addColorStop(o, `rgba(255,243,168,${v})`);
      shape(c, q => { for (let i = 0; i < 10; i++) { const w = i / 10 * TAU + (s.calm ? 0 : t * 0.7); q.moveTo(s.X, -160); q.arc(s.X, -160, 435, w, w + 0.3); q.closePath(); } }, licht, null);
    });
  },
  front(c, s, a) {
    const t = s.t;
    for (const [name, t0] of [["aufgeklappt", AUF], ["zugeklappt", ZU]]) einmal(s, name, t0, () => { a.shake(20); staub(s, a, s.X, 260, 14, "rgba(255,220,236,.8)"); });
    einmal(s, "gelandet", LANDET, () => a.shake(8));
    if (t >= LANDET) return;
    const faehrt = t >= AUF && t < ZU, f = fahrt(s), { g, takt, nick, einhorn: e, schnecke: n } = f, farben = [COL.p1, COL.p2];
    const ich = flieger(s, 0, e[0] - 34 * g, e[1] - (146 - 6 * nick) * g, 57), er = flieger(s, 1, n[0] - 2 * g, n[1] - 90 * g, 52);
    if (faehrt) { ich.rot -= 0.13 * nick; er.rot += 0.1 * takt; }
    // Köpfe blenden bei „Weniger Bewegung“ nicht mit ein und aus: sie kommen mit dem fast fertigen Bild
    const zeige = ({ x, y, r, rot, da }, i) => da && s.deck > 0.7 && bei(c, x, y, rot, r / 54, () => figur(c, i ? s.gegner : s.ch, i ? "sad" : "happy", farben[i ? 1 - s.i : s.i]));
    const quillt = (t - AUF + 0.055) / 0.05, schluckt = (t - ZU + 0.12) / 0.1, reisst = (t - ZU) / 0.16;
    feld(c, s, () => {
      papier(c, s, a);
      if (faehrt) karussell(c, s, f);
      else wirbel(c, s, a, () => { if (!ich.vorn) zeige(ich, 0); if (!er.vorn) zeige(er, 1); });
      // Die erste Wolke quillt aus dem Schlund über den Trichter, die zweite schluckt das Karussell
      bei(c, s.X, mix(-235, -145, smooth(quillt)), 0, 1, () => wolke(c, 275, 150, quillt, (t - AUF) / 0.15));
      bei(c, s.X, -140, 0, 1, () => wolke(c, 330, 160, schluckt, reisst));
      if (er.vorn) zeige(er, 1);
      if (ich.vorn) zeige(ich, 0);
      if (t > 0.9 && faehrt) sterne(c, er.x - 12 * g, er.y - er.r * 1.9, t, 40, 18);
      // Beide stecken bis über die Schuhe in der Wolke
      const voll = smooth(schluckt) * (1 - clamp(reisst, 0, 1));
      watte(c, [ich, er].flatMap(({ x, y, r }) => [[x - 42, y + r + 16, 58 * voll], [x + 44, y + r + 18, 54 * voll], [x, y + r + 30, 62 * voll]]));
    });
  },
};
