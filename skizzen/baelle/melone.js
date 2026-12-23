// Ball "Wassermelone": der rote Schnitt ist ein lachender Mund; Treffer spuckt Kerne und Saft
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, HELL = "#62d640", DUNKEL = "#157a37", RAND = "#f0ffcf", ROT = "#ff3b52", TIEF = "#d41f45", KERN = "#2b1226";
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };

/** Tropfenform, Spitze in Richtung rot (0 = oben): Kern oder Saft, wahlweise mit weissem Rand */
function tropfen(c, x, y, z, rot, saft, rand) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = "round";
  c.beginPath(); c.moveTo(0, -z * 1.45); c.bezierCurveTo(z * 0.4, -z * 0.7, z * 0.85, -z * 0.2, z * 0.78, z * 0.35); c.bezierCurveTo(z * 0.6, z * 1.1, -z * 0.6, z * 1.1, -z * 0.78, z * 0.35); c.bezierCurveTo(-z * 0.85, -z * 0.2, -z * 0.4, -z * 0.7, 0, -z * 1.45); c.closePath();
  if (rand) { c.lineWidth = z * (saft ? 1.1 : 0.7); c.strokeStyle = "#fff"; c.stroke(); }
  if (saft) stroke(c, z * 0.5);
  fuell(c, saft ? "#ff5468" : KERN);
  c.beginPath(); c.ellipse(-z * 0.28, z * 0.05, z * 0.17, z * 0.36, 0.2, 0, TAU); fuell(c, saft ? "#ffd3d9" : "rgba(255,255,255,.75)");
  c.restore();
}

/** Zackenstreifen auf dem Längengrad m, von Breite t0 bis t1 (-1 = oberer Pol, 1 = unterer) */
function streifen(c, r, m, w, t0, t1) {
  const n = 8, rand = sg => i => {
    const t = t0 + (t1 - t0) * i / n, th = t * 1.571, zack = i % n ? (i % 2 ? 1.25 : 0.62) : 0;
    c.lineTo(Math.sin(m + sg * w * zack) * Math.cos(th) * r * 1.03, Math.sin(th) * r * 1.03);
  };
  c.beginPath(); for (let i = 0; i <= n; i++) rand(-1)(i); for (let i = n; i >= 0; i--) rand(1)(i); c.closePath();
  c.lineJoin = "round"; c.lineWidth = r * 0.05; c.strokeStyle = c.fillStyle = DUNKEL; c.stroke(); c.fill();
}

/** Stängel mit Schnittfläche, das Blatt sitzt an seinem Fuss; rand = weisser Aufkleber-Rand */
function stiel(c, r, s, rand) {
  c.save(); c.rotate(s.a); c.translate(0, -r * 0.93); c.rotate(s.hit < 0.5 ? Math.sin(s.hit * 34) * 0.16 * Math.exp(-s.hit * 6) : 0); c.lineJoin = "round";
  const blatt = () => { c.beginPath(); c.moveTo(-r * 0.02, 0); c.bezierCurveTo(-r * 0.12, -r * 0.34, -r * 0.42, -r * 0.36, -r * 0.62, -r * 0.2); c.bezierCurveTo(-r * 0.5, r * 0.02, -r * 0.24, r * 0.1, -r * 0.02, 0); c.closePath(); };
  const stamm = () => { c.lineCap = "butt"; c.beginPath(); c.moveTo(0, r * 0.05); c.quadraticCurveTo(0, -r * 0.2, r * 0.16, -r * 0.29); };
  if (rand) { c.strokeStyle = "#fff"; blatt(); c.lineWidth = r * 0.27; c.stroke(); stamm(); c.lineCap = "round"; c.lineWidth = r * 0.42; c.stroke(); c.restore(); return; }
  blatt(); stroke(c, r * 0.11); fuell(c, "#3fc63c");
  c.beginPath(); c.moveTo(-r * 0.12, -r * 0.05); c.quadraticCurveTo(-r * 0.3, -r * 0.16, -r * 0.46, -r * 0.17); c.lineCap = "round"; c.lineWidth = r * 0.045; c.strokeStyle = "#b5f58a"; c.stroke();
  stamm(); stroke(c, r * 0.27); c.lineWidth = r * 0.16; c.strokeStyle = "#a9793f"; c.stroke();
  c.beginPath(); c.ellipse(r * 0.16, -r * 0.29, r * 0.06, r * 0.115, -0.55, 0, TAU); stroke(c, r * 0.09); fuell(c, "#ffe3a6");
  c.restore();
}

/** Saftbahn als eine Fläche: b = Breite in r, läuft spitz aus */
function bahn(c, pts, r, b, col) {
  const L = pts.filter(p => p.age < DAUER); if (L.length < 3) return;
  const seite = (i, sg) => { const p = L[i], v = L[Math.max(0, i - 1)], n = L[Math.min(L.length - 1, i + 1)], dx = n.x - v.x, dy = n.y - v.y, w = sg * r * b * 0.5 * (1 - p.age / DAUER) ** 0.8 * p.k / (Math.hypot(dx, dy) || 1); c.lineTo(p.x - dy * w, p.y + dx * w); };
  c.beginPath(); for (let i = 0; i < L.length; i++) seite(i, 1); for (let i = L.length - 1; i >= 0; i--) seite(i, -1); c.closePath(); fuell(c, col);
}

// Gefächerte Spritzer aus dem Mund: [Winkel zur Mundmitte, Weite, Grösse, Saft]
const SPRITZER = [[-1.25, 1.22, 0.12, 0], [-0.78, 1.36, 0.16, 1], [-0.25, 1.24, 0.13, 0], [0.22, 1.4, 0.19, 1], [0.76, 1.27, 0.15, 0], [1.22, 1.32, 0.13, 1]];

const Melone = {
  idee: "Der rote Schnitt ist ein lachender Mund, der Kerne spuckt", shade: 0.45,
  under(c, r, s) { stiel(c, r, s, true); },
  draw(c, r, s) {
    const lacht = s.hit < 0.32, k = s.hit < 0.5 ? Math.exp(-s.hit * 5) : 0;
    c.fillStyle = HELL; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.save(); c.rotate(s.a); c.lineJoin = c.lineCap = "round";
    // aussen volle Streifen, hinter dem Gesicht nur Stirn und Kinn
    for (const sg of [-1, 1]) { streifen(c, r, sg * 1.3, 0.11, -1, 1); streifen(c, r, sg * 0.74, 0.085, -1, 1); }
    streifen(c, r, 0, 0.3, -1, -0.45);
    // Mund: Schalenrand, Fruchtfleisch, Zunge, drei grosse Kerne
    const tief = r * (0.86 + 0.12 * k), mund = (e, y) => { c.beginPath(); c.moveTo(-r * 0.74 * e, y); c.quadraticCurveTo(0, y + r * 0.16, r * 0.74 * e, y); c.bezierCurveTo(r * 0.64 * e, y + tief * e, -r * 0.64 * e, y + tief * e, -r * 0.74 * e, y); c.closePath(); };
    mund(1, r * 0.08); stroke(c, r * 0.16); fuell(c, RAND); mund(0.82, r * 0.155); fuell(c, ROT);
    c.save(); c.clip(); c.beginPath(); c.ellipse(0, r * 0.8, r * 0.42, r * 0.2, 0, 0, TAU); fuell(c, "#ff8391"); c.restore();
    for (const [x, y, w] of [[-0.33, 0.35, 0.3], [0, 0.45, 0], [0.33, 0.35, -0.3]]) tropfen(c, x * r, y * r, r * 0.105, w);
    for (const sg of [-1, 1]) {
      const x = sg * r * 0.32, y = -r * 0.29;
      if (lacht || s.t % 3.4 > 3.25) { c.beginPath(); c.moveTo(x - r * 0.2, y + r * 0.1); c.quadraticCurveTo(x, y - r * 0.28, x + r * 0.2, y + r * 0.1); stroke(c, r * 0.13); continue; }
      c.beginPath(); c.ellipse(x, y, r * 0.265, r * 0.31, 0, 0, TAU); fuell(c, "#fff"); stroke(c, r * 0.08);
      c.beginPath(); c.ellipse(x - sg * r * 0.035, y + r * 0.05, r * 0.155, r * 0.195, 0, 0, TAU); fuell(c, INK);
      circ(c, x - sg * r * 0.035 - r * 0.045, y - r * 0.035, r * 0.08); fuell(c, "#fff");
    }
    c.restore();
    c.beginPath(); c.arc(0, 0, r * 0.89, -2.62, -2.2); c.lineCap = "round"; c.lineWidth = r * 0.09; c.strokeStyle = "rgba(255,255,255,.9)"; c.stroke();
  },
  over(c, r, s) {
    stiel(c, r, s, false);
    const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return;
    const weg = 1 - (1 - u) ** 3, gr = Math.min(1, 0.4 + u * 6, (1 - u) * 2.6);
    SPRITZER.forEach(([w, d, z, saft], i) => { const q = s.a + 1.571 + w, e = r * (0.95 + (d - 0.95) * weg); tropfen(c, Math.cos(q) * e, Math.sin(q) * e, r * z * gr, q + (saft ? -1.571 : 1.571 + u * (i - 2)), saft, true); });
  },
  trail(c, pts, r) {
    bahn(c, pts, r, 1.72, INK); bahn(c, pts, r, 1.56, "#2fa53c"); bahn(c, pts, r, 1.26, RAND); bahn(c, pts, r, 1.06, ROT);
    for (const p of pts) { const u = p.age / DAUER; if (p.id % 4 === 0 && u < 0.8) tropfen(c, p.x, p.y + (p.id % 8 ? 1 : -1) * r * 0.2 * (1 - u) * p.k, r * 0.19 * (1 - u * 0.8) * p.k, 1.9); }
    // Saft tropft unter der Bahn ab
    for (const p of pts) { const u = p.age / DAUER; if (p.id % 6 === 1 && u > 0.12 && u < 0.95) tropfen(c, p.x, p.y + r * (0.75 + 0.7 * u * u), r * 0.2 * (1 - u * 0.6) * p.k, 0, true); }
  },
};
export const varianten = [Melone];
