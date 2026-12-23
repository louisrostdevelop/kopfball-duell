// Meister von Graf Schlürf: seine Fledermaus schlürft eine Riesentomate leer, wird kugelrund, pustet alles zurück, und die
// Tomate springt golden wieder auf
import { aus, back, bei, einmal, ell, ENDE, eo, feld, frei, glow, INK, inside, mix, poly, rand, shade, shape, smooth, star, staub, strich, TAU, welt } from "../../zeichnen.js";

const L = 6, ROT = [240, 67, 43], GOLD = [255, 198, 26], FELL = "#5a2f63", HELL = "#9a6aa8", CREME = "#fff3dc";
const hex = (a, b, k) => "#" + a.map((v, i) => Math.round(mix(v, b[i], k)).toString(16).padStart(2, "0")).join("");

/** Tomate, steht auf 0,0; r Radius, voll 0 bis 1, gold 0 bis 1 */
function tomate(c, r, voll, gold) {
  const h = r * 0.84 * mix(0.3, 1, voll), b = r * mix(1.12, 1, voll), m = -h, leer = 1 - smooth(voll * 1.6), col = hex(ROT, GOLD, gold);
  const form = q => { q.moveTo(0, m - h * 0.8); q.bezierCurveTo(b * 0.38, m - h * 1.16, b * 1.06, m - h * 0.86, b * 1.04, m + h * 0.05); q.bezierCurveTo(b * 1.02, m + h * 0.76, b * 0.5, m + h, 0, m + h); q.bezierCurveTo(-b * 0.5, m + h, -b * 1.02, m + h * 0.76, -b * 1.04, m + h * 0.05); q.bezierCurveTo(-b * 1.06, m - h * 0.86, -b * 0.38, m - h * 1.16, 0, m - h * 0.8); q.closePath(); };
  const g = c.createRadialGradient(-b * 0.35, m - h * 0.35, r * 0.08, 0, m, b * 1.2); g.addColorStop(0, shade(col, 0.45)); g.addColorStop(0.35, col); g.addColorStop(1, shade(col, -0.3)); shape(c, form, g, INK, L);
  inside(c, form, () => {
    if (leer > 0.05) { c.globalAlpha *= leer; c.beginPath(); for (const k of [-0.6, -0.25, 0.15, 0.5, 0.8]) { c.moveTo(k * r, m - h * 0.5); c.quadraticCurveTo(k * r * 1.3, m, k * r * 0.9, m + h * 0.7); } strich(c, 5, shade(col, -0.4)); c.globalAlpha /= leer; }
    shape(c, ell(-b * 0.66, m, r * 0.13, h * 0.36, 0.3), "rgba(255,255,255,.85)", null); shape(c, ell(-b * 0.52, m + h * 0.52, r * 0.06), "rgba(255,255,255,.85)", null);
  });
  const y = m - h * 0.84, sp = [[-0.98, 0.3], [-0.42, 0.62], [0.2, 0.66], [0.86, 0.3], [0.34, -0.1], [-0.46, -0.08]], tl = [[-0.5, 0.24], [-0.1, 0.27], [0.36, 0.25], [0.4, 0.02], [-0.06, -0.04], [-0.42, 0.03]], f = mix(0.55, 1, voll);
  shape(c, q => { q.moveTo(tl[5][0] * r, y + tl[5][1] * r * f); sp.forEach(([u, v], i) => { const e = tl[i], l = tl[(i + 5) % 6]; q.quadraticCurveTo((u + l[0]) * 0.5 * r, y + (l[1] + (v - l[1]) * 0.35 - 0.04) * r * f, u * r, y + v * r * f); q.quadraticCurveTo((u + e[0]) * 0.5 * r, y + (e[1] + (v - e[1]) * 0.35 + 0.02) * r * f, e[0] * r, y + e[1] * r * f); }); q.closePath(); }, gold > 0.5 ? "#7ddc4a" : leer > 0.5 ? "#7f9a45" : "#3fa34d", INK, L - 1);
  c.lineCap = "round"; c.beginPath(); c.moveTo(-r * 0.05, y + r * 0.03); c.quadraticCurveTo(-r * 0.04, y - r * 0.2 * f, -r * 0.24, y - r * 0.34 * f); strich(c, 20, INK); strich(c, 9, "#2b8f3c");
  return y;
}
/** Fledermaus um 0,0, schaut nach links zum Halm; voll: Bauch 0 bis 1, schlag Flügel, mund: "zieh" | "pust" | "lach" */
function fledermaus(c, voll, schlag, mund, wackel) {
  const R = mix(40, 74, voll), farbe = hex([122, 67, 132], [214, 92, 110], voll * 0.55);
  for (const s of [-1, 1]) bei(c, s * R * 0.72, -R * 0.2, 0, 1, () => { c.scale(s, 1); c.rotate(-schlag * 0.8); shape(c, q => { q.moveTo(-8, -14); q.quadraticCurveTo(40, -52, 98, -56); q.quadraticCurveTo(88, -14, 106, 28); q.quadraticCurveTo(82, 8, 66, 28); q.quadraticCurveTo(48, 6, 32, 26); q.quadraticCurveTo(16, 10, -8, 20); q.closePath(); }, FELL, INK, L); c.beginPath(); c.moveTo(82, -44); c.lineTo(66, 16); c.moveTo(76, -42); c.lineTo(34, 14); strich(c, 4, HELL); });
  for (const s of [-1, 1]) { shape(c, poly([[s * R * 0.2, -R * 0.86], [s * R * 0.72, -R * 0.96 - 34], [s * R * 0.88, -R * 0.42]]), farbe, INK, L); shape(c, poly([[s * R * 0.42, -R * 0.86], [s * R * 0.68, -R * 0.92 - 18], [s * R * 0.74, -R * 0.6]]), "#f59ac0", null); }
  shape(c, ell(0, 0, R * (1 + wackel * 0.05), R * (1 - wackel * 0.05)), farbe, INK, L);
  shape(c, ell(-3, R * 0.42, R * 0.6, R * 0.45), "rgba(255,225,215,.55)", null); shape(c, ell(-R * 0.45, -R * 0.62, R * 0.2, R * 0.1, -0.6), "rgba(255,255,255,.55)", null);
  const e = 13 + voll * 3; for (const s of [-1, 1]) { const x = -9 + s * 19;
    if (mund === "lach") { c.beginPath(); c.arc(x, -8, e * 0.8, Math.PI * 1.1, Math.PI * 1.9); strich(c, 6, INK); }
    else if (mund === "pust") { c.beginPath(); c.moveTo(x - 9, -18 - s * 5); c.lineTo(x + 9, -12 + s * -1); strich(c, 6, INK); }
    else { shape(c, ell(x, -13, e, e * 1.15), "#fff", INK, 4); shape(c, ell(x - 4, -11, e * 0.45), INK, null); }
    shape(c, ell(-9 + s * (30 + voll * 14), 12, 10 + voll * 8, 7 + voll * 6), "rgba(255,127,174,.75)", null); }
  if (mund === "lach") { const m = q => { q.moveTo(-30, 8); q.quadraticCurveTo(-9, 14, 14, 8); q.quadraticCurveTo(12, 38, -9, 38); q.quadraticCurveTo(-29, 38, -30, 8); q.closePath(); }; shape(c, m, "#5c1a4a", INK, 5); for (const x of [-21, 2]) shape(c, poly([[x - 5, 11], [x + 5, 11], [x, 23]]), "#fff", INK, 2.5); }
  else shape(c, ell(-24, 14, 8, 9), "#5c1a4a", INK, 4);
}
/** Kringelhalm von der Tomate (0, y0) zur Fledermaus (x1, y1) */
function halm(c, y0, x1, y1, lauf, schluck) {
  const mx = x1 * 0.5, top = Math.min(y0 - 30, y1 - 88), R = 26, P = [];
  const q = (a, b, d, n) => { for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; P.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]]); } };
  q([22, y0 + 26], [24, top], [mx, top], 12); for (let i = 1; i <= 20; i++) { const a = -Math.PI / 2 + i / 20 * TAU; P.push([mx + Math.cos(a) * R, top + R + Math.sin(a) * R]); } q([mx, top], [x1 - 34, top], [x1 - 26, y1 + 14], 12);
  c.lineCap = "butt"; c.lineJoin = "round"; const z = () => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
  z(); strich(c, 29, INK); strich(c, 18, CREME); c.setLineDash([17, 17]); c.lineDashOffset = -lauf; strich(c, 18, "#f0432b"); c.setLineDash([]); c.save(); c.translate(-2, -4); z(); strich(c, 3, "rgba(255,255,255,.8)"); c.restore();
  if (schluck) for (let k = 0; k < 3; k++) { const u = (((schluck * 1 + k / 3) % 1) + 1) % 1, [x, y] = P[Math.min(P.length - 1, Math.floor(u * P.length))]; shape(c, ell(x, y, 16, 14), "#ff6a45", INK, 5); shape(c, ell(x - 4, y - 5, 5, 3), "rgba(255,255,255,.8)", null); }
}

export default {
  dur: ENDE, still: 1.3, hoch: 330,
  start(s) { s.X = frei(s, [115, 240, 380, 500], 200); },
  back(c, s, a) {   // ruhiger Strahlenkranz hinter der goldenen Tomate
    const k = back((s.t - 1.02) / 0.22); if (s.t < 1.02) return;
    feld(c, s, () => {
      c.translate(s.X + 60, -120); c.globalAlpha *= aus(s, 0.18); if (a.hi) glow(c, 0, 0, 190 * k, "255,214,70", 0.75); c.rotate(a.calm ? 0 : (s.t - 1) * 0.35);
      c.beginPath(); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU; c.moveTo(Math.cos(w) * 70, Math.sin(w) * 70); c.lineTo(Math.cos(w - 0.1) * 235 * k, Math.sin(w - 0.1) * 235 * k); c.lineTo(Math.cos(w + 0.1) * 235 * k, Math.sin(w + 0.1) * 235 * k); c.closePath(); } c.fillStyle = "rgba(255,225,77,.85)"; c.fill();
    });
  },
  front(c, s, a) {
    const t = s.t, da = eo(t / 0.14), leer = smooth((t - 0.24) / 0.42), pust = smooth((t - 0.84) / 0.2), voll = 1 - leer + pust, gold = smooth((t - 0.96) / 0.1), weg = mix(0.75, 1, aus(s, 0.18)), nach = t - 1.04, bauch = leer * (1 - pust);
    einmal(s, "auf", 0.13, () => { staub(s, a, s.X + 60, 100, 10); a.shake(8); });
    einmal(s, "gold", 1.03, () => { a.shake(6); for (let i = 0; i < a.n(34); i++) { const w = rand(-Math.PI, 0), v = rand(260, 760); a.P({ type: i % 3 ? "conf" : "star", ...welt(s, s.X + 60 + Math.cos(w) * 70, -110 + Math.sin(w) * 70), vx: Math.cos(w) * v, vy: Math.sin(w) * v - 120, life: rand(0.4, 0.6), size: rand(7, 13), col: ["#ffc61a", "#fff", "#f0432b", "#3fa34d"][i % 4], g: 1200, rot: rand(0, 6), vr: rand(-9, 9) }); } });
    feld(c, s, () => {
      c.translate(s.X + 60, 0); c.scale(-0.92, 0.92); c.globalAlpha *= aus(s, 0.18); c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 2, 118 * da, 11, 0, 0, TAU); c.fill();
      const huepf = nach > 0 ? Math.abs(Math.sin(Math.min(nach, 0.44) / 0.44 * Math.PI)) * 34 : 0, druck = (t > 0.12 && t < 0.26 ? Math.sin((t - 0.12) / 0.14 * Math.PI) * 0.16 : 0) - (nach > 0 ? Math.sin(Math.min(1, nach / 0.18) * Math.PI) * 0.12 : 0), zitter = pust > 0 && pust < 1 && !a.calm ? Math.sin(t * 70) * 2 : 0, r = 92 * (1 + gold * 0.2 * back(nach / 0.2 + 0.3));
      let y0 = 0; bei(c, zitter, -(1 - da) * 380 - huepf, 0, (1 + druck) * weg, () => { y0 = tomate(c, r, voll, gold); if (gold > 0.9) for (const [x, y, q, p] of [[62, -118, 15, 0], [-84, -52, 11, 1.4], [30, -34, 9, 2.6]]) shape(c, star(x, y, q * 0.28, q * (1 + Math.sin(t * 9 + p) * 0.25), 4), "#fff", INK, 2.5); }, (1 - druck) * weg);
      // Fledermaus: fliegt herein, schlürft, wird rund, pustet, jubelt oben
      const an = eo((t - 0.06) / 0.18), los = nach > 0 ? eo(nach / 0.3) : 0, bx = mix(330, 172, an) - los * 6, by = mix(-300, -128, an) - los * 74 + (a.calm ? 0 : Math.sin(t * 14) * 4) + bauch * 26;
      if (t > 0.18 && nach < 0.02) halm(c, y0, bx, by, a.calm ? 0 : (leer < 1 ? -1 : 1) * -t * 260, leer > 0.02 && leer < 1 ? t * 2.6 : pust > 0.02 && pust < 1 ? 5 - t * 3.4 : 0);
      bei(c, bx, by, los * (a.calm ? 0 : Math.sin(nach * 13) * 0.16), weg, () => fledermaus(c, bauch, a.calm ? 0.2 : Math.sin(t * (bauch > 0.6 ? 44 : 30)) * 0.55, nach > 0 ? "lach" : pust > 0.02 ? "pust" : "zieh", a.calm ? 0 : Math.sin(t * 22) * bauch));
      if (bauch > 0.95) { c.lineCap = "round"; for (const [x, y, w] of [[96, -52, -0.5], [104, 4, 0.1], [84, 58, 0.7]]) { c.beginPath(); c.moveTo(bx + x, by + y); c.lineTo(bx + x + Math.cos(w) * 22, by + y + Math.sin(w) * 22); strich(c, 13, INK); strich(c, 6, "#fff"); } }
    });
  },
};
