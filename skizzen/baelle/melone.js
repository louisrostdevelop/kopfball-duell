// Ball "Wassermelone": gestreifte Schale, rotes Fruchtfleisch, Kerne spritzen
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, HELL = "#5fd13f", DUNKEL = "#146b34", RAND = "#efffc9", ROT = "#ff3b52", TIEF = "#d61f45", KERN = "#2b1226";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= Math.max(0, Math.min(1, a)); fn(); c.restore(); };

/** Kern: Tropfen, Spitze zeigt in Richtung rot (0 = oben) */
function kern(c, x, y, z, rot, rand) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.moveTo(0, -z * 1.35); c.bezierCurveTo(z * 0.45, -z * 0.7, z * 0.85, -z * 0.1, z * 0.72, z * 0.4); c.bezierCurveTo(z * 0.55, z * 1.1, -z * 0.55, z * 1.1, -z * 0.72, z * 0.4); c.bezierCurveTo(-z * 0.85, -z * 0.1, -z * 0.45, -z * 0.7, 0, -z * 1.35); c.closePath();
  if (rand) { c.lineJoin = "round"; c.lineWidth = z * 0.75; c.strokeStyle = rand; c.stroke(); }
  c.fillStyle = KERN; c.fill();
  c.beginPath(); c.ellipse(-z * 0.24, 0, z * 0.14, z * 0.36, 0.2, 0, TAU); c.fillStyle = "rgba(255,255,255,.75)"; c.fill();
  c.restore();
}
function saft(c, x, y, z, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.moveTo(0, -z * 1.7); c.quadraticCurveTo(z, -z * 0.3, z * 0.8, z * 0.3); c.arc(0, z * 0.25, z * 0.8, 0.06, Math.PI - 0.06); c.quadraticCurveTo(-z, -z * 0.3, 0, -z * 1.7); c.closePath();
  c.lineJoin = "round"; stroke(c, z * 0.5); c.fillStyle = "#ff5468"; c.fill();
  circ(c, -z * 0.25, z * 0.1, z * 0.22); c.fillStyle = "#ffd0d6"; c.fill(); c.restore();
}
/** Punkt auf dem Meridian phi (Pole oben und unten) */
const mer = (r, phi, th) => [Math.sin(phi) * Math.cos(th) * r, Math.sin(th) * r];
function band(c, r, f0, f1, n = 26) {
  c.beginPath();
  for (let i = 0; i <= n; i++) c.lineTo(...mer(r, f0(i / n), (i / n - 0.5) * Math.PI));
  for (let i = n; i >= 0; i--) c.lineTo(...mer(r, f1(i / n), (i / n - 0.5) * Math.PI));
  c.closePath();
}
function schale(c, r, mitten, w = 0.17) {
  c.fillStyle = HELL; c.fillRect(-1.4 * r, -1.4 * r, 2.8 * r, 2.8 * r);
  for (const m of mitten) {
    const z = (sg, k) => u => m + sg * w * k * (1 + 0.42 * Math.sin(u * 27 + m * 5 + sg));
    band(c, r * 1.02, z(-1, 1.45), z(1, 1.45)); c.fillStyle = "#35a63a"; c.fill();
    band(c, r * 1.02, z(-1, 0.95), z(1, 0.95)); c.fillStyle = DUNKEL; c.fill();
  }
}
function stiel(c, r, a, s, blatt) {
  c.save(); c.rotate(a + (s.hit < 0.5 ? Math.sin(s.hit * 34) * 0.1 * Math.exp(-s.hit * 6) : 0)); c.lineCap = c.lineJoin = "round";
  const weg = () => { c.beginPath(); c.moveTo(0, -r * 0.9); c.quadraticCurveTo(r * 0.0, -r * 1.2, r * 0.2, -r * 1.2); };
  const bl = () => { c.beginPath(); c.moveTo(0, -r * 1.08); c.quadraticCurveTo(-r * 0.12, -r * 1.36, -r * 0.5, -r * 1.24); c.quadraticCurveTo(-r * 0.4, -r * 0.96, 0, -r * 1.08); c.closePath(); };
  if (blatt) { bl(); c.lineWidth = r * 0.24; c.strokeStyle = "#fff"; c.stroke(); }
  weg(); c.lineWidth = r * 0.4; c.strokeStyle = "#fff"; c.stroke();
  if (blatt) { bl(); stroke(c, r * 0.1); c.fillStyle = "#43c23c"; c.fill(); }
  weg(); stroke(c, r * 0.24); c.lineWidth = r * 0.14; c.strokeStyle = "#8a9a3a"; c.stroke();
  c.restore();
}
/** Kerne und Saft fliegen rundum weg; bogen = halber Winkel um ri */
function spritz(c, r, s, ri, bogen, n) {
  const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return;
  const weit = 1 - (1 - u) ** 3;
  {
    for (let i = 0; i < n; i++) {
      const w = ri + ((i + 0.5) / n * 2 - 1) * bogen + (hash(i * 3 + 1) - 0.5) * 0.25, d = r * (0.72 + (0.42 + 0.2 * hash(i * 7)) * weit), x = Math.cos(w) * d, y = Math.sin(w) * d + u * u * r * 0.12, z = r * 0.15 * Math.min(1, 0.3 + u * 7) * Math.min(1, (1 - u) * 2.2);
      if (i % 2) saft(c, x, y, z, w + Math.PI * 1.5); else kern(c, x, y, z, w + Math.PI / 2 + u * 4, "#fff");
    }
  }
}
const licht = (c, r) => { c.save(); c.translate(-r * 0.5, -r * 0.52); c.rotate(-0.78); c.beginPath(); c.ellipse(0, 0, r * 0.25, r * 0.1, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.88)"; c.fill(); c.restore(); };
const jeder = (pts, n, fn) => pts.forEach(p => { const u = p.age / DAUER; if (p.id % n === 0 && u < 1 && p.k > 0.02) fn(p, u); });

// A: ein Schnitz ist bis zur Mitte herausgeschnitten, zwei rote Schnittflächen
const KA = [[-0.17, -0.42, 0.25], [-0.24, 0.0, 0.1], [-0.16, 0.42, -0.2], [0.2, -0.3, -0.3], [0.29, 0.12, 0], [0.17, 0.5, 0.2]];
const A = {
  idee: "Schnitz fehlt: Kerbe von Pol zu Pol", shade: 0.55,
  under(c, r, s) { stiel(c, r, s.a - 0.4, s, false); },
  draw(c, r, s) {
    c.save(); c.rotate(s.a - 0.4);
    schale(c, r, [-1.22, -0.86, 0.98, 1.34], 0.13);
    const auf = s.hit < 0.5 ? 0.12 * Math.exp(-s.hit * 7) * Math.cos(s.hit * 20) : 0, l = -0.56 - auf, q = 0.7 + auf;
    band(c, r, () => l, () => q); c.fillStyle = RAND; c.fill(); stroke(c, r * 0.07);
    const rl = r * 0.93;
    band(c, rl, () => l + 0.09, () => 0.05); c.fillStyle = ROT; c.fill();
    band(c, rl, () => 0.05, () => q - 0.1); c.fillStyle = TIEF; c.fill();
    band(c, rl, () => -0.03, () => 0.05); c.fillStyle = "#ff8b93"; c.fill();
    KA.forEach(([x, y, w]) => kern(c, x * r, y * r, r * 0.095, w));
    c.restore(); licht(c, r);
  },
  over(c, r, s) { spritz(c, r, s, -Math.PI / 2, Math.PI, 12); },
  trail(c, pts, r, t) {
    jeder(pts, 2, (p, u) => {
      const h = hash(p.id * 3.7), x = p.x + (h - 0.5) * r * 0.9, y = p.y + (hash(p.id * 5.3) - 0.5) * r * 1.1 + u * u * r * 1.5, z = r * (0.27 - 0.1 * u);
      mal(c, p.k * (1 - u) * 3, () => (p.id % 3 === 0 ? saft(c, x, y, z * 0.9, 0) : kern(c, x, y, z, h * 6 + t * 7, "#fff")));
    });
  },
};

// B: Querschnitt aus sechs Stücken, eines steht heraus und hüpft beim Treffer
const N = 6, HALB = Math.PI / N, raus = s => 0.1 + (s.hit < 0.5 ? 0.24 * Math.sin(Math.min(1, s.hit / 0.42) * Math.PI) : 0);
const B = {
  idee: "Aufgeschnitten: ein Stück hüpft heraus", shade: 0.3,
  path(c, r, s) {
    const w = s.a - 0.75, d = raus(s) * r, x = Math.cos(w) * d, y = Math.sin(w) * d;
    c.moveTo(r, 0); c.arc(0, 0, r, 0, TAU); c.moveTo(x, y); c.arc(x, y, r, w - HALB, w + HALB); c.closePath();
  },
  draw(c, r, s) {
    c.save(); c.rotate(s.a - 0.75);
    c.fillStyle = "#8f1236"; c.fillRect(-1.5 * r, -1.5 * r, 3 * r, 3 * r);
    for (let i = N - 1; i >= 0; i--) {
      c.save(); c.rotate(i * TAU / N); c.translate(r * (i ? 0 : raus(s)), 0);
      const stk = (R, x0) => { c.beginPath(); c.moveTo(x0, 0); c.arc(0, 0, R, -HALB, HALB); c.closePath(); };
      stk(r, 0); c.fillStyle = HELL; c.fill();
      for (let k = 0; k < 3; k++) { const m = (k - 1) * HALB * 0.68; c.beginPath(); c.arc(0, 0, r, m - 0.075, m + 0.075); c.arc(0, 0, r * 0.84, m + 0.05, m - 0.05, true); c.closePath(); c.fillStyle = DUNKEL; c.fill(); }
      stk(r * 0.86, 0); c.fillStyle = RAND; c.fill(); stk(r * 0.77, r * 0.02); c.fillStyle = i ? ROT : "#ff5a68"; c.fill();
      kern(c, r * 0.57, -r * 0.13, r * 0.082, -Math.PI / 2 - 0.2); kern(c, r * 0.57, r * 0.13, r * 0.082, -Math.PI / 2 + 0.2); kern(c, r * 0.32, 0, r * 0.07, -Math.PI / 2);
      stk(r, 0); c.lineJoin = "round"; c.lineWidth = r * (i ? 0.035 : 0.075); c.strokeStyle = i ? "#a3163c" : INK; c.stroke();
      c.restore();
    }
    c.restore(); licht(c, r);
  },
  over(c, r, s) { spritz(c, r, s, s.a - 0.75, 1.25, 7); },
  trail(c, pts, r) {
    // Saftbahn mit grünem Saum, darauf Kerne
    const lauf = (w, col) => { c.lineCap = "round"; for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1], u = p.age / DAUER; if (u >= 1 || p.k < 0.02) continue; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.lineWidth = r * w * (1 - u) * p.k; c.strokeStyle = col; c.stroke(); } };
    lauf(1.42, DUNKEL); lauf(1.24, HELL); lauf(0.98, RAND); lauf(0.82, ROT);
    jeder(pts, 4, (p, u) => { if (u < 0.75) kern(c, p.x, p.y + (p.id % 8 ? 1 : -1) * r * 0.16 * (1 - u), r * 0.17 * (1 - u * 0.7), Math.PI / 2 + 0.3); });
  },
};

// C: die Melone lacht, der Schnitt ist ihr Mund
const C = {
  idee: "Der Schnitt ist ein lachender Mund", shade: 0.5,
  under(c, r, s) { stiel(c, r, s.a, s, true); },
  draw(c, r, s) {
    c.save(); c.rotate(s.a);
    schale(c, r, [-1.12, -0.6, 0, 0.6, 1.12], 0.12);
    const k = s.hit < 0.5 ? Math.exp(-s.hit * 5) : 0, tief = r * (0.8 + 0.12 * k), zu = s.hit < 0.3 || (s.t % 3.4) > 3.25;
    const mund = (e, m) => { c.beginPath(); c.moveTo(-r * 0.74 * e, m); c.quadraticCurveTo(0, m + r * 0.16, r * 0.74 * e, m); c.bezierCurveTo(r * 0.62 * e, m + tief * e, -r * 0.62 * e, m + tief * e, -r * 0.74 * e, m); c.closePath(); };
    c.lineJoin = "round"; mund(1, r * 0.06); stroke(c, r * 0.13); c.fillStyle = RAND; c.fill(); mund(0.83, r * 0.13); c.fillStyle = ROT; c.fill();
    c.save(); c.clip(); c.beginPath(); c.ellipse(0, r * 0.72, r * 0.34, r * 0.2, 0, 0, TAU); c.fillStyle = "#ff7d8a"; c.fill(); c.restore();
    [[-0.36, 0.28, 0.35], [0, 0.34, 0], [0.36, 0.28, -0.35], [-0.18, 0.5, 0.2], [0.18, 0.5, -0.2]].forEach(([x, y, w]) => kern(c, x * r, y * r, r * 0.08, w));
    for (const sg of [-1, 1]) {
      const x = sg * r * 0.29, y = -r * 0.3;
      if (zu) { circ(c, x, y, r * 0.24); c.fillStyle = HELL; c.fill(); stroke(c, r * 0.07); c.beginPath(); c.arc(x, y + r * 0.08, r * 0.13, Math.PI * 1.12, Math.PI * 1.88); c.lineCap = "round"; stroke(c, r * 0.08); continue; }
      c.beginPath(); c.ellipse(x, y, r * 0.23, r * 0.27, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, r * 0.07);
      c.beginPath(); c.ellipse(x + r * 0.03, y + r * 0.04, r * 0.13, r * 0.16, 0, 0, TAU); c.fillStyle = INK; c.fill(); circ(c, x - r * 0.02, y - r * 0.04, r * 0.055); c.fillStyle = "#fff"; c.fill();
    }
    c.restore(); licht(c, r);
  },
  over(c, r, s) { spritz(c, r, s, s.a + Math.PI / 2, 0.95, 7); },
  trail(c, pts, r, t) {
    // gespuckte Kerne hüpfen in zwei Reihen, dazwischen Saftperlen
    jeder(pts, 3, (p, u) => {
      const sg = p.id % 2 ? 1 : -1, y = p.y + sg * r * (0.25 + 0.5 * u) - Math.sin(u * Math.PI) * r * 0.45;
      mal(c, p.k * (1 - u) * 3, () => { kern(c, p.x, y, r * (0.3 - 0.12 * u), t * 8 * sg + p.id, "#fff"); saft(c, p.x - r * 0.1, p.y - sg * r * 0.4 + u * u * r, r * 0.17 * (1 - u * 0.4), 0); });
    });
  },
};
export const varianten = [A, B, C];
