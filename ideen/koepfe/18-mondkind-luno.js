// Mondkind Luno: Die Laune ist die Mondphase. Super: Der Ball kreist einmal um den Gegner und schießt dann aus der Umlaufbahn.
import * as K from "../kit.js";
const { INK, TAU, W, M, G, at, box, ell, glow, inside, lin, linX, poly, shape, star, strich } = K;
const L = 0.085, WEISS = 0.24, PI = Math.PI, F = 0.2, R = 1.13;                       // Kontur, Sticker-Rand, Gesichtsmitte, Mondradius (Kopfradius = 1)
const MOND = { "": ["#fff6c4", "#ffdf7a", "#eab04a"], happy: ["#fffef0", "#fff0ae", "#f7cd6a"], sad: ["#fff3c0", "#f3d680", "#c99a4c"], angry: ["#ffb45c", "#ff7a2e", "#d43d1f"] };
const NACHT = { "": ["#a596ee", "#7563c6"], happy: ["#a596ee", "#7563c6"], sad: ["#6f68cc", "#453d9c"], angry: ["#8a5cc0", "#553088"] };
const MUETZE = ["#4a63d8", "#2b3aa3", "#1a2270"], GOLD = ["#ffe98a", "#ffc02e", "#c67d14"];
const pol = (a, r, x = 0, y = 0) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
const S = (c, weiss, p, f, lw = L * 0.85, line = INK) => { if (weiss) { c.beginPath(); p(c); c.lineJoin = "round"; strich(c, WEISS, "#fff"); c.fillStyle = "#fff"; c.fill(); } else shape(c, p, f, line, lw); };
// ---------- Mond: helle Sichel mit Spitze, dahinter die kleinere dunkle Scheibe ----------
const GR = PI / 180;
// a: Winkel der Spitze, r: ihr Abstand, i: innere Kante (zwei Griffe, Ende oben), d: dunkle Scheibe
const SICHEL = { "": { a: 148, r: 1.46, i: [-0.92, 0.72, -0.56, -0.05, -0.86, -0.95], d: [-0.24, -0.04, 0.95] }, sad: { a: 138, r: 1.4, i: [0.3, 1.2, 1.3, 0.35, 0.55, -1.0], d: [-0.06, -0.02, 1.0] }, angry: { a: 126, r: 1.56, i: [-0.62, 0.86, -0.34, 0.1, -0.62, -0.95], d: [-0.2, -0.04, 0.95] } };
const DELLEN = [[47, 0.15, 0.07]], DELLEN2 = [[-13, 0.13, 0.08], ...DELLEN, [128, 0.11, 0.08], [172, 0.14, 0.1]];   // Krater am Rand: Winkel, halbe Breite, Tiefe
const rand = (w, m) => { let q = R; const z = SICHEL[m]; if (z) { const u = Math.max(0, (w - z.a + 72) / 72); q += (z.r - R) * u ** 1.9; } for (const [a, b, h] of m === "happy" ? DELLEN2 : DELLEN) { const u = (w - a) * GR / b; if (Math.abs(u) < 1) q -= h * Math.sqrt(1 - u * u); } return pol(w * GR, q); };
const hell = m => c => { const z = SICHEL[m]; for (let w = -100; w <= (z ? z.a : 258); w += 1) c.lineTo(...rand(w, m)); if (z) { const q = pol(z.a * GR, z.r); c.bezierCurveTo(z.i[0], z.i[1], z.i[2], z.i[3], z.i[4], z.i[5]); } c.closePath(); };
const innen = m => c => { const z = SICHEL[m]; c.moveTo(...pol(z.a * GR, z.r)); c.bezierCurveTo(...z.i); };
const krater = (c, x, y, r, col, licht) => { shape(c, ell(x, y, r, r * 0.84), col, null); c.beginPath(); c.ellipse(x, y, r, r * 0.84, 0, PI * 1.05, PI * 1.95); strich(c, r * 0.26, "rgba(110,55,20,.55)"); c.beginPath(); c.ellipse(x, y, r * 1.02, r * 0.88, 0, 0.35, 2.7); strich(c, r * 0.24, licht); };
const KRATER = { "": [[0.9, 0.12, 0.06], [0.3, 0.98, 0.09], [-0.42, 0.9, 0.12], [-0.72, 0.86, 0.06], [0.02, 1.02, 0.05]], happy: [[-0.76, -0.3, 0.14], [0.9, -0.42, 0.1], [-0.42, 0.9, 0.09], [0.62, 0.78, 0.08], [-0.9, 0.02, 0.06]], sad: [[0.92, 0.3, 0.09], [0.36, 1.02, 0.09]], angry: [[0.9, -0.38, 0.1], [0.34, 0.98, 0.13], [-0.06, 1.08, 0.08]] };
const NKRATER = [[-0.9, -0.26, 0.1], [-0.86, 0.3, 0.075]];
function mondform(c, m) { const z = SICHEL[m]; if (z) S(c, true, ell(...z.d)); S(c, true, hell(m)); }
function mond(c, m) {
  const f = MOND[m], z = SICHEL[m];
  if (z) {
    const n = NACHT[m], p = ell(...z.d); shape(c, p, lin(c, -1, 1, [[0, n[0]], [1, n[1]]]), INK, L);
    inside(c, p, () => { c.beginPath(); c.arc(z.d[0], z.d[1], z.d[2] - 0.1, PI * 0.72, PI * 1.32); strich(c, 0.075, m === "angry" ? "rgba(255,190,150,.75)" : "rgba(235,228,255,.85)"); });   // Lichtrand
    inside(c, p, () => { for (const [x, y, r] of NKRATER) krater(c, x, y, r, "rgba(50,30,120,.34)", "rgba(235,228,255,.4)"); if (m === "sad") for (const [x, y, r] of [[-0.3, 0.86, 0.05], [0.12, 0.84, 0.035], [-0.62, 0.66, 0.035]]) shape(c, star(x, y, r, r * 0.42), "#fff6cf", null); });
  }
  const g = c.createRadialGradient(0.35, -0.35, 0.1, 0, 0, R * 1.2); g.addColorStop(0, f[0]); g.addColorStop(0.6, f[1]); g.addColorStop(1, f[2]);
  const h = hell(m); shape(c, h, g, null);
  inside(c, h, () => {
    // Schatten an den Dellen, damit sie als Krater lesen
    for (const [a, b] of m === "happy" ? DELLEN2 : DELLEN) { const [x, y] = pol(a * GR, R); c.beginPath(); c.arc(x, y, b * R + 0.075, 0, TAU); strich(c, 0.09, f[2]); }
    for (const [x, y, r] of KRATER[m]) krater(c, x, y, r, f[2], "rgba(255,255,235,.85)");
    if (z) { c.beginPath(); innen(m)(c); strich(c, m === "angry" ? 0.2 : 0.17, m === "angry" ? "#ffe27a" : "rgba(255,255,240,.9)"); }
  });
  shape(c, h, null, INK, L);
}
// ---------- Zipfelmütze ----------
const MP = {   // Umriss je Laune: Start, dann Bögen; Spitze [x, y, Winkel der Glocke], Glanzlinie
  "": { s: [0.92, -0.72], b: [[0.98, -1.5, 0.4, -2.0, -0.35, -1.95], [-1.05, -1.9, -1.55, -1.5, -1.62, -0.72], [-1.56, -0.68, -1.48, -0.68, -1.42, -0.74], [-1.36, -1.12, -1.2, -1.36, -0.98, -1.36], [-0.9, -1.2, -0.9, -0.95, -0.9, -0.72]], z: [-1.52, -0.72, 0.1], g: [[0.66, -1.25], [0.4, -1.78], [-0.4, -1.76]] },
  happy: { s: [-0.92, -0.76], b: [[-0.98, -1.5, -0.55, -1.95, 0, -1.92], [0.5, -1.9, 0.8, -2.28, 1.3, -2.16], [1.36, -2.12, 1.38, -2.02, 1.34, -1.97], [0.96, -1.98, 0.98, -1.4, 0.93, -0.76]], z: [1.32, -2.07, -1.35], g: [[-0.72, -1.2], [-0.6, -1.7], [0, -1.74]] },
  sad: { s: [0.92, -0.72], b: [[0.9, -1.25, 0.4, -1.52, -0.2, -1.48], [-0.95, -1.42, -1.56, -1.0, -1.62, 0.32], [-1.56, 0.38, -1.48, 0.38, -1.42, 0.32], [-1.42, -0.5, -1.25, -0.9, -0.92, -0.72]], z: [-1.52, 0.3, 0], g: [[0.6, -1.12], [0.2, -1.36], [-0.4, -1.3]] },
  angry: { s: [-0.92, -0.66], b: [[-0.86, -1.0, -0.72, -1.22, -0.5, -1.38], [-0.54, -1.42, -0.6, -1.44, -0.62, -1.44], [-0.36, -1.62, -0.28, -1.9, -0.26, -2.26], [-0.22, -2.32, -0.14, -2.32, -0.1, -2.27], [0.04, -1.96, 0.2, -1.78, 0.48, -1.66], [0.44, -1.6, 0.4, -1.56, 0.36, -1.54], [0.66, -1.32, 0.86, -1.0, 0.92, -0.66]], z: [-0.18, -2.26, PI - 0.1], g: [[-0.1, -1.7], [0.02, -1.4], [0.5, -1.3]] },
};
const muetzenform = (m, t) => {
  const q = MP[m], z = q.z, wk = m === "angry" ? Math.sin(t * 20) * 0.03 : m === "happy" ? Math.sin(t * 5) * 0.08 : Math.sin(t * 1.7) * 0.04, k = (x, y) => { const d = Math.max(0, 1 - Math.hypot(x - z[0], y - z[1]) / 0.9); return [x + wk * d, y + (m === "happy" ? wk * d : 0)]; };
  return { z: [...k(z[0], z[1]), z[2]], p: c => { c.moveTo(...q.s); for (const e of q.b) c.bezierCurveTo(...k(e[0], e[1]), ...k(e[2], e[3]), ...k(e[4], e[5])); c.closePath(); } };
};
const bund = m => { const h = m === "angry" ? 0.12 : m === "sad" ? 0.03 : m === "happy" ? -0.04 : 0; return c => { c.moveTo(-0.98, -0.6 + h); c.quadraticCurveTo(0, -1.08 + h * 1.3, 0.98, -0.6 + h); }; };
function glocke(c, x, y, a, t, weiss, m) {
  at(c, x, y, a, 1, () => {
    const p = c => { c.moveTo(-0.24, 0.3); c.quadraticCurveTo(-0.16, 0.22, -0.16, 0.08); c.bezierCurveTo(-0.16, -0.14, 0.16, -0.14, 0.16, 0.08); c.quadraticCurveTo(0.16, 0.22, 0.24, 0.3); c.closePath(); };
    S(c, weiss, ell(0.02, 0.33, 0.07), GOLD[2], 0.06); S(c, weiss, p, lin(c, -0.1, 0.3, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), 0.07); if (!weiss) { c.beginPath(); c.moveTo(-0.08, 0.02); c.lineTo(-0.09, 0.16); strich(c, 0.045, "#fffbe0"); }
  });
}
const MST = { "": [[-0.2, -1.62, 0.16], [0.42, -1.42, 0.13], [-0.38, -1.2, 0.11], [0.5, -0.98, 0.09], [-0.92, -1.58, 0.1]], happy: [[-0.42, -1.5, 0.13], [0.08, -1.62, 0.16], [0.5, -1.3, 0.13], [-0.2, -1.12, 0.1], [0.78, -1.82, 0.09]], sad: [[0.36, -1.2, 0.11], [-0.2, -1.22, 0.13], [-0.8, -1.12, 0.11]], angry: [[-0.14, -1.62, 0.15], [0.3, -1.24, 0.12], [-0.4, -1.12, 0.12]] };
function muetze(c, m, t, weiss) {
  const f = muetzenform(m, t), b = bund(m), w = 0.3;
  S(c, weiss, f.p, lin(c, -2, -0.6, [[0, MUETZE[0]], [0.55, MUETZE[1]], [1, MUETZE[2]]]), L);
  c.beginPath(); b(c); if (weiss) strich(c, w + WEISS, "#fff");
  else {
    inside(c, f.p, () => { const g = MP[m].g; c.beginPath(); c.moveTo(...g[0]); c.quadraticCurveTo(...g[1], ...g[2]); strich(c, 0.075, "rgba(150,175,255,.6)"); for (const [x, y, r] of MST[m]) shape(c, star(x, y, r, r * 0.46, 5, x * 2 - PI / 2), "#ffe27a", null); if (m === "angry") { c.beginPath(); c.moveTo(-0.62, -1.44); c.quadraticCurveTo(-0.3, -1.36, -0.1, -1.4); c.moveTo(0.48, -1.62); c.quadraticCurveTo(0.2, -1.5, 0.02, -1.56); strich(c, 0.06, INK); } });
    c.beginPath(); b(c); strich(c, w + L, INK); strich(c, w - L, "#f4f1ff");
    inside(c, c => { c.rect(-1.3, -1.3, 2.6, 1.2); }, () => { const h = m === "angry" ? 0.12 : m === "sad" ? 0.03 : m === "happy" ? -0.04 : 0; c.beginPath(); for (const x of [-0.76, -0.46, -0.16, 0.16, 0.46, 0.76]) { const y = -0.83 + 0.24 * x * x + h * 1.2; c.moveTo(x - 0.07, y); c.quadraticCurveTo(x, y + 0.08, x + 0.07, y); } strich(c, 0.04, "#b3b0e0"); });
  }
  const [x, y, a] = f.z; glocke(c, x, y, a + Math.sin(t * (m === "angry" ? 18 : 3)) * 0.1, t, weiss, m);
  if (!weiss && (m === "happy" || m === "angry")) { c.beginPath(); for (const r of [0.52, 0.66]) { c.moveTo(...pol(a + PI / 2 - 0.42, r, x, y)); c.arc(x, y, r, a + PI / 2 - 0.42, a + PI / 2 + 0.42); } strich(c, 0.055, "#ffe27a"); }
}
// ---------- Gesicht ----------
function auge(c, x, y, m, o, s) {
  const a = o.look ?? 0;
  if (m === "happy" || o.blink) { c.beginPath(); if (m === "happy") c.arc(x, y + 0.13, 0.22, PI * 1.05, PI * 1.95); else c.arc(x, y - 0.06, 0.2, PI * 0.12, PI * 0.88); strich(c, 0.11, INK); return; }
  const r = m === "sad" ? 0.29 : m === "angry" ? 0.26 : 0.31, e = ell(x, y, r * 0.88, r * 1.1);
  shape(c, e, "#fff", INK, 0.065);
  inside(c, e, () => {
    const pr = m === "angry" ? 0.12 : m === "sad" ? 0.2 : 0.225, px = x + (m === "sad" ? 0.03 : Math.cos(a) * 0.045), py = y + (m === "sad" ? 0.03 : Math.sin(a) * 0.06 + 0.02);
    shape(c, ell(px, py, pr, pr * 1.14), lin(c, py - pr, py + pr, m === "angry" ? [[0, "#7a1a2a"], [1, "#d43d1f"]] : [[0, "#1c2a8a"], [1, "#5f8cff"]]), INK, 0.03); shape(c, ell(px, py - 0.01, pr * 0.62, pr * 0.72), INK, null);
    // Lichtpunkt als kleine Mondsichel
    at(c, px - pr * 0.28, py - pr * 0.38, 0.5, pr, () => shape(c, c => { c.arc(0, 0, 0.42, PI * 0.45, PI * 1.75); c.arc(0.24, -0.02, 0.36, PI * 1.6, PI * 0.6, true); c.closePath(); }, "#fff", null)); shape(c, ell(px + pr * 0.36, py + pr * 0.5, pr * 0.18), "#fff", null);
    if (m === "sad") shape(c, ell(x, y + r * 1.08, r * 0.9, 0.1), "rgba(150,225,255,.95)", null);
    if (m === "angry") { const col = "#f06a28"; shape(c, poly([[x - s * 0.4, y + 0.04], [x + s * 0.4, y - 0.26], [x + s * 0.4, y - 0.6], [x - s * 0.4, y - 0.6]]), col, INK, 0.085); }
    else if (!m) shape(c, c => { c.moveTo(x - s * 0.4, y - 0.2); c.quadraticCurveTo(x, y - 0.32, x + s * 0.4, y - 0.06); c.lineTo(x + 0.4, y - 0.6); c.lineTo(x - 0.4, y - 0.6); c.closePath(); }, "#f7cf68", INK, 0.06);
  });
  shape(c, e, null, INK, 0.065);
  if (!m) { c.beginPath(); c.moveTo(x - s * 0.13, y - 0.46); c.quadraticCurveTo(x + s * 0.06, y - 0.52, x + s * 0.2, y - 0.41); strich(c, 0.075, "#b8741f"); }
}
function gesicht(c, m, o) {
  const t = o.t || 0, lin2 = m === "sad" ? "#d5dcff" : INK; c.save(); c.translate(m === "sad" ? 0.06 : F, 0.1);
  // Sommersprossen-Krater
  if (m !== "sad") for (const s of [-1, 1]) { shape(c, ell(s * 0.62, 0.36, 0.16, 0.115), m === "angry" ? "rgba(255,40,40,.4)" : "rgba(255,110,90,.42)", null); if (m !== "angry") for (const [a, b, r] of [[-0.09, -0.05, 0.032], [0.05, -0.08, 0.026], [0.0, 0.05, 0.03], [0.12, 0.02, 0.024]]) shape(c, ell(s * 0.62 + a, 0.34 + b, r), "#c5762c", null); }
  for (const s of [-1, 1]) auge(c, s * 0.34, 0.02, m, o, s);
  shape(c, c => { c.moveTo(-0.08, 0.3); c.quadraticCurveTo(0, 0.2, 0.09, 0.3); c.quadraticCurveTo(0.07, 0.38, 0, 0.38); c.quadraticCurveTo(-0.07, 0.38, -0.08, 0.3); }, m === "sad" ? "#7f8ce0" : m === "angry" ? "#c2351c" : "#f2a13c", m === "sad" ? "#1a2060" : INK, 0.04);
  if (!m) {
    c.beginPath(); c.moveTo(-0.2, 0.55); c.quadraticCurveTo(0.02, 0.72, 0.24, 0.53); strich(c, L * 1.05, INK); c.beginPath(); c.moveTo(0.2, 0.48); c.quadraticCurveTo(0.29, 0.48, 0.3, 0.56); strich(c, 0.05, INK);
  } else if (m === "happy") {
    const p = c => { c.moveTo(-0.46, 0.44); c.quadraticCurveTo(0, 0.6, 0.46, 0.44); c.bezierCurveTo(0.4, 1.02, -0.4, 1.02, -0.46, 0.44); c.closePath(); };
    shape(c, p, "#8a1f38", INK, L); inside(c, p, () => { shape(c, ell(0.05, 0.94, 0.26, 0.18), "#ff8494", null); c.beginPath(); c.moveTo(-0.5, 0.45); c.quadraticCurveTo(0, 0.61, 0.5, 0.45); strich(c, 0.15, "#fff"); }); shape(c, p, null, INK, L);
  } else if (m === "sad") {
    c.beginPath(); c.moveTo(-0.17, 0.66); c.quadraticCurveTo(-0.08, 0.52, 0.02, 0.58); c.quadraticCurveTo(0.12, 0.52, 0.2, 0.66); strich(c, L * 1.2, lin2);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.12, -0.44); c.quadraticCurveTo(s * 0.32, -0.42, s * 0.52, -0.27); strich(c, 0.08, lin2); }
    const h = 0.03 * Math.sin(t * 4), x = -0.38; shape(c, c => { c.moveTo(x, 0.3 + h); c.bezierCurveTo(x + 0.17, 0.5, x + 0.14, 0.66, x, 0.66); c.bezierCurveTo(x - 0.14, 0.66, x - 0.17, 0.5, x, 0.3 + h); }, "#a6ecff", INK, 0.05); shape(c, ell(x - 0.04, 0.54, 0.03, 0.05), "#fff", null);
  } else {
    // freches Grinsen, eine Seite höher
    const p = c => { c.moveTo(-0.34, 0.6); c.quadraticCurveTo(0.08, 0.68, 0.46, 0.42); c.bezierCurveTo(0.5, 0.78, 0.2, 0.92, 0, 0.9); c.bezierCurveTo(-0.18, 0.88, -0.3, 0.76, -0.34, 0.6); c.closePath(); };
    shape(c, p, "#7a1730", INK, L); inside(c, p, () => { shape(c, ell(0.1, 0.96, 0.22, 0.13), "#ff7a6a", null); c.beginPath(); c.moveTo(-0.38, 0.6); c.quadraticCurveTo(0.08, 0.7, 0.5, 0.4); strich(c, 0.2, "#fff"); }); shape(c, p, null, INK, L);
    c.beginPath(); c.moveTo(0.4, 0.36); c.quadraticCurveTo(0.52, 0.36, 0.53, 0.48); strich(c, 0.06, INK);
    for (const s of [-1, 1]) shape(c, poly([[s * 0.06, -0.2], [s * 0.1, -0.36], [s * 0.66, -0.56], [s * 0.6, -0.38]]), "#8a2412", INK, 0.045);   // entschlossene Brauen
  }
  c.restore();
}
const stimmung = o => o.mood || (o.effort ? "angry" : "");
const stil = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), t = o.t || 0;
    at(c, x, y, 0, r * dir, () => {
      if (m === "happy") { glow(c, 0, 0, 2.1, "255,240,150", 0.95); shape(c, ell(0, 0, 1.72), "rgba(255,246,190,.16)", null); shape(c, ell(0, 0, 1.45), "rgba(255,246,190,.3)", null); for (const [a, q, g] of [[-0.1, 1.55, 0.24], [0.75, 1.55, 0.17], [2.3, 1.55, 0.22], [3.15, 1.56, 0.16], [1.55, 1.56, 0.14]]) { const p = star(...pol(a, q), g, g * 0.4, 4, Math.sin(t * 2 + a) * 0.2 - PI / 2); shape(c, p, "#fffbe0", null); } }
      if (m === "angry") glow(c, 0.5, 0.2, 1.8, "255,90,30", 0.5);
      if (m === "sad") muetze(c, m, t, true); mondform(c, m); if (m !== "sad") muetze(c, m, t, true);
    }, r);
  },
  face: { eye: "shades", brow: "none", blush: false, mouth() {}, under(c, ch, x, y, r, dir, lw, o, P) { const m = stimmung(o); at(c, x, y, 0, r * dir, () => { mond(c, m); gesicht(c, m, { ...o, look: dir > 0 ? P.look : PI - P.look }); }, r); } },
  front(c, ch, x, y, r, dir, lw, o) { const m = stimmung(o); at(c, x, y, 0, r * dir, () => muetze(c, m, o.t || 0, false), r); },
};

// ---------- Super ----------
const FT = 340, OX = 985, OY = 486, RX = 452, RY = 172, SCH = -0.06;                    // Umlaufbahn: vorn läuft sie am Boden unter dem Schuh durch
const bahn = w => { const x = Math.cos(w) * RX, y = Math.sin(w) * RY; return [OX + x * Math.cos(SCH) - y * Math.sin(SCH), OY + x * Math.sin(SCH) + y * Math.cos(SCH)]; };
const BW = 62 * GR, AB = 54 * GR;                                                       // Ball und Abschuss (der Ball läuft mit fallendem Winkel)
function schaf(c, x, y, g, t, flug, wirr) {
  at(c, x, y, flug ? -0.18 : 0, g, () => {
    c.beginPath(); for (const [a, b] of flug ? [[-34, -46], [-22, -34], [26, 44], [38, 58]] : [[-24, -24], [-10, -10], [14, 14], [28, 28]]) { c.moveTo(a, 18); c.lineTo(b, flug ? 40 : 46); } strich(c, 10, INK);
    const w = c => { for (const [a, b, r] of [[-34, 4, 22], [-20, -18, 23], [8, -24, 25], [32, -8, 23], [30, 14, 20], [4, 20, 24], [-20, 18, 22]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, TAU); } };
    c.beginPath(); w(c); strich(c, 11, INK); c.fillStyle = lin(c, -46, 40, [[0, "#ffffff"], [1, "#a9b4ea"]]); c.fill(); c.fillRect(-28, -18, 56, 36);
    shape(c, ell(54, -14, 17, 21, -0.2), "#3a3568", INK, 5); shape(c, ell(38, -22, 11, 6, -0.5), "#3a3568", INK, 4); shape(c, ell(50, -32, 13, 9), "#fff", null); if (wirr) { c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(...pol(i / 24 * TAU * 1.7 + t * 5, i / 24 * 9, 56, -14)); strich(c, 3.5, "#fff"); } else { c.beginPath(); c.arc(58, -14, 5, 0.2, PI - 0.2); strich(c, 3.5, "#fff"); }
  });
}
/** Abschuss: Tangente der Umlaufbahn, weich ins Tor */
const abschuss = u => { const p = bahn(AB), q = bahn(AB - 0.01), l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = [p[0] + (q[0] - p[0]) / l * 190, p[1] + (q[1] - p[1]) / l * 190], z = [1590, 512], v = 1 - u; return [0, 1].map(i => v * v * p[i] + 2 * u * v * a[i] + u * u * z[i]); };
function planet(c, x, y, r, t) {   // tritt in den Himmel zurück: blasses Flieder, dünne Kontur
  glow(c, x, y, r * 2.8, "190,170,255", 0.4);
  at(c, x, y, -0.3, r, () => {
    const ring = () => { for (const [q, w, col] of [[1.72, 0.36, "#2a2c7c"], [1.72, 0.27, "#a995e2"], [1.79, 0.07, "#c9bcf4"]]) { c.beginPath(); c.ellipse(0, 0, q, q * 0.3, 0, 0, TAU); c.closePath(); strich(c, w, col); } };
    ring();
    const k = ell(0, 0, 1); shape(c, k, lin(c, -1, 1, [[0, "#c9b8f0"], [0.5, "#a48fdc"], [1, "#7464bf"]]), null);
    inside(c, k, () => { for (const [b, h, col] of [[-0.55, 0.16, "rgba(110,90,190,.3)"], [-0.12, 0.22, "rgba(235,225,255,.28)"], [0.36, 0.16, "rgba(90,70,170,.3)"]]) { c.beginPath(); c.moveTo(-1.1, b); c.quadraticCurveTo(0, b + 0.24, 1.1, b); strich(c, h, col); } shape(c, ell(-0.4, -0.5, 0.26, 0.12, -0.5), "rgba(255,255,255,.4)", null); });
    shape(c, k, null, "#2a2c7c", 5 / r); inside(c, c => c.rect(-3, 0, 6, 3), ring);
  });
}
function haus(c, x, b, h, wand, dach, art, t) {   // Fuß auf dem Horizont
  const y = FT - h, d = b * 0.62, licht = (a, e, w, q) => { glow(c, a + w / 2, e + q / 2, w * 2, "255,215,106", 0.55); shape(c, c => c.roundRect(a, e, w, q, [w * 0.4, w * 0.4, 3, 3]), "#ffe084", INK, 5); c.beginPath(); c.moveTo(a + w / 2, e + 2); c.lineTo(a + w / 2, e + q); c.moveTo(a, e + q * 0.55); c.lineTo(a + w, e + q * 0.55); strich(c, 3.5, INK); };
  shape(c, box(x + b * 0.68, y - d * 0.8, 20, d * 0.7, 2), "#8c5a86", INK, 6); for (let i = 0; i < 3; i++) shape(c, ell(x + b * 0.68 + 12 + i * 11, y - d * 0.8 - 16 - i * 21 - (t * 9) % 9, 8 + i * 4), `rgba(210,215,255,${0.5 - i * 0.13})`, null);
  shape(c, box(x, y, b, h + 6, 3), lin(c, y, FT, [[0, wand[0]], [1, wand[1]]]), INK, 6);
  const da = poly([[x - 15, y + 5], [x + b * 0.18, y - d], [x + b * 0.82, y - d], [x + b + 15, y + 5]]); shape(c, da, lin(c, y - d, y, [[0, dach[0]], [1, dach[1]]]), INK, 6);
  inside(c, da, () => { c.beginPath(); for (let r = 0; r < 4; r++) for (let q = x - 30 + (r % 2) * 11; q < x + b + 30; q += 22) c.arc(q + 11, y - d + 6 + r * d / 3.6, 11, PI, 0, true), c.moveTo(q + 22, y - d + 6 + r * d / 3.6); strich(c, 3, "rgba(20,16,70,.4)"); c.beginPath(); c.moveTo(x, y - d + 3); c.lineTo(x + b, y - d + 3); strich(c, 5, "rgba(255,255,255,.4)"); });
  licht(x + b * 0.14, y + h * 0.2, b * 0.24, h * 0.36); if (art) licht(x + b * 0.6, y + h * 0.2, b * 0.24, h * 0.36);
  shape(c, c => c.roundRect(x + b * (art ? 0.4 : 0.56), FT - h * 0.44, b * 0.24, h * 0.46, [b * 0.12, b * 0.12, 0, 0]), "#8a4a5c", INK, 5); shape(c, ell(x + b * (art ? 0.59 : 0.75), FT - h * 0.2, 2.8), "#ffd76a", null);
}
function sternwarte(c, x, t) {
  const y = FT - 96; at(c, x + 26, y - 40, -0.42, 1, () => { shape(c, box(0, -17, 108, 34, 5), lin(c, -17, 17, [[0, "#ffe08a"], [1, "#d98b2a"]]), INK, 6); shape(c, box(94, -23, 24, 46, 5), "#f4f1ff", INK, 6); });
  shape(c, c => { c.moveTo(x - 66, y + 4); c.arc(x, y + 4, 66, PI, 0); c.closePath(); }, lin(c, y - 64, y, [[0, "#c5d0ff"], [1, "#6e79cf"]]), INK, 6); shape(c, c => { c.moveTo(x + 6, y + 2); c.quadraticCurveTo(x + 10, y - 44, x + 36, y - 52); c.quadraticCurveTo(x + 54, y - 36, x + 54, y + 2); c.closePath(); }, "#232a72", INK, 5);
  shape(c, box(x - 76, y, 152, 20, 5), "#f4f1ff", INK, 6); shape(c, box(x - 62, y + 20, 124, 82, 2), lin(c, y, FT, [[0, "#7c86dc"], [1, "#4b54ab"]]), INK, 6);
  for (const q of [-40, 18]) { glow(c, x + q + 11, y + 52, 44, "255,215,106", 0.5); shape(c, ell(x + q + 11, y + 54, 14), "#ffe084", INK, 5); }
}
function zelt(c, x, y, g) {
  at(c, x, y, 0, g, () => { glow(c, 0, -30, 110, "255,205,100", 0.6); c.beginPath(); c.moveTo(0, -76); c.lineTo(0, -108); strich(c, 6, INK); shape(c, poly([[0, -110], [32, -99], [0, -86]]), "#ffe14d", INK, 5); shape(c, c => { c.moveTo(-62, 0); c.quadraticCurveTo(-22, -28, 0, -80); c.quadraticCurveTo(22, -28, 62, 0); c.closePath(); }, lin(c, -80, 0, [[0, "#ff9a72"], [1, "#e2574a"]]), INK, 7); shape(c, c => { c.moveTo(-24, 0); c.quadraticCurveTo(-6, -20, 0, -52); c.quadraticCurveTo(6, -20, 24, 0); c.closePath(); }, "#fff3b0", INK, 5); });
}
const huegelY = x => 262 - 58 * Math.exp(-(((x - 1560) / 250) ** 2)) - Math.sin(x * 0.011) * 7;
function nachtland(c, t) {
  c.fillStyle = lin(c, -290, FT, [[0, "#141c62"], [0.5, "#34409f"], [1, "#8a7fd8"]]); c.fillRect(-200, -290, 2200, 700);
  for (let i = 0; i < 60; i++) { const x = (i * 211) % 1800, y = -270 + ((i * 97) % 440), r = 2 + (i % 4); c.fillStyle = `rgba(255,250,220,${0.45 + 0.35 * Math.sin(t * 1.5 + i)})`; c.beginPath(); c.arc(x, y, r * 0.8, 0, TAU); c.fill(); }
  planet(c, 1400, -72, 88, t);
  // Sternschnuppe links als leiser Gegenpol
  c.beginPath(); c.moveTo(150, -190); c.lineTo(388, -98); strich(c, 9, K.linX(c, 150, 388, [[0, "rgba(255,244,190,0)"], [1, "rgba(255,244,190,.9)"]])); glow(c, 394, -96, 60, "255,240,170", 0.6); shape(c, star(394, -96, 22, 10, 5, 0.3), "#fff3b8", INK, 5);
  // Wolkenbänke, vom Planeten angeleuchtet
  for (const [x, y, g, a] of [[640, 6, 1.1, 0.5], [70, 40, 1, 0.42], [1010, 90, 0.8, 0.4], [1720, 70, 0.9, 0.5]]) { c.save(); c.globalAlpha = a; c.fillStyle = "#aeb0f2"; c.beginPath(); for (const [u, v, r] of [[-90, 8, 26], [-46, -10, 38], [10, -20, 46], [62, -4, 34], [104, 10, 24]]) { c.moveTo(x + (u + r) * g, y + v * g); c.arc(x + u * g, y + v * g, r * g, 0, TAU); } c.rect(x - 90 * g, y, 194 * g, 34 * g); c.fill(); c.restore(); }
  const berg = (h, col, line) => { c.beginPath(); c.moveTo(-200, 420); for (let x = -200; x <= 2000; x += 12) c.lineTo(x, h(x)); c.lineTo(2000, 420); c.closePath(); c.fillStyle = col; c.fill(); if (line) strich(c, 6, line); };
  berg(x => 200 - Math.sin(x * 0.0042 + 1.2) * 50 - Math.sin(x * 0.0097) * 14, "#5a5cc0"); berg(huegelY, lin(c, 200, FT, [[0, "#5aa79a"], [1, "#2b6a86"]]), INK);
  c.beginPath(); for (let x = 1330; x < 1790; x += 12) c.lineTo(x, huegelY(x) + 9); strich(c, 7, "rgba(255,232,170,.5)");
  haus(c, 20, 122, 104, ["#8f86e0", "#5b57b4"], ["#ff8f7a", "#c24f6a"], 1, t); haus(c, 506, 104, 126, ["#a08be6", "#6a57b8"], ["#58b8e0", "#2f6fb4"], 0, t); sternwarte(c, 742, t);
  // Schafe stehen auf dem Hügel, eines springt über den Zaun
  const zx = 1552, zy = huegelY(zx) + 16; c.beginPath(); for (const x of [-44, 0, 44]) { c.moveTo(zx + x, zy - 62); c.lineTo(zx + x, zy + 4); } for (const y of [-46, -18]) { c.moveTo(zx - 62, zy + y + 2); c.lineTo(zx + 62, zy + y - 2); } strich(c, 19, INK); strich(c, 10, "#d79a5e");
  for (const [x, g] of [[1420, 0.8], [1684, 0.82]]) { const y = huegelY(x) + 14; K.schatten(c, x, 42 * g, 0.35, y + 2); schaf(c, x, y - 46 * g, g, t, false); }
  schaf(c, zx + 4, zy - 112 - Math.sin(t * 2) * 6, 0.9, t, true); zelt(c, 1290, huegelY(1290) + 16, 0.62);
}
function wiese(c) {
  c.fillStyle = "#2e8f86"; c.fillRect(-200, FT, 2200, 420);
  const tx = (x, y) => M + (x - M) * (0.8 + 0.2 * (y - FT) / (G - FT));
  for (let i = -2; i < 16; i++) { if (i % 2) continue; const a = i * 126, b = a + 126; c.fillStyle = "#38a596"; c.beginPath(); c.moveTo(tx(a, FT), FT); c.lineTo(tx(b, FT), FT); c.lineTo(tx(b, 740), 740); c.lineTo(tx(a, 740), 740); c.fill(); }
  c.fillStyle = lin(c, FT, 730, [[0, "rgba(40,50,150,.62)"], [0.45, "rgba(40,60,160,.2)"], [1, "rgba(18,24,100,.45)"]]); c.fillRect(-200, FT, 2200, 420);
  c.beginPath(); c.moveTo(tx(0, FT + 10), FT + 10); c.lineTo(tx(W, FT + 10), FT + 10); c.moveTo(-200, G + 14); c.lineTo(2000, G + 14); c.moveTo(M, FT + 10); c.lineTo(M, G + 14); strich(c, 5, "rgba(225,240,255,.5)");
}
function tornetz(c) { for (const s of [1, -1]) { c.save(); if (s < 0) { c.translate(W, 0); c.scale(-1, 1); } c.beginPath(); for (let i = 0; i <= 7; i++) { c.moveTo(i * 16, 420); c.lineTo(i * 16 + 14, 600); } for (let y = 420; y <= 600; y += 22) { c.moveTo(0, y); c.lineTo(126, y); } strich(c, 2.5, "rgba(230,240,255,.35)"); c.restore(); } }
/** verdutzt: Augen drehen sich im Kreis */
function wirbel(c, r, dir, t) {
  const fx = dir * r * 0.14; for (const s of [-1, 1]) shape(c, ell(fx + s * r * 0.27, -r * 0.31, r * 0.21, r * 0.09), "#9b6541", null); for (const s of [-1, 1]) { const x = fx + s * r * 0.31, y = -r * 0.05; shape(c, ell(x, y, r * 0.29, r * 0.33), "#fff", INK, r * 0.06); c.beginPath(); for (let i = 0; i <= 46; i++) { const u = i / 46; c.lineTo(...pol(u * TAU * 2.3 + s * t * 5, r * 0.24 * u, x, y)); } strich(c, r * 0.06, INK); }
  const mund = c => { c.moveTo(fx - r * 0.29, r * 0.43); c.bezierCurveTo(fx - r * 0.14, r * 0.3, fx + r * 0.12, r * 0.42, fx + r * 0.29, r * 0.32); c.bezierCurveTo(fx + r * 0.36, r * 0.52, fx + r * 0.16, r * 0.66, fx, r * 0.62); c.bezierCurveTo(fx - r * 0.18, r * 0.66, fx - r * 0.34, r * 0.6, fx - r * 0.29, r * 0.43); c.closePath(); };
  shape(c, mund, "#7a1f2b", INK, r * 0.075); inside(c, mund, () => shape(c, ell(fx + r * 0.06, r * 0.63, r * 0.16, r * 0.1), "#ff8a9a", null));
}
/** Schweif: eine glatte Form, dünn hinten rechts, immer dicker bis zum Ball; Kontur als größere Form darunter */
const SV = 355 * GR, dicke = w => 3.5 + 25 * Math.max(0, (SV - w) / (SV - BW)) ** 1.5;
const band = (von, bis, extra) => c => { const o = [], u = [], n = 90; for (let i = 0; i <= n; i++) { const w = von + (bis - von) * i / n, p = bahn(w), q = bahn(w - 0.004), l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l, b = dicke(w) + extra; o.push([p[0] + nx * b, p[1] + ny * b]); u.push([p[0] - nx * b, p[1] - ny * b]); } poly([...o, ...u.reverse()])(c); };
/** Umlaufbahn als geschlossener Ring, darauf der Schweif (hinten = hinter der Gegnerin) */
function ring(c, hinten) {
  const x0 = OX - RX, x1 = OX + RX, [bx] = bahn(BW), a = hinten ? PI : 0, b = hinten ? TAU : PI;
  c.save(); c.lineCap = "butt"; for (const [w, col, e] of [[17, INK, 0], [7, "#d3bd5c", 0.03]]) { c.beginPath(); for (let i = 0; i <= 90; i++) c.lineTo(...bahn(a - e + (b - a + 2 * e) * i / 90)); strich(c, w, col); } c.restore();
  const [v, z] = hinten ? [SV, PI - 0.03] : [PI + 0.03, BW];
  shape(c, band(v, z, 5), INK, null); shape(c, band(v, z, 0), hinten ? linX(c, x0, x1, [[0, "#f2b52f"], [1, "#d3bd5c"]]) : linX(c, x0, bx, [[0, "#f2b52f"], [0.6, "#ffd94a"], [1, "#fff6c0"]]), null);
}
/** Nachbild: durchsichtig, ohne weißen Rand */
const geist = (c, grad, a, r, t) => { const [x, y] = bahn(grad * GR); c.save(); c.globalAlpha = a; inside(c, ell(x, y, r * 0.93), () => K.drawBall(c, "klassik", x, y, r, grad, a, null, { t })); c.restore(); };
const superbild = {
  zeit: 1, arena: "stadion", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),
  hinten(c, s) {
    const t = s.t; nachtland(c, t); wiese(c); tornetz(c);
    glow(c, 1360, 380, 560, "255,220,160", 0.3, 0.25); glow(c, 300, 600, 460, "255,240,170", 0.5, 0.3);
    at(c, OX, OY, SCH, 1, () => { c.fillStyle = "rgba(255,232,130,.13)"; c.beginPath(); c.ellipse(0, 0, RX, RY, 0, 0, TAU); c.fill(); });
    ring(c, true); geist(c, 240, 0.34, 27, t); geist(c, 191, 0.42, 36, t);
  },
  vorn(c, s) {
    const t = s.t, [bx, by] = bahn(BW);
    // Luno strahlt randvoll
    K.schatten(c, 292, 110, 0.35, 660);
    at(c, 290, 470, -0.06, 1, () => { K.drawHead(c, "idee", 0, 0, 116, { dir: 1, mood: "happy", t }); K.drawWornShoe(c, undefined, 40, 164, 48, 1, "#ff6b1a", -0.35, t); });
    // Gegnerin steht mitten in der Umlaufbahn
    K.schatten(c, OX, 92, 0.38, 634);
    at(c, OX, 424, Math.sin(t * 6) * 0.05, 1, () => { K.drawWornShoe(c, undefined, 6, 166, 48, -1, "#22d3ee", 0, t); K.drawHead(c, "nala", 0, 0, 118, { dir: -1, mood: "", t }); wirbel(c, 118, -1, t); });
    schaf(c, OX - 4, 262, 0.9, t, false, true);
    ring(c, false); geist(c, 142, 0.5, 46, t);
    // Abschuss als Verlängerung derselben Linie
    c.save(); c.setLineDash([30, 23]); c.lineDashOffset = -46; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...abschuss(i / 30)); strich(c, 22, INK); strich(c, 12, "#ffe14d"); c.restore();
    const z = abschuss(1), z0 = abschuss(0.96); at(c, ...z, Math.atan2(z[1] - z0[1], z[0] - z0[0]), 1, () => shape(c, poly([[-18, -32], [44, 0], [-18, 32], [-3, 0]]), "#ffe14d", INK, 7));
    glow(c, bx, by, 120, "255,236,140", 0.7); K.drawBall(c, "klassik", bx, by, 58, 0.4 + t * 6, 1, null, { t });
  },
};
export default { name: "Mondkind Luno", satz: "Je besser seine Laune, desto voller der Mond.", char: { skin: "#ffdf7a", hair: "#2b3aa3", acc: "#ffe27a" }, stil, superName: "Umlaufbahn", superSatz: "Der Ball kreist einmal um den Gegner und saust dann weiter. Wer gut springt, fängt ihn.", superFarbe: "#ffe14d", superbild };
