// Dino-Pfote: Stampfbein mit Plüschbund, gestaffelten Zacken und drei trommelnden Krallenzehen
import { INK, TAU, stroke } from "/js/ui/render/paint.js";

const HELL = "#a9f06c", GRUEN = "#4fbe3c", DUNKEL = "#23803a", PLUESCH = "#dcfb9c", BAUCH = "#eefab4", KRALLE = "#fff3d2";
const ZACK = "#ffad33", ZACK_L = "#ffe08a", ZACK_D = "#f07818", DRECK = "rgba(60,48,40,.95)";

const fuell = (c, bau, f, w) => { bau(); c.fillStyle = f; c.fill(); if (w) stroke(c, w); };
const linie = (c, f, w, bau) => { c.beginPath(); bau(); c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
const inForm = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
/** Pfad oder Zeichnung an Ort x/y, gedreht und skaliert */
const an = (c, x, y, w, g, fn) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(g, g); fn(); c.restore(); };
/** Weiche geschlossene Form aus Führungspunkten */
const weich = (c, p) => {
  const m = i => { const a = p[i % p.length], b = p[(i + 1) % p.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  c.beginPath(); c.moveTo(...m(p.length - 1)); p.forEach((q, i) => c.quadraticCurveTo(q[0], q[1], ...m(i))); c.closePath();
};
const zufall = n => { const v = Math.sin(n * 91.7) * 4375.5; return v - Math.floor(v); };

// ---------- Körper ----------
const BEIN = [[-0.86, -1.2], [-1.0, -0.62], [-0.52, -0.3], [-0.62, 0.0], [-1.16, 0.3], [-1.06, 0.84], [0.2, 0.82], [1.6, 0.84], [1.7, 0.36], [1.24, -0.14], [0.34, -0.12], [0.3, -0.5], [0.6, -0.8], [0.4, -1.2]];
const bein = c => weich(c, BEIN);
// Zacken: x, y, Winkel, Größe; oben groß, zur Ferse kleiner
const ZACKEN = [[-0.72, -0.62, 0.16, 0.86], [-0.6, -0.02, 0.06, 0.74], [-0.96, 0.46, 0.1, 0.52]];
const zacke = c => { c.beginPath(); c.moveTo(0.25, -0.46); c.quadraticCurveTo(-0.4, -0.12, -1, -0.42); c.quadraticCurveTo(-0.72, 0.42, 0.25, 0.46); c.closePath(); };
const BUND = [[-0.8, -0.98, 0.21], [-0.52, -1.07, 0.24], [-0.18, -1.03, 0.22], [0.12, -1.08, 0.24], [0.4, -0.97, 0.2]];
const bund = (c, dy = 0, dr = 0) => { c.beginPath(); BUND.forEach(([x, y, g]) => { c.moveTo(x + g + dr, y + dy); c.arc(x, y + dy, g + dr, 0, TAU); }); };
// Zehen von hinten nach vorn: x, y, Größe
const ZEHEN = [[0.14, 0.5, 0.31], [0.76, 0.46, 0.34], [1.42, 0.41, 0.38]];
const zeh = (c, x, y, g) => { c.beginPath(); c.arc(x, y, g, Math.PI * 0.86, Math.PI * 2.14); c.quadraticCurveTo(x + g * 0.9, y + g * 1.1, x, y + g * 1.1); c.quadraticCurveTo(x - g * 0.95, y + g * 1.1, x - g * 0.9, y + g * 0.42); };
const kralle = (c, x, y, g) => { c.beginPath(); c.moveTo(x - g * 0.3, y + g * 0.66); c.quadraticCurveTo(x - g * 0.3, y - g * 0.3, x + g * 0.5, y - g * 0.2); c.quadraticCurveTo(x + g * 1.36, y + g * 0.1, x + g * 1.38, y + g * 1.22); c.quadraticCurveTo(x + g * 0.3, y + g * 1.34, x - g * 0.3, y + g * 0.66); c.closePath(); };

// ---------- Spur ----------
/** Drei Zehen und Ballen, flach am Boden */
function abdruck(c, x, y, g, dir, a) {
  c.save(); c.translate(x, y); c.scale(dir * g, g * 0.5); c.globalAlpha *= a; c.fillStyle = c.strokeStyle = "#0f4a30"; c.lineCap = "round"; c.lineWidth = 0.42; c.beginPath();
  [[-0.24, -0.2, 0.18, -0.74], [-0.1, 0, 0.62, 0], [-0.24, 0.2, 0.18, 0.74]].forEach(([ax, ay, bx, by]) => { c.moveTo(ax, ay); c.lineTo(bx, by); }); c.stroke(); oval(c, -0.44, 0, 0.5, 0.56); c.fill(); c.restore();
}
/** Staubballen [x, y, g] mit gemeinsamer Kontur */
function staub(c, l, k) {
  const p = (d, f) => { c.beginPath(); l.forEach(([x, y, g]) => { c.moveTo(x - g * d + g * f, y - g * d); c.arc(x - g * d, y - g * d, g * f, 0, TAU); }); };
  c.save(); c.globalAlpha *= k; p(0, 1); c.lineWidth = 3; c.strokeStyle = DRECK; c.stroke(); c.fillStyle = "#f1dfb4"; c.fill(); p(0.2, 0.55); c.fillStyle = "#fffaf0"; c.fill(); c.restore();
}
/** Eierschalen-Splitter mit einem türkisen Tupfen */
const splitter = (c, x, y, w, g, k) => an(c, x, y, w, g, () => {
  c.globalAlpha *= k; c.beginPath(); c.moveTo(-1, 0.35); c.quadraticCurveTo(-0.7, -0.9, 0.35, -0.9); c.lineTo(0.3, -0.25); c.lineTo(0.95, 0.1); c.lineTo(0.2, 0.3); c.lineTo(-0.1, 0.85); c.lineTo(-0.4, 0.3); c.closePath();
  c.lineJoin = "round"; c.lineWidth = 3 / g; c.strokeStyle = DRECK; c.stroke(); c.fillStyle = "#fff6e0"; c.fill(); oval(c, -0.3, -0.25, 0.26, 0.24); c.fillStyle = "#3cc7b0"; c.fill();
});

export const varianten = [{
  idee: "Kuscheliges Stampfbein: Zacken wippen, drei Krallenzehen trommeln",
  outline: ({ c }) => [() => bein(c), () => bund(c), ...ZACKEN.map(z => () => an(c, ...z, () => zacke(c))), ...ZEHEN.flatMap(z => [() => zeh(c, ...z), () => kralle(c, ...z)])],
  draw({ c }, t = 0, lw) {
    ZACKEN.forEach(([x, y, w, g], i) => an(c, x, y, w + Math.sin(t * 5 - i * 0.9) * 0.07, g, () => {
      fuell(c, () => zacke(c), ZACK, lw * 1.3 / g); zacke(c); c.fillStyle = ZACK; c.fill();
      c.fillStyle = ZACK_D; c.beginPath(); c.moveTo(-0.86, -0.32); c.quadraticCurveTo(-0.3, 0.1, 0.3, 0.02); c.lineTo(0.3, 0.5); c.quadraticCurveTo(-0.62, 0.36, -0.86, -0.32); c.fill();
      linie(c, ZACK_L, 0.13, () => { c.moveTo(-0.7, -0.24); c.quadraticCurveTo(-0.36, -0.14, 0.0, -0.24); });
    }));
    const g = c.createLinearGradient(-0.5, -1, 0.3, 0.9); g.addColorStop(0, HELL); g.addColorStop(1, GRUEN); fuell(c, () => bein(c), g, lw * 1.25);
    inForm(c, () => bein(c), () => {
      c.fillStyle = g; c.fillRect(-1.5, -1.5, 4, 3);
      // Schatten hinten unten, heller Bauchstreifen mit Querfalten vorn
      c.fillStyle = "rgba(20,100,50,.35)"; c.beginPath(); c.moveTo(-1.2, 0.1); c.quadraticCurveTo(-0.7, 0.62, 0.4, 0.56); c.lineTo(0.4, 0.9); c.lineTo(-1.2, 0.9); c.fill();
      const bauch = () => { c.beginPath(); c.moveTo(0.06, -1.2); c.quadraticCurveTo(0.14, -0.7, -0.02, -0.34); c.quadraticCurveTo(-0.02, 0.06, 0.5, 0.08); c.quadraticCurveTo(1.0, 0.0, 1.5, 0.1); c.lineTo(1.5, -1.2); c.closePath(); };
      fuell(c, bauch, BAUCH); inForm(c, bauch, () => linie(c, "#8fcf5c", 0.075, () => [[-0.62, 0], [-0.36, 0], [-0.1, 0.16]].forEach(([y, d]) => { c.moveTo(-0.1, y + d); c.quadraticCurveTo(0.2, y + 0.1, 0.7, y - d); })));
      c.fillStyle = DUNKEL; [[-0.42, -0.56, 0.17, 0.14], [-0.6, 0.3, 0.2, 0.15], [-0.2, 0.08, 0.1, 0.08]].forEach(f => { oval(c, ...f, -0.3); c.fill(); });
    });
    ZEHEN.forEach(([x, y, r], i) => {
      const u = ((t + 1.6 - i * 0.14) % 1.6) / 0.36, h = u < 1 ? Math.sin(u * Math.PI) * 0.1 : 0; y -= h;
      fuell(c, () => zeh(c, x, y, r), i ? "#7bdc50" : "#6bd046", lw * 0.62);
      oval(c, x - r * 0.3, y - r * 0.6, r * 0.32, r * 0.15, -0.4); c.fillStyle = "rgba(255,255,255,.7)"; c.fill();
      fuell(c, () => kralle(c, x, y, r), KRALLE, lw * 0.62);
    });
    // Plüschbund mit weichem Schatten
    bund(c); c.lineWidth = lw * 1.35; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#97d65a"; c.fill();
    inForm(c, () => bund(c), () => { bund(c, -0.09, -0.01); c.fillStyle = PLUESCH; c.fill(); });
    linie(c, "#fff", 0.09, () => { c.moveTo(-0.66, -1.14); c.quadraticCurveTo(-0.56, -1.23, -0.44, -1.2); });
  },
  spur(c, pts, r) {
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i], u = p.age / 0.5, n = p.id, s = n % 10; if (u >= 1 || (s && s !== 5)) continue;
      if (!s) abdruck(c, p.x, p.y + 6, r * 1.15 * Math.min(1, 0.7 + u * 2.5), p.dir, p.k * Math.min(1, (1 - u) * 3));
      // Stampfring: Staub rollt nach beiden Seiten, Schalen hüpfen dazwischen
      if (!s) for (const d of [-1, 1]) staub(c, [0.3, 0.26, 0.17].map((g, j) => [p.x + d * r * (0.5 + j * 0.26 + u * (1.1 - u * 0.5)), p.y - 1 - [3, 5, 1][j] * (0.6 + u), r * g * (1 - u) ** 0.7]), p.k);
      else for (const d of [0, 1]) { const z = zufall(n + d * 3), f = Math.min(1, u * 1.5); splitter(c, p.x + (d ? 1 : -1) * (3 + f * (5 + z * 5)), p.y - 2 - Math.sin(f * Math.PI) * (10 + z * 8), (z * 6 + f * 4) * (d ? 1 : -1), r * (0.28 - d * 0.06) * Math.min(1, (1 - u) * 3), p.k); }
    }
  },
}];
