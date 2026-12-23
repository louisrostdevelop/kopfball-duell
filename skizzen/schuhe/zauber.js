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
// Glöckchen mit Öse, hängt an x/y und schwingt um den Winkel a
function glocke(c, x, y, R, a, lw, weiss) {
  const form = c => { c.beginPath(); c.moveTo(-R, R * 2); c.bezierCurveTo(-R * 0.6, R * 1.5, -R * 0.9, R * 0.4, 0, R * 0.4); c.bezierCurveTo(R * 0.9, R * 0.4, R * 0.6, R * 1.5, R, R * 2); c.closePath(); };
  const oese = oval(0, R * 0.1, R * 0.42, R * 0.5);
  c.save(); c.translate(x, y); c.rotate(a);
  if (weiss) { [form, oese].forEach(q => { q(c); ink(c, lw * 3.4, "#fff"); }); c.restore(); return; }
  oese(c); ink(c, lw * 1.5); ink(c, lw * 0.6, GOLD);
  fi(c, oval(0, R * 2.1, R * 0.36, R * 0.36), "#ff8a1f", lw * 0.6);
  fi(c, form, vg(c, R * 0.4, R * 2, "#fff0a0", GOLD, "#f5a51f"), lw * 0.75); c.restore();
}

// ---------- Formen ----------
// Schnabelspitze: rollt sich vor dem Gesicht hoch, das Ende zeigt zurück zum Schuh
const SCHNABEL = t => band(0.86, 0.2, 2.45, u => 0.05 - Math.pow(u, 1.35) * (3.65 + 0.12 * Math.sin(t * 5)), u => 0.3 * Math.pow(1 - u, 0.9) + 0.08, 30);
const LEIB = b => c => { c.beginPath(); c.moveTo(-0.96, 0.46); c.bezierCurveTo(-1.12, 0.2, -1.02, -0.3, -1.0, -0.7); c.lineTo(-0.3, -0.7); c.bezierCurveTo(-0.26, -0.34, 0.0, -0.46, 0.3, -0.38); c.quadraticCurveTo(0.62, -0.28, ...b.L[0]); rand(c, b); c.closePath(); };
// Sohle mit kleinem Absatz, läuft vorn unter der Spitze aus
const SOHLE = b => c => { c.beginPath(); c.moveTo(-1.04, 0.34); c.lineTo(-0.96, 0.92); c.lineTo(-0.44, 0.92); c.quadraticCurveTo(-0.4, 0.74, -0.1, 0.76); c.quadraticCurveTo(0.4, 0.92, 0.95, 0.88); c.quadraticCurveTo(1.6, 0.8, ...b.R[12]); for (let i = 11; i >= 0; i--) c.lineTo(...b.R[i]); c.closePath(); };
// Umschlag mit zwei grossen Zacken, darüber der offene Einstieg
const KRAGEN = c => { c.beginPath(); c.moveTo(-1.14, -0.8); [[-1.18, -0.42], [-0.9, -0.1], [-0.67, -0.42], [-0.44, -0.1], [-0.16, -0.42], [-0.18, -0.8]].forEach(p => c.lineTo(...p)); c.closePath(); };
const EINSTIEG = oval(-0.66, -0.8, 0.48, 0.19);
// Hut um 0/0 (Mitte der Krempe), Zipfel leicht nach hinten geknickt
const HUT = c => { c.beginPath(); c.moveTo(-0.4, 0); c.quadraticCurveTo(-0.3, -0.4, -0.18, -0.8); c.quadraticCurveTo(0.26, -0.55, 0.4, 0); c.closePath(); };
const KREMPE = oval(0, 0, 0.54, 0.15);
const weich = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

const A = {
  idee: "Schnabelschuh als kleiner Zauberer: lüpft den Hut, Sterne springen heraus",
  outline: s => [() => KRAGEN(s.c), () => EINSTIEG(s.c)],
  draw(s, t = 1.3, lw) {
    const c = s.c, b = SCHNABEL(t), leib = LEIB(b), sohle = SOHLE(b), u = t % 2.4;
    const hub = weich((u - 0.1) / 0.2) * weich((1.15 - u) / 0.25); // 0 = Hut sitzt, 1 = gelüpft
    const hut = fn => { c.save(); c.translate(0.3 - 0.04 * hub, -0.42 - 0.42 * hub); c.rotate(0.16 - 0.4 * hub + 0.03 * Math.sin(t * 5)); fn(); c.restore(); };
    const f = stern(-0.17, -0.8, 0.17, 0.2 * Math.sin(t * 4), 5, 0.52);
    // Sterne springen unter dem Hut hervor
    const funken = [-0.75, 0.25, 0.95].flatMap((w, i) => {
      const q = (u - 0.15 - i * 0.05) / 0.95; if (q < 0.1 || q > 0.8) return [];
      return [[stern(0.3 + w * weich(q * 1.8), -0.5 - 3.2 * q * (1 - q) * [0.85, 1.05, 0.9][i], 0.2 * Math.min(1, q * 6, (0.85 - q) * 6), q * 4 + i, 5, 0.52), ["#ffe14d", "#7cf0ff", "#ff9df0"][i]]];
    });
    const bim = weiss => glocke(c, b.x - 0.02, b.y + 0.06, 0.22, Math.sin(t * 7) * 0.35, lw, weiss);
    bim(true); funken.forEach(([g]) => { g(c); ink(c, lw * 2.6, "#fff"); });
    [sohle, leib].forEach(q => { q(c); ink(c, lw * 2.4, "#fff"); }); // weißer Rand wandert mit
    hut(() => [HUT, KREMPE, f].forEach(q => { q(c); ink(c, lw * 2.4, "#fff"); }));
    fi(c, sohle, vg(c, 0.4, 0.9, GOLD, "#f59a1f"), lw * 0.9);
    fi(c, leib, vg(c, -0.7, 0.6, "#eebcff", "#b552ff"), lw);
    clip(c, leib, () => [11, 15, 19, 23].forEach(i => quer(c, b, i, 0.12, "#ffe14d")));
    leib(c); ink(c, lw);
    // Offener Einstieg mit hellem Umschlag
    fi(c, KRAGEN, vg(c, -0.7, -0.05, "#fff3c4", "#ffd35a"), lw * 0.8); fi(c, EINSTIEG, "#fff3c4", lw * 0.8); fi(c, oval(-0.66, -0.78, 0.32, 0.09), "#5a1fa8");
    // Gesicht am Ansatz der Spitze, schaut nach vorn und beim Lüpfen zum Hut hoch
    const zu = u > 1.55 && u < 1.7, R = 0.19;
    for (const x of [0.4, 0.83]) {
      if (zu) { bogen(c, INK, lw * 0.6, x - R * 0.8, 0.02, x, 0.18, x + R * 0.8, 0.02); continue; }
      const px = x + 0.06 - 0.1 * hub, py = 0.04 - 0.12 * hub;
      fi(c, oval(x, 0.02, R, R * 1.2), "#fff", lw * 0.55); fi(c, oval(px, py, R * 0.62, R * 0.72), INK); fi(c, oval(px - 0.05, py - 0.07, R * 0.26, R * 0.26), "#fff");
    }
    bogen(c, INK, lw * 0.55, 0.62, 0.33, 0.73, 0.45 + 0.08 * hub, 0.84, 0.33);
    funken.forEach(([g, col]) => { g(c); ink(c, lw * 1.4); fi(c, g, col); });
    hut(() => {
      fi(c, HUT, vg(c, -0.8, 0, "#8fd8ff", "#2f7df5"), lw * 0.8);
      clip(c, HUT, () => { c.fillStyle = GOLD; c.fillRect(-0.5, -0.27, 1, 0.17); }); HUT(c); ink(c, lw * 0.8);
      fi(c, KREMPE, vg(c, -0.13, 0.13, "#8fd8ff", "#2f7df5"), lw * 0.75);
      f(c); ink(c, lw * 0.75); fi(c, f, "#ffe14d");
    });
    bim();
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
