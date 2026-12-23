// Bauteile des Phönix: Federn, Flügel, Schweif, Hals, Kopf. Alles schaut nach rechts, Flügel zeigt nach rechts (links: spiegeln).
import { INK, L, TAU, at, blit, ell, inside, layer, mix, poly, rohr, shape, strich, COL } from "../kit.js";

/** Gefieder je Schütze: Rubin, Feuer, Gold oder Saphir, Türkis, Gold */
export const gefieder = s => (s.i
  ? { k: "b", tief: "#3a2bb8", tiefH: "#6a5cff", mitte: "#118fe8", mitteH: "#4fd0ff", hell: "#ffd23d", hellH: "#fff6bf", leib: "#1b7fe0", leibH: "#5cc9ff", leibD: "#2a46b8", auge: "#ff5fa8" }
  : { k: "a", tief: "#b3123f", tiefH: "#ef3350", mitte: "#ff5a1c", mitteH: "#ff9a35", hell: "#ffc727", hellH: "#fff3b0", leib: "#f0381f", leibH: "#ff8038", leibD: "#ad1638", auge: "#23c7d9" });

/** Feder, 200 lang nach rechts, mit Flammenspitze; art: tief, mitte, hell */
const feder = (P, art) => layer("phx-feder" + P.k + art, -10, -44, 212, 44, k => {
  const w = q => { q.moveTo(0, -7); q.bezierCurveTo(50, -36, 138, -44, 200, -22); q.bezierCurveTo(176, -14, 172, -6, 190, 8); q.bezierCurveTo(166, 10, 158, 16, 160, 30); q.bezierCurveTo(100, 38, 40, 24, 0, 8); q.closePath(); };
  shape(k, w, P[art], null);
  inside(k, w, () => {
    k.fillStyle = P[art + "H"]; k.beginPath(); k.moveTo(0, -14); k.bezierCurveTo(60, -50, 150, -50, 204, -26); k.bezierCurveTo(140, -22, 60, -12, 0, 0); k.fill();
    if (art !== "hell") { k.fillStyle = art === "tief" ? P.mitteH : P.hell; k.beginPath(); k.moveTo(134, 0); k.bezierCurveTo(150, -26, 180, -30, 210, -30); k.lineTo(210, 40); k.lineTo(150, 40); k.bezierCurveTo(158, 20, 134, 12, 134, 0); k.fill(); }
  });
  k.beginPath(); k.moveTo(20, 0); k.quadraticCurveTo(80, -8, 132, -2); strich(k, 4, "rgba(20,10,40,.35)");
  shape(k, w, null, INK, 6);
});

/** Flügel ab Schulter 0,0. auf: -1 Abschlag bis 1 hoch; zu: 0 offen, 1 angelegt; g: Größe */
export function fluegel(c, P, { auf = 0, zu = 0, g = 1, t = 0 }) {
  const w1 = mix(-0.5 - auf * 0.5, 0.5, zu), w2 = mix(-0.1 - auf * 0.6, 1.75, zu), spitze = mix(-0.16 - auf * 0.55, 1.75, zu), innen = mix(1.75 - auf * 0.25, 1.5, zu), l1 = 108 * g, l2 = 146 * g * (1 - zu * 0.4);
  const E = [Math.cos(w1) * l1, Math.sin(w1) * l1], H = [E[0] + Math.cos(w2) * l2, E[1] + Math.sin(w2) * l2];
  const ort = q => (q < 0.42 ? [E[0] * q / 0.42, E[1] * q / 0.42] : [mix(E[0], H[0], (q - 0.42) / 0.58), mix(E[1], H[1], (q - 0.42) / 0.58)]);
  const reihe = (art, n, q0, q1, la, lb, br) => {
    const f = feder(P, art);
    for (let j = n - 1; j >= 0; j--) {
      const u = j / (n - 1), [x, y] = ort(mix(q0, q1, Math.min(1, u * 1.35))), a = mix(innen, spitze, u ** 0.8) + Math.sin(t * 9 - u * 4) * 0.035, l = mix(la, lb, u ** 0.7) * g / 200;
      at(c, x, y, a, l, () => blit(c, f), mix(l, g, 0.45) * br);
    }
  };
  reihe("tief", 12, 0.1, 1, 128, 268, 1); reihe("mitte", 9, 0.08, 0.98, 88, 168, 0.95); reihe("hell", 7, 0.1, 0.96, 52, 92, 0.75);
  rohr(c, k => { k.moveTo(0, 0); k.quadraticCurveTo(E[0], E[1], H[0], H[1]); }, 22 * g, P.leib);
  c.beginPath(); c.moveTo(4, -5 * g); c.quadraticCurveTo(E[0], E[1] - 6 * g, H[0], H[1] - 4 * g); strich(c, 7 * g, P.leibH);
}

/** Schweiffeder von 0,0 über den Bogenpunkt zum Ende, mit Augentropfen */
export function schweif(c, P, l) {
  for (const [cx, cy, ex, ey, b, art] of l) {
    const d = Math.hypot(ex - cx, ey - cy) || 1, nx = -(ey - cy) / d, ny = (ex - cx) / d;
    shape(c, k => { k.moveTo(0, -b * 0.3); k.quadraticCurveTo(cx + nx * b, cy + ny * b, ex + nx * b * 0.3, ey + ny * b * 0.3); k.lineTo(ex - nx * b * 0.3, ey - ny * b * 0.3); k.quadraticCurveTo(cx - nx * b, cy - ny * b, 0, b * 0.3); k.closePath(); }, P[art], INK, L);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(cx, cy, ex, ey); strich(c, b * 0.3, P[art + "H"]);
    at(c, ex, ey, Math.atan2(ey - cy, ex - cx), b / 30, () => blit(c, layer("phx-auge" + P.k + art, -40, -44, 92, 44, k => {
      shape(k, q => { q.moveTo(-32, 0); q.bezierCurveTo(-10, -44, 40, -40, 84, -4); q.bezierCurveTo(40, 40, -10, 42, -32, 0); }, P[art], INK, 6);
      shape(k, ell(16, 0, 25, 21), P.hell, INK, 4); shape(k, ell(20, 0, 13, 12), P.auge, INK, 4); shape(k, ell(24, -4, 4), "#fff", null);
    })));
  }
}

/** Hals als Schlauch entlang einer Bezierkurve */
export function hals(c, P, p, b0, b1) {
  const li = [], re = [], n = 12, mi = [];
  for (let k = 0; k <= n; k++) {
    const q = k / n, r = 1 - q, f = i => p[0][i] * r ** 3 + 3 * p[1][i] * r * r * q + 3 * p[2][i] * r * q * q + p[3][i] * q ** 3, g = i => (p[1][i] - p[0][i]) * r * r + 2 * (p[2][i] - p[1][i]) * r * q + (p[3][i] - p[2][i]) * q * q;
    const x = f(0), y = f(1), dx = g(0), dy = g(1), d = Math.hypot(dx, dy) || 1, w = mix(b0, b1, Math.sqrt(q)); li.push([x + dy / d * w, y - dx / d * w]); re.push([x - dy / d * w, y + dx / d * w]); mi.push([x, y]);
  }
  shape(c, poly([...li, ...[...re].reverse()]), P.leib, INK, L + 1);
  c.beginPath(); li.forEach(([x, y], k) => { const a = mix(x, mi[k][0], 0.45), b = mix(y, mi[k][1], 0.45); if (k) c.lineTo(a, b); else c.moveTo(a, b); }); strich(c, b1 * 0.5, P.leibH);
}

/** Leib von vorn: Tropfen mit Brustfedern, Mitte 0,0, etwa 130 hoch */
export const leib = (c, P) => blit(c, layer("phx-leib" + P.k, -70, -90, 70, 100, k => {
  const w = q => { q.moveTo(0, -80); q.bezierCurveTo(54, -78, 66, -20, 52, 24); q.quadraticCurveTo(36, 72, 0, 92); q.quadraticCurveTo(-36, 72, -52, 24); q.bezierCurveTo(-66, -20, -54, -78, 0, -80); };
  shape(k, w, P.leib, null);
  inside(k, w, () => {
    k.fillStyle = P.leibD; k.beginPath(); k.ellipse(0, 88, 70, 46, 0, 0, TAU); k.fill();
    for (const [y, n, col] of [[34, 3, P.mitteH], [6, 4, P.hell], [-24, 3, P.hellH]]) for (let j = 0; j < n; j++) shape(k, q => { const x = (j - (n - 1) / 2) * 27; q.moveTo(x - 15, y - 20); q.lineTo(x + 15, y - 20); q.quadraticCurveTo(x + 15, y + 6, x, y + 20); q.quadraticCurveTo(x - 15, y + 6, x - 15, y - 20); }, col, INK, 3.5);
  });
  shape(k, w, null, INK, L + 1);
}));

/** Kopf im Profil nach rechts, Mitte 0,0, Halbmesser 38; Federkrone weht nach hinten; froh: Auge lacht */
export function kopf(c, P, t = 0, froh = false) {
  for (const [w, l, art] of [[3.62, 78, "tief"], [3.95, 104, "mitte"], [4.28, 112, "hell"], [4.62, 96, "mitte"], [4.98, 68, "hell"]]) at(c, Math.cos(w) * 22, Math.sin(w) * 22, w + Math.sin(t * 8 + w * 3) * 0.06, l / 200, () => blit(c, feder(P, art)), 0.55);
  blit(c, layer("phx-kopf" + P.k + froh, -56, -56, 104, 56, k => {
    shape(k, q => { q.moveTo(24, -20); q.bezierCurveTo(58, -26, 92, -10, 96, 26); q.bezierCurveTo(78, 10, 58, 16, 26, 20); q.closePath(); }, P.hell, INK, L + 1);
    k.beginPath(); k.moveTo(40, -14); k.quadraticCurveTo(66, -14, 82, 2); strich(k, 5, P.hellH); k.beginPath(); k.moveTo(30, 6); k.quadraticCurveTo(52, 0, 70, 7); strich(k, 4, INK);
    shape(k, ell(0, 0, 40, 37), P.leib, INK, L + 1);
    inside(k, ell(0, 0, 37, 34), () => { k.fillStyle = P.leibH; k.beginPath(); k.ellipse(-4, -28, 34, 14, 0, 0, TAU); k.fill(); k.fillStyle = P.leibD; k.beginPath(); k.ellipse(-8, 36, 40, 14, 0, 0, TAU); k.fill(); });
    shape(k, q => { q.moveTo(32, -6); q.quadraticCurveTo(18, -30, -4, -24); q.quadraticCurveTo(-18, -18, -26, -4); q.quadraticCurveTo(-14, -4, -8, 8); q.quadraticCurveTo(12, 20, 32, 6); q.closePath(); }, P.hellH, INK, 4);
    if (froh) { k.beginPath(); k.arc(9, 0, 10, Math.PI * 0.05, Math.PI * 0.95); strich(k, 6, INK); }
    else { shape(k, ell(8, -3, 13, 14), INK, null); shape(k, ell(12, -8, 5.5), "#fff", null); shape(k, ell(4, 4, 2.6), "#fff", null); k.beginPath(); k.moveTo(-8, -10); k.lineTo(-20, -18); k.moveTo(-3, -16); k.lineTo(-11, -27); strich(k, 4.5, INK); }
  }));
}
/** Krallenfuß, umgreift etwas unter 0,0 */
export const kralle = (c, P, r) => { for (const f of [-1, 0, 1]) rohr(c, k => { k.moveTo(f * 8, -r - 18); k.quadraticCurveTo(f * r * 0.95, -r - 4, f * r * 0.85, -r * 0.35); }, 9, P.hell); };
/** Krone aus Gold und Flammen, Fuß bei 0,0, etwa 100 breit */
export const krone = (c, P) => blit(c, layer("phx-krone" + P.k, -66, -92, 66, 20, k => {
  const w = q => { q.moveTo(-46, 6); q.bezierCurveTo(-64, -20, -60, -40, -50, -58); q.quadraticCurveTo(-42, -34, -26, -36); q.quadraticCurveTo(-24, -66, 0, -84); q.quadraticCurveTo(24, -66, 26, -36); q.quadraticCurveTo(42, -34, 50, -58); q.bezierCurveTo(60, -40, 64, -20, 46, 6); q.quadraticCurveTo(0, 18, -46, 6); };
  shape(k, w, P.hell, INK, 6); shape(k, q => { q.moveTo(-14, -20); q.quadraticCurveTo(-14, -46, 0, -62); q.quadraticCurveTo(14, -46, 14, -20); q.closePath(); }, P.hellH, null);
  shape(k, q => { q.moveTo(-50, -14); q.quadraticCurveTo(0, 0, 50, -14); q.lineTo(46, 6); q.quadraticCurveTo(0, 18, -46, 6); q.closePath(); }, P.leib, INK, 5); for (const x of [-28, 0, 28]) shape(k, ell(x, 1 - Math.abs(x) * 0.1, 6), x ? "#fff" : P.auge, INK, 3);
}));
/** Funken, die aufsteigen */
export const funken = (s, a, w, n, P, rand) => { if (a.calm) return; for (let i = 0; i < n; i++) a.P({ type: "dot", ...w(), vx: rand(-70, 70), vy: rand(-240, -70), life: rand(0.4, 0.8), size: rand(3, 7), col: i % 2 ? P.hell : P.mitteH }); };
