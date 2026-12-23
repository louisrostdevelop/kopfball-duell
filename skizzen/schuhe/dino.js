// Dino-Pfote: A Plüsch-Tatze mit Kamm, B hohes Stampfbein, C Tatze schlüpft aus dem Ei
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const GR = ["#a6ee6c", "#56c23f", "#2f8f3a"], ZACK = "#ff9a2e", ZACK2 = "#e06a14", KRALLE = "#fff3d2", BAUCH = "#e6f7a6";
const fuell = (c, bau, f, w) => { bau(); c.fillStyle = f; c.fill(); stroke(c, w); };
const verl = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const inForm = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const linie = (c, f, w, bau) => { c.beginPath(); bau(); c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
const zufall = n => { const v = Math.sin(n * 91.7) * 4375.5; return v - Math.floor(v); };
/** Kurzer Schub 0..1..0, alle p Sekunden, Dauer d */
const schub = (t, p, d, v = 0) => { const u = ((t + v) % p) / d; return u < 1 ? Math.sin(u * Math.PI) : 0; };
/** Weicher Rückenzacken: Fuß a -> b, Spitze s */
const zacke = (c, [ax, ay, sx, sy, bx, by]) => { c.moveTo(ax, ay); c.quadraticCurveTo((ax + sx) / 2 + (sy - ay) * 0.1, (ay + sy) / 2, sx, sy); c.quadraticCurveTo((bx + sx) / 2 + (sy - by) * -0.1, (by + sy) / 2, bx, by); c.closePath(); };
const zacken = (c, z, w = 0) => { c.beginPath(); z.forEach(([ax, ay, sx, sy, bx, by], i) => { const d = Math.sin(w * 5 - i * 0.9) * (w ? 0.05 : 0); zacke(c, [ax, ay, sx + d, sy, bx, by]); }); };
const malZacken = (c, z, t, lw) => { fuell(c, () => zacken(c, z, t), ZACK, lw); inForm(c, () => zacken(c, z, t), () => { c.fillStyle = ZACK2; z.forEach(([ax, ay, sx, sy, bx, by]) => { c.beginPath(); c.moveTo((ax + bx) / 2, (ay + by) / 2); c.lineTo(sx + 0.05, sy); c.lineTo(bx + 0.2, by); c.closePath(); c.globalAlpha = 0.55; c.fill(); }); }); zacken(c, z, t); stroke(c, lw); };

/** Zeh mit Kralle: Mitte x/y, Größe g; hoch = Zeh hebt sich */
const krallenForm = (c, x, y, g) => { c.beginPath(); c.moveTo(x + g * 0.1, y - g * 0.06); c.quadraticCurveTo(x + g * 0.55, y - g * 0.62, x + g * 1.02, y - g * 0.22); c.quadraticCurveTo(x + g * 1.62, y + g * 0.3, x + g * 1.5, y + g * 1.12); c.quadraticCurveTo(x + g * 0.7, y + g * 1.04, x + g * 0.16, y + g * 0.56); c.quadraticCurveTo(x - g * 0.06, y + g * 0.24, x + g * 0.1, y - g * 0.06); c.closePath(); };
const zehForm = (c, x, y, g) => { c.beginPath(); c.ellipse(x, y, g * 1.05, g, 0, 0, TAU); };
const heben = (c, x, y, hoch) => { c.translate(x, y); c.rotate(-hoch * 0.28); c.translate(-x, -y - hoch * 0.06); };
/** Weißer Rand der Zehen, bewegt sich mit (deshalb hier statt in outline) */
const zehRand = (c, l, lw) => l.forEach(([x, y, g, hoch]) => { c.save(); heben(c, x, y, hoch); c.lineWidth = lw * 2.4; c.strokeStyle = "#fff"; zehForm(c, x, y, g); c.stroke(); krallenForm(c, x, y, g); c.stroke(); c.restore(); });
function zeh(c, x, y, g, lw, hoch = 0) {
  c.save(); heben(c, x, y, hoch);
  fuell(c, () => zehForm(c, x, y, g), verl(c, y - g, y + g, GR[0], GR[1]), lw * 0.85);
  c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(x - g * 0.2, y - g * 0.5, g * 0.38, g * 0.17, -0.2, 0, TAU); c.fill();
  fuell(c, () => krallenForm(c, x, y, g), KRALLE, lw * 0.62); linie(c, "#fff", g * 0.17, () => { c.moveTo(x + g * 0.5, y - g * 0.08); c.quadraticCurveTo(x + g * 0.9, y, x + g * 1.08, y + g * 0.3); }); c.restore();
}
const ZEHEN = [[0.62, 0.42, 0.33], [1.3, 0.36, 0.42]];
const flecken = (c, l) => { c.fillStyle = GR[2]; c.globalAlpha = 0.6; l.forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x, y, r, r * 0.8, -0.3, 0, TAU); c.fill(); }); c.globalAlpha = 1; };

// ---------- Spur ----------
/** Drei Zehen und Ballen, flach am Boden. auf = 0..1 Größe */
function abdruck(c, x, y, r, dir, auf, a, farbe = "#0f4a30") {
  c.save(); c.translate(x, y); c.scale(dir * auf * r, auf * r * 0.5); c.globalAlpha *= a; c.fillStyle = c.strokeStyle = farbe; c.lineCap = "round"; c.lineWidth = 0.42; c.beginPath();
  c.moveTo(-0.24, -0.2); c.lineTo(0.18, -0.74); c.moveTo(-0.1, 0); c.lineTo(0.62, 0); c.moveTo(-0.24, 0.2); c.lineTo(0.18, 0.74); c.stroke(); c.beginPath(); c.ellipse(-0.44, 0, 0.5, 0.56, 0, 0, TAU);
  c.fill(); c.restore();
}
/** Staubwolke aus mehreren Ballen [x, y, g] mit einer gemeinsamen Kontur */
function staub(c, l, a, f = "#f1dfb4") {
  l = l.filter(([, , g]) => g > 0.6); if (!l.length || a <= 0) return; const p = (dx, k) => { c.beginPath(); l.forEach(([x, y, g]) => { c.moveTo(x - g * dx + g * k, y - g * dx); c.arc(x - g * dx, y - g * dx, g * k, 0, TAU); }); };
  c.save(); c.globalAlpha *= a; p(0, 1); c.lineWidth = 3; c.strokeStyle = "rgba(60,48,40,.95)"; c.stroke(); p(0, 1); c.fillStyle = f; c.fill(); p(0.2, 0.55); c.fillStyle = "#fffaf0"; c.fill(); c.restore();
}
const weg = (age, ab = 0.32) => Math.max(0, Math.min(1, (0.5 - age) / (0.5 - ab)));
const jeder = (pts, n, fn, v = 0) => { for (let i = pts.length - 1; i >= 0; i--) if (pts[i].id % n === v && pts[i].age < 0.5) fn(pts[i], Math.round(pts[i].id / n)); };

// ---------- A: Plüsch-Tatze ----------
const tatzeA = c => { c.beginPath(); c.moveTo(-0.98, 0.72); c.quadraticCurveTo(-1.22, 0.3, -1.06, -0.34); c.quadraticCurveTo(-0.98, -0.66, -0.55, -0.66); c.quadraticCurveTo(-0.1, -0.68, 0.25, -0.5); c.quadraticCurveTo(0.95, -0.36, 1.32, -0.02); c.quadraticCurveTo(1.62, 0.3, 1.45, 0.76); c.quadraticCurveTo(0.2, 0.88, -0.98, 0.72); c.closePath(); };
const KAMM = [[-0.2, -0.36, 0.06, -1.3, 0.5, -0.3], [0.42, -0.34, 0.74, -1.02, 1.04, -0.06], [0.98, -0.16, 1.3, -0.6, 1.46, 0.2]];
const bund = c => { c.beginPath(); [[-1.0, -0.5, 0.2], [-0.72, -0.6, 0.23], [-0.38, -0.62, 0.23], [-0.08, -0.56, 0.19]].forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }); };
const A = {
  idee: "Kuschel-Tatze mit Kamm, die Zehen trommeln",
  outline: s => { const c = s.c; return [() => zacken(c, KAMM), () => tatzeA(c), () => bund(c)]; },
  draw(s, t = 0, lw) {
    const c = s.c, z = ZEHEN.map((v, i) => [...v, schub(t, 1.6, 0.36, i * -0.16 + 1.6)]); zehRand(c, z, lw); malZacken(c, KAMM, t, lw * 0.75);
    fuell(c, () => tatzeA(c), verl(c, -0.7, 0.8, GR[0], GR[1]), lw);
    inForm(c, () => tatzeA(c), () => {
      c.fillStyle = BAUCH; c.beginPath(); c.ellipse(0.1, 0.92, 1.25, 0.34, 0, 0, TAU); c.fill();
      flecken(c, [[-0.62, 0.02, 0.17], [-0.22, -0.2, 0.11], [-0.3, 0.26, 0.1]]);
      linie(c, "rgba(255,255,255,.6)", 0.11, () => { c.moveTo(0.3, -0.27); c.quadraticCurveTo(0.7, -0.18, 0.98, -0.0); });
    });
    tatzeA(c); stroke(c, lw);
    bund(c); c.lineWidth = lw * 1.3; c.strokeStyle = INK; c.stroke(); bund(c); c.fillStyle = BAUCH; c.fill();
    c.fillStyle = "#fff"; c.globalAlpha = 0.75; c.beginPath(); c.ellipse(-0.76, -0.7, 0.2, 0.06, -0.1, 0, TAU); c.fill(); c.globalAlpha = 1;
    z.forEach(([x, y, g, h]) => zeh(c, x, y, g, lw, h));
  },
  spur(c, pts, r) {
    jeder(pts, 8, p => { const a = weg(p.age) * p.k; abdruck(c, p.x, p.y + 6, r * 0.95, p.dir, Math.min(1, 0.6 + p.age * 5), a * 0.85); });
    jeder(pts, 8, (p, n) => { const u = p.age / 0.5; staub(c, [0, 1, 2].map(i => { const z = zufall(n * 3 + i); return [p.x - p.dir * (4 + i * 6 + u * (6 + i * 5)), p.y - 2 - (i === 1 ? 4 : 0) - u * (4 + z * 9), r * (0.24 + z * 0.14) * Math.sin(Math.min(1, u * 1.05 + 0.2) * Math.PI) ** 0.8]; }), p.k); }, 4);
  },
};

// ---------- B: hohes Stampfbein ----------
const beinB = c => { c.beginPath(); c.moveTo(-0.82, 0.74); c.quadraticCurveTo(-1.0, 0.4, -0.74, 0.08); c.quadraticCurveTo(-0.6, -0.12, -0.86, -0.5); c.quadraticCurveTo(-1.02, -0.86, -0.94, -1.24); c.lineTo(0.32, -1.24); c.quadraticCurveTo(0.5, -0.76, 0.3, -0.34); c.quadraticCurveTo(0.9, -0.3, 1.3, 0.06); c.quadraticCurveTo(1.56, 0.4, 1.4, 0.78); c.closePath(); };
const RUECK = [[-0.7, -1.2, -1.44, -0.98, -0.7, -0.5], [-0.66, -0.58, -1.42, -0.24, -0.6, 0.12], [-0.7, 0.04, -1.42, 0.48, -0.7, 0.7]];
const knopf = c => { c.beginPath(); c.roundRect(-1.04, -1.42, 1.5, 0.34, 0.16); };
const B = {
  idee: "Hohes Stampfbein mit Zacken an der Wade, die Riesenkralle tippt",
  outline: s => { const c = s.c; return [() => zacken(c, RUECK), () => beinB(c), () => knopf(c)]; },
  draw(s, t = 0, lw) {
    const c = s.c, h = schub(t, 0.9, 0.4); zehRand(c, [[0.62, 0.5, 0.3, 0], [1.24, 0.4, 0.4, h]], lw); malZacken(c, RUECK, t, lw * 0.75);
    fuell(c, () => beinB(c), verl(c, -1.2, 0.8, GR[0], "#47b43c"), lw);
    inForm(c, () => beinB(c), () => {
      c.fillStyle = BAUCH; c.beginPath(); c.moveTo(0.02, -1.3); c.quadraticCurveTo(0.12, -0.5, 0.0, -0.18); c.quadraticCurveTo(0.8, -0.1, 1.2, 0.3); c.lineTo(1.6, 0); c.lineTo(0.8, -1.3); c.closePath(); c.fill();
      linie(c, "rgba(47,143,58,.6)", 0.07, () => { [[0.12, -0.86, 0.5], [0.1, -0.6, 0.5], [0.06, -0.34, 0.5]].forEach(([x, y, x2]) => { c.moveTo(x, y); c.lineTo(x2, y + 0.03); }); });
      flecken(c, [[-0.5, -0.76, 0.16], [-0.28, -0.42, 0.1], [-0.34, 0.12, 0.15], [-0.52, 0.48, 0.1]]);
      linie(c, "rgba(255,255,255,.55)", 0.1, () => { c.moveTo(-0.76, -0.98); c.quadraticCurveTo(-0.78, -0.8, -0.7, -0.6); });
    });
    beinB(c); stroke(c, lw);
    fuell(c, () => knopf(c), ZACK, lw); linie(c, "rgba(255,255,255,.65)", 0.08, () => { c.moveTo(-0.84, -1.3); c.lineTo(-0.3, -1.3); });
    zeh(c, 0.62, 0.5, 0.3, lw); zeh(c, 1.24, 0.4, 0.4, lw, h);
  },
  spur(c, pts, r) {
    jeder(pts, 11, (p, n) => {
      const a = weg(p.age) * p.k, u = p.age / 0.5, w = 1 - (1 - u) ** 2; abdruck(c, p.x, p.y + 6, r * 1.2, p.dir, Math.min(1, 0.7 + p.age * 5), a);
      // Stampfring: Staub rollt nach beiden Seiten weg
      for (const d of [-1, 1]) staub(c, [0, 1, 2].map(i => { const z = zufall(n * 7 + i + d * 3); return [p.x + d * r * (0.55 + i * 0.26 + w * 0.6), p.y - 1 - [3, 5, 1][i] * (0.6 + w) - z * 2, r * [0.3, 0.27, 0.18][i] * (1 - u) ** 0.7 * (0.85 + z * 0.3)]; }), p.k);
    });
  },
};

// ---------- C: Tatze schlüpft aus dem Ei ----------
const eiRand = [[-1.12, -0.46], [-0.86, -0.82], [-0.56, -0.44], [-0.24, -0.84], [0.04, -0.4], [0.34, -0.66]];
const ei = c => { c.beginPath(); eiRand.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(0.44, -0.2); c.lineTo(0.72, 0.02); c.lineTo(0.44, 0.3); c.lineTo(0.62, 0.56); c.lineTo(0.3, 0.84); c.quadraticCurveTo(-0.4, 0.98, -0.86, 0.72); c.quadraticCurveTo(-1.36, 0.26, -1.12, -0.5); c.closePath(); };
const fussC = c => { c.beginPath(); c.moveTo(0.1, -0.3); c.quadraticCurveTo(0.9, -0.52, 1.34, -0.06); c.quadraticCurveTo(1.66, 0.34, 1.42, 0.78); c.lineTo(0.1, 0.82); c.closePath(); };
const KAMMC = [[0.56, -0.16, 0.86, -0.98, 1.2, -0.06], [1.08, -0.2, 1.4, -0.58, 1.5, 0.24]];
const schwanz = (c, w = 0) => { c.beginPath(); c.moveTo(-0.96, -0.3); c.quadraticCurveTo(-0.72, -0.86, -1.18 + w, -1.02 + w * 0.4); c.quadraticCurveTo(-1.44 + w, -1.14 + w * 0.4, -1.24 + w, -1.32 + w * 0.4); c.quadraticCurveTo(-0.1, -1.56, 0.02, -0.3); c.closePath(); };
const C = {
  idee: "Baby-Tatze schlüpft aus dem gesprenkelten Ei, hinten wackelt der Schwanz",
  outline: s => { const c = s.c; return [() => zacken(c, KAMMC), () => fussC(c), () => ei(c)]; },
  draw(s, t = 0, lw) {
    const c = s.c, w = Math.sin(t * 4.2) * 0.12, h1 = schub(t, 1.4, 0.35), h2 = schub(t, 1.4, 0.35, 1.2); zehRand(c, [[0.8, 0.46, 0.32, h1], [1.36, 0.38, 0.4, h2]], lw); schwanz(c, w); c.lineWidth = lw * 2.4; c.strokeStyle = "#fff"; c.stroke();
    fuell(c, () => schwanz(c, w), verl(c, -1.4, -0.3, GR[0], GR[1]), lw);
    inForm(c, () => schwanz(c, w), () => { c.fillStyle = ZACK; c.beginPath(); c.ellipse(-1.3 + w, -1.18 + w * 0.4, 0.36, 0.4, 0, 0, TAU); c.fill(); linie(c, GR[2], 0.1, () => { c.moveTo(-0.76 + w * 0.6, -1.0); c.quadraticCurveTo(-0.6 + w * 0.6, -1.14, -0.6 + w * 0.6, -1.36); c.moveTo(-0.62, -0.72); c.quadraticCurveTo(-0.4, -0.82, -0.2, -1.04); }); }); schwanz(c, w); stroke(c, lw);
    malZacken(c, KAMMC, t, lw * 0.75);
    fuell(c, () => fussC(c), verl(c, -0.5, 0.8, GR[0], GR[1]), lw);
    linie(c, "rgba(255,255,255,.6)", 0.1, () => { c.moveTo(0.82, -0.12); c.quadraticCurveTo(1.05, -0.08, 1.2, 0.08); });
    zeh(c, 0.8, 0.46, 0.32, lw, h1); zeh(c, 1.36, 0.38, 0.4, lw, h2);
    fuell(c, () => ei(c), verl(c, -0.8, 0.9, "#fffaf0", "#f6dfb8"), lw);
    inForm(c, () => ei(c), () => {
      c.fillStyle = "rgba(205,150,90,.35)"; c.beginPath(); c.moveTo(-1.3, 0.42); c.quadraticCurveTo(-0.3, 0.8, 0.8, 0.44); c.lineTo(0.9, 1.1); c.lineTo(-1.3, 1.1); c.fill();
      c.fillStyle = "#4fc3b0"; [[-0.72, -0.08, 0.17], [-0.2, 0.18, 0.2], [0.18, -0.22, 0.12], [-0.72, 0.46, 0.13], [0.24, 0.56, 0.12], [-0.34, -0.4, 0.09]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x, y, r, r * 0.85, 0.4, 0, TAU); c.fill(); });
      linie(c, "#fff", 0.11, () => { c.moveTo(-1.02, -0.28); c.quadraticCurveTo(-1.08, 0.04, -1.0, 0.26); });
    });
    ei(c); stroke(c, lw);
  },
  spur(c, pts, r) {
    jeder(pts, 6, (p, n) => abdruck(c, p.x, p.y + 4 + (n % 2) * 4, r * 0.72, p.dir, Math.min(1, 0.6 + p.age * 5), weg(p.age) * p.k * 0.85));
    jeder(pts, 6, (p, n) => {
      const u = p.age / 0.5, z = zufall(n), z2 = zufall(n + 50), g = r * 0.3 * (1 - u * u); staub(c, [[p.x - p.dir * (u * 10 - 2), p.y - 2 - u * 4, r * 0.25 * (1 - u) ** 0.7], [p.x - p.dir * (u * 14 + 5), p.y - 1 - u * 6, r * 0.19 * (1 - u) ** 0.7]], p.k);
      c.save(); c.globalAlpha = weg(p.age, 0.4) * p.k; c.translate(p.x - p.dir * (4 + u * 24 * z), p.y - 3 - Math.sin(u * Math.PI) * (9 + z2 * 9)); c.rotate(z * 6 + u * 5 * -p.dir); c.beginPath(); c.moveTo(-g, 0.4 * g); c.lineTo(-0.4 * g, -0.8 * g); c.lineTo(0.1 * g, -0.3 * g); c.lineTo(0.8 * g, -0.7 * g); c.quadraticCurveTo(1.1 * g, 0.8 * g, -g, 0.4 * g); c.closePath(); c.lineJoin = "round"; c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#fff6e0"; c.fill(); c.restore();
    }, 2);
  },
};
export const varianten = [A, B, C];
