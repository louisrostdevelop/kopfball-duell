// Rahmen "Gespenst": Ein großes Gespenst trägt den Goldrahmen vor dem Bauch, legt das Kinn darauf und spielt Guckguck, ein kleines lacht mit.
// Einheit = r, Mitte 0/0. Alles liegt in der vorderen Ebene: Der Geist verdeckt Haare, die über den Ring hinausragen.
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const PI = Math.PI, STILL = 1, TAKT = 4.4, INNEN = 0.93, AUSSEN = 1.08, WEISS = "#ffffff", LILA = "#b9b4f5", ROSA = "#ff8fca";
const klemm = v => Math.min(1, Math.max(0, v)), weich = v => (v = klemm(v), v * v * (3 - 2 * v)), misch = (a, b, k) => a + (b - a) * k;
/** Punkt am Ring: w in Grad ab oben, im Uhrzeigersinn */
const oben = (w, R) => [Math.sin(w * PI / 180) * R, -Math.cos(w * PI / 180) * R];
const fuell = (c, col) => { c.fillStyle = col; c.fill(); }, strich = (c, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
/** Weiche geschlossene Kurve durch Punkte */
function glatt(c, p) {
  const n = p.length, P = i => p[(i + n) % n]; c.beginPath(); c.moveTo(...p[0]);
  for (let i = 0; i < n; i++) { const [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  c.closePath();
}
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((col, i) => g.addColorStop(i / (f.length - 1), col)); return g; };

/** Gesicht, s = Größe: bx Blick -1..1, art "froh" | "lach" (Augen zu, Mund offen) */
function gesicht(c, s, bx, art) {
  const oval = (x, y, a, b, col) => { c.beginPath(); c.ellipse(x * s, y * s, a * s, b * s, 0, 0, TAU); fuell(c, col); };
  [-1, 1].forEach(d => {
    oval(d * 0.73, 0.27, 0.17, 0.11, "rgba(255,90,145,.55)"); const x = d * 0.42 + bx * 0.1;
    if (art === "lach") { c.beginPath(); c.arc(x * s, 0.08 * s, s * 0.2, PI, 0); strich(c, INK, s * 0.13); return; }
    oval(x, 0, 0.24, 0.32, INK); oval(x + bx * 0.05 - 0.06, -0.12, 0.1, 0.12, "#fff");
  });
  c.beginPath(); c.arc(bx * 0.1 * s, 0.3 * s, (art === "lach" ? 0.25 : 0.19) * s, 0, PI); c.closePath(); fuell(c, "#8a2a62");
}
function grosses(c, t, lw) {
  // Kuppel oben, unten sechs Zipfel, die im Wind wehen
  const p = [...[-92, -70, -47, -24, 0, 24, 47, 70, 92].map((w, i) => oben(w, [1.37, 1.41, 1.45, 1.47, 1.48, 1.47, 1.45, 1.41, 1.37][i])),
    ...Array.from({ length: 11 }, (_, i) => oben(113 + i * 13.4 + Math.sin(t * TAU / 2.2 - i * 0.8) * 2.5, i % 2 ? 1.18 : 1.46))];
  glatt(c, p); strich(c, "#fff", lw * 4); strich(c, INK, lw * 1.9); fuell(c, verlauf(c, -0.8, -1, 1, 1.1, WEISS, WEISS, LILA));
}
function ring(c, lw) {
  const m = (INNEN + AUSSEN) / 2, b = AUSSEN - INNEN, zug = (R, col, w) => { circ(c, 0, 0, R); strich(c, col, w); };
  zug(m, INK, b + lw * 1.9); zug(m, verlauf(c, -1, -1, 1, 1, "#fff3a0", "#ffd137", "#f2a51d", "#c97608"), b); zug(m, "#b8640a", b * 0.34);
  c.beginPath(); for (let k = 0; k < 20; k++) { const [x, y] = oben(k * 18, m); c.moveTo(x + 0.034, y); c.arc(x, y, 0.034, 0, TAU); } fuell(c, "#ffe98a");
}
/** Kopf des großen Gespensts vor dem Ring: Das Kinn liegt auf der Leiste, die Kante läuft in den Körper aus */
function kinn(c, lw) {
  const weg = () => { c.beginPath(); c.moveTo(-0.67, -1.06); c.bezierCurveTo(-0.5, -0.66, 0.5, -0.66, 0.67, -1.06); };
  weg(); strich(c, INK, lw * 1.9); c.bezierCurveTo(0.5, -1.42, -0.5, -1.42, -0.67, -1.06); fuell(c, WEISS);
}
/** Fäustling, Finger zeigen nach dreh; von (Ring) nach (Augen) */
function hand(c, x, y, dreh, lw) {
  c.save(); c.translate(x, y); c.rotate(dreh);
  const weg = () => { c.beginPath(); c.moveTo(-0.17, 0.08); c.bezierCurveTo(-0.22, -0.2, 0.22, -0.2, 0.17, 0.08); [0.115, 0, -0.115].forEach(o => c.arc(o, 0.09, 0.0575, 0, PI)); c.closePath(); };
  weg(); strich(c, INK, lw * 1.9); fuell(c, verlauf(c, 0, -0.1, 0, 0.2, WEISS, "#e4e1ff"));
  c.beginPath(); [-0.057, 0.057].forEach(o => { c.moveTo(o, 0.1); c.lineTo(o, 0.02); }); strich(c, INK, lw * 0.6); c.restore();
}
function kleines(c, x, y, dreh, art, t, lw) {
  c.save(); c.translate(x, y); c.rotate(dreh); const s = Math.sin(t * TAU / 1.1) * 0.03;
  glatt(c, [[0, -0.33], [0.22, -0.25], [0.3, -0.02], [0.32, 0.27], [0.21 + s, 0.2], [0.11 + s, 0.31], [s, 0.21], [-0.11 + s, 0.31], [-0.21 + s, 0.2], [-0.32, 0.27], [-0.3, -0.02], [-0.22, -0.25]]);
  strich(c, "#fff", lw * 4); strich(c, INK, lw * 1.9); fuell(c, verlauf(c, -0.2, -0.3, 0.2, 0.3, "#ffd3ec", ROSA)); c.translate(0, -0.05); gesicht(c, 0.3, -0.6, art); c.restore();
}

const guckguck = {
  idee: "Ein großes Gespenst hält den Goldrahmen vor dem Bauch und spielt Guckguck, ein kleines rosa lacht mit",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const c = ctx, tt = t ?? STILL, lw = lw0 / r; c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
    if (layer === "back") { circ(c, 0, 0, 0.99); fuell(c, "#6a5bc4"); c.restore(); return; }
    // Takt: umschauen, Hände vor die Augen, Guckguck mit Lachen, Hände zurück an den Rahmen
    const u = tt % TAKT, zu = weich((u - 2.2) / 0.3) * (1 - weich((u - 3.05) / 0.22)), lach = u > 2.5 && u < 4, blick = Math.sin(klemm(u / 2.2) * TAU), hops = u > 3.1 && u < 4 ? Math.abs(Math.sin((u - 3.1) / 0.9 * TAU)) : 0;
    c.save(); c.beginPath(); c.rect(-2, -2, 4, 4); c.arc(0, 0, 1, 0, TAU, true); c.clip("evenodd"); grosses(c, tt, lw); c.restore();
    ring(c, lw); kinn(c, lw); c.save(); c.translate(0, -1.13 - hops * 0.03); gesicht(c, 0.66, blick, lach ? "lach" : "froh"); c.restore();
    [-1, 1].forEach(d => { const [hx, hy] = oben(d * 64, 1.1); hand(c, misch(hx, d * 0.28, zu), misch(hy, -1.1, zu) - Math.sin(zu * PI) * 0.06, misch(d * 1.1, PI + d * 0.3, zu), lw); });
    kleines(c, 0.86, 0.9 - hops * 0.09, 0.12 + Math.sin(tt * TAU / 2.2) * 0.07, lach ? "lach" : "froh", tt, lw);
    c.restore();
  },
};

export const varianten = [guckguck];
