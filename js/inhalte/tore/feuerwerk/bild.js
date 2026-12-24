// Himmelskopfball: Der Ball zieht als Rakete den Umriss des Schützen an den Nachthimmel. Schließt sich die Linie, knallt es:
// Der Leuchtkopf holt aus, köpft den Ball noch einmal ins Tor, zwinkert und zerrieselt.
import { COL, ENDE, INK, TAU, W, back, bei, blit, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, glow, inside, layer, mix, rand, rng, shade, shape, smooth, star, streu, strich, welt } from "../../zeichnen.js";

// Ablauf in Sekunden
const LOS = 0.12, ZUENDET = 0.54, HOLT = 0.68, STOSS = 0.96, DRIN = 1.12, ZWINKERT = 1.17, ZERFALL = 1.42;
// Feldmaße: Mitte (Höhe) und Kasten des Leuchtkopfs, Ballradius, Ziel im Tor; vom Kopf aus: Drehpunkt und Höhe des Treffers
const Y = -154, BREIT = 306, HOCH = 274, BALL = 34, TOR = [-44, -92], FUSS = 120, TREFFER = -22;
const L = 5;   // Kontur

/** 0 bis 1 zwischen zwei Zeiten */
const von = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
/** Mitte des Leuchtkopfs: bleibt trotz Kamerafahrt an ihrer Stelle im Stadion */
const mitte = s => s.platz * s.ende / s.gr;
/** Von a nach b in einem Bogen der Höhe h */
const bogen = (a, b, h, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k) - Math.sin(k * Math.PI) * h];

// ---------- Funkenteilchen ----------
/** n Funken ab dem Rand eines Kreises (Radius r) um (x, y) im Feld; Winkel w0 bis w1, Tempo v0 bis v1 */
function garbe(s, a, n, [x, y], [w0, w1], [v0, v1], r = 0) {
  for (let i = 0; i < a.n(n); i++) {
    const w = rand(w0, w1), v = rand(v0, v1), co = Math.cos(w), si = Math.sin(w), col = ["#fff", COL.gold, s.col][i % 3];
    a.P({ type: "spark", ...welt(s, x + co * r, y + si * r), vx: s.dir * co * v, vy: si * v, g: 800, life: rand(0.3, 0.6), size: rand(3, 7), col });
  }
}

// ---------- Leuchtkopf: vermessen ----------
/** Farbe eines Bildpunkts im Feuerwerk: Helles wird kräftiger und wärmer, Dunkles glüht nachtblau mit einem Hauch der eigenen
 *  Farbe; punkt 0 bis 1: Funkenpunkt im Raster, warm: Funkenpunkt ganz in der eigenen Farbe (braunes Haar) */
function leuchtfarbe(r, g, b, punkt, warm) {
  const hell = 0.3 * r + 0.59 * g + 0.11 * b, max = Math.max(r, g, b), blau = smooth((118 - max) / 50), eigen = warm ? 0.95 : 0.6;
  return [[r, 1.16, 46, 122, 255], [g, 1.08, 32, 98, 246], [b, 0.92, 142, 236, 190]].map(([v, f, dunkel, glut, weiss]) => {
    const kraeftig = 255 * (clamp((hell + (v - hell) * 1.4) * f, 0, 255) / 255) ** 0.86, ton = v / (max + 1);
    return mix(mix(kraeftig, weiss, punkt * 0.5), mix(mix(dunkel, ton * 130, 0.35), mix(glut, ton * 255, eigen), punkt), blau);
  });
}
/** Kopf klein zeichnen und daraus ablesen: Lage im Kasten, Umriss (ab der Wange am Tor über die Haare), Funken, Augen, Stirn */
function vermessen(s) {
  const N = 200, R = 40, M = N / 2, cv = document.createElement("canvas"); cv.width = cv.height = N;
  const c = cv.getContext("2d", { willReadFrequently: true });
  const foto = o => { c.clearRect(0, 0, N, N); drawHead(c, s.ch, M, M, R, { dir: -1, look: Math.PI, t: 0, ...o }); return c.getImageData(0, 0, N, N).data; };
  const offen = foto({}), zu = foto({ blink: true }), d = foto({ mood: "happy" });
  const voll = (x, y) => x >= 0 && y >= 0 && x < N && y < N && d[(y * N + x) * 4 + 3] > 110;
  let x0 = N, x1 = 0, y0 = N, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (voll(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = Math.min(BREIT / (x1 - x0), HOCH / (y1 - y0)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ort = (x, y) => [(x - mx) * k, (y - my) * k];
  const linie = umlaufen(voll, N, Math.round(M + R * 0.35)).map(p => ort(...p));
  return { R: R * k, ox: (M - mx) * k, oy: (M - my) * k, linie, funken: funkenraster(s, d, voll, N, [x0, x1, y0, y1], linie, ort), augen: augen(offen, zu, N, R, k, ort), stirn: vorderkante(linie) };
}
/** Rand im Uhrzeigersinn ablaufen, Start links außen in Zeile y0; geglättet, jeder fünfte Punkt */
function umlaufen(voll, N, y0) {
  const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1], saum = [];
  let x = 0, y = y0, r = 5; while (x < N && !voll(x, y0)) x++;
  const start = x;
  do {
    saum.push([x, y]); let n = 0; while (n < 8 && !voll(x + DX[(r + n) % 8], y + DY[(r + n) % 8])) n++;
    r = (r + n) % 8; x += DX[r]; y += DY[r]; r = (r + (r % 2 ? 5 : 6)) % 8;
  } while ((x !== start || y !== y0) && saum.length < 3000);
  return saum.filter((_, i) => i % 5 === 0).map((_, i) => {
    let u = 0, v = 0; for (let j = -7; j <= 7; j++) { const p = saum[(i * 5 + j + saum.length) % saum.length], g = (8 - Math.abs(j)) / 64; u += p[0] * g; v += p[1] * g; }
    return [u, v];
  });
}
/** Lichtpunkte des Gesichts nach Farbe gebündelt: [x, y, Stelle der Leuchtlinie in dieser Richtung]; der weiße Rand wird golden */
function funkenraster(s, d, voll, N, [x0, x1, y0, y1], linie, ort) {
  const strahl = linie.map(([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; }), buendel = new Map();
  const stelle = (x, y) => { let i = 0, m = -1e9; strahl.forEach(([u, v], j) => { const n = x * u + y * v; if (n > m) { m = n; i = j; } }); return i / linie.length; };
  for (let v = y0, z = 0; v <= y1; v += 4, z++) for (let u = x0 + (z % 2) * 2; u <= x1; u += 4) {
    if (!voll(u, v)) continue;
    const i = (v * N + u) * 4, rgb = [d[i], d[i + 1], d[i + 2]], innen = voll(u - 5, v) && voll(u + 5, v) && voll(u, v - 5) && voll(u, v + 5);
    const f = innen ? leuchtfarbe(...rgb, Math.max(...rgb) < 118 ? 0.8 : 0.1, u % 3 === 0) : [255, 214, 84], key = f.map(w => Math.round(w / 75)).join(), o = ort(u, v);
    if (!buendel.has(key)) buendel.set(key, { col: `rgb(${f.map(Math.round)})`, orte: [] });
    buendel.get(key).orte.push([...o, stelle(...o)]);
  }
  return [...buendel.values()];
}
/** Die beiden Augen sind dort, wo sich offen und geschlossen unterscheiden: [zum Tor, zum Feld], null ohne sichtbares Auge */
function augen(offen, zu, N, R, k, ort) {
  const M = N / 2, nase = Math.round(M - R * 0.14);
  return [[M - R, nase], [nase, M + R]].map(([links, rechts]) => {
    let x0 = N, x1 = 0, y0 = N, y1 = 0;
    for (let y = M - R * 0.5; y < M + R * 0.4; y++) for (let x = links; x < rechts; x++) {
      const i = (y * N + x) * 4; if (Math.abs(offen[i] - zu[i]) + Math.abs(offen[i + 2] - zu[i + 2]) > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
    if (x1 - x0 < 4) return null;
    const [x, y] = ort((x0 + x1) / 2, (y0 + y1) / 2), i = (Math.round((y0 * 3 + y1) / 4) * N + Math.round((x0 + x1) / 2)) * 4;   // Haut über dem Lidstrich
    return { x, y, r: Math.max(R * 0.2, (y1 - y0) / 2) * k, haut: `rgb(${zu.slice(i, i + 3)})` };
  });
}
/** Vorderster Punkt auf Trefferhöhe, wenn der Kopf zustößt */
function vorderkante(linie) {
  const h = haltung(STOSS), co = Math.cos(h.rot), si = Math.sin(h.rot);
  const vorn = linie.map(([p, q]) => [p * h.sx, (q - FUSS) * h.sy]).map(([p, q]) => [h.x + p * co - q * si, h.y + FUSS + p * si + q * co]);
  return Math.min(...vorn.filter(p => Math.abs(p[1] - TREFFER) < 24).map(p => p[0]));
}

// ---------- Leuchtkopf: zeichnen ----------
/** Leuchtlinie bis zum Anteil bis, weich durch die Mitten der Stützpunkte geführt */
function umriss(q, { linie: l }, bis) {
  const n = Math.round(l.length * bis); if (n < 2) return;
  q.moveTo(...l[0]); for (let i = 1; i < n; i++) { const p = l[i], z = l[(i + 1) % l.length]; q.quadraticCurveTo(...p, (p[0] + z[0]) / 2, (p[1] + z[1]) / 2); }
}
const lichtrohr = (c, s, breiten) => [INK, s.col, COL.gold, "#fff"].forEach((col, i) => strich(c, breiten[i], col));
/** Mienen: Jubel, „zu“ (Augen > <, Zähne zusammen) und „zwinker“ (Jubel mit einem offenen Auge) */
function miene(q, s, art) {
  const { ox, oy, R, augen: [vorn, hinten] } = s.b, zu = art === "zu", decke = a => shape(q, ell(a.x, a.y, a.r * 1.08, a.r * 1.16), a.haut, null);
  drawHead(q, s.ch, ox, oy, R, { dir: -1, mood: zu && (vorn || hinten) ? "angry" : "happy", blink: zu, look: Math.PI, t: 0 });
  if (zu) {
    [vorn, hinten].forEach((a, i) => {
      if (!a) return;
      const v = i ? -1 : 1; decke(a);
      q.beginPath(); q.moveTo(a.x - v * a.r * 0.8, a.y - a.r * 0.62); q.lineTo(a.x + v * a.r * 0.7, a.y); q.lineTo(a.x - v * a.r * 0.8, a.y + a.r * 0.62); strich(q, R * 0.12, INK);
    });
    q.save(); q.translate(ox - R * 0.14, oy + R * 0.46); q.scale(R, R);
    shape(q, u => { u.moveTo(-0.36, -0.14); u.quadraticCurveTo(0, 0, 0.36, -0.14); u.quadraticCurveTo(0.3, 0.22, 0, 0.22); u.quadraticCurveTo(-0.3, 0.22, -0.36, -0.14); }, "#fff", INK, 0.08);
    q.beginPath(); for (const x of [-0.17, 0, 0.17]) { q.moveTo(x, -0.06); q.lineTo(x, 0.17); } strich(q, 0.045, INK);
    q.restore();
  } else if (art === "zwinker" && vorn) {
    const a = vorn, r = a.r * 1.12, lid = a.y - r * 0.42; decke(a);
    inside(q, ell(a.x, a.y, r * 0.86, r), () => {
      q.fillStyle = "#fff"; q.fillRect(a.x - r, a.y - r, r * 2, r * 2);
      shape(q, ell(a.x + r * 0.1, a.y + r * 0.08, r * 0.5), INK, null); shape(q, ell(a.x - r * 0.08, a.y - r * 0.1, r * 0.17), "#fff", null);
      q.fillStyle = a.haut; q.fillRect(a.x - r, a.y - r, r * 2, lid - a.y + r);
      q.beginPath(); q.moveTo(a.x - r, lid + r * 0.1); q.lineTo(a.x + r, lid - r * 0.1); strich(q, r * 0.3, INK);
    });
    shape(q, ell(a.x, a.y, r * 0.86, r), null, INK, r * 0.2);
  }
}
/** Kopf als Leuchtbild mit Funkenraster, rundherum die Leuchtlinie; einmal gerechnet, danach Ebene */
const kopfbild = (s, art) => layer("feuerwerk-kopf" + art + s.ch + s.col, -180, -164, 180, 164, q => {
  q.beginPath(); umriss(q, s.b, 1); q.closePath(); lichtrohr(q, s, [42, 30, 17, 7]);
  const cv = document.createElement("canvas"), B = cv.width = q.canvas.width, H = cv.height = q.canvas.height, m = q.getTransform(), c = cv.getContext("2d", { willReadFrequently: true });
  c.setTransform(m); c.lineJoin = c.lineCap = "round"; miene(c, s, art);
  const bild = c.getImageData(0, 0, B, H), d = bild.data, gerechnet = new Map();   // gleiche Farben nur einmal rechnen
  for (let v = 0, i = 0; v < H; v++) {
    const y = v / m.a, zeile = Math.round(y / 8.5), dy = y - zeile * 8.5, x0 = (zeile % 2) * 5;
    for (let u = 0; u < B; u++, i += 4) {
      if (!d[i + 3]) continue;
      const x = u / m.a - x0, spalte = Math.round(x / 10), dx = x - spalte * 10, p = Math.round(clamp(3.4 - Math.sqrt(dx * dx + dy * dy), 0, 1) * 4), warm = (spalte + zeile * 2) % 3 === 0;
      const key = (warm << 21) | (p << 18) | (d[i] >> 2 << 12) | (d[i + 1] >> 2 << 6) | (d[i + 2] >> 2);
      let f = gerechnet.get(key); if (!f) gerechnet.set(key, f = leuchtfarbe(d[i], d[i + 1], d[i + 2], p / 4, warm));
      d[i] = f[0]; d[i + 1] = f[1]; d[i + 2] = f[2];
    }
  }
  c.putImageData(bild, 0, 0); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(cv, 0, 0);
});
/** Haltung: zündet kleiner und rückt vom Gegner ab, holt weit aus, stößt mit einem Sprung zu und streckt sich dabei */
function haltung(t) {
  const zu = smooth(von(t, STOSS - 0.07, STOSS)), holt = smooth(von(t, HOLT, HOLT + 0.13)) * (1 - zu), vor = zu * (1 - smooth(von(t, 1.1, 1.24)));
  const streck = Math.sin(von(t, STOSS - 0.08, STOSS + 0.08) * Math.PI), auf = 0.76 + 0.14 * back(von(t, ZUENDET, ZUENDET + 0.16)) + 0.1 * smooth(von(t, HOLT + 0.04, STOSS - 0.07));
  const x = 20 * smooth(von(t, ZUENDET, HOLT)) + holt * 50 - vor * 4;
  return { x, y: holt * 8 - vor * 20, rot: holt * 0.5 - vor * 0.33, sx: auf * (1 - holt * 0.07 + streck * 0.12), sy: auf * (1 + holt * 0.02 - streck * 0.06) };
}
/** Lichtpunkte des Gesichts glimmen hinter dem Ball auf, Glut tropft von der Leuchtlinie; q: so weit ist sie gezogen */
function glimmen(c, s, q) {
  const { funken, linie } = s.b;
  for (const { col, orte } of funken) for (const stufe of [1, 2, 3]) {   // drei Größen statt einer je Punkt: wenige Pfade
    c.beginPath(); for (const [x, y, u] of orte) if (Math.ceil(clamp((q - u) / 0.22, 0, 1) * 3) === stufe) { c.moveTo(x + stufe * 1.35, y); c.arc(x, y, stufe * 1.35, 0, TAU); }
    c.fillStyle = col; c.fill();
  }
  for (const [o, col] of [[0, COL.gold], [1, "#fff"]]) {
    c.beginPath();
    for (let i = o; i < linie.length * q; i += 3) {
      const alt = s.t - mix(LOS, ZUENDET, i / linie.length), [u, v] = streu(i), g = 5 * (1 - alt * 1.6); if (g < 1) continue;
      const x = linie[i][0] + (u - 0.5) * 130 * alt, y = linie[i][1] + 12 + (660 + 1000 * v) * alt * alt; c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU);
    }
    c.fillStyle = col; c.fill();
  }
  c.beginPath(); umriss(c, s.b, q); lichtrohr(c, s, [36, 26, 15, 7]);
}
/** Zerfall: Jeder Lichtpunkt fällt verschieden schnell und lang, verglüht zu seiner Zeit oder glimmt am Boden nach */
function zerrieseln(c, b, k) {
  const boden = -Y - 6, glut = [];
  const spuren = kern => b.funken.forEach(({ col, orte }, n) => {
    if (!kern) c.beginPath();
    orte.forEach(([x, y], i) => {
      const [u, v] = streu(i + n), ende = i % 3 ? 0.3 + 0.3 * v : 0.6 + 0.4 * v; if (k > ende) return;
      const weit = 1 + k * (0.05 + 0.4 * u), tief = k * k * (30 + 420 * v * v), lang = Math.min(tief * 0.8, 8 + 110 * u * u) * (1 - (k / ende) ** 3) * (kern ? 0.3 : 1), unten = y * weit + tief;
      if (unten < boden) { c.moveTo(x * weit, unten - lang); c.lineTo(x * weit + 0.1, unten); } else if (kern && i % 2) glut.push([x * weit * (0.8 + 0.5 * v), boden + 26 * u - 8, 2 + 5 * v]);
    });
    if (!kern) strich(c, 10.5 - 6 * smooth(k * 2), col);
  });
  spuren(false);
  c.beginPath(); spuren(true); c.save(); c.globalAlpha *= smooth((k - 0.35) * 2.5); strich(c, 3.4 - k, "#fff3d0"); c.restore();
  for (const [gross, col] of [[1, COL.gold], [0.5, "#fffbe0"]]) {
    c.beginPath(); for (const [x, y, g] of glut) { const q = g * gross * (1 - k * k); c.moveTo(x + q * 1.6, y); c.ellipse(x, y, q * 1.6, q, 0, 0, TAU); }
    c.fillStyle = col; c.fill();
  }
}

// ---------- Weg des Balls ----------
/** Ort auf der Leuchtlinie, q 0 bis 1 */
function linienort(s, q) {
  const l = s.b.linie, u = clamp(q, 0, 1) * (l.length - 1), i = Math.floor(u), a = l[i], b = l[Math.min(i + 1, l.length - 1)];
  return [mitte(s) + mix(a[0], b[0], u - i), Y + mix(a[1], b[1], u - i)];
}
function ballort(s, t) {
  if (t < LOS) return bogen(TOR, linienort(s, 0), 60, t / LOS);
  if (t < ZUENDET) return linienort(s, von(t, LOS, ZUENDET));
  const stirn = [mitte(s) + s.b.stirn - BALL - 14, Y + TREFFER], k = von(t, ZUENDET, STOSS), p = bogen(linienort(s, 1), stirn, 62, k);
  return t < STOSS ? [p[0] - Math.sin(k * Math.PI) * 70, p[1]] : bogen(stirn, TOR, 24, von(t, STOSS + 0.03, DRIN));
}
/** Schweif aus der Bahn gerechnet, damit er nie reißt */
function schweif(c, s) {
  const t = s.t, stoss = t > STOSS, bahn = []; if (t > LOS + 0.06 && !stoss) return;
  for (let k = 0; k < 9; k++) { const z = t - k * (t < LOS ? 0.02 : 0.013); if (z >= (stoss ? STOSS : 0)) bahn.push(ballort(s, z)); }
  const n = bahn.length - 1; if (n < 1) return;
  // Je Farbe eine Fläche, die nach hinten spitz zuläuft
  const quer = bahn.map((p, k) => {
    const a = bahn[Math.max(0, k - 1)], b = bahn[Math.min(n, k + 1)], m = (1 - k / 10) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
    return [...p, (a[1] - b[1]) * m, (b[0] - a[0]) * m];
  });
  for (const [w, col] of [[28, INK], [22, s.col], [14, COL.gold], [6, "#fff"]]) {
    c.fillStyle = col; c.beginPath(); for (const [x, y, u, v] of quer) c.lineTo(x + u * w, y + v * w); for (const [x, y, u, v] of [...quer].reverse()) c.lineTo(x - u * w, y - v * w);
    c.fill();
  }
}
/** Was von der Rakete stehen bleibt: glimmende Spur vom Tor bis zum Anfang der Leuchtlinie */
function raketenspur(c, s) {
  const k = von(s.t, LOS, ZUENDET), ziel = linienort(s, 0); if (!k || k === 1) return;
  c.save(); c.globalAlpha *= 0.6 * (1 - k * k); c.beginPath(); c.moveTo(...TOR); for (let i = 1; i < 13; i++) c.lineTo(...bogen(TOR, ziel, 60, i / 12));
  strich(c, 20 - 10 * k, s.col); strich(c, 8 - 4 * k, COL.gold); c.restore();
}
/** Ball, bis zum Stoß als Wunderkerze */
function ball(c, s, a) {
  const t = s.t, quetsch = Math.sin(von(t, STOSS, STOSS + 0.06) * Math.PI) * 0.18;
  bei(c, ...ballort(s, t), 0, 1 - quetsch, () => {
    if (t < STOSS) {
      const kranz = (l, versatz) => {
        for (let i = 0; i < 9; i++) {
          const w = i / 9 * TAU + versatz + t * 9, r = l * (0.8 + 0.2 * Math.sin(i * 2.4 + t * 15)), co = Math.cos(w), si = Math.sin(w);
          c.moveTo(co * 30, si * 30); c.lineTo(co * r, si * r);
        }
      };
      c.beginPath(); kranz(68, 0); kranz(53, 0.35); strich(c, 11, INK);
      c.beginPath(); kranz(68, 0); strich(c, 6, COL.gold); c.beginPath(); kranz(53, 0.35); strich(c, 6, "#fff");
    }
    drawBall(c, s.skin, 0, 0, BALL, t * 14, s.deck);
  }, 1 + quetsch * 0.6);
  if (!a.calm && t > 0.02 && t < STOSS) garbe(s, a, 1, ballort(s, t), [0, TAU], [80, 360]);
}

// ---------- Feuerwerk ----------
/** n Leuchtspuren von r0 bis r1 (Anteil der Länge len) zwischen den Winkeln w0 und w1: innen spitz, in der Mitte satt, außen dunkel,
 *  davor ein Funke. fall: so weit sinken die Spitzen; kurz(Winkel) 0 bis 1 kürzt, wo etwas anderes wirken soll; kontur 0: ohne */
function strahlen(c, { n, w0 = 0, w1 = TAU, len, r0, r1, dick, col, fall, kurz = () => 1, kontur = L }) {
  if (r1 - r0 < 0.05) return;
  const lage = [], sinkt = r => fall * (r / len) ** 2;
  for (let i = 0; i < n; i++) {
    const w = mix(w0, w1, (i + 0.5) / n), g = i % 2 ? 1 : 0.8, f = g * kurz(w);
    if (f * r1 > r0 + 0.05) lage.push([Math.cos(w), Math.sin(w), len * r0, len * f * r1, dick * g]);
  }
  const spur = (bis, saum, fuellung) => {
    c.beginPath();
    for (const [co, si, a, e, d] of lage) {
      const i = a - saum * 1.6, b = mix(a, e, bis) + saum * 1.6, m = mix(a, e, bis * 0.7), q = (d * bis + saum) * 1.35;
      const yi = si * i + sinkt(i), yb = si * b + sinkt(b), ym = si * m + sinkt(m) * 0.7;
      c.moveTo(co * i, yi); c.quadraticCurveTo(co * m - si * q, ym + co * q, co * b, yb); c.quadraticCurveTo(co * m + si * q, ym - co * q, co * i, yi);
    }
    c.fillStyle = fuellung; c.fill();
  };
  if (kontur) spur(1, kontur * Math.min(1.5, (r1 - r0) * 4), INK);
  spur(1, 0, col === COL.gold ? "#e8912a" : shade(col, -0.32)); spur(0.74, 0, col);
  c.beginPath(); for (const [co, si, , e, d] of lage) { const v = e + dick, x = co * v, y = si * v + sinkt(v), g = d * 0.34; c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.fill();
}
/** Farbige Blüte mit warmem Kern: geht auf, sinkt und brennt von innen her ab; k 0 bis 1 */
function bluete(c, x, y, r, col, n, k) {
  const r1 = eo(k * 2), ab = smooth((k - 0.4) / 0.6), dick = r * 0.11 * (1 - ab * 0.5);
  c.save(); c.translate(x, y + k * k * 34);
  strahlen(c, { n, len: r, r0: mix(0.2, 0.95, ab), r1, dick, col, fall: r * 0.55 * k, kontur: 3 });
  strahlen(c, { n: n - 4, w0: 0.2, w1: TAU + 0.2, len: r * 0.62, r0: mix(0.1, 0.95, ab), r1, dick: dick * 0.9, col: COL.gold, fall: r * 0.3 * k, kontur: 0 });
  if (ab < 0.9) shape(c, star(0, 0, r * 0.09 * (1 - ab), r * 0.24 * (1 - ab), 7), "#fff3c4", null);
  c.restore();
}
/** Ferne Blüten über der Tribüne: [x, y, Größe, Farbe, Strahlen, Start]; im Standbild zwei, die frei stehen */
const FERN = [
  [1235, -235, 118, "#ff5fae", 13, 0.06], [500, -250, 84, "#4fe88a", 11, 0.14], [215, -235, 98, "#3fc8ff", 12, 0.4], [1180, -190, 84, "#4fe88a", 11, 0.78],
  [420, -250, 84, "#b98aff", 12, 1.15], [1330, -240, 104, "#ff5fae", 13, 1.08],
];
const FERN_STILL = [[1185, -286, 60, "#ff5fae", 11], [175, -262, 74, "#3fc8ff", 11]];
/** Nacht über dem Stadion: Sterne und ferne Blüten; das Licht kommt weich zurück, während die Funken fallen */
function nacht(c, s, a) {
  const t = s.t, da = s.deck * smooth(t / 0.18) * (1 - smooth(von(t, ZERFALL - 0.03, ENDE)) ** 1.6);
  c.save(); c.globalAlpha = da * 0.86; c.fillStyle = "#081440"; c.fillRect(-500, -600, W + 1000, 1800); c.restore();
  feld(c, s, () => {
    c.globalAlpha = da;
    const r = rng(8); c.fillStyle = "#fff"; c.beginPath();
    for (let i = 0; i < 40; i++) { const x = r(-150, 1550), y = r(-410, -100), g = r(1.4, 3.4); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); }
    for (let i = 0; i < 9; i++) star(r(-100, 1500), r(-400, -130), 3, 12, 4)(c);
    c.fill();
    for (const [x, y, gross, col, n, start] of a.calm ? FERN_STILL : FERN) {
      const k = a.calm ? 0.4 : (t - start) / 0.56; if (k > 0 && k < 1 && Math.abs(x - mitte(s)) > BREIT / 2 + gross + 20) bluete(c, x, y, gross, col, n, k);
    }
  });
}
/** Lichthof um den Kopf und Schein auf dem Rasen */
function lichthof(c, s, a) {
  const hell = a.calm ? 1 : Math.max(von(s.t, LOS, ZUENDET) * 0.45, eo((s.t - ZUENDET) / 0.12) * (1 - von(s.t, ZERFALL, ENDE)));
  c.save(); c.globalAlpha *= hell;
  blit(c, layer("feuerwerk-schein" + s.col, -400, Y - 250, 400, 56, q => {
    q.save(); q.translate(0, Y); q.scale(1, 0.72); glow(q, 0, 0, 345, s.i ? "40,190,235" : "255,130,40", 0.85); q.restore();
    glow(q, 0, 8, 395, "255,205,90", 0.85, 0.11); glow(q, 0, 8, 250, "255,240,190", 0.6, 0.1);
  }, 0.25), mitte(s)); c.restore();
}
/** Zündung um den Kopf: Zackenblitz, dahinter ein Strahlenkranz, der dem Ball und dem Gegner Platz macht und abbrennt */
function zuendung(c, s, a) {
  const t = s.t, ab = a.calm ? 0 : smooth(von(t, ZUENDET + 0.3, 1.34)), auf = a.calm ? 1 : smooth(von(t, ZUENDET + 0.1, ZUENDET + 0.24)), blitz = von(t, ZUENDET, ZUENDET + 0.2);
  const luecke = w => 1 - auf * (1 - smooth((Math.abs(w % TAU - Math.PI + 0.12) - 0.72) / 0.5));
  const r0 = mix(0.4 * smooth(von(t, ZUENDET + 0.08, ZUENDET + 0.18)), 1, ab), lage = { r0, r1: eo((t - ZUENDET) / 0.2), fall: 110 * (a.calm ? 0.3 : von(t, ZUENDET, 1.34)), kurz: luecke };
  c.save(); c.scale(1, 0.62); c.globalAlpha *= 1 - 0.3 * auf;
  strahlen(c, { ...lage, n: 16, len: 480, dick: 23 - 11 * ab, col: s.col }); strahlen(c, { ...lage, n: 16, w0: TAU / 32, w1: TAU * 33 / 32, len: 370, dick: 17 - 8 * ab, col: COL.gold });
  c.restore();
  if (blitz < 1) bei(c, 16, 26, 0, 1 - blitz * 0.25, () => { shape(c, star(0, 0, 184, 262, 14, 0.1, 0.74), COL.gold, INK, L); shape(c, star(0, 0, 165, 218, 14, 0.1, 0.76), "#fffbe0", null); });
}
/** Einschlag: Fächer aus dem Tor ins Feld */
function einschlag(c, s) {
  const k = von(s.t, DRIN, 1.46), lage = { r0: smooth(k * 1.2), r1: eo(k * 3.6), fall: 70 * k }; if (!k) return;
  c.save(); c.translate(-30, -96);
  strahlen(c, { ...lage, n: 8, w0: -1.7, w1: 0.4, len: 270, dick: 16 - 8 * k, col: s.col }); strahlen(c, { ...lage, n: 7, w0: -1.55, w1: 0.25, len: 190, dick: 12 - 6 * k, col: COL.gold });
  c.restore();
}
/** Funkelstern außen über dem offenen Auge, frei neben der Leuchtlinie */
function zwinkerstern(c, s) {
  const k = von(s.t, ZWINKERT, ZERFALL - 0.02); if (!k || k === 1) return;
  const [x, y] = s.b.linie.reduce((m, p) => (p[0] * 0.86 + p[1] * 0.5 < m[0] * 0.86 + m[1] * 0.5 ? p : m));
  bei(c, x - 52, y - 30, 0.2 + k * 0.5, back(k * 4) * smooth((1 - k) * 6), () => { shape(c, star(0, 0, 14, 46, 4), "#fff", INK, L * 1.4); shape(c, star(0, 0, 7, 25, 4), COL.gold, null); });
}
function leuchtkopf(c, s, a) {
  const t = s.t, h = haltung(t), k = a.calm ? 0 : von(t, ZERFALL, ENDE);
  c.translate(h.x, h.y + FUSS); c.rotate(h.rot); c.scale(h.sx, h.sy); c.translate(0, -FUSS);
  if (k) zerrieseln(c, s.b, k);
  c.save(); c.globalAlpha *= clamp(1 - k / 0.3, 0, 1); blit(c, kopfbild(s, t < STOSS && t > HOLT ? "zu" : t > ZWINKERT ? "zwinker" : "jubel")); c.restore();
  zwinkerstern(c, s);
}
/** Treffer an der Stirn: Sternknall auf der Torseite, das Gesicht bleibt frei */
function treffer(c, s, a) {
  const k = a.calm ? 0.4 : von(s.t, STOSS, STOSS + 0.22), [x, y] = ballort(s, STOSS); if (!k || k === 1) return;
  bei(c, x + 8, y, 0.2, back(k * 3) * (1 - smooth((k - 0.6) / 0.4)), () => {
    shape(c, star(0, 0, 28, 56, 11), s.col, INK, L); shape(c, star(0, 0, 19, 38, 11), COL.gold, null); shape(c, star(0, 0, 10, 22, 11), "#fff", null);
  });
}

// ---------- Reaktionen ----------
/** Warmer Widerschein im Gesicht; seite: von dort leuchtet der Himmel */
function schein(c, p, r, t, seite) {
  const a = smooth(von(t, ZUENDET, ZUENDET + 0.1)) * (1 - smooth(von(t, ZERFALL, ENDE))); if (!a) return;
  c.globalAlpha = a * 0.5; c.lineCap = "round";
  c.beginPath(); c.arc(p.x, p.y, r * 0.81, Math.PI / 2 - seite * 1.75, Math.PI / 2 - seite * 0.5, seite < 0); strich(c, r * 0.17, "#ffc95a"); c.globalAlpha = 1;
}
/** Torschütze strahlt nach oben und hüpft */
const jubelt = (p, r, k, e, s) => ({
  mood: "happy", feet: true, rot: -p.dir * 0.16 * e, face: c => schein(c, p, r, s.calm ? s.t : k, s.dir),
  dy: s.calm || k < ZUENDET ? 0 : -Math.abs(Math.sin((k - ZUENDET) * 8.5)) * r * 0.42 * e,
});
/** Gegner schaut mit offenem Mund erst nach oben, dann dem Ball ins Tor hinterher und zuckt beim Einschlag */
function staunt(p, r, k, e, s) {
  const t = s.calm ? s.t : k, um = smooth(von(t, STOSS, DRIN)), zuck = t > DRIN ? Math.exp(-(t - DRIN) * 7) : 0, dir = um > 0.5 ? -s.dir : s.dir;
  const x = p.x + dir * r * 0.14, y = p.y - r * 0.04;
  return {
    mood: "sad", dir, rot: -dir * 0.1 * e + s.dir * 0.2 * zuck, dx: s.dir * 16 * zuck, sc: 1 - 0.1 * zuck,
    face(c) {
      schein(c, p, r, t, s.dir);
      for (const f of [-0.3, 0.3]) { shape(c, ell(x + f * r, y, r * 0.31, r * 0.35), "#fff", INK, r * 0.06); shape(c, ell(x + f * r + dir * r * 0.09, y - r * 0.13 * (1 - um), r * 0.13), INK, null); }
      shape(c, ell(x, p.y + r * 0.52, r * 0.17, r * (0.2 + 0.08 * zuck)), "#7a1f2b", INK, r * 0.06);
    },
  };
}

export default {
  vorschau: [290, 1400],
  dur: ENDE, still: 1.04, hoch: 350, ball: true, react: { opp: staunt, me: jubelt },
  start(s, a) {
    s.calm = a.calm; s.platz = frei(s, [770, 798, 430, 340, 620], BREIT / 2 + 60); s.b = vermessen(s);
    a.shake(8); garbe(s, a, 26, [-20, -95], [-1.1, 0.5], [300, 1150]);
  },
  back(c, s, a) {
    const t = s.t, gezogen = von(t, LOS, ZUENDET);
    // Mienen auf Vorrat rechnen, solange der Ball noch zeichnet: jede in einem eigenen Bild
    if (!a.calm) ["jubel", "zu", "zwinker"].forEach((art, i) => einmal(s, "bild-" + art, 0.2 + i * 0.1, () => kopfbild(s, art)));
    einmal(s, "gezuendet", ZUENDET, () => { a.shake(24); garbe(s, a, 28, [mitte(s), Y], [0, TAU], [300, 850], 170); });
    nacht(c, s, a);
    feld(c, s, () => {
      lichthof(c, s, a); raketenspur(c, s); einschlag(c, s);
      c.translate(mitte(s), Y);
      if (t >= ZUENDET) { zuendung(c, s, a); leuchtkopf(c, s, a); } else if (gezogen) glimmen(c, s, gezogen);
    });
  },
  front(c, s, a) {
    einmal(s, "gestossen", STOSS, () => a.shake(16));
    einmal(s, "drin", DRIN, () => { a.shake(26); garbe(s, a, 26, [-10, -95], [-1.5, 0.3], [300, 1000]); });
    feld(c, s, () => { schweif(c, s); treffer(c, s, a); ball(c, s, a); });
  },
};
