// Ball "Kürbislaterne": Flämmchen wohnt im Mund, der Deckel hüpft beim Treffer auf, Rippen drehen um das ruhige Gesicht
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, RIPPEN = 8, HAUT = "#fb7d1a", HELL = "#ffa53c", TIEF = "#dd500e", RILLE = "#a23208", WEIN = "#4c0a24", LICHT = "#ffe45c";
const LAUB = ["#ff7a1a", "#e2401c", "#ffc02e", "#8cc63a"], KX = 0.63, KY = -0.75; // Deckelrand: halbe Breite, Höhe
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= klemm(a, 0, 1); fn(); c.restore(); };
/** Treffer: ein weicher Bogen, Höhepunkt nach 0,12 s, Ende nach 0,5 s */
const puls = s => (s.hit >= 0 && s.hit < 0.5 ? Math.sin(Math.PI * Math.sqrt(s.hit / 0.5)) : 0);
/** Deckel: hoher Sprung bis 0,3 s, dann kleiner Nachhüpfer */
const sprung = s => (s.hit >= 0 && s.hit < 0.3 ? Math.sin(Math.PI * Math.pow(s.hit / 0.3, 0.7)) : s.hit < 0.44 ? 0.26 * Math.sin(Math.PI * (s.hit - 0.3) / 0.14) : 0);
/** Kerzenlicht 0..1, ruhig atmend */
const licht = s => 0.55 + 0.09 * Math.sin(s.t * 4.1) + 0.06 * Math.sin(s.t * 9.7 + 1) + 0.35 * puls(s);
/** Pfad aus Kurzschrift: [x,y] = Linie, [cx,cy,x,y] = Bogen, Einheit z */
function form(c, z, teile) { c.beginPath(); teile.forEach(p => { const q = p.map(v => v * z); q.length > 2 ? c.quadraticCurveTo(...q) : c.lineTo(...q); }); c.closePath(); }

/** Rippen als Meridiane: Schatten, Grat und Rille wandern mit dem Drehwinkel */
function rippen(c, r, a) {
  const B = TAU / RIPPEN, start = ((a % B) + B) % B, rand = (p, um) => { const x = Math.sin(klemm(p, -TAU / 4, TAU / 4)) * r * 1.08; c.ellipse(0, 0, Math.abs(x), r * 1.08, 0, um ? TAU / 4 : -TAU / 4, um ? -TAU / 4 : TAU / 4, um ? x > 0 : x < 0); };
  c.fillStyle = HAUT; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
  for (let k = -3; k <= 2; k++) for (const [von, bis, col] of [[-0.5, -0.24, TIEF], [-0.12, 0.24, HELL], [-0.56, -0.45, RILLE]]) { const m = k * B + start; c.beginPath(); rand(m + von * B); rand(m + bis * B, true); c.fillStyle = col; c.fill(); }
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.2, 0, 0, r * 1.08);
  g.addColorStop(0, "rgba(255,240,170,.3)"); g.addColorStop(0.5, "rgba(255,200,90,0)"); g.addColorStop(1, "rgba(110,20,40,.45)"); c.fillStyle = g; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
}
function blatt(c, x, y, z, rot, col, rand) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = c.lineCap = "round";
  form(c, z, [[0, 1.3], [0, 0.7], [-0.45, 0.6, -0.5, 0.2], [-0.85, 0, -1, -0.5], [-0.75, -0.75, -0.36, -0.55], [-0.3, -0.85, 0, -1.25], [0.3, -0.85, 0.36, -0.55], [0.75, -0.75, 1, -0.5], [0.85, 0, 0.5, 0.2], [0.45, 0.6, 0, 0.7]]);
  if (rand) { c.lineWidth = rand; c.strokeStyle = "#fff"; c.stroke(); }
  stroke(c, z * 0.4); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(0, z * 0.5); c.lineTo(0, -z * 0.65); c.lineWidth = z * 0.18; c.strokeStyle = "rgba(255,255,255,.55)"; c.stroke(); c.restore();
}
/** Haube über der Zackennaht; h = Höhe der Wölbung, dy = Versatz (Schatten) */
function haube(c, r, h, dy = 0) { c.beginPath(); c.ellipse(0, r * (KY + dy), r * KX, r * h, 0, Math.PI, TAU); for (let i = 1; i < 8; i++) c.lineTo(r * KX * (1 - i / 4), r * (KY + dy + (i % 2 ? 0.1 : -0.01))); c.closePath(); }
const STIEL = [[-0.27, -0.9], [-0.14, -0.99, -0.16, -1.1], [-0.15, -1.25, 0.06, -1.28], [0.18, -1.14], [0.07, -1.11, 0.08, -1.03], [0.1, -0.96, 0.22, -0.9]];
/** Deckel mit Stiel und Blatt, klappt um seine linke Ecke; rand = weißer Sticker-Rand dahinter */
function deckel(c, r, s, rand) {
  const h = sprung(s); c.save(); c.translate(-r * KX, r * (KY - 0.13 * h)); c.rotate(-0.3 * h); c.translate(r * KX, -r * KY); c.lineJoin = "round";
  const weiss = () => { c.lineWidth = r * 0.27; c.strokeStyle = "#fff"; c.stroke(); };
  form(c, r, STIEL); if (rand) weiss(); else { stroke(c, r * 0.1); c.fillStyle = "#7fa032"; c.fill(); }
  haube(c, r, 0.25); if (rand) weiss(); else { stroke(c, r * 0.13); c.save(); c.clip(); rippen(c, r, s.a); c.restore(); c.save(); c.translate(-r * 0.3, -r * 0.85); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, r * 0.14, r * 0.05, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.88)"; c.fill(); c.restore(); }
  blatt(c, r * 0.36, -r * 0.99, r * 0.16, 1.3 + 0.7 * h + 0.06 * Math.sin(s.t * 2.3), "#6cc93f", rand && r * 0.2); c.restore();
}
/** geschnitzte Öffnung: kräftige Kontur, Schnittwand oben links, dahinter innen() */
function loch(c, r, pfad, innen) { pfad(); c.lineJoin = "round"; stroke(c, r * 0.1); c.fillStyle = "#b8400c"; c.fill(); c.save(); c.clip(); c.translate(r * 0.045, r * 0.05); pfad(); c.clip(); innen(); c.restore(); }
/** Flamme um den Fußpunkt y mit Spitze und zwei Zungen */
function zunge(c, x, y, z, n, col) { c.save(); c.translate(x, y); c.lineJoin = "round"; form(c, z, [[-0.98, 0.1], [-1.05, -0.5, -0.8 + n * 0.5, -0.98], [-0.68, -0.6, -0.42, -0.72], [-0.26, -0.95, 0.04 + n, -1.42], [0.14, -0.95, 0.48, -0.66], [0.66, -0.6, 0.78 + n * 0.5, -0.86], [1.08, -0.4, 0.98, 0.1], [0.9, 0.85, 0, 0.85], [-0.9, 0.85, -0.98, 0.1]]); c.fillStyle = col; }
function flamme(c, r, s) {
  const h = puls(s), z = r * (0.36 + 0.04 * h), y = r * (0.53 + 0.02 * h), n = klemm(-s.vx / 1500, -0.3, 0.3) + 0.12 * Math.sin(s.t * 5);
  zunge(c, 0, y, z, n, "#ffa51c"); c.lineWidth = r * 0.075; c.strokeStyle = "#ff5a12"; c.stroke(); c.fill(); c.restore(); zunge(c, 0, y + z * 0.16, z * 0.74, n, "#fff07a"); c.fill(); c.restore();
  for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * z * 0.38, y - z * 0.12, z * 0.18, z * (0.31 - 0.08 * h), 0, 0, TAU); c.fillStyle = INK; c.fill(); circ(c, d * z * 0.38 - z * 0.05, y - z * 0.23, z * 0.085); c.fillStyle = "#fff"; c.fill(); }
  c.beginPath(); c.arc(0, y + z * 0.22, z * (0.26 + 0.07 * h), 0, Math.PI); c.closePath(); c.fillStyle = INK; c.fill();
}
/** Flugfeuer: spitz zulaufendes Band, dessen Ränder in Zungen auslaufen */
function feuer(c, pts, breite, t, col) {
  const L = [], R = [], zack = v => 1.25 - 0.75 * (v - Math.floor(v));
  pts.forEach((p, i) => { const u = p.age / DAUER; if (u > 1) return; const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, b = breite * (1 - u) / d, l = b * zack(i / 6 - t * 5), m = b * zack(i / 6 - t * 5 + 0.5); L.push([p.x - dy * l, p.y + dx * l]); R.unshift([p.x + dy * m, p.y - dx * m]); });
  if (L.length > 1) { form(c, 1, [...L, ...R]); c.fillStyle = col; c.fill(); }
}

export const varianten = [{
  idee: "Flämmchen wohnt im Mund, Deckel hüpft", shade: false,
  under(c, r, s) {
    const g = c.createRadialGradient(0, 0, r, 0, 0, r * 1.35); g.addColorStop(0, `rgba(255,190,60,${0.75 * licht(s)})`); g.addColorStop(1, "rgba(255,150,30,0)"); circ(c, 0, 0, r * 1.35); c.fillStyle = g; c.fill();
    deckel(c, r, s, true);
  },
  /** Rippenkerben wandern am Rand mit; oben ist der Kürbis aufgeschnitten */
  path(c, r, s) {
    for (let i = 0; i < 96; i++) { const w = i / 96 * TAU, d = 0.95 + 0.065 * Math.pow(Math.abs(Math.cos((w - s.a) * RIPPEN / 2)), 0.6), x = Math.cos(w) * d, y = Math.sin(w) * d; c.lineTo(x * r, r * (y < KY ? Math.max(y, KY - 0.1 * Math.sqrt(Math.max(0, 1 - x * x / KX / KX))) : y)); } c.closePath();
  },
  draw(c, r, s) {
    const h = puls(s), k = licht(s), schein = () => { c.fillStyle = "#ffb52a"; c.fillRect(-r, -r, 2 * r, 2 * r); mal(c, 0.35 + 0.65 * k, () => { c.fillStyle = LICHT; c.fillRect(-r, -r, 2 * r, 2 * r); }); };
    rippen(c, r, s.a); haube(c, r, 0.25, 0.1); c.fillStyle = "rgba(96,16,20,.5)"; c.fill();
    for (const d of [-1, 1]) loch(c, r, () => form(c, r, [[d * 0.16, -0.12], [d * 0.45, -0.2 - 0.06 * h, d * 0.77, -0.1], [d * 0.45, -0.5 - 0.02 * h]]), schein);
    const w = 0.68 + 0.08 * h, o = 0.06 - 0.03 * h, u = 1.34 + 0.12 * h, zahn = d => [[d * 0.4, o + 0.06], [d * 0.36, o + 0.2], [d * 0.22, o + 0.21], [d * 0.18, o + 0.08]];
    loch(c, r, () => form(c, r, [[-w, o - 0.04], ...zahn(-1), ...zahn(1).reverse(), [w, o - 0.04], [w * 0.92, u * 0.55, 0, u * 0.55], [-w * 0.92, u * 0.55, -w, o - 0.04]]), () => {
      const g = c.createRadialGradient(0, r * 0.5, r * 0.2, 0, r * 0.5, r * 0.72); g.addColorStop(0, h > 0.3 ? "#a02a1c" : "#84201e"); g.addColorStop(1, WEIN); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); flamme(c, r, s);
    });
  },
  over(c, r, s) {
    const h = sprung(s);
    if (h > 0.02) { c.save(); haube(c, r, 0.1); c.lineJoin = "round"; stroke(c, r * 0.12); c.fillStyle = LICHT; c.fill(); c.beginPath(); c.rect(-r, -2 * r, 2 * r, r * (2 + KY)); c.clip(); zunge(c, r * 0.2, r * KY, r * 0.24 * h, 0.1, "#fff6b0"); c.lineWidth = r * 0.07; c.strokeStyle = "#ff8a1a"; c.stroke(); c.fill(); c.restore(); c.restore(); }
    deckel(c, r, s, false); if (!(s.hit < 0.5)) return;
    const u = s.hit / 0.5, w = 1 - (1 - u) * (1 - u); mal(c, (1 - u) * 2, () => [-0.35, 0.5, 2.6, 3.5].forEach((a, i) => blatt(c, Math.cos(a) * r * (1.04 + 0.24 * w), r * (Math.sin(a) * (1.04 + 0.24 * w) + 0.1 * u), r * 0.17, a + u * 4, LAUB[i], r * 0.12)));
  },
  trail(c, pts, r, t) {
    mal(c, 0.9 * (pts[0]?.k ?? 0), () => { feuer(c, pts, r * 0.58, t, "#ff8420"); feuer(c, pts.slice(0, 20), r * 0.34, t + 0.05, "#ffc93a"); feuer(c, pts.slice(0, 13), r * 0.17, t, "#fff6b8"); });
    pts.forEach(p => { const u = p.age / DAUER, i = p.id / 7; if (p.id % 7 === 0 && u < 1) mal(c, p.k * (1 - u) * 2.4, () => blatt(c, p.x, p.y + (i % 2 ? 0.75 : -0.7) * r + u * r * 0.5, r * 0.4 * (1 - u * 0.4), i * 2.3 + u * 5, LAUB[i % 4], r * 0.18)); });
  },
}];
