// Pokus, der Zauberlehrling: viel zu großer Hut, Segelohren halten ihn fest, und in der Hutspitze wohnt ein Frosch.
// Super: Froschzauber. Der Frosch hüpft in den Ball, der Ball hüpft als Frosch in drei Sätzen ins Tor.
// Licht oben links. Einheiten in den Teilen: Kopfradius = 1 bzw. halbe Froschbreite = 1.
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const C = { skin: "#e3a46e", hair: "#4a2540", hut: "#7a3df0", hutD: "#5a23c4", hutH: "#ab82ff", band: "#2fe0cc", bandD: "#17a99f", frosch: "#84e23a", froschD: "#4b9f1b", bauch: "#f4ffdc", pink: "#ff6f86", mund: "#8a2036", lime: "#c9f56a" };
const LW = 0.085, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ph = (k, a, b) => cl((k - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const weich = k => k * k * (3 - 2 * k), sm = (k, a, b) => weich(ph(k, a, b));

// ---------- Werkzeug ----------
const lokal = (c, x, y, sx, sy, a, fn) => { c.save(); c.translate(x, y); if (a) c.rotate(a); c.scale(sx, sy); fn(c); c.restore(); };
const nib = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Teil: weiss = nur Sticker-Rand, sonst Fläche und Kontur */
function teil(c, build, fill, lw, weiss) {
  c.beginPath(); build(c); c.lineJoin = c.lineCap = "round";
  if (weiss) { nib(c, lw * 3.4, "#fff"); return; }
  c.fillStyle = fill; c.fill(); nib(c, lw);
}
const E = (x, y, rx, ry = rx, a = 0) => c => { c.moveTo(x + rx * Math.cos(a), y + rx * Math.sin(a)); c.ellipse(x, y, rx, ry, a, 0, TAU); };
const ZACK = [C.lime, C.hutH, C.band];
function funkel(c, x, y, s, col, a = 0, lw = 3) { // vierzackiger Glitzerstern
  if (s < 4 * lw / 3) return; c.beginPath();
  for (let i = 0; i < 8; i++) { const q = i % 2 ? s * 0.38 : s, w = a + i * Math.PI / 4; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); }
  c.closePath(); c.lineJoin = "round"; nib(c, lw * 2); c.fillStyle = col; c.fill();
}
/** Zauberwolke, k 0..1: quillt auf und zerfällt in Bällchen, die kleiner werden (nichts wird durchsichtig) */
function puff(c, x, y, s, k, n = 7) {
  if (k <= 0 || k >= 1) return;
  const auf = 1 - (1 - k) ** 3, T = []; if (k < 0.45) T.push([x, y, s * 0.72 * Math.min(1, 0.3 + k * 12)]);
  for (let i = 0; i < n; i++) { const a = i * TAU / n + 0.4, d = s * (0.35 + 0.75 * auf); T.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, s * (i % 2 ? 0.44 : 0.36) * Math.min(1, 0.3 + k * 12) * (1 - k ** 1.5)]); }
  const p = (d, col, ox = 0) => { c.beginPath(); for (const q of T) { if (q[2] < s * 0.09) continue; const r = Math.max(0, q[2] * (ox ? 0.55 : 1) + d); c.moveTo(q[0] - q[2] * ox + r, q[1] - q[2] * ox); c.arc(q[0] - q[2] * ox, q[1] - q[2] * ox, r, 0, TAU); } c.fillStyle = col; c.fill(); };
  p(s * 0.08, INK); p(0, "#cdb0ff"); p(0, "#f2e8ff", 0.22);
}

// ---------- Frosch ----------
const BAUCH = 0.5, BR0 = 0.62; // Lage und Radius des Ballbauchs: Bei Froschgröße 39 ist er genau der Spielball (24)
/** Ballbauch: weißer Fußball mit Fünfeck, Nähten und angeschnittenen Flecken am Rand */
function ballbauch(c, y, lw) {
  const R = BR0, P = (a, r) => [Math.cos(a) * r, y + Math.sin(a) * r], W = i => i * TAU / 5 - Math.PI / 2;
  c.beginPath(); E(0, y, R)(c); c.fillStyle = "#fff"; c.fill();
  c.beginPath(); c.arc(0, y, R, 0.35, 1.9); c.quadraticCurveTo(0.22, y + 0.42, R * 0.94, y + R * 0.34); c.closePath(); c.fillStyle = "#cfd8ea"; c.fill();
  c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(...P(W(i), 0.2)); c.lineTo(...P(W(i), 0.46)); } nib(c, Math.max(0.05, lw * 0.6));
  c.beginPath(); for (let i = 0; i < 5; i++) { const a = W(i); c.moveTo(...P(a - 0.33, R)); c.lineTo(...P(a - 0.2, 0.45)); c.lineTo(...P(a + 0.2, 0.45)); c.lineTo(...P(a + 0.33, R)); c.closePath(); } c.fillStyle = INK; c.fill();
  c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(...P(W(i), 0.27)); c.closePath(); c.fill();
  c.beginPath(); E(0, y, R)(c); nib(c, lw);
}
/** w: 0 Farbe, 1 weißer Rand, 2 lila Zauberschein darum. o: { ganz: Beine und Ballbauch, flug: im Sprung, q: ducken 0..1, backe: Schallblasen 0..1, klein, werde: 0..1 Ball, dem Augen und Beine wachsen } */
function frosch(c, m, lw, w, o = {}) {
  const q = o.q || 0, wd = o.werde, g0 = wd ?? 1, kl = o.klein, auge = (kl ? 0.55 : 0.43) * g0, ax = kl ? 0.62 : 0.58, by = q * 0.22, ay = wd != null ? mix(0.2, -0.24, g0) : (o.ganz ? -0.72 : kl ? -0.72 : -0.66) + q * 0.45;
  const rw = lw * 3.4 + (w === 2 ? 0.32 : 0), rand = w === 2 ? C.hut : "#fff", bb = BAUCH + q * 0.06;
  const T = (build, fill) => { if (!w) return teil(c, build, fill, lw, 0); c.beginPath(); build(c); c.lineJoin = c.lineCap = "round"; nib(c, rw, rand); };
  if (o.ganz) {
    const B = o.flug ? [[-0.5, 0.35, -1.2, 0.2, -1.4, 0.72, -1.95, 0.66, Math.PI - 0.1], [-0.3, 0.6, -0.95, 0.85, -1.15, 1.25, -1.68, 1.28, Math.PI - 0.15], [0.55, 0.3, 0.95, 0.42, 1.2, 0.3, 1.38, 0.2, -0.3]]
      : [-1, 1].map(s => [s * 0.6, 0.35, s * 1.3, 0.08 + q * 0.2, s * 1.22, 0.5, s * 1.04, 0.84, s < 0 ? Math.PI : 0]);
    if (g0 < 1) for (const b of B) for (let i = 2; i < 8; i++) b[i] = mix(i % 2 ? BAUCH : 0, b[i], g0);
    const bein = () => { c.beginPath(); for (const b of B) { c.moveTo(b[0], b[1]); c.lineTo(b[2], b[3]); c.lineTo(b[4], b[5]); c.lineTo(b[6], b[7]); } };
    const fuss = () => { c.beginPath(); for (const b of B) { const C1 = Math.cos(b[8]) * g0, S1 = Math.sin(b[8]) * g0, P = (u, v) => [b[6] + u * C1 - v * S1, b[7] + u * S1 + v * C1]; c.moveTo(...P(-0.12, -0.15)); c.lineTo(...P(0.46, -0.32)); c.lineTo(...P(0.42, -0.1)); c.lineTo(...P(0.62, 0)); c.lineTo(...P(0.42, 0.1)); c.lineTo(...P(0.46, 0.3)); c.lineTo(...P(-0.12, 0.15)); c.closePath(); } };
    c.lineJoin = c.lineCap = "round"; bein(); if (w) nib(c, 0.3 + rw, rand); else nib(c, 0.3 + lw * 2);
    fuss(); if (w) nib(c, rw, rand); else { nib(c, lw * 2); c.fillStyle = C.frosch; c.fill(); bein(); nib(c, 0.3, C.frosch); }
  }
  if (m === "angry") T(k => { E(-0.86, 0.2, 0.42, 0.4)(k); E(0.86, 0.2, 0.42, 0.4)(k); }, C.lime); // Backen aufgeblasen
  if (o.backe > 0.02) { // Quak: zwei Schallblasen neben dem Maul, der Ballbauch bleibt frei
    const b = o.backe, d = 0.72 + 0.42 * b, r = 0.5 * b; T(k => { E(-d, -0.2 + by, r)(k); E(d, -0.2 + by, r)(k); }, "#fff3a0");
    if (!w) { c.beginPath(); for (const x of [-d, d]) { c.moveTo(x - 0.3 * b, -0.24 + by); c.arc(x, -0.2 + by, r * 0.62, Math.PI * 1.05, Math.PI * 1.45); } nib(c, lw * 0.8, "#fff"); }
  }
  const rx = 1 + q * 0.18, ry = (o.ganz ? 0.86 : 0.72) - q * 0.2;
  T(k => { E(-ax, ay, auge)(k); E(ax, ay, auge)(k); }, C.frosch);
  if (wd == null) T(E(0, by, rx, ry), C.frosch);
  if (o.ganz && w) T(E(0, bb, BR0), "");
  if (w) return;
  if (wd == null) { c.beginPath(); E(-ax + 0.02, ay + 0.06, auge - lw * 0.5)(c); E(ax - 0.02, ay + 0.06, auge - lw * 0.5)(c); c.fillStyle = C.frosch; c.fill(); }
  if (o.ganz) ballbauch(c, bb, lw);
  if (g0 < 0.3) return;
  if (m === "happy") { c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * ax - 0.23, ay + 0.1); c.quadraticCurveTo(s * ax, ay - 0.32, s * ax + 0.23, ay + 0.1); } nib(c, lw * 1.05); }
  else {
    const g = (kl ? 0.43 : 0.29) * g0, pu = (kl ? 0.23 : 0.17) * g0, px = m === "sad" ? 0 : 0.07, py = m === "sad" ? 0.1 : 0;
    c.beginPath(); E(-ax, ay, g)(c); E(ax, ay, g)(c); c.fillStyle = "#fff"; c.fill();
    c.beginPath(); E(-ax + px, ay + py, pu)(c); E(ax + px, ay + py, pu)(c); c.fillStyle = INK; c.fill();
    if ((m === "sad" || m === "angry") && !kl) for (const s of [-1, 1]) { // schwere Lider: außen tief = traurig, innen tief = wütend
      const h = m === "sad" ? 0.17 : -0.17, x = s * ax, L = ay - (m === "sad" ? 0.05 : 0.1); c.beginPath(); c.arc(x, ay, 0.33, Math.PI * 0.98, Math.PI * 2.02); c.lineTo(x + 0.33, L + s * h); c.lineTo(x - 0.33, L - s * h); c.closePath(); c.fillStyle = C.froschD; c.fill(); c.beginPath(); c.moveTo(x - 0.32, L - s * h); c.lineTo(x + 0.32, L + s * h); nib(c, lw * 0.7);
    }
  }
  if (wd != null) return;
  const my = (o.ganz ? -0.3 : 0.06) + by;
  if (!kl) { c.beginPath(); E(-0.76, my + 0.02, 0.13, 0.09)(c); E(0.76, my + 0.02, 0.13, 0.09)(c); c.fillStyle = C.pink; c.fill(); }
  c.beginPath();
  if (m === "happy" || m === "auf") { c.moveTo(-0.52, my); c.quadraticCurveTo(0, my + 0.1, 0.52, my); c.quadraticCurveTo(0, my + (o.ganz ? 0.72 : 0.95), -0.52, my); c.fillStyle = C.mund; c.fill(); nib(c, lw * 0.9); }
  else { const b = m === "sad" ? -0.24 : m === "angry" ? 0 : o.ganz ? 0.22 : 0.3; c.moveTo(-0.52, my + 0.1 - b * 0.4); c.quadraticCurveTo(0, my + 0.1 + b, 0.52, my + 0.1 - b * 0.4); nib(c, lw * 0.95); }
}
/** Ganzer Frosch. Mit o.ball liegt der Ballbauch genau auf x, y und ein lila Schein trennt ihn vom Rasen. */
function froschWelt(c, x, y, s, m, dir = 1, a = 0, o = {}, lw = 0.13) { for (const w of o.ball ? [2, 1, 0] : [1, 0]) lokal(c, x, y, s * dir, s, a, q => { if (o.ball) q.translate(0, -BAUCH); frosch(q, m, lw, w, { ganz: 1, ...o }); }); }

// ---------- Hut (Ursprung: Mitte der Krempe, Einheit: Kopfradius) ----------
// P: { len, a0, a1, a2 (Biegung), kn, kb (Knick: Beginn und Länge als Anteil), v (Krempe vorn tiefer), auf (Krempe außen hoch), bewohner: ""|frosch, mood, g (Froschgröße), vorn (Frosch vor der Krempe) }
const N = 18, BAND = 5;
function achse(P) {
  const S = []; let x = 0, y = -0.06;
  for (let i = 0; i <= N; i++) {
    const s = i / N, a = P.a0 + P.a1 * cl((s - (P.kn ?? 0.25)) / (P.kb ?? 0.75)) + P.a2 * s ** 3, w = (0.6 * (1 - s) ** 1.7 + 0.11) * (P.weit || 1);
    S.push({ x, y, a, w, l: w, r: w, nx: Math.cos(a), ny: Math.sin(a) }); x += Math.sin(a) * P.len / N; y -= Math.cos(a) * P.len / N;
  }
  for (let i = 1; i < N; i++) { const d = (S[i + 1].a - S[i - 1].a) * N / 2 / P.len; if (Math.abs(d) * S[i].w > 0.8) S[i][d > 0 ? "r" : "l"] = 0.8 / Math.abs(d); } // Innenseite des Knicks: Rand überkreuzt sich nie
  if (P.kb < 0.3) { const i = Math.round((P.kn + P.kb * 0.5) * N); S[i][P.a1 > 0 ? "l" : "r"] *= 1.7; } // außen bleibt eine Ecke stehen: spitzer Zauberhut statt Kuppel
  return S;
}
/** Streifen des Kegels zwischen den Anteilen u0 und u1 (-1 linker Rand, 1 rechter Rand), geglättet */
const streifen = (S, i0, i1, u0 = -1, u1 = 1) => c => {
  const L = (u, rueck) => {
    const Q = []; for (let i = i0; i <= i1; i++) { const b = u < 0 ? S[i].l : S[i].r; Q.push([S[i].x + S[i].nx * b * u, S[i].y + S[i].ny * b * u]); }; if (rueck) Q.reverse();
    c.lineTo(Q[0][0], Q[0][1]); for (let i = 1; i < Q.length - 1; i++) c.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); const e = Q[Q.length - 1]; c.lineTo(e[0], e[1]);
  };
  L(u0, 0); L(u1, 1); c.closePath();
};
const KW = 1.2; // Krempe schmaler als die Ohren
function krempe(P) {
  const v = P.v, u = P.auf;
  return c => { c.moveTo(-KW, -0.08 - u); c.bezierCurveTo(-0.8, -0.3, 0.8, -0.3, KW, -0.08 - u); c.bezierCurveTo(KW + 0.1, 0.06 - u, 0.62, 0.2, 0.1, 0.22 + v); c.bezierCurveTo(-0.45, 0.22, -KW - 0.1, 0.06 - u, -KW, -0.08 - u); c.closePath(); };
}
function hut(c, P, w, licht) {
  const S = achse(P), e = S[N], g = P.g * (P.klein ? 1.18 : 1), lw = LW * (P.klein ? 1.15 : 1);
  const gast = () => P.bewohner && lokal(c, e.x + Math.sin(e.a) * g * 0.62, e.y - Math.cos(e.a) * g * 0.62 - (P.hops || 0), g, g, e.a * 0.3 + (P.nick || 0), q => frosch(q, P.mood, lw / g, w, { klein: P.klein }));
  if (!P.vorn) gast();
  teil(c, streifen(S, 0, N), C.hut, lw, w);
  if (!w) {
    c.beginPath(); streifen(S, BAND, N - 1, licht > 0 ? -0.94 : 0.3, licht > 0 ? -0.3 : 0.94)(c); c.fillStyle = C.hutD; c.fill();
    if (!P.klein) {
      c.beginPath(); for (let i = BAND + 1; i < N - 2; i++) c.lineTo(S[i].x + licht * S[i].nx * S[i].w * 0.6, S[i].y + licht * S[i].ny * S[i].w * 0.6); nib(c, 0.09, C.hutH);
    }
    c.beginPath(); streifen(S, 0, BAND)(c); c.fillStyle = C.band; c.fill();
    c.beginPath(); streifen(S, 0, BAND, licht > 0 ? -0.95 : 0.4, licht > 0 ? -0.4 : 0.95)(c); c.fillStyle = C.bandD; c.fill();
    const b = S[BAND]; c.beginPath(); c.moveTo(b.x - b.nx * b.w, b.y - b.ny * b.w); c.lineTo(b.x + b.nx * b.w, b.y + b.ny * b.w); nib(c, lw * 0.85);
    c.beginPath(); streifen(S, 0, N)(c); nib(c, lw);
    if (!P.klein) { // aufgenähter Flicken, unter 27 px Radius ohne Nähte
      const f = S[8]; lokal(c, f.x + 0.02, f.y, 1, 1, f.a * 0.6 + 0.2, q => {
        q.beginPath(); q.roundRect(-0.16, -0.15, 0.32, 0.3, 0.05); q.fillStyle = C.lime; q.fill(); nib(q, 0.05); if (P.mittel) return;
        q.beginPath(); for (const [x, y, a, d] of [[-0.07, -0.15, 0, 0.07], [0.08, -0.15, 0, 0.07], [-0.07, 0.15, 0, 0.07], [0.08, 0.15, 0, 0.07], [-0.16, 0, 0.07, 0], [0.16, 0, 0.07, 0]]) { q.moveTo(x - a, y - d); q.lineTo(x + a, y + d); } nib(q, 0.04);
      });
    }
  }
  teil(c, krempe(P), C.hut, lw, w);
  if (!w && !P.klein) { c.beginPath(); c.moveTo(licht * 1.0, -0.05 - P.auf * 0.9); c.quadraticCurveTo(licht * 0.78, 0.06 - P.auf * 0.4, licht * 0.42, 0.1); nib(c, 0.07, C.hutH); }
  if (P.vorn) gast();
}
function hutWelt(c, x, y, r, dir, a, P, sq = 1) { for (const w of [1, 0]) lokal(c, x, y, r * dir / Math.sqrt(sq), r * sq, a, q => hut(q, P, w, -dir)); }
const LEER = P => ({ bewohner: "", mood: "", g: 0.38, len: 1.35, a0: 0.12, a1: -0.4, a2: -0.6, v: 0, auf: 0.05, ...P });
const NEU = { y: -0.34, rot: -0.1, len: 1.79, kn: 0.44, kb: 0.2, a0: 0.14, a1: -2.24, a2: 0 }, ZU = { y: 0.76, rot: 0, len: 1.8, kn: 0.25, kb: 0.75, a0: 0.05, a1: -0.4, a2: -0.3 };
const misch = (A, B, u) => Object.fromEntries(Object.keys(B).map(k => [k, mix(A[k], B[k], u)]));
/** Der Hut rutscht über den ganzen Kopf, u 0..1 */
const verschluckt = (u, nick) => ({ ...misch(NEU, ZU, u), weit: 1 + 0.25 * u, nick });

/** Haltung von Hut und Bewohner je Stimmung. Alles bleibt unter 2,0 r über der Kopfmitte. */
function haltung(o, klein, mittel) {
  const t = o.t || 0, m = o.mood || "", w = Math.sin(t * 2.6), h = Math.abs(Math.sin(t * 5));
  const P = m === "happy" ? { x: 0.02, y: -0.52 - 0.02 * h, rot: -0.15 - 0.02 * h, len: 1.6, kn: 0.4, kb: 0.21, a0: 0.24, a1: -2.18 + w * 0.05, a2: 0, v: 0, auf: 0.12, nick: 0.5 - 0.2 * h }
    : m === "sad" ? { x: 0, y: -0.16, rot: 0.03, len: 1.75, kn: 0.26, kb: 0.36, a0: 0.08, a1: -2.6 + w * 0.05, a2: 0, v: 0, auf: -0.12, vorn: 1, nick: 0.72 + w * 0.05 }
    : m === "angry" ? { x: 0, y: -0.3, rot: 0.02, len: 1.86, kn: 0.44, kb: 0.2, a0: -0.2, a1: 2.16 + Math.sin(t * 9) * 0.04, a2: 0, v: 0.17, auf: 0.24, nick: -0.4 }
    : { x: 0.02, ...NEU, rot: -0.1 + w * 0.012, a1: NEU.a1 + w * 0.05, v: 0, auf: 0.06, nick: 0.42 };
  if (o.ohneFrosch && (m === "" || m === "happy")) Object.assign(P, { kn: 0.42, kb: 0.27, a1: -2.5 + w * 0.06, len: P.len * 0.84 }); // leer: Die Spitze hängt schlaff
  return { bewohner: o.ohneFrosch ? "" : "frosch", mood: m, g: 0.4, klein, mittel, ...P, ...(o.hut || {}) };
}

// ---------- Kopf ----------
const STIL = {
  back(c, _, x, y, r, dir, lw, o) { lokal(c, x, y, r * dir, r, 0, q => { ohren(q, o, 1); haar(q, 1, o); }); },
  face: {
    eyeY: 0.17, eyeS: 1.2, eyeGap: 1.04, brow: "none", blush: false,
    under(c, _, x, y, r, dir, lw, o, P) {
      if (o.P && o.P.y > -0.6 && !o.klein) { c.save(); circ(c, x, y, r - lw); c.clip(); lokal(c, x + o.P.x * r * dir, y + (o.P.y + 0.13) * r, r * dir, r, o.P.rot * dir, q => { q.beginPath(); krempe(o.P)(q); q.fillStyle = "rgba(84,24,84,.3)"; q.fill(); }); c.restore(); } // Schatten der Krempe
      c.fillStyle = o.mood === "angry" ? "rgba(255,50,60,.5)" : "rgba(255,95,120,.45)"; const g = o.mood === "angry" ? 0.17 : 0.14, wo = s => P.fx + s * dir * r * (s > 0 ? 0.47 : 0.6); // abgewandte Wange weiter innen
      c.beginPath(); for (const s of [-1, 1]) E(wo(s), y + r * 0.5, r * g * (s > 0 ? 0.85 : 1), r * g)(c); c.fill();
      if (!o.klein) { c.beginPath(); for (const s of [-1, 1]) for (const [u, v] of [[-0.09, 0.47], [0, 0.55], [0.09, 0.46]]) E(wo(s) + r * u, y + r * v, r * 0.026)(c); c.fillStyle = "#9c5432"; c.fill(); }
    },
    mouth(c, _, x, y, r, dir, lw, o, P) { lokal(c, P.fx, y + r * 0.58, r * dir, r, 0, q => mund(q, o)); },
  },
  front(c, _, x, y, r, dir, lw, o) { lokal(c, x, y, r * dir, r, 0, q => { ohren(q, o, 0); haar(q, 0, o); }); },
};
function mund(c, o) { // Ursprung: Mundmitte, vorn = +x
  const m = o.staun ? "staun" : o.mood || "", t = o.t || 0; c.lineJoin = c.lineCap = "round";
  if (!o.klein) { c.beginPath(); c.arc(0.02, -0.24, 0.085, 0.1, Math.PI - 0.1); nib(c, LW * 0.7); }
  if (m === "staun") { c.beginPath(); c.ellipse(0, 0.12, 0.14, 0.18, 0, 0, TAU); c.fillStyle = C.mund; c.fill(); nib(c, LW * 0.85); }
  else if (m === "happy") { // breites Lachen, große Zahnlücke
    const M = () => { c.beginPath(); c.moveTo(-0.4, -0.08); c.quadraticCurveTo(0, -0.13, 0.4, -0.08); c.quadraticCurveTo(0.3, 0.3, 0, 0.3); c.quadraticCurveTo(-0.3, 0.3, -0.4, -0.08); c.closePath(); };
    M(); c.fillStyle = C.mund; c.fill(); c.beginPath(); c.ellipse(0, 0.2, 0.2, 0.09, 0, 0, TAU); c.fillStyle = C.pink; c.fill();
    c.fillStyle = "#fff"; c.fillRect(-0.25, -0.1, 0.17, 0.17); c.fillRect(0.08, -0.1, 0.17, 0.17); M(); nib(c, LW * 0.9);
  } else if (m === "sad") { // zitternde Schnute, dicke Träne
    const z = Math.sin(t * 11) * 0.012; c.beginPath(); c.moveTo(-0.22, 0.17 + z); c.quadraticCurveTo(-0.08, -0.05, 0, 0.05); c.quadraticCurveTo(0.08, -0.05, 0.22, 0.17 - z); nib(c, LW);
    const y = 0.03 + 0.03 * Math.sin(t * 3), x = 0.38; c.beginPath(); c.moveTo(x, y - 0.2); c.bezierCurveTo(x + 0.17, y + 0.04, x + 0.11, y + 0.16, x, y + 0.16); c.bezierCurveTo(x - 0.11, y + 0.16, x - 0.17, y + 0.04, x, y - 0.2); c.fillStyle = "#6fd3ff"; c.fill(); nib(c, LW * 0.65);
  } else if (m === "angry") { // Zähne zusammengebissen, die Lücke bleibt
    c.beginPath(); c.moveTo(-0.33, 0.2); c.quadraticCurveTo(0, -0.22, 0.33, 0.2); c.quadraticCurveTo(0, 0.27, -0.33, 0.2); c.closePath(); c.fillStyle = "#fff"; c.fill(); nib(c, LW * 0.85);
    c.fillStyle = C.mund; c.fillRect(-0.03, 0.03, 0.13, 0.17); c.beginPath(); c.moveTo(-0.16, 0.09); c.lineTo(-0.16, 0.2); nib(c, LW * 0.5);
  } else { // konzentriert: dicke Zunge im Mundwinkel
    lokal(c, 0.19, 0.04, o.klein ? 1.5 : 1, o.klein ? 1.35 : 1, -0.42 + Math.sin(t * 3) * 0.12, q => { q.beginPath(); q.moveTo(-0.13, -0.02); q.lineTo(-0.13, 0.13); q.arc(0, 0.13, 0.13, Math.PI, 0, true); q.lineTo(0.13, -0.02); q.closePath(); q.fillStyle = C.pink; q.fill(); nib(q, LW * 0.8); if (!o.klein) { q.beginPath(); q.moveTo(0, 0.04); q.lineTo(0, 0.13); nib(q, LW * 0.5, "#d8405e"); } });
    c.beginPath(); c.moveTo(-0.26, -0.01); c.quadraticCurveTo(0, 0.16, 0.36, -0.07); nib(c, LW * 1.05);
  }
}
function ohren(c, o, w) { // Segelohren, vom Hut heruntergedrückt; darüber bleibt eine Kerbe zur Krempe
  const d = o.mood === "sad" ? 0.5 : !o.P ? -0.25 : o.mood === "happy" ? -0.15 : o.mood === "angry" ? 0.05 : 0.2, z = Math.sin((o.t || 0) * 2.6) * 0.04;
  const tief = o.P ? o.P.y : -1, kn = sm(tief, -0.3, 0.05), g = 0.84 * (1 - sm(tief, 0.14, 0.32)); if (g < 0.05) return; // tiefer Hut knickt die Ohren nach unten, dann verschwinden sie ganz darunter
  for (const s of [-1, 1]) lokal(c, s * mix(0.86, 0.84, kn), mix(0.3, 0.42, kn), s * g, g, s * (mix(d, 0.95, kn) + z), q => {
    teil(q, p => { p.moveTo(-0.02, -0.24); p.bezierCurveTo(0.2, -0.5, 0.66, -0.38, 0.58, 0.02); p.bezierCurveTo(0.5, 0.32, 0.16, 0.42, -0.04, 0.24); }, C.skin, LW, w);
    if (!w) { q.beginPath(); q.moveTo(0.12, -0.12); q.bezierCurveTo(0.26, -0.28, 0.46, -0.2, 0.41, 0.02); q.bezierCurveTo(0.35, 0.18, 0.2, 0.2, 0.13, 0.12); q.closePath(); q.fillStyle = "#d3785f"; q.fill(); }
  });
}
const HAAR = [-0.95, 0.1, -1.06, -0.34, -0.88, -0.44, -0.86, -0.82, -0.58, -0.8, -0.42, -1.16, -0.14, -0.97, 0.12, -1.24, 0.3, -0.95, 0.66, -1.04, 0.7, -0.72, 0.98, -0.6, 0.94, -0.3, 0.97, 0.08, 0.8, -0.2, 0.64, -0.26, 0.5, -0.5, 0.28, -0.3, 0.08, -0.52, -0.22, -0.28, -0.4, -0.48, -0.68, -0.2];
function haar(c, w, o) { // Zauselhaar
  if (o.klein && o.P || o.P && o.P.y > -0.1) return;
  teil(c, q => { for (let i = 0; i < HAAR.length; i += 2) q.lineTo(HAAR[i], HAAR[i + 1]); q.closePath(); }, C.hair, LW, w);
}
/** o: dir, look, mood, blink, t; dazu ohneFrosch (Hutspitze leer, solange der Super läuft), hut (Haltung überschreiben, false = ohne Hut), staun */
function kopf(c, x, y, r, o = {}) {
  const klein = r < 17, P = o.hut === false ? null : haltung(o, klein, r < 27), dir = o.dir || 1;
  const mitHut = w => lokal(c, x + P.x * r * dir, y + P.y * r, r * dir, r, P.rot * dir, q => hut(q, P, w, -dir));
  if (P) mitHut(1);
  c.save();
  if (P && P.y > -0.6) { // was unter dem Hut steckt, bleibt drunter
    const a = P.rot * dir, q = (u, v) => c.lineTo(x + (u * Math.cos(a) - v * Math.sin(a)) * r, y + (P.y + u * Math.sin(a) + v * Math.cos(a)) * r);
    c.beginPath(); q(-4, -0.04); q(4, -0.04); q(4, 5); q(-4, 5); c.closePath(); c.clip();
  }
  drawStyledHead(c, C, STIL, x, y, r, { ...o, P, klein }); c.restore();
  if (P) mitHut(0);
}

// ---------- Super: Froschzauber ----------
export const DAUER = 2.5; // Bild: Zeit in s = k * DAUER (Tor bei 2,0 s), Nahfall 1,125
const BR = 24, SATZ = [[1, 0.2, 0.56, 0, 0.28, 165], [3, 0.84, 1.2, 0.28, 0.56, 165], [5, 1.58, 2, 0.56, 1, 195]]; // Phase, Beginn, Ende, Anteile des Wegs, Höhe
/** Zahlen des Fluges: Seite, Torlinie, Ziel, Nahfall und Höhe des Torsprungs samt Lattenschutz */
export function plan(x0, y0, F) {
  const s = F.dir < 0 ? -1 : 1, gl = s > 0 ? F.W - F.GOAL_W : F.GOAL_W, tx = gl + s * 50, sitz = F.G - BR - 4, ty = F.G - 40, nah = (gl - x0) * s < 400;
  const weg = Math.max(1, (tx - x0) * s), ax = nah ? x0 : x0 + s * weg * 0.56, L = Math.max(1, (tx - ax) * s), u = cl(1 - 50 / L, 0.5, 1);
  let h = nah ? Math.min(195, 0.45 * weg) : 195;
  h = Math.max(0, Math.min(h, (mix(sitz, ty, u) - (F.latte + 6 + BR + 6)) / Math.max(1e-6, 4 * u * (1 - u))));
  return { s, gl, tx, ty, sitz, nah, weg, ax, h, ende: nah ? 0.9 : 2 };
}
const bogen = (xa, ya, xb, yb, h, u) => ({ x: mix(xa, xb, u), y: mix(ya, yb, u) - 4 * h * u * (1 - u) });
/** Bahn als reine Funktion von Zeit und Startpunkt. phase: 0 Verwandlung, 1 Satz, 2 sitzen, 3 Satz, 4 sitzen mit Quak-Blase, 5 Torsprung, 6 im Tor. u = Fortschritt der Phase */
export function bahn(T, x0, y0, F) {
  const p = plan(x0, y0, F), S = p.sitz, an = q => x0 + p.s * p.weg * q;
  if (p.nah) {
    if (T < 0.2) { const u = cl(T / 0.2); return { x: x0, y: mix(y0, S, weich(u)), phase: 0, u }; }
    if (T < 0.48) return { x: x0, y: S, phase: 4, u: (T - 0.2) / 0.28 };
    if (T < 0.9) { const u = (T - 0.48) / 0.42; return { ...bogen(x0, S, p.tx, p.ty, p.h, u), phase: 5, u }; }
    return { x: p.tx, y: p.ty, phase: 6, u: 1 };
  }
  if (T < 0.2) return { x: x0, y: y0, phase: 0, u: cl(T / 0.2) };
  if (T < 0.56) { const u = (T - 0.2) / 0.36; return { ...bogen(x0, y0, an(0.28), S, 165, u), phase: 1, u }; }
  if (T < 0.84) return { x: an(0.28), y: S, phase: 2, u: (T - 0.56) / 0.28 };
  if (T < 1.2) { const u = (T - 0.84) / 0.36; return { ...bogen(an(0.28), S, an(0.56), S, 165, u), phase: 3, u }; }
  if (T < 1.58) return { x: an(0.56), y: S, phase: 4, u: (T - 1.2) / 0.38 };
  if (T < 2) { const u = (T - 1.58) / 0.42; return { ...bogen(an(0.56), S, p.tx, p.ty, p.h, u), phase: 5, u }; }
  return { x: p.tx, y: p.ty, phase: 6, u: 1 };
}
/** Haltung des Huts beim Auslösen: Die Spitze schnellt nach vorn wie ein Zauberstab und federt zurück */
export function schlag(T) {
  if (T >= 0.42) return undefined; const q = T < 0.09 ? weich(T / 0.09) : 1 - sm(T, 0.18, 0.42);
  return misch(NEU, { ...NEU, a0: 0.3, a1: 1.1, rot: 0.08, kn: 0.3, kb: 0.6 }, q);
}
/** Seerosenblatt am Landepunkt: V-Ausschnitt, helle Adern, kleine Blüte. ziel 0..1 = Ring um das nächste Ziel (atmet mit 1,5 Hz), sinkt 0..1 = benutzt, geht unter */
function blatt(c, x, G, s, ziel, sinkt, T) {
  if (s <= 0.02 || sinkt >= 1) return;
  if (ziel > 0) { const p = 1 + 0.08 * Math.sin(T * TAU * 1.5); c.beginPath(); c.ellipse(x, G + 4, 106 * p * s, 30 * p * s, 0, 0, TAU); nib(c, 13 * ziel); nib(c, 7 * ziel, C.lime); }
  if (sinkt > 0) { c.beginPath(); c.ellipse(x, G + 6, 60 + 40 * sinkt, 16 + 12 * sinkt, 0, 0, TAU); nib(c, 7 * (1 - sinkt), "#e9fbff"); }
  const g = s * (1 - sinkt);
  lokal(c, x, G + 5 + sinkt * 8, g, g, 0, () => {
    const L = () => { c.beginPath(); c.moveTo(10, -2); c.lineTo(86 * Math.cos(1.02), 22 * Math.sin(1.02)); c.ellipse(0, 0, 86, 22, 0, 1.02, TAU + 0.36); c.closePath(); }; c.lineJoin = c.lineCap = "round";
    L(); nib(c, 16, "#fff"); nib(c, 8); c.fillStyle = "#0fae9c"; c.fill();
    c.beginPath(); for (const a of [1.75, 2.5, 3.2, 4, 5, 5.75]) { c.moveTo(6, -2); c.lineTo(70 * Math.cos(a), 16 * Math.sin(a)); } nib(c, 3, "#8ff5e2");
    for (const f of [0, 1]) { c.beginPath(); for (const [u, v, a] of [[-11, -4, 0.35], [11, -4, -0.35], [-6, -10, 1.05], [6, -10, -1.05], [0, -12, 1.57]]) E(-66 + u, -3 + v, 10, 5.5, a)(c); if (f) { c.fillStyle = "#ff7cc8"; c.fill(); } else { nib(c, 7); } }
    c.beginPath(); E(-66, -6, 5, 4)(c); c.fillStyle = "#fff3a0"; c.fill();
  });
}
function spur(c, B, duenn) { // Band aus Punkten B: violett außen, limette innen; verschwindet durch Dünnerwerden
  const n = B.length - 1; if (n < 1 || duenn <= 0.16) return;
  const R = B.map((p, i) => { const a = B[Math.max(0, i - 1)], b = B[Math.min(n, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [-(b.y - a.y) / d, (b.x - a.x) / d, (3 + 17 * i / n) * duenn]; });
  for (const [f, z, col] of [[1, 3.5, INK], [1, 0, C.hut], [0.45, 0, C.lime]]) { c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(B[i].x + R[i][0] * (R[i][2] * f + z * duenn), B[i].y + R[i][1] * (R[i][2] * f + z * duenn)); for (let i = n; i >= 0; i--) c.lineTo(B[i].x - R[i][0] * (R[i][2] * f + z * duenn), B[i].y - R[i][1] * (R[i][2] * f + z * duenn)); c.closePath(); c.fillStyle = col; c.fill(); }
  for (let i = 3; i < n - 1; i += 4) { const s = i % 8 === 3 ? 1 : -1; funkel(c, B[i].x + R[i][0] * 32 * s, B[i].y + R[i][1] * 32 * s, 12 * duenn, s > 0 ? C.lime : "#fff", i, 3); }
}
function grauer(c, x, y, r, dir, look, staun) {
  circ(c, x, y, r + 7); c.fillStyle = "#fff"; c.fill(); circ(c, x, y, r); c.fillStyle = INK; c.fill(); circ(c, x, y, r - 5); c.fillStyle = "#b3bccd"; c.fill();
  for (const s of [-1, 1]) { const ex = x + dir * 8 + s * 15; c.beginPath(); c.ellipse(ex, y - 3, 11, 14, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); nib(c, 3); circ(c, ex + Math.cos(look) * 5, y - 3 + Math.sin(look) * 7, 6); c.fillStyle = INK; c.fill(); }
  c.beginPath(); if (staun) { c.ellipse(x + dir * 8, y + 25, 7, 9, 0, 0, TAU); c.fillStyle = C.mund; c.fill(); } else { c.moveTo(x + dir * 8 - 9, y + 24); c.lineTo(x + dir * 8 + 9, y + 24); } nib(c, 4);
}
/** Nur der Zauber (Blätter, Spur, Vorschau, Frosch, Wolke, Tor), wird von superBild und dem Spiel gleich benutzt. Rechnet immer nach rechts. */
function zauber(c, T, x0, y0, F, lage) {
  const p = plan(x0, y0, F), B = bahn(T, x0, y0, F), G = F.G, an = q => x0 + p.weg * q, S = BR / BR0;
  if (lage === "unten") { // Blätter, Spuren, Vorschau
    if (p.nah) blatt(c, x0, G, sm(T, 0.02, 0.18), 0, sm(T, 0.48, 0.8), T);
    else { blatt(c, an(0.28), G, sm(T, 0, 0.16), 1 - ph(T, 0.52, 0.6), sm(T, 0.84, 1.2), T); blatt(c, an(0.56), G, sm(T, 0.56, 0.7), 1 - ph(T, 1.16, 1.24), sm(T, 1.58, 1.94), T); }
    for (const [f, t0, t1] of p.nah ? [[5, 0.48, 0.9]] : SATZ) {
      if (T <= t0) continue; const u = ph(T, t0, t1), n = Math.max(3, Math.round(16 * u)), Q = []; for (let i = 0; i <= n; i++) Q.push(bahn(t0 + 1e-6 + (t1 - t0 - 2e-6) * u * i / n, x0, y0, F));
      spur(c, Q, 1 - ph(T, t1, t1 + (f === 5 ? 0.3 : 0.14))); // weg, bevor der nächste Bogen steht
    }
    // Vorschau: Punkte vom Frosch bis zum Ziel, dort am größten; der Sprung sammelt sie auf
    const v = p.nah ? [0.2, 0.48, 0.9] : B.phase <= 3 && T >= 0.56 && T < 1.2 ? [0.56, 0.84, 1.2] : [1.2, 1.58, 2], n = v[2] === 1.2 ? 13 : 17;
    if (T >= v[0] && T < v[2]) for (let i = 1; i <= n; i++) { const q = i / (n + 0.4), s = ph(T, v[0] + q * 0.12, v[0] + q * 0.12 + 0.08) * (T > v[1] && ph(T, v[1], v[2]) > q - 0.06 ? 0 : 1); if (s <= 0) continue; const P = bahn(mix(v[1], v[2], q), x0, y0, F); circ(c, P.x, P.y, mix(5, 11, q) * s); nib(c, 6); c.fillStyle = i === n ? C.lime : "#fff"; c.fill(); }
    if (T >= p.ende) netz(c, p.tx - 4, p.sitz - 52, T - p.ende, F);
    return;
  }
  if (B.phase === 0) { // Ball, dann wachsen ihm vor der Wolke Augen und Beine, dann ist er ein Frosch
    puff(c, x0, y0 - 6, 84, ph(T, 0.045, 0.48), 8);
    const g = ph(T, 0.05, 0.095), pop = 1 + 0.12 * Math.sin(ph(T, 0.05, 0.14) * Math.PI);
    if (g <= 0) { drawBall(c, "klassik", B.x, B.y, BR, 0); for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + T * 7; funkel(c, B.x + Math.cos(a) * 44, B.y + Math.sin(a) * 40, 11, ZACK[j % 3], a); } }
    else froschWelt(c, B.x, B.y, S * pop, "", 1, 0, { ball: 1, ...(T < 0.16 ? { werde: g } : {}) });
    return;
  }
  puff(c, x0, y0 - 6, 84, ph(T, 0.045, 0.48), 8);
  if (B.phase === 6) {
    const z = T - p.ende, zur = weich(ph(z, 0.04, 0.2)), x = B.x - 14 * zur, y = mix(p.ty, p.sitz, ph(z, 0, 0.08)), quak = Math.sin(ph(z, 0.12, 0.62) * Math.PI);
    for (const j of [0, 1]) { const q = ph(z, 0.16 + j * 0.13, 0.52 + j * 0.13); if (q > 0 && q < 0.8) { const d = 74 + q * 80, a = 0.62; c.lineCap = "round"; c.beginPath(); c.arc(x, y - 14, d, Math.PI - a * 0.6, Math.PI + a); nib(c, 15 * (1 - q) + 3); nib(c, 9 * (1 - q), j ? "#fff" : C.lime); } } // Quak-Wellen ins Feld
    for (let j = 0; j < 8; j++) { const q = Math.sqrt(ph(z, 0, 0.55)), a = Math.PI + 0.12 + j * 0.19, d = 60 + (120 + 45 * (j % 3)) * q; funkel(c, x + Math.cos(a) * d, y - 20 + Math.sin(a) * d * 0.95 + 50 * q * q, 19 * (1 - ph(z, 0.4, 0.62)), ZACK[j % 3], j + z * 3); }
    froschWelt(c, x, y, S, "auf", -1, 0, { ball: 1, q: 0.35 * (1 - ph(z, 0, 0.14)), backe: quak });
  } else if (B.phase % 2) { // fliegt, Nase in Flugrichtung
    const d = 0.004, A = bahn(Math.max(0, T - d), x0, y0, F), a = Math.atan2(B.y - A.y, B.x - A.x); froschWelt(c, B.x, B.y, S, "auf", 1, a * 0.55, { ball: 1, flug: 1 });
  } else { // sitzt: erst platt vom Landen, dann duckt er sich zum Absprung
    const q = 0.8 * (1 - ph(B.u, 0, 0.3)) + 0.7 * sm(B.u, 0.65, 1);
    froschWelt(c, B.x, B.y, S, "", 1, 0, { ball: 1, q, backe: B.phase === 4 ? weich(ph(B.u, 0.05, 0.75)) : 0 });
  }
}
/** Das Netz beult sich um den Treffer aus und schwingt zurück */
function netz(c, x, y, z, F) {
  const k = Math.exp(-z * 3.2) * (0.75 + 0.25 * Math.cos(z * 16)), R = 112; if (k < 0.05) return; c.save(); c.beginPath(); c.rect(F.W - F.GOAL_W + 6, F.latte + 8, F.GOAL_W - 10, F.G - F.latte - 6); c.clip(); c.beginPath(); c.arc(x, y, R * 0.92, 0, TAU); c.clip();
  const P = (u, v) => { const d = Math.hypot(u, v) / R, f = d < 1 ? 1 + 0.9 * k * (1 - d) ** 2 * (1 + d) : 1; return [x + u * f, y + v * f]; };
  c.beginPath(); for (let g = -108; g <= 108; g += 18) for (const s of [0, 1]) for (let j = -108, neu = 1; j <= 108; j += 12) { const a = s ? g : j, b = s ? j : g; if (neu) c.moveTo(...P(a, b)); else c.lineTo(...P(a, b)); neu = 0; }
  c.lineJoin = "round"; nib(c, 1.5 + 2 * k, "#eaf2ff"); c.restore();
}
function superBild(c, k, F) { // F.x0, F.y0 frei wählbar (Prüfbild Nahfall)
  const x0 = F.x0 ?? 510, y0 = F.y0 ?? 584, R = { ...F, dir: 1 }, p = plan(x0, y0, R), T = k * p.ende / 0.8, B = bahn(T, x0, y0, R), G = F.G, sx = x0 - 90, sy = G - 54, vx = F.vx ?? 1350;
  c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); }
  c.fillStyle = "rgba(5,25,40,.28)"; c.beginPath(); E(sx, G + 2, 50, 9)(c); E(vx, G + 2, 50, 9)(c); if (B.phase % 2) E(B.x, G + 3, 32, 7)(c); c.fill();
  zauber(c, T, x0, y0, R, "unten");
  // Schütze: behält den Hut auf, nur der Frosch verlässt die Spitze
  const drin = T >= p.ende, los = T < 0.03;
  kopf(c, sx, sy, 54, { dir: 1, look: Math.atan2(B.y - sy, B.x - sx), t: T, mood: T < 0.3 ? "angry" : drin ? "happy" : "", ohneFrosch: !los, hut: T < 0.42 ? { ...schlag(T), v: 0.1, auf: 0.12 } : undefined });
  if (!los && T < 0.06) { const q = ph(T, 0.03, 0.06); froschWelt(c, mix(sx + 58, x0, q), mix(sy - 82, y0, q) - 50 * q * (1 - q), mix(22, 14, q), "auf", 1, 0.5 + q * 0.6, { flug: 1 }); }
  // Verteidiger springt zu früh und wird übersprungen
  const v = p.nah ? 0 : Math.sin(ph(T, 0.95, 1.42) * Math.PI) * 60, vy = sy - v; grauer(c, vx, vy, 54, -1, Math.atan2(B.y - vy, B.x - vx), T > 1.3);
  zauber(c, T, x0, y0, R, "oben"); c.restore();
}

// ---------- Preis: Froschbeine und Froschaugen ----------
/** Zusatzbild über einem beliebigen Kopf bei x, y (Radius r). t = Zeit in s, k = 0..1 über die 1,2 s, luft (freiwillig) 0 am Boden .. 1 im Hüpfer gestreckt */
export function preis(c, x, y, r, t, k, luft) {
  if (k <= 0 || k >= 1) return; const g = (1 - (1 - ph(k, 0, 0.12)) ** 2) * (1 - ph(k, 0.9, 1)) * (k < 0.2 ? 1 + 0.18 * Math.sin(ph(k, 0.06, 0.2) * Math.PI) : 1), l = luft ?? Math.max(0, Math.sin(t * 13)), lw = LW;
  if (g > 0.05) for (const w of [1, 0]) lokal(c, x, y, r, r, 0, q => {
    q.lineJoin = q.lineCap = "round";
    // Beine: dicker Schenkel, dünner Unterschenkel, Watschelfuß. In der Luft gestreckt.
    for (const s of [-1, 1]) {
      const kx = s * mix(0.72, mix(1.2, 1.06, l), g), ky = mix(0.6, mix(0.28, 0.72, l), g), fx = s * mix(0.8, mix(0.98, 1.0, l), g), fy = mix(0.7, mix(0.88, 1.3, l), g), f = g * 0.4, a = l * 0.8;
      const bein = () => { q.beginPath(); q.moveTo(s * 0.72, 0.62); q.quadraticCurveTo(kx, ky - 0.3, kx, ky + 0.06); q.lineTo(fx, fy); };
      const fuss = () => { const P = (u, v) => q.lineTo(fx + s * (u * Math.cos(a) - v * Math.sin(a)) * f, fy + (u * Math.sin(a) + v * Math.cos(a)) * f); q.beginPath(); P(-0.35, -0.3); P(0.7, -0.45); P(0.72, -0.12); P(1.15, 0); P(0.75, 0.16); P(0.75, 0.42); P(-0.4, 0.32); q.closePath(); };
      bein(); if (w) nib(q, 0.27 * g + lw * 3.4, "#fff"); else nib(q, 0.27 * g + lw * 1.9);
      fuss(); if (w) nib(q, lw * 3.4, "#fff"); else { nib(q, lw * 1.9); q.fillStyle = C.frosch; q.fill(); bein(); nib(q, 0.27 * g, C.frosch); }
      if (!w) { q.beginPath(); E(s * 0.95, 0.38 + l * 0.2, 0.07 * g, 0.05 * g)(q); q.fillStyle = C.froschD; q.fill(); }
    }
    // Kappe mit zwei Kugelaugen, kippt beim Hüpfen ein wenig nach
    const ay = -1.12 - 0.1 * l, au = 0.27 * g;
    teil(q, p => { E(-0.36, ay, au)(p); E(0.36, ay, au)(p); }, C.frosch, lw, w);
    teil(q, p => { p.moveTo(-0.66 * g, -0.74); p.quadraticCurveTo(-0.52 * g, -1.12, 0, -1.13); p.quadraticCurveTo(0.52 * g, -1.12, 0.66 * g, -0.74); p.quadraticCurveTo(0, -1.05, -0.66 * g, -0.74); p.closePath(); }, C.frosch, lw, w);
    if (w) return;
    const zu = t % 0.9 > 0.8;
    if (zu) { q.beginPath(); for (const s of [-1, 1]) { q.moveTo(s * 0.36 - 0.15 * g, ay); q.lineTo(s * 0.36 + 0.15 * g, ay); } nib(q, lw * 0.8); return; }
    q.beginPath(); E(-0.36, ay - 0.01, 0.185 * g)(q); E(0.36, ay - 0.01, 0.185 * g)(q); q.fillStyle = "#fff"; q.fill();
    q.beginPath(); E(-0.31, ay, 0.105 * g)(q); E(0.31, ay, 0.105 * g)(q); q.fillStyle = INK; q.fill();
  });
  const q = k < 0.5 ? ph(k, 0, 0.28) : ph(k, 0.86, 1); if (q > 0 && q < 1) for (const s of [-1, 1]) puff(c, x + s * r * 0.95, y + r * 0.62, r * 0.3, q, 4);
}

// ---------- Torjubel: Hut verschluckt ihn, dann Hut hoch, dann plumpst er bis zur Nase ----------
function torreaktion(c, r, k, dir) {
  const t = k * 2; c.save(); c.scale(dir, 1); c.translate(0, r * 0.45);
  if (k < 0.27) { // nur noch Hut, oben schaut der Frosch heraus
    const u = weich(ph(k, 0, 0.1)), wack = Math.sin(ph(k, 0.1, 0.27) * Math.PI * 3) * 0.08 * (k > 0.1 ? 1 : 0), duck = Math.sin(ph(k, 0.2, 0.27) * Math.PI / 2);
    c.translate(0, r); c.rotate(wack); c.scale(1 + duck * 0.12, 1 - duck * 0.15); c.translate(0, -r);
    kopf(c, 0, 0, r, { dir: 1, look: 0, mood: "", t: 0, hut: verschluckt(u, mix(0.42, 0.15, u) + wack * 3) });
  } else if (k < 0.86) {
    const q = ph(k, 0.27, 0.86), hoch = Math.sin(q * Math.PI), R = r * 0.85; c.translate(0, r * 0.15 - hoch * r * 0.2); c.scale(1 - hoch * 0.03, 1 + hoch * 0.03);
    kopf(c, 0, 0, R, { dir: 1, look: -1.4, mood: q < 0.62 ? "happy" : "", staun: q >= 0.62, t, hut: false });
    const f = weich(ph(q, 0.3, 0.68)), fx = mix(-1.3, 1.3, f) * r, fy = -r * (0.76 + hoch * 0.3 + 2.1 * Math.sin(f * Math.PI)), F = () => froschWelt(c, fx, fy, r * 0.3, "happy", 1, mix(-0.25, 0.25, f), {}, 0.15);
    hutWelt(c, 0, -r * (0.82 + hoch * 0.85), R * 0.86, 1, Math.sin(q * TAU) * 0.3, LEER({ len: 1.2 })); F();
    for (let j = 0; j < 4; j++) funkel(c, (j % 2 ? 1 : -1) * r * (1.5 - 0.12 * (j >> 1)), -r * (1.75 + (j >> 1) * 0.62) * mix(0.8, 1, hoch), r * 0.16 * Math.min(1, hoch * 2), ZACK[j % 3], j + k * 3, 1.6);
  } else { // Hut bis zur Nase, nur das Zahnlückengrinsen schaut heraus
    const z = ph(k, 0.86, 0.93), sq = 1 - 0.08 * Math.sin(ph(k, 0.9, 1) * Math.PI); c.translate(0, r); c.scale(1 / sq, sq); c.translate(0, -r);
    kopf(c, 0, 0, r, { dir: 1, look: 0, mood: "happy", t: 0, hut: { x: 0, y: mix(-0.75, 0.08, weich(z)), rot: 0.05, len: 1.5, kn: 0.25, kb: 0.75, a0: 0.05, a1: 0, a2: 0, auf: -0.06, nick: 0, hops: 0.25 * Math.sin(ph(k, 0.92, 1) * Math.PI) } });
  }
  c.restore();
}

// ---------- Meister: Kind verschwindet im Hut, Frosch springt hinterher, Wolke, Ritt auf dem Riesenfrosch, die Zunge holt den Pokal ----------
function pokal(c, x, y, s, a = 0) {
  for (const w of [1, 0]) lokal(c, x, y, s, s, a, q => {
    q.beginPath(); E(-0.86, -0.1, 0.32, 0.36)(q); E(0.86, -0.1, 0.32, 0.36)(q); if (w) nib(q, 0.55, "#fff"); else { nib(q, 0.34); nib(q, 0.14, "#ffc21f"); }
    teil(q, p => { p.moveTo(-0.85, -0.6); p.lineTo(0.85, -0.6); p.quadraticCurveTo(0.8, 0.5, 0.18, 0.62); p.lineTo(0.2, 0.9); p.lineTo(0.55, 1.12); p.lineTo(-0.55, 1.12); p.lineTo(-0.2, 0.9); p.lineTo(-0.18, 0.62); p.quadraticCurveTo(-0.8, 0.5, -0.85, -0.6); p.closePath(); }, "#ffc21f", 0.13, w);
    if (!w) { q.beginPath(); q.moveTo(-0.55, -0.36); q.quadraticCurveTo(-0.5, 0.1, -0.28, 0.28); nib(q, 0.16, "#fff3b0"); }
  });
}
function meister(c, r, k, dir) {
  c.save(); c.scale(dir, 1); const boden = r * 2;
  const gl = weich(ph(k, 0.5, 0.62)); if (gl > 0) { c.beginPath(); for (let j = 0; j < 10; j++) { const a = j * TAU / 10 + k * 0.8; c.moveTo(0, -r * 0.3); c.arc(0, -r * 0.3, r * 3.7 * gl, a, a + 0.3); c.closePath(); } c.fillStyle = "rgba(150,110,255,.5)"; c.fill(); }
  c.beginPath(); c.ellipse(0, boden, r * (1 + gl * 0.6), r * 0.16, 0, 0, TAU); c.fillStyle = "rgba(10,18,48,.35)"; c.fill();
  if (k < 0.5) {
    const u = sm(k, 0.03, 0.13), sprung = ph(k, 0.3, 0.44), w = k > 0.2 ? Math.sin((k - 0.2) * 42) * mix(0.05, 0.13, ph(k, 0.42, 0.5)) : 0, R = r * mix(1, 1.4, ph(k, 0.44, 0.5));
    c.save(); c.translate(0, boden); c.rotate(w); c.translate(0, -R);
    kopf(c, 0, 0, R, { dir: 1, look: 0, mood: "", t: k * 3, ohneFrosch: k >= 0.3, hut: verschluckt(u, mix(0.42, 0.1, u)) }); c.restore();
    if (sprung > 0 && sprung < 1) { const y = boden - r * (2.55 + 2.0 * 4 * sprung * (1 - sprung) * 0.55), s = r * 0.4 * (1 - 0.6 * ph(sprung, 0.6, 1)); froschWelt(c, -r * 0.35 * (1 - sprung), y, s, "happy", 1, sprung * 2.6, { flug: 1 }); } // Kopfsprung in die Hutspitze
    for (let j = 0; j < 6; j++) { const a = j * TAU / 6 + k * 6; funkel(c, Math.cos(a) * r * 1.85, boden - r * 1.6 + Math.sin(a) * r * 1.5, r * 0.17 * u, ZACK[j % 3], a, 1.6); }
  } else {
    const u = (k - 0.5) / 0.5, S = r * 1.23 * mix(0.55, 1, 1 - (1 - ph(u, 0, 0.35)) ** 3), hopp = Math.abs(Math.sin(u * Math.PI * 2)) * r * 0.32 * (1 - ph(u, 0.45, 0.55)), y = boden - S * 1.02 - hopp;
    const z = weich(ph(u, 0.55, 0.72)), px = r * mix(0.9, 1.52, z), py = mix(y - S * 0.05, y - S * 1.12, z);
    kopf(c, -r * 0.1 * z, y - S * 1.13 - r * 0.68, r * 0.7, { dir: 1, look: 0, mood: "happy", t: k * 2, ohneFrosch: true });
    froschWelt(c, 0, y, S, z > 0 ? "auf" : "happy", 1, 0, { q: 0.12 }, 0.075);
    if (z > 0) { // Zunge schnellt heraus und bringt den Pokal
      const wk = 0.12 * Math.sin(ph(u, 0.72, 1) * Math.PI * 3) * (1 - ph(u, 0.72, 1)) + 0.08, ps = r * 0.56, gx = px - Math.sin(wk) * ps * 0.78, gy = py + Math.cos(wk) * ps * 0.78, b = r * 0.17; c.lineCap = c.lineJoin = "round";
      const zieh = (fn) => { for (const [e, col] of [[r * 0.11, INK], [0, C.pink]]) { c.beginPath(); fn(); nib(c, b + e, col); } };
      zieh(() => { c.moveTo(r * 0.1, y - S * 0.12); c.bezierCurveTo(r * 0.5 * z, y + S * 0.35, gx + r * 0.1, y + S * 0.25, gx + r * 0.3, gy + r * 0.12); });
      pokal(c, px, py, ps, wk);
      zieh(() => { c.moveTo(gx + r * 0.3, gy + r * 0.12); c.bezierCurveTo(gx + r * 0.34, gy - r * 0.04, gx + r * 0.1, gy + r * 0.04, gx - r * 0.1, gy + r * 0.02); c.quadraticCurveTo(gx - r * 0.34, gy - r * 0.02, gx - r * 0.3, gy - r * 0.2); }); // einmal um den Stiel
    }
    for (let j = 0; j < 8; j += z > 0 ? 2 : 1) { const s = j % 2 ? 1 : -1, f = (j * 0.37 + u * 0.8) % 1; funkel(c, s * r * (1.65 + 0.45 * ((j * 0.61) % 1)), r * mix(-2.9, 0.5, f), r * 0.17 * Math.sin(f * Math.PI), ZACK[j % 3], u * 4 + j, 1.6); }
    puff(c, 0, boden - r * 1.4, r * 1.5, ph(k, 0.47, 0.68), 8);
  }
  c.restore();
}

export default {
  id: "zauber", name: "Pokus", superName: "Froschzauber", superDauer: DAUER,
  idee: "Zauberlehrling mit viel zu großem Hut: Nur die Segelohren halten ihn, und oben in der Spitze wohnt ein Frosch, der jede Laune mitmacht.",
  regel: "Der Frosch springt in den Ball, nach 0,2 s ist der Ball ein Frosch. Drei Sätze zum Tor: 28 %, 28 %, 44 % des Wegs, 165, 165 und 195 hoch. Dazwischen sitzt er 0,28 s und 0,38 s auf einem Seerosenblatt, Punkte zeigen den nächsten Bogen. Zusammen 2,0 s; unter 400 Abstand nur ein Satz (0,9 s).",
  abwehr: "Zum Blatt laufen und den sitzenden Frosch berühren oder ihn im Torsprung hochköpfen; stehen bleiben reicht nicht. Preis: 1,2 s Froschbeine, man kommt nur hüpfend voran (etwa 70 % Tempo).",
  kopf, super: superBild, torreaktion, meister, preis, bahn,
};
