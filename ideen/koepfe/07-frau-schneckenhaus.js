// Frau Schneckenhaus: apfelgrünes Gesicht mit Stielaugen in der Haustür ihres Ziegel-Spiralhauses. Super: der langsamste Schuss der Welt schiebt alles weg.
import * as K from "../kit.js";
const { INK, G, M, FT, TAU, at, box, ell, glow, inside, lin, linX, poly, shape, streu, strich } = K;
const L = 0.085, WEISS = 0.24;                                                       // Kontur, Sticker-Rand (Radius = 1)
const GRUEN = ["#c9f36a", "#8fd436", "#5ba52a"], ZIEGEL = ["#ff8a5c", "#e2512f", "#ad2f2c"], CREME = "#fff1d2";

// ---------- Haus: Spirale von der Haustür (unten vorn) über das Dach nach innen bis zum Fenster ----------
const T0 = 0.95, KW = 0.098;
const sp = (u, R = 1.3) => { const a = T0 - u, r = R * Math.exp(-KW * u); return [Math.cos(a) * r, Math.sin(a) * r]; };   // u: Weg im Bogenmaß
const bogen = (c, u0, u1, R = 1.3) => { for (let u = u0; u <= u1 + 0.001; u += 0.08) c.lineTo(...sp(u, R)); };
const huelle = c => { bogen(c, 0, TAU); c.closePath(); };
function kamin(c, m, t) {
  at(c, -0.62, -0.98, -0.32, 1, () => {
    const p = c => { box(-0.15, -0.42, 0.3, 0.6, 0.02)(c); box(-0.21, -0.52, 0.42, 0.15, 0.05)(c); };
    c.beginPath(); p(c); strich(c, WEISS, "#fff");
    shape(c, box(-0.15, -0.42, 0.3, 0.6, 0.02), linX(c, -0.15, 0.15, [[0, ZIEGEL[1]], [1, ZIEGEL[2]]]), INK, L);
    for (const [x, y] of [[-0.06, -0.25], [0.06, -0.12]]) { c.beginPath(); c.moveTo(x - 0.05, y); c.lineTo(x + 0.05, y); strich(c, 0.035, "rgba(90,15,30,.6)"); }
    shape(c, box(-0.21, -0.52, 0.42, 0.15, 0.05), CREME, INK, L);
  });
}
/** Rauch: "" Kringel klein, happy Herzkringel, angry dicke Wolken */
function rauch(c, m, t) {
  const w = (l, col = "#f4f1ff") => { c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } strich(c, WEISS * 0.95, "#fff"); strich(c, L * 1.7, INK); c.fillStyle = col; c.fill(); };
  const z = Math.sin(t * 2) * 0.03;
  if (m === "happy") for (const [x, y, g] of [[-0.92, -1.72, 0.13], [-1.16 + z, -2.0, 0.17]]) { const h = c => { c.moveTo(x, y + g); c.bezierCurveTo(x - g * 1.9, y - g * 0.2, x - g, y - g * 1.5, x, y - g * 0.4); c.bezierCurveTo(x + g, y - g * 1.5, x + g * 1.9, y - g * 0.2, x, y + g); }; c.beginPath(); h(c); strich(c, WEISS * 0.9, "#fff"); shape(c, h, "#ff8fb4", INK, L * 0.8); }
  else if (m === "angry") { w([[-0.86, -1.68, 0.2], [-1.14, -1.76, 0.23], [-1.42, -1.62, 0.17], [-1.22, -1.98, 0.17], [-0.94, -1.95, 0.13]], "#8d86a8"); for (const [x, y, r] of [[-0.9, -1.74, 0.12], [-1.17, -1.84, 0.15], [-1.45, -1.68, 0.09]]) shape(c, ell(x, y, r), "#b9b2cf", null); }
  else if (!m) w([[-0.88, -1.66, 0.1], [-1.02 + z, -1.86, 0.075]]);
}
function fenster(c, m) {
  const zu = m === "sad", g = m === "angry" ? ["#ffb02e", "#ff5a1f"] : ["#fff6a8", "#ffc93a"];
  shape(c, ell(0, 0, 0.4), CREME, INK, L * 0.9);
  shape(c, ell(0, 0, 0.27), lin(c, -0.3, 0.3, [[0, g[0]], [1, g[1]]]), INK, L * 0.6);
  if (zu) for (const s of [-1, 1]) { const h = c => { c.arc(0, 0, 0.29, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); c.closePath(); }; shape(c, h, s > 0 ? "#2b8f86" : "#37a99b", INK, L * 0.7); for (const y of [-0.12, 0, 0.12]) { c.beginPath(); c.moveTo(s * 0.07, y); c.lineTo(s * 0.18, y); strich(c, 0.035, "#17615f"); } }
  else {
    inside(c, ell(0, 0, 0.26), () => { for (const s of [-1, 1]) shape(c, c => { c.moveTo(s * 0.3, -0.3); c.lineTo(s * 0.02, -0.3); c.quadraticCurveTo(s * 0.06, -0.02, s * 0.3, 0.06); c.closePath(); }, "rgba(255,255,255,.85)", null); });
    c.beginPath(); c.moveTo(0, -0.27); c.lineTo(0, 0.27); c.moveTo(-0.27, 0.02); c.lineTo(0.27, 0.02); strich(c, 0.06, INK);
  }
}
function blumen(c, m, t) {
  const schlaff = m === "sad" ? 1 : 0;
  [[-0.27, "#ff7bb0"], [0, "#fff"], [0.27, "#ffd23f"]].forEach(([x, col], i) => {
    const bx = x + (schlaff ? (i - 1) * 0.1 + 0.08 : Math.sin(t * 2 + i) * 0.012), by = schlaff ? 0.54 : 0.2 - (i === 1 ? 0.03 : 0);
    if (schlaff) { c.beginPath(); c.moveTo(x, 0.38); c.quadraticCurveTo(x + 0.03, 0.22, bx, by); strich(c, 0.1, INK); strich(c, 0.05, "#4c9a35"); }
    c.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - 1.57; c.moveTo(bx + Math.cos(a) * 0.075 + 0.066, by + Math.sin(a) * 0.075); c.arc(bx + Math.cos(a) * 0.075, by + Math.sin(a) * 0.075, 0.066, 0, TAU); } strich(c, 0.09, INK); c.fillStyle = col; c.fill(); shape(c, ell(bx, by, 0.05), col === "#ffd23f" ? "#e2512f" : "#ffb01f", null);
  });
  if (!schlaff) for (const x of [-0.38, -0.14, 0.14, 0.38]) shape(c, ell(x, 0.31, 0.08, 0.05, x), "#5fb83a", INK, 0.035);
}
function haus(c, m, t) {
  shape(c, huelle, linX(c, -1, 1.1, [[0, ZIEGEL[1]], [1, ZIEGEL[2]]]), INK, L);
  inside(c, huelle, () => {
    // Licht außen auf jeder Windung, Schatten an der Naht nach innen
    c.beginPath(); bogen(c, 0.6, TAU + 0.4, 1.24); strich(c, 0.17, ZIEGEL[0]);
    c.beginPath(); bogen(c, TAU, TAU * 2, 1.22); strich(c, 0.13, ZIEGEL[0]);
    c.beginPath(); bogen(c, TAU - 1.5, TAU * 1.8, 1.42); strich(c, 0.13, "rgba(120,20,40,.55)");
    for (const w of [0, 1]) for (let i = 0; i < (w ? 13 : 23); i++) {
      const u = 0.2 + w * TAU + i * TAU / (w ? 13 : 23), q = (R, d = 0) => sp(u + d, R), dd = TAU / (w ? 26 : 46), a = 1.3, n = 1.3 * Math.exp(-KW * TAU), h = (a + n) / 2;
      c.beginPath(); c.moveTo(...q(a)); c.lineTo(...q(h)); c.moveTo(...q(h, dd)); c.lineTo(...q(n, dd)); strich(c, w ? 0.028 : 0.036, "rgba(110,16,34,.55)");
    }
    c.beginPath(); bogen(c, 0, TAU * 2, 1.3 * (1 + Math.exp(-KW * TAU)) / 2); strich(c, 0.036, "rgba(110,16,34,.55)");
    c.beginPath(); bogen(c, TAU - 1.2, TAU * 2.05); strich(c, L * 0.85, INK);
    c.beginPath(); bogen(c, 1.7, 2.5, 1.2); strich(c, 0.07, "rgba(255,255,255,.65)");
  });
  shape(c, huelle, null, INK, L);
  fenster(c, m);
  blumen(c, m, t);
  shape(c, box(-0.44, 0.33, 0.88, 0.2, 0.05), lin(c, 0.33, 0.53, [[0, "#b9773f"], [1, "#7f4a2a"]]), INK, L * 0.75);
}
const nummer = (c, x, y, d = 1) => at(c, x, y, 0.16, 1, () => { c.scale(d, 1); shape(c, box(-0.15, -0.17, 0.3, 0.34, 0.06), "#2f6fd6", INK, 0.06); shape(c, box(-0.105, -0.125, 0.21, 0.25, 0.03), null, "rgba(255,255,255,.8)", 0.022); c.beginPath(); c.moveTo(-0.06, -0.07); c.lineTo(0.06, -0.07); c.lineTo(-0.015, 0.09); strich(c, 0.05, "#fff"); });

// ---------- Stielaugen ----------
const STIEL = {   // Fuß, zwei Griffpunkte, Auge
  "": [[[0.2, -0.1], [0.1, -0.7], [0.3, -0.95], [0.4, -1.38]], [[0.62, -0.1], [0.66, -0.5], [0.96, -0.55], [1.14, -0.95]]],
  happy: [[[0.42, -0.1], [0.3, -0.65], [-0.25, -1.1], [0.16, -1.5]], [[0.62, -0.1], [0.74, -0.65], [1.29, -1.1], [0.88, -1.5]]],
  angry: [[[0.2, 0], [-0.3, -0.95], [-0.1, -1.8], [0.6, -1.34]], [[0.66, -0.02], [0.46, -0.85], [0.8, -1.2], [1.34, -0.74]]],
};
function auge(c, x, y, r, m, o, s, vorn) {
  const e = ell(x, y, r, r * 1.06), a = o.look ?? 0, lid = m === "sad" ? 0.17 : m === "angry" ? 0.36 : s < 0 ? 0.28 : 0.2;
  if (m === "happy" || o.blink) {
    shape(c, e, GRUEN[0], INK, L * 0.9); inside(c, e, () => shape(c, ell(x + r * 0.2, y + r * 0.5, r, r * 0.8), GRUEN[1], null));
    c.beginPath(); if (m === "happy") c.arc(x, y + r * 0.34, r * 0.56, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(x - r * 0.6, y); c.lineTo(x + r * 0.6, y); } strich(c, L * 1.05, INK);
    if (m === "happy") for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.55, y + r * 0.16); c.lineTo(x + k * r * 0.86, y + r * 0.02); strich(c, L * 0.7, INK); }
    return;
  }
  shape(c, e, "#fff", INK, L * 0.9);
  inside(c, e, () => {
    const pr = r * (m === "sad" ? 0.66 : m === "angry" ? 0.4 : 0.52), px = x + (m === "sad" ? -r * 0.02 : Math.cos(a) * r * 0.36), py = y + (m === "sad" ? -r * 0.06 : Math.sin(a) * r * 0.36 + (m ? 0.12 : 0.16) * r);
    shape(c, ell(px, py, pr, pr * 1.08), "#7a3a8f", null); shape(c, ell(px, py, pr * 0.76, pr * 0.84), INK, null);
    shape(c, ell(px - pr * 0.34, py - pr * 0.42, pr * 0.34), "#fff", null); shape(c, ell(px + pr * 0.36, py + pr * 0.36, pr * 0.17), "#fff", null);
    if (m === "sad") shape(c, ell(x, y + r * 0.98, r, r * 0.34), "rgba(130,220,255,.95)", null);
    const ly = y - r * 1.06 + r * 2.1 * lid, k = m === "angry" ? -s * 0.42 * r : m === "sad" ? s * 0.34 * r : 0.06 * r;   // Lid, schräg je Stimmung
    c.fillStyle = "#7cc22f"; c.beginPath(); c.moveTo(x - r * 1.2, y - r * 1.3); c.lineTo(x + r * 1.2, y - r * 1.3); c.lineTo(x + r * 1.2, ly + k); c.lineTo(x - r * 1.2, ly - k); c.fill();
    c.beginPath(); c.moveTo(x - r * 1.2, ly - k); c.lineTo(x + r * 1.2, ly + k); strich(c, L * 0.95, INK);
  });
  shape(c, e, null, INK, L * 0.9);
  if (!m) for (const [b, l] of [[-0.62, 1.4], [-0.32, 1.42], [-0.02, 1.34]]) { const w = b - 0.05; c.beginPath(); c.moveTo(x + Math.cos(w) * r, y + Math.sin(w) * r); c.lineTo(x + Math.cos(w - 0.12) * r * l, y + Math.sin(w - 0.12) * r * l); strich(c, L * 0.65, INK); }
}
function stiele(c, m, o, t, nur) {
  const st = STIEL[m], w = (i, k) => Math.sin(t * 1.8 + i * 2) * 0.02 * k;
  const p = i => c => { const [a, b, d, e] = st[i]; c.moveTo(...a); c.bezierCurveTo(b[0], b[1], d[0] + w(i, 1), d[1], e[0] + w(i, 2), e[1]); };
  const er = 0.3;
  if (nur === "rand") { for (const i of [0, 1]) { c.beginPath(); p(i)(c); strich(c, 0.24 + WEISS, "#fff"); shape(c, ell(st[i][3][0] + w(i, 2), st[i][3][1], er + WEISS / 2, er * 1.06 + WEISS / 2), "#fff", null); } return; }
  for (const i of [0, 1]) {
    c.beginPath(); p(i)(c); strich(c, 0.24 + L * 1.1, INK); strich(c, 0.24 - L * 0.5, GRUEN[1]); c.save(); c.translate(-0.045, -0.01); strich(c, 0.06, GRUEN[0]); c.restore();
    auge(c, st[i][3][0] + w(i, 2), st[i][3][1], er, m, o, i ? 1 : -1);
  }
}
// ---------- Körper ----------
const FX = 0.42, FY = 0.36;
const gesicht = c => { c.moveTo(-0.36, 0.4); c.bezierCurveTo(-0.4, -0.12, 0.02, -0.34, 0.44, -0.34); c.bezierCurveTo(0.9, -0.34, 1.22, 0, 1.22, 0.42); c.bezierCurveTo(1.22, 0.86, 0.9, 1.04, 0.44, 1.04); c.bezierCurveTo(0, 1.04, -0.34, 0.86, -0.36, 0.4); c.closePath(); };
const fuss = c => { c.moveTo(-1.5, 0.98); c.quadraticCurveTo(-1.18, 0.86, -0.98, 0.56); c.lineTo(0.5, 0.4); c.lineTo(0.7, 1.04); c.lineTo(-1.4, 1.06); c.quadraticCurveTo(-1.56, 1.06, -1.5, 0.98); c.closePath(); };
const tuer = (g = 0) => ell(0.36, 0.28, 0.86 + g, 0.8 + g, 0.1);
function mund(c, m, t) {
  const x = 0.56, y = 0.52;
  if (m === "happy") {
    const p = c => { c.moveTo(x - 0.36, y - 0.1); c.quadraticCurveTo(x, y + 0.02, x + 0.36, y - 0.1); c.bezierCurveTo(x + 0.34, y + 0.42, x - 0.34, y + 0.42, x - 0.36, y - 0.1); c.closePath(); };
    shape(c, p, "#8a1f3a", null); inside(c, p, () => { shape(c, ell(x, y + 0.32, 0.24, 0.16), "#ff7a92", null); shape(c, box(x - 0.12, y - 0.1, 0.24, 0.13, 0.03), "#fff", INK, 0.04); }); shape(c, p, null, INK, L * 0.95);
  } else if (m === "angry") {
    const p = c => { c.moveTo(x - 0.26, y + 0.2); c.quadraticCurveTo(x - 0.22, y - 0.1, x + 0.04, y - 0.08); c.quadraticCurveTo(x + 0.4, y - 0.1, x + 0.42, y + 0.16); c.quadraticCurveTo(x + 0.1, y + 0.3, x - 0.26, y + 0.2); c.closePath(); };
    shape(c, p, "#fff", null); inside(c, p, () => { for (const d of [-0.1, 0.07, 0.24]) { c.beginPath(); c.moveTo(x + d, y - 0.2); c.lineTo(x + d, y + 0.4); strich(c, 0.04, INK); } c.beginPath(); c.moveTo(x - 0.4, y + 0.07); c.lineTo(x + 0.5, y + 0.05); strich(c, 0.04, INK); }); shape(c, p, null, INK, L * 0.95);
  } else { c.beginPath(); c.moveTo(x - 0.34, y - 0.02); c.quadraticCurveTo(x, y + 0.3, x + 0.38, y - 0.06); strich(c, L * 1.05, INK); c.beginPath(); c.moveTo(x + 0.31, y - 0.13); c.quadraticCurveTo(x + 0.42, y - 0.1, x + 0.45, y + 0.01); strich(c, L * 0.8, INK); }
}
function figur(c, m, o) {
  const t = o.t || 0, sad = m === "sad", hx = sad ? -0.42 : -0.66, hy = sad ? -0.24 : -0.38, gh = sad ? 1.14 : 1.06;
  const wand = fn => at(c, hx, hy, m === "angry" ? 0.14 : 0, gh, fn);
  // Sticker-Rand zuerst, dann alles ohne Rand
  c.lineJoin = c.lineCap = "round";
  wand(() => { c.beginPath(); huelle(c); strich(c, WEISS, "#fff"); });
  c.beginPath(); tuer(0.05)(c); strich(c, WEISS + 0.05, "#fff");
  if (!sad) { for (const f of [fuss, gesicht]) { c.beginPath(); f(c); strich(c, WEISS, "#fff"); } stiele(c, m, o, t, "rand"); }
  at(c, hx + 0.5, hy + (sad ? 0.16 : 0.32), 0, 1, () => { rauch(c, m, t); kamin(c, m, t); });
  if (!sad) { shape(c, fuss, lin(c, 0.4, 1.05, [[0, GRUEN[1]], [1, GRUEN[2]]]), INK, L); c.beginPath(); c.moveTo(-1.3, 0.97); c.lineTo(-0.3, 0.95); strich(c, 0.05, GRUEN[0]); }
  wand(() => haus(c, m, t));
  nummer(c, sad ? 0.28 : -0.12, sad ? -1.06 : -1.12, o.seite);
  // Haustür: heller Rahmen, dahinter dunkel
  shape(c, tuer(0.05), INK, null); shape(c, tuer(), CREME, null); c.save(); c.beginPath(); tuer()(c); c.clip(); c.beginPath(); tuer(-0.03)(c); c.save(); c.translate(-0.03, -0.05); strich(c, 0.1, "#e2bd8a"); c.restore(); c.restore();
  shape(c, tuer(-0.13), "#2a1430", INK, L * 0.7);
  if (sad) {
    inside(c, tuer(-0.13), () => {
      shape(c, ell(0.36, 1.06, 0.75, 0.42), "#3f7a2c", INK, L * 0.8);
      for (const x of [0.12, 0.62]) { c.beginPath(); c.moveTo(x, 0.9); c.lineTo(x, 0.4); strich(c, 0.24, INK); strich(c, 0.14, GRUEN[2]); }
    });
    auge(c, 0.1, 0.28, 0.29, m, o, -1); auge(c, 0.67, 0.28, 0.29, m, o, 1);
    const q = c => { c.moveTo(0.92, 0.42); c.bezierCurveTo(1.04, 0.6, 1.06, 0.76, 0.93, 0.77); c.bezierCurveTo(0.8, 0.77, 0.82, 0.6, 0.92, 0.42); }; shape(c, q, "#9fe6ff", INK, 0.055);
    c.beginPath(); c.moveTo(-0.5, 1.06); c.lineTo(1.2, 1.06); strich(c, WEISS, "#fff"); shape(c, box(-0.42, 0.98, 1.56, 0.14, 0.06), "#9a5a35", INK, L * 0.8);
    return;
  }
  shape(c, gesicht, lin(c, -0.34, 1.04, [[0, GRUEN[0]], [0.42, GRUEN[1]], [1, GRUEN[2]]]), INK, L);
  inside(c, gesicht, () => {
    shape(c, ell(0.62, 0.98, 0.62, 0.2), "rgba(230,255,160,.42)", null);
    c.beginPath(); c.arc(0.42, 0.36, 0.62, -2.75, -2.15); strich(c, 0.09, "rgba(255,255,255,.7)");
    for (const x of [0.06, 1.06]) shape(c, ell(x, 0.44, 0.15, 0.11), m === "angry" ? "rgba(255,90,60,.75)" : "rgba(255,120,130,.7)", null);
    for (const [x, y, r] of [[-0.17, 0.12, 0.05], [-0.06, 0.02, 0.035], [-0.2, 0.7, 0.045]]) shape(c, ell(x, y, r), "rgba(70,140,30,.6)", null);
  });
  shape(c, gesicht, null, INK, L);
  // Stupsnase
  shape(c, ell(0.62, 0.28, 0.12, 0.085), GRUEN[0], INK, L * 0.7); shape(c, ell(0.59, 0.255, 0.045, 0.025), "#fff", null);
  if (m === "happy") { const h = c => { c.moveTo(0.52, -0.72); c.bezierCurveTo(0.12, -0.98, 0.3, -1.3, 0.52, -1.08); c.bezierCurveTo(0.74, -1.3, 0.92, -0.98, 0.52, -0.72); }; shape(c, h, "#ff6f9f", INK, L * 0.7); shape(c, ell(0.41, -1.04, 0.05, 0.035, -0.6), "#fff", null); }
  stiele(c, m, o, t);
  if (o.tee) tee(c, t); else mund(c, m, t);
}
/** Teepause: gespitzter Mund am Strohhalm, dampfende Tasse */
function tee(c, t) {
  shape(c, ell(0.78, 0.6, 0.12, 0.11), "#c94f5a", INK, L * 0.8);
  const halm = c => { c.moveTo(0.82, 0.6); c.bezierCurveTo(1.2, 0.3, 1.5, 0.2, 1.52, 0.72); }, T = c => { c.moveTo(1.2, 0.56); c.lineTo(1.84, 0.56); c.bezierCurveTo(1.84, 0.92, 1.7, 1.04, 1.52, 1.04); c.bezierCurveTo(1.34, 1.04, 1.2, 0.92, 1.2, 0.56); c.closePath(); }, h = c => { c.arc(1.84, 0.74, 0.13, -1.5, 1.7); };
  c.beginPath(); h(c); strich(c, 0.4, "#fff"); c.beginPath(); T(c); strich(c, WEISS, "#fff"); c.beginPath(); h(c); strich(c, 0.19, INK); strich(c, 0.07, "#fff");
  c.beginPath(); halm(c); strich(c, 0.16, INK); strich(c, 0.075, "#ff7bb0");
  shape(c, T, lin(c, 0.56, 1.04, [[0, "#ffffff"], [1, "#cfe0f5"]]), INK, L); inside(c, T, () => { c.beginPath(); c.moveTo(1.1, 0.78); c.lineTo(1.9, 0.78); strich(c, 0.1, "#2fa99b"); });
  for (const [x, k] of [[1.42, 0], [1.68, 1]]) { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(x + Math.sin(i * 0.55 + t * 3 + k) * 0.05, 0.42 - i * 0.035); strich(c, 0.075, "rgba(255,255,255,.95)"); }
}
let deck = 1;
const stil = {
  back(c) { deck = c.globalAlpha; c.globalAlpha = 0; },                              // eigene Silhouette statt der runden Grundform
  face: {
    eye: "shades", brow: "none", blush: false,
    under(c, ch, x, y, r, dir, lw, o, P) { c.globalAlpha = deck; const q = { ...o, seite: dir, look: o.look === undefined ? 0 : dir > 0 ? o.look : Math.PI - o.look }; at(c, x, y, 0, r * dir, () => figur(c, P.mood, q), r); },
    mouth() {},
  },
};

// ---------- Super ----------
/** Garten am Morgen, vom Schneckenauge aus: Riesensalat, Zaun, Gießkanne; Schnecken als Publikum */
function garten(c, t) {
  c.fillStyle = lin(c, -290, FT, [[0, "#57bfd6"], [0.45, "#a6e3d8"], [0.8, "#ffe9b8"], [1, "#ffd79a"]]); c.fillRect(-400, -400, K.W + 800, FT + 400);
  glow(c, 1320, 40, 460, "255,248,200", 0.95); shape(c, ell(1320, 40, 74), "#fff7cf", null);
  for (const [x, y, g] of [[230, -130, 1], [1500, -170, 0.8], [560, -60, 0.6]]) at(c, x + Math.sin(t * 0.2) * 8, y, 0, g, () => { c.beginPath(); for (const [a, b, r] of [[-90, 0, 42], [-30, -30, 60], [50, -18, 52], [110, 6, 34]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, TAU); } c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); });
  shape(c, c => { c.moveTo(-400, 170); for (let x = -400; x < 2300; x += 180) c.quadraticCurveTo(x + 90, 90 + (x % 360 ? 40 : 0), x + 180, 170); c.lineTo(2300, 340); c.lineTo(-400, 340); }, "#8ecfa6", null);
  for (let i = 0; i < 28; i++) { const x = -330 + i * 88; shape(c, poly([[x, 330], [x, 120], [x + 28, 88], [x + 56, 120], [x + 56, 330]]), i % 2 ? "#fff3dc" : "#fbe7c6", "#c49a70", 4); }
  for (const y of [160, 250]) { c.fillStyle = "#f4dab2"; c.fillRect(-400, y, 2600, 24); c.beginPath(); c.moveTo(-400, y + 25); c.lineTo(2200, y + 25); strich(c, 4, "#c49a70"); }
  const blatt = (x, y, w, h, rot, a, b) => at(c, x, y, rot, 1, () => { const p = c => { c.moveTo(-w * 0.12, 0); const n = 9; let l = [-w * 0.12, 0]; for (let k = 0; k <= n; k++) { const u = Math.PI * (1.12 - 1.24 * k / n), q = [Math.cos(u) * w * 0.5, -h * 0.55 - Math.sin(u) * h * 0.45], mx = (l[0] + q[0]) / 2, my = (l[1] + q[1]) / 2; c.quadraticCurveTo(mx * (k ? 1.16 : 1.5), k ? my - (h * 0.05) : my, ...q); l = q; } c.quadraticCurveTo(w * 0.42, -h * 0.1, w * 0.12, 0); c.closePath(); }; shape(c, p, lin(c, -h, 0, [[0, a], [1, b]]), "#2c6b35", 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h * 0.78); for (const [q, z] of [[0.3, 0.26], [0.5, 0.28]]) { c.moveTo(-w * z, -h * (q + 0.16)); c.lineTo(0, -h * q); c.lineTo(w * z, -h * (q + 0.16)); } strich(c, 5, "rgba(240,255,210,.6)"); });
  const salat = (x, y, g, a = "#a6e26a", b = "#56ab45") => at(c, x, y, 0, g, () => { for (const [rot, w, h] of [[0, 130, 190], [-0.42, 130, 180], [0.42, 130, 180], [-0.95, 120, 160], [0.95, 120, 160], [-0.2, 110, 130], [0.24, 110, 126]]) blatt(0, 0, w, h, rot, a, b); });
  salat(110, 345, 1.15); salat(1660, 345, 1.2); salat(330, 340, 0.66, "#e695bd", "#a04c88"); salat(1440, 340, 0.66, "#e695bd", "#a04c88");
  // Gießkanne
  at(c, 1330, 332, 0, 0.8, () => { c.beginPath(); c.arc(84, -86, 52, -1.7, 1.5); strich(c, 24, INK); strich(c, 14, "#3aa0b8"); shape(c, poly([[-60, -60], [-168, -150], [-150, -168], [-60, -104]]), "#2f8ba3", INK, 5); shape(c, poly([[-190, -138], [-140, -190], [-128, -170], [-168, -128]]), "#5bc4d8", INK, 5); shape(c, poly([[-74, -150], [74, -150], [92, 0], [-92, 0]]), linX(c, -90, 90, [[0, "#6fd3e3"], [0.5, "#3fa9c0"], [1, "#2a7f98"]]), INK, 5); shape(c, box(-84, -160, 168, 22, 8), "#8be3ef", INK, 5); });
  // eine einzige Schnecke auf der Zaunlatte
  [[230, "#9b7bff", "#ffe08a"]].forEach(([x, h, k], i) => { const y = 160 - Math.abs(Math.sin(t * 2 + i)) * 5; shape(c, c => { c.moveTo(x - 34, y); c.lineTo(x + 34, y); c.quadraticCurveTo(x + 42, y - 34, x + 24, y - 36); c.lineTo(x, y - 14); c.closePath(); }, k, INK, 4); shape(c, ell(x - 6, y - 24, 24), h, INK, 4); c.beginPath(); c.arc(x - 6, y - 24, 11, 0, 4.6); strich(c, 4, "rgba(10,18,50,.6)"); for (const d of [20, 34]) { c.beginPath(); c.moveTo(x + d - 2, y - 34); c.lineTo(x + d, y - 54); strich(c, 4, INK); shape(c, ell(x + d, y - 56, 5.5), "#fff", INK, 3); } });
  // sie ist beim Zuschauen eingeschlafen
  for (const [x, y, g] of [[286, 84, 13], [312, 54, 18], [346, 16, 25]]) { c.beginPath(); c.moveTo(x - g / 2, y - g / 2); c.lineTo(x + g / 2, y - g / 2); c.lineTo(x - g / 2, y + g / 2); c.lineTo(x + g / 2, y + g / 2); strich(c, g * 0.62, INK); strich(c, g * 0.26, "#fff"); }
  for (let i = 0; i < 90; i++) { const x = -60 + i * 22, h = 16 + streu(i)[0] * 26; shape(c, poly([[x - 9, 336], [x + (streu(i)[1] - 0.5) * 16, 332 - h], [x + 9, 336]]), i % 3 ? "#3f9a48" : "#62bb4e", null); }
}
/** Tempolimit 1, groß direkt am Ball. 0,0 = Fuß des Pfahls */
function schild(c) {
  const r = 66, y = -258, m = c => { c.moveTo(0, 0); c.lineTo(0, y); };
  c.beginPath(); m(c); strich(c, 40, "#fff"); shape(c, ell(0, y, r + 11), "#fff", null);
  c.beginPath(); m(c); strich(c, 28, INK); strich(c, 14, "#c98f56"); c.save(); c.translate(-3, 0); strich(c, 4, "#f1c88f"); c.restore();
  shape(c, ell(0, y, r), "#e2392f", INK, 8); shape(c, ell(0, y, r * 0.7), "#fff", null); c.beginPath(); c.arc(0, y, r * 0.86, -2.7, -1.7); strich(c, 6, "rgba(255,255,255,.65)");
  c.beginPath(); c.moveTo(-15, y - 18); c.lineTo(5, y - 33); c.lineTo(5, y + 32); strich(c, 17, INK);
}
/** Geschlossenes Schneckenhaus fürs Ballgepäck: runde Schale, Windung rollt sich sauber bis zum Fenster ein (Radius = 1) */
function schale(c) {
  const e = ell(0, 0, 1), D = 0.155, sw = (u, k = 1) => { const r = k * Math.exp(-D * u); return [Math.cos(1.9 + u) * r, Math.sin(1.9 + u) * r]; }, weg = (a, b, k = 1) => { for (let u = a; u <= b; u += 0.08) c.lineTo(...sw(u, k)); };
  shape(c, e, linX(c, -0.8, 0.9, [[0, ZIEGEL[1]], [1, ZIEGEL[2]]]), INK, 0.1);
  inside(c, e, () => {
    c.beginPath(); weg(0.9, TAU + 0.9, 0.84); strich(c, 0.17, ZIEGEL[0]);
    for (let i = 0; i < 15; i++) { const u = 0.2 + i / 15 * TAU; c.beginPath(); c.moveTo(...sw(u)); c.lineTo(...sw(u + TAU)); strich(c, 0.045, "rgba(110,16,34,.5)"); }
    c.beginPath(); weg(0, TAU * 1.55); strich(c, 0.24, "rgba(120,20,40,.4)"); c.beginPath(); weg(0, TAU * 1.6); strich(c, 0.105, INK);
    c.beginPath(); c.arc(0, 0, 0.82, -2.6, -1.9); strich(c, 0.08, "rgba(255,255,255,.75)");
  });
  shape(c, e, null, INK, 0.1);
  shape(c, ell(0.02, 0.02, 0.27), lin(c, -0.3, 0.3, [[0, "#fff6a8"], [1, "#ffc93a"]]), INK, 0.09);
  c.beginPath(); c.moveTo(0.02, -0.22); c.lineTo(0.02, 0.26); c.moveTo(-0.22, 0.02); c.lineTo(0.26, 0.02); strich(c, 0.06, INK);
}
/** Ball mit Haus und Stoppknopf, sonst nichts. 0,0 = Ballmitte, r = Ballradius */
const HG = 86;                                                                        // Hausradius
const dachVon = r => -r * 0.93 - HG * 1.86;
function ballhaus(c, t, r) {
  const hy = -r * 0.93 - HG * 0.88, kn = dachVon(r);
  const mulde = c => { c.moveTo(-70, -r * 0.86); c.quadraticCurveTo(-72, -r * 0.86 - 24, -52, -r * 0.86 - 25); c.quadraticCurveTo(0, -r * 0.86 + 3, 52, -r * 0.86 - 25); c.quadraticCurveTo(72, -r * 0.86 - 24, 70, -r * 0.86); c.quadraticCurveTo(0, -r * 1.02 + 22, -70, -r * 0.86); c.closePath(); };
  const platte = box(-68, kn - 8, 136, 28, 13), kuppel = c => { c.moveTo(-54, kn - 6); c.bezierCurveTo(-52, kn - 66, 52, kn - 66, 54, kn - 6); c.closePath(); };
  c.beginPath(); mulde(c); platte(c); kuppel(c); strich(c, 25, "#fff"); shape(c, ell(0, hy, HG + 12), "#fff", null);
  K.drawBall(c, "klassik", 0, 0, r, -0.25, 1, null, { t, floor: undefined });
  inside(c, ell(0, 0, r - 4), () => shape(c, ell(6, -r * 0.8, 74, 25), "rgba(16,20,60,.42)", null));   // Kontaktschatten auf dem Ball
  at(c, 0, hy, 0, HG, () => schale(c));
  inside(c, ell(0, hy, HG - 3), () => shape(c, ell(0, hy + HG * 1.02, 62, 24), "rgba(50,8,30,.5)", null));
  shape(c, mulde, lin(c, -r * 0.86 - 24, -r * 0.86 + 6, [[0, "#e0a566"], [1, "#94582f"]]), INK, 7);
  shape(c, kuppel, lin(c, kn - 54, kn, [[0, "#ff7a63"], [0.5, "#f0332f"], [1, "#b3162a"]]), INK, 7.5); c.beginPath(); c.moveTo(-32, kn - 26); c.quadraticCurveTo(-24, kn - 40, -4, kn - 41); strich(c, 8, "rgba(255,255,255,.9)");
  shape(c, platte, lin(c, kn - 8, kn + 20, [[0, "#ffe574"], [1, "#f0a81f"]]), INK, 7.5);
}
/** eine große Rasenrolle, vom Schuh wie ein Teppich aufgewickelt; x, y = Auflagepunkt der vorderen Stirnseite */
function rolle(c, x, y, R, t) {
  const cy = y - R, N = 60, tx = 46, ty = -96, F = [["#a6ec74", "#54b94f", "#23763d"], ["#c4f690", "#6fd05b", "#2f8f45"]];
  const lage = (k, fn) => at(c, tx * (1 - k / N), ty * (1 - k / N), 0, 1, fn), rund = ell(x, cy, R);
  shape(c, c => { c.ellipse(x + 34, y - 4, R * 1.25, 20, 0, 0, TAU); }, "rgba(0,30,20,.3)", null);
  for (let k = 0; k <= N; k++) lage(k, () => { c.beginPath(); rund(c); strich(c, 15, INK); });
  for (let k = 0; k <= N; k++) lage(k, () => { const f = F[(k / 15 | 0) % 2]; shape(c, rund, lin(c, cy - R, cy + R, [[0, f[0]], [0.45, f[1]], [1, f[2]]]), null); });
  c.beginPath(); for (let k = 0; k <= N; k++) { const a = -2.2; c.lineTo(x + tx * (1 - k / N) + Math.cos(a) * R * 0.99, cy + ty * (1 - k / N) + Math.sin(a) * R * 0.99); } strich(c, 7, "rgba(255,255,255,.55)");
  // Grashalme am Umriss
  for (let i = 0; i < 26; i++) { const a = Math.PI * 0.86 + i / 25 * Math.PI * 1.2, b = a + 0.25; shape(c, poly([[x + Math.cos(a - 0.05) * R, cy + Math.sin(a - 0.05) * R], [x + Math.cos(b) * (R + 13), cy + Math.sin(b) * (R + 13)], [x + Math.cos(a + 0.07) * R, cy + Math.sin(a + 0.07) * R]]), "#7ddc5a", INK, 3.5); }
  // Stirnseite: Erde und Gras in einer Spirale
  shape(c, rund, "#9a6238", INK, 7);
  inside(c, rund, () => {
    const sp = c => { for (let u = 0; u <= TAU * 2.35; u += 0.1) { const r = R - 9 - (R - 22) * u / (TAU * 2.35); c.lineTo(x + Math.cos(1.6 + u) * r, cy + Math.sin(1.6 + u) * r); } };
    c.beginPath(); sp(c); strich(c, 25, "#5a3222"); c.beginPath(); sp(c); strich(c, 16, "#6fd05b"); c.save(); c.translate(-1, -3); c.beginPath(); sp(c); strich(c, 4, "#c4f690"); c.restore();
  });
  shape(c, rund, null, INK, 7);
}
/** durchscheinender Sprungkopf; Alpha je Teil würde fleckig, darum über eine Zwischenfläche */
let GEIST = null;
function geist(c, x, y, r, t) {
  if (!GEIST) { GEIST = document.createElement("canvas"); GEIST.width = 560; GEIST.height = 640; }
  const g = GEIST.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, 560, 640); g.translate(280, 270);
  K.drawWornShoe(g, undefined, 0, 158, 62, -1, "#22d3ee", 0.1, t); K.drawHead(g, "nala", 0, 0, 130, { dir: -1, mood: "happy", t });
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(236,248,255,.27)"; g.fillRect(0, 0, 560, 640);
  c.save(); c.globalAlpha *= 0.96; const k = r / 130; c.drawImage(GEIST, x - 280 * k, y - 270 * k, 560 * k, 640 * k); c.restore();
}
function kaefer(c, t) {   // läuft nach rechts, schaut zurück
  for (const [i, x] of [-34, 0, 34].entries()) { const s = Math.sin(t * 16 + i * 2) * 9; c.beginPath(); c.moveTo(x, -10); c.lineTo(x + s - 4, 8); strich(c, 8, INK); }
  shape(c, c => { c.arc(56, -34, 27, 0, TAU); }, "#26304f", INK, 6);
  const p = c => { c.moveTo(-62, -8); c.bezierCurveTo(-66, -88, 50, -92, 54, -8); c.closePath(); };
  shape(c, p, lin(c, -70, -8, [[0, "#ff6a55"], [1, "#d62a3a"]]), INK, 6); inside(c, p, () => { for (const [x, y, r] of [[-34, -34, 10], [0, -52, 9], [-4, -20, 9], [28, -34, 9]]) shape(c, ell(x, y, r), INK, null); shape(c, ell(-22, -62, 16, 6, -0.4), "rgba(255,255,255,.6)", null); });
  for (const [x, y, a] of [[42, -46, -1], [66, -46, 1]]) { shape(c, ell(x, y, 13, 15), "#fff", INK, 5); shape(c, ell(x - 5, y + 2, 5.5), INK, null); c.beginPath(); c.moveTo(x - 12, y - (a < 0 ? 16 : 24)); c.lineTo(x + 12, y - (a < 0 ? 24 : 16)); strich(c, 5, INK); }
  c.beginPath(); c.arc(50, -18, 7, 3.6, 5.8); strich(c, 4.5, "#fff");
  for (const [x, b] of [[48, 40], [70, 78]]) { c.beginPath(); c.moveTo(x, -60); c.quadraticCurveTo(x, -84, b, -92); strich(c, 5, INK); shape(c, ell(b, -92, 5), INK, null); }
}
const BX = 756, BR = 108, BY = 576;
const superbild = {
  zeit: 1, arena: "stadion", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),   // Figuren zeichnet der Aufbau groß
  hinten(c, s) {
    const t = s.t; garten(c, t); at(c, 566, 640, -0.05, 1, () => schild(c));
    // Perlmuttspur: am Ball breit und frisch, nach hinten schmal, unten mit Tropfnasen; beginnt erst vor dem Tor
    const oben = u => 628 - 34 * u ** 0.7 + Math.sin(u * 9) * 4, unten = u => 640 + 48 * u ** 0.7 + Math.sin(u * 7 + 1) * 4, X = u => 150 + u * 640;
    const form = c => { c.moveTo(X(0), 634); for (let k = 1; k <= 20; k++) c.lineTo(X(k / 20), oben(k / 20)); c.lineTo(X(1), unten(1)); let v = 1; for (const [u, h] of [[0.86, 20], [0.72, 8], [0.6, 24], [0.46, 8], [0.34, 17], [0.2, 6], [0.08, 9]]) { const m = X((u + v) / 2), y = unten((u + v) / 2) + h; c.bezierCurveTo(X(v) - 18, unten(v) + 2, m + 22, y, m, y); c.bezierCurveTo(m - 22, y, X(u) + 18, unten(u) + 2, X(u), unten(u)); v = u; } c.quadraticCurveTo(X(0) - 34, 642, X(0), 634); c.closePath(); };
    c.beginPath(); form(c); strich(c, 20, "rgba(255,255,255,.75)");
    shape(c, form, linX(c, 150, 790, [[0, "#d9b8ff"], [1, "#b48cff"]]), INK, 6);
    inside(c, form, () => {
      ["#ff7fbe", "#ffb35c", "#ffe95e", "#7fe88f", "#62d2ff", "#a78bff"].forEach((f, i) => { c.beginPath(); const y = u => oben(u) + (unten(u) + 12 - oben(u)) * (i + 0.5) / 6; c.moveTo(X(0) - 20, 638); for (let k = 0; k <= 20; k++) c.lineTo(X(k / 20), y(k / 20)); strich(c, 19, f); });
      c.fillStyle = linX(c, 150, 790, [[0, "rgba(255,255,255,.35)"], [0.5, "rgba(255,255,255,.1)"], [1, "rgba(255,255,255,0)"]]); c.fillRect(100, 560, 720, 170);
      c.beginPath(); for (let k = 2; k <= 20; k++) c.lineTo(X(k / 20), oben(k / 20) + 12); strich(c, 7, "rgba(255,255,255,.95)");
      for (const [x, y, l] of [[505, 672, 74], [330, 662, 50], [620, 644, 44]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + 7, x + l, y); strich(c, 9, "rgba(255,255,255,.95)"); }
    });
    for (const [x, y, g] of [[560, 622, 22], [640, 676, 16], [478, 640, 14]]) shape(c, K.star(x, y, g * (0.85 + 0.15 * Math.sin(t * 4 + x)), g * 0.24, 4), "#fff", null);
  },
  vorn(c, s) {
    const t = s.t, z = Math.sin(t * 3) * 3, GX = 972 + z * 0.4, GY = 524, knopf = BY + dachVon(BR) - 50;
    // eine breite Erdfurche, die der Schuh in den Rasen zieht
    const rand = (y, k, a) => [Math.min(1196, 706 + k * 28), y + (streu(k + a)[0] - 0.5) * 11];
    const furche = c => { c.moveTo(690, 676); for (let k = 1; k < 18; k++) c.lineTo(...rand(645, k, 3)); for (let k = 17; k > 0; k--) c.lineTo(...rand(699, k, 40)); c.closePath(); };
    shape(c, furche, "#6e4029", INK, 7);
    inside(c, furche, () => { c.save(); c.translate(0, 17); shape(c, furche, lin(c, 640, 690, [[0, "#8a5430"], [1, "#b67c48"]]), null); c.restore(); for (let i = 0; i < 26; i++) { const [a, b] = streu(i + 5); shape(c, ell(880 + a * 300, 664 + b * 34, 3 + i % 4, 2.4 + i % 3), i % 2 ? "#6e4029" : "#d09a62", null); } });
    rolle(c, 1246, 696, 84, t);
    // Rettung: Sprungbahn mittig vom Scheitel hoch, hinter dem Sprungkopf unterbrochen, senkrecht auf den Knopf
    const TX = (GX + BX) / 2 + 6, TY = 6, hoch = c => { c.moveTo(GX - 4, 382); c.bezierCurveTo(GX + 84, 270, GX + 116, 60, TX + 100, 2); }, runter = c => { c.moveTo(TX - 100, 2); c.bezierCurveTo(BX - 40, 30, BX, 110, BX, knopf - 62); };
    c.beginPath(); hoch(c); runter(c); strich(c, 30, INK); shape(c, poly([[BX - 44, knopf - 66], [BX + 44, knopf - 66], [BX, knopf - 12]]), "#ffe14d", INK, 9); c.beginPath(); hoch(c); runter(c); strich(c, 16, "#ffe14d");
    geist(c, TX, TY, 78, t);
    // Gegnerin: ganzes Gesicht frei, nur die Wange ist am Ball plattgedrückt
    const haut = lin(c, -60, 100, [[0, "#9a5f40"], [1, "#7d4a30"]]);
    K.drawWornShoe(c, undefined, GX + 66, 654, 50, -1, "#22d3ee", 0.32, t);
    at(c, GX, GY, 0.1, 1, () => {
      K.drawHead(c, "nala", 0, 0, 106, { dir: -1, mood: "angry", look: Math.PI, t });
      inside(c, ell(0, 12, 95, 86), () => shape(c, box(-110, -50, 220, 170, 30), haut, null));
      // Wange quillt über und unter der Druckstelle heraus
      const w = c => { c.moveTo(-62, -14); c.bezierCurveTo(-92, -30, -122, -14, -112, 14); c.bezierCurveTo(-104, 36, -104, 50, -98, 66); c.bezierCurveTo(-92, 94, -58, 90, -46, 68); }; shape(c, w, "#a86a48", null); c.beginPath(); w(c); strich(c, 7, INK);
      shape(c, ell(-74, 30, 20, 26), "rgba(255,110,110,.55)", null); shape(c, ell(66, 34, 20, 15), "rgba(255,110,110,.45)", null);
      for (const [a, b, d, e] of [[-48, -40, -12, -24], [28, -24, 66, -40]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); strich(c, 14, "#2a1712"); }
      for (const [x, k] of [[-28, 1], [46, -1]]) { c.beginPath(); c.moveTo(x - 17 * k, -14); c.lineTo(x + 8 * k, 1); c.lineTo(x - 17 * k, 16); strich(c, 10, INK); }
      shape(c, box(-34, 38, 74, 32, 13), "#fff", INK, 7); c.beginPath(); c.moveTo(-34, 54); c.lineTo(40, 54); for (const x of [-10, 15]) { c.moveTo(x, 40); c.lineTo(x, 68); } strich(c, 4.5, INK);
      for (const [x, y, r] of [[112, -40, -0.9], [130, 4, -1.35]]) at(c, x, y, r + 2.2, 1.1, () => shape(c, c => { c.moveTo(0, -20); c.bezierCurveTo(16, 4, 12, 16, 0, 16); c.bezierCurveTo(-12, 16, -16, 4, 0, -20); }, "#9fe6ff", INK, 5));
    });
    at(c, BX + z * 0.4, BY, 0, 1, () => ballhaus(c, t, BR));
    for (const [x, y, r] of [[906, 646, 11], [962, 700, 10], [1000, 644, 8]]) { shape(c, poly([[x - r, y + r * 0.5], [x - r * 0.7, y - r * 0.6], [x + r * 0.1, y - r], [x + r, y - r * 0.2], [x + r * 0.7, y + r * 0.6]]), "#a56b3e", INK, 5); }
    // Frau Schneckenhaus trinkt derweil Tee
    K.schatten(c, 290, 150, 0.3, 678); K.drawHead(c, "idee", 296, 552, 110, { dir: 1, mood: "", look: 0.1, tee: true, t });
    // Der Marienkäfer hat den Schuss zu Fuß überholt
    at(c, 1520, 684, 0, 1.12, () => kaefer(c, t));
  },
};
export default { name: "Frau Schneckenhaus", satz: "Sie hat es nie eilig, denn sie ist überall schon zu Hause.", char: { skin: "#8fd436", hair: "#ad2f2c", acc: "#ff7a4d" }, stil, superName: "Kommt schon noch", superSatz: "Der langsamste Schuss der Welt schiebt alles weg. Nur ein Sprung obendrauf stoppt ihn.", superFarbe: "#b9f05a", superbild };
