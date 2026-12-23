// Kokosnuss: oben aufgeschnitten, weißes Fruchtfleisch, dicker Halm und großes Schirmchen; beim Treffer schwappt die Milch seitlich über
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const DAUER = 0.45, PINK = "#ff3f7f";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Treffer: schnell an, kurz halten, weich zurück
const stoss = s => (s.hit < 0.5 ? Math.min(1, 0.3 + s.hit / 0.08) * Math.min(1, (0.5 - s.hit) / 0.25) : 0);
const fuelle = (c, col) => { c.fillStyle = col; c.fill(); };
const linie = (c, lw, col) => { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
// Gesicht, Öffnung und Deko schaukeln leicht, nur die Schale rollt ganz herum
const schaukel = (c, s, fn) => { c.save(); c.rotate(Math.sin(s.a) * 0.1); fn(Math.sin(s.a) * 0.1); c.restore(); };

// ---------- Schale: runde Büschel rollen am Rand mit, der Schnitt oben bleibt oben ----------
const N = 15, AUF = { y: -0.54, a: 0.82, b: 0.29 }, RAND = 0.58; // Schnittkante bei Winkel -RAND und PI + RAND
function schale(c, r, a) {
  const L = Math.PI + 2 * RAND;
  for (let i = 0; i <= 120; i++) {
    const w = -RAND + L * i / 120, u = (((w - a) * N / TAU) % N + N) % N, n = Math.floor(u), saum = Math.min(1, i / 14, (120 - i) / 14);
    const z = r * (0.98 + (0.085 + 0.025 * hash(n * 4.7)) * saum * Math.sin(Math.PI * (u - n) ** 1.5) ** 0.75);
    if (i) c.lineTo(Math.cos(w) * z, Math.sin(w) * z); else c.moveTo(Math.cos(w) * z, Math.sin(w) * z);
  }
  c.ellipse(0, AUF.y * r, AUF.a * r, AUF.b * r, 0, Math.PI, TAU); c.closePath();
}
function fasern(c, r) { // schräge Büschelstriche nur am Rand, die Mitte bleibt ruhig
  for (const [q, col, lw] of [[0, "#6b3413", 0.085], [1, "#e0a05a", 0.07]]) {
    c.beginPath(); for (let i = q; i < 22; i += 2) { const w = (i + 0.5 * hash(i)) * TAU / 22, z = 0.76 + 0.1 * hash(i * 5.3), P = (v, m) => [Math.cos(v) * m * r, Math.sin(v) * m * r]; c.moveTo(...P(w, z)); c.quadraticCurveTo(...P(w + 0.05, z + 0.1), ...P(w + 0.17, z + 0.16)); }
    linie(c, r * lw, col);
  }
}

// ---------- Deko: steckt in der Milch und wippt um den Fußpunkt ----------
// Beim Treffer schlagen beide nach außen aus, so stoßen sie nicht zusammen
const wippe = (c, r, s, x, y, w, ph, aus) => { c.translate(x * r, y * r); c.rotate(w + Math.sin(s.t * 2.6 - ph) * 0.09 + stoss(s) * aus * (0.6 + 0.4 * Math.cos(s.hit * 22))); };
const beimHalm = (c, r, s, fn) => { c.save(); wippe(c, r, s, -0.34, -0.5, -0.06, 0, -0.42); fn(); c.restore(); };
const beimSchirm = (c, r, s, fn) => { c.save(); wippe(c, r, s, 0.24, -0.48 - 0.06 * stoss(s), 0.38, 0.4, 0.4); fn(); c.restore(); };
// Halm als Punktpaare links/rechts der Mittellinie: gerade, runder Bogen mit Ziehharmonika-Falten, langes Ende
const HALM = []; { let x = 0, y = 0, w = -TAU / 4; for (let i = 0; i <= 26; i++) { const b = 0.11 + (i > 11 && i < 19 ? (i % 2 ? 0.03 : -0.005) : 0), nx = Math.sin(w) * b, ny = -Math.cos(w) * b; HALM.push([x + nx, y + ny, x - nx, y - ny, w, x, y]); if (i > 10 && i < 19) w -= 0.15; x += Math.cos(w) * 0.04; y += Math.sin(w) * 0.04; } }
function halm(c, r, von = 0, bis = 26) {
  const T = HALM.slice(von, bis + 1); T.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)));
  T.reverse().forEach(p => c.lineTo(p[2] * r, p[3] * r)); c.closePath();
}
const W = 0.6, HOCH = 0.44, SAUM = -0.4; // Schirm: halbe Breite, Höhe, Saum über dem Fußpunkt
function dach(c, r) {
  const y = SAUM * r, w = W * r, h = HOCH * r; c.moveTo(-w, y); c.bezierCurveTo(-w * 0.8, y - h * 0.75, -w * 0.3, y - h, 0, y - h); c.bezierCurveTo(w * 0.3, y - h, w * 0.8, y - h * 0.75, w, y);
  for (const x of [w, w / 3, -w / 3]) c.quadraticCurveTo(x - w / 3, y - h * 0.24, x - w * 2 / 3, y); c.closePath();
}
function deko(c, r, s) {
  beimHalm(c, r, s, () => {
    c.beginPath(); halm(c, r); fuelle(c, "#fff"); c.beginPath(); for (const i of [1, 6, 19, 23]) halm(c, r, i, i + 2); halm(c, r, 11, 18); fuelle(c, PINK);
    c.beginPath(); for (const i of [13, 15, 17]) { const p = HALM[i]; c.moveTo(p[0] * r, p[1] * r); c.lineTo(p[2] * r, p[3] * r); } linie(c, r * 0.035, "#a3124a");
    c.beginPath(); halm(c, r); stroke(c, r * 0.075);
    const [, , , , w, x, y] = HALM[26]; oval(c, x * r, y * r, r * 0.06, r * 0.125, w); fuelle(c, "#8e1040"); stroke(c, r * 0.06);
  });
  beimSchirm(c, r, s, () => {
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, (SAUM - 0.1) * r); stroke(c, r * 0.17); linie(c, r * 0.075, "#ffdf9a");
    c.beginPath(); dach(c, r); fuelle(c, "#ffd02e"); c.save(); c.clip();
    for (const [d, col] of [[-1, PINK], [1, "#18c9ba"]]) { c.beginPath(); c.moveTo(0, (SAUM - HOCH) * r); c.quadraticCurveTo(d * W * 0.32 * r, (SAUM - HOCH * 0.7) * r, d * W / 3 * r, SAUM * r); c.lineTo(d * r, SAUM * r); c.lineTo(d * r, -r); c.closePath(); fuelle(c, col); }
    c.restore(); c.beginPath(); dach(c, r); stroke(c, r * 0.085);
  });
}

// ---------- Milch ----------
// Welle schlägt links hoch und rechts etwas kleiner über, vorn laufen Nasen herab; wächst mit k aus dem Schnittrand
const WELLE = [[-0.5, -0.82], [0, -0.86], [0.5, -0.82], [0.8, -0.96], [1.1, -1.08], [1.32, -0.9], [1.22, -0.72], [1.06, -0.74], [0.98, -0.5], [0.97, -0.12], [0.83, 0.02], [0.72, -0.1], [0.72, -0.34], [0.52, -0.3], [0.2, -0.24], [0.17, -0.04], [0.04, 0], [-0.08, -0.06], [-0.08, -0.24],
  [-0.4, -0.27], [-0.62, -0.3], [-0.64, 0.02], [-0.78, 0.16], [-0.93, 0.04], [-0.94, -0.4], [-1.04, -0.62], [-1.2, -0.62], [-1.42, -0.8], [-1.36, -1.08], [-1.1, -1.16], [-0.8, -0.98]];
function schwall(c, r, k) {
  const Q = WELLE.map(([x, y]) => { const bx = x * 0.58, by = AUF.y + Math.sign(y + 0.6) * AUF.b * Math.sqrt(1 - (bx / AUF.a) ** 2); return [(bx + (x - bx) * k) * r, (by + (y - by) * k) * r]; }), n = Q.length;
  for (let i = 0; i <= n; i++) { const [x, y] = Q[i % n], [u, v] = Q[(i + 1) % n]; if (i) c.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); else c.moveTo((x + u) / 2, (y + v) / 2); }
  c.closePath();
}
function oeffnung(c, r, s) {
  const k = stoss(s), y = AUF.y * r;
  oval(c, 0, y, AUF.a * r, AUF.b * r); fuelle(c, "#fff"); stroke(c, r * 0.085);
  if (k > 0.05) { // bläulicher Schatten unten rechts, Kontur zuletzt
    c.beginPath(); schwall(c, r, k); fuelle(c, "#93c8ec"); c.save(); c.clip(); c.translate(-r * 0.06, -r * 0.11); c.beginPath(); schwall(c, r, k); fuelle(c, "#fff"); c.restore();
    c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * r * (0.8 + 0.42 * k), -r * (0.5 + 0.36 * k)); c.quadraticCurveTo(d * r * (0.8 + 0.18 * k), -r * (0.5 + 0.4 * k), d * r * 0.86, -r * 0.46); } linie(c, r * 0.08 * k, "#93c8ec"); c.beginPath(); schwall(c, r, k); stroke(c, r * 0.085);
  }
  c.save(); oval(c, 0, y + r * 0.02, r * 0.6, r * 0.17); fuelle(c, "#9fd0ee"); c.clip(); // Mulde, darin die schaukelnde Milch
  oval(c, r * 0.05 * Math.sin(s.t * 2.6), y + r * 0.07, r * 0.62, r * 0.17, Math.sin(s.t * 2.6) * 0.06 + k * 0.2 * Math.sin(s.hit * 26)); fuelle(c, "#eef9ff"); c.restore();
}
// Tropfen mit runder Nase in Flugrichtung w, Spitze hinten
function tropfen(c, x, y, w, q, lw) {
  c.save(); c.translate(x, y); c.rotate(w); c.beginPath(); c.arc(0, 0, q, -1.9, 1.9); c.quadraticCurveTo(-q * 1.1, q * 0.75, -q * 2.3, 0); c.quadraticCurveTo(-q * 1.1, -q * 0.75, -q * 0.32, -q * 0.95); c.closePath();
  stroke(c, lw * 2); fuelle(c, "#fff"); c.restore(); c.beginPath(); c.arc(x, y, q * 0.6, 0.1, 1.6); linie(c, q * 0.34, "#93c8ec");
}

// Drei Keimlöcher als staunendes Gesicht; beim Treffer kneift es die Augen zu und quietscht
function gesicht(c, r, s) {
  const k = stoss(s), v = Math.hypot(s.vx, s.vy), [lx, ly] = v > 60 ? [s.vx / v, s.vy / v] : [Math.sin(s.t * 1.1) * 0.6, Math.sin(s.t * 0.7) * 0.3];
  c.save(); c.translate(lx * r * 0.03, ly * r * 0.03);
  for (const d of [-1, 1]) {
    const x = d * 0.35 * r, y = 0.13 * r, z = 0.25 * r, q = 0.16 * r, px = x + lx * r * 0.05, py = y + ly * r * 0.05;
    oval(c, d * 0.62 * r, 0.47 * r, 0.13 * r, 0.085 * r); fuelle(c, "#ff7f66");
    if (k > 0.35) { c.beginPath(); c.moveTo(x + d * r * 0.17, y - r * 0.12); c.lineTo(x - d * r * 0.15, y + r * 0.05); c.lineTo(x + d * r * 0.17, y + r * 0.19); linie(c, r * 0.24, "#ffe3b3"); linie(c, r * 0.12, INK); continue; }
    circ(c, x, y, z); fuelle(c, "#fff"); stroke(c, r * 0.065); circ(c, px, py, q); fuelle(c, INK);
    circ(c, px - q * 0.32, py - q * 0.38, q * 0.36); fuelle(c, "#fff"); circ(c, px + q * 0.36, py + q * 0.36, q * 0.16); c.fill();
  }
  const a = (0.12 + 0.11 * k) * r, b = (0.12 + 0.1 * k) * r, y = (0.56 + 0.02 * k) * r;
  oval(c, 0, y, a, b); fuelle(c, INK); c.save(); c.clip(); oval(c, 0, y + b * 0.85, a * 0.8, b * 0.75); fuelle(c, "#ff5f6d"); c.restore(); oval(c, 0, y, a, b); stroke(c, r * 0.05); c.restore();
}
function bluete(c, z, lw, col) {
  for (const [q, f] of [[lw, INK], [0, col]]) for (let i = 0; i < 5; i++) { circ(c, Math.cos(i * TAU / 5) * z, Math.sin(i * TAU / 5) * z, z * 0.66 + q); fuelle(c, f); }
  circ(c, 0, 0, z * 0.6); fuelle(c, "#ffc22e");
}

export const varianten = [{
  idee: "Kokosdrink mit Schirmchen: Milch schwappt über", shade: false,
  path(c, r, s) { schaukel(c, s, w => { schale(c, r, s.a - w); if (stoss(s) > 0.05) schwall(c, r, stoss(s)); beimHalm(c, r, s, () => halm(c, r)); beimSchirm(c, r, s, () => { dach(c, r); c.rect(-r * 0.085, (SAUM - 0.1) * r, r * 0.17, -SAUM * r); }); }); },
  under(c, r, s) {
    c.lineJoin = c.lineCap = "round"; const k = stoss(s), u = s.hit / 0.5;
    // Weiße Unterlage schließt den Schlitz zwischen Schirm, Halm und Schalenrand
    schaukel(c, s, () => { oval(c, r * 0.16, -r * (0.86 + 0.06 * k), r * 0.56, r * (0.2 + 0.06 * k), 0.12); fuelle(c, "#fff"); });
    // Tropfen fliegen vom Schalenrand im Bogen weg, hinter Halm und Schirm
    if (k < 0.05) return;
    for (const [d, vx, vy, z] of [[-1, 0.6, 1.5, 0.15], [-1, 0.95, 0.75, 0.1], [1, 0.55, 1.4, 0.13], [1, 1, 0.5, 0.085]]) {
      const e = 0.35 + 0.65 * u; tropfen(c, d * (0.86 + vx * e) * r, (-0.62 - vy * e + 1.7 * e * e) * r, Math.atan2(3.4 * e - vy, d * vx), z * r * Math.min(1, k * 1.5), r * 0.05);
    }
  },
  draw(c, r, s) {
    c.lineCap = c.lineJoin = "round";
    schaukel(c, s, w => {
      const g = c.createRadialGradient(-r * 0.12, r * 0.1, r * 0.3, 0, r * 0.05, r); g.addColorStop(0, "#e9b270"); g.addColorStop(0.6, "#cf8a48"); g.addColorStop(0.85, "#9a5524"); g.addColorStop(1, "#7d4019");
      c.beginPath(); schale(c, r, s.a - w); fuelle(c, g); c.save(); c.clip(); c.rotate(s.a - w); fasern(c, r); c.restore();
      c.beginPath(); schale(c, r, s.a - w); stroke(c, r * 0.09);
      oval(c, -r * 0.72, -r * 0.08, r * 0.06, r * 0.14, 0.2); fuelle(c, "#ffe9c8"); gesicht(c, r, s); oeffnung(c, r, s); deko(c, r, s);
    });
  },
  // Große Blüten, dazwischen Milchtropfen
  trail(c, pts, r, t) {
    const A0 = c.globalAlpha; c.lineCap = "round";
    for (const p of pts) {
      const u = p.age / DAUER, n = p.id % 6; if (u >= 1 || p.k <= 0.01 || (n !== 0 && n !== 3)) continue;
      c.globalAlpha = A0 * p.k * Math.min(1, (1 - u) * 2.5); c.save(); c.translate(p.x, p.y + ((hash(p.id * 3) - 0.5) * 0.9 + u * u * 0.7) * r);
      if (n) tropfen(c, 0, 0, TAU / 4, r * (0.19 - 0.07 * u), r * 0.07); else { c.rotate(p.id + t * 3); bluete(c, r * (0.29 - 0.06 * u), r * 0.07, p.id % 12 ? "#ff8fb8" : "#fff"); }
      c.restore();
    }
    c.globalAlpha = A0;
  },
}];
