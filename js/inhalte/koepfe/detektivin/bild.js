// Frida Fährte: Detektivin mit Schlapphut, spitzem Kragen und Riesenlupe. Die Lupe vergrößert immer, was sie gerade fühlt:
// das Auge, das Grinsen, die Tränen, den Zorn. Super: Nadeln, Zettel und ein roter Faden.
// Lokales System der Kopfteile: Ursprung Kopfmitte, +x = Blickrichtung, Einheit = Kopfradius.
import { G, HR, INK, TAU, W, back, blit, box, clamp, drawBall, drawHead, ell, eo, inside, layer, lin, mix, poly, shade, shape, smooth, zunge } from "../../zeichnen.js";

const HUT = "#1f8a99", TIEF = "#14505c", BAND = "#ffc531", ROT = "#ff2f4e", HAUT = "#ffd9b8", HAAR = "#e8551f", BRAUE = "#8a2c12", HOLZ = "#8d4a2b", WASSER = "#5cc8ff", PAPIER = "#fff8e2";

// ---------- Werkzeug ----------
const P = d => c => { for (const [k, ...v] of d) if (k === "M") c.moveTo(...v); else if (k === "L") c.lineTo(...v); else if (k === "Q") c.quadraticCurveTo(...v); else if (k === "C") c.bezierCurveTo(...v); else c.closePath(); };
const zieh = (c, p, lw, col = INK) => { c.beginPath(); p(c); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
const male = (c, p, col) => { c.beginPath(); p(c); c.fillStyle = col; c.fill(); };
const teil = (c, p, col, lw) => { male(c, p, col); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); };
const bogen = (x, y, r, a, b) => c => c.arc(x, y, r, a, b);

// ---------- Formen des Kopfs ----------
const FRISUR = P([["M", -0.62, -0.6], ["C", -1.24, -0.5, -1.2, 0.2, -1.12, 0.42], ["C", -1.12, 0.66, -1.34, 0.72, -1.54, 0.5], ["C", -1.6, 1.0, -1.05, 1.16, -0.62, 0.84], ["L", 0.72, 0.8], ["C", 1.16, 0.6, 1.24, -0.3, 0.6, -0.6], ["Z"]]);
const SEITE = P([["M", -0.99, -0.62], ["C", -1.15, -0.2, -1.13, 0.28, -1.09, 0.62], ["L", -0.99, 0.62], ["C", -0.86, 0.44, -0.72, 0.18, -0.66, -0.1], ["C", -0.5, -0.26, -0.24, -0.34, 0.1, -0.42], ["L", 0.1, -0.7], ["Z"]]);
const SEITE_RAND = P([["M", -1.06, 0.62], ["L", -0.99, 0.62], ["C", -0.86, 0.44, -0.72, 0.18, -0.66, -0.1], ["C", -0.5, -0.26, -0.24, -0.34, 0.1, -0.42]]);
const VORN = P([["M", 1.03, 0.4], ["C", 0.86, 0.1, 0.86, -0.12, 0.72, -0.3], ["Q", 0.5, -0.42, 0.1, -0.42], ["L", 0.3, -0.7], ["L", 0.72, -0.6], ["C", 1.18, -0.34, 1.24, 0.1, 1.06, 0.44], ["Z"]]);
const KRAGEN = [
  P([["M", -0.02, 1.17], ["C", -0.5, 1.22, -0.92, 1.05, -1.12, 0.78], ["L", -1.32, 0.2], ["L", -0.96, 0.42], ["C", -0.86, 0.72, -0.5, 0.98, -0.02, 1.17], ["Z"]]),
  P([["M", -0.02, 1.17], ["C", 0.5, 1.22, 0.9, 1.05, 1.08, 0.8], ["L", 1.2, 0.26], ["L", 0.93, 0.46], ["C", 0.82, 0.76, 0.46, 0.98, -0.02, 1.17], ["Z"]]),
];
// Hut: Ursprung = Mitte der Krempe
const KREMPE = P([["M", -1.42, -0.08], ["C", -1.05, -0.3, 0.95, -0.28, 1.42, 0.06], ["C", 1.58, 0.18, 1.46, 0.31, 1.24, 0.3], ["C", 0.68, 0.37, -0.5, 0.42, -1.16, 0.17], ["C", -1.44, 0.09, -1.54, -0.01, -1.42, -0.08], ["Z"]]);
const KRONE = P([["M", -0.74, 0], ["C", -0.82, -0.42, -0.76, -0.78, -0.48, -0.9], ["C", -0.26, -0.98, -0.1, -0.78, 0.08, -0.78], ["C", 0.26, -0.78, 0.38, -0.95, 0.55, -0.81], ["C", 0.77, -0.63, 0.78, -0.26, 0.78, 0.02], ["C", 0.4, 0.13, -0.4, 0.13, -0.74, 0], ["Z"]]);
// traurig: die Krempe hängt
const HAENGT = P([["M", -1.46, 0.3], ["C", -1.15, -0.32, 1.05, -0.34, 1.46, 0.36], ["C", 1.58, 0.56, 1.42, 0.64, 1.24, 0.54], ["C", 0.75, 0.25, -0.6, 0.24, -1.2, 0.5], ["C", -1.4, 0.6, -1.58, 0.5, -1.46, 0.3], ["Z"]]);
const HUTBAND = P([["M", -0.95, -0.42], ["C", -0.4, -0.29, 0.4, -0.29, 0.95, -0.38], ["L", 0.95, 0.3], ["L", -0.95, 0.3], ["Z"]]);

const KOPFNADEL = P([["M", -0.17, -0.1], ["Q", 0, -0.03, 0.17, -0.1], ["L", 0.09, -0.24], ["L", 0.1, -0.39], ["Q", 0.2, -0.42, 0.18, -0.5], ["Q", 0, -0.57, -0.18, -0.5], ["Q", -0.2, -0.42, -0.1, -0.39], ["L", -0.09, -0.24], ["Z"]]);

/** Hut um (0, 0) im Kopfsystem; m: Stimmung, nurRand: weißer Sticker-Rand */
function hut(c, lw, klein, m = "", nurRand = false) {
  const krempe = m === "sad" ? HAENGT : KREMPE;
  if (nurRand) { zieh(c, KRONE, lw * 2.8, "#fff"); zieh(c, krempe, lw * 2.8, "#fff"); return; }
  male(c, KRONE, lin(c, -0.9, 0.1, [[0, "#3fb3bf"], [0.6, HUT], [1, "#17707e"]]));
  inside(c, KRONE, () => {
    if (!klein) male(c, P([["M", -0.46, -0.95], ["C", -0.12, -0.6, -0.14, -0.4, -0.4, 0.2], ["L", -1, 0.2], ["L", -1, -0.95], ["Z"]]), "rgba(8,40,60,.3)");
    zieh(c, P([["M", 0.08, -0.8], ["Q", 0.02, -0.66, 0.1, -0.52]]), lw * 0.85);
    if (!klein) zieh(c, P([["M", 0.46, -0.72], ["Q", 0.6, -0.64, 0.64, -0.48]]), lw * 0.9, "rgba(255,255,255,.7)");
    male(c, HUTBAND, BAND); if (!klein) male(c, box(-1, -0.45, 0.62, 0.8, 0), "rgba(190,80,0,.35)");
    zieh(c, HUTBAND, lw * 0.8);
  });
  zieh(c, KRONE, lw);
  teil(c, krempe, lin(c, -0.26, 0.36, [[0, "#34a7b4"], [0.5, HUT], [1, TIEF]]), lw);
  if (!klein) zieh(c, P(m === "sad" ? [["M", -1.3, 0.28], ["C", -0.9, -0.08, 0.85, -0.08, 1.3, 0.32]] : [["M", -1.27, -0.05], ["C", -0.85, 0.16, 0.65, 0.18, 1.27, 0.13]]), lw * 0.6, "#8fe0e4");
  // rote Stecknadel im Band
  if (klein) { teil(c, ell(-0.42, -0.36, 0.2), ROT, lw * 0.9); return; }
  c.save(); c.translate(-0.4, -0.1); c.rotate(-0.42); zieh(c, q => { q.moveTo(0, -0.1); q.lineTo(0, 0.08); }, lw * 1.1); zieh(c, q => { q.moveTo(0, -0.1); q.lineTo(0, 0.07); }, lw * 0.4, "#e8eefc");
  teil(c, KOPFNADEL, ROT, lw * 0.85); zieh(c, q => { q.moveTo(-0.06, -0.24); q.lineTo(-0.07, -0.4); }, lw * 0.55, "rgba(255,255,255,.9)"); c.restore();
}

// ---------- Augen und Münder ----------
/** kleines Auge neben der Lupe */
function auge(c, x, y, s, lw, m, zu, lx, ly, klein = false) {
  if (zu || m === "happy") { zieh(c, zu ? bogen(x, y - s * 0.4, s * 0.85, 0.35, Math.PI - 0.35) : bogen(x, y + s * 0.35, s * 0.78, Math.PI * 1.08, Math.PI * 1.92), lw * 1.05); return; }
  const A = ell(x, y, s * 0.88, s); male(c, A, "#fff");
  inside(c, A, () => {
    const ix = x + lx * s, iy = y + (m === "sad" ? 0.2 : 0.08) * s + ly * s; male(c, ell(ix, iy, s * 0.5), INK); male(c, ell(ix - s * 0.16, iy - s * 0.2, s * 0.17), "#fff");
    const [l0, l1] = m === "angry" ? [0.3, 0.85] : m === "sad" ? [0.72, 0.28] : klein ? [0.4, 0.3] : [0.7, 0.6];   // sonst: misstrauisch halb zu
    teil(c, poly([[x - s * 1.1, y - s * 1.2], [x + s * 1.1, y - s * 1.2], [x + s * 1.1, y - s + s * l1], [x - s * 1.1, y - s + s * l0]]), shade(HAUT, -0.13), lw);
  });
  zieh(c, A, lw * 0.7);
}
/** Riesenauge im Glas mit Radius R; voll: 0..1 Wasserstand */
function riesenauge(c, R, lw, m, zu, lx, ly, klein, voll, t) {
  const s = R * (klein ? 0.9 : 0.86), bose = m === "angry";
  if (zu) {
    zieh(c, bogen(0, -s * 0.35, s * 0.9, 0.3, Math.PI - 0.3), lw * 1.25);
    if (!klein) zieh(c, q => { for (const a of [0.55, 1.1, 1.75, 2.4]) { q.moveTo(Math.cos(a) * s * 0.9, -s * 0.35 + Math.sin(a) * s * 0.9); q.lineTo(Math.cos(a) * s * 1.18, -s * 0.35 + Math.sin(a) * s * 1.18); } }, lw * 0.9);
    return;
  }
  const A = ell(0, 0, s * 0.94, s); male(c, A, "#fff");
  inside(c, A, () => {
    const x = lx * s, y = (m === "sad" ? 0.08 : 0.04) * s + ly * s, i = s * (klein ? 0.68 : 0.6);
    male(c, ell(x, y, i + lw * 0.55), INK); male(c, ell(x, y, i), bose ? "#ff7a12" : "#2fbf62");
    if (!klein) {
      male(c, ell(x, y + i * 0.38, i * 0.72, i * 0.48), bose ? "#ffd23f" : "#a5f089");
      zieh(c, q => { for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + 0.2; q.moveTo(x + Math.cos(a) * i * 0.62, y + Math.sin(a) * i * 0.62); q.lineTo(x + Math.cos(a) * i * 0.88, y + Math.sin(a) * i * 0.88); } }, lw * 0.35, bose ? "#c43d00" : "#12803c");
    }
    male(c, bose ? ell(x, y, i * 0.32, i * 0.42) : ell(x, y, i * (m === "sad" ? 0.6 : 0.52)), INK);
    male(c, ell(x - i * 0.36, y - i * 0.4, i * 0.3), "#fff"); if (!klein) male(c, ell(x + i * 0.36, y + i * 0.34, i * 0.14), "#fff");
    const [l0, l1] = bose ? [0.12, 0.72] : m === "sad" ? [0.62, 0.12] : [0.24, 0.16];
    teil(c, poly([[-s * 1.1, -s * 1.3], [s * 1.1, -s * 1.3], [s * 1.1, -s + s * l1], [-s * 1.1, -s + s * l0]]), shade(HAUT, -0.12), lw);
  });
  zieh(c, A, lw * 0.75);
  if (!bose && !klein) zieh(c, q => { for (const [a, l] of [[-2.5, 0.2], [-2.05, 0.2], [-0.62, 0.22]]) { q.moveTo(Math.cos(a) * s * 0.96, Math.sin(a) * s); q.lineTo(Math.cos(a) * s * (0.98 + l), Math.sin(a) * s * (1 + l)); } }, lw);
  if (voll > 0) {   // das Wasser steigt im Glas
    const h = mix(R * 1.05, -R * 0.35, voll), w = Math.sin(t * 3.2) * 0.035;
    const welle = q => { q.moveTo(-R, h + w); q.quadraticCurveTo(-R * 0.5, h - 0.07 - w, 0, h); q.quadraticCurveTo(R * 0.5, h + 0.07 + w, R, h - w); };
    c.globalAlpha *= 0.78; male(c, q => { welle(q); q.lineTo(R, R * 1.1); q.lineTo(-R, R * 1.1); q.closePath(); }, WASSER); c.globalAlpha /= 0.78;
    zieh(c, welle, lw * 0.75, "#effcff");
    if (!klein) for (const [bx, q] of [[-0.2, 0], [0.16, 0.45], [0.02, 0.75]]) { const y = R * 0.9 - ((t * 0.35 + q) % 1) * (R * 0.9 - h); if (y > h + 0.05) zieh(c, ell(bx, y, 0.035), lw * 0.35, "#effcff"); }
  }
}
/** Riesengrinsen mit Zahnlücke, füllt das Glas */
function grinsen(c, R, lw, klein) {
  const k = R / 0.475, M = P([["M", -0.42 * k, -0.17 * k], ["Q", 0, -0.05 * k, 0.42 * k, -0.17 * k], ["C", 0.4 * k, 0.42 * k, -0.4 * k, 0.42 * k, -0.42 * k, -0.17 * k], ["Z"]]);
  if (klein) { male(c, ell(0, 0, R), HAUT); const Z = P([["M", -0.44 * k, -0.2 * k], ["L", 0.44 * k, -0.2 * k], ["C", 0.36 * k, 0.42 * k, -0.36 * k, 0.42 * k, -0.44 * k, -0.2 * k], ["Z"]]); teil(c, Z, "#fff", lw * 0.8); inside(c, Z, () => { male(c, box(-0.5 * k, 0.09 * k, k, 0.4 * k, 0), "#c22f45"); male(c, box(-0.05 * k, -0.2 * k, 0.1 * k, 0.29 * k, 0), INK); }); return; }
  male(c, M, "#7a1f2b");
  inside(c, M, () => {
    male(c, ell(0.03 * k, 0.3 * k, 0.24 * k, 0.14 * k), "#ff6f86");
    teil(c, P([["M", -0.5 * k, -0.28 * k], ["L", 0.5 * k, -0.28 * k], ["L", 0.5 * k, 0.02 * k], ["Q", 0, 0.14 * k, -0.5 * k, 0.02 * k], ["Z"]]), "#fff", lw * 0.6);
    if (!klein) zieh(c, q => { for (const x of [-0.24, 0.23]) { q.moveTo(x * k, -0.2 * k); q.lineTo(x * k, 0.09 * k); } }, lw * 0.45);
    male(c, box(-0.055 * k, -0.2 * k, 0.11 * k, 0.29 * k, 0.02), INK);   // Zahnlücke
  });
  zieh(c, M, lw * 0.95);
}
function mund(c, x, y, lw, m) {
  if (m === "happy") { const M = P([["M", x - 0.24, y - 0.06], ["Q", x, y + 0.02, x + 0.24, y - 0.06], ["C", x + 0.2, y + 0.24, x - 0.2, y + 0.24, x - 0.24, y - 0.06], ["Z"]]); teil(c, M, "#7a1f2b", lw * 0.9); } else if (m === "sad") zieh(c, P([["M", x - 0.17, y + 0.12], ["Q", x - 0.08, y - 0.06, x, y + 0.02], ["Q", x + 0.08, y + 0.08, x + 0.14, y + 0.02]]), lw * 1.1);
  else if (m === "angry") { teil(c, P([["M", x - 0.25, y - 0.05], ["Q", x, y - 0.12, x + 0.18, y - 0.08], ["L", x + 0.16, y + 0.12], ["Q", x, y + 0.07, x - 0.25, y + 0.15], ["Z"]]), "#fff", lw * 0.9); zieh(c, P([["M", x - 0.24, y + 0.05], ["L", x + 0.17, y + 0.02], ["M", x - 0.1, y - 0.07], ["L", x - 0.1, y + 0.1], ["M", x + 0.05, y - 0.07], ["L", x + 0.05, y + 0.09]]), lw * 0.45); } else zieh(c, P([["M", x - 0.2, y + 0.02], ["Q", x - 0.02, y + 0.12, x + 0.14, y - 0.03], ["L", x + 0.19, y - 0.09]]), lw * 1.05);
}

// ---------- Lupe ----------
/** Griff, Garnwicklung und Goldrand der Lupe um (0, 0) */
function fassung(c, R, w, lw, klein) {
  const x = Math.cos(w), y = Math.sin(w), S = (a, b) => q => { q.moveTo(x * a, y * a); q.lineTo(x * b, y * b); }, dick = klein ? 0.17 : 0.13, g1 = R + 0.22, g2 = R + 0.62, q0 = g1 + 0.1;
  zieh(c, S(R, g1), 0.1 + lw * 2); zieh(c, S(R, g1), 0.1, "#e59a12");
  zieh(c, S(g1, g2), 0.21 + lw * 2); zieh(c, S(g1, g2), 0.21, HOLZ);
  if (!klein) zieh(c, q => { q.moveTo(x * (g1 + 0.02) + y * 0.05, y * (g1 + 0.02) - x * 0.05); q.lineTo(x * (g2 - 0.04) + y * 0.05, y * (g2 - 0.04) - x * 0.05); }, 0.05, "#d58a5c");
  zieh(c, q => { for (const k of [0, 0.11]) { q.moveTo(x * (q0 + k) + y * 0.12, y * (q0 + k) - x * 0.12); q.lineTo(x * (q0 + k) - y * 0.12, y * (q0 + k) + x * 0.12); } }, klein ? 0.1 : 0.07, ROT);
  zieh(c, ell(0, 0, R), dick + lw * 1.35); zieh(c, ell(0, 0, R), dick - lw * 0.1, BAND);
  if (!klein) { zieh(c, bogen(0, 0, R + 0.01, -2.75, -1.25), 0.045, "#fff6c9"); zieh(c, bogen(0, 0, R + 0.02, 0.2, 1.5), 0.04, "#d98a00"); }
}
/** Lupe um (0, 0), Radius R, Griff im Winkel w; inhalt() zeichnet ins Glas, weh: wie das Garn am Griff weht; leer = durchsichtig; spiel = Fassung aus dem Zwischenbild */
function lupe(c, R, w, lw, { inhalt = null, nurRand = false, weh = 0, blitz = -1, klein = false, leer = false, spiel = false } = {}) {
  const x = Math.cos(w), y = Math.sin(w), dick = klein ? 0.17 : 0.13;
  if (nurRand) { zieh(c, q => { q.moveTo(x * R, y * R); q.lineTo(x * (R + 0.62), y * (R + 0.62)); }, 0.21 + lw * 4.4, "#fff"); zieh(c, ell(0, 0, R), dick + lw * 4.2, "#fff"); return; }
  // Glas
  if (leer) { c.globalAlpha *= 0.5; male(c, ell(0, 0, R), "#dff6ff"); c.globalAlpha /= 0.5; } else male(c, ell(0, 0, R), inhalt ? shade(HAUT, 0.12) : "#dff6ff");
  if (inhalt || !klein) inside(c, ell(0, 0, R), () => {
    inhalt?.();
    if (!klein) {
      zieh(c, bogen(0, 0, R * 0.98, 0, TAU), 0.09, "rgba(70,180,235,.35)");
      zieh(c, q => { q.arc(0, 0, R * 0.8, -2.75, -2.1); q.moveTo(Math.cos(-1.9) * R * 0.8, Math.sin(-1.9) * R * 0.8); q.arc(0, 0, R * 0.8, -1.9, -1.8); }, 0.07, "rgba(255,255,255,.95)");
      if (blitz >= 0) { const b = mix(-1.6, 1.6, blitz) * R; male(c, poly([[b, -R], [b + 0.2, -R], [b - 0.2, R], [b - 0.4, R]]), "rgba(255,255,255,.6)"); }
    }
  });
  if (spiel) {
    const g = Math.round(R * 50) / 50, a = g + 0.24, z = g + 0.85;
    c.save(); c.scale(R / g / HR, R / g / HR); blit(c, layer(`detektivin-lupe${g}-${w}${klein ? "-klein" : ""}`, -a * HR, -a * HR, z * HR, z * HR, q => { q.scale(HR, HR); q.lineCap = q.lineJoin = "round"; fassung(q, g, w, lw, klein); }, 1.3)); c.restore();
  } else fassung(c, R, w, lw, klein);
  if (klein) return;
  // loses Ende des Garns
  const q1 = R + 0.4, ex = x * q1, ey = y * q1, ende = q => { q.moveTo(ex - y * 0.1, ey + x * 0.1); q.bezierCurveTo(ex - 0.1 - weh * 0.2, ey + 0.2, ex + 0.08 - weh * 0.3, ey + 0.26, ex - 0.06 - weh * 0.42, ey + 0.42 - Math.abs(weh) * 0.14); };
  zieh(c, ende, 0.05 + lw * 1.2); zieh(c, ende, 0.055, ROT);
}
// Ort, Radius und Griffwinkel je Stimmung
const LUPE = { "": [0.6, 0.05, 0.53, 0.95], happy: [0.17, 0.52, 0.53, 0.62], sad: [0.6, 0.18, 0.54, 1.15], angry: [0.62, 0.05, 0.56, 0.8] };

// ---------- Bewegung ----------
// feld läuft in jedem Bild vor dem Zeichnen der Köpfe und kennt den Spieler, front nicht. Darum legt feld ihn hier ab, und
// front findet ihn über seine Uhr (t + Seite * 3). In Menüs und Einblendungen fehlt er: dort steht der Kopf ruhig.
const dran = [null, null];
// Bilder, in denen die Torexplosion „Inkognito“ ihre Frida zeichnet (o.lupe): dann bleibt die eigene Torreaktion weg, eine Pointe reicht
let inkognito = 0;
// So lange läuft p.moodT nach einem Tor; FLOTT: die Uhr startet in Zeitlupe, nach 1,6 s kommt schon die Wiederholung
const TOR = 3, FLOTT = 1.55;
/** Lage der Teile: Tempo, Fall, Zeit seit dem Tor und daraus Hut und Lupe */
function lage(o, dir) {
  if (o.lupe !== undefined) inkognito = 4;
  const t = o.t || 0, n = dran.find(q => q && q.uhr === o.t && q.p.dir === dir), p = n?.p, zieht = !!n?.zieht, m = o.mood || (o.effort || zieht ? "angry" : "");
  const k = n && n.tor && !inkognito && p.moodT <= TOR && p.mood === m ? (TOR - p.moodT) * FLOTT : -1, ruhig = !n || n.calm;
  const lauf = p ? clamp(p.vx * dir / 380, -1, 1) : 0, fall = p && !p.onG ? clamp(p.vy / 800, -1, 1) : 0, schritt = p && p.onG && !ruhig ? Math.abs(Math.sin(t * 15)) * Math.abs(lauf) : 0;
  const L = { m, t, k, p, zieht, spiel: !!n, ruhig, lauf, fall, lupe: [...LUPE[m]], hut: [0, -0.72, 0.05, 1], glas: m, voll: m === "sad" ? 0.6 : 0, blitz: -1, weh: lauf * 0.9 + (o.t && !ruhig ? Math.sin(t * 2.4) * 0.12 : 0) };
  if (m === "angry") L.hut = [0.05, -0.62, 0.15, 1]; else if (m === "sad") L.hut = [-0.02, -0.7, 0.03, 0.9]; else if (m === "happy") L.hut = [-0.04, -0.8, -0.1, 1];
  L.hut[1] -= Math.max(0, fall) * 0.2 + schritt * 0.05; L.hut[2] -= lauf * 0.05 + Math.max(0, fall) * 0.12;
  L.lupe[1] += schritt * 0.05 - fall * 0.06 + (o.t && !ruhig ? Math.sin(t * 2.2) * 0.015 : 0); L.lupe[0] -= lauf * 0.05;
  if (o.t && !ruhig && !m) { const g = (t * 0.27) % 1; if (g < 0.14) L.blitz = g / 0.14; }
  if (zieht) { const u = ruhig ? 0 : ruckler(n.ruck); L.lupe[2] *= 1.1 + u * 0.22; L.hut[1] -= u * 0.3; L.hut[2] -= u * 0.22; }   // sie zieht am Faden, das Riesenauge verfolgt den Ball
  if (m === "happy" && k < 0 && o.lupe === undefined) { L.lupe = [...LUPE[""]]; L.glas = ""; }   // vor dem Mund ist die Lupe nur in den Torszenen
  if (k >= 0 && !ruhig) {
    if (m === "happy") {   // Fall gelöst: der Hut hüpft hoch und schaukelt, die Lupe wirbelt vor den Mund
      const h = clamp((k - 0.05) / 0.75, 0, 1), f = Math.sin(h * Math.PI), land = k > 0.8 ? Math.max(0, 1 - (k - 0.8) / 0.2) : 0;
      if (h < 1) L.hut = [f * 0.12, -0.8 - f * 1.25, -0.1 + Math.sin(h * TAU * 1.25) * 0.36 * (1 - h * 0.6), 1]; else L.hut[3] = 1 - Math.sin(land * Math.PI) * 0.14;
      const q = clamp((k - 0.08) / 0.62, 0, 1), a = LUPE[""], b = LUPE.happy, u = smooth(q), bog = Math.sin(q * Math.PI);
      if (q < 1) { L.lupe = [mix(a[0], b[0], u) + bog * 0.95, mix(a[1], b[1], u) - bog * 0.95, b[2], a[3] + u * (b[3] - a[3] + TAU)]; L.glas = q < 0.05 ? "" : q > 0.94 ? m : "leer"; } else { const n2 = clamp((k - 0.7) / 0.3, 0, 1); L.lupe[2] *= 1 + Math.sin(n2 * Math.PI) * 0.16; }
      if (k > 1 && k < 1.25) L.blitz = (k - 1) / 0.25;
    } else if (m === "sad") { L.voll = smooth((k - 0.1) / 1.1) * 0.82; L.hut[1] += 0.06 * smooth(k / 0.4); }
  } else if (k >= 0 && m === "sad") L.voll = 0.82;
  if (o.lupe) {   // Torexplosion „Inkognito“: Lupe schnellt auf, Hut hüpft; die lachenden Augen bleiben über dem Glas
    L.lupe[2] *= o.lupe; if (m === "happy") { const g = Math.max(0, o.lupe - 1); L.lupe[1] += g * 0.5; L.auge = g * 0.24; }
  }
  if (o.hut) L.hut[1] -= o.hut;
  return L;
}
/** Stoß beim Ziehen: k läuft von 1 auf 0 */
const ruckler = k => Math.sin(clamp(k, 0, 1) ** 2 * Math.PI);
const mitHut = (c, H, fn) => { c.save(); c.translate(H[0], H[1]); c.rotate(H[2]); c.scale(0.98, H[3]); fn(); c.restore(); };
const bei = (c, x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore(); };
const kleinB = (c, r) => { const M = c.getTransform(); return r * Math.hypot(M.a, M.b) < 22; };
/** Im Kopfsystem zeichnen: fn(c, lw, klein, Lage). Im Namensband des Supers steht der große Kopf still: dort ganz aus dem Zwischenbild (name) */
function kopf(c, x, y, r, dir, lw, o, name, fn) {
  const L = lage(o, dir), klein = kleinB(c, r); if (klein) { L.lupe[2] *= 1.14; L.lupe[0] += 0.02; }
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round";
  if (!L.spiel && o.t && L.m === "angry" && r > 90) { c.scale(1 / HR, 1 / HR); blit(c, layer(`detektivin-band-${name}${dir}`, -1.75 * HR, -1.85 * HR, 2 * HR, 1.45 * HR, q => { q.scale(HR, HR); fn(q, lw / r, false, L); }, 2.6)); } else fn(c, lw / r, klein, L);
  c.restore();
}
/** Teil, das sich nicht ändert: im Spiel aus dem Zwischenbild (key), in Menüs und großen Bildern scharf gemalt; [x0, y0, x1, y1] in Kopfradien */
function fest(c, L, klein, key, [x0, y0, x1, y1], malen) {
  if (!L.spiel) { malen(c); return; }
  const l = layer(`detektivin-${key}${klein ? "-klein" : ""}`, x0 * HR, y0 * HR, x1 * HR, y1 * HR, q => { q.scale(HR, HR); malen(q); }, 1.3);
  c.save(); c.scale(1 / HR, 1 / HR); blit(c, l); c.restore();
}
const HUTMASS = [-1.75, -1.15, 1.75, 0.8], KOPFMASS = [-1.75, -1.05, 1.5, 1.4];
/** Haar und Kragenspitzen schwingen gegen die Laufrichtung */
const schwung = (c, L, fn) => { c.save(); c.transform(1, L.lauf * 0.05, -L.lauf * 0.07, 1 - L.fall * 0.05, 0, 0); fn(); c.restore(); };

// ---------- Faden, Nadeln, Zettel (Welt) ----------
const FADEN = 12;
/** Roter Garnfaden durch Punkte, Ecken rund: dunkle Kontur, Rot, gedrehte Stränge, Glanz */
function faden(c, pts, w = FADEN) {
  const n = pts.length - 1, p = q => { q.moveTo(...pts[0]); for (let i = 1; i < n; i++) q.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); q.lineTo(...pts[n]); };
  c.lineCap = c.lineJoin = "round"; zieh(c, p, w + 8); zieh(c, p, w, ROT);
  c.lineCap = "butt"; c.setLineDash([w * 0.28, w * 0.62]); zieh(c, p, w * 0.8, "#b8122f"); c.setLineDash([]); c.lineCap = "round"; zieh(c, p, w * 0.2, "#ffb3bd");
}
/** Durchhängender, nach einem Ruck schwingender Faden von A nach B; tief: Durchhang, ruck: 1..0 */
const schwing = (A, B, tief, ruck) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = (A[1] - B[1]) / L, ny = (B[0] - A[0]) / L; return Array.from({ length: 13 }, (_, i) => { const u = i / 12, b = 4 * u * (1 - u), w = Math.sin(u * 9.4 + ruck * 15) * 24 * ruck * b; return [mix(A[0], B[0], u) + nx * w, mix(A[1], B[1], u) + ny * w + tief * b]; }); };
const ZIFFER = [q => { q.moveTo(-8, -8); q.lineTo(2, -16); q.lineTo(2, 16); }, q => { q.moveTo(-10, -8); q.bezierCurveTo(-9, -21, 12, -20, 10, -6); q.quadraticCurveTo(8, 2, -11, 16); q.lineTo(12, 16); }, q => { q.moveTo(-9, -14); q.quadraticCurveTo(10, -20, 9, -8); q.quadraticCurveTo(8, 0, -2, 0); q.quadraticCurveTo(12, 0, 10, 9); q.quadraticCurveTo(6, 20, -10, 13); }];
/** Zettel mit Ziffer n (1 bis 3) um (0, 0) */
const zettel = n => layer("detektivin-zettel" + n, -44, -46, 44, 46, c => {
  const F = box(-29, -31, 58, 62, 4); zieh(c, F, 15, "#fff"); shape(c, F, n === 3 ? BAND : PAPIER, INK, 5);
  male(c, poly([[29, 14], [29, 31], [12, 31]]), n === 3 ? "#d98a00" : "#d9c9a0"); zieh(c, poly([[29, 14], [12, 14], [12, 31]]), 3); zieh(c, F, 5); zieh(c, ZIFFER[n - 1], 8);
}, 1.5);
/** Stecknadel mit der Spitze in (0, 0) */
const stecknadel = () => layer("detektivin-nadel", -24, -62, 24, 10, c => {
  zieh(c, q => { q.moveTo(0, -24); q.lineTo(0, 0); }, 9); zieh(c, q => { q.moveTo(0, -24); q.lineTo(0, 0); }, 3.5, "#e8eefc");
  const K = P([["M", -14, -20], ["Q", 0, -15, 14, -20], ["L", 8, -32], ["L", 9, -44], ["Q", 17, -47, 15, -53], ["Q", 0, -59, -15, -53], ["Q", -17, -47, -9, -44], ["L", -8, -32], ["Z"]]);
  zieh(c, K, 11, "#fff"); shape(c, K, ROT, INK, 4.5); zieh(c, q => { q.moveTo(-5, -33); q.lineTo(-6, -47); }, 3.5, "rgba(255,255,255,.85)");
}, 1.5);
/** Nadel mit der Spitze bei (x, y) */
const nadel = (c, x, y, s, rot) => bei(c, x, y, () => { c.rotate(rot); c.scale(s, s); blit(c, stecknadel()); });
/** Zettel nr um (x, y), k: 0..1 Aufploppen */
const schild = (c, nr, x, y, s, k, rot) => { if (k > 0) bei(c, x, y, () => { const q = s * mix(0.55, 1, back(k)); c.rotate(rot + (1 - k) * 0.4); c.scale(q, q); blit(c, zettel(nr)); }); };
/** Hier kommt der Ball herunter: Zielscheibe am Boden, Pfeil und großer Zettel über den Köpfen (vor den Spielern), in der Luft Ring und Zettel; rest: 1..0 bis zur Abfahrt */
function zielstelle(c, x, y, dir, k, t, a) {
  const e = Math.max(0, back(k)), boden = y > G - 90, puls = Math.sin(t * 9) * 0.5 + 0.5, oben = G - 262, hupf = puls * 12;
  c.globalAlpha = a;
  if (boden) {
    const R = (w, h) => ell(x, G + 2, w * e, h * e);
    shape(c, R(92, 21), "rgba(255,47,78,.32)", null); zieh(c, R(84 + puls * 9, 18 + puls * 2.5), 14); zieh(c, R(84 + puls * 9, 18 + puls * 2.5), 7, "#fff"); zieh(c, R(52, 11), 11); shape(c, R(52, 11), ROT, null); shape(c, R(22, 4.6), "#fff", null);
  } else { zieh(c, ell(x, y, (40 + puls * 5) * e), 15); zieh(c, ell(x, y, (40 + puls * 5) * e), 7, "#fff"); schild(c, 2, x - dir * 104, y, 1.6, k, -0.06 * dir); c.globalAlpha = 1; return; }   // in der Luft liegt Nadel 1 oft genau darüber: Zettel daneben, sonst verdeckt er den Ball
  const s = q => { const u = oben + 62 + hupf; q.moveTo(x - 13, u); q.lineTo(x + 13, u); q.lineTo(x + 13, u + 20); q.lineTo(x + 31, u + 20); q.lineTo(x, u + 52); q.lineTo(x - 31, u + 20); q.lineTo(x - 13, u + 20); q.closePath(); };
  zieh(c, s, 19, "#fff"); shape(c, s, ROT, INK, 6);
  schild(c, 2, x, oben + hupf * 0.35, 1.6, k, -0.06 * dir); c.globalAlpha = 1;
}
/** Einschlag an einer Nadel: kurze Strahlen, q: 0..1 */
function funken(c, x, y, q) {
  if (q <= 0 || q >= 1) return; const S = w => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, r0 = 34 + eo(q) * (i % 2 ? 58 : 40), l = (i % 2 ? 34 : 22) * (1 - q); w.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); w.lineTo(x + Math.cos(a) * (r0 + l), y + Math.sin(a) * (r0 + l)); } };
  c.lineCap = "round"; zieh(c, S, 17); zieh(c, S, 9, BAND);
}
/** Handschuh, der den Faden hält */
const handschuh = () => layer("detektivin-hand", -34, -32, 34, 32, c => { const H = q => { q.moveTo(-14, -13); q.quadraticCurveTo(4, -22, 17, -11); q.quadraticCurveTo(24, 2, 15, 13); q.quadraticCurveTo(2, 20, -14, 13); q.closePath(); }, M = box(-24, -15, 13, 30, 4); zieh(c, H, 14, "#fff"); zieh(c, M, 14, "#fff"); shape(c, H, "#fff", INK, 5); shape(c, M, HUT, INK, 5); zieh(c, q => { q.moveTo(15, -4); q.lineTo(3, -4); q.moveTo(15, 4); q.lineTo(4, 4); }, 3.5); }, 1.5);
/** kleiner Schlapphut für den Ball, um seine Krempenmitte */
const ballhut = () => layer("detektivin-ballhut", -46, -38, 46, 20, c => { c.scale(27, 27); hut(c, 0.15, true, "", true); hut(c, 0.15, true); }, 1.6);

/** Pfeil nach innen für die verkehrte Lupe */
const pfeil = () => layer("detektivin-pfeil", -23, -23, 24, 23, c => { c.scale(1.35, 1.35); shape(c, P([["M", -13, 0], ["L", 3, -13], ["L", 3, -5], ["L", 14, -5], ["L", 14, 5], ["L", 3, 5], ["L", 3, 13], ["Z"]]), ROT, INK, 4.5); }, 1.5);

// ---------- Szene nach dem Tor ----------
/** Beweisfoto: der Ball im Netz, um (0, 0) */
const foto = () => layer("detektivin-foto", -66, -76, 66, 76, c => {
  const F = box(-52, -60, 104, 120, 5); zieh(c, F, 17, "#fff"); shape(c, F, "#fff", INK, 6);
  const B = q => q.rect(-41, -49, 82, 76); inside(c, B, () => {
    c.fillStyle = lin(c, -49, 27, [[0, "#3a7be0"], [1, "#8fd3ff"]]); c.fillRect(-41, -49, 82, 76); c.fillStyle = "#35a857"; c.fillRect(-41, 12, 82, 20);
    zieh(c, q => { for (let i = -6; i < 8; i++) { q.moveTo(i * 14 - 24, -49); q.lineTo(i * 14 + 8, 27); q.moveTo(i * 14 + 24, -49); q.lineTo(i * 14 - 8, 27); } }, 2.4, "rgba(255,255,255,.85)");
    drawBall(c, "klassik", 2, -8, 25, 0.5, 1, null, { t: 0, vx: 0, vy: 0, hit: 9 });
  }); shape(c, B, null, INK, 4);
}, 1.5);
const fragezettel = () => layer("detektivin-frage", -44, -50, 44, 50, c => {
  const F = box(-31, -37, 62, 74, 4); zieh(c, F, 15, "#fff"); shape(c, F, PAPIER, INK, 5); zieh(c, q => { q.moveTo(-11, -12); q.bezierCurveTo(-11, -32, 15, -30, 13, -12); q.quadraticCurveTo(10, 0, 0, 2); q.lineTo(0, 9); }, 8); male(c, ell(0, 21, 5), INK);
}, 1.5);
/** Tor: das Beweisfoto fliegt aus dem Hut, die Nadel sitzt, der Faden führt zur Spürnase, Haken drauf */
function geloest(c, p, k, calm) {
  const h = p.x - p.dir * 250 < 0 || p.x - p.dir * 250 > W ? p.dir : -p.dir, a = clamp((TOR * FLOTT - k) / 0.4, 0, 1); if (calm) k = 2;
  const X = p.x + h * 172, Y = Math.min(p.y, G - 55) - 92, e = clamp((k - 0.12) / 0.42, 0, 1), n = clamp((k - 0.72) / 0.12, 0, 1), f = clamp((k - 0.84) / 0.2, 0, 1), ok = clamp((k - 1) / 0.18, 0, 1), oben = Y - 72;
  c.globalAlpha = a;
  if (f > 0) { const q = eo(f), A = [X, oben], B = [p.x + h * 46, p.y - 62]; faden(c, schwing(A, [mix(A[0], B[0], q), mix(A[1], B[1], q)], 34 * q, calm ? 0 : (1 - f) * 0.7), 9); }
  if (e > 0) { const q = eo(e); bei(c, mix(p.x, X, q), mix(p.y - HR * 1.4, Y, q) - Math.sin(e * Math.PI) * 60, () => { c.rotate(mix(h * -1.6, h * 0.08, q)); const s = 0.3 + 1.1 * back(e); c.scale(s, s); blit(c, foto()); }); }
  if (n > 0) { nadel(c, X, oben + 8 - (1 - n) * 90, 1.25, h * 0.2); if (!calm) funken(c, X, oben - 20, clamp((k - 0.84) / 0.26, 0, 1)); }
  if (ok > 0) bei(c, X + h * 50, Y + 62, () => { const s = (2 - back(ok)) * 1.35; c.scale(s, s); c.globalAlpha = a * ok; shape(c, ell(0, 0, 23), "#fff", null); shape(c, ell(0, 0, 20), "#22b35c", INK, 5); const H = q => { q.moveTo(-9, 1); q.lineTo(-2, 8); q.lineTo(10, -7); }; zieh(c, H, 6.5, "#fff"); });
}
/** Gegentor: aus der vollen Lupe schwappt ab und zu ein dicker Tropfen, die Pfütze wächst, der offene Fall trudelt zu Boden */
function ungeloest(c, p, k, calm) {
  const a = clamp((TOR * FLOTT - k) / 0.4, 0, 1); if (calm) k = 1.8; c.globalAlpha = a;
  const pf = smooth((k - 0.4) / 0.9); if (pf > 0) { shape(c, ell(p.x + p.dir * 14, G + 1, 96 * pf, 12 * pf), WASSER, INK, 4.5); shape(c, ell(p.x + p.dir * 14 - 34 * pf, G - 2, 24 * pf, 3 * pf), "#e6faff", null); }
  const h = -p.dir, q = clamp((k - 0.1) / 1.3, 0, 1), x = p.x + h * (70 + 58 * eo(q)) + Math.sin(q * 9) * 26 * (1 - q), y = mix(p.y - 95, G - 26, q * q * 0.6 + q * 0.4);
  if (k > 0.15) bei(c, x, y, () => { c.rotate(mix(Math.cos(q * 9) * 0.55, h * 0.24, q * q)); const s = Math.min(1, (k - 0.15) * 6); c.scale(s, s); blit(c, fragezettel()); });
  if (calm || k < 0.45) return;
  const st = Math.min(1, (k - 0.45) * 3) * clamp((TOR * FLOTT - 0.5 - k) * 3, 0, 1); if (st <= 0) return;
  const w = (k * 0.95) % 1, px = p.x + p.dir * (62 + 40 * w), py = p.y - 6 - 70 * w + 190 * w * w, g = 14 * st * Math.min(1, w * 6); if (py > G - 6) return;
  bei(c, px, py, () => { c.rotate(Math.atan2(-70 + 380 * w, 40 * p.dir)); shape(c, e => { e.moveTo(-g * 1.9, 0); e.quadraticCurveTo(-g * 0.2, -g, g * 0.5, -g * 0.8); e.quadraticCurveTo(g * 1.6, 0, g * 0.5, g * 0.8); e.quadraticCurveTo(-g * 0.2, g, -g * 1.9, 0); }, WASSER, INK, 4); });
}

const PAUSE = [0.3, 0.25, 0.255], LEER = () => {};
// Nadel 1 fliegt erst los, wenn das Namensband weicht; Flugzeit der Nadel
const WARTE = [0.13, 0, 0], WURF = [0.13, 0.06, 0.06];
/** Zeit seit dem Stecken und Ort der fliegenden Nadel */
function wurf(b, x, y) { const zeit = b.fxT - (b.fxDX - PAUSE[b.fxP]), q = eo((zeit - WARTE[b.fxP]) / WURF[b.fxP]); return { zeit, q, x: mix(x, b.fxTX, q), y: mix(y, b.fxTY, q) }; }
export default {
  kopf: {
    face: { eye: "slim", brow: "none", blush: false, mouth: LEER },   // Augen und Mund hängen an der Lupe: front zeichnet sie
    back(c0, d, x, y, r, dir, lw0, o) {
      kopf(c0, x, y, r, dir, lw0, o, "hinten", (c, lw, klein, L) => {
        schwung(c, L, () => fest(c, L, klein, "rand", KOPFMASS, q => { zieh(q, FRISUR, lw * 2.8, "#fff"); for (const K of KRAGEN) zieh(q, K, lw * 2.8, "#fff"); }));
        mitHut(c, L.hut, () => fest(c, L, klein, "hutrand" + (L.m === "sad"), HUTMASS, q => hut(q, lw, klein, L.m, true)));
        bei(c, L.lupe[0], L.lupe[1], () => { if (o.lupe !== 0) lupe(c, L.lupe[2], L.lupe[3], lw, { nurRand: true, klein }); });
        schwung(c, L, () => fest(c, L, klein, "haar", KOPFMASS, q => { teil(q, FRISUR, lin(q, -0.6, 1, [[0, HAAR], [1, "#a93508"]]), lw); if (!klein) zieh(q, P([["M", -1.08, -0.1], ["C", -1.04, 0.3, -1.0, 0.62, -1.22, 0.76]]), lw * 0.65, "#ff9a63"); }));
      });
    },
    front(c0, d, x, y, r, dir, lw0, o) {
      kopf(c0, x, y, r, dir, lw0, o, "vorn", (c, lw, klein, L) => {
        const { m } = L, zu = o.blink && !L.zieht, frei = L.glas === "leer" || o.lupe === 0, look = o.look, lx = look === undefined ? 0.22 : Math.cos(look) * dir * 0.27 + 0.05, ly = look === undefined ? 0 : Math.sin(look) * 0.24;
        fest(c, L, klein, "gesicht", [-1, -1, 1, 1], q => inside(q, ell(0, 0, 1 - lw), () => {
          male(q, box(-1, -1, 2, 1, 0), lin(q, -0.55, -0.05, [[0, "rgba(90,30,60,.42)"], [1, "rgba(90,30,60,0)"]]));   // Schatten der Krempe
          male(q, box(-1.1, -1.1, 2.2, 0.66, 0), HAAR); if (!klein) zieh(q, P([["M", -0.5, -0.74], ["Q", 0, -0.94, 0.5, -0.74]]), lw * 0.7, "#ff9a63");
          if (!klein) { for (const [u, v] of [[-0.44, 0.3], [-0.3, 0.38], [-0.53, 0.42], [0.62, 0.36], [0.76, 0.28]]) male(q, ell(u, v, 0.034), "#d9774a"); male(q, w => { w.ellipse(-0.42, 0.35, 0.18, 0.12, 0, 0, TAU); w.ellipse(0.66, 0.35, 0.18, 0.12, 0, 0, TAU); }, "rgba(255,100,100,.3)"); }
        }));
        const ay = m === "happy" ? -0.09 - (L.auge || 0) : 0; auge(c, klein ? -0.3 : -0.25, ay, klein ? 0.29 : 0.24, lw, m, zu, lx, ly, klein);
        if (frei || L.glas === "happy") auge(c, 0.4, ay, 0.24, lw, m, zu, lx, ly);
        if (!klein) zieh(c, P(m === "happy" ? [["M", 0.04, 0.0], ["Q", 0.13, 0.05, 0.03, 0.08]] : frei ? [["M", 0.1, 0.16], ["Q", 0.2, 0.24, 0.08, 0.28]] : [["M", -0.04, 0.22], ["Q", 0.02, 0.31, -0.08, 0.32]]), lw * 0.7, "#b06a44");
        if (L.glas !== "happy" || o.lupe === 0) mund(c, frei ? 0.1 : klein ? -0.24 : -0.17, frei ? 0.5 : 0.56, klein ? lw * 1.25 : lw, m);
        schwung(c, L, () => fest(c, L, klein, "vorn", KOPFMASS, q => {
          male(q, SEITE, lin(q, -0.6, 0.6, [[0, HAAR], [1, "#f06a34"]])); zieh(q, SEITE_RAND, lw * 0.9);
          teil(q, VORN, HAAR, lw * 0.9); if (!klein) zieh(q, P([["M", -0.9, -0.2], ["Q", -0.94, 0.1, -0.9, 0.3]]), lw * 0.6, "#ffa06c");
          teil(q, P([["M", -0.34, 0.9], ["Q", 0, 1.06, 0.34, 0.9], ["L", 0.2, 1.17], ["L", -0.2, 1.17], ["Z"]]), BAND, lw * 0.8);
          KRAGEN.forEach(K => { teil(q, K, lin(q, 0.1, 1.2, [[0, "#3fb3bf"], [0.45, HUT], [1, klein ? HUT : TIEF]]), klein ? lw * 0.6 : lw); });
        }));
        if (m !== "happy") zieh(c, P(m === "angry" ? [["M", -0.54, -0.4], ["L", -0.02, -0.19]] : m === "sad" ? [["M", -0.54, -0.2], ["Q", -0.3, -0.34, -0.06, -0.44]] : [["M", -0.52, -0.23], ["Q", -0.3, -0.33, -0.06, -0.26]]), lw * 1.5, BRAUE);
        mitHut(c, L.hut, () => fest(c, L, klein, "hut" + (L.m === "sad"), HUTMASS, q => hut(q, lw, klein, L.m)));
        const [gx, gy, R, w] = L.lupe;
        if (o.lupe !== 0) bei(c, gx, gy, () => {
          if (frei) lupe(c, R, w, lw, { nurRand: true });
          lupe(c, R, w, lw, { klein, spiel: L.spiel && L.k < 0, weh: L.weh, blitz: L.blitz, leer: frei, inhalt: frei ? null : L.glas === "happy" ? () => grinsen(c, R, lw, klein) : () => {
            riesenauge(c, R, lw, m, zu, lx, ly, klein, L.voll, L.t);
            if (m === "angry") zieh(c, P([["M", -0.55, -0.56], ["L", 0.34, -0.2]]), lw * 2.4, BRAUE); else if (m === "sad" && !klein) zieh(c, P([["M", -0.3, -0.52], ["Q", 0.1, -0.5, 0.4, -0.26]]), lw * 1.7, BRAUE);
          } });
        });
        if (m === "sad" && !L.ruhig && !klein) { const q = (L.t * 0.8) % 1; c.globalAlpha = 1 - q * q; teil(c, P([["M", -0.34, 0.2 + q * 0.4], ["Q", -0.2, 0.38 + q * 0.4, -0.34, 0.42 + q * 0.4], ["Q", -0.48, 0.38 + q * 0.4, -0.34, 0.2 + q * 0.4], ["Z"]]), WASSER, lw * 0.5); c.globalAlpha = 1; }
      });
    },
  },
  // Der Faden zwischen letzter Nadel, Ball und nächster Nadel; das Stück bis zu Fridas Hand zeichnet feld
  spur(c, o) {
    const { b, B } = o; if (!o.an) return;
    c.globalAlpha = 0.9; if (zunge(c, B, o.r * 1.15, 0.4)) { c.fillStyle = "rgba(255,248,226,.8)"; c.fill(); } c.globalAlpha = 1;
    if (b.fxP > 0) faden(c, [[b.fxBX, b.fxBY], [o.x, o.y]]);
    if (b.fxP > 2) return;
    const n = wurf(b, o.x, o.y); if (n.q > 0) faden(c, schwing([o.x, o.y], [n.x, n.y], 0, clamp(1 - (n.zeit - WARTE[b.fxP]) / 0.3, 0, 1)));
  },
  // Vor den Spielern: Lichtrand um den Ball, Ring bis zur Abfahrt, Einschlag, nächste Nadel mit Zettel und Zielstelle
  dazu(c, b, t) {
    const R = b.r + 9; shape(c, ell(b.x, b.y, R + 5), "#fff", INK, 5);
    if (b.fxP > 2) return;
    const dir = b.fxO ? -1 : 1, n = wurf(b, b.x, b.y), rest = clamp((b.fxDX - b.fxT) / PAUSE[b.fxP], 0, 1), auf = clamp((n.zeit - WARTE[b.fxP]) / 0.14, 0, 1);
    if (rest > 0) { c.lineCap = "butt"; const A = q => q.arc(b.x, b.y, R + 1, -Math.PI / 2, -Math.PI / 2 + TAU * rest); zieh(c, A, 8, BAND); }
    const calm = !!dran[b.fxO]?.calm; if (calm) t = 0;
    if (b.fxP && !calm) funken(c, b.fxBX, b.fxBY, n.zeit / 0.24);
    if (b.fxP === 1) zielstelle(c, b.fxTX, b.fxTY, dir, auf, t, 1); else if (b.fxP === 2 && n.zeit < 0.2) zielstelle(c, b.fxBX, b.fxBY, dir, 1, t, 1 - n.zeit / 0.2);
    if (b.fxP === 0) schild(c, 1, b.fxTX, b.fxTY + 78, 1.1, auf, 0.08 * dir);
    if (b.fxP === 2) { const e = Math.max(0, back(auf)); zieh(c, ell(b.fxTX, b.fxTY, 36 * e), 17); zieh(c, ell(b.fxTX, b.fxTY, 36 * e), 9, BAND); schild(c, 3, b.fxTX - dir * 78, b.fxTY - 84, 1.35, auf, 0.09 * dir); }
    if (n.q > 0) nadel(c, n.x, n.y, 1.2, (b.fxP ? -0.12 : 0.1) * dir + (1 - n.q) * dir * 0.8);
  },
  // Der Ball ist inkognito: kleiner Schlapphut, neigt sich in den Flug
  kleid(c, r, b) { c.scale(r / 24, r / 24); c.rotate(clamp((b.vx || 0) / 1600, -1, 1) * 0.35); c.translate(0, -27); c.scale(b.fxO ? -0.86 : 0.86, 0.86); blit(c, ballhut()); },
  // Verkehrt herum durch die Lupe: das Glas deckt den Blocker ganz zu, darin schrumpft er mit verdutztem Gesicht, Pfeile drücken nach innen
  wirkung(c, p, r, t) {
    const k = 1 - clamp(p.wk.t / 0.9, 0, 1), s = back(k / 0.16) * (1 - smooth((k - 0.84) / 0.16)); if (s <= 0.02) return;
    const u = 88 * mix(1.12, 0.98, smooth((k - 0.15) / 0.35)), kl = mix(1, 0.7, smooth((k - 0.14) / 0.34)) * HR * 0.92, d = p.dir, puls = Math.sin(t * 8) * 3;
    c.translate(p.x, Math.min(p.y + 12, G - 74)); c.scale(s, s); c.lineCap = c.lineJoin = "round";
    c.save(); c.scale(-d * u, u); c.rotate(mix(-0.5, 0, eo(k / 0.25)));
    lupe(c, 1, -0.62, 0.05, { nurRand: true });
    lupe(c, 1, -0.62, 0.05, { blitz: clamp((k - 0.5) / 0.25, 0, 1), inhalt: () => {
      male(c, box(-1.1, -1.1, 2.2, 2.2, 0), lin(c, -1, 1, [[0, "#e9fbff"], [1, "#9fdcf2"]]));
      c.save(); c.scale(-d / u, 1 / u);
      const f = kl / HR, y = 6;
      male(c, ell(0, y + 62 * f, 44 * f, 8 * f), "rgba(10,30,70,.25)");
      drawHead(c, p.ch, 0, y, kl, { dir: d, mood: "sad" });
      bei(c, d * 4 * f, y + 66 * f, () => { c.scale(d * f, f); teil(c, P([["M", -20, -13], ["L", 6, -13], ["Q", 11, -2, 25, -2], ["Q", 33, 4, 31, 11], ["L", -22, 11], ["Z"]]), p.i ? "#29b6d8" : "#ff7a2f", 5); });
      c.restore();
    } });
    c.restore();
    for (const a of [0, 1, 2, 3]) bei(c, 0, 0, () => { c.rotate(Math.PI / 4 + a * Math.PI / 2); c.translate(62 + puls, 0); blit(c, pfeil()); });
  },
  // Gesteckte Nadeln, gerissener Faden, Szene nach dem Tor
  feld(c, { z, p, i, t, calm }) {
    if (inkognito) inkognito--;
    const N = z.nadeln, zieht = z.an && !z.tor && N.length > 1;
    dran[i] = { uhr: t + i * 3, p, tor: z.tor, calm, zieht, ruck: z.ruck };
    const dir = i ? -1 : 1, k = (TOR - p.moodT) * FLOTT;
    if (zieht) {   // von Fridas Hand über die Nadeln, an denen der Ball schon vorbei ist
      const da = N.length - 2, u = calm ? 0 : ruckler(z.ruck), hand = [p.x + dir * (HR * 1.95 - u * 40), p.y - 8 - u * 12], w = calm ? 0 : z.ruck;
      faden(c, schwing(hand, da ? [N[1].x, N[1].y] : [z.x, z.y], (da ? 46 : 10) * (1 - u * 0.8), w * 0.8)); if (da > 1) faden(c, schwing([N[1].x, N[1].y], [N[2].x, N[2].y], 0, w));
      for (let q = 1; q <= da; q++) nadel(c, N[q].x, N[q].y, 1.2, (q === 1 ? 0.1 : -0.12) * dir);
      bei(c, ...hand, () => { c.scale(dir, 1); c.rotate(-0.35 - u * 0.4); blit(c, handschuh()); });
    }
    if (z.riss > 0 && !z.tor) {
      const e = 1 - z.riss, a = clamp(z.riss * 2.5, 0, 1); c.globalAlpha = a; for (let q = 1; q < N.length; q++) nadel(c, N[q].x, N[q].y, 1.2, (q === 1 ? 0.1 : -0.12) * dir);
      for (const Z of [N[N.length - 2], N[N.length - 1]]) if (Z) { const pts = []; for (let q = 0; q <= 12; q++) { const u = q / 12, l = mix(0.92, 0.25, eo(e)); pts.push([mix(Z.x, z.x, u * l) + Math.sin(u * 8 + e * 9) * 24 * u * e, mix(Z.y, z.y, u * l) + e * e * 150 * u + Math.cos(u * 8 + e * 9) * 16 * u * e]); } faden(c, pts); }
      if (!calm) bei(c, z.x - dir * 150 * e, z.y - 26 - 230 * e + 330 * e * e, () => { c.rotate(-dir * e * 9); if (i) c.scale(-1, 1); c.scale(1.2, 1.2); blit(c, ballhut()); });
    }
    if (z.tor && k >= 0 && p.moodT > 0 && !inkognito) { if (p.mood === "happy") geloest(c, p, k, calm); else if (p.mood === "sad") ungeloest(c, p, k, calm); }
    c.globalAlpha = 1;
  },
};
