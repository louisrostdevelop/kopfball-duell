// Rahmen "Liane": Dschungel aus Lianen und großen Blättern, darauf ein Chamäleon, das die Farbe wechselt.
// Alles in Einheiten von r (Mitte 0/0). Ringförmige Teile entstehen in Bogen-Koordinaten (s entlang, h nach außen).
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, RAD = PI / 180, STILL = 2.05;
const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), weich = v => (v = klemm(v), v * v * (3 - 2 * v));
const mix = (a, b, k) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), m = n => Math.round(((p >> n) & 255) * (1 - k) + ((q >> n) & 255) * k); return "#" + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1); };
function einheit(ctx, x, y, r, lw, fn) { ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.lineJoin = ctx.lineCap = "round"; fn(ctx, lw / r); ctx.restore(); }
const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
/** Bogen-Koordinaten: a0 = Winkel bei s 0, R = Grundkreis, dir = Laufrichtung */
const bogen = (a0, R, dir, k = 1) => (s, h) => polar(a0 + dir * s * k / R, R + h * k);
/** Weiche geschlossene Kurve durch Punkte */
function glatt(c, p) {
  const n = p.length; c.beginPath(); c.moveTo(...p[0]);
  for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], d = p[(i + 1) % n], e = p[(i + 2) % n]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  c.closePath();
}
/** Band mit wechselnder Breite um eine Mittellinie [[x, y, halbeBreite]] */
function band(c, p) {
  const l = [], r = [];
  p.forEach(([x, y, w], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; l.push([x - dy / d * w, y + dx / d * w]); r.push([x + dy / d * w, y - dx / d * w]); });
  c.beginPath(); l.concat(r.reverse()).forEach(q => c.lineTo(...q)); c.closePath();
}
/** Gemeinsamer Sticker-Rand und gemeinsame Kontur für mehrere Formen */
function rand(c, wege, lw, weiss = 1) {
  if (weiss) { c.strokeStyle = "#fff"; c.lineWidth = lw * 4; wege.forEach(w => { w(c); c.stroke(); }); }
  c.strokeStyle = INK; c.lineWidth = lw * 1.9; wege.forEach(w => { w(c); c.stroke(); });
}

// ---------- Blätter ----------
const GRUEN = ["#3ecf62", "#1fa653", "#7fdc4a", "#128a55"];
/** Fensterblatt: runde Finger, Stiel bei 0/0, Spitze bei +x (Länge 1) */
function monstera(c) {
  const U = [0.02, 0.3, 0.55, 0.78, 1], H = [0.34, 0.5, 0.42, 0.26, 0];
  c.beginPath(); c.moveTo(0.1, 0); c.bezierCurveTo(-0.1, -0.08, -0.2, -0.42, 0.06, -0.48);
  [-1, 1].forEach(sd => {
    const seg = sd < 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
    seg.forEach(i => {
      const a = [U[i], H[i]], b = [U[i + 1], H[i + 1]], K = [[a[0] + 0.1, a[1] * 1.42 + 0.03], [b[0] + 0.12, b[1] * 1.3 + 0.07]], tal = [b[0] - 0.03, i === 3 ? 0 : b[1] * 0.42], start = [a[0] - 0.03, a[1] * 0.42];
      if (sd < 0) { if (!i) c.bezierCurveTo(0.2, -0.55, 0.4, -0.52, tal[0], -tal[1]); else c.bezierCurveTo(K[0][0], -K[0][1], K[1][0], -K[1][1], tal[0] + (i === 3 ? 0.05 : 0), -tal[1]); }
      else if (!i) { c.bezierCurveTo(0.4, 0.52, 0.2, 0.55, 0.06, 0.48); c.bezierCurveTo(-0.2, 0.42, -0.1, 0.08, 0.1, 0); } else c.bezierCurveTo(K[1][0], K[1][1], K[0][0], K[0][1], start[0], start[1]);
    });
  });
  c.closePath();
}
/** Breites Spitzblatt (Länge 1) */
const spitz = c => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0.12, -0.42, 0.66, -0.42, 1, 0); c.bezierCurveTo(0.66, 0.42, 0.12, 0.42, 0, 0); c.closePath(); };
/** Blätter: [Winkel, Radius, Drehung, Länge, Art, Farbe]; erst alle Ränder, dann die Flächen */
function blaetter(c, liste, t, lw) {
  const in_ = (b, i, f) => { const [a, R, rot, len, art] = b; c.save(); c.translate(...polar(a * RAD, R)); c.rotate((a + rot) * RAD + Math.sin(t * 1.5 + i * 1.7) * 0.05); c.scale(len, len); f(art ? monstera : spitz, len); c.restore(); };
  c.strokeStyle = "#fff"; liste.forEach((b, i) => in_(b, i, (w, l) => { w(c); c.lineWidth = lw * 4 / l; c.stroke(); }));
  liste.forEach((b, i) => in_(b, i, (w, l) => {
    const col = GRUEN[b[5]]; w(c); c.strokeStyle = INK; c.lineWidth = lw * 1.9 / l; c.stroke(); c.fillStyle = col; c.fill();
    c.save(); w(c); c.clip(); c.fillStyle = shade(col, -0.24); c.fillRect(-0.3, 0, 1.6, 0.8); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 0.055; c.beginPath(); c.moveTo(0.22, -0.3); c.quadraticCurveTo(0.42, -0.36, 0.56, -0.26); c.stroke(); c.restore();
    c.strokeStyle = shade(col, 0.5); c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.06, 0); c.lineTo(0.84, 0); c.stroke();
  }));
}

// ---------- Lianen ----------
/** Zwei umeinander gewundene Lianen */
function zopf(c, R, amp, n, dick, cols, lw) {
  const punkt = (a, k) => polar(a, R + Math.sin(a * n) * amp * k), zug = (k, a0, a1) => { c.beginPath(); const m = Math.ceil((a1 - a0) * 26); for (let i = 0; i <= m; i++) c.lineTo(...punkt(a0 + (a1 - a0) * i / m, k)); };
  c.lineCap = "butt";
  [["#fff", dick + lw * 4], [INK, dick + lw * 1.9]].forEach(([col, w]) => [1, -1].forEach(k => { zug(k, 0, TAU + 0.05); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }));
  for (let i = 0; i < n * 2; i++) { const m = i * PI / n, h = PI / n / 2 + 0.012; (i % 2 ? [1, -1] : [-1, 1]).forEach(k => {
    const col = cols[k > 0 ? 0 : 1]; zug(k, m - h, m + h); c.strokeStyle = INK; c.lineWidth = dick + lw * 1.7; c.stroke(); c.strokeStyle = shade(col, -0.25); c.lineWidth = dick; c.stroke();
    c.save(); c.translate(-dick * 0.1, -dick * 0.12); c.strokeStyle = col; c.lineWidth = dick * 0.62; c.stroke(); c.restore(); }); }
  c.lineCap = "round";
}
/** Eine einzelne Liane als Kreis */
function ranke(c, R, dick, col, lw) { [["#fff", dick + lw * 4], [INK, dick + lw * 1.9], [shade(col, -0.25), dick]].forEach(([f, w]) => { circ(c, 0, 0, R); c.strokeStyle = f; c.lineWidth = w; c.stroke(); }); circ(c, -dick * 0.1, -dick * 0.12, R); c.strokeStyle = col; c.lineWidth = dick * 0.55; c.stroke(); }
function bluete(c, x, y, s, col, lw, dreh = 0) {
  const w = [0, 1, 2, 3, 4].map(k => () => circ(c, x + Math.cos(dreh + k * TAU / 5) * s * 0.62, y + Math.sin(dreh + k * TAU / 5) * s * 0.62, s * 0.46)); rand(c, w, lw * 0.8);
  c.fillStyle = col; w.forEach(f => { f(); c.fill(); }); circ(c, x, y, s * 0.34); c.fillStyle = "#fff3b0"; c.fill();
}

// ---------- Chamäleon ----------
const HAUT = ["#8ee53f", "#ffc928", "#ff6fa5", "#2fd3e6"];
/** Farbe an Stelle q (0 Kopf .. 1 Schwanz): die neue Farbe wandert vom Kopf zum Schwanz */
function haut(t, q, takt = 3) { const u = t / takt, i = Math.floor(u), k = weich(((u - i - 0.35) / 0.6 * 1.45 - q) / 0.45); return mix(HAUT[i % 4], HAUT[(i + 1) % 4], k); }
/** Körper streifenweise in Bogen-Richtung füllen (s0 Kopf, s1 Schwanz) */
function hautFuellen(c, weg, a0, a1, t, R = 2) {
  c.save(); weg(c); c.clip(); const n = 30, d = (a1 - a0) / n;
  for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0 + d * i, a0 + d * (i + 1.25), d < 0); c.closePath(); c.fillStyle = haut(t, (i + 0.5) / n); c.fill(); }
  c.restore();
}
/** Auge: Kegel in Hautfarbe, weiße Kugel, große Pupille */
function auge(c, x, y, s, bx, by, col, lw, zu) {
  circ(c, x, y, s); c.fillStyle = shade(col, 0.32); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.stroke();
  if (zu) { c.beginPath(); c.arc(x, y - s * 0.1, s * 0.5, 0.15 * PI, 0.85 * PI); c.lineWidth = lw; c.stroke(); return; }
  circ(c, x, y, s * 0.7); c.fillStyle = "#fff"; c.fill(); c.lineWidth = lw * 0.6; c.stroke();
  const px = x + bx * s * 0.27, py = y + by * s * 0.27; circ(c, px, py, s * 0.41); c.fillStyle = INK; c.fill(); circ(c, px - s * 0.13, py - s * 0.15, s * 0.15); c.fillStyle = "#fff"; c.fill();
}
/** Sprunghafter Blick wie bei echten Chamäleons */
const blick = (t, o) => { const u = t * 0.9 + o, i = Math.floor(u), k = weich((u - i) * 5), w = j => Math.sin(j * 2.4 + o) * 2.6, a = w(i) * (1 - k) + w(i + 1) * k; return [Math.cos(a), Math.sin(a)]; };
/** Ringelschwanz: Weg von (sa, ha) nach hinten, dann eingerollt um (sm, rho+hu) */
function schwanz(M, sa, ha, sm, hu, rho, w, drall, zug = 8) {
  const p = []; for (let i = 0; i < zug; i++) { const u = i / zug, e = weich(u); p.push([...M(sa + (sm - sa) * u, ha + (hu - ha) * e), w * (1 - u * 0.25)]); }
  for (let i = 0; i <= 34; i++) { const u = i / 34, th = -PI / 2 - u * (TAU * 1.45 + drall), rr = rho * (1 - u * 0.8); p.push([...M(sm + Math.cos(th) * rr, hu + rho + Math.sin(th) * rr), w * (0.75 - u * 0.4)]); }
  return c => band(c, p);
}
/** Bein: runder Schenkel am Bauch, gebogenes Knie, Fuß auf der Liane */
const bein = (M, s, h0, vor, w) => c => { const p = []; for (let i = 0; i <= 12; i++) { const u = i / 12; p.push([...M(s + vor * Math.sin(u * PI * 0.7) * 0.75, h0 * (1 - u) - 0.03 * u), w * (1.5 - 0.7 * weich(u * 1.3)) * (i ? 1 : 0.5)]); } band(c, p); };
const fuss = (M, s, w) => c => { c.beginPath(); c.ellipse(...M(s, -0.05), w * 1.5, w * 1.15, 0, 0, TAU); };

const A = {
  idee: "Lianenzopf mit Fensterblättern, obenauf ein Chamäleon, das eine Fliege schnappt",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const tt = t ?? STILL;
    einheit(ctx, x, y, r, lw0, (c, lw) => {
      if (layer === "back") {
        blaetter(c, [[118, 1.06, -46, 0.5, 0, 3], [168, 1.05, 40, 0.5, 0, 3], [205, 1.0, 38, 0.55, 0, 1], [40, 1.05, -48, 0.5, 0, 3], [143, 0.96, 6, 0.62, 1, 0]], tt, lw);
        zopf(c, 1.09, 0.055, 9, 0.095, ["#b9793f", "#58b947"], lw);
        return;
      }
      blaetter(c, [[76, 1.12, 88, 0.42, 0, 2], [104, 1.12, -84, 0.42, 0, 1]], tt, lw);
      bluete(c, ...polar(90 * RAD, 1.17), 0.15, "#ff7ab0", lw, Math.sin(tt) * 0.15);
      // Chamäleon, Nase zeigt gegen den Uhrzeigersinn
      const atem = Math.sin(tt * 2.4) * 0.008, a0 = -52 * RAD, M = bogen(a0, 1.13, -1, 1.03), z = (tt + 1.2) % 5, zunge = Math.max(0, z < 4.1 ? 0 : z < 4.22 ? (z - 4.1) / 0.12 : 1 - (z - 4.22) / 0.2), satt = z > 4.22 && z < 4.9;
      const fl = [1.02 + Math.sin(tt * 2.3) * 0.02, 0.25 + Math.sin(tt * 3.7) * 0.025], maul = [0.6, 0.15];
      const leib = c2 => glatt(c2, [[-0.5, 0.13], [-0.34, 0.27], [-0.1, 0.34 + atem], [0.12, 0.29], [0.24, 0.36], [0.33, 0.42], [0.47, 0.33], [0.63, 0.21], [0.63, 0.12], [0.46, 0.06], [0.28, 0.05], [0.08, 0.05 - atem], [-0.24, 0.05], [-0.5, 0.05]].map(p => M(...p)));
      const sw = schwanz(M, -0.44, 0.09, -0.7, 0.03, 0.155, 0.052, Math.sin(tt * 1.7) * 0.3, 5), beine = [bein(M, 0.16, 0.14, 0.09, 0.045), bein(M, -0.28, 0.16, -0.09, 0.05)], fuesse = [fuss(M, 0.19, 0.045), fuss(M, -0.31, 0.045)];
      if (zunge > 0) { const q = [maul[0] + (fl[0] - maul[0]) * zunge, maul[1] + (fl[1] - maul[1]) * zunge]; [[INK, 0.06 + lw * 1.6], ["#ff5f7f", 0.06]].forEach(([col, w]) => { c.beginPath(); c.moveTo(...M(...maul)); c.quadraticCurveTo(...M((q[0] + maul[0]) / 2, 0.16), ...M(...q)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }); circ(c, ...M(...q), 0.05); c.fillStyle = "#ff5f7f"; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke(); }
      if (z < 4.22) { const p = M(...fl), fw = 0.6 + Math.sin(tt * 16) * 0.3; circ(c, ...p, 0.05 + lw * 1.3); c.fillStyle = "#fff"; c.fill(); [-1, 1].forEach(s => { c.beginPath(); c.ellipse(p[0] + s * 0.06, p[1] - 0.055, 0.07, 0.045, s * -fw, 0, TAU); c.fillStyle = "#e8fbff"; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.5; c.stroke(); }); circ(c, ...p, 0.048); c.fillStyle = "#6a4fd0"; c.fill(); c.lineWidth = lw * 0.6; c.stroke(); }
      const alle = [sw, leib, ...beine, ...fuesse]; rand(c, alle, lw);
      const w0 = a0 - 0.66, w1 = a0 + 0.86; [sw, leib].forEach(w => hautFuellen(c, w, w0, w1, tt));
      c.save(); leib(c); c.clip(); c.lineCap = "butt"; c.strokeStyle = "rgba(10,18,48,.18)"; c.lineWidth = 0.09; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...M(-0.5 + i * 0.09, 0.07)); c.stroke();
      c.fillStyle = "rgba(255,255,255,.5)"; [[-0.3, 0.19, 0.04], [-0.14, 0.24, 0.05], [0.03, 0.21, 0.04]].forEach(([s, h, w]) => { circ(c, ...M(s, h), w); c.fill(); }); c.restore();
      beine.concat(fuesse).forEach((w, i) => { const col = shade(haut(tt, i % 2 ? 0.62 : 0.3), 0); w(c); if (i < 2) { c.strokeStyle = INK; c.lineWidth = lw * 1.1; c.stroke(); } c.fillStyle = col; c.fill(); });
      c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.beginPath(); c.moveTo(...M(0.63, 0.16)); c.quadraticCurveTo(...M(0.5, 0.09), ...M(0.36, satt ? 0.19 : 0.155)); c.stroke();
      const b = z > 3.3 && z < 4.5 ? [Math.cos(a0 - 2.6), Math.sin(a0 - 2.6)] : blick(tt, 0.4); auge(c, ...M(0.36, 0.245), 0.115, ...b, haut(tt, 0.1), lw * 0.9, satt && z > 4.5);
    });
  },
};

const B = {
  idee: "Ein riesiges Chamäleon ringelt sich selbst um den Kopf, die Farbe wandert von der Nase bis zur Schwanzspitze",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const tt = t ?? STILL;
    einheit(ctx, x, y, r, lw0, (c, lw) => {
      if (layer === "back") {
        ranke(c, 1.05, 0.11, "#b9793f", lw);
        blaetter(c, [[-4, 1.03, 34, 0.46, 0, 3], [30, 1.02, -30, 0.48, 0, 3], [13, 0.94, 2, 0.64, 1, 0]], tt, lw); return;
      }
      const a0 = -84 * RAD, M = bogen(a0, 1.1, 1), atem = Math.sin(tt * 2) * 0.012;
      const oben = [[-2.05, 0.2], [-1.6, 0.29], [-1.1, 0.345 + atem], [-0.6, 0.34 + atem], [-0.18, 0.28], [0.05, 0.31], [0.22, 0.42], [0.36, 0.43], [0.52, 0.34], [0.76, 0.24], [0.84, 0.16], [0.78, 0.06]];
      const leib = c2 => glatt(c2, [...oben, [0.55, -0.01], [0.3, -0.03], [-0.1, -0.02], [-0.6, -0.05], [-1.1, -0.05], [-1.6, -0.01], [-2.05, 0.04]].map(p => M(...p)));
      const sw = schwanz(M, -1.95, 0.12, -4.05, 0.0, 0.2, 0.088, Math.sin(tt * 1.6) * 0.35, 26);
      const zacken = Array.from({ length: 9 }, (_, i) => { const s = -1.72 + i * 0.185, h = 0.25 + Math.sin((i + 0.6) / 9 * PI) * 0.085; return c2 => circ(c2, ...M(s, h), 0.062); });
      const beine = [bein(M, -0.22, 0.17, 0.13, 0.062), bein(M, -1.5, 0.17, -0.13, 0.068)], fuesse = [fuss(M, -0.17, 0.058), fuss(M, -1.55, 0.06)];
      rand(c, [sw, ...zacken, leib, ...fuesse], lw);
      const w0 = a0 + 0.76, w1 = a0 - 3.9; [sw].forEach(w => hautFuellen(c, w, w0, w1, tt)); zacken.forEach((w, i) => { w(c); c.fillStyle = shade(haut(tt, 0.52 - i * 0.045), -0.16); c.fill(); }); hautFuellen(c, leib, w0, w1, tt);
      c.save(); leib(c); c.clip(); c.lineCap = "butt"; c.strokeStyle = "rgba(10,18,48,.16)"; c.lineWidth = 0.1; circ(c, 0, 0, 1.08); c.stroke();
      c.fillStyle = "rgba(255,255,255,.42)"; for (let i = 0; i < 5; i++) { const s = -1.75 + i * 0.33; c.beginPath(); c.ellipse(...M(s, 0.17), 0.045, 0.1, a0 + s / 1.1 + PI / 2, 0, TAU); c.fill(); } c.restore();
      // Ringel auf dem Schwanz
      c.save(); sw(c); c.clip(); c.lineCap = "butt"; c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 0.07; for (let i = 0; i < 6; i++) { const s = -2.35 - i * 0.29; c.beginPath(); c.moveTo(...M(s, -0.1)); c.lineTo(...M(s, 0.25)); c.stroke(); } c.restore(); c.lineCap = "round";
      beine.concat(fuesse).forEach((w, i) => { w(c); if (i < 2) { c.strokeStyle = INK; c.lineWidth = lw * 1.2; c.stroke(); } c.fillStyle = shade(haut(tt, i % 2 ? 0.5 : 0.23), 0.16); c.fill(); });
      c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(...M(0.82, 0.12)); c.quadraticCurveTo(...M(0.6, 0.05), ...M(0.36, 0.12)); c.stroke(); circ(c, ...M(0.755, 0.19), lw * 0.45); c.fillStyle = INK; c.fill();
      circ(c, ...M(0.3, 0.075), 0.05); c.fillStyle = "rgba(255,90,120,.45)"; c.fill();
      auge(c, ...M(0.36, 0.235), 0.15, ...blick(tt, 1.3), haut(tt, 0.08), lw, (tt % 4.3) > 4.12);
    });
  },
};

const C = {
  idee: "Blätterkranz mit Blüten, unten guckt ein Chamäleon frontal heraus und nimmt die Farbe der Blüte an, die gerade aufgeht",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const tt = t ?? STILL;
    einheit(ctx, x, y, r, lw0, (c, lw) => {
      const B4 = [-150, -108, -66, -24];
      if (layer === "back") {
        const l = []; for (let i = 0; i < 12; i++) l.push([-90 + (i + 0.5) * 30, 0.9, i % 2 ? 7 : -7, 0.6, 0, i % 2 ? 3 : 1]);
        blaetter(c, l, tt, lw); blaetter(c, [-180, -129, -87, -45, 0].map((a, i) => [a, 0.92, 0, 0.6, 1, [2, 0, 2, 0, 2][i]]), tt + 1, lw);
        ranke(c, 1.04, 0.1, "#b9793f", lw); return;
      }
      const u = tt / 3, i0 = Math.floor(u), ph = u - i0;
      B4.forEach((a, k) => { const auf = (i0 + 1) % 4 === k ? Math.sin(klemm(ph / 0.75) * PI) : 0; bluete(c, ...polar(a * RAD, 1.11), 0.125 * (1 + auf * 0.45), HAUT[k] === HAUT[0] ? "#8ee53f" : HAUT[k], lw, auf * 0.7); });
      const kipp = Math.sin(tt * 1.3) * 0.05, hx = 0, hy = 1.16 + Math.sin(tt * 2.6) * 0.012, q = haut(tt, 0.2), M = bogen(90 * RAD, 1.04, -1), M2 = bogen(90 * RAD, 1.04, -1);
      const sw = schwanz(M2, 0.5, 0.04, 1.02, 0.02, 0.17, 0.06, Math.sin(tt * 1.6) * 0.3, 6);
      const hand = s => [-0.075, 0, 0.075].map(d => c2 => { c2.beginPath(); c2.ellipse(...polar(90 * RAD + s * (0.52 + d), 1.03), 0.1, 0.044, 90 * RAD + s * (0.52 + d * 0.6), 0, TAU); }), haende = [...hand(1), ...hand(-1)];
      rand(c, [sw], lw); sw(c); c.fillStyle = haut(tt, 0.85); c.fill();
      rand(c, haende, lw); haende.forEach((w, i) => { w(c); c.fillStyle = shade(haut(tt, 0.55), i % 3 === 1 ? 0.12 : 0); c.fill(); });
      c.save(); c.translate(hx, hy); c.rotate(kipp);
      const kopf = c2 => glatt(c2, [[0, -0.37], [0.13, -0.27], [0.29, -0.17], [0.4, 0.04], [0.33, 0.24], [0, 0.34], [-0.33, 0.24], [-0.4, 0.04], [-0.29, -0.17], [-0.13, -0.27]]), aug = [-1, 1].map(s => c2 => circ(c2, s * 0.3, -0.05, 0.165));
      rand(c, [kopf, ...aug], lw); c.save(); kopf(c); c.clip();
      for (let i = 0; i < 14; i++) { c.fillStyle = haut(tt, 0.7 - i * 0.05); c.fillRect(-0.5, -0.4 + i * 0.056, 1, 0.07); }
      c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.moveTo(0, -0.31); c.lineTo(0.06, -0.12); c.lineTo(0, -0.02); c.lineTo(-0.06, -0.12); c.closePath(); c.fill(); c.fillStyle = "rgba(10,18,48,.14)"; c.beginPath(); c.ellipse(0, 0.36, 0.42, 0.17, 0, 0, TAU); c.fill(); c.restore();
      c.fillStyle = "rgba(255,80,120,.4)"; [-1, 1].forEach(s => { circ(c, s * 0.24, 0.165, 0.055); c.fill(); });
      c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(-0.25, 0.12); c.quadraticCurveTo(0, 0.27, 0.25, 0.12); c.stroke();
      const zu = (tt % 3.7) > 3.52; [-1, 1].forEach((s, i) => auge(c, s * 0.3, -0.05, 0.165, ...blick(tt, i * 2.3 + 0.2), q, lw, zu));
      c.restore();
    });
  },
};

export const varianten = [A, B, C];
