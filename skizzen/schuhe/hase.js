import { INK, TAU } from "/js/ui/render/paint.js";

// ---------- Hilfen ----------
const ink = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fi = (c, form, fill, w) => { form(c); c.fillStyle = fill; c.fill(); if (w) ink(c, w); };
const clip = (c, form, fn) => { c.save(); form(c); c.clip(); fn(); c.restore(); };
const vg = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f)); return g; };
const bogen = (c, col, w, x, y, ...q) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(...q); ink(c, w, col); };
const oval = (x, y, rx, ry, rot = 0) => c => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); };
const kasten = (x, y, w, h, r) => c => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const hash = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
// Auftritt mit Überschwung, Abgang ab 0.3 s, Ende bei 0.5 s
const pop = a => { if (a >= 0.5) return 0; const u = Math.min(1, a / 0.14) - 1; return Math.max(0, (1 + 2.7 * u * u * u + 1.7 * u * u) * (a > 0.3 ? (0.5 - a) / 0.2 : 1)); };
// Wolkiger Flauschrand um eine Ellipse, Buckelhöhe h
const flausch = (x, y, rx, ry, n, h) => c => {
  c.beginPath(); c.moveTo(x + rx, y);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU, ax = x + Math.cos(a) * rx, ay = y + Math.sin(a) * ry, bx = x + Math.cos(b) * rx, by = y + Math.sin(b) * ry;
    const l = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l * h * 1.5, ny = (ax - bx) / l * h * 1.5;
    c.bezierCurveTo(ax + nx, ay + ny, bx + nx, by + ny, bx, by);
  }
  c.closePath();
};
const plusch = (c, form, fill, w) => { form(c); ink(c, w * 1.55); c.fillStyle = fill; c.fill(); }; // Kontur nur aussen

// Ohr: Band von der Wurzel zur Spitze mit Knick bei u = 0.5; f = Breitenanteil (1 = aussen, kleiner = Innenohr)
const ohr = (x, y, len, w, a0, knick, ph) => (t, f = 1) => c => {
  const n = 22, L = [], R = []; let px = x, py = y;
  for (let i = 0; i <= n; i++) {
    const u = i / n, k = Math.min(1, Math.max(0, (u - 0.3) / 0.36)), a = a0 + knick * k * k * (3 - 2 * k) + Math.sin(t * 8 - u * 1.9 + ph) * (0.07 + u * 0.24), b = w * f * (0.66 + 0.34 * Math.sin(u * 2.8)) * Math.sqrt(Math.max(0, 1 - u ** 6));
    if (f === 1 || (i > 2 && i < n - 1)) { L.push([px + Math.sin(a) * b, py - Math.cos(a) * b]); R.push([px - Math.sin(a) * b, py + Math.cos(a) * b]); }
    px += Math.cos(a) * len / n; py += Math.sin(a) * len / n;
  }
  c.beginPath(); L.concat(R.reverse()).forEach(p => c.lineTo(...p)); c.closePath();
};
const OHR_STEHT = ohr(0.62, -0.48, 1.1, 0.23, -1.85, 0.1, 0.9), OHR_HAENGT = ohr(0.98, -0.48, 1.56, 0.21, -1.32, 2.2, 0);

// ---------- Formen ----------
const LEIB = c => { c.beginPath(); c.moveTo(-0.62, 0.5); c.bezierCurveTo(-1.16, 0.5, -1.14, -0.1, -0.98, -0.5); c.lineTo(0.2, -0.42); c.bezierCurveTo(0.42, -0.68, 0.8, -0.8, 1.16, -0.66); c.bezierCurveTo(1.44, -0.55, 1.56, -0.4, 1.62, -0.26); c.bezierCurveTo(2.02, -0.3, 2.14, 0.12, 1.98, 0.32); c.bezierCurveTo(1.84, 0.46, 1.5, 0.5, 1.2, 0.5); c.closePath(); };
// Weiche Sohle: runde Ferse, vorn leicht hochgezogen
const SOHLE = c => { c.beginPath(); c.moveTo(-0.98, 0.42); c.bezierCurveTo(-0.6, 0.54, 0.8, 0.6, 1.3, 0.5); c.quadraticCurveTo(1.6, 0.44, 1.76, 0.34); c.bezierCurveTo(2.0, 0.34, 1.98, 0.54, 1.84, 0.64); c.bezierCurveTo(1.56, 0.86, 1.2, 0.88, 0.9, 0.88); c.lineTo(-0.62, 0.88); c.bezierCurveTo(-1.02, 0.88, -1.18, 0.56, -0.98, 0.42); c.closePath(); };
const SCHWANZ = flausch(0, 0, 0.23, 0.23, 8, 0.08), KRAGEN = flausch(-0.4, -0.5, 0.62, 0.25, 11, 0.09), EINSTIEG = oval(-0.4, -0.52, 0.49, 0.19);

// Möhre, Spitze unten bei 0/0, Höhe H ohne Kraut
function moehre(c, x, y, H, rot, lw) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = c.lineCap = "round";
  for (const a of [-0.55, 0.55, 0]) { c.save(); c.translate(0, -H * 0.88); c.rotate(a); fi(c, oval(0, -H * 0.32, H * 0.13, H * 0.34), a ? "#35b34a" : "#6fdc55", lw); c.restore(); }
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-H * 0.2, -H * 0.2, -H * 0.42, -H * 0.62, -H * 0.3, -H * 0.86); c.quadraticCurveTo(0, -H * 1.08, H * 0.3, -H * 0.86); c.bezierCurveTo(H * 0.42, -H * 0.62, H * 0.2, -H * 0.2, 0, 0); c.closePath();
  c.fillStyle = "#ff8a1f"; c.fill(); ink(c, lw); fi(c, oval(-H * 0.13, -H * 0.68, H * 0.06, H * 0.14, 0.2), "#ffc27a"); c.restore();
}

const A = {
  idee: "Plüschhase im Profil: ein Ohr steht, eines knickt um und wippt",
  outline: s => [SOHLE, LEIB, KRAGEN].map(f => () => f(s.c)),
  draw(s, t = 1.2, lw) {
    const c = s.c, ohren = (o, aussen) => { fi(c, o(t), aussen, lw); fi(c, o(t, 0.4), "#f0508c"); };
    const wackel = 0.09 * Math.sin(t * 11) * (0.4 + 0.6 * Math.max(0, Math.sin(t * 2.4))), schwanz = fn => { c.save(); c.translate(-1.13, 0.16 + wackel); c.rotate(wackel * 3); fn(); c.restore(); };
    [OHR_STEHT, OHR_HAENGT].forEach(o => { o(t)(c); ink(c, lw * 2.4, "#fff"); }); // weißer Rand wandert mit
    schwanz(() => { SCHWANZ(c); ink(c, lw * 2.6, "#fff"); plusch(c, SCHWANZ, "#fff", lw); });
    ohren(OHR_STEHT, "#ffb3d0");
    fi(c, SOHLE, vg(c, 0.46, 0.88, "#ff7fb0", "#e8447f"), lw);
    const nase = 0.035 * Math.sin(t * 17) * Math.max(0, Math.sin(t * 3.1 + 0.6));
    fi(c, LEIB, vg(c, -0.8, 0.6, "#ffc9de", "#ff94be"), lw);
    clip(c, LEIB, () => { fi(c, oval(1.8, 0.12, 0.44, 0.38), "#fff"); bogen(c, "#fff", 0.09, 0.62, -0.5, 0.78, -0.58, 0.92, -0.56); });
    LEIB(c); ink(c, lw);
    // Flauschkragen, darin tief und dunkel der Einstieg
    plusch(c, KRAGEN, vg(c, -0.75, -0.25, "#ffffff", "#ffe0ec"), lw * 0.9); fi(c, EINSTIEG, "#5c1040");
    clip(c, EINSTIEG, () => fi(c, oval(-0.3, -0.3, 0.46, 0.15), "#c23a78"));
    // Vorderpfote mit Zehen
    fi(c, oval(0.5, 0.42, 0.32, 0.2), "#fff", lw * 0.75); for (const x of [0.55, 0.69]) bogen(c, INK, lw * 0.32, x, 0.39, x + 0.03, 0.45, x, 0.51);
    // Gesicht
    if ((t + 1.3) % 2.4 < 0.13) bogen(c, INK, lw * 0.65, 0.98, -0.16, 1.15, 0, 1.32, -0.16);
    else { fi(c, oval(1.15, -0.16, 0.18, 0.23), INK); fi(c, oval(1.1, -0.25, 0.075, 0.075), "#fff"); fi(c, oval(1.21, -0.06, 0.035, 0.035), "#fff"); }
    fi(c, oval(0.95, 0.18, 0.17, 0.11), "rgba(255,60,125,.45)");
    fi(c, kasten(1.66, 0.24, 0.24, 0.2, 0.06), "#fff", lw * 0.45); c.beginPath(); c.moveTo(1.78, 0.28); c.lineTo(1.78, 0.4); ink(c, lw * 0.3); // Hasenzähne
    c.beginPath(); c.moveTo(1.42, 0.1); c.quadraticCurveTo(1.46, 0.27, 1.64, 0.26); c.quadraticCurveTo(1.84, 0.26, 1.88, 0.06); ink(c, lw * 0.5); // Maul mit Mundwinkel
    c.save(); c.translate(1.9, -0.14 + nase); c.scale(1 + nase * 3, 1 - nase * 3); fi(c, oval(0, 0, 0.16, 0.125), "#ff5f98", lw * 0.55); fi(c, oval(-0.04, -0.04, 0.045, 0.035), "#fff"); c.restore();
    ohren(OHR_HAENGT, "#ffd0e2");
  },
  spur(c, pts, r) {
    // Möhren ploppen aus der Erde
    for (const p of pts) if (p.id % 6 === 0) {
      const h = hash(p.id), s = pop(p.age); if (!s) continue;
      c.globalAlpha = p.k; fi(c, oval(p.x, p.y, r * 0.3 * Math.min(1, s), r * 0.09), "rgba(110,64,30,.75)");
      moehre(c, p.x, p.y + r * 0.04 - r * 0.3 * Math.sin(Math.min(1, p.age / 0.3) * Math.PI), r * (0.8 + h * 0.2) * s, (h - 0.5) * 0.7, r * 0.09 * Math.min(1, s));
    }
    c.globalAlpha = 1;
  },
};

export const varianten = [A];
