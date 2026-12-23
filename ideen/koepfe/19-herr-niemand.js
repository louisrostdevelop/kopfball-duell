// Herr Niemand: unsichtbar bis auf Melone, Brille, Bart und Fliege. Super: Hütchenspiel mit drei mannshohen Melonen.
import * as K from "../kit.js";
const { INK, TAU, W, G, FT, at, blit, box, ell, glow, inside, layer, lin, linX, poly, rng, shape, star, strich } = K;
const PI = Math.PI, GOLD = ["#ffe9a0", "#ffc93c", "#c07c12"], PFAU = ["#2fe0c0", "#0fa596", "#06595f"], FILZ = ["#4a5380", "#232a4e", "#11152f"];
/** Form; weiss: nur der Sticker-Rand darunter */
const S = (c, B, p, f, lw = 0.075, line = INK) => { if (B) { c.beginPath(); p(c); c.lineJoin = c.lineCap = "round"; strich(c, B, "#fff"); c.fillStyle = "#fff"; c.fill(); } else shape(c, p, f, line, lw); };
const goldV = (c, a, b) => lin(c, a, b, [[0, GOLD[0]], [0.45, GOLD[1]], [1, GOLD[2]]]);

// ---------- Melone: 0,0 = Mitte der Krempe, Krempe ±1.28, Kuppe bis -1.12 ----------
const kuppe = c => { c.moveTo(-0.84, 0.04); c.bezierCurveTo(-0.98, -0.62, -0.72, -1.12, 0, -1.12); c.bezierCurveTo(0.72, -1.12, 0.98, -0.62, 0.84, 0.04); c.quadraticCurveTo(0, 0.24, -0.84, 0.04); c.closePath(); };
const krempe = c => { c.moveTo(-1.28, -0.2); c.bezierCurveTo(-1.42, -0.02, -1.1, 0.12, -0.8, 0.17); c.quadraticCurveTo(0, 0.32, 0.8, 0.17); c.bezierCurveTo(1.1, 0.12, 1.42, -0.02, 1.28, -0.2); c.bezierCurveTo(1.14, -0.24, 1.02, -0.06, 0.82, -0.03); c.quadraticCurveTo(0, 0.13, -0.82, -0.03); c.bezierCurveTo(-1.02, -0.06, -1.14, -0.24, -1.28, -0.2); c.closePath(); };
function melone(c, B = 0, lw = 0.075, innen = 0) {
  if (innen && !B) shape(c, ell(0, 0.12, 0.98, 0.2), lin(c, 0, 0.3, [[0, "#03272d"], [1, PFAU[2]]]), INK, lw);
  S(c, B, kuppe, lin(c, -1.12, 0.1, [[0, FILZ[0]], [0.5, FILZ[1]], [1, FILZ[2]]]), lw);
  if (!B) inside(c, kuppe, () => {
    c.beginPath(); c.ellipse(-0.4, -0.74, 0.15, 0.3, 0.62, 0, TAU); c.fillStyle = "rgba(190,205,255,.42)"; c.fill(); c.beginPath(); c.ellipse(0.62, -0.5, 0.1, 0.5, -0.12, 0, TAU); c.fillStyle = "rgba(47,224,192,.2)"; c.fill();
    const band = c => { c.moveTo(-1, -0.36); c.quadraticCurveTo(0, -0.18, 1, -0.36); c.lineTo(1, 0.1); c.quadraticCurveTo(0, 0.3, -1, 0.1); c.closePath(); };
    shape(c, band, linX(c, -0.9, 0.9, [[0, PFAU[2]], [0.3, PFAU[0]], [0.62, PFAU[1]], [1, PFAU[2]]]), INK, lw * 0.75);
  });
  if (!B) shape(c, kuppe, null, INK, lw);
  S(c, B, krempe, lin(c, -0.2, 0.28, [[0, "#5d6796"], [0.5, FILZ[1]], [1, FILZ[2]]]), lw);
  if (!B) { c.beginPath(); c.moveTo(-1.16, -0.08); c.bezierCurveTo(-1.0, 0.04, -0.5, 0.17, 0, 0.18); strich(c, 0.035, "rgba(200,212,255,.55)"); }
  // Pfauenfeder im Band
  at(c, 0.6, -0.28, 0.42, 1, () => {
    const f = c => { c.moveTo(0, 0.2); c.bezierCurveTo(-0.24, -0.06, -0.24, -0.5, 0.02, -0.66); c.bezierCurveTo(0.26, -0.48, 0.24, -0.06, 0, 0.2); };
    S(c, B, f, lin(c, -0.66, 0.2, [[0, "#7bf0a8"], [1, PFAU[1]]]), lw * 0.75); if (B) return;
    shape(c, ell(0.01, -0.36, 0.145, 0.18), GOLD[1], null); shape(c, ell(0.01, -0.33, 0.1, 0.12), "#1d50d8", null); shape(c, ell(0.01, -0.3, 0.05, 0.065), INK, null);
  });
}
// ---------- Bart, Brille, Fliege ----------
/** Zwirbelbart: Hälfte nach rechts; Spitzen kringeln, hängen oder zacken */
const BART = {
  "": c => { c.moveTo(0, -0.1); c.bezierCurveTo(0.2, -0.24, 0.42, -0.1, 0.6, 0.02); c.bezierCurveTo(0.76, 0.12, 0.96, 0.02, 0.9, -0.16); c.bezierCurveTo(1.14, 0.0, 1.02, 0.3, 0.72, 0.3); c.bezierCurveTo(0.44, 0.32, 0.2, 0.26, 0, 0.08); c.closePath(); },
  happy: c => { c.moveTo(0, -0.04); c.bezierCurveTo(0.2, -0.2, 0.42, -0.02, 0.6, 0.02); c.bezierCurveTo(0.86, 0.06, 1.06, -0.18, 0.96, -0.38); c.bezierCurveTo(0.88, -0.52, 0.68, -0.42, 0.76, -0.28); c.bezierCurveTo(0.56, -0.4, 0.68, -0.68, 0.94, -0.62); c.bezierCurveTo(1.28, -0.52, 1.24, 0.02, 0.94, 0.22); c.bezierCurveTo(0.62, 0.42, 0.22, 0.34, 0, 0.14); c.closePath(); },
  sad: c => { c.moveTo(0, -0.12); c.bezierCurveTo(0.24, -0.2, 0.5, -0.04, 0.62, 0.2); c.bezierCurveTo(0.7, 0.4, 0.78, 0.5, 0.94, 0.52); c.bezierCurveTo(0.76, 0.7, 0.52, 0.58, 0.42, 0.4); c.bezierCurveTo(0.32, 0.22, 0.16, 0.14, 0, 0.1); c.closePath(); },
  angry: c => { [[0, -0.14], [0.36, -0.2], [0.5, 0.0], [0.86, -0.34], [0.88, -0.04], [1.34, -0.3], [0.98, 0.34], [0.74, 0.16], [0.5, 0.46], [0.3, 0.16], [0, 0.14]].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); },
};
function bart(c, m, B) {
  for (const s of [-1, 1]) at(c, 0, 0, 0, s, () => { S(c, B, BART[m], lin(c, -0.35, 0.4, [[0, "#c8702f"], [0.5, "#8e451c"], [1, "#54230f"]]), 0.065); if (!B) inside(c, BART[m], () => { c.beginPath(); c.moveTo(0.1, -0.02); c.bezierCurveTo(0.3, -0.1, 0.45, 0.04, 0.64, 0.12); if (m !== "sad" && m !== "angry") c.bezierCurveTo(0.8, 0.16, 0.98, 0.1, 1.0, -0.1); strich(c, 0.055, "rgba(255,226,170,.8)"); }); }, 1);
  S(c, B, ell(0, 0.0, 0.1, 0.12), "#7a3818", 0.055);
}
const GL = [-0.4, 0.4], GR = 0.33;
function brille(c, m, o, dir, t, B) {
  for (const s of [-1, 1]) { const p = c => { c.moveTo(s * 0.76, -0.04); c.quadraticCurveTo(s * 1.0, -0.16, s * 1.08, 0.08); }; c.beginPath(); p(c); if (B) strich(c, B + 0.06, "#fff"); else { strich(c, 0.15, INK); strich(c, 0.065, GOLD[1]); } }
  if (B) { for (const x of GL) S(c, B + 0.1, ell(x, 0, GR), "#fff"); return; }
  const look = o.look ?? 0, lx = Math.cos(look) * dir * 0.1, ly = Math.sin(look) * 0.1;
  GL.forEach((x, i) => {
    const g = ell(x, 0, GR);
    shape(c, g, lin(c, -GR, GR, [[0, "#ffffff"], [0.6, "#eafcf8"], [1, "#b8eae0"]]), null);
    inside(c, g, () => {
      if (m === "happy") { c.beginPath(); c.arc(x, 0.12, 0.2, PI * 1.08, PI * 1.92); strich(c, 0.095, INK); }
      else if (o.blink) { c.beginPath(); c.moveTo(x - 0.2, 0.02); c.lineTo(x + 0.2, 0.02); strich(c, 0.08, INK); }
      else {
        const px = m === "sad" ? 0.03 : m === "angry" ? (i ? -0.06 : 0.06) : lx, py = m === "sad" ? 0.1 : m === "angry" ? 0.07 : ly, r = m === "angry" ? 0.15 : 0.185;
        shape(c, ell(x + px, py, r, r * 1.08), INK, null); shape(c, ell(x + px, py, r * 0.72, r * 0.78), PFAU[1], null); shape(c, ell(x + px, py, r * 0.45, r * 0.5), INK, null); shape(c, ell(x + px - r * 0.34, py - r * 0.4, r * 0.3), "#fff", null);
      }
      { c.beginPath(); c.moveTo(x - 0.26, 0.12); c.lineTo(x - 0.06, -0.28); strich(c, 0.05, "rgba(255,255,255,.95)"); }
    });
    c.beginPath(); g(c); strich(c, 0.175, INK); strich(c, 0.09, GOLD[1]); c.beginPath(); c.arc(x, 0, GR, PI * 1.1, PI * 1.65); strich(c, 0.05, "#fff3bd"); c.beginPath(); c.arc(x, 0, GR, 0.2, 1.4); strich(c, 0.045, GOLD[2]);
  });
  c.beginPath(); c.moveTo(-0.1, -0.05); c.quadraticCurveTo(0, -0.16, 0.1, -0.05); strich(c, 0.16, INK); strich(c, 0.075, GOLD[1]);
}
function brauen(c, m, B) {
  const P = { angry: [[-0.8, -0.54, -0.46, -0.42, -0.1, -0.12], [0.1, -0.12, 0.46, -0.42, 0.8, -0.54]] }[m]; if (!P) return;
  for (const q of P) { c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(...q.slice(2)); if (B) strich(c, 0.24 + B, "#fff"); else { strich(c, 0.24, INK); strich(c, 0.09, "#d27a3a"); } }
}
function fliege(c, B) {
  for (const s of [-1, 1]) { const p = c => { c.moveTo(0, 0); c.bezierCurveTo(s * 0.2, -0.1, s * 0.36, -0.32, s * 0.52, -0.24); c.quadraticCurveTo(s * 0.62, 0, s * 0.52, 0.24); c.bezierCurveTo(s * 0.36, 0.32, s * 0.2, 0.1, 0, 0); }; S(c, B, p, lin(c, -0.28, 0.28, [[0, PFAU[0]], [1, PFAU[2]]]), 0.07); if (!B) inside(c, p, () => { for (const [x, y] of [[0.22, 0.0], [0.38, -0.13], [0.38, 0.12], [0.53, 0.0]]) shape(c, ell(s * x, y, 0.05), GOLD[1], null); }); }
  S(c, B, box(-0.11, -0.13, 0.22, 0.26, 0.07), GOLD[1], 0.065);
}
/** Unsichtbare Ohren: nur gestrichelt */
const ohr = s => c => { c.moveTo(s * 0.1, -0.98); c.bezierCurveTo(s * 0.02, -1.5, s * 0.2, -1.94, s * 0.46, -1.94); c.bezierCurveTo(s * 0.78, -1.9, s * 0.72, -1.3, s * 0.54, -0.84); };
const HUT = { "": [0.02, -0.84, -0.09, 0.94], happy: [0.5, -2.42, 0.36, 0.8], sad: [-0.1, -0.74, -0.24, 0.94], angry: [0.04, -0.88, 0.1, 0.96] };
const TON = { "": ["170,225,255", "#fff"], happy: ["255,220,110", "#ffe27a"], sad: ["90,150,255", "#8fc4ff"], angry: ["255,90,80", "#ff8a78"] };   // nur die Strichfarbe nimmt die Stimmung an
/** Der Kopf selbst: fast nichts, nur eine gestrichelte Linie; klein gröber gestrichelt */
function glas(c, m, t, klein) {
  const [f, li] = TON[m], N = klein ? 9 : 15, B = klein ? 0.27 : 0.17, b = klein ? 0.14 : 0.085, wackel = m === "happy" ? Math.sin(t * 5) * 0.04 : 0;
  shape(c, ell(0, 0, 1), `rgba(${f},.1)`, null); c.lineCap = "round";
  for (const [w, col] of [[B, INK], [b, li]]) {
    for (let i = 0; i < N; i++) { const a = (i + 0.25) / N * TAU; c.beginPath(); c.arc(0, 0, 1, a, a + TAU / N * 0.5); strich(c, w, col); }
    if (m === "happy") for (const s of [-1, 1]) at(c, 0, 0, wackel * s, 1, () => { c.save(); c.beginPath(); ohr(s)(c); if (w === B) { c.fillStyle = `rgba(${f},.28)`; c.fill(); } c.setLineDash(klein ? [0.85, 0.24] : [0.2, 0.2]); strich(c, w, col); c.restore(); });
  }
}
function figur(c, m, o, dir, t, B) {
  const h = HUT[m], F = 0.1, wipp = m === "happy" ? Math.sin(t * 6) * 0.04 : m === "angry" ? Math.sin(t * 14) * 0.015 : 0;
  if (m === "angry") for (const s of [-1, 1]) { const w = c => { for (const [x, y, q] of [[1.24, -0.16, 0.13], [1.42, -0.3, 0.19], [1.52, -0.56, 0.24]]) { const X = s * x + F, Y = y - t * 0.3 % 0.12; c.moveTo(X + q, Y); c.arc(X, Y, q, 0, TAU); } }; c.beginPath(); w(c); strich(c, B ? 0.14 + B : 0.14, B ? "#fff" : INK); if (!B) { c.fillStyle = "#e6eeff"; c.fill(); } }   // die Brille dampft
  at(c, 0, 1.07, m === "sad" ? 0.1 : m === "happy" ? -0.1 : 0, 0.86, () => fliege(c, B));
  at(c, F, -0.08, 0, 1, () => brille(c, m, o, dir, t, B));
  at(c, F, m === "sad" ? 0.44 : m === "angry" ? 0.54 : 0.48, 0, m === "" ? 0.86 : m === "sad" ? 0.98 : 0.9, () => bart(c, m, B));
  if (m === "sad") at(c, 1.0, 0.42 + Math.sin(t * 2) * 0.03, 0, 1, () => {   // eine große Träne
    const p = c => { c.moveTo(0, -0.5); c.bezierCurveTo(0.12, -0.24, 0.3, -0.1, 0.3, 0.1); c.arc(0, 0.1, 0.3, 0, PI); c.bezierCurveTo(-0.3, -0.1, -0.12, -0.24, 0, -0.5); c.closePath(); }; S(c, B, p, lin(c, -0.5, 0.4, [[0, "#c9f1ff"], [1, "#2f9dff"]]), 0.075); if (!B) shape(c, ell(-0.1, 0.12, 0.06, 0.11), "#fff", null); });
  at(c, h[0], h[1] + wipp, h[2], h[3], () => melone(c, B, 0.08, m === "happy"));
  at(c, F, 0, 0, 1, () => brauen(c, m, m === "angry" ? B : 0));
  if (m === "happy" && !B) for (const [x, y, r] of [[-0.98, -1.06, 0.2], [-0.62, -1.62, 0.15], [1.2, -0.92, 0.17]]) shape(c, star(x, y, r, r * 0.4, 4), GOLD[0], INK, 0.045);
}
let alt = 1;
const stil = {
  back(c) { alt = c.globalAlpha; c.globalAlpha = 0; },                                             // der Kopf selbst bleibt weg
  face: { eye: "slim", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) { c.globalAlpha = alt; const m = o.mood || (o.effort ? "angry" : ""); at(c, x, y, 0, dir * r, () => { glas(c, m, o.t || 0, r < 70); figur(c, m, o, dir, o.t || 0, r < 70 ? 0.14 : 0.11); figur(c, m, o, dir, o.t || 0, 0); }, r); },
};

// ---------- Kulisse: altes Varieté ----------
const R = { x0: -60, x1: W + 60, y0: -420, y1: 760 };
function falte(c, x0, x1, y0, y1, b, f) { for (let x = x0; x < x1; x += b) { c.fillStyle = linX(c, x, x + b, [[0, f[2]], [0.35, f[0]], [0.6, f[1]], [1, f[2]]]); c.fillRect(x, y0, b + 1, y1 - y0); } }
function buehne(c) {
  falte(c, -60, W + 60, -420, FT + 6, 78, ["#25a597", "#178479", "#0c5c5b"]);
  c.fillStyle = lin(c, -300, FT, [[0, "rgba(3,30,48,.62)"], [0.5, "rgba(3,40,50,.1)"], [1, "rgba(3,30,48,.35)"]]); c.fillRect(-60, -420, W + 120, 760);
  glow(c, 905, 130, 640, "255,236,170", 0.75, 0.62);
  for (let x = -60; x < W + 60; x += 26) shape(c, box(x + 3, 300, 20, 30, 5), goldV(c, 300, 332), "#6b4208", 2.5); shape(c, box(-80, 286, W + 160, 18, 6), goldV(c, 286, 304), INK, 4);
  // Dielenboden
  K.boden(c, R, "#e9bf86", "#dcab6e", "rgba(255,250,225,.75)", "#4b2338"); c.strokeStyle = "rgba(120,66,30,.28)"; c.lineWidth = 3; for (const y of [352, 380, 416, 462, 520, 592, 676]) { c.beginPath(); c.moveTo(-60, y); c.lineTo(W + 60, y); c.stroke(); }
  glow(c, 905, 600, 720, "255,246,205", 0.6, 0.3);
  // Samt oben und an den Seiten
  for (const s of [0, 1]) at(c, s ? W : 0, 0, 0, s ? -1 : 1, () => {
    const v = c => { c.moveTo(-80, -430); c.lineTo(330, -430); c.bezierCurveTo(300, -150, 210, 20, 78, 92); c.bezierCurveTo(92, 180, 88, 260, 100, 330); c.lineTo(-80, 330); c.closePath(); }; shape(c, v, null, INK, 14); inside(c, v, () => { falte(c, -80, 340, -430, 340, 66, ["#8c3a86", "#62235f", "#3d1242"]); c.fillStyle = lin(c, -300, 330, [[0, "rgba(20,0,40,.4)"], [1, "rgba(20,0,40,0)"]]); c.fillRect(-90, -430, 440, 780); }); shape(c, v, null, INK, 7);
    shape(c, box(-80, 74, 172, 30, 12), goldV(c, 74, 104), INK, 6); shape(c, c => { c.moveTo(62, 104); c.lineTo(50, 160); c.lineTo(88, 160); c.lineTo(78, 104); c.closePath(); }, goldV(c, 104, 160), INK, 5);
  }, 1);
  for (let i = 0; i < 9; i++) { const x = -20 + i * 201, p = c => { c.moveTo(x - 2, -430); c.lineTo(x - 2, -212); c.quadraticCurveTo(x + 100, -128, x + 203, -212); c.lineTo(x + 203, -430); c.closePath(); }; inside(c, p, () => { falte(c, x - 2, x + 204, -430, -100, 34, ["#8c3a86", "#62235f", "#3d1242"]); c.beginPath(); c.moveTo(x - 2, -218); c.quadraticCurveTo(x + 100, -134, x + 203, -218); strich(c, 20, GOLD[1]); }); shape(c, p, null, INK, 6); }
}
/** Der Schatten verrät ihn: ein Hase mit Fliege, der winkt. Eine einzige geschlossene Fläche (deckend gezeichnet, als Ganzes durchscheinend) */
function hase(c) {
  c.fillStyle = c.strokeStyle = "#022630"; c.lineJoin = c.lineCap = "round"; const F = p => { c.beginPath(); p(c); c.fill(); };
  // Körper mit Schultern
  F(c => { c.moveTo(-0.5, 0.6); c.bezierCurveTo(-1.1, 1.0, -1.3, 1.8, -1.25, 3.3); c.lineTo(1.25, 3.3); c.bezierCurveTo(1.3, 1.8, 1.1, 1.0, 0.5, 0.6); c.closePath(); });
  // Kopf mit dicken Backen, Schnauze nach rechts
  F(c => { c.moveTo(-0.62, -0.72); c.bezierCurveTo(-0.98, -0.4, -0.86, -0.12, -1.04, 0.14); c.bezierCurveTo(-1.24, 0.5, -0.84, 0.94, -0.36, 0.86); c.quadraticCurveTo(0.1, 1.02, 0.52, 0.86); c.bezierCurveTo(0.86, 0.94, 1.06, 0.76, 1.14, 0.56); c.bezierCurveTo(1.46, 0.54, 1.5, 0.14, 1.2, 0.06); c.bezierCurveTo(0.94, -0.06, 0.96, -0.46, 0.66, -0.74); c.quadraticCurveTo(0, -1.04, -0.62, -0.72); c.closePath(); });
  // Ohren: eins steht, eins knickt
  F(c => { c.moveTo(-0.66, -0.6); c.bezierCurveTo(-1.02, -1.3, -1.06, -2.3, -0.66, -2.4); c.bezierCurveTo(-0.24, -2.4, -0.1, -1.5, -0.08, -0.7); c.closePath(); });
  F(c => { c.moveTo(0.06, -0.7); c.bezierCurveTo(0.1, -1.5, 0.24, -2.16, 0.62, -2.16); c.bezierCurveTo(1.0, -2.24, 1.56, -1.9, 1.62, -1.28); c.bezierCurveTo(1.38, -1.1, 1.06, -1.3, 0.92, -1.5); c.bezierCurveTo(0.9, -1.2, 0.82, -0.9, 0.66, -0.6); c.closePath(); });
  // Schnurrhaare, winkender Arm aus der Schulter, Pfote
  for (const [a, b] of [[0.2, -0.02], [0.4, 0.42]]) { c.beginPath(); c.moveTo(1.2, a); c.lineTo(1.86, b); c.lineWidth = 0.05; c.stroke(); }
  F(c => { c.moveTo(0.5, 0.95); c.bezierCurveTo(1.2, 1.2, 1.7, 1.2, 1.92, 0.4); c.lineTo(2.42, 0.5); c.bezierCurveTo(2.3, 1.7, 1.6, 2.1, 0.8, 1.9); c.closePath(); });
  F(ell(2.24, 0.2, 0.42, 0.46)); for (const [x, y, w] of [[1.95, -0.2, -0.4], [2.28, -0.34, 0.05], [2.6, -0.16, 0.5]]) F(ell(x, y, 0.17, 0.3, w));
  for (const q of [-1, 1]) F(c => { c.moveTo(0, 1.05); c.lineTo(q * 0.6, 0.76); c.lineTo(q * 0.6, 1.36); c.closePath(); });
}
function ohrenschatten(c, x, y, r, t) { const l = layer("niemand-hase", 0, 0, 480, 520, b => at(b, 170, 230, 0, 84, () => hase(b))); c.save(); c.beginPath(); c.rect(-60, -420, W, 706); c.clip(); c.globalAlpha *= 0.86; at(c, x, y + 160, Math.sin(t * 1.6) * 0.025, r / 84, () => { c.translate(-170, -390); blit(c, l); }); c.restore(); }
/** Kräftiger Bogenpfeil von a nach b, Scheitel bei y=h */
function bogenpfeil(c, a, b, h, w, f) {
  const [x0, y0] = a, [x1, y1] = b, d = Math.sign(x1 - x0), sp = 58, e = [x1 - d * 8, y1 - sp * 0.8], k = [x0 + (x1 - x0) * 0.06, h], q = [x1 - (x1 - x0) * 0.06, h];
  const A = Math.atan2(y1 - q[1], x1 - q[0]), L = c => { c.moveTo(x0, y0); c.bezierCurveTo(...k, ...q, ...e); }, S = c => { for (const [i, [u, v]] of [[0, 0], [-sp, -w * 1.25], [-sp, w * 1.25]].entries()) { const X = x1 + Math.cos(A) * u - Math.sin(A) * v, Y = y1 + Math.sin(A) * u + Math.cos(A) * v; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); };
  c.lineCap = c.lineJoin = "round"; c.beginPath(); L(c); strich(c, w + 14, INK); c.beginPath(); S(c); strich(c, 14, INK);
  const g = linX(c, x0, x1, [[0, f[1]], [1, f[0]]]); c.beginPath(); L(c); strich(c, w, g); c.beginPath(); S(c); c.fillStyle = f[0]; c.fill();
}
const RAND = (c, p, f, l = 7) => { c.beginPath(); p(c); c.lineJoin = "round"; strich(c, 22, "#fff"); shape(c, p, f, INK, l); };
const guckaugen = (c, x, y, bx, t) => { const zu = (t % 3) > 2.85 ? 0.15 : 1; for (const s of [-1, 1]) { shape(c, ell(x + s * 17, y, 13, 15 * zu), "#fff", null); shape(c, ell(x + s * 17 + bx, y + 2, 7, 9 * zu), INK, null); } };
/** Fast zu: vom Hasen nur ein Ohr, zwei Augen und eine Pfote mit Möhre. 0,0 = Boden unter dem Hut */
function hasenrest(c, t) {
  guckaugen(c, 2, -34, 6, t); const lk = lin(c, -150, 0, [[0, "#fffaf2"], [1, "#dcd3ea"]]);
  at(c, 96, -46, 0.8 + Math.sin(t * 3) * 0.05, 1, () => { const o = c => { c.moveTo(-20, 14); c.bezierCurveTo(-34, -50, -26, -118, 2, -122); c.bezierCurveTo(30, -118, 34, -50, 20, 14); c.closePath(); }; RAND(c, o, lk); shape(c, ell(1, -58, 11, 42), "#ff9fb8", null); });
  at(c, -112, -22, -0.95, 1, () => { for (const a of [-0.5, 0, 0.5]) at(c, 0, -40, a, 1, () => RAND(c, ell(0, -18, 8, 22), "#4fc25a", 5)); const m = c => { c.moveTo(-20, -38); c.quadraticCurveTo(0, -52, 20, -38); c.quadraticCurveTo(16, 10, 0, 48); c.quadraticCurveTo(-16, 10, -20, -38); c.closePath(); }; RAND(c, m, linX(c, -20, 20, [[0, "#ffab4a"], [1, "#f06a18"]]), 6); c.beginPath(); c.moveTo(-14, -18); c.lineTo(-2, -15); c.moveTo(12, 0); c.lineTo(1, 2); strich(c, 4, "#c44d0c"); });
  RAND(c, ell(-84, -14, 26, 19), "#fffaf2", 6); for (const x of [-92, -78]) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x, 0); strich(c, 4, INK); }
}
/** Vom Schmetterling nur eine Flügelspitze, Fühler und Augen */
function falterrest(c, t) {
  guckaugen(c, -4, -34, -6, t + 1); const f = Math.sin(t * 9) * 0.06;
  at(c, 70, -40, 0.1 + f, 1.05, () => { RAND(c, ell(44, 14, 30, 20, 0.3), "#8fd8ff", 6); const p = c => { c.moveTo(-10, 6); c.bezierCurveTo(8, -52, 72, -70, 86, -34); c.bezierCurveTo(92, 0, 40, 18, -10, 8); c.closePath(); }; RAND(c, p, lin(c, -56, 12, [[0, "#e3c8ff"], [1, "#9a6bf0"]]), 6); shape(c, ell(56, -28, 15), "#fff3a8", INK, 4); shape(c, ell(56, -28, 6), "#6a3fd0", null); });
  for (const [w, k] of [[24, "#fff"], [10, INK]]) for (const [q, h] of [[-158, -62], [-150, -14]]) { c.beginPath(); c.moveTo(-60, -20); c.bezierCurveTo(-90, -14, q + 30, h + (h < -30 ? 40 : 10), q, h); c.lineCap = "round"; strich(c, w, k); c.beginPath(); c.arc(q, h, 9, 0, TAU); c.fillStyle = k; c.fill(); strich(c, w * 0.5, k); }
}
function handschuh(c, x, y, r, g, sp) { at(c, x, y, r, g * sp, () => { for (const B of [22, 0]) { const T = (p, f, l) => { if (B) { c.beginPath(); p(c); strich(c, B, "#fff"); } else shape(c, p, f, INK, l); }; T(box(-24, 24, 48, 24, 7), PFAU[1], 7); for (const [a, l, q] of [[-0.42, 50, -16], [-0.08, 60, -2], [0.3, 54, 12]]) at(c, q, -12, a, 1, () => T(box(-9, -l, 18, l + 10, 9), "#fff", 7)); at(c, 22, 8, 1.1, 1, () => T(box(-9, -38, 18, 44, 9), "#fff", 7)); T(box(-26, -20, 52, 48, 18), "#fff", 7); if (!B) { shape(c, box(-22, -18, 44, 30, 12), "#fff", null); c.beginPath(); for (const q of [-9, 0, 9]) { c.moveTo(q, -4); c.lineTo(q, 14); } strich(c, 4, "#a9b6d6"); } } }, g); }
const HX = [616, 918, 1214], HB = 646;
function staunen(c, r, dir) { const x0 = dir * r * 0.14; for (const s of [-1, 1]) { shape(c, ell(x0 + s * r * 0.31, -r * 0.06, r * 0.27, r * 0.33), "#fff", INK, r * 0.06); shape(c, ell(x0 + s * r * 0.31 + dir * r * 0.12, r * 0.03, r * 0.12), INK, null); shape(c, ell(x0 + s * r * 0.31 + dir * r * 0.08, -r * 0.03, r * 0.04), "#fff", null); } shape(c, ell(x0 + dir * r * 0.03, r * 0.5, r * 0.15, r * 0.18), "#7a1f2b", INK, r * 0.07); }
const superbild = {
  zeit: 1, arena: "stadion", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),             // Figuren und Ball zeichnet der Aufbau groß
  hinten(c, s) { blit(c, layer("niemand-buehne", R.x0, R.y0, R.x1, R.y1, buehne)); ohrenschatten(c, 374, 92, 84, s.t); },
  vorn(c, s) {
    const t = s.t, HG = 112, hut = (x, y, w, g, i) => at(c, x, y, w, g, () => { melone(c, 0.17, 0.06, i); melone(c, 0, 0.06, i); });
    // zwei Hüte tauschen gerade die Plätze: hin und zurück, einer ist unterwegs
    bogenpfeil(c, [HX[0] - 26, 440], [HX[2] + 34, 442], 40, 32, ["#ffd23f", "#e08a10"]); c.save(); c.globalAlpha *= 0.6; at(c, 756, 158, -0.5, 66, () => melone(c, 0, 0.07)); c.restore(); bogenpfeil(c, [HX[2] - 40, 440], [HX[0] + 52, 446], 150, 32, ["#ffffff", "#a9c8e8"]);
    for (const [x, w] of [[HX[0], 140], [HX[1], 120], [HX[2], 140]]) K.schatten(c, x, w, 0.34, HB + 6);
    glow(c, HX[1], 560, 290, "255,214,60", 1, 0.8);
    // links und rechts: fast zu, darunter lugt nur etwas hervor
    for (const [x, w, f] of [[HX[0], 0.07, hasenrest], [HX[2], -0.07, falterrest]]) { shape(c, box(x - 100, HB - 96, 200, 100, 34), "#0a1030", null); at(c, x, HB, 0, 1, () => f(c, t)); hut(x, HB - 88 + Math.sin(t * 3 + x) * 2, w, HG); }
    // Mitte, hoch gelüftet: hier steckt der Ball
    K.drawBall(c, "klassik", HX[1], 580, 66, 0.4, 1, null, { t }); hut(HX[1] - 6, 420 + Math.sin(t * 2.4) * 4, -0.2, HG, 1);
    for (const [x, y, g] of [[HX[1] + 96, 520, 24], [HX[1] - 94, 540, 19]]) shape(c, star(x, y, g * (1 + Math.sin(t * 5 + x) * 0.12), g * 0.36, 4), "#fff6c8", INK, 5);
    // Herr Niemand dirigiert
    K.schatten(c, 258, 112, 0.28, 660); at(c, 258, 452 + Math.sin(t * 2) * 4, 0, 1, () => { K.drawWornShoe(c, undefined, 14, 180, 46, 1, "#ff6b1a", 0, t); K.drawHead(c, "idee", 0, 0, 108, { dir: 1, mood: "", look: 0, t }); }); handschuh(c, 426, 396, 0.35, 0.84, 1);
    // Gegnerin hat auf den falschen Hut gesetzt
    K.schatten(c, 1514, 105, 0.28, 660); at(c, 1514, 512, 0, 1, () => { K.drawWornShoe(c, undefined, -16, 122, 44, -1, "#22d3ee", 0, t); K.drawHead(c, "nala", 0, 0, 96, { dir: -1, mood: "", look: PI, t }); staunen(c, 96, -1); });
  },
};
export default { name: "Herr Niemand", satz: "Man sieht nur Hut, Brille und Bart. Der Rest ist angeblich auch da.", char: { skin: "#bfeee6", hair: "#2a1a38", acc: "#0fa596" }, stil, superName: "Drei Hüte", superSatz: "Der Ball steckt unter einem von drei Hüten. Sie tauschen die Plätze, dann schießt einer.", superFarbe: "#ffc93c", superbild };
