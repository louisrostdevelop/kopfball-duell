import { INK, TAU, shade } from "/js/ui/render/paint.js";

// ---------- Hilfen: Einheit ist r, die Kontur L liegt aussen um die Form, der weisse Rand W noch darum ----------
const { sin, PI, min, max } = Math;
const linie = r => max(0.052, 1.05 / r), saum = r => max(0.05, 0.8 / r);
const pfad = bau => { const p = new Path2D(); bau(p); return p; };
const oval = (x, y, a, b = a, rot = 0) => pfad(p => p.ellipse(x, y, max(0, a), max(0, b), rot, 0, TAU));
const weich = u => { u = min(1, max(0, u)); return u * u * (3 - 2 * u); };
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

// ---------- Vulkan ----------
const FELS = "#f04a35", KRUSTE = "#7a1f35", LAVA = "#ff8a1e", GLUT = "#ffe04a";
// d = Druck: die Flanken blaehen sich zur Kugel auf
const berg = d => pfad(p => { const b = d * 0.12; p.moveTo(-0.38, -0.2); p.bezierCurveTo(-0.46 - b * 1.3, 0.1 - b, -0.64 - b * 1.4, 0.4 - b, -0.86 - b * 0.2, 0.62); p.quadraticCurveTo(-0.94, 0.8, -0.76, 0.8); p.lineTo(0.76, 0.8); p.quadraticCurveTo(0.94, 0.8, 0.86 + b * 0.2, 0.62); p.bezierCurveTo(0.64 + b * 1.4, 0.4 - b, 0.46 + b * 1.3, 0.1 - b, 0.38, -0.2); p.closePath(); });
const RISSE = pfad(p => [-1, 1].forEach(k => [[0.55, 0.36], [0.62, 0.47], [0.6, 0.57], [0.74, 0.7]].forEach(([x, y], i) => (i ? p.lineTo(k * x, y) : p.moveTo(k * x, y)))));
// Uebergelaufene Lava am Kraterrand mit drei Nasen
const haube = s => pfad(p => { p.moveTo(-0.44, -0.2); p.bezierCurveTo(-0.44, -0.33, 0.44, -0.33, 0.44, -0.2); p.lineTo(0.45, -0.13); [[0.31, 0.03 - s], [0.21, -0.12], [0.03, -0.05 + s], [-0.17, -0.12], [-0.31, 0.12 + s]].forEach(([x, y], k) => { const v = [0.45, 0.31, 0.21, 0.03, -0.17][k], b = [-0.13, 0.03 - s, -0.12, -0.05 + s, -0.12][k]; p.bezierCurveTo(k % 2 ? x + 0.05 : v, k % 2 ? b : y, k % 2 ? x + 0.05 : v - 0.03, y, x, y); }); p.bezierCurveTo(-0.42, 0.12 + s, -0.44, 0.02, -0.46, -0.13); p.closePath(); });
// Fontaene: Stamm h hoch, oben breit ueberschwappend; k schrumpft sie fuer den hellen Kern, s laesst sie wabern
const fontaene = (h, k, s) => pfad(p => {
  const P = (x, y) => [x * k * (0.55 + 0.45 * h), -0.2 - y * h * (0.35 + 0.65 * k)];
  p.moveTo(...P(-0.27, 0)); [[-0.17, 0.2, -0.2, 0.32, -0.27, 0.36], [-0.32, 0.18 - s, -0.55, 0.2 - s, -0.53, 0.42], [-0.52, 0.58, -0.45, 0.64, -0.36, 0.62], [-0.36, 0.8 + s, -0.2, 0.84 + s, -0.13, 0.7], [-0.1, 0.96, 0.14, 0.96, 0.14, 0.68],
    [0.22, 0.78 - s, 0.38, 0.74 - s, 0.37, 0.56], [0.47, 0.58, 0.55, 0.48, 0.53, 0.34], [0.5, 0.12 + s, 0.32, 0.14 + s, 0.27, 0.32], [0.18, 0.3, 0.17, 0.18, 0.27, 0]].forEach(q => p.bezierCurveTo(...P(q[0], q[1]), ...P(q[2], q[3]), ...P(q[4], q[5]))); p.closePath();
});
const WURF = [[-1, 0.13, 0.02], [1, 0.085, 0]]; // Seite, Groesse, Verzug
function brocken(c, x, y, a, s, L, rand) { // frei fliegender Brocken, Flammenschweif haengt nach unten
  const schweif = pfad(p => { p.moveTo(-s * 0.85, 0); p.quadraticCurveTo(-s * 1.1, s * 1.1, -s * 0.5, s * 2); p.lineTo(-s * 0.25, s * 1.5); p.lineTo(s * 0.1, s * 2.7); p.lineTo(s * 0.4, s * 1.5); p.quadraticCurveTo(s * 1.1, s * 1, s * 0.85, 0); p.closePath(); }), stein = pfad(p => { for (let i = 0; i < 6; i++) p.lineTo(sin(i * TAU / 6 + 0.3) * s * (i % 2 ? 1.1 : 0.95), Math.cos(i * TAU / 6 + 0.3) * s); p.closePath(); });
  c.save(); c.translate(x, y); c.rotate(a);
  if (rand) [schweif, stein].forEach(p => zieh(c, p, "#fff", rand)); else { form(c, schweif, GLUT, L); form(c, stein, FELS, L); fuell(c, oval(-s * 0.3, -s * 0.35, s * 0.3, s * 0.2, -0.6), "#ff8a70"); }
  c.restore();
}
// Dampfstoss v 0..1: schmaler Strahl aus der Flanke, der nach aussen in Wolkenballen aufgeht
const dampf = (k, v) => pfad(p => { const l = weich(v * 2.5), X = 0.58, Y = 0.12; p.moveTo(k * X, Y - 0.03); p.lineTo(k * (X + 0.26 * l), Y - 0.3 * l); p.lineTo(k * (X + 0.32 * l), Y - 0.02 * l); p.lineTo(k * X, Y + 0.05); p.closePath(); [[0.23, -0.27, 0.11], [0.36, -0.2, 0.12], [0.33, -0.05, 0.1]].forEach(([x, y, q]) => { p.moveTo(k * (X + x * l) + q * l, Y + y * l); p.arc(k * (X + x * l), Y + y * l, q * l, 0, TAU, k < 0); }); });
function gesicht(c, L, r, z, d) {
  [-1, 1].forEach(k => { // Augen vom Lid schraeg gedrueckt, dicke Brauen mit etwas Abstand
    const x = k * 0.25, y = 0.24, s = 0.2, a = pfad(p => { p.moveTo(x - k * s * 0.95, y - s * 0.2); p.lineTo(x + k * s, y - s * 0.75); p.bezierCurveTo(x + k * s * 1.2, y + s * 0.6, x + k * s * 0.5, y + s, x, y + s * 0.97); p.bezierCurveTo(x - k * s * 0.7, y + s * 0.97, x - k * s * 1.05, y + s * 0.4, x - k * s * 0.95, y - s * 0.2); p.closePath(); }), q = max(s * 0.4, 1.3 / r);
    form(c, a, "#fff", L * 0.85); innen(c, a, () => { fuell(c, oval(x - k * s * 0.22, y + s * 0.2, q), INK); fuell(c, oval(x - k * s * 0.22 - q * 0.35, y + s * 0.2 - q * 0.38, q * 0.36), "#fff"); });
    zieh(c, pfad(p => { p.moveTo(x - k * s * 1.05, y - s * 0.32 + z + d * 0.02); p.lineTo(x + k * s * 1.12, y - s * 1.12 - z); }), INK, max(0.11, L * 2.2));
  });
  const y = 0.62, b = 0.33, h = 0.13, m = pfad(p => { p.moveTo(-b, y + h * 0.9); p.bezierCurveTo(-b * 1.15, y - h * 0.9, -b * 0.6, y - h, 0, y - h); p.bezierCurveTo(b * 0.6, y - h, b * 1.15, y - h * 0.9, b, y + h * 0.9); p.quadraticCurveTo(0, y + h * 0.45, -b, y + h * 0.9); p.closePath(); });
  form(c, m, "#fff", L * 0.9); innen(c, m, () => zieh(c, pfad(p => { p.moveTo(-b, y + h * 0.1); p.quadraticCurveTo(0, y - h * 0.4 + z * 2, b, y + h * 0.1); if (r > 12) [-0.52, 0, 0.52].forEach(k => { p.moveTo(k * b, y - h); p.lineTo(k * b, y + h); }); }), INK, max(0.032, L * 0.75)));
}

const wut = {
  idee: "Vulkan: bläht sich glühend auf, faucht Dampf und schießt eine Lavafontäne hoch",
  draw(c, r, t) {
    // u = 0 ist der Ausbruch, ab 0.55 staut es sich an (Druck d), t = 0 steht mitten im Ausbruch
    const L = linie(r), W = saum(r), T = 1.5, u = (t / T + 0.2) % 1, w = u * TAU, rand = 2 * (L + W), knall = 1 - weich(u / 0.05);
    const d = u < 0.5 ? knall : weich((u - 0.5) / 0.32), h = weich(u / 0.09) * (1 - weich((u - 0.34) / 0.2)) * (1 + 0.04 * sin(w * 4)), voll = h > 0.12;
    const beben = sin(w * 14) * 0.016 * d * (u > 0.5), st = 0.09 * h * (1 - weich((u - 0.1) / 0.15)), kip = sin(w * 2) * 0.035 * (1 - d) + beben;
    c.save(); c.scale(r * 0.91, r * 0.91); boden(c, 0.88, 0.98); c.translate(beben, 0.8); c.rotate(kip); c.scale(1 - st, 1 + st * 0.6); c.translate(0, -0.8);
    const B = berg(d), blase = pfad(p => { const y = -0.215 - 0.05 * h; p.moveTo(-0.25, y); p.bezierCurveTo(-0.24, y - 0.04 - d * 0.2, 0.24, y - 0.04 - d * 0.2, 0.25, y); p.quadraticCurveTo(0, y + 0.08, -0.25, y); }), H = haube(sin(w * 2) * 0.03), F = fontaene(h, 1, sin(w * 4) * 0.05), v = (u - 0.6) / 0.38, stoss = v > 0.05 && v < 1 ? [-1, 1].map(k => dampf(k, min(v, (1 - v) * 2))) : [];
    const flug = WURF.map(([k, s, o]) => { const q = (u - o) / 0.5; return { x: k * (0.66 + 0.24 * q), y: -0.35 - 1.9 * q + 2.35 * q * q, a: -k * 0.35 * (1 - q), s: s * min(1, q * 6, (1 - q) * 5) }; }).filter(f => f.s > 0.035);
    [...stoss, B, H, voll ? F : blase].forEach(p => zieh(c, p, "#fff", rand)); flug.forEach(f => brocken(c, f.x, f.y, f.a, f.s, L, rand));

    stoss.forEach(p => form(c, p, "#dbe4f4", L));
    koerper(c, B, FELS, L, 0, 0.3, 0.86);
    innen(c, B, () => { const g = c.createRadialGradient(0, 0.3, 0.1, 0, 0.3, 0.95); g.addColorStop(0, "#ffd84a"); g.addColorStop(1, "#ff7a1e"); c.globalAlpha = d * 0.8; c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.globalAlpha = 1; });
    zieh(c, RISSE, KRUSTE, 0.09); zieh(c, RISSE, d > 0.5 ? "#fff6c0" : "#ffc22e", 0.05);
    form(c, H, LAVA, L); innen(c, H, () => { c.translate(-0.02, -0.05); fuell(c, H, "#ffb42e"); });
    form(c, oval(0, -0.225, 0.34, 0.065), KRUSTE, L * 0.7); // Krater, darin quillt die Glut
    if (!voll) form(c, blase, GLUT, L * 0.7);
    if (voll) { form(c, F, LAVA, L); fuell(c, fontaene(h, 0.62, sin(w * 4 + 1) * 0.05), GLUT); }
    c.translate(0, 0.05); gesicht(c, L, r, sin(w * 10) * 0.008, d); c.translate(0, -0.05); flug.forEach(f => brocken(c, f.x, f.y, f.a, f.s, L)); c.restore();
  },
};
export const varianten = [wut];
