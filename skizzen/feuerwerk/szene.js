// Feuerwerk „Himmelskopfball“: Der Ball schießt als Wunderkerze aus dem Netz und zieht den Umriss des Schützen an den
// Nachthimmel. Schließt sich die Linie, knallt es: Der Kopf leuchtet auf, holt aus und köpft den Ball noch einmal ins Tor.
import { COL, ENDE, INK, L, TAU, W, at, aus, back, blit, clamp, drawBall, drawHead, einmal, eo, feld, frei, glow, layer, mix, rand, rng, shade, shape, smooth, star, streu, strich, welt } from "../kit.js";
import { fx } from "/js/ui/render/render.js";

// Ablauf in Sekunden
const AN = 0.12, ZU = 0.54, HOLT = 0.68, STOSS = 0.96, DRIN = 1.12, ZWINK = 1.17, FALL = 1.39;
const Y = -154, BW = 306, BH = 274, RB = 34;   // Mitte und Kasten des Himmelskopfs, Ballradius
const TOR = [-44, -92];
const FUSS = 120, TREFF = -44;   // Drehpunkt des Kopfs und Höhe des Treffers, beides von seiner Mitte aus
/** 0 bis 1 zwischen zwei Zeiten */
const von = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
/** Mitte des Himmelskopfs: bleibt trotz Kamerafahrt an ihrer Stelle im Stadion */
const mitte = s => s.platz * s.ende / s.gr;
/** Von a nach b in einem Bogen der Höhe h */
const bogen = (a, b, h, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k) - Math.sin(k * Math.PI) * h];

// ---------- Himmelskopf ----------
/** Farbe eines Bildpunkts im Feuerwerk: Helles wird kräftiger und wärmer, Dunkles glüht nachtblau mit einem Hauch der
 *  eigenen Farbe (braunes Haar warm, Konturen kühl); punkt 0..1: Funkenpunkt */
function leuchtfarbe(r, g, b, punkt) {
  const h = 0.3 * r + 0.59 * g + 0.11 * b, m = Math.max(r, g, b), nacht = smooth((118 - m) / 50), satt = (v, f) => 255 * (clamp((h + (v - h) * 1.4) * f, 0, 255) / 255) ** 0.86;
  return [[r, 1.16, 46, 122, 255], [g, 1.08, 32, 98, 246], [b, 0.92, 142, 236, 190]].map(([v, f, dunkel, glut, hell]) => {
    const eigen = v / (m + 1);
    return mix(mix(satt(v, f), hell, punkt * 0.5), mix(mix(dunkel, eigen * 130, 0.35), mix(glut, eigen * 255, 0.6), punkt), nacht);
  });
}
/** Kopf einmal klein zeichnen und vermessen: Lage im Kasten, gleichmäßiger Umriss (ab der Wange am Tor über die Haare), Funken; je Kopf gemerkt */
const MASS = new Map();
function vermessen(ch) {
  if (MASS.has(ch)) return MASS.get(ch);
  const N = 200, R = 40, cv = document.createElement("canvas"); cv.width = cv.height = N;
  const c = cv.getContext("2d", { willReadFrequently: true }); drawHead(c, ch, N / 2, N / 2, R, { dir: -1, mood: "happy", look: 0, t: 0 });
  const d = c.getImageData(0, 0, N, N).data, voll = (x, y) => x >= 0 && y >= 0 && x < N && y < N && d[(y * N + x) * 4 + 3] > 110;
  let x0 = N, x1 = 0, y0 = N, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (voll(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = Math.min(BW / (x1 - x0), BH / (y1 - y0)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ort = (x, y) => [(x - mx) * k, (y - my) * k];
  // Rand im Uhrzeigersinn ablaufen, Start links außen auf Höhe der Wange
  const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1], sy = Math.round(N / 2 + R * 0.35); let x = 0; while (x < N && !voll(x, sy)) x++;
  const rund = [], start = x; let y = sy, r = 5;
  do { rund.push([x, y]); let n = 0; while (n < 8 && !voll(x + DX[(r + n) % 8], y + DY[(r + n) % 8])) n++; r = (r + n) % 8; x += DX[r]; y += DY[r]; r = (r + (r % 2 ? 5 : 6)) % 8; } while ((x !== start || y !== sy) && rund.length < 3000);
  const n = rund.length, linie = rund.filter((_, i) => i % 5 === 0).map((_, i) => { let u = 0, v = 0; for (let j = -7; j <= 7; j++) { const p = rund[(i * 5 + j + n) % n], g = (8 - Math.abs(j)) / 64; u += p[0] * g; v += p[1] * g; } return ort(u, v); });
  // Lichtpunkte zum Aufglimmen und Zerfallen, nach Farbe gebündelt: [x, y, Stelle der Leuchtlinie auf gleicher Höhe]; Glanzpunkte im dunklen Haar
  const winkel = linie.map(([x, y]) => Math.atan2(y, x)), stelle = (x, y) => { const w = Math.atan2(y, x); let i = 0, m = 9; winkel.forEach((v, j) => { const e = Math.abs(Math.atan2(Math.sin(v - w), Math.cos(v - w))); if (e < m) { m = e; i = j; } }); return i / linie.length; };
  const funken = new Map(), glanz = [], dunkel = (u, v) => { const i = (v * N + u) * 4; return voll(u, v) && Math.max(d[i], d[i + 1], d[i + 2]) < 90; };
  for (let v = y0, z = 0, n = 0; v <= y1; v += 4, z++) for (let u = x0 + (z % 2) * 2; u <= x1; u += 4) if (voll(u, v)) {
    const i = (v * N + u) * 4, f = leuchtfarbe(d[i], d[i + 1], d[i + 2], Math.max(d[i], d[i + 1], d[i + 2]) < 118 ? 0.8 : 0.1), key = f.map(w => Math.round(w / 45)).join(), o = ort(u, v);
    if (!funken.has(key)) funken.set(key, { farbe: `rgb(${f.map(Math.round)})`, orte: [] }); funken.get(key).orte.push([...o, stelle(...o)]);
    if (v < N / 2 - R * 0.5 && [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].every(([e, g]) => dunkel(u + e, v + g)) && n++ % 9 === 4) glanz.push(ort(u, v));
  }
  // Vorderster Punkt auf Trefferhöhe, wenn der Kopf zustößt
  const H = haltung(STOSS), co = Math.cos(H.rot), si = Math.sin(H.rot), vorn = linie.map(([p, q]) => [p * H.sx, (q - FUSS) * H.sy]).map(([p, q]) => [H.x + p * co - q * si, H.y + FUSS + p * si + q * co]);
  const stirn = Math.min(...vorn.filter(p => Math.abs(p[1] - TREFF) < 24).map(p => p[0]));
  const b = { R: R * k, ox: (N / 2 - mx) * k, oy: (N / 2 - my) * k, linie, funken: [...funken.values()], glanz, stirn }; MASS.set(ch, b); return b;
}
/** Leuchtlinie bis zum Anteil bis, weich durch die Mitten der Stützpunkte geführt */
function umriss(q, b, bis = 1) {
  const l = b.linie, n = Math.round(l.length * bis); if (n < 2) return;
  q.moveTo(...l[0]); for (let i = 1; i < n; i++) { const p = l[i], z = l[(i + 1) % l.length]; q.quadraticCurveTo(...p, (p[0] + z[0]) / 2, (p[1] + z[1]) / 2); } if (bis === 1) q.closePath();
}
/** Rechteck auf ganze Bildpunkte gerückt, damit beim Beschneiden keine Naht bleibt */
function aufPixel(q, x, y, b, h) { const m = q.getTransform(), X = v => (Math.round(v * m.a + m.e) - m.e) / m.a, Z = v => (Math.round(v * m.d + m.f) - m.f) / m.d; q.rect(X(x), Z(y), X(x + b) - X(x), Z(y + h) - Z(y)); }
/** Gesichter: Jubel, zugekniffen, Augenzwinkern (Jubel mit einem offenen Auge) */
const MIENE = {
  jubel: (q, s, o) => drawHead(q, s.ch, s.b.ox, s.b.oy, s.b.R, { dir: -1, mood: "happy", look: Math.PI, t: 0, ...o }),
  zu: (q, s) => MIENE.jubel(q, s, { mood: "angry", blink: true }),
  zwinker: (q, s) => {
    const { ox, oy, R } = s.b, x = ox - R * 0.41, y = oy - R * 0.02; MIENE.jubel(q, s);
    q.save(); q.beginPath(); aufPixel(q, x - R * 0.34, y - R * 0.2, R * 0.66, R * 0.56); q.clip(); q.translate(x, y + R * 0.07); q.scale(1.25, 1.25); q.translate(-x, -y); MIENE.jubel(q, s, { mood: "" }); q.restore();
  },
};
/** Kopf als Leuchtbild mit Funkenraster, rundherum die Leuchtlinie; einmal gerechnet, danach Ebene */
const kopfbild = (s, miene) => layer("fw-kopf" + miene + s.ch + s.col, -180, -164, 180, 164, q => {
  q.beginPath(); umriss(q, s.b); for (const [w, col] of [[42, INK], [30, s.col], [17, COL.gold], [7, "#fff"]]) strich(q, w, col);
  const cv = document.createElement("canvas"), B = cv.width = q.canvas.width, H = cv.height = q.canvas.height, m = q.getTransform(), c = cv.getContext("2d", { willReadFrequently: true });
  c.setTransform(m); MIENE[miene](c, s);
  const bild = c.getImageData(0, 0, B, H), d = bild.data, farben = new Map();   // gleiche Farben nur einmal rechnen
  for (let v = 0, i = 0; v < H; v++) {
    const y = v / m.a, z = Math.round(y / 8.5), dy = y - z * 8.5, x0 = (z % 2) * 5;
    for (let u = 0; u < B; u++, i += 4) {
      if (!d[i + 3]) continue;
      const x = u / m.a - x0, dx = x - Math.round(x / 10) * 10, p = Math.round(clamp(3.4 - Math.sqrt(dx * dx + dy * dy), 0, 1) * 4), key = (p << 18) | (d[i] >> 2 << 12) | (d[i + 1] >> 2 << 6) | (d[i + 2] >> 2);
      let f = farben.get(key); if (!f) farben.set(key, f = leuchtfarbe(d[i], d[i + 1], d[i + 2], p / 4));
      d[i] = f[0]; d[i + 1] = f[1]; d[i + 2] = f[2];
    }
  }
  c.putImageData(bild, 0, 0); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(cv, 0, 0); q.setTransform(m);
  s.b.glanz.forEach(([x, y], i) => shape(q, star(x, y, 2.6, i % 3 ? 8 : 12, 4), "#fff3d6", null));
});

// ---------- Weg des Balls ----------
const randort = (s, q) => { const l = s.b.linie, u = clamp(q, 0, 1) * (l.length - 1), i = Math.floor(u), A = l[i], B = l[Math.min(i + 1, l.length - 1)]; return [mitte(s) + mix(A[0], B[0], u - i), Y + mix(A[1], B[1], u - i)]; };
function ballort(s, t) {
  const st = [mitte(s) + s.b.stirn - RB - 14, Y + TREFF];   // dort trifft die vorgeschnellte Stirn
  if (t < AN) return bogen(TOR, randort(s, 0), 60, t / AN);
  if (t < ZU) return randort(s, von(t, AN, ZU));
  if (t < STOSS) { const k = von(t, ZU, STOSS); return [mix(randort(s, 1)[0], st[0], k) - Math.sin(k * Math.PI) * 70, mix(randort(s, 1)[1], st[1], k) - Math.sin(k * Math.PI) * 62]; }
  return bogen(st, TOR, 24, von(t, STOSS + 0.03, DRIN));
}
/** Haltung des Himmelskopfs: weit ausholen, kurzer Halt, mit Sprung zustoßen und sich dabei strecken */
function haltung(t) {
  const zu = smooth(von(t, STOSS - 0.07, STOSS)), holt = smooth(von(t, HOLT, HOLT + 0.13)) * (1 - zu), vor = zu * (1 - smooth(von(t, 1.1, 1.24)));
  // Zündet etwas kleiner, damit er frei unter dem Band steht, und wächst beim Ausholen
  const streck = Math.sin(von(t, STOSS - 0.08, STOSS + 0.08) * Math.PI), auf = 0.76 + 0.14 * back(von(t, ZU, ZU + 0.16)) + 0.1 * smooth(von(t, HOLT + 0.04, STOSS - 0.07));
  return { x: holt * 58 - vor * 4, y: holt * 8 - vor * 20, rot: holt * 0.5 - vor * 0.33, sx: auf * (1 - holt * 0.07 + streck * 0.12), sy: auf * (1 + holt * 0.02 - streck * 0.06) };
}

// ---------- Feuerwerk ----------
/** Leuchtspuren von r0 bis r1 (Anteil der Länge len), Winkel w0 bis w1: innen spitz, in der Mitte satt, außen dunkel und schlank, davor ein
 *  Funke. fall: so weit sinken die Spitzen; kurz(Winkel) 0..1 kürzt Strahlen, wo etwas anderes wirken soll */
function strahlen(c, { n, w0 = 0, w1 = TAU, len, r0, r1, dick, col, fall = 0, kurz = null, kontur = L }) {
  if (r1 - r0 < 0.05) return;
  const lage = [];
  for (let i = 0; i < n; i++) { const w = mix(w0, w1, (i + 0.5) / n), f = (i % 2 ? 1 : 0.8) * (kurz ? kurz(w) : 1), l = len * f; if (f * r1 > r0 + 0.05) lage.push([Math.cos(w), Math.sin(w), len * r0, l * r1, dick * (i % 2 ? 1 : 0.8)]); }
  const sinkt = r => fall * (r / len) ** 2;
  const spur = (bis, rand = 0) => { c.beginPath(); for (const [co, si, a, e, d] of lage) {
    const i = a - rand * 1.6, b = mix(a, e, bis) + rand * 1.6, m = mix(a, e, bis * 0.7), q = (d * bis + rand) * 1.35, yi = si * i + sinkt(i), yb = si * b + sinkt(b), ym = si * m + sinkt(m) * 0.7;
    c.moveTo(co * i, yi); c.quadraticCurveTo(co * m - si * q, ym + co * q, co * b, yb); c.quadraticCurveTo(co * m + si * q, ym - co * q, co * i, yi);
  } };
  if (kontur) { spur(1, kontur * Math.min(1.5, (r1 - r0) * 4)); c.fillStyle = INK; c.fill(); }
  spur(1); c.fillStyle = col === COL.gold ? "#e8912a" : shade(col, -0.32); c.fill(); spur(0.74); c.fillStyle = col; c.fill();
  c.beginPath(); for (const [co, si, , e, d] of lage) { const v = e + dick, x = co * v, y = si * v + sinkt(v), g = d * 0.34; c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.fill();
}
/** Ferne Feuerwerke über der Tribüne: [x, y, Start, Größe, Farbe, Strahlen] */
const FERN = [[1235, -235, 0.06, 118, "#ff5fae", 13], [500, -250, 0.14, 84, "#4fe88a", 11], [1440, -170, 0.3, 80, "#b98aff", 11], [215, -235, 0.4, 98, "#3fc8ff", 12], [1180, -190, 0.78, 84, "#4fe88a", 11], [420, -250, 1.15, 84, "#b98aff", 12], [1330, -240, 1.08, 104, "#ff5fae", 13]];
/** Im Standbild nur Blüten, die einander nicht berühren */
const STEHT = new Set([0, 2, 3]);
function himmel(c, s, a) {
  const t = s.t, da = smooth(t / 0.18) * (1 - smooth(von(t, FALL, 1.6)) ** 1.6);   // Licht kommt weich zurück, während die Funken fallen
  c.save(); c.globalAlpha = s.deck * da * 0.86; c.fillStyle = "#081440"; c.fillRect(-500, -600, W + 1000, 1800); c.restore();
  feld(c, s, () => {
    c.globalAlpha = s.deck * da;
    // Sterne als ein Pfad: billiger als eine bildbreite Ebene
    const r = rng(8); c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 40; i++) { const x = r(-150, 1550), y = r(-410, -100), g = r(1.4, 3.4); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); }
    for (let i = 0; i < 9; i++) star(r(-100, 1500), r(-400, -130), 3, 12, 4)(c);
    c.fill();
    const m = c.getTransform(), sichtbar = (x, r) => { const X = m.a * x + m.e, R = Math.abs(m.a) * r; return X > -R && X < c.canvas.width + R; };
    FERN.forEach(([x, y, t0, r, col, z], j) => {
      const k = a.calm ? (STEHT.has(j) ? 0.4 : 0) : (t - t0) / 0.56; if (k <= 0 || k >= 1 || Math.abs(x - mitte(s)) < BW / 2 + r + 20 || !sichtbar(x, r)) return;
      // Farbige Blüte mit warmem Kern: geht auf, sinkt und brennt von innen her ab
      const auf = eo(k * 2), ab = smooth((k - 0.4) / 0.6), dick = r * 0.11 * (1 - ab * 0.5);
      c.save(); c.translate(x, y + k * k * 34);
      strahlen(c, { n: z, len: r, r0: mix(0.2, 0.95, ab), r1: auf, dick, col, fall: r * 0.55 * k, kontur: 3 });
      strahlen(c, { n: z - 4, w0: 0.2, w1: TAU + 0.2, len: r * 0.62, r0: mix(0.1, 0.95, ab), r1: auf, dick: dick * 0.9, col: COL.gold, fall: r * 0.3 * k, kontur: 0 });
      if (ab < 0.9) shape(c, star(0, 0, r * 0.09 * (1 - ab), r * 0.24 * (1 - ab), 7), "#fff3c4", null);
      c.restore();
    });
  });
}
/** Lichtpunkte des Gesichts glimmen hinter dem Ball weich auf; q: so weit ist die Leuchtlinie */
function glimmen(c, b, q) {
  for (const { farbe, orte } of b.funken) for (const stufe of [1, 2, 3]) {   // drei Größen statt einer je Punkt: wenige Pfade
    c.beginPath(); for (const [x, y, u] of orte) if (Math.ceil(clamp((q - u) / 0.3, 0, 1) * 3) === stufe) { c.moveTo(x, y); c.lineTo(x + 0.1, y); } strich(c, stufe * 2.1, farbe);
  }
}
/** Zerfall: Der Kopf platzt sacht auf und rieselt herab; jeder Funke fällt verschieden schnell und verglüht zu seiner Zeit */
function rieseln(c, b, k) {
  const spur = (l, versatz, kern) => l.forEach(([x, y], i) => {
    const [u, v] = streu(i + versatz), ende = i % 3 ? 0.12 + 0.2 * v : 0.55 + 0.45 * v; if (k > ende) return;
    const q = 1 + k * (0.18 + 0.4 * u), tief = k * k * (70 + 330 * v), lang = Math.min(tief * 0.8, 74 * u + 10) * (1 - (k / ende) ** 3), Y1 = y * q + tief;
    c.moveTo(x * q - x * 0.12 * k, Y1 - lang * kern); c.lineTo(x * q + 0.1, Y1);
  });
  b.funken.forEach(({ farbe, orte }, i) => { c.beginPath(); spur(orte, i, 1); strich(c, 10.5 - 5.5 * smooth(k * 2.2), farbe); });
  c.beginPath(); b.funken.forEach(({ orte }, i) => spur(orte, i, 0.35)); c.globalAlpha *= smooth((k - 0.35) * 2.5); strich(c, 3.4 - k, "#fff3d0");
}

export default {
  dur: ENDE, still: 1.04, hoch: 350, ball: true, react: { opp: ["staunt", 0], me: ["himmelwaerts", 0] },
  start(s, a) {
    s.platz = frei(s, [770, 798, 430, 340, 620], BW / 2 + 60); s.b = vermessen(s.ch); a.shake(8);
    for (let i = 0; i < a.n(26); i++) { const w = rand(-1.1, 0.5), v = rand(300, 1150); a.P({ type: "spark", ...welt(s, -20, -95), vx: s.dir * Math.cos(w) * v, vy: Math.sin(w) * v, g: 900, life: rand(0.25, 0.55), size: rand(3, 7), col: ["#fff", COL.gold, s.col][i % 3] }); }
  },
  back(c, s, a) {
    const t = s.t, b = s.b, q = von(t, AN, ZU), zerfall = von(t, FALL, s.dur);
    himmel(c, s, a);
    einmal(s, "knall", ZU, () => { a.shake(24); for (let i = 0; i < a.n(28); i++) { const w = rand(0, TAU), v = rand(400, 950); a.P({ type: "spark", ...welt(s, mitte(s) + s.dir * Math.cos(w) * 185, Y + Math.sin(w) * 165), vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.7, g: 600, drag: 1.6, life: rand(0.4, 0.8), size: rand(4, 8), col: ["#fff", COL.gold, s.col][i % 3] }); } });
    feld(c, s, () => {
      const deck = s.deck;
      // Lichthof um den Kopf und Schein auf dem Rasen
      const hell = a.calm ? 1 : Math.max(q * 0.45, eo((t - ZU) / 0.12) * (1 - zerfall)); c.globalAlpha = deck * hell;
      blit(c, layer("fw-schein" + s.col, -400, Y - 250, 400, 56, k => {
        k.save(); k.translate(0, Y); k.scale(1, 0.72); glow(k, 0, 0, 345, s.i ? "40,190,235" : "255,130,40", 0.85); k.restore();
        glow(k, 0, 8, 395, "255,205,90", 0.85, 0.11); glow(k, 0, 8, 250, "255,240,190", 0.6, 0.1);
      }, 0.25), mitte(s), 0);
      c.globalAlpha = deck;
      // Einschlag: Fächer aus dem Tor ins Feld
      if (t > DRIN) {
        const k = von(t, DRIN, 1.46), lage = { r0: smooth(k * 1.2), r1: eo(k * 3.6), fall: 70 * k };
        c.save(); c.translate(-30, -96); strahlen(c, { ...lage, n: 8, w0: -1.7, w1: 0.4, len: 270, dick: 16 - 8 * k, col: s.col }); strahlen(c, { ...lage, n: 7, w0: -1.55, w1: 0.25, len: 190, dick: 12 - 6 * k, col: COL.gold }); c.restore();
      }
      c.save(); c.translate(mitte(s), Y);
      // Knall: Strahlenkranz schießt heraus und brennt von innen her ab
      if (t > ZU) {
        const ab = a.calm ? 0 : smooth(von(t, ZU + 0.3, 1.34)), r0 = mix(a.calm ? 0.4 : 0.4 * smooth(von(t, ZU + 0.08, ZU + 0.18)), 1, ab), r1 = eo((t - ZU) / 0.2), auf = a.calm ? 1 : smooth(von(t, ZU + 0.1, ZU + 0.24));
        // Zum Ausholen macht der Kranz dem Ball Platz und tritt zurück
        const lage = { r0, r1, fall: 110 * (a.calm ? 0.3 : von(t, ZU, 1.34)), kurz: w => 1 - auf * (1 - smooth((Math.abs(w % TAU - Math.PI - 0.3) - 0.3) / 0.6)) };
        c.save(); c.scale(1, 0.62); c.globalAlpha = deck * (1 - 0.3 * auf);
        strahlen(c, { ...lage, n: 16, len: 480, dick: 23 - 11 * ab, col: s.col }); strahlen(c, { ...lage, n: 16, w0: TAU / 32, w1: TAU * 33 / 32, len: 370, dick: 17 - 8 * ab, col: COL.gold }); c.restore();
        const bl = von(t, ZU, ZU + 0.2); if (bl < 1 && !a.calm) at(c, 0, 0, bl * 0.4, 1 - bl * 0.3, () => { shape(c, star(0, 0, 205, 305, 14), COL.gold, INK, L); shape(c, star(0, 0, 185, 250, 14), "#fffbe0", null); });
      }
      if (q > 0 && t < ZU) {
        glimmen(c, b, q);
        // Abtropfende Glut, darüber die Leuchtlinie
        for (const [o, col] of [[0, COL.gold], [1, "#fff"]]) { c.beginPath(); for (let i = o; i < b.linie.length * q; i += 3) { const h = t - mix(AN, ZU, i / b.linie.length), [u, v] = streu(i), g = 5 * (1 - h * 1.6); if (g < 1) continue; const x = b.linie[i][0] + (u - 0.5) * 130 * h, y = b.linie[i][1] + 12 + (330 + 500 * v) * h * h * 2; c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.fillStyle = col; c.fill(); }
        c.beginPath(); umriss(c, b, q * 0.999); for (const [w, col] of [[36, INK], [26, s.col], [15, COL.gold], [7, "#fff"]]) strich(c, w, col);
      } else if (t >= ZU) {
        const h = haltung(t);
        c.translate(h.x, h.y + FUSS); c.rotate(h.rot); c.scale(h.sx, h.sy); c.translate(0, -FUSS);
        if (zerfall && !a.calm) { rieseln(c, b, zerfall); }
        else blit(c, kopfbild(s, t > HOLT && t < STOSS && !a.calm ? "zu" : t > ZWINK ? "zwinker" : "jubel"));
        // Glanzstern neben dem offenen Auge
        const zw = von(t, ZWINK, FALL); if (zw > 0 && zw < 1) at(c, b.ox - b.R * 1.42, b.oy - b.R * 0.3, 0.2 + zw * 0.5, back(zw * 4), () => { shape(c, star(0, 0, 16, 52, 4), "#fff", INK, L * 1.4); shape(c, star(0, 0, 8, 28, 4), COL.gold, null); });
      }
      c.restore();
    });
  },
  front(c, s, a) {
    const t = s.t, [x, y] = ballort(s, t), flug = von(t, STOSS, DRIN);
    einmal(s, "stoss", STOSS, () => { a.shake(16); });
    einmal(s, "drin", DRIN, () => {
      if (!a.calm) { fx.net(1 - s.i, welt(s, ...TOR).y, 2.4); fx.bar(1 - s.i); } a.shake(26);
      for (let i = 0; i < a.n(26); i++) { const w = rand(-1.5, 0.3), v = rand(300, 1000); a.P({ type: "spark", ...welt(s, -10, -95), vx: s.dir * Math.cos(w) * v, vy: Math.sin(w) * v, g: 800, life: rand(0.3, 0.5), size: rand(3, 7), col: ["#fff", COL.gold, s.col][i % 3] }); }
    });
    feld(c, s, () => {
      const weg = aus(s, 0.2), deck = s.deck;
      // Schweif aus der Bahn gerechnet, damit er nie reißt
      const lang = t < AN ? 0.02 : 0.013;
      if (t < AN + 0.06 || flug > 0) {
        const P = []; for (let k = 0; k < 9; k++) { const z = t - k * lang; if (z >= (flug > 0 ? STOSS : 0)) P.push(ballort(s, z)); }
        for (const [w, col] of [[56, INK], [44, s.col], [28, COL.gold], [12, "#fff"]]) for (let i = 1; i < P.length; i++) { c.beginPath(); c.moveTo(...P[i - 1]); c.lineTo(...P[i]); strich(c, w * (1 - i / 10), col); }
      }
      // Treffer an der Stirn: Sternknall auf der Torseite, das Gesicht bleibt frei
      const st = ballort(s, STOSS), kk = a.calm ? 0.4 : von(t, STOSS, STOSS + 0.22);
      if (kk > 0 && kk < 1) at(c, st[0] + 4, st[1], 0.2, back(kk * 3) * (1 - smooth((kk - 0.6) / 0.4)), () => { shape(c, star(0, 0, 35, 69, 11), s.col, INK, L); shape(c, star(0, 0, 24, 47, 11), COL.gold, null); shape(c, star(0, 0, 13, 27, 11), "#fff", null); });
      const quetsch = Math.sin(von(t, STOSS, STOSS + 0.06) * Math.PI) * 0.18;
      c.globalAlpha = deck * weg;
      at(c, x, y, 0, 1 - quetsch, () => {
        if (t < STOSS) for (const [n, l0, col, w0] of [[9, 68, COL.gold, 0], [9, 53, "#fff", 0.35]]) {
          c.beginPath(); for (let i = 0; i < n; i++) { const w = i / n * TAU + w0 + (a.calm ? 0 : t * 9), l = l0 * (0.8 + 0.2 * Math.sin(i * 2.4 + t * 15)); c.moveTo(Math.cos(w) * 30, Math.sin(w) * 30); c.lineTo(Math.cos(w) * l, Math.sin(w) * l); } strich(c, 11, INK); strich(c, 6, col);
        }
        drawBall(c, s.skin, 0, 0, RB, t * 14);
      }, 1 + quetsch * 0.6);
    });
    if (!a.calm && t > 0.02 && t < STOSS) for (let i = 0; i < a.n(2); i++) { const w = rand(0, TAU), v = rand(80, 360); a.P({ type: "spark", ...welt(s, x, y), vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 700, life: rand(0.25, 0.55), size: rand(2.5, 5.5), col: i % 2 ? COL.gold : "#fff" }); }
  },
  reaktionen: {
    // Torschütze: strahlt nach oben und hüpft
    himmelwaerts: (p, r, k, e) => ({ mood: "happy", feet: true, dy: k > ZU ? -Math.abs(Math.sin((k - ZU) * 8.5)) * r * 0.42 * e : 0, rot: -p.dir * 0.16 * e, face: q => schein(q, p, r, k, p.i ? 1 : -1) }),
    // Gegner: schaut mit offenem Mund erst nach oben, dann dem Ball ins Tor hinterher und zuckt beim Einschlag
    staunt: (p, r, k, e) => {
      const tor = p.i ? 1 : -1, um = smooth(von(k, STOSS, DRIN)), zuck = k > DRIN ? Math.exp(-(k - DRIN) * 7) : 0, dir = um > 0.5 ? tor : -tor;
      return { mood: "sad", dir, rot: -dir * 0.1 * e + tor * -0.2 * zuck, dx: -tor * 16 * zuck, sc: 1 - 0.1 * zuck, face: q => {
        schein(q, p, r, k, -tor);
        const x = p.x + dir * r * 0.14, bx = dir * r * 0.07, by = -r * 0.1 * (1 - um); q.strokeStyle = INK; q.lineWidth = r * 0.06;
        for (const f of [-1, 1]) { q.fillStyle = "#fff"; q.beginPath(); q.arc(x + f * r * 0.27, p.y - r * 0.04, r * 0.24, 0, TAU); q.fill(); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(x + f * r * 0.27 + bx, p.y - r * 0.04 + by, r * 0.1, 0, TAU); q.fill(); }
        q.fillStyle = "#7a1f2b"; q.beginPath(); q.ellipse(x, p.y + r * 0.52, r * 0.17, r * (0.2 + 0.08 * zuck), 0, 0, TAU); q.fill(); q.stroke();
      } };
    },
  },
  ton({ osc, noise }) {
    // Ball zischt aus dem Netz, die Linie klettert als Tonleiter, der Kopf geht mit einem Akkord an
    noise(0.16, 0.4, "bandpass", 700, 1, 0, 3400); noise(ZU - AN, 0.2, "highpass", 5200, 0.8, AN, 7800);
    [523, 587, 659, 784, 880, 1047, 1175].forEach((f, i) => osc("sine", f, f * 1.02, 0.12, 0.11, AN + i * 0.06));
    osc("sine", 130, 38, 0.4, 0.6, ZU); noise(0.4, 0.42, "lowpass", 1900, 0.7, ZU, 260); [523, 659, 784, 1047].forEach(f => osc("triangle", f, f, 0.32, 0.09, ZU + 0.02));
    // Ausholen, „bock“, Pfiff ins Tor, Einschlag mit Prasseln, Glitzern zum Zwinkern
    osc("sine", 520, 230, 0.2, 0.13, HOLT); osc("square", 210, 90, 0.12, 0.26, STOSS); noise(0.08, 0.45, "lowpass", 1400, 1, STOSS); osc("sine", 700, 1500, DRIN - STOSS, 0.12, STOSS);
    [1568, 2093].forEach((f, i) => osc("sine", f, f, 0.12, 0.09, ZWINK + i * 0.05));   // Zwinkern
    osc("sine", 120, 34, 0.48, 0.8, DRIN); noise(0.42, 0.45, "lowpass", 1800, 0.7, DRIN, 260); for (let i = 0; i < 8; i++) noise(0.04, 0.14, "highpass", 4200, 1, DRIN + 0.1 + i * 0.045);
  },
};
/** Warmer Widerschein des Feuerwerks im Gesicht; seite: von dort leuchtet der Himmelskopf */
function schein(q, p, r, k, seite) {
  const a = smooth(von(k, ZU, ZU + 0.1)) * (1 - smooth(von(k, FALL, ENDE))); if (a <= 0) return;
  q.globalAlpha = a * 0.5; q.lineWidth = r * 0.17; q.lineCap = "round"; q.strokeStyle = "#ffc95a"; q.beginPath(); q.arc(p.x, p.y, r * 0.81, Math.PI / 2 - seite * 1.75, Math.PI / 2 - seite * 0.5, seite < 0); q.stroke(); q.globalAlpha = 1;
}
