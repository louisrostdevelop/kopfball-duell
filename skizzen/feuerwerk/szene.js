// Feuerwerk „Himmelskopfball“: Der Ball schießt als Wunderkerze aus dem Netz und zieht den Umriss des Schützen an den
// Nachthimmel. Schließt sich die Linie, knallt es: Der Kopf leuchtet auf, holt aus und köpft den Ball noch einmal ins Tor.
import { COL, ENDE, INK, L, TAU, W, at, aus, back, blit, clamp, drawBall, drawHead, einmal, eo, feld, frei, glow, layer, mix, rand, rng, shape, smooth, star, streu, strich, welt } from "../kit.js";
import { fx } from "/js/ui/render/render.js";

// Ablauf in Sekunden
const AN = 0.12, ZU = 0.54, HOLT = 0.7, STOSS = 0.96, DRIN = 1.12, FALL = 1.36;
const Y = -172, BW = 330, BH = 296, RB = 34;   // Mitte und Kasten des Himmelskopfs, Ballradius
const TOR = [-44, -92];
/** 0 bis 1 zwischen zwei Zeiten */
const von = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
/** Mitte des Himmelskopfs: bleibt trotz Kamerafahrt an ihrer Stelle im Stadion */
const mitte = s => s.platz * s.ende / s.gr;
/** Von a nach b in einem Bogen der Höhe h */
const bogen = (a, b, h, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k) - Math.sin(k * Math.PI) * h];

// ---------- Himmelskopf ----------
/** Farbe eines Bildpunkts im Feuerwerk: Helles wird kräftiger und wärmer, Dunkles glüht nachtblau; punkt 0..1: Funkenpunkt */
function leuchtfarbe(r, g, b, punkt) {
  const h = 0.3 * r + 0.59 * g + 0.11 * b, nacht = smooth((118 - Math.max(r, g, b)) / 50), satt = (v, f) => 255 * (clamp((h + (v - h) * 1.4) * f, 0, 255) / 255) ** 0.86;
  return [[satt(r, 1.16), 46, 122, 255], [satt(g, 1.08), 32, 98, 246], [satt(b, 0.92), 142, 236, 190]].map(([v, dunkel, glut, hell]) => mix(mix(v, hell, punkt * 0.5), mix(dunkel, glut, punkt), nacht));
}
/** Kopf einmal klein zeichnen und vermessen: Lage im Kasten, gleichmäßiger Umriss (ab der Wange am Tor über die Haare), Funken */
function vermessen(ch) {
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
  const n = rund.length, linie = rund.filter((_, i) => i % 3 === 0).map((_, i) => { let u = 0, v = 0; for (let j = -2; j <= 2; j++) { const p = rund[(i * 3 + j + n) % n]; u += p[0] / 5; v += p[1] / 5; } return ort(u, v); });
  // Funken für den Zerfall, nach heller Farbe gebündelt
  const funken = new Map();
  for (let v = y0, z = 0; v <= y1; v += 4, z++) for (let u = x0 + (z % 2) * 2; u <= x1; u += 4) if (voll(u, v)) {
    const i = (v * N + u) * 4, f = leuchtfarbe(d[i], d[i + 1], d[i + 2], 0.5).map(w => Math.min(255, Math.round(w / 40) * 40)).join(); if (!funken.has(f)) funken.set(f, []); funken.get(f).push(ort(u, v));
  }
  const stirn = Math.min(...linie.filter(p => Math.abs(p[1] + 26) < 20).map(p => p[0]));
  return { R: R * k, ox: (N / 2 - mx) * k, oy: (N / 2 - my) * k, linie, funken: [...funken], stirn };
}
const umriss = (q, b, bis = 1) => { const n = Math.round(b.linie.length * bis); for (let i = 0; i < n; i++) q.lineTo(...b.linie[i]); if (bis === 1) q.closePath(); };
/** Rechteck auf ganze Bildpunkte gerückt, damit beim Beschneiden keine Naht bleibt */
function aufPixel(q, x, y, b, h) { const m = q.getTransform(), X = v => (Math.round(v * m.a + m.e) - m.e) / m.a, Z = v => (Math.round(v * m.d + m.f) - m.f) / m.d; q.rect(X(x), Z(y), X(x + b) - X(x), Z(y + h) - Z(y)); }
/** Gesichter: Jubel, zugekniffen, Augenzwinkern (Jubel mit einem offenen Auge) */
const MIENE = {
  jubel: (q, s, o) => drawHead(q, s.ch, s.b.ox, s.b.oy, s.b.R, { dir: -1, mood: "happy", look: Math.PI, t: 0, ...o }),
  zu: (q, s) => MIENE.jubel(q, s, { mood: "angry", blink: true }),
  zwinker: (q, s) => { const { ox, oy, R } = s.b; MIENE.jubel(q, s); q.save(); q.beginPath(); aufPixel(q, ox - R * 0.68, oy - R * 0.27, R * 0.54, R * 0.5); q.clip(); MIENE.jubel(q, s, { mood: "" }); q.restore(); },
};
/** Kopf als Leuchtbild mit Funkenraster, rundherum die Leuchtlinie; einmal gerechnet, danach Ebene */
const kopfbild = (s, miene) => layer("fw-kopf" + miene + s.ch + s.col, -215, -200, 215, 200, q => {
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
  c.putImageData(bild, 0, 0); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(cv, 0, 0);
});

// ---------- Weg des Balls ----------
const randort = (s, q) => { const l = s.b.linie, u = clamp(q, 0, 1) * (l.length - 1), i = Math.floor(u), A = l[i], B = l[Math.min(i + 1, l.length - 1)]; return [mitte(s) + mix(A[0], B[0], u - i), Y + mix(A[1], B[1], u - i)]; };
function ballort(s, t) {
  const st = [mitte(s) + s.b.stirn - RB - 72, Y + 8];   // dort trifft die vorgeschnellte Stirn
  if (t < AN) return bogen(TOR, randort(s, 0), 60, t / AN);
  if (t < ZU) return randort(s, von(t, AN, ZU));
  if (t < STOSS) { const k = von(t, ZU, STOSS); return [mix(randort(s, 1)[0], st[0], k) - Math.sin(k * Math.PI) * 74, mix(randort(s, 1)[1], st[1], k * k) - Math.sin(k * Math.PI) * 90]; }
  return bogen(st, TOR, 24, von(t, STOSS + 0.03, DRIN));
}
/** Haltung des Himmelskopfs: Ausholen, kurzer Halt, Stauchen beim Treffer, Vorschnellen */
function haltung(t) {
  const holt = smooth(von(t, HOLT, HOLT + 0.13)) * (1 - smooth(von(t, STOSS - 0.07, STOSS))), vor = smooth(von(t, STOSS - 0.07, STOSS)) * (1 - smooth(von(t, 1.12, 1.3)));
  const treff = Math.sin(von(t, STOSS, STOSS + 0.1) * Math.PI), auf = t < ZU + 0.2 ? 0.82 + 0.18 * back(von(t, ZU, ZU + 0.2)) : 1;
  return { x: holt * 58 - vor * 46 - treff * 14, rot: holt * 0.32 - vor * 0.24, sx: auf * (1 - holt * 0.06 - treff * 0.13), sy: auf * (1 + holt * 0.05 + treff * 0.08) };
}

// ---------- Feuerwerk ----------
/** Leuchtspuren als Tropfen von r0 bis r1 (Anteil der Länge); winkel w0 bis w1 */
function strahlen(c, n, w0, w1, len, r0, r1, dick, col) {
  if (r1 - r0 < 0.02) return;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const w = mix(w0, w1, (i + 0.5) / n), l = len * (i % 2 ? 1 : 0.8), co = Math.cos(w), si = Math.sin(w), a = l * r0, b = l * r1, d = dick * (i % 2 ? 1 : 0.8);
    c.moveTo(co * a, si * a); c.lineTo(co * b - si * d, si * b + co * d); c.arc(co * b, si * b, d, w + Math.PI / 2, w - Math.PI / 2, true); c.closePath();
  }
  strich(c, L * 2, INK); c.fillStyle = col; c.fill();
}
/** Kleine ferne Feuerwerke über der Tribüne: [x, y, Start, Größe, Farbe] */
const FERN = [[1190, -300, 0.06, 62, "#ff5fae"], [560, -318, 0.16, 54, "#6dff9c"], [1370, -205, 0.3, 50, "#4fd8ff"], [330, -262, 0.42, 58, "#ff5fae"], [1240, -290, 0.84, 60, "#6dff9c"], [610, -300, 1.02, 60, "#c79bff"], [1360, -225, 1.14, 56, "#ffd84a"]];
function himmel(c, s, a) {
  const t = s.t, da = smooth(t / 0.18) * aus(s, 0.16);
  c.save(); c.globalAlpha = s.deck * da * 0.86; c.fillStyle = "#081440"; c.fillRect(-500, -600, W + 1000, 1800); c.restore();
  feld(c, s, () => {
    c.globalAlpha = s.deck * da;
    blit(c, layer("fw-sterne", -160, -420, 1560, -90, q => {
      const r = rng(8); q.fillStyle = "#fff"; q.beginPath(); for (let i = 0; i < 60; i++) { const x = r(-150, 1550), y = r(-410, -100), g = r(1.4, 3.4); q.moveTo(x + g, y); q.arc(x, y, g, 0, TAU); } q.fill();
      for (let i = 0; i < 9; i++) { q.beginPath(); star(r(-100, 1500), r(-400, -130), 3, 12, 4)(q); q.fill(); }
    }, 0.7));
    for (const [x, y, t0, r, col] of FERN) {
      const k = a.calm ? 0.45 : (t - t0) / 0.5; if (k <= 0 || k >= 1) continue;
      c.save(); c.translate(x, y + k * k * 16); c.lineWidth = 6 * (1 - k * 0.6);
      const auf = eo(k * 1.6), zu = Math.max(0, k - 0.35) / 0.65;
      for (const [f, n] of [[col, 0], ["#fff", 1]]) { c.strokeStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const w = (i + n / 2) * TAU / 10, R = r * auf * (n ? 0.6 : 1), i0 = R * mix(0.3, 0.92, zu); c.moveTo(Math.cos(w) * i0, Math.sin(w) * i0); c.lineTo(Math.cos(w) * R, Math.sin(w) * R); } c.stroke(); }
      c.restore();
    }
  });
}
/** Zerfall: Der Kopf rieselt in Funken herab */
function rieseln(c, b, k) {
  c.lineWidth = 9 * (1 - k * 0.5);
  for (const [f, l] of b.funken) { c.strokeStyle = `rgb(${f})`; c.beginPath(); l.forEach(([x, y], i) => { const [u, v] = streu(i + f.length), g = k * k * (60 + 210 * v), q = 1 + k * 0.22; c.moveTo(x * q, y + g * 0.72 - k * 12); c.lineTo(x * q + (u - 0.5) * 8 * k + 0.1, y + g); }); c.stroke(); }
}

export default {
  dur: ENDE, still: 1.04, hoch: 354, ball: true, react: { opp: ["staunt", 0], me: ["himmelwaerts", 0] },
  start(s, a) {
    s.platz = frei(s, [775, 840, 430, 340, 620], BW / 2); s.b = vermessen(s.ch); a.shake(8);
    for (let i = 0; i < a.n(34); i++) { const w = rand(-1.1, 0.5), v = rand(300, 1150); a.P({ type: "spark", ...welt(s, -20, -95), vx: s.dir * Math.cos(w) * v, vy: Math.sin(w) * v, g: 900, life: rand(0.25, 0.55), size: rand(3, 7), col: ["#fff", COL.gold, s.col][i % 3] }); }
  },
  back(c, s, a) {
    const t = s.t, b = s.b, q = von(t, AN, ZU), zerfall = von(t, FALL, s.dur);
    himmel(c, s, a);
    einmal(s, "knall", ZU, () => { a.shake(24); for (let i = 0; i < a.n(40); i++) { const w = rand(0, TAU), v = rand(400, 950); a.P({ type: "spark", ...welt(s, mitte(s) + s.dir * Math.cos(w) * 185, Y + Math.sin(w) * 165), vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.7, g: 600, drag: 1.6, life: rand(0.4, 0.8), size: rand(4, 8), col: ["#fff", COL.gold, s.col][i % 3] }); } });
    feld(c, s, () => {
      const deck = s.deck;
      // Lichtschein auf dem Rasen
      const hell = a.calm ? 1 : Math.max(q * 0.45, eo((t - ZU) / 0.12) * (1 - zerfall)); c.globalAlpha = deck * hell;
      blit(c, layer("fw-schein", -420, -46, 420, 60, k => { glow(k, 0, 8, 410, "255,205,90", 0.85, 0.11); glow(k, 0, 8, 250, "255,240,190", 0.6, 0.1); }, 0.5), mitte(s), 0);
      c.globalAlpha = deck;
      // Einschlag: Fächer aus dem Tor ins Feld
      if (t > DRIN) { const k = von(t, DRIN, 1.56); c.save(); c.translate(-30, -96); strahlen(c, 9, -1.75, 0.45, 330, smooth(k * 1.1), eo(k * 3.4), 19 * (1 - k * 0.5), s.col); strahlen(c, 8, -1.6, 0.3, 240, smooth(k * 1.2), eo(k * 3.4), 14 * (1 - k * 0.5), COL.gold); c.restore(); }
      c.save(); c.translate(mitte(s), Y);
      // Knall: Strahlenkranz schießt heraus und brennt von innen her ab
      if (t > ZU) {
        const r1 = eo((t - ZU) / 0.22), r0 = a.calm ? 0.3 : smooth(von(t, ZU + 0.24, 1.32)), dick = 1 - 0.5 * r0;
        c.save(); c.scale(1, 0.6); strahlen(c, 18, 0, TAU, 480, r0, r1, 23 * dick, s.col); strahlen(c, 18, TAU / 36, TAU * 37 / 36, 370, r0, r1, 17 * dick, COL.gold); c.restore();
        const bl = von(t, ZU, ZU + 0.2); if (bl < 1 && !a.calm) at(c, 0, 0, bl * 0.4, 1 - bl * 0.3, () => { shape(c, star(0, 0, 205, 305, 14), COL.gold, INK, L); shape(c, star(0, 0, 185, 250, 14), "#fffbe0", null); });
      }
      if (q > 0 && t < ZU) {
        // Der Kopf schimmert schon durch, so weit der Ball gekommen ist
        c.save(); c.globalAlpha = deck * 0.34; c.beginPath(); umriss(c, b, q); c.closePath(); c.clip(); blit(c, kopfbild(s, "jubel")); c.restore();
        // Leuchtlinie und abtropfende Glut
        c.beginPath(); umriss(c, b, q * 0.999); for (const [w, col] of [[36, INK], [26, s.col], [15, COL.gold], [7, "#fff"]]) strich(c, w, col);
        for (const [o, col] of [[0, COL.gold], [1, "#fff"]]) { c.beginPath(); for (let i = o; i < b.linie.length * q; i += 5) { const h = t - mix(AN, ZU, i / b.linie.length), [u, v] = streu(i), g = 4.6 * (1 - h * 1.6); if (g < 1) continue; const x = b.linie[i][0] + (u - 0.5) * 130 * h, y = b.linie[i][1] + 12 + (330 + 500 * v) * h * h * 2; c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.fillStyle = col; c.fill(); }
      } else if (t >= ZU) {
        const h = haltung(t);
        c.translate(h.x, 120); c.rotate(h.rot); c.scale(h.sx, h.sy); c.translate(0, -120);
        if (zerfall && !a.calm) { c.globalAlpha = deck * (1 - zerfall ** 3); rieseln(c, b, zerfall); }
        else blit(c, kopfbild(s, t > HOLT && t < STOSS + 0.05 ? "zu" : t > 1.2 ? "zwinker" : "jubel"));
      }
      c.restore();
    });
  },
  front(c, s, a) {
    const t = s.t, [x, y] = ballort(s, t), flug = von(t, STOSS, DRIN);
    einmal(s, "stoss", STOSS, () => { a.shake(16); });
    einmal(s, "drin", DRIN, () => {
      if (!a.calm) { fx.net(1 - s.i, welt(s, ...TOR).y, 2.4); fx.bar(1 - s.i); } a.shake(26);
      for (let i = 0; i < a.n(36); i++) { const w = rand(-1.5, 0.3), v = rand(300, 1000); a.P({ type: "spark", ...welt(s, -10, -95), vx: s.dir * Math.cos(w) * v, vy: Math.sin(w) * v, g: 800, life: rand(0.3, 0.5), size: rand(3, 7), col: ["#fff", COL.gold, s.col][i % 3] }); }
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
      if (kk > 0 && kk < 1) at(c, st[0] - 12, st[1], 0.2, back(kk * 3) * (1 - smooth((kk - 0.6) / 0.4)), () => { shape(c, star(0, 0, 42, 82, 11), s.col, INK, L); shape(c, star(0, 0, 28, 56, 11), COL.gold, null); shape(c, star(0, 0, 15, 32, 11), "#fff", null); });
      const quetsch = Math.sin(von(t, STOSS, STOSS + 0.06) * Math.PI) * 0.3;
      c.globalAlpha = deck * weg;
      at(c, x, y, 0, 1 - quetsch, () => {
        if (t < STOSS) for (const [n, l0, col, w0] of [[9, 74, COL.gold, 0], [9, 56, "#fff", 0.35]]) {
          c.beginPath(); for (let i = 0; i < n; i++) { const w = i / n * TAU + w0 + (a.calm ? 0 : t * 9), l = l0 * (0.8 + 0.2 * Math.sin(i * 2.4 + t * 15)); c.moveTo(Math.cos(w) * 30, Math.sin(w) * 30); c.lineTo(Math.cos(w) * l, Math.sin(w) * l); } strich(c, 11, INK); strich(c, 6, col);
        }
        drawBall(c, s.skin, 0, 0, RB, t * 14);
      }, 1 + quetsch * 0.6);
    });
    if (!a.calm && t > 0.02 && t < STOSS) for (let i = 0; i < a.n(4); i++) { const w = rand(0, TAU), v = rand(80, 360); a.P({ type: "spark", ...welt(s, x, y), vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 700, life: rand(0.25, 0.55), size: rand(2.5, 5.5), col: i % 2 ? COL.gold : "#fff" }); }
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
    // Ausholen, „bock“, Pfiff ins Tor, Einschlag mit Prasseln
    osc("sine", 520, 230, 0.2, 0.13, HOLT); osc("square", 210, 90, 0.12, 0.26, STOSS); noise(0.08, 0.45, "lowpass", 1400, 1, STOSS); osc("sine", 700, 1500, DRIN - STOSS, 0.12, STOSS);
    osc("sine", 120, 34, 0.48, 0.8, DRIN); noise(0.42, 0.45, "lowpass", 1800, 0.7, DRIN, 260); for (let i = 0; i < 8; i++) noise(0.04, 0.14, "highpass", 4200, 1, DRIN + 0.1 + i * 0.045);
  },
};
/** Warmer Widerschein des Feuerwerks im Gesicht; seite: von dort leuchtet der Himmelskopf */
function schein(q, p, r, k, seite) {
  const a = smooth(von(k, ZU, ZU + 0.1)) * (1 - smooth(von(k, FALL, ENDE))); if (a <= 0) return;
  q.globalAlpha = a * 0.5; q.lineWidth = r * 0.17; q.lineCap = "round"; q.strokeStyle = "#ffc95a"; q.beginPath(); q.arc(p.x, p.y, r * 0.81, Math.PI / 2 - seite * 1.75, Math.PI / 2 - seite * 0.5, seite < 0); q.stroke(); q.globalAlpha = 1;
}
