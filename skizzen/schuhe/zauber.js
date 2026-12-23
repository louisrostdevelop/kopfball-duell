import { INK, TAU, circ } from "/js/ui/render/paint.js";

// ---------- Hilfen ----------
const ink = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fi = (c, form, fill, w) => { form(c); c.fillStyle = fill; c.fill(); if (w) ink(c, w); };
const clip = (c, form, fn) => { c.save(); form(c); c.clip(); fn(); c.restore(); };
const vg = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f)); return g; };
const bogen = (c, col, w, x, y, ...q) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(...q); ink(c, w, col); };
const oval = (x, y, rx, ry, rot = 0) => c => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); };
const stern = (x, y, R, rot = 0, n = 5, inn = 0.5) => c => { c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot - Math.PI / 2 + k * Math.PI / n, q = k % 2 ? R * inn : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
const hash = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
// Auftritt mit Überschwung, Abgang ab 0.3 s, Ende bei 0.5 s
const pop = a => { if (a >= 0.5) return 0; const u = Math.min(1, a / 0.14) - 1; return Math.max(0, (1 + 2.7 * u * u * u + 1.7 * u * u) * (a > 0.3 ? (0.5 - a) / 0.2 : 1)); };
// Band entlang einer Mittellinie: th(u) = Richtung, w(u) = halbe Breite; liefert beide Seiten und das Ende
function band(x, y, len, th, w, n) {
  const L = [], R = []; let a = 0;
  for (let i = 0; i <= n; i++) { const u = i / n, b = w(u); a = th(u); L.push([x + Math.sin(a) * b, y - Math.cos(a) * b]); R.push([x - Math.sin(a) * b, y + Math.cos(a) * b]); if (i < n) { x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; } }
  return { L, R, x, y, a };
}
const rand = (c, b) => { b.L.forEach(p => c.lineTo(...p)); c.arc(b.x, b.y, 0.07, b.a - Math.PI / 2, b.a + Math.PI / 2); for (let i = b.R.length; i--;) c.lineTo(...b.R[i]); c.closePath(); };
const quer = (c, b, i, w, col) => { c.beginPath(); c.moveTo(...b.L[i]); c.lineTo(...b.R[i]); ink(c, w, col); };

const GOLD = "#ffd23f";
// Glöckchen, hängt an x/y und schwingt um den Winkel a
function glocke(c, x, y, R, a, lw) {
  c.save(); c.translate(x, y); c.rotate(a); c.translate(0, R);
  circ(c, 0, 0, R); ink(c, lw * 1.9, "#fff"); fi(c, oval(0, 0, R, R), vg(c, -R, R, "#fff0a0", GOLD, "#f5a51f"), lw * 0.7);
  bogen(c, INK, lw * 0.35, -R * 0.55, R * 0.25, 0, R * 0.6, R * 0.55, R * 0.25); fi(c, oval(-R * 0.32, -R * 0.36, R * 0.26, R * 0.2, -0.6), "#fff"); c.restore();
}

// ---------- Formen ----------
const SCHNECKE = t => band(0.72, 0.06, 2.85, u => 0.06 - Math.pow(u, 1.6) * (4.5 + 0.18 * Math.sin(t * 5)), u => 0.31 * Math.pow(1 - u, 0.9) + 0.07, 30);
const HUT = t => band(-0.42, -0.56, 1.1, u => -1.66 - Math.pow(u, 3) * (1.5 + 0.4 * Math.sin(t * 4.2)), u => 0.46 * Math.pow(1 - u, 0.95) + 0.06, 18);
const LEIB = b => c => { c.beginPath(); c.moveTo(-0.98, 0.42); c.bezierCurveTo(-1.12, 0.1, -1.08, -0.3, -0.92, -0.5); c.lineTo(0.1, -0.5); c.bezierCurveTo(0.4, -0.5, 0.55, -0.28, ...b.L[0]); rand(c, b); };
// Sohle mit Absatz, dazwischen ein deutlicher Bogen
const SOHLE = c => { c.beginPath(); c.moveTo(-1.04, 0.38); c.lineTo(1.4, 0.32); c.quadraticCurveTo(1.36, 0.76, 1.0, 0.78); c.lineTo(0.2, 0.74); c.quadraticCurveTo(-0.16, 0.66, -0.26, 0.88); c.lineTo(-0.98, 0.88); c.closePath(); };
const KREMPE = oval(-0.42, -0.56, 0.8, 0.16, 0.03);

const A = {
  idee: "Kleiner Zauberer: Schnabelschuh mit eigenem Hut, Glöckchen in der Schnecke",
  outline: s => [() => SOHLE(s.c), () => KREMPE(s.c)],
  draw(s, t = 1.2, lw) {
    const c = s.c, b = SCHNECKE(t), h = HUT(t), leib = LEIB(b), hut = c => { c.beginPath(); rand(c, h); };
    [leib, hut].forEach(f => { f(c); ink(c, lw * 2.4, "#fff"); }); // weißer Rand wandert mit
    fi(c, SOHLE, vg(c, 0.4, 0.88, GOLD, "#f59a1f"), lw);
    fi(c, leib, vg(c, -0.7, 0.5, "#d48bff", "#a03df0"), lw);
    clip(c, leib, () => {
      c.fillStyle = "#7a2bdc"; c.beginPath(); c.moveTo(-1.2, 0.2); c.quadraticCurveTo(0.2, 0.44, 1.5, 0.16); c.lineTo(1.5, 0.6); c.lineTo(-1.2, 0.6); c.fill();
      [12, 16, 20].forEach(i => quer(c, b, i, lw * 0.55, "#ffe14d"));
    });
    leib(c); ink(c, lw);
    // Gesicht unter der Krempe
    const zu = (t + 1.3) % 2.7 < 0.13, blick = 0.05 * Math.sin(t * 1.6), R = 0.24;
    for (const x of [-0.3, 0.3]) {
      if (zu) { bogen(c, INK, lw * 0.6, x - R * 0.8, -0.14, x, 0.02, x + R * 0.8, -0.14); continue; }
      fi(c, oval(x, -0.13, R, R * 1.2), "#fff", lw * 0.6); fi(c, oval(x + 0.05 + blick, -0.09, R * 0.6, R * 0.7), INK); fi(c, oval(x + blick - 0.02, -0.18, R * 0.24, R * 0.24), "#fff");
    }
    bogen(c, INK, lw * 0.5, -0.1, 0.22, 0, 0.36, 0.1, 0.22);
    // Hut wippt im Takt
    c.save(); c.translate(0, 0.03 * Math.sin(t * 8.4));
    fi(c, hut, vg(c, -1.6, -0.5, "#3f63e0", "#1f2f9c"), lw);
    clip(c, hut, () => { c.fillStyle = GOLD; c.fillRect(-1, -0.94, 1.4, 0.22); });
    hut(c); ink(c, lw);
    fi(c, KREMPE, vg(c, -0.74, -0.4, "#4f75f0", "#2438b0"), lw);
    c.restore();
    glocke(c, b.x, b.y, 0.25, Math.sin(t * 7) * 0.45, lw);
    const f = stern(0.36, -1.18, 0.29 + 0.05 * Math.sin(t * 5), 0, 4, 0.42); // Funkelstern frei neben der Hutspitze
    f(c); ink(c, lw * 2.2, "#fff"); ink(c, lw * 0.9); fi(c, f, "#ffe14d");
  },
  spur(c, pts, r, t) {
    // Zauberwölkchen puffen, darüber steigt Glitzer auf
    for (const p of pts) {
      const wolke = p.id % 6 === 0, h = hash(p.id), s = wolke || p.id % 4 === 1 ? pop(p.age) : 0; if (!s) continue;
      c.globalAlpha = p.k;
      if (wolke) { const R = r * 0.3 * s, y = p.y - R * 0.8; c.beginPath(); for (const [dx, dy, q] of [[-0.95, 0.15, 0.7], [0.95, 0.15, 0.7], [0, -0.2, 1]]) { c.moveTo(p.x + (dx + q) * R, y + dy * R); c.arc(p.x + dx * R, y + dy * R, q * R, 0, TAU); } ink(c, r * 0.18, "#7b35e0"); c.fillStyle = h > 0.5 ? "#ecd9ff" : "#ffd0f5"; c.fill(); continue; }
      const f = stern(p.x + Math.sin(p.age * 14 + h * 6) * r * 0.25, p.y - r * (0.6 + h * 0.35 + p.age * 1.1), r * 0.36 * s, t * 2 + h * 6, 4, 0.42);
      f(c); ink(c, r * 0.16, "#5a1fb0"); fi(c, f, ["#ffe14d", "#ff8bf0", "#7cf0ff"][p.id % 3]);
    }
    c.globalAlpha = 1;
  },
};

export const varianten = [A];
