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

// Schlappohr: Band mit Welle von der Wurzel zur Spitze; f = Breitenanteil (1 = aussen, kleiner = Innenohr)
const ohr = (x, y, len, w, a0, bieg, ph) => (t, f = 1) => c => {
  const n = 18, L = [], R = []; let px = x, py = y;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 + bieg * u * u + 0.26 * Math.sin(t * 8 - u * 1.9 + ph) * (0.25 + u * 0.75), b = w * f * (0.62 + 0.38 * Math.sin(u * 2.8)) * Math.sqrt(Math.max(0, 1 - u ** 5));
    if (f === 1 || (i > 1 && i < n - 1)) { L.push([px + Math.sin(a) * b, py - Math.cos(a) * b]); R.push([px - Math.sin(a) * b, py + Math.cos(a) * b]); }
    px += Math.cos(a) * len / n; py += Math.sin(a) * len / n;
  }
  c.beginPath(); L.concat(R.reverse()).forEach(p => c.lineTo(...p)); c.closePath();
};
const OHR_HINTEN = ohr(1.06, -0.45, 1.4, 0.29, -1.7, 2.2, 0.9), OHR_VORN = ohr(0.62, -0.5, 1.95, 0.32, -2.3, -1.1, 0);

// ---------- Formen ----------
const LEIB = c => { c.beginPath(); c.moveTo(-0.86, 0.5); c.bezierCurveTo(-1.0, 0.1, -1.02, -0.3, -0.9, -0.5); c.lineTo(0.08, -0.52); c.bezierCurveTo(0.3, -0.72, 0.75, -0.86, 1.16, -0.7); c.bezierCurveTo(1.44, -0.58, 1.54, -0.42, 1.58, -0.28); c.bezierCurveTo(2.0, -0.36, 2.16, 0.1, 2.0, 0.32); c.quadraticCurveTo(1.88, 0.5, 1.6, 0.5); c.closePath(); };
const SOHLE = kasten(-0.98, 0.46, 2.86, 0.4, 0.2), SCHWANZ = flausch(-1.14, 0.08, 0.24, 0.24, 8, 0.08), KRAGEN = flausch(-0.42, -0.5, 0.5, 0.17, 10, 0.1);

// Möhre, Spitze unten bei 0/0, Höhe H ohne Kraut
function moehre(c, x, y, H, rot, lw) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = c.lineCap = "round";
  for (const a of [-0.55, 0.55, 0]) { c.save(); c.translate(0, -H * 0.88); c.rotate(a); fi(c, oval(0, -H * 0.32, H * 0.13, H * 0.34), a ? "#35b34a" : "#6fdc55", lw); c.restore(); }
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-H * 0.2, -H * 0.2, -H * 0.42, -H * 0.62, -H * 0.3, -H * 0.86); c.quadraticCurveTo(0, -H * 1.08, H * 0.3, -H * 0.86); c.bezierCurveTo(H * 0.42, -H * 0.62, H * 0.2, -H * 0.2, 0, 0); c.closePath();
  c.fillStyle = "#ff8a1f"; c.fill(); ink(c, lw); fi(c, oval(-H * 0.13, -H * 0.68, H * 0.06, H * 0.14, 0.2), "#ffc27a"); c.restore();
}

const A = {
  idee: "Plüschhase im Profil: ein Ohr steht, eines weht nach hinten",
  outline: s => [SCHWANZ, SOHLE, LEIB, KRAGEN].map(f => () => f(s.c)),
  draw(s, t = 1.2, lw) {
    const c = s.c, ohren = (o, aussen) => { fi(c, o(t), aussen, lw); fi(c, o(t, 0.38), "#f0508c"); };
    [OHR_HINTEN, OHR_VORN].forEach(o => { o(t)(c); ink(c, lw * 2.4, "#fff"); }); // weißer Rand wandert mit
    ohren(OHR_HINTEN, "#ffb3d0");
    plusch(c, SCHWANZ, "#fff", lw);
    fi(c, LEIB, vg(c, -0.8, 0.5, "#ffc4db", "#ff94be"), lw);
    clip(c, LEIB, () => {
      fi(c, oval(0.1, 0.62, 1.25, 0.36), "#ffe6f0"); // heller Bauch
      fi(c, oval(1.76, 0.12, 0.42, 0.42), "#fff"); // Schnauze
      for (const [x, y] of [[-0.72, -0.08], [-0.3, 0.06], [0.18, -0.12]]) bogen(c, "#f06a9f", 0.08, x - 0.12, y, x, y + 0.14, x + 0.12, y);
      bogen(c, "#fff", 0.09, 0.78, -0.62, 0.98, -0.66, 1.14, -0.58);
    });
    LEIB(c); ink(c, lw);
    plusch(c, KRAGEN, vg(c, -0.62, -0.3, "#ffffff", "#ffd3e4"), lw * 0.9); fi(c, oval(-0.42, -0.58, 0.36, 0.09), "#a82a62"); // Wulst mit Öffnung
    fi(c, SOHLE, vg(c, 0.46, 0.86, "#ff7fb0", "#f0508c"), lw);
    // Vorderpfote mit Zehen
    fi(c, oval(0.6, 0.42, 0.38, 0.23), "#fff", lw * 0.75); for (const x of [0.66, 0.8]) bogen(c, INK, lw * 0.32, x, 0.4, x + 0.03, 0.47, x, 0.54);
    // Gesicht
    if ((t + 1.3) % 2.4 < 0.13) bogen(c, INK, lw * 0.65, 1.0, -0.2, 1.17, -0.04, 1.34, -0.2);
    else { fi(c, oval(1.17, -0.2, 0.18, 0.23), INK); fi(c, oval(1.12, -0.29, 0.075, 0.075), "#fff"); fi(c, oval(1.23, -0.1, 0.035, 0.035), "#fff"); }
    fi(c, oval(0.98, 0.14, 0.17, 0.11), "rgba(255,60,125,.45)");
    for (const x of [1.48, 1.7]) fi(c, kasten(x, 0.28, 0.22, 0.34, 0.07), "#fff", lw * 0.5); // Hasenzähne
    bogen(c, INK, lw * 0.5, 1.42, 0.2, 1.68, 0.38, 1.92, 0.18);
    const n = 0.02 * Math.sin(t * 9); fi(c, oval(1.9, -0.17 + n, 0.16, 0.125), "#ff5f98", lw * 0.55); fi(c, oval(1.86, -0.21 + n, 0.045, 0.035), "#fff");
    ohren(OHR_VORN, "#ffd0e2");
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
