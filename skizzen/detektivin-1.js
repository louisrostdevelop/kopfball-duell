// Frida Fährte: Detektivin mit Schlapphut, hochgeschlagenem Kragen und Riesenlupe.
// Gag: Die Lupe vergrößert immer das, was sie gerade fühlt (Auge, Grinsen, Träne, Zornesblick).
// Lokales System: Ursprung Kopfmitte, +x = Blickrichtung, Einheit = r. Keine Abhängigkeiten, kein Zufall.
export const FARBEN = { ink: "#0a1230", haut: "#ffd9b8", haar: "#e8551f", hut: "#1f7d92", band: "#ffc531", gold: "#ffc531", iris: "#37c46b" };
const INK = FARBEN.ink, TAU = Math.PI * 2;

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), k = v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
  return `rgb(${k(n >> 16 & 255)},${k(n >> 8 & 255)},${k(n & 255)})`;
}
const P = d => c => { c.beginPath(); for (const [k, ...v] of d) k === "M" ? c.moveTo(...v) : k === "L" ? c.lineTo(...v) : k === "Q" ? c.quadraticCurveTo(...v) : k === "C" ? c.bezierCurveTo(...v) : c.closePath(); };
const E = (x, y, a, b = a, w = 0) => c => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const fill = (c, p, col) => { p(c); c.fillStyle = col; c.fill(); };
const line = (c, p, lw, col = INK) => { p(c); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
const teil = (c, p, col, lw) => { fill(c, p, col); line(c, p, lw); };
const rand = (c, p, lw) => line(c, p, lw * 2.9, "#fff");
const innen = (c, p, fn) => { c.save(); p(c); c.clip(); fn(); c.restore(); };
const lin = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

// ---------- Formen ----------
const HAAR = P([["M", -0.8, -0.75], ["C", -1.3, -0.45, -1.2, 0.2, -1.12, 0.42], ["C", -1.12, 0.66, -1.34, 0.72, -1.52, 0.52], ["C", -1.56, 1.0, -1.05, 1.16, -0.62, 0.84], ["L", 0.72, 0.8], ["C", 1.16, 0.6, 1.2, -0.2, 0.86, -0.72], ["Z"]]);
const STRAEHNE = P([["M", -0.99, -0.62], ["C", -1.15, -0.2, -1.13, 0.28, -1.09, 0.62], ["L", -0.99, 0.62], ["C", -0.86, 0.44, -0.72, 0.18, -0.66, -0.1], ["C", -0.5, -0.26, -0.24, -0.34, 0.1, -0.42], ["L", 0.1, -0.7], ["Z"]]);
const KRAGEN = [
  P([["M", -0.02, 1.17], ["C", -0.5, 1.22, -0.92, 1.05, -1.12, 0.78], ["L", -1.36, 0.16], ["L", -0.98, 0.36], ["C", -0.86, 0.72, -0.5, 0.98, -0.02, 1.17], ["Z"]]),
  P([["M", -0.02, 1.17], ["C", 0.5, 1.22, 0.9, 1.05, 1.08, 0.8], ["L", 1.24, 0.24], ["L", 0.95, 0.44], ["C", 0.82, 0.76, 0.46, 0.98, -0.02, 1.17], ["Z"]]),
];
const KREMPE = P([["M", -1.5, -0.74], ["C", -1.1, -0.98, 1.0, -0.96, 1.48, -0.62], ["C", 1.62, -0.5, 1.5, -0.38, 1.3, -0.38], ["C", 0.7, -0.3, -0.5, -0.24, -1.2, -0.48], ["C", -1.5, -0.56, -1.62, -0.66, -1.5, -0.74], ["Z"]]);
const KRONE = P([["M", -0.8, -0.66], ["C", -0.86, -1.15, -0.8, -1.62, -0.5, -1.74], ["C", -0.26, -1.84, -0.12, -1.6, 0.08, -1.6], ["C", 0.28, -1.6, 0.4, -1.78, 0.58, -1.62], ["C", 0.82, -1.42, 0.84, -0.96, 0.84, -0.64], ["C", 0.4, -0.52, -0.4, -0.52, -0.8, -0.66], ["Z"]]);
const BAND = P([["M", -0.95, -1.16], ["C", -0.4, -1.02, 0.4, -1.02, 0.95, -1.12], ["L", 0.95, -0.5], ["L", -0.95, -0.5], ["Z"]]);

function hut(c, lw, o, nurRand) {
  const H = o.hut || {}, m = o.mood || "";
  c.save(); c.translate(H.x || 0, (H.y || 0) - 0.1 + (m === "sad" ? 0.06 : m === "happy" ? -0.05 : 0)); c.scale(0.93, 1); c.rotate((H.rot || 0) + (m === "angry" ? 0.15 : m === "happy" ? -0.1 : 0.05));
  if (nurRand) { rand(c, KRONE, lw); rand(c, KREMPE, lw); c.restore(); return; }
  teil(c, KRONE, lin(c, -1.7, -0.6, shade(FARBEN.hut, 0.25), FARBEN.hut), lw);
  innen(c, KRONE, () => {
    fill(c, P([["M", -0.5, -1.7], ["C", -0.1, -1.36, -0.1, -1.1, -0.5, -0.5], ["L", -1, -0.5], ["L", -1, -1.7], ["Z"]]), "rgba(10,18,48,.24)");   // Schattenseite, Kniff
    line(c, P([["M", 0.08, -1.58], ["Q", 0.02, -1.44, 0.1, -1.3]]), lw * 0.8);
    line(c, P([["M", 0.5, -1.5], ["Q", 0.64, -1.4, 0.68, -1.22]]), lw * 0.9, "rgba(255,255,255,.6)");
    fill(c, BAND, FARBEN.band); innen(c, BAND, () => fill(c, P([["M", -1, -1.2], ["L", -0.36, -1.2], ["L", -0.42, -0.5], ["L", -1, -0.5], ["Z"]]), "rgba(190,80,0,.4)")); line(c, BAND, lw * 0.8);
  });
  line(c, KRONE, lw);
  teil(c, KREMPE, lin(c, -0.95, -0.35, shade(FARBEN.hut, 0.14), shade(FARBEN.hut, -0.22)), lw);
  line(c, P([["M", -1.36, -0.72], ["C", -0.9, -0.52, 0.7, -0.5, 1.36, -0.56]]), lw * 0.6, shade(FARBEN.hut, 0.5));
  c.restore();
}

// ---------- Augen, Mund ----------
function auge(c, x, y, s, lw, o, gross) {
  const m = o.mood || "", zu = o.blink;
  const px = o.look ? o.look[0] : 0.3, py = o.look ? o.look[1] : m === "sad" ? 0.24 : 0.04;
  const A = E(x, y, s * 0.88, s);
  if (zu || (m === "happy" && !o.offen)) { line(c, c2 => { c2.beginPath(); zu ? c2.arc(x, y - s * 0.3, s * 0.85, 0.35, Math.PI - 0.35) : c2.arc(x, y + s * 0.35, s * 0.75, Math.PI * 1.1, Math.PI * 1.9); }, lw * (gross ? 1.2 : 0.95));
    if (zu) for (const a of gross ? [0.55, 1.1, 1.75, 2.4] : [0.6]) line(c, P([["M", x + Math.cos(a) * s * 0.85, y - s * 0.3 + Math.sin(a) * s * 0.85], ["L", x + Math.cos(a) * s * 1.13, y - s * 0.3 + Math.sin(a) * s * 1.13]]), lw * 0.9);
    return;
  }
  fill(c, A, "#fff");
  innen(c, A, () => {
    const ix = x + px * s, iy = y + py * s;
    fill(c, E(x, y - s * 0.9, s * 1.1, s * 0.45), "rgba(10,18,48,.14)");
    if (gross) {
      fill(c, E(ix, iy, s * 0.62), INK); fill(c, E(ix, iy, s * 0.52), m === "angry" ? "#ff8a1f" : FARBEN.iris);
      fill(c, E(ix, iy + s * 0.2, s * 0.38, s * 0.26), m === "angry" ? "#ffd23f" : "#a8f08a");
      fill(c, E(ix, iy, s * (m === "angry" ? 0.22 : 0.31)), INK);
      fill(c, E(ix - s * 0.2, iy - s * 0.24, s * 0.17), "#fff"); fill(c, E(ix + s * 0.22, iy + s * 0.2, s * 0.08), "#fff");
    } else { fill(c, E(ix, iy, s * 0.5), INK); fill(c, E(ix - s * 0.15, iy - s * 0.2, s * 0.17), "#fff"); }
    if (m === "sad" && gross) { fill(c, P([["M", x - s, y + s * 0.5], ["Q", x - s * 0.5, y + s * 0.38, x, y + s * 0.52], ["Q", x + s * 0.5, y + s * 0.66, x + s, y + s * 0.5], ["L", x + s, y + s * 1.1], ["L", x - s, y + s * 1.1], ["Z"]]), "#6fd0ff"); line(c, P([["M", x - s, y + s * 0.5], ["Q", x - s * 0.5, y + s * 0.38, x, y + s * 0.52], ["Q", x + s * 0.5, y + s * 0.66, x + s, y + s * 0.5]]), lw * 0.5, "#e9fbff"); }
    // Lid
    const [l0, l1] = m === "angry" ? [0.2, 0.78] : m === "sad" ? [0.66, 0.24] : gross ? [0.24, 0.2] : [0.62, 0.56];
    const L = P([["M", x - s * 1.1, y - s * 1.2], ["L", x + s * 1.1, y - s * 1.2], ["L", x + s * 1.1, y - s + s * l1], ["L", x - s * 1.1, y - s + s * l0], ["Z"]]);
    teil(c, L, shade(FARBEN.haut, -0.13), lw * 0.95);
  });
  line(c, A, lw * 0.7);
  if (gross) for (const [a, l] of [[-2.55, 0.26], [-2.1, 0.24], [-0.62, 0.3]]) if (m !== "angry" || a > -1) line(c, P([["M", x + Math.cos(a) * s * 0.92, y + Math.sin(a) * s], ["L", x + Math.cos(a) * s * (0.96 + l), y + Math.sin(a) * s * (1.02 + l)]]), lw * 1.05);
}
function mund(c, x, y, k, lw, m, gross) {
  if (m === "happy") {
    const M = P([["M", x - 0.32 * k, y - 0.1 * k], ["Q", x, y - 0.02 * k, x + 0.32 * k, y - 0.1 * k], ["C", x + 0.3 * k, y + 0.3 * k, x - 0.3 * k, y + 0.3 * k, x - 0.32 * k, y - 0.1 * k], ["Z"]]);
    fill(c, M, "#7a1f2b");
    innen(c, M, () => {
      fill(c, E(x + 0.03 * k, y + 0.22 * k, 0.17 * k, 0.1 * k), "#ff6f86");
      const Z = P([["M", x - 0.4 * k, y - 0.16 * k], ["L", x + 0.4 * k, y - 0.16 * k], ["L", x + 0.4 * k, y + 0.035 * k], ["Q", x, y + 0.1 * k, x - 0.4 * k, y + 0.035 * k], ["Z"]]);
      teil(c, Z, "#fff", lw * 0.55);
      if (gross) for (const q of [-0.19, 0.17]) line(c, P([["M", x + q * k, y - 0.1 * k], ["L", x + q * k, y + 0.07 * k]]), lw * 0.45);
      fill(c, P([["M", x - 0.035 * k, y - 0.12 * k], ["L", x + 0.035 * k, y - 0.12 * k], ["L", x + 0.03 * k, y + 0.085 * k], ["L", x - 0.03 * k, y + 0.085 * k], ["Z"]]), INK);   // Zahnlücke
    });
    line(c, M, lw * 0.85);
  } else if (m === "sad") line(c, P([["M", x - 0.17 * k, y + 0.1 * k], ["Q", x - 0.08 * k, y - 0.04 * k, x, y + 0.03 * k], ["Q", x + 0.08 * k, y + 0.08 * k, x + 0.15 * k, y + 0.02 * k]]), lw);
  else if (m === "angry") {
    const M = P([["M", x - 0.24 * k, y - 0.04 * k], ["Q", x, y - 0.1 * k, x + 0.2 * k, y - 0.06 * k], ["L", x + 0.18 * k, y + 0.12 * k], ["Q", x, y + 0.07 * k, x - 0.24 * k, y + 0.14 * k], ["Z"]]);
    teil(c, M, "#fff", lw * 0.85); line(c, P([["M", x - 0.23 * k, y + 0.045 * k], ["L", x + 0.19 * k, y + 0.025 * k], ["M", x - 0.09 * k, y - 0.06 * k], ["L", x - 0.09 * k, y + 0.1 * k], ["M", x + 0.06 * k, y - 0.06 * k], ["L", x + 0.06 * k, y + 0.09 * k]]), lw * 0.45);
  } else line(c, P([["M", x - 0.2 * k, y + 0.02 * k], ["Q", x - 0.02 * k, y + 0.12 * k, x + 0.14 * k, y - 0.03 * k], ["L", x + 0.19 * k, y - 0.08 * k]]), lw);
}
const LUPE = { "": [0.6, 0.04, 0.53, 0.95], happy: [0.2, 0.6, 0.5, 0.05], sad: [0.6, 0.13, 0.52, 1.15], angry: [0.62, 0.02, 0.55, 0.8] };

/** Lupe an der Stelle (x, y) mit Radius R; w = Winkel des Griffs; zeigt = was darin groß erscheint */
export function lupe(c, x, y, R, w, lw, zeigt, nurRand) {
  const gx = Math.cos(w), gy = Math.sin(w), S = (a, b) => P([["M", x + gx * a, y + gy * a], ["L", x + gx * b, y + gy * b]]);
  c.lineCap = "round"; c.lineJoin = "round";
  // Griff
  const g0 = R + 0.05, g1 = R + 0.24, g2 = R + 0.72;
  if (nurRand) { line(c, S(g0, g2), 0.2 + lw * 4.6, "#fff"); line(c, E(x, y, R), 0.115 + lw * 4.5, "#fff"); return; }
  line(c, S(g0, g1), 0.1 + lw * 2, INK); line(c, S(g0, g1), 0.1, FARBEN.gold);
  line(c, S(g1, g2), 0.2 + lw * 2, INK); line(c, S(g1, g2), 0.2, "#a5342b");
  line(c, P([["M", x + gx * (g1 + 0.03) - gy * -0.05, y + gy * (g1 + 0.03) - gx * 0.05], ["L", x + gx * (g2 - 0.06) + gy * 0.05, y + gy * (g2 - 0.06) - gx * 0.05]]), 0.05, "#ff8d73");
  // Glas
  fill(c, E(x, y, R), "#dff6ff");
  innen(c, E(x, y, R), () => {
    if (zeigt) zeigt();
    const s = c.createRadialGradient(x, y, R * 0.6, x, y, R); s.addColorStop(0, "rgba(120,215,255,0)"); s.addColorStop(1, "rgba(60,170,230,.5)"); fill(c, E(x, y, R), s);
    line(c, k => { k.beginPath(); k.arc(x, y, R * 0.8, -2.75, -2.05); }, 0.075, "rgba(255,255,255,.95)");
    line(c, k => { k.beginPath(); k.arc(x, y, R * 0.8, -1.87, -1.79); }, 0.075, "rgba(255,255,255,.95)");
  });
  line(c, E(x, y, R), 0.115 + lw * 1.35, INK); line(c, E(x, y, R), 0.115 - lw * 0.15, FARBEN.gold);
  line(c, k => { k.beginPath(); k.arc(x, y, R + 0.01, -2.7, -1.2); }, 0.045, "#fff3b8");
}

/** Kopf. o: { dir, mood: "" | happy | sad | angry, blink, t, frozen; für Szenen: lupe:[x,y,R,w]|null, hut:{x,y,rot}, look:[x,y] } */
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, dir = o.dir || 1, lw = Math.max(1.9, r * 0.085) / r, m = o.mood || "", t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = "round"; c.lineCap = "round";
  // hinten: Bob mit Außenwelle
  const L = o.lupe === null ? null : o.lupe || LUPE[m].map((v, i) => v + (i === 1 ? Math.sin(t * 3) * 0.02 : 0));
  rand(c, HAAR, lw); rand(c, KRAGEN[0], lw); rand(c, KRAGEN[1], lw); hut(c, lw, o, true); if (L) lupe(c, ...L, lw, null, true);
  fill(c, E(0, 0, 1 + lw * 1.4), "#fff");
  teil(c, HAAR, lin(c, -0.6, 1, FARBEN.haar, shade(FARBEN.haar, -0.25)), lw);
  line(c, P([["M", -1.08, -0.1], ["C", -1.04, 0.3, -1.0, 0.62, -1.2, 0.78]]), lw * 0.65, shade(FARBEN.haar, 0.45));
  // Kopf
  fill(c, E(0, 0, 1), INK);
  const g = c.createRadialGradient(-0.25, -0.2, 0.1, 0, 0, 1.05); g.addColorStop(0, shade(FARBEN.haut, 0.3)); g.addColorStop(0.7, FARBEN.haut); g.addColorStop(1, shade(FARBEN.haut, -0.2));
  fill(c, E(0, 0, 1 - lw), g);
  // Gesicht
  innen(c, E(0, 0, 1 - lw), () => {
    fill(c, P([["M", -1, -1], ["L", 1, -1], ["L", 1, 0], ["L", -1, 0], ["Z"]]), lin(c, -0.5, -0.05, "rgba(60,30,90,.38)", "rgba(60,30,90,0)"));   // Schatten der Krempe
    for (const [u, v] of [[-0.44, 0.3], [-0.3, 0.38], [-0.52, 0.42], [0.62, 0.36], [0.76, 0.28]]) fill(c, E(u, v, 0.035), "#e08a55");
    fill(c, E(-0.42, 0.34, 0.17, 0.12), "rgba(255,110,110,.32)"); fill(c, E(0.66, 0.34, 0.17, 0.12), "rgba(255,110,110,.32)");
  });
  innen(c, E(0, 0, 1 - lw), () => { fill(c, P([["M", -1.1, -1.1], ["L", 1.1, -1.1], ["L", 1.1, -0.44], ["L", -1.1, -0.44], ["Z"]]), lin(c, -1, -0.4, shade(FARBEN.haar, 0.18), FARBEN.haar)); line(c, P([["M", -0.5, -0.78], ["Q", 0, -0.98, 0.5, -0.78]]), lw * 0.7, shade(FARBEN.haar, 0.45)); });
  const ay = m === "happy" ? -0.03 : 0; auge(c, -0.25, ay, 0.24, lw, o); if (!L || m === "happy" || L[0] > 1.1) auge(c, 0.4, ay, 0.24, lw, o);
  line(c, P(L && m !== "happy" ? [["M", -0.03, 0.24], ["Q", 0.03, 0.32, -0.06, 0.33]] : m === "happy" ? [["M", 0.03, 0], ["Q", 0.12, 0.07, 0.02, 0.1]] : [["M", 0.1, 0.16], ["Q", 0.2, 0.24, 0.08, 0.28]]), lw * 0.7, shade(FARBEN.haut, -0.45));
  mund(c, m === "happy" ? 0.12 : L ? -0.14 : 0.08, m === "happy" ? 0.5 : 0.56, 1, lw, m);
  if (m === "sad" && o.t !== undefined) { const q = (t * 0.7) % 1; c.globalAlpha = 1 - q * q; teil(c, P([["M", -0.34, 0.2 + q * 0.4], ["Q", -0.22, 0.38 + q * 0.4, -0.34, 0.4 + q * 0.4], ["Q", -0.46, 0.38 + q * 0.4, -0.34, 0.2 + q * 0.4], ["Z"]]), "#6fd0ff", lw * 0.5); c.globalAlpha = 1; }
  // Strähne, Kragen, Hut
  fill(c, STRAEHNE, lin(c, -0.6, 0.6, FARBEN.haar, shade(FARBEN.haar, 0.12)));
  line(c, P([["M", -1.06, 0.62], ["L", -0.99, 0.62], ["C", -0.86, 0.44, -0.72, 0.18, -0.66, -0.1], ["C", -0.5, -0.26, -0.24, -0.34, 0.1, -0.42]]), lw * 0.9);
  const V = P([["M", 1.03, 0.4], ["C", 0.86, 0.1, 0.86, -0.12, 0.72, -0.3], ["Q", 0.5, -0.42, 0.1, -0.42], ["L", 0.3, -0.7], ["L", 0.94, -0.6], ["C", 1.1, -0.3, 1.1, 0.1, 1.03, 0.4], ["Z"]]);
  fill(c, V, lin(c, -0.6, 0.6, FARBEN.haar, shade(FARBEN.haar, 0.12))); line(c, P([["M", 1.03, 0.4], ["C", 0.86, 0.1, 0.86, -0.12, 0.72, -0.3], ["Q", 0.5, -0.42, 0.1, -0.42]]), lw * 0.9);
  line(c, P([["M", -0.9, -0.2], ["Q", -0.94, 0.1, -0.9, 0.3]]), lw * 0.6, shade(FARBEN.haar, 0.5));
  teil(c, P([["M", -0.34, 0.9], ["Q", 0, 1.06, 0.34, 0.9], ["L", 0.2, 1.17], ["L", -0.2, 1.17], ["Z"]]), FARBEN.band, lw * 0.8);   // Halstuch
  KRAGEN.forEach((K, i) => {
    teil(c, K, lin(c, 0.1, 1.2, shade(FARBEN.hut, 0.16), shade(FARBEN.hut, -0.18)), lw);
    line(c, P(i ? [["M", 1.13, 0.42], ["L", 1.0, 0.72], ["Q", 0.7, 1.02, 0.25, 1.09]] : [["M", -1.2, 0.32], ["L", -1.02, 0.7], ["Q", -0.7, 1.02, -0.28, 1.09]]), lw * 0.45, shade(FARBEN.hut, 0.5));
  });
  if (m !== "happy") line(c, P(m === "angry" ? [["M", -0.52, -0.36], ["L", 0.0, -0.2]] : m === "sad" ? [["M", -0.52, -0.22], ["Q", -0.3, -0.36, -0.04, -0.38]] : [["M", -0.52, -0.27], ["Q", -0.32, -0.42, -0.08, -0.31]]), lw * 1.3, "#8a2c12");
  hut(c, lw, o);
  // Lupe
  if (L) lupe(c, L[0], L[1], L[2], L[3], lw, () => {
    fill(c, E(L[0], L[1], L[2]), shade(FARBEN.haut, 0.1));
    if (m === "happy" && !o.offen) mund(c, L[0], L[1] - 0.07, 1.42, lw, m, true);
    else {
      if (m === "angry") line(c, P([["M", L[0] - 0.55, L[1] - 0.52], ["L", L[0] + 0.3, L[1] - 0.2]]), lw * 2.3, "#8a2c12");
      auge(c, L[0] - 0.01, L[1] + 0.03, L[2] * 0.84, lw, o, true);
    }
  });
  if (o.frozen) { c.globalAlpha = 0.5; fill(c, E(0, 0, 1 + lw), "#bdf3ff"); c.globalAlpha = 1; }
  c.restore();
}

// ---------- Szenen (k = 0..1) ----------
const wx = (a, b, q) => { const v = Math.max(0, Math.min(1, (q - a) / (b - a))); return v * v * (3 - 2 * v); };
/** Schuhabdruck: Sohle und Absatz, zeigt in Laufrichtung (+x bei a = 0) */
export function abdruck(c, x, y, s, a, col, kante = INK, lw = 0.16) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.lineJoin = "round";
  const S = P([["M", -0.25, -0.34], ["C", 0.2, -0.3, 0.5, -0.56, 0.95, -0.42], ["C", 1.3, -0.25, 1.25, 0.32, 0.9, 0.4], ["C", 0.5, 0.45, 0.2, 0.24, -0.25, 0.3], ["Z"]]);
  const F = P([["M", -0.5, -0.32], ["L", -0.78, -0.32], ["C", -1.2, -0.3, -1.2, 0.3, -0.78, 0.3], ["L", -0.5, 0.3], ["Z"]]);
  for (const p of [S, F]) { if (kante) line(c, p, lw * 2, kante); fill(c, p, col); }
  c.restore();
}
function zeitung(c, x, y, w, a, lw, loch) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = "round"; c.lineCap = "round";
  const B = 1.02 * w, H = 0.68, Z = () => { c.beginPath(); c.moveTo(-B, -H); c.lineTo(0, -H + 0.07); c.lineTo(B, -H); c.lineTo(B, H); c.lineTo(0, H + 0.07); c.lineTo(-B, H); c.closePath(); };
  const L = () => { if (loch) for (const lx of [-0.27, 0.41]) { c.moveTo(lx + 0.29, -0.2); c.ellipse(lx, -0.2, 0.29, 0.28, 0, 0, TAU); } };
  Z(); c.lineWidth = lw * 4.4; c.strokeStyle = "#fff"; c.stroke();
  Z(); L(); c.fillStyle = "#fff8e2"; c.fill("evenodd");
  c.save(); Z(); L(); c.clip("evenodd");
  c.fillStyle = "rgba(150,110,50,.2)"; c.fillRect(-B, -1, B, 2);
  c.fillStyle = INK; c.fillRect(-B + 0.12, -H + 0.09, B * 2 - 0.24, 0.13);
  c.strokeStyle = "#a59d92"; c.lineWidth = 0.05; c.beginPath(); for (const q of [0.24, 0.37, 0.5]) { c.moveTo(-B + 0.12, q); c.lineTo(-0.12, q + 0.03); } c.moveTo(0.68, 0.24); c.lineTo(B - 0.1, 0.23); c.moveTo(0.68, 0.37); c.lineTo(B - 0.1, 0.36); c.moveTo(0.68, 0.5); c.lineTo(B - 0.1, 0.49); c.stroke();
  c.fillStyle = "#ffc531"; c.fillRect(0.1, 0.2, 0.48, 0.36); abdruck(c, 0.33, 0.38, 0.17, -0.5, INK, null);
  c.restore();
  c.strokeStyle = INK; c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(0, -H + 0.07); c.lineTo(0, H + 0.07); c.stroke();
  Z(); c.lineWidth = lw; c.stroke(); if (loch) { c.beginPath(); L(); c.stroke(); }
  c.restore();
}
const lokal = (c, x, y, r, dir, fn) => { c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineCap = c.lineJoin = "round"; fn(Math.max(1.9, r * 0.085) / r); c.restore(); };

/** Meister-Animation „Inkognito“: Zeitung mit Gucklöchern, sie späht, reißt sie weg, Riesenauge, Grinsen */
export function drawMeister(c, x, y, r, k, o = {}) {
  const dir = o.dir || 1, hoch = 1 - wx(0.3, 0.46, k), weg = wx(0.58, 0.72, k), mood = k > 0.8 ? "happy" : "";
  if (k < 0.58) {
    drawKopf(c, x, y, r, { dir, lupe: null, offen: 1, mood: k > 0.36 ? "" : "", look: [Math.sin(k * 21) * 0.42, k > 0.36 ? 0.1 : 0], hut: { y: -0.12 * (1 - hoch), rot: -0.05 } });
    lokal(c, x, y, r, dir, lw => zeitung(c, 0, 0.2 + (1 - hoch) * 0.66, 1.12, 0.03, lw, hoch > 0.5));
  } else {
    lokal(c, x, y, r, dir, lw => { c.globalAlpha = 1 - wx(0.9, 1, weg); zeitung(c, -0.5 - weg * 1.6, 0.4 - Math.sin(weg * Math.PI) * 1.1, 1 - weg * 0.4, -weg * 2.4, lw, true); });
    const s = 1 + 0.45 * Math.sin(wx(0.58, 0.8, k) * Math.PI);   // Lupe schnellt auf
    drawKopf(c, x, y, r, { dir, mood, lupe: mood ? undefined : [0.62, 0.02, 0.56 * s, 0.95], look: [0.1, 0], hut: { y: -0.18 * Math.sin(wx(0.6, 0.85, k) * Math.PI) } });
  }
}
/** Tor-Reaktion „Fall gelöst“: Lupe wirbelt hoch, Hut fliegt, Lupe landet vor dem Grinsen, Stempel mit Haken */
export function drawTor(c, x, y, r, k, o = {}) {
  const dir = o.dir || 1, w = Math.sin(wx(0.08, 0.7, k) * Math.PI), hop = Math.sin(wx(0.1, 0.72, k) * Math.PI) * 0.3, st = wx(0.76, 0.86, k), Y = y - hop * r;
  const flug = k > 0.08 && k < 0.7;
  drawKopf(c, x, Y, r, { dir, mood: k < 0.08 ? "" : "happy", lupe: flug ? null : undefined, hut: { y: -0.62 * w, rot: -0.5 * w } });
  if (flug) lokal(c, x, Y, r, dir, lw => { const a = 0.95 + k * 19, lx = 1.22 + 0.12 * w, ly = 0.1 - 1.15 * w; lupe(c, lx, ly, 0.45, a, lw, null, true); lupe(c, lx, ly, 0.45, a, lw); });
  if (st > 0) { // Stempel: nicht spiegeln, damit der Haken richtig herum bleibt
    c.save(); c.translate(x - dir * r * 0.98, Y - r * 0.98); c.scale(r * (1.9 - 0.9 * st), r * (1.9 - 0.9 * st)); c.rotate(-0.22); c.globalAlpha = st; c.lineJoin = c.lineCap = "round";
    const lw = Math.max(1.9, r * 0.085) / r, Z = k => { k.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, q = i % 2 ? 0.5 : 0.59; k.lineTo(Math.cos(a) * q, Math.sin(a) * q); } k.closePath(); };
    line(c, Z, lw * 4, "#fff"); teil(c, Z, "#ff4a4f", lw); line(c, E(0, 0, 0.4), 0.035, "#ffd9d2");
    const H = P([["M", -0.2, 0.02], ["L", -0.05, 0.18], ["L", 0.23, -0.17]]); line(c, H, 0.15 + lw * 1.5); line(c, H, 0.15, "#fff");
    c.restore();
  }
}
