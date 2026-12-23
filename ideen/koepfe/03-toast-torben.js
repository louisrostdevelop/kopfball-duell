// Toast Torben: Toastscheibe mit Butter als Mütze. Super: Beim Umfallen schmiert die Butter eine Rutschbahn bis ins Tor.
import * as K from "../kit.js";
const { INK, G, M, TAU, at, box, clamp, ell, glow, inside, lin, linX, poly, rng, schatten, shape, strich } = K;
const L = 0.085;                                                                     // Kontur im Kopfmaß (Radius 1)

// ---------- Kopf (Einheiten: Radius = 1, Mitte 0,0, Blick nach rechts) ----------
const KA = [-0.2, -1.12], KB = [-1.22, -0.42];                                           // Knicklinie der matschigen Ecke
/** Umriss der Scheibe; k: Einzug zur Krume, matsch: hintere Ecke knickt um */
const scheibe = (k = 0, matsch = 0) => c => {
  const a = 1.03 - k, o = 1.24 - k, u = 1.04 - k, h = -1.14 + k;
  c.moveTo(-a + 0.2, u); c.lineTo(a - 0.2, u); c.quadraticCurveTo(a, u, a, u - 0.22); c.lineTo(a - 0.01, -0.12);
  c.bezierCurveTo(o + 0.03, -0.26, o + 0.05, -0.95 + k * 0.4, 0.72 - k * 0.4, h); c.bezierCurveTo(0.42, h - 0.06, 0.2, h + 0.02, 0, h + 0.1);
  if (matsch) { c.quadraticCurveTo(-0.1, h + 0.04, KA[0] + k * 0.4, KA[1] + k * 0.7); c.lineTo(KB[0] + k, KB[1] + k * 0.5); c.quadraticCurveTo(-o + 0.04, -0.24, -a + 0.01, -0.12); }
  else { c.bezierCurveTo(-0.2, h + 0.02, -0.42, h - 0.06, -0.72 + k * 0.4, h); c.bezierCurveTo(-o - 0.05, -0.95 + k * 0.4, -o - 0.03, -0.26, -a + 0.01, -0.12); }
  c.lineTo(-a, u - 0.22); c.quadraticCurveTo(-a, u, -a + 0.2, u); c.closePath();
};
const TON = {
  "": { rinde: ["#d98a35", "#8f4a17"], krume: ["#ffe9ae", "#f9cd72", "#e9a443"], pore: "#d9943a", rand: "#c87a2b" },
  happy: { rinde: ["#e59638", "#9c5219"], krume: ["#fff3c2", "#ffd87c", "#f2ae49"], pore: "#e09e41", rand: "#d3842f" },
  sad: { rinde: ["#b98d5c", "#7b5637"], krume: ["#efe0b9", "#dcc08a", "#b8986a"], pore: "#b08d5c", rand: "#a98253" },
  angry: { rinde: ["#4a3230", "#1d1319"], krume: ["#d98f45", "#a95d2b", "#5d3022"], pore: "#6b3521", rand: "#3b2220" },
};
const POREN = [[-0.74, 0.12, 0.05], [-0.62, 0.62, 0.07], [0.76, 0.02, 0.045], [0.8, 0.55, 0.06], [-0.32, 0.8, 0.04], [0.42, 0.83, 0.05], [-0.8, -0.42, 0.06], [0.88, -0.55, 0.06], [-0.78, 0.38, 0.03], [0.68, 0.76, 0.03]];
function toast(c, m, t, platt) {
  const f = TON[m], s = m === "sad";
  butterstueck(c, m, t, platt, true);
  c.beginPath(); scheibe(0, s)(c); strich(c, L * 2.8, "#fff"); if (s) { c.beginPath(); c.moveTo(...KB); c.lineTo(...KA); strich(c, 0.42, "#fff"); }
  shape(c, scheibe(0, s), lin(c, -1.1, 1.05, [[0, f.rinde[0]], [1, f.rinde[1]]]), INK, L);
  inside(c, scheibe(0, s), () => {
    c.beginPath(); scheibe(0.045, s)(c); strich(c, 0.045, "rgba(255,235,190,.38)");
    shape(c, scheibe(0.15, s), lin(c, -1, 1, [[0, f.krume[0]], [0.5, f.krume[1]], [1, f.krume[2]]]), f.rand, 0.05);
    c.beginPath(); c.moveTo(0.955, 0.0); c.lineTo(0.95, 0.82); strich(c, 0.05, m === "angry" ? "rgba(255,120,60,.7)" : "rgba(255,246,205,.5)");   // Gegenlicht aus der Küche
    for (const [x, y, r] of POREN) { shape(c, ell(x, y, r, r * 0.72, 0.4), f.pore, null); c.beginPath(); c.arc(x, y + r * 0.2, r * 0.8, 0.3, 2.6); strich(c, 0.02, "rgba(255,250,220,.6)"); }
    if (m === "angry") for (const [x, y, a, b] of [[-0.8, 0.9, 0.5, 0.36], [0.9, 0.8, 0.42, 0.5], [1, -0.8, 0.4, 0.4], [-1.05, -0.7, 0.32, 0.5]]) glow(c, x, y, a * 1.3, "20,10,16", 0.85, b / a);
    if (s) { for (const [x, y, r] of [[-0.7, 0.86, 0.5], [0.72, 0.95, 0.42]]) glow(c, x, y, r, "110,140,170", 0.55, 0.7); }
  });
}
/** Die matschige Ecke liegt nach vorn umgeklappt auf der Stirn: gespiegelt an der Knicklinie, mit Rinde außen und Krume innen */
function klappe(c, t) {
  const f = TON.sad, w = Math.atan2(KA[1] - KB[1], KA[0] - KB[0]), l = Math.hypot(KA[0] - KB[0], KA[1] - KB[1]), z = 0.98 + Math.sin(t * 2) * 0.03;
  const ecke = (e = 0) => c => { c.moveTo(0.02 + e, -0.05); c.bezierCurveTo(-0.02 + e, 0.34 - e, 0.2 + e * 0.4, 0.6 - e, l * 0.46, 0.6 - e); c.bezierCurveTo(l * 0.76 - e * 0.4, 0.6 - e, l * 0.98 - e, 0.36 - e, l - 0.02 - e, -0.05); c.closePath(); };
  at(c, KB[0], KB[1], w, 1, () => {
    c.save(); c.translate(0.05, 0.12); c.beginPath(); ecke()(c); c.fillStyle = "rgba(70,40,20,.35)"; c.fill(); c.restore();
    c.scale(1, z); shape(c, ecke(), lin(c, 0, 0.6, [[0, f.rinde[1]], [1, f.rinde[0]]]), INK, L);
    shape(c, ecke(0.13), lin(c, 0, 0.5, [[0, "#cdae78"], [0.35, "#f3e6c4"], [1, "#fbf2d8"]]), f.rand, 0.045);
    for (const [x, y, r] of [[0.4, 0.2, 0.05], [0.66, 0.32, 0.04], [0.85, 0.15, 0.045], [0.5, 0.38, 0.03]]) shape(c, ell(x, y, r, r * 0.75), f.pore, null);
    c.beginPath(); c.moveTo(0, -0.02); c.quadraticCurveTo(l / 2, -0.07, l, -0.02); strich(c, L * 1.5, INK); c.beginPath(); c.moveTo(0.08, 0.04); c.quadraticCurveTo(l / 2, -0.0, l - 0.08, 0.04); strich(c, 0.05, "#c99a63");
  });
}
/** Das Butterstück, weich gerundet; nurRand: weißer Rand für die Gesamtsilhouette (liegt hinter der Scheibe) */
const hops = (m, t, platt) => m === "happy" && !platt ? -0.3 - Math.abs(Math.sin(t * 7)) * 0.06 : 0;
function butterstueck(c, m, t, platt, nurRand) {
  if (platt) return;                                                                 // im Super liegt es platt unter ihm
  const hell = "#fff6a8", h = hops(m, t, platt), sad = m === "sad", b = sad ? 0.5 : 0.6, hh = sad ? 0.3 : 0.42;
  at(c, sad ? 0.62 : -0.06, sad ? -0.93 : -0.98 + h, m === "happy" ? 0.16 : sad ? 0.42 : -0.15, 1, () => {
    const vorn = c => { c.moveTo(-b + 0.07, -hh); c.quadraticCurveTo(0, -hh + 0.03, b * 0.7, -hh); c.lineTo(b * 0.8, 0.06); c.quadraticCurveTo(0, 0.14, -b - 0.08, 0.08); c.quadraticCurveTo(-b - 0.03, -hh * 0.5, -b, -hh + 0.08); c.quadraticCurveTo(-b, -hh, -b + 0.07, -hh); c.closePath(); };
    const seite = c => { c.moveTo(b * 0.7, -hh); c.lineTo(b + 0.15, -hh - 0.17); c.quadraticCurveTo(b + 0.24, -hh - 0.16, b + 0.24, -hh - 0.06); c.quadraticCurveTo(b + 0.23, -0.2, b + 0.3, -0.04); c.lineTo(b * 0.8, 0.06); c.closePath(); };
    const oben = c => { c.moveTo(-b + 0.05, -hh + 0.005); c.lineTo(-b + 0.3, -hh - 0.17); c.quadraticCurveTo(b * 0.4, -hh - 0.21, b + 0.16, -hh - 0.17); c.lineTo(b * 0.7, -hh); c.quadraticCurveTo(0, -hh + 0.03, -b + 0.05, -hh + 0.005); c.closePath(); };
    if (nurRand) { for (const f of [vorn, seite, oben]) { c.beginPath(); f(c); c.lineJoin = "round"; strich(c, L * 2.8, "#fff"); } return; }
    shape(c, vorn, lin(c, -hh, 0.1, [[0, "#ffe95c"], [1, "#ffdc3a"]]), INK, L); shape(c, seite, lin(c, -hh, 0.05, [[0, "#f1ae1a"], [1, "#ffcf2e"]]), INK, L); shape(c, oben, hell, INK, L);
    shape(c, box(-b + 0.11, -hh + 0.1, 0.36, 0.065, 0.03), "#fffbdc", null);
    if (!h) {                                                                         // unten schmilzt das Stück in den Guss: keine Kante mehr, nur eine weiche Wulst
      const wulst = c => { c.moveTo(-b - 0.13, 0.2); c.bezierCurveTo(-b - 0.16, 0.0, -b - 0.02, -0.1, -b * 0.7, -0.04); c.bezierCurveTo(-0.24, 0.03, -0.16, -0.14, 0.02, -0.12); c.bezierCurveTo(0.2, -0.1, 0.2, 0.0, 0.36, -0.04); c.bezierCurveTo(0.52, -0.1, 0.7, -0.22, b + 0.24, -0.1); c.bezierCurveTo(b + 0.31, -0.02, b + 0.24, 0.16, b + 0.14, 0.26); };
      c.beginPath(); wulst(c); c.closePath(); c.fillStyle = "#ffdc3a"; c.fill(); c.beginPath(); wulst(c); strich(c, 0.05, "#e39c10"); c.save(); c.translate(0.02, 0.06); c.beginPath(); c.moveTo(-b * 0.9, -0.01); c.quadraticCurveTo(-b * 0.6, 0.0, -0.3, 0.02); c.moveTo(0.02, -0.07); c.lineTo(0.12, -0.05); strich(c, 0.05, "#fff9c9"); c.restore();
    }
    if (m === "angry") for (const [x, r] of [[-0.3, 0.07], [0.05, 0.1], [0.32, 0.06]]) shape(c, ell(x, -hh - 0.12 - Math.abs(Math.sin(t * 5 + x * 9)) * 0.05, r), hell, INK, 0.045);
  });
}
/** Schmelzende Butter: Pony aus Tropfen, darin versinkt das Stück */
function butter(c, m, t, platt) {
  const gelb = "#ffdf3d", h = hops(m, t, platt), tief = m === "sad" ? 0.06 : m === "angry" ? -0.1 : 0;
  const pony = c => {
    c.moveTo(-0.8, -1.02); c.bezierCurveTo(-0.98, -0.86, -0.92, -0.4 + tief, -0.8, -0.32 + tief); c.bezierCurveTo(-0.68, -0.24 + tief, -0.64, -0.5, -0.56, -0.58);
    c.bezierCurveTo(-0.48, -0.64, -0.46, -0.52, -0.38, -0.47 + tief * 0.6); c.bezierCurveTo(-0.28, -0.42 + tief * 0.6, -0.24, -0.58, -0.14, -0.64); c.bezierCurveTo(-0.02, -0.7, 0.02, -0.56, 0.12, -0.53);
    c.bezierCurveTo(0.24, -0.5, 0.26, -0.66, 0.38, -0.68); c.bezierCurveTo(0.5, -0.7, 0.52, -0.42, 0.62, -0.36 + tief); c.bezierCurveTo(0.78, -0.3 + tief, 0.84, -0.54, 0.86, -0.78); c.bezierCurveTo(0.88, -0.98, 0.78, -1.1, 0.5, -1.13); c.lineTo(-0.5, -1.13); c.quadraticCurveTo(-0.7, -1.12, -0.8, -1.02); c.closePath();
  };
  const rutsch = c => {                                                               // traurig: alles läuft nach rechts weg, ein langer Tropfen über die Wange
    c.moveTo(-0.02, -1.0); c.bezierCurveTo(-0.14, -0.86, -0.1, -0.56, 0.02, -0.55); c.bezierCurveTo(0.14, -0.54, 0.14, -0.72, 0.26, -0.72); c.bezierCurveTo(0.4, -0.72, 0.36, -0.44, 0.5, -0.42); c.bezierCurveTo(0.62, -0.42, 0.62, -0.6, 0.74, -0.58);
    c.bezierCurveTo(0.86, -0.54, 0.78, -0.1, 0.84, 0.22); c.bezierCurveTo(0.88, 0.4, 1.12, 0.4, 1.12, 0.2); c.bezierCurveTo(1.12, -0.1, 1.28, -0.3, 1.22, -0.62); c.bezierCurveTo(1.16, -0.96, 0.9, -1.12, 0.6, -1.14); c.quadraticCurveTo(0.2, -1.16, -0.02, -1.0); c.closePath();
  };
  if (m === "sad") { shape(c, rutsch, lin(c, -1.15, 0.3, [[0, "#ffdc3a"], [0.45, gelb], [1, "#ffc525"]]), INK, L); shape(c, ell(0.95, 0.16, 0.035, 0.09, 0.1), "#fffbdc", null); shape(c, ell(0.47, -0.55, 0.035, 0.06, 0.2), "#fffbdc", null); butterstueck(c, m, t, platt); return; }
  shape(c, pony, lin(c, -1.15, -0.3, [[0, "#ffdc3a"], [0.45, gelb], [1, "#ffc525"]]), INK, L);
  for (const [x, y] of [[-0.8, -0.46 + tief], [0.65, -0.5 + tief], [-0.38, -0.58 + tief * 0.6]]) shape(c, ell(x, y, 0.035, 0.075, 0.2), "#fffbdc", null);
  if (h) for (const x of [-0.45, 0, 0.42]) { c.beginPath(); c.moveTo(x, -1.08); c.lineTo(x * 1.06, -1.3); strich(c, 0.2, INK); c.beginPath(); c.moveTo(x, -1.02); c.lineTo(x * 1.06, -1.34); strich(c, 0.09, "#ffe95c"); }
  butterstueck(c, m, t, platt);
}
const rauch = (c, x, y, s, t) => { const p = c => { c.moveTo(x, y); c.bezierCurveTo(x + 0.26 * s, y - 0.22, x - 0.24 * s, y - 0.42, x + (0.06 + Math.sin(t * 3) * 0.06) * s, y - 0.74); }; for (const [w, f] of [[0.4, "#fff"], [0.29, INK], [0.17, "#c3cad8"]]) { c.beginPath(); p(c); strich(c, w, f); } };
function mund(c, m) {
  if (m === "happy") {
    const p = c => { c.moveTo(-0.3, 0.36); c.quadraticCurveTo(0.14, 0.44, 0.58, 0.36); c.bezierCurveTo(0.56, 0.96, -0.28, 0.96, -0.3, 0.36); c.closePath(); };
    shape(c, p, "#7a1f2b", null); inside(c, p, () => { shape(c, ell(0.16, 0.86, 0.26, 0.18), "#ff7a86", null); c.fillStyle = "#fff"; c.fillRect(-0.3, 0.32, 0.9, 0.15); }); shape(c, p, null, INK, 0.075);
  } else if (m === "sad") { c.beginPath(); c.moveTo(-0.12, 0.62); c.bezierCurveTo(-0.02, 0.46, 0.06, 0.6, 0.14, 0.54); c.bezierCurveTo(0.22, 0.46, 0.3, 0.5, 0.42, 0.64); strich(c, L, INK); }
  else if (m === "angry") {
    const p = c => { c.moveTo(-0.24, 0.68); c.quadraticCurveTo(0.14, 0.36, 0.54, 0.64); c.quadraticCurveTo(0.5, 0.78, 0.42, 0.78); c.lineTo(-0.12, 0.8); c.quadraticCurveTo(-0.22, 0.8, -0.24, 0.68); c.closePath(); };
    shape(c, p, "#fff", INK, 0.075); for (const x of [-0.02, 0.15, 0.32]) { c.beginPath(); c.moveTo(x, 0.52); c.lineTo(x, 0.79); strich(c, 0.045, INK); }
  } else { c.beginPath(); c.moveTo(-0.16, 0.5); c.quadraticCurveTo(0.18, 0.76, 0.46, 0.44); strich(c, L, INK); c.beginPath(); c.moveTo(0.4, 0.4); c.quadraticCurveTo(0.48, 0.4, 0.53, 0.47); strich(c, 0.065, INK); }
}
const stil = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0;
    at(c, x, y, 0, r * dir, () => {
      if (m === "angry") { rauch(c, -0.92, -0.98, 1, t); rauch(c, 0.98, -1.0, -1, t + 1); }
      if (m === "happy" && !o.platt) for (let i = 0; i < 13; i++) { const a = Math.PI * (0.86 + i / 12 * 1.28), d = 1.5 + (i % 3) * 0.12 + Math.sin(t * 6 + i) * 0.04; if (Math.abs(a - Math.PI * 1.5) < 0.62) continue; const g = [0.09, 0.06, 0.075][i % 3], q = poly([[-g, -g * 0.6], [g * 0.5, -g], [g, g * 0.3], [-g * 0.2, g]]); at(c, Math.cos(a) * d, Math.sin(a) * d, i, 1, () => { c.beginPath(); q(c); strich(c, 0.13, "#fff"); shape(c, q, i % 2 ? "#e59638" : "#ffd87c", INK, 0.05); }); }
    }, r);
  },
  face: {
    eye: "std", eyeS: 1.22, eyeY: 0.08, eyeGap: 1.08, brow: "none", blushCol: "#ff6a4a", lidCol: () => "#e0a04a",
    under(c, ch, x, y, r, dir, lw, o) { at(c, x, y, 0, r * dir, () => toast(c, o.mood || "", o.t || 0, o.platt), r); },
    mouth(c, ch, x, y, r, dir, lw, o, P) { at(c, x, y, 0, r * dir, () => {
        mund(c, P.mood); const m = P.mood, k = m === "angry" ? 1 : -1; if (m !== "angry" && m !== "sad") return;
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0.14 + s * 0.52, -0.25 - k * 0.09); c.quadraticCurveTo(0.14 + s * 0.3, -0.24 - (k < 0 ? 0.08 : 0), 0.14 + s * 0.1, -0.23 + k * 0.1); strich(c, m === "angry" ? 0.15 : 0.12, m === "angry" ? "#140c12" : "#7a4a22"); }
      }, r); },
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0;
    at(c, x, y, 0, r * dir, () => {
      butter(c, m, t, o.platt);
      if (m === "sad") klappe(c, t);
      if (m === "sad") for (const [a, b, s] of [[-0.3, 0.56, 1.75]]) { const q = c => { c.moveTo(a, b - 0.16 * s); c.bezierCurveTo(a + 0.16 * s, b + 0.08, a + 0.1 * s, b + 0.2 * s, a, b + 0.2 * s); c.bezierCurveTo(a - 0.1 * s, b + 0.2 * s, a - 0.16 * s, b + 0.08, a, b - 0.16 * s); }; shape(c, q, lin(c, b - 0.2, b + 0.35, [[0, "#d8f1ff"], [1, "#6fc0f5"]]), INK, 0.07); shape(c, ell(a - 0.08, b + 0.13, 0.04, 0.075, 0.2), "#fff", null); }
    }, r);
  },
};

// ---------- Super: die Butterbahn ----------
/** Weiche geschlossene Linie durch die Punktfolge (keine Knicke) */
const weichZug = (pts, dy = 0) => c => { const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2 + dy]; c.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) c.quadraticCurveTo(pts[i][0], pts[i][1] + dy, ...m(i)); c.closePath(); };
const NASE = [[1420, 658, 54, 17], [1262, 655, 84, 6], [1082, 658, 46, 22], [960, 656, 70, 8], [772, 658, 58, 19]];   // Tropfnasen: x, Kante, Breite, Länge
const BAHN = [[470, 610], [560, 588], [700, 584], [860, 574], [1010, 580], [1190, 572], [1340, 579], [1470, 574], [1560, 573], [1622, 584], [1646, 610], [1636, 642], [1590, 660], [1520, 657],   // dicke runde Zunge vor der Torlinie
  ...NASE.flatMap(([x, y, b, l]) => [[x + b * 0.9, y - 3], [x + b * 0.5, y + 2], [x + b * 0.46, y + l], [x + b * 0.3, y + l * 1.35 + 5], [x - b * 0.3, y + l * 1.35 + 5], [x - b * 0.46, y + l], [x - b * 0.5, y + 2], [x - b * 0.9, y - 3]]), [600, 672], [470, 668]];
const bahn = (dy = 0) => weichZug(BAHN, dy);
const bohne = (x, y, l, d) => c => { c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y - d, x + l * 0.75, y - d * 0.8, x + l, y - d * 0.2); c.bezierCurveTo(x + l * 1.03, y + d * 0.5, x + l * 0.8, y + d * 0.35, x + l * 0.5, y + d * 0.45); c.bezierCurveTo(x + l * 0.25, y + d * 0.6, x - l * 0.05, y + d, x, y); c.closePath(); };
function ameise(c, x, y, s, t) {
  at(c, x, y, 0, s, () => {
    c.lineCap = "round"; for (const [a, b, d] of [[-16, -26, 14], [-6, -8, 17], [4, 10, 15]]) { c.beginPath(); c.moveTo(a, -8); c.lineTo(b, -2); c.lineTo(b - 3, d - 4); strich(c, 4.5, INK); }
    shape(c, ell(-26, -12, 16, 12, -0.25), "#a8402c", INK, 4.5); shape(c, ell(-6, -11, 9, 8), "#c2513a", INK, 4.5);
    for (const a of [-0.5, 0.15]) { c.beginPath(); c.moveTo(12, -28); c.quadraticCurveTo(14 + a * 10, -46, 24 + a * 26, -48); strich(c, 4, INK); }
    shape(c, ell(24, -18 , 1, 1), INK, null); const z = 22 + Math.sin(t * 5) * 3; c.beginPath(); c.moveTo(20, -14); c.quadraticCurveTo(z + 6, -10, z + 9, -17); strich(c, 11, INK); strich(c, 6, "#ff8a96");
    shape(c, ell(11, -20, 14, 12.5), "#d35f43", INK, 4.5); shape(c, ell(-28, -17, 6, 3, -0.4), "rgba(255,220,200,.6)", null);
    c.beginPath(); c.arc(14, -21, 4.5, Math.PI * 1.05, Math.PI * 1.95); strich(c, 3.4, INK);
  });
}
/** Gegnerin auf einem Schuh, weit nach hinten gelehnt */
function rutscht(c, x, t) {
  const w = -0.4 + Math.sin(t * 9) * 0.05;
  at(c, x, 640, 0, 1.3, () => {
    at(c, 0, 0, w, 1, () => {
      const y = -68; K.drawHead(c, "nala", 0, y, 54, { dir: 1, mood: "", look: Math.PI, t });
      for (const k of [-1, 1]) { const ex = 8 + k * 17; shape(c, ell(ex, y - 6, 16.5, 20), "#fff", INK, 4.5); shape(c, ell(ex - 4, y - 4, 5.5), INK, null); shape(c, ell(ex - 5.5, y - 6.5, 1.9), "#fff", null); }
      shape(c, ell(9, y + 28, 11, 12), "#7a1f2b", INK, 4.5); shape(c, ell(9, y + 34, 6, 4), "#ff7a86", null);
    });
    K.drawWornShoe(c, undefined, 6, -6, 25, 1, "#22d3ee", -0.42, t);
  });
}
/** Jury im Toaster: zwei Scheiben schießen vor Schreck hoch und zeigen Punkte */
function jury(c, t) {
  const slot = 187;
  inside(c, c => c.rect(1240, -300, 460, slot + 300), () => [[1396, "9", -0.07, 0], [1496, "10", 0.08, 1]].forEach(([x, z, w, i]) => {
    const y = 84 - Math.abs(Math.sin(t * 3 + i)) * 8;
    at(c, x, y, w, 46, () => {
      for (const q of [scheibe(0), box(-1.02, 0, 2.04, 2.6, 0)]) shape(c, q, INK, INK, 0.26);
      for (const q of [scheibe(0), box(-1.02, 0, 2.04, 2.6, 0)]) shape(c, q, "#b5651f", null);
      for (const q of [scheibe(0.17), box(-0.86, 0, 1.72, 2.6, 0)]) shape(c, q, "#ffd98a", null);
      for (const k of [-1, 1]) { shape(c, ell(k * 0.32, -0.36, 0.2, 0.25), "#fff", INK, 0.09); shape(c, ell(k * 0.32 - 0.07, -0.3, 0.09), INK, null); }
      shape(c, ell(0, 0.12, 0.13, 0.15), "#7a1f2b", INK, 0.08);
    });
    const kx = x + (i ? 58 : -58), ky = y - 74;                                       // Punktekarte am Stiel
    c.beginPath(); c.moveTo(kx, ky + 100); c.lineTo(kx, ky); strich(c, 13, INK); strich(c, 6, "#e8b870");
    at(c, kx, ky, w * 1.6, 1, () => { shape(c, box(-39, -36, 78, 66, 11), "#fffdf2", INK, 6); c.font = "50px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = "#e2432f"; c.fillText(z, 0, 14); });
  }));
}
/** Die Katze hat schon genascht: Butter auf der Nase, Zunge raus */
function katze(c, t) {
  const z = Math.sin(t * 4) * 4;
  const zunge = c => { c.moveTo(476, 294); c.bezierCurveTo(484, 316, 508, 318, 520, 300); c.bezierCurveTo(528, 288, 524 + z, 270, 512 + z, 272); c.bezierCurveTo(500 + z, 274, 506, 290, 496, 290); c.closePath(); };
  shape(c, zunge, "#ff8a96", "#4a2230", 5); c.beginPath(); c.moveTo(490, 300); c.quadraticCurveTo(508, 302, 513 + z * 0.8, 284); strich(c, 3, "#d9566c");
  const k = c => { c.moveTo(440, 268); c.bezierCurveTo(438, 250, 456, 246, 468, 250); c.bezierCurveTo(474, 236, 492, 242, 490, 256); c.bezierCurveTo(502, 262, 498, 276, 486, 276); c.bezierCurveTo(482, 276, 482, 288, 475, 288); c.bezierCurveTo(468, 288, 470, 277, 462, 277); c.bezierCurveTo(452, 280, 441, 278, 440, 268); c.closePath(); };
  shape(c, k, "#ffdf3d", "#4a2230", 5); shape(c, ell(456, 261, 7, 4), "#fffbdc", null);
}
const TX = 392, TY = 497, TR = 106, KIPP = 2.84;
const tropfen = c => { c.moveTo(0, -1.5); c.bezierCurveTo(0.5, -0.7, 1, -0.3, 1, 0.3); c.arc(0, 0.3, 1, 0, Math.PI); c.bezierCurveTo(-1, -0.3, -0.5, -0.7, 0, -1.5); c.closePath(); };
const spritzer = (c, l) => { for (const [x, y, w, r] of l) at(c, x, y, w, r, () => shape(c, tropfen, "#ffe04a", INK, 5 / r)); };
/** Schliere: vorn rund, hinten spitz, ohne Kontur */
const schliere = (c, x, y, l, d, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x - l, y + 2); c.quadraticCurveTo(x - l * 0.4, y - d * 0.7, x, y - d); c.arc(x, y, d, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(x - l * 0.4, y + d * 0.8, x - l, y + 2); c.fill(); };
const superbild = {
  zeit: 1, arena: "tisch", chars: ["idee", "nala"],
  lage: t => { const u = (t % 2) - 1; return { p: [{ x: -900 }, { x: -1300 }], b: { x: 1010 + u * 160, y: 598, r: 34, a: t * 14, vx: 0, vy: 0 } }; },   // beide Köpfe zeichnet der Aufbau selbst
  hinten(c, s) {
    const b = s.b, X = b.x, Y = b.y; jury(c, s.t);
    c.fillStyle = "rgba(30,10,70,.34)"; c.beginPath(); bahn(25)(c); c.fill();
    shape(c, bahn(14), lin(c, 600, 712, [[0, "#e09c10"], [1, "#b96d08"]]), INK, 7);
    shape(c, bahn(), lin(c, 575, 700, [[0, "#ffeb7a"], [0.45, "#ffdc3a"], [1, "#ffc023"]]), INK, 5);
    inside(c, bahn(), () => {
      // flache Mulde vom Messer, längs gezogen
      for (const [x, y, l, d] of [[640, 640, 300, 10], [1130, 640, 330, 11], [1470, 638, 130, 8]]) { c.beginPath(); bohne(x, y, l, d)(c); c.fillStyle = "rgba(236,158,12,.38)"; c.fill(); }
      shape(c, bohne(X + 78, 596, Math.max(60, 1330 - X), 10), "#fffef0", null); shape(c, bohne(1500, 592, 96, 9), "#fffef0", null);   // freie, blanke Bahn vor dem Ball
      for (const [x, y, w, l] of NASE) if (l > 15) { c.beginPath(); c.moveTo(x - w * 0.24, y - 2); c.lineTo(x - w * 0.22, y + l * 0.8); strich(c, 7, "#fff7bd"); }
      const gx = 1400 + ((s.t % 2) - 1) * 130; for (const d of [-9, 9]) { c.beginPath(); c.moveTo(gx - 210, 640 + d * 0.6); c.quadraticCurveTo(gx - 90, 648 + d, gx, 642 + d); strich(c, 9, "#d58f10"); }   // Rillen ihres Schuhs
    });
    // Spritzfahne: wächst flach aus der Bahn und bleibt hinter dem Ball
    const fahne = c => { c.moveTo(X - 350, 581); c.bezierCurveTo(X - 310, 580, X - 280, 578, X - 262, 566); c.bezierCurveTo(X - 276, 556, X - 300, 552, X - 302, 540); c.bezierCurveTo(X - 302, 526, X - 270, 526, X - 246, 534); c.bezierCurveTo(X - 214, 545, X - 196, 552, X - 170, 548); c.bezierCurveTo(X - 178, 530, X - 206, 520, X - 206, 504); c.bezierCurveTo(X - 204, 488, X - 168, 494, X - 138, 508); c.bezierCurveTo(X - 90, 530, X - 50, 556, X + 26, 634); };
    c.beginPath(); fahne(c); c.lineTo(X - 60, 640); c.lineTo(X - 330, 604); c.closePath(); c.fillStyle = lin(c, 515, 632, [[0, "#fff08a"], [0.55, "#ffdf45"], [1, "#ffdc3a"]]); c.fill(); c.beginPath(); fahne(c); c.lineCap = "round"; strich(c, 6, INK);
    const g = linX(c, X - 400, X - 60, [[0, "rgba(255,253,225,0)"], [1, "#fffde1"]]); schliere(c, X - 62, 606, 330, 8, g); schliere(c, X - 46, 632, 250, 6, g);   // Tempo in der Butter
    c.beginPath(); c.moveTo(X - 184, 506); c.bezierCurveTo(X - 130, 516, X - 90, 548, X - 52, 588); c.moveTo(X - 280, 540); c.bezierCurveTo(X - 240, 544, X - 220, 564, X - 170, 570); strich(c, 7, "#fffbd8");
    spritzer(c, [[X - 244, 480, -1.3, 13], [X - 336, 522, -1.4, 10], [X - 118, 470, -1.1, 10]]);
    shape(c, ell(X, Y, 43), "#fff", INK, 5);
  },
  vorn(c, s) {
    const u = (s.t % 2) - 1, X = s.b.x, Y = s.b.y;
    c.beginPath(); c.moveTo(X - 52, Y + 38); c.quadraticCurveTo(X, Y + 58, X + 52, Y + 38); strich(c, 12, "#ffdc3a"); c.beginPath(); c.moveTo(X - 58, Y + 36); c.quadraticCurveTo(X, Y + 54, X + 58, Y + 36); strich(c, 5, "#fffbd8");   // der Ball liegt satt in der Butter
    // Gegnerin
    const gx = 1400 + u * 130; rutscht(c, gx, s.t);
    for (const [x, y, r] of [[76, 622, 11], [98, 596, 7], [64, 590, 7]]) shape(c, ell(gx + x, y, r), "#ffe04a", INK, 4.5);
    // Torben: Kopfstand auf der Butterseite, das Stück ist unter ihm platt, das Bein strampelt
    schatten(c, TX + 10, 230, 0.32, 692);
    const st = Math.sin(s.t * 12) * 0.12;
    shape(c, c => { c.moveTo(258, 612); c.lineTo(292, 588); c.lineTo(572, 584); c.lineTo(540, 612); c.closePath(); }, "#fff6a8", INK, 6);   // Deckel des Butterstücks, hinter ihm
    at(c, TX, TY, KIPP, 1, () => K.drawHead(c, "idee", 0, 0, TR, { dir: 1, mood: "happy", platt: true, t: 0.2 }));
    K.drawWornShoe(c, undefined, TX - 96, TY - 160, 42, 1, "#ff6b1a", KIPP + 0.75 + st, s.t);
    for (const [r, a, b] of [[72, 2.75, 3.5], [92, 2.85, 3.4]]) { c.beginPath(); c.arc(TX - 96, TY - 160, r, a, b); strich(c, 14, INK); strich(c, 6, "#fff3a8"); }
    const lache = c => { c.moveTo(186, 676); c.bezierCurveTo(176, 648, 208, 644, 206, 630); c.bezierCurveTo(200, 612, 168, 612, 172, 594); c.bezierCurveTo(178, 578, 206, 590, 222, 604); c.bezierCurveTo(232, 598, 222, 578, 232, 568); c.bezierCurveTo(248, 562, 252, 590, 262, 606); c.lineTo(560, 606); c.bezierCurveTo(572, 588, 572, 560, 590, 562); c.bezierCurveTo(606, 568, 592, 592, 600, 600); c.bezierCurveTo(616, 598, 634, 576, 648, 588); c.bezierCurveTo(656, 604, 628, 612, 626, 626); c.bezierCurveTo(630, 636, 664, 634, 676, 648); c.bezierCurveTo(690, 668, 640, 680, 600, 684); c.bezierCurveTo(556, 688, 560, 706, 516, 706); c.bezierCurveTo(476, 706, 470, 694, 420, 694); c.bezierCurveTo(360, 694, 352, 706, 300, 702); c.bezierCurveTo(250, 698, 192, 704, 186, 676); c.closePath(); };
    c.save(); c.translate(0, 9); shape(c, lache, "#c67a0a", INK, 7); c.restore(); shape(c, lache, lin(c, 560, 704, [[0, "#ffe95c"], [0.55, "#ffdc3a"], [1, "#ffbd20"]]), INK, 6);
    // das platte Butterstück: Deckel, Seite, vorn bauchig
    const stueck = c => { c.moveTo(262, 604); c.quadraticCurveTo(400, 620, 540, 602); c.quadraticCurveTo(560, 630, 546, 662); c.quadraticCurveTo(396, 680, 256, 664); c.quadraticCurveTo(240, 634, 262, 604); c.closePath(); };
    shape(c, stueck, lin(c, 604, 672, [[0, "#fff3a0"], [0.45, "#ffe662"], [1, "#ffcf3a"]]), INK, 6);
    shape(c, c => { c.moveTo(540, 602); c.lineTo(572, 585); c.quadraticCurveTo(598, 612, 578, 644); c.lineTo(546, 662); c.quadraticCurveTo(560, 630, 540, 602); c.closePath(); }, "#f1ae1a", INK, 6);
    c.beginPath(); c.moveTo(272, 622); c.quadraticCurveTo(330, 632, 392, 632); strich(c, 10, "#fffde6"); shape(c, ell(420, 631, 8, 5), "#fffde6", null);
    c.beginPath(); for (const x of [312, 372, 432, 492]) { c.moveTo(x, 650); c.lineTo(x, 664); } strich(c, 5, "rgba(214,140,10,.6)");   // Teilstriche wie auf dem Butterpapier
    shape(c, bohne(214, 676, 90, 8), "#fffbd8", null); shape(c, bohne(586, 654, 60, 9), "#fffbd8", null);
    spritzer(c, [[160, 560, -0.8, 13], [150, 616, -1.2, 9], [626, 526, 0.6, 13], [676, 556, 1, 9]]);
    katze(c, s.t);
    ameise(c, 838, 700, 1.05, s.t);
  },
};
export default { name: "Toast Torben", satz: "Fällt immer auf die Butterseite und nennt das Technik.", char: { skin: "#f9cd72", hair: "#8f4a17", acc: "#ffdf3d" }, stil, superName: "Butterseite", superSatz: "Schmiert eine Butterbahn: Der Ball flitzt ohne Bremse, und wer sie betritt, rutscht mit.", superFarbe: "#ffdf3d", superbild };
