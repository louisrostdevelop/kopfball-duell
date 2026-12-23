// Tornado: Ein Papier-Wirbelwind fegt aus dem Tor, saugt beide Spieler vom Rasen und klappt zum Karussell auf. Der Schütze
// jubelt auf dem Einhorn, der Gegner zuckelt auf der Schnecke hinterher, der Ball sitzt als Knauf auf der Dachspitze.
// Zum Schluss wird das Karussell wieder zum Wirbel, wirft beide ab und saust davon.
import { COL, ENDE, GOAL_W, INK, L, TAU, W, at, back, blit, box, clamp, drawBall, drawHead, ell, aus, eo, feld, inside, layer, mix, poly, rng, rohr, shade, shape, smooth, star, staub, strich, einmal } from "../kit.js";

const BUNT = ["#ff3f8e", "#ff8a1f", "#ffd83a", "#27c7e8", "#8a4dff"];
const HEBT = [0.17, 0.25], WEG = 0.08;            // Abheben von Schütze und Gegner; so lange steigt die echte Figur
const BAU = 0.5, ABBAU = 1.33, LANDET = 1.5;      // Karussell klappt auf, klappt zu, beide stehen wieder
const R = 290, TRAUFE = -258, BODEN = -34, FIRST = 50, KOPF = 62;

// ---------- Wirbel aus Papierbändern; 0,0 = Fuß ----------
/** Mitte des Trichters in der Höhe q (0 unten, 1 oben) */
const mitte = (o, q) => Math.sin(o.t * 7 - q * 4.2) * 22 * (1 - o.m) * (1 - q * 0.6);
/** o: { t, m 0 Trichter .. 1 Säule, h Höhe } */
const breite = (o, q) => mix(22 + 160 * q ** 0.9, 34, o.m);
function wirbel(c, o) {
  const n = 8, bh = o.h / n, tempo = mix(11, 5, o.m);
  // Öffnung oben mit kreisenden Ringen; beim Karussell sitzt dort das Dach
  if (o.m < 0.3) {
    const w = breite(o, 1), x = mitte(o, 1), ry = w * 0.17, y = ry - o.h;
    shape(c, ell(x, y, w + 6, ry + 8), "#146b80", INK, L + 1);
    c.beginPath(); for (const r of [0.74, 0.42]) { const a = o.t * tempo + r * 5; c.moveTo(x + Math.cos(a) * w * r, y + Math.sin(a) * ry * r); c.ellipse(x, y, w * r, ry * r, 0, a, a + 4.2); } strich(c, 6, BUNT[0]);
  }
  for (let k = 0; k < n; k++) {
    const q = (k + 0.5) / n, qu = Math.max(0, q - 0.55 / n), w = breite(o, q), wu = breite(o, qu), x = mitte(o, q), xu = mitte(o, qu), d = w * 0.45, col = BUNT[k % 5], schraeg = Math.min(20, w * 0.13), seite = k % 2 ? 1 : -1;
    const y = -k * bh, oben = y - bh * 1.25 + (k === n - 1 ? bh * 0.25 + w * 0.17 : 0), li = x - w, re = x + w, zi = 30 * (1 - o.m) * Math.min(1, w / 90) * (0.75 + 0.25 * Math.sin(o.t * 11 + k * 2));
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
      const a = (o.t * tempo + k * 1.9 + j * TAU / 3) % TAU; if (a > Math.PI) continue;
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
function kreisend(c, o, zahl, vorn) {
  const r = rng(77), l = BUNT.map(() => []);
  for (let i = 0; i < zahl; i++) {
    const q = r(0.04, 0.95), a = r(0, TAU) + o.t * r(5, 9), f = r(1.1, 1.5), g = r(9, 16), d = r(0, 6) + o.t * r(5, 12); if (Math.sin(a) > 0 !== vorn) continue;
    const w = breite(o, q) * f + 14; l[i % 5].push([mitte(o, q) + Math.cos(a) * w, -q * o.h + Math.sin(a) * w * 0.2, g, d]);
  }
  schnipsel(c, l);
}
/** Beim Aufklappen fliegt das Papier nach allen Seiten weg; k: Zeit seitdem */
function wurf(c, k, zahl, weg) {
  const r = rng(58), l = BUNT.map(() => []);
  for (let i = 0; i < zahl; i++) { const e = k - r(0, 0.1), vx = r(-2300, 2300), vy = r(-420, 300), g = r(9, 15) * weg, liegt = r(-14, 34), d = r(0, 6) + e * r(4, 10), z = (1 - Math.exp(-2.6 * e)) / 2.6; if (e > 0 && g > 4) l[i % 5].push([vx * z, Math.min(liegt, -190 + vy * z + 420 * e * e), g, d]); }
  schnipsel(c, l);
}

// ---------- Reittiere; 0,0 = Boden unter der Mitte, Blick nach +x, der Kopf des Reiters kommt darüber ----------
const schuh = (k, x, y, col) => { shape(k, q => { q.moveTo(x - 14, y - 16); q.lineTo(x + 6, y - 16); q.quadraticCurveTo(x + 10, y - 4, x + 28, y - 2); q.quadraticCurveTo(x + 34, y + 10, x + 26, y + 13); q.lineTo(x - 14, y + 13); q.closePath(); }, col, INK, 4); k.beginPath(); k.moveTo(x - 12, y + 10); k.lineTo(x + 27, y + 10); strich(k, 5, "#fff"); };
const TIER = {
  einhorn(k, col) {
    // Schweif, hintere Beine, Leib mit Hals und Kopf in einem Zug, vordere Beine
    BUNT.slice(0, 4).forEach((f, i) => rohr(k, q => { q.moveTo(-80, -96 + i * 7); q.bezierCurveTo(-122, -118 + i * 12, -104, -62 + i * 10, -142 + i * 9, -40 + i * 13); }, 11, f));
    const bein = (pts, f) => { rohr(k, q => pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))), 17, f); const [x, y] = pts[2]; shape(k, box(x - 13, y - 5, 26, 15, 5), COL.gold, INK, 4); };
    bein([[-46, -62], [-58, -34], [-44, -10]], "#d9d6f2"); bein([[52, -62], [84, -48], [78, -22]], "#d9d6f2");
    const leib = q => {
      q.moveTo(-90, -66); q.bezierCurveTo(-96, -112, -56, -112, -30, -106); q.quadraticCurveTo(10, -98, 34, -112); q.quadraticCurveTo(52, -130, 58, -166);
      q.quadraticCurveTo(66, -202, 98, -196); q.quadraticCurveTo(114, -190, 126, -168); q.quadraticCurveTo(150, -156, 146, -138); q.quadraticCurveTo(138, -122, 112, -132); q.quadraticCurveTo(98, -134, 96, -118);
      q.bezierCurveTo(98, -60, 72, -40, 30, -44); q.quadraticCurveTo(-10, -36, -46, -42); q.quadraticCurveTo(-86, -42, -90, -66); q.closePath();
    };
    shape(k, leib, "#fff", null);
    inside(k, leib, () => {
      k.fillStyle = "#d9d6f2"; k.beginPath(); k.moveTo(-100, -62); k.quadraticCurveTo(-20, -46, 60, -66); k.quadraticCurveTo(82, -84, 84, -128); k.lineTo(130, -116); k.lineTo(110, -20); k.lineTo(-100, -20); k.fill();
      shape(k, ell(140, -142, 17, 16), "#ffc2dc", null);
      // Satteldecke in der Teamfarbe
      shape(k, q => { q.moveTo(-58, -120); q.lineTo(26, -120); q.quadraticCurveTo(30, -76, 18, -66); q.quadraticCurveTo(-16, -54, -50, -66); q.quadraticCurveTo(-62, -80, -58, -120); }, col, COL.gold, 7);
    });
    shape(k, leib, null, INK, L + 1);
    bein([[-72, -60], [-92, -34], [-104, -8]], "#fff"); bein([[66, -58], [100, -66], [104, -38]], "#fff");
    // Zaumzeug, Gesicht, Horn, Ohr, Mähne
    k.beginPath(); k.moveTo(112, -184); k.quadraticCurveTo(106, -158, 114, -134); k.moveTo(108, -156); k.quadraticCurveTo(70, -134, 34, -122); strich(k, 11, INK); strich(k, 5, col);
    shape(k, ell(96, -168, 8, 11), INK, null); shape(k, ell(99, -172, 3.5), "#fff", null); shape(k, ell(144, -146, 3, 4), "#b0567c", null); shape(k, ell(88, -148, 9, 6), "#ffb0cf", null);
    k.beginPath(); k.arc(130, -142, 11, 0.6, 2); strich(k, 4, INK);
    const horn = poly([[90, -196], [128, -248], [112, -188]]); shape(k, horn, COL.gold, INK, L); inside(k, horn, () => { k.beginPath(); for (let i = 0; i < 4; i++) { k.moveTo(88 + i * 9, -204 - i * 13); k.lineTo(118 + i * 6, -194 - i * 13); } strich(k, 4, "#e08a00"); });
    shape(k, q => { q.moveTo(70, -190); q.quadraticCurveTo(64, -222, 78, -228); q.quadraticCurveTo(94, -212, 90, -194); q.closePath(); }, "#fff", INK, L);
    [[84, -198, 17, 12, 0.2], [66, -186, 17, 14, 1], [54, -164, 18, 14, 1.3], [48, -140, 18, 13, 1.2], [36, -120, 17, 12, 0.6]].forEach(([x, y, a, b, w], i) => shape(k, ell(x, y, a, b, w), BUNT[i], INK, 4));
    schuh(k, -14, -58, col);
  },
  schnecke(k, col) {
    const leib = q => { q.moveTo(-150, 2); q.quadraticCurveTo(-110, -28, -30, -34); q.lineTo(50, -36); q.quadraticCurveTo(80, -44, 86, -88); q.quadraticCurveTo(92, -128, 122, -122); q.quadraticCurveTo(152, -114, 146, -68); q.quadraticCurveTo(144, -20, 150, -6); q.quadraticCurveTo(148, 4, 130, 4); q.closePath(); };
    for (const [x, o] of [[104, -8], [130, 10]]) rohr(k, q => { q.moveTo(x, -110); q.quadraticCurveTo(x + o * 0.2, -134, x + o, -156); }, 9, "#a8dc3e");
    shape(k, leib, "#b9ea4c", null); inside(k, leib, () => { k.fillStyle = "#86bf2e"; k.beginPath(); k.moveTo(-160, -8); k.quadraticCurveTo(30, -26, 104, -14); k.quadraticCurveTo(133, -30, 133, -126); k.lineTo(170, -126); k.lineTo(170, 10); k.lineTo(-160, 10); k.fill(); }); shape(k, leib, null, INK, L + 1);
    // müde Augen mit halben Lidern, schiefer Mund
    for (const x of [95, 141]) { const a = ell(x, -166, 18, 19); shape(k, a, "#fff", null); shape(k, ell(x + 4, -159, 7, 8), INK, null); inside(k, a, () => { k.fillStyle = "#86bf2e"; k.fillRect(x - 20, -190, 40, 23); k.fillStyle = INK; k.fillRect(x - 20, -168, 40, 4); }); shape(k, a, null, INK, L); }
    shape(k, ell(108, -80, 10, 6), "#ff9dbd", null); k.beginPath(); k.moveTo(118, -84); k.quadraticCurveTo(129, -95, 141, -86); strich(k, 5, INK);
    // Haus mit Spirale
    const haus = ell(-86, -66, 58, 56); shape(k, haus, "#ff7fb6", null); inside(k, haus, () => { shape(k, ell(-72, -46, 64, 54), "#e04f92", null); shape(k, ell(-90, -72, 49, 44), "#ff7fb6", null); shape(k, ell(-113, -97, 17, 9, -0.7), "#ffd0e4", null); }); shape(k, haus, null, INK, L + 1);
    k.beginPath(); for (let i = 0; i < 44; i++) { const a = 0.5 + i * 0.3, r = 46 * (1 - i / 46); k[i ? "lineTo" : "moveTo"](-86 + Math.cos(a) * r, -66 + Math.sin(a) * r * 0.96); } strich(k, 7, "#8c1f5c");
    schuh(k, 12, -14, col);
  },
};
const tier = (c, name, col) => blit(c, layer("to-" + name + col, -165, -260, 170, 20, k => TIER[name](k, col)));

// ---------- Karussell; auf: 0 zu .. 1 offen, mit Überschwingen ----------
/** Lampen im Lauflicht: jede dritte ist hell */
function lampen(c, pts, r, lauf) {
  c.beginPath(); for (const [x, y] of pts) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } strich(c, 7, INK); c.fillStyle = "#ffc21a"; c.fill();
  c.beginPath(); pts.forEach(([x, y], i) => { if ((i + lauf) % 3) return; c.moveTo(x + r + 2, y); c.arc(x, y, r + 2, 0, TAU); }); c.fillStyle = "#fffde0"; c.fill();
}
const bogen = (n, rx, y, ry) => Array.from({ length: n + 1 }, (_, i) => { const w = i / n * Math.PI; return [-Math.cos(w) * rx, y + Math.sin(w) * ry]; });
function boden(c, s, auf, dreh, lauf) {
  at(c, 0, 0, 0, auf, () => {
    blit(c, layer("to-boden" + s.col, -310, -78, 310, 48, k => {
      shape(k, ell(0, 6, R + 14, 38), "rgba(0,20,30,.3)", null);
      const rand = q => { q.ellipse(0, -4, R, 34, 0, 0, Math.PI); q.lineTo(-R, BODEN); q.ellipse(0, BODEN, R, 34, 0, Math.PI, 0, true); q.closePath(); };
      shape(k, rand, s.col, null); inside(k, rand, () => { shape(k, q => { q.ellipse(0, 12, R + 6, 34, 0, 0, Math.PI); q.lineTo(-R - 6, 60); q.lineTo(R + 6, 60); }, shade(s.col, -0.28), null); }); shape(k, rand, null, INK, L + 2);
      shape(k, ell(0, BODEN, R, 34), "#ffedc4", INK, L + 1); k.beginPath(); k.ellipse(0, BODEN, R - 22, 26, 0, 0, TAU); strich(k, 5, "#e8b566");
    }));
    c.beginPath(); for (let i = 0; i < 9; i++) { const w = dreh + i * TAU / 9; c.moveTo(Math.cos(w) * 70, BODEN + Math.sin(w) * 7); c.lineTo(Math.cos(w) * (R - 24), BODEN + Math.sin(w) * 25); } strich(c, 4, "#e8b566");
    lampen(c, bogen(14, R - 4, -14, 33).slice(1, -1), 8, lauf);
  });
}
function dach(c, s, { auf, m, y, first }, dreh, lauf) {
  const e = mix(174, R + 20, auf), ry = 28, teil = TAU / 6;
  const kante = w => [-Math.cos(w) * e, y + Math.sin(w) * ry], naht = ([x, yy]) => [x * 0.36, mix(yy, y - first, 0.62)];
  const zelt = q => { q.moveTo(0, y - first); q.quadraticCurveTo(...naht(kante(0)), -e, y); q.ellipse(0, y, e, ry, 0, Math.PI, 0, true); q.quadraticCurveTo(...naht(kante(Math.PI)), 0, y - first); q.closePath(); };
  shape(c, zelt, "#fff4dc", null);
  inside(c, zelt, () => {
    // Bahnen in der Teamfarbe wandern mit der Drehung
    c.beginPath(); for (let i = -1; i < 3; i++) { const w = i * teil + dreh % teil, a = kante(clamp(w, 0, Math.PI)), b = kante(clamp(w + teil / 2, 0, Math.PI)); c.moveTo(0, y - first); c.quadraticCurveTo(...naht(a), ...a); c.lineTo((a[0] + b[0]) / 2, y + 60); c.lineTo(...b); c.quadraticCurveTo(...naht(b), 0, y - first); } c.fillStyle = s.col; c.fill();
    c.beginPath(); c.moveTo(0, y - first); c.quadraticCurveTo(66, y - 24, 128, y + 60); c.lineTo(e, y + 60); c.lineTo(e, y - first); c.fillStyle = "rgba(60,14,70,.2)"; c.fill();
  });
  shape(c, zelt, null, INK, L + 2);
  // Volant rollt sich von der Kante herunter
  at(c, 0, y, 0, e / (R + 20), () => {
    blit(c, layer("to-volant", -312, -10, 312, 76, k => { const p = bogen(12, R + 20, 0, ry); for (let i = 0; i < 12; i++) { const [x0, y0] = p[i], [x1, y1] = p[i + 1]; shape(k, q => { q.moveTo(x0, y0); q.lineTo(x0, y0 + 12); q.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 46, x1, y1 + 12); q.lineTo(x1, y1); q.closePath(); }, BUNT[i % 2 * 2], INK, L); } }));
  }, Math.max(0.05, m));
  lampen(c, bogen(12, e, y + 2, ry), 8 * Math.min(1, auf), lauf);
}
const stange = (c, x, y0, y1, w) => { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); strich(c, w + 8, INK); strich(c, w, COL.gold); };
const sterne = (c, x, y, t) => { for (let j = 0; j < 3; j++) { const a = t * 6 + j * TAU / 3; shape(c, star(x + Math.cos(a) * 62, y + Math.sin(a) * 14, 8, 19, 5, a), COL.gold, INK, 4); } };

/** Echte Figur: hebt ab, ist solange in der Szene unterwegs und landet mit einem Hopser; mit: Andenken auf dem Kopf */
const flug = (ab, mood, mit) => (p, r, k) => {
  const auf = k - ab, an = k - LANDET;
  if (auf < 0) return null;
  if (auf < WEG) return { mood, feet: true, dy: -110 * (auf / WEG) ** 2, rot: p.dir * auf * 3 };
  if (an < 0) return { feet: true, dy: -9999 };
  return { mood, feet: true, dy: -22 * Math.sin(Math.min(1, an / 0.09) * Math.PI), front: c => { c.lineJoin = "round"; c.translate(p.x, p.y - r); c.scale(r / 54, r / 54); mit(c, k, p); } };
};

const SZENE = {
  dur: ENDE, still: 1.14, hoch: 385, ball: true, react: { me: "abflugMe", opp: "abflugOpp" },
  reaktionen: {
    abflugMe: flug(HEBT[0], "happy", (c, k, p) => at(c, p.dir * 16, 4, p.dir * 0.3, 1, () => { const h = poly([[-15, 0], [0, -62], [15, 0]]); shape(c, h, COL.gold, INK, 4); inside(c, h, () => { c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-18, -4 - i * 14); c.lineTo(18, -12 - i * 14); } strich(c, 4, "#e08a00"); }); shape(c, h, null, INK, 4); })),
    abflugOpp: flug(HEBT[1], "sad", (c, k) => sterne(c, 0, -14, k)),
  },
  start(s, a) {
    const o = i => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende;
    s.X = clamp((o(0) + o(1)) / 2, 390, 640); a.shake(14); staub(s, a, 0, 130, 12);
  },
  /** Alles, was von der Zeit abhängt: x Ort, m 0 Trichter .. 1 Säule, auf Dach und Boden, y Traufe */
  lage(s) {
    const t = s.t, zu = smooth((t - ABBAU) / 0.12), m = smooth((t - BAU) / 0.14) * (1 - zu), fort = Math.max(0, t - 1.41) / 0.19;
    return { t, m, zu, auf: t < 1 ? back((t - BAU) / 0.24) : 1 - zu, first: FIRST * smooth((t - BAU) / 0.36) * (1 - zu), h: mix(286 * eo(t / 0.16), -TRAUFE, m), x: mix(-90, s.X, eo(t / 0.4)) + 1500 * fort ** 2, y: mix(-256, TRAUFE, m), fort };
  },
  /** Kopf eines Reiters: vom Platz in die Kreisbahn, auf das Tier, am Ende im Bogen zurück. sx, sy: Sattel */
  reiter(s, o, i, sx, sy) {
    const t = o.t, x0 = (s.pos[i === 0 ? s.i : 1 - s.i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr, y0 = -71 / s.gr, r0 = 54 / s.gr;
    const w = i * Math.PI + 5 - t * 10, an = smooth((t - HEBT[i] - WEG) / 0.15), sitzt = smooth((t - BAU) / 0.13), f = clamp((t - ABBAU) / (LANDET - ABBAU), 0, 1);
    let x = mix(x0, o.x + Math.cos(w) * 185, an), y = mix(y0 - 110, -165 - i * 26 + Math.sin(w) * 24, an) - Math.sin(an * Math.PI) * 30;
    x = mix(mix(x, sx, sitzt), x0, f); y = mix(mix(y, sy, sitzt), y0, f) - Math.sin(f * Math.PI) * (i ? 30 : 110);
    return { x, y, r: mix(r0, KOPF, sitzt * (1 - f)), rot: (1 - sitzt) * an * Math.sin(t * 13 + i) * 0.5 + (i ? -1 : 1) * TAU * smooth(f), vorn: sitzt > 0.4 || an < 0.6 || Math.sin(w) > 0, da: t > HEBT[i] + WEG && t < LANDET };
  },
  // Strahlenkranz hinter allem, am stärksten im Moment der Verwandlung
  back(c, s, a) {
    const o = SZENE.lage(s), k = o.m * (a.calm ? 0.5 : 1 - smooth((s.t - 0.8) / 0.35)); if (k < 0.02 || !a.hi) return;
    feld(c, s, () => { c.globalAlpha *= 0.6 * k; c.fillStyle = "#fff3a8"; c.beginPath(); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU + (a.calm ? 0 : s.t * 0.7), r = 470 * Math.min(1, o.auf); c.moveTo(o.x, -150); c.lineTo(o.x + Math.cos(w) * r, -150 + Math.sin(w) * r); c.lineTo(o.x + Math.cos(w + 0.32) * r, -150 + Math.sin(w + 0.32) * r); } c.fill(); });
  },
  // Alles vor den Spielern: ihre Schatten bleiben unter dem Karussell
  front(c, s, a) {
    const o = SZENE.lage(s), t = s.t, { m, auf } = o, gegner = s.gegner; if (o.fort > 1) return;
    einmal(s, "rums", BAU + 0.1, () => { a.shake(22); staub(s, a, s.X, 260, 16, "rgba(255,240,200,.8)"); });
    einmal(s, "ab", LANDET, () => { a.shake(8); });
    // Das Einhorn galoppiert auf und ab, die Schnecke fällt im Schneckentempo zurück
    const lauf = Math.floor(t * 6), dreh = 0.2 + t * 1.6, zurueck = smooth((t - 0.8) / 0.5) * 22;
    const ex = o.x + (156 + zurueck * 0.4) * (1 - o.zu), ey = BODEN - 10 - 13 * Math.sin((t - 0.72) * 12), nx = o.x - (116 + zurueck) * (1 - o.zu), ny = BODEN + 14 + 3 * Math.sin(t * 9), gross = back((t - BAU - 0.02) / 0.2) * (1 - smooth((t - ABBAU) / 0.07));
    const ich = SZENE.reiter(s, o, 0, ex - 22, ey - 158), er = SZENE.reiter(s, o, 1, nx + 10, ny - 94);
    er.rot += 0.16 * Math.sin(t * 11) * smooth((t - 1) / 0.12) * (1 - o.zu);   // ihm wird schwindlig
    // Köpfe blenden nicht mit ein und aus (Weniger Bewegung), sie kommen erst mit dem fast fertigen Bild
    const kopf = (p, ch, mood) => s.deck > 0.7 && at(c, p.x, p.y, p.rot, 1, () => drawHead(c, ch, 0, 0, p.r, { dir: 1, mood, look: 0, t }));
    const beide = vorn => { if (er.da && er.vorn === vorn) kopf(er, gegner, "sad"); if (ich.da && ich.vorn === vorn) kopf(ich, s.ch, "happy"); };
    feld(c, s, () => {
      const im = fn => at(c, o.x, 0, 0, 1 - 0.45 * clamp(o.fort, 0, 1), fn);
      if (!a.calm && t > BAU + 0.04) at(c, s.X, 0, 0, 1, () => wurf(c, t - BAU - 0.04, a.n(40), aus(s)));
      beide(false);
      im(() => {
        if (m > 0.02) { boden(c, s, Math.max(0.05, auf), dreh, lauf); for (let i = 0; i < 7; i++) { const w = dreh + i * TAU / 7; if (Math.sin(w) < 0 && auf > 0.4) stange(c, Math.cos(w) * (R - 36) * auf, o.y, BODEN + Math.sin(w) * 22, 7); } }
        else kreisend(c, o, a.n(26), false);
        at(c, 0, BODEN * m, 0, 1, () => wirbel(c, { ...o, h: o.h + BODEN * m }));
        if (m < 0.02) kreisend(c, o, a.n(14), true);
        else dach(c, s, o, dreh, lauf);
        // Ball: tanzt auf dem Luftstrom und bleibt als Knauf auf der Spitze sitzen
        const sp = o.y - o.first;
        if (m > 0.5) shape(c, box(-17, sp - 6, 34, 15, 6), COL.gold, INK, L);
        drawBall(c, s.skin, mitte(o, 1), mix(-o.h - 6 + Math.sin(t * 20) * 7, sp - 23, m), 27, t * mix(9, 2, m), s.deck);
      });
      if (gross > 0.03) {
        stange(c, nx, o.y + 40, BODEN + 8, 9); at(c, nx, ny, 0, gross, () => tier(c, "schnecke", COL.p1 === s.col ? COL.p2 : COL.p1)); if (er.da) kopf(er, gegner, "sad");
        stange(c, ex, o.y + 40, BODEN + 8, 9); at(c, ex, ey, Math.sin((t - 0.72) * 12 + 1) * 0.05, gross, () => tier(c, "einhorn", s.col));
        // Rodeo: ein Arm winkt
        const wink = Math.sin(t * 16) * 14 * m; at(c, ich.x, ich.y, ich.rot, m, () => { rohr(c, q => { q.moveTo(-40, 34); q.quadraticCurveTo(-104, 28, -100 + wink, -40); }, 14, "#fff"); shape(c, ell(-100 + wink, -50, 18), "#fff", INK, L); });
        if (ich.da) kopf(ich, s.ch, "happy");
        if (t > 1.02 && t < ABBAU) sterne(c, er.x, er.y - 82, t);
      } else beide(true);
    });
  },
  ton({ osc, noise }) {
    // Heulender Wind, zwei Schlürfer beim Einsaugen
    noise(0.62, 0.5, "bandpass", 260, 1.4, 0, 1700); osc("sine", 180, 520, 0.5, 0.12);
    HEBT.forEach((t, i) => osc("sine", 260 + i * 60, 1050 + i * 150, 0.14, 0.2, t));
    // Plopp und Tusch beim Aufklappen, dann Drehorgel im Walzertakt
    osc("sine", 90, 40, 0.3, 0.6, BAU + 0.08); noise(0.12, 0.35, "highpass", 3000, 1, BAU + 0.08); [523, 659, 784].forEach(f => osc("triangle", f, f, 0.22, 0.12, BAU + 0.1));
    [[784, 262], [1047, 523], [1319, 523], [1568, 196], [1319, 494], [1047, 494]].forEach(([f, b], i) => { osc("square", f, f, 0.09, 0.06, 0.78 + i * 0.095); osc("triangle", b, b, 0.09, 0.2, 0.78 + i * 0.095); });
    // Abgang: Wirbel saust davon, zwei Landungen
    noise(0.28, 0.45, "bandpass", 700, 1.2, ABBAU, 3200); osc("sine", 420, 1500, 0.22, 0.14, ABBAU); osc("sine", 150, 60, 0.12, 0.45, LANDET); osc("sine", 120, 50, 0.12, 0.4, LANDET + 0.03);
  },
};
export default SZENE;
