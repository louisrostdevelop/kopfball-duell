import { INK, TAU, shade } from "/js/ui/render/paint.js";

// ---------- Hilfen: Einheit ist r, die Kontur L liegt aussen um die Form, der weisse Rand W noch darum ----------
const { sin, cos, PI, min, max } = Math;
const linie = r => max(0.052, 1.05 / r), saum = r => max(0.05, 0.8 / r);
const pfad = bau => { const p = new Path2D(); bau(p); return p; };
const oval = (x, y, a, b = a, rot = 0) => pfad(p => p.ellipse(x, y, max(0, a), max(0, b), rot, 0, TAU));
const zieh = (c, p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
const fuell = (c, p, col, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fill(p); c.globalAlpha = 1; };
const form = (c, p, col, L) => { zieh(c, p, INK, 2 * L); fuell(c, p, col); };
const innen = (c, p, mal) => { c.save(); c.clip(p); mal(); c.restore(); };
function boden(c, y, a) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(10,18,48,.5)"); g.addColorStop(1, "rgba(10,18,48,0)");
  c.save(); c.translate(0, y); c.scale(a, a * 0.16); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}
// Koerper: Licht von oben links, Schattensichel unten rechts
function koerper(c, p, col, L, x, y, R) {
  const g = c.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.1, x, y, R * 1.3);
  g.addColorStop(0, shade(col, 0.34)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.16)); form(c, p, g, L);
  innen(c, p, () => { const s = pfad(q => { q.rect(x - 3, y - 3, 6, 6); q.ellipse(x - R * 0.13, y - R * 0.16, R * 1.03, R * 1.03, 0, 0, TAU); }); c.globalAlpha = 0.2; c.fillStyle = shade(col, -0.75); c.fill(s, "evenodd"); });
}

// ---------- Muschel: die Mundwinkel (+-EX, 0) sind die Scharniere, darunter klappt die untere Schale um g auf ----------
const ROSA = "#ff4f9a", HELL = "#ffa3cd", EX = 0.62, KANTE = 0.09;
// Faecherbogen bei f 0..1 (links nach rechts), q = Abstand von der Mitte
const OBEN = (f, q = 1) => [-cos(PI * f) * 0.72 * q, -0.07 - sin(PI * f) * 0.7 * q], UNTEN = g => f => [-cos(PI * f) * (EX - 0.02), 0.05 + sin(PI * f) * (g + 0.24)];
const lappen = (p, n, ort, dick) => { for (let i = 0; i < n; i++) { const m = ort((i + 0.5) / n), e = ort((i + 1) / n); p.quadraticCurveTo(m[0] * dick, m[1] * dick, e[0], e[1]); } };
const DECKEL = pfad(p => { p.moveTo(-EX, 0); p.quadraticCurveTo(-0.74, 0.04, ...OBEN(0)); lappen(p, 5, OBEN, 1.36); p.quadraticCurveTo(0.74, 0.04, EX, 0); p.quadraticCurveTo(0, -KANTE * 2, -EX, 0); p.closePath(); });
// Jeder zweite Lappen ist heller: Streifen strahlen vom Mund aus
const STREIFEN = pfad(p => [1, 3].forEach(i => { p.moveTo(0, 0.1); [i / 5, (i + 1) / 5].forEach(f => p.lineTo(...OBEN(f, 1.5))); p.closePath(); }));
const lippe = (p, g) => p.bezierCurveTo(-EX * 0.8, g * 1.33, EX * 0.8, g * 1.33, EX, 0);
const schale = g => pfad(p => { p.moveTo(-EX, 0); lappen(p, 5, UNTEN(g), 1.1); p.lineTo(EX, 0); p.bezierCurveTo(EX * 0.8, g * 1.33, -EX * 0.8, g * 1.33, -EX, 0); p.closePath(); });
const rachen = g => pfad(p => { p.moveTo(-EX, 0); lippe(p, g); p.quadraticCurveTo(0, -KANTE * 2, -EX, 0); p.closePath(); });
const TROPFEN = pfad(p => { p.moveTo(-2, 0); p.quadraticCurveTo(-0.95, -0.35, -0.45, -0.89); p.arc(0, 0, 1, -2.04, 2.04); p.quadraticCurveTo(-0.95, 0.35, -2, 0); p.closePath(); });

// Lachtraene: schiesst bei v = 0 aus dem Augenwinkel nach aussen, faellt im Bogen und vergeht
function traene(s, v) {
  const k = min(1, 0.3 + v * 3, (1 - v) * 5), p = new Path2D();
  p.addPath(TROPFEN, new DOMMatrix().translate(s * (0.48 + 0.38 * v ** 0.5), -0.36 - 0.75 * v + 1.6 * v * v).scale(s, 1).rotate(Math.atan2(3.2 * v - 0.75, 0.5) * 180 / PI).scale(0.13 * k));
  return { p, k };
}

const lachen = {
  idee: "Muschel klappt vor Lachen auf, die Perle hüpft auf der Zunge, Tränen spritzen",
  draw(c, r, t) {
    // Drei Lacher je Runde, der letzte ist der groesste: Augen zugekniffen
    const L = linie(r), W = saum(r), T = 1.5, u = t / T % 1, w = u * TAU, ha = 0.5 + 0.5 * cos(w * 3), gross = u > 0.52 && u < 0.84, rand = 2 * (L + W);
    const g = 0.33 + ha * (gross ? 0.22 : 0.16), kip = sin(w) * 0.13, st = (1 - ha) * 0.05, S = schale(g), M = rachen(g);
    c.save(); c.scale(r * 0.865, r * 0.865); boden(c, 0.89, 0.66); c.translate(0, 0.83); c.rotate(kip); c.scale(1 + st, 1 - st); c.translate(0, -g - 0.32);
    const tr = [-1, 1].flatMap(s => [0.38, 0.88].map(o => traene(s, (t / 0.75 + o) % 1))).filter(q => q.k > 0.62);
    [DECKEL, S, M].forEach(p => zieh(c, p, "#fff", rand)); tr.forEach(q => zieh(c, q.p, "#fff", rand * q.k));

    koerper(c, S, ROSA, L, 0, g * 0.5, 0.72); innen(c, S, () => zieh(c, M, "#ffd0e2", 2 * L + 0.09)); form(c, M, "#5a0f35", L);
    innen(c, M, () => {
      form(c, oval(0, g * 0.72 + 0.2, 0.4, 0.27), "#ff7d6b", L * 0.8); // Zunge, darauf die Perle
      const py = g * 0.72 - 0.02 - ha * 0.04; if (r > 13) { form(c, oval(0.14, py, 0.085), "#fff", L * 0.7); fuell(c, oval(0.16, py + 0.025, 0.05), "#cfe0ff"); }
      c.translate(0, 0.12); form(c, DECKEL, "#fff", L * 0.7); // Zahnband folgt der Deckelkante
    });
    koerper(c, DECKEL, ROSA, L, 0, -0.3, 0.86); innen(c, DECKEL, () => fuell(c, STREIFEN, HELL));
    [-1, 1].forEach(s => {
      zieh(c, pfad(p => { if (gross) { p.moveTo(s * 0.43, -0.53); p.lineTo(s * 0.15, -0.4); p.lineTo(s * 0.43, -0.28); } else p.arc(s * 0.27, -0.33, 0.165, PI * 1.05, PI * 1.95); }), INK, L * 2.4);
      fuell(c, oval(s * 0.52, -0.2, 0.1, 0.065), "#ff2d6f", 0.55);
    });
    fuell(c, oval(-0.36, -0.7, 0.1, 0.045, -0.6), "#fff", 0.9);
    tr.forEach(({ p, k }) => { form(c, p, "#5fd0ff", L * k); if (r > 13) innen(c, p, () => { c.translate(-0.03, -0.035); fuell(c, p, "#d3f6ff"); }); });
    c.restore();
  },
};
export const varianten = [lachen];
