// Schuh "raupe": kleines gelbes Raupenfahrzeug, die Kette läuft mit, das Warnlicht dreht gemächlich
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const GELB = "#ffc91f", HELL = "#ffe574", SATT = "#f09a00", STAHL = "#aab4c8", DUNKEL = "#2c3350", GLAS = "#a5e6ff", ERDE = "#8a5630";
const fi = (c, bau, farbe, w) => { bau(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const strich = (c, farbe, w, pts) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
const eck = (c, pts, rad = 0.12) => { const n = pts.length, a = pts[n - 1], b = pts[0]; c.beginPath(); c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pts.forEach((p, i) => { const q = pts[(i + 1) % n]; c.arcTo(p[0], p[1], q[0], q[1], p[2] ?? rad); }); c.closePath(); };
const verlauf = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

const kasten = (c, x0, x1, y0, y1) => { c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, (y1 - y0) / 2); };
/** Laufende Kette: Glieder wandern als Strichelung um den Umfang (oben nach vorn, unten nach hinten) */
function kette(c, x0, x1, y0, y1, t, lw, raeder) {
  const e = 0.12, h = y1 - y0 - 2 * e, l = x1 - x0 - 2 * e - h, umfang = 2 * l + Math.PI * h, d = umfang / Math.round(umfang / 0.36);
  fi(c, () => kasten(c, x0, x1, y0, y1), INK, lw * 0.8);
  c.save(); c.lineCap = "butt"; c.setLineDash([d * 0.66, d * 0.34]); c.lineDashOffset = -t * 1.1; kasten(c, x0 + e, x1 - e, y0 + e, y1 - e); c.strokeStyle = STAHL; c.lineWidth = 0.17; c.stroke(); c.restore();
  fi(c, () => kasten(c, x0 + 0.24, x1 - 0.24, y0 + 0.24, y1 - 0.24), DUNKEL);
  const m = (y0 + y1) / 2; raeder.forEach(([x, r]) => { fi(c, () => circ(c, x, m, r), GELB, lw * 0.6); const a = t * 2.4; [0, TAU / 2].forEach(o => fi(c, () => circ(c, x + Math.cos(a + o) * r * 0.5, m + Math.sin(a + o) * r * 0.5, r * 0.22), INK)); });
}
/** Drehlicht auf (x, y): Lichtkegel wandert von Seite zu Seite, eine Runde in 1,8 s */
function licht(c, x, y, g, t, lw) {
  const a = t * TAU / 1.8, q = Math.sin(a), vorn = Math.cos(a), dom = () => { c.beginPath(); c.moveTo(x - 0.2 * g, y); c.lineTo(x - 0.2 * g, y - 0.14 * g); c.arc(x, y - 0.16 * g, 0.2 * g, Math.PI, 0); c.lineTo(x + 0.2 * g, y); c.closePath(); };
  const schein = c.createRadialGradient(x, y - 0.16 * g, 0.1, x, y - 0.16 * g, 0.95 * g); schein.addColorStop(0, "rgba(255,190,60,.95)"); schein.addColorStop(1, "rgba(255,190,60,0)");
  c.save(); c.globalAlpha = Math.abs(q); c.fillStyle = schein; c.beginPath(); c.moveTo(x, y - 0.12 * g); c.lineTo(x + q * 0.95 * g, y - 0.5 * g); c.lineTo(x + q * 0.95 * g, y + 0.18 * g); c.closePath(); c.fill(); c.restore();
  fi(c, dom, "#ff7a1a", lw * 0.8);
  clip(c, dom, () => { c.globalAlpha = 0.35 + 0.65 * Math.max(0, vorn); fi(c, () => { c.beginPath(); c.ellipse(x + q * 0.14 * g, y - 0.18 * g, 0.1 * g, 0.2 * g, 0, 0, TAU); }, "#fff3b0"); });
}
const domRand = (c, x, y, g) => { c.beginPath(); c.roundRect(x - 0.2 * g, y - 0.36 * g, 0.4 * g, 0.36 * g, 0.18 * g); };
/** Warnstreifen in den aktuellen Ausschnitt */
const streifen = (c, x0, x1, y0, y1, b) => { c.fillStyle = INK; for (let x = x0 - (y1 - y0); x < x1; x += b * 2) { c.beginPath(); c.moveTo(x, y1); c.lineTo(x + b, y1); c.lineTo(x + b + (y1 - y0), y0); c.lineTo(x + (y1 - y0), y0); c.closePath(); c.fill(); } };
const lampe = (c, x, y, r, t, lw) => { const u = (t % 3) - 2.1, zu = u > 0 && u < 0.26 ? Math.sin(u / 0.26 * Math.PI) : 0; const rund = () => circ(c, x, y, r); fi(c, rund, "#fff"); fi(c, () => circ(c, x + r * 0.22, y, r * 0.55), INK); fi(c, () => circ(c, x, y - r * 0.26, r * 0.2), "#fff"); if (zu > 0.02) clip(c, rund, () => { const k = y - r + 2 * r * zu; c.fillStyle = SATT; c.fillRect(x - r, y - r, 2 * r, k - y + r); strich(c, INK, 0.07, [[x - r, k], [x + r, k]]); }); rund(); stroke(c, lw); };

// ---- A: Planierraupe mit Kabine und Schild ----
const haubeA = c => eck(c, [[-0.2, 0.3], [-0.2, -0.62], [0.9, -0.62, 0.2], [1.5, -0.46, 0.25], [1.56, 0.3]], 0.12);
const kabineA = c => eck(c, [[-1.02, 0.3], [-0.92, -1.0], [0.16, -1.0], [0.3, 0.3]], 0.1);
const dachA = c => { c.beginPath(); c.roundRect(-1.08, -1.18, 1.44, 0.24, 0.1); };
const schildA = (c, d) => { c.beginPath(); c.moveTo(1.94, -0.22 + d); c.quadraticCurveTo(1.68, 0.26 + d, 1.84, 0.62 + d); c.lineTo(2.2, 0.84 + d); c.quadraticCurveTo(1.98, 0.3 + d, 2.16, -0.24 + d); c.closePath(); };

// ---- B: Turnschuh auf Kette ----
const schuhB = c => { c.beginPath(); c.moveTo(-1.02, 0.34); c.lineTo(-1.08, -0.7); c.quadraticCurveTo(-1.04, -0.92, -0.8, -0.86); c.quadraticCurveTo(-0.5, -0.62, -0.2, -0.76); c.quadraticCurveTo(0.0, -1.08, 0.2, -0.92); c.quadraticCurveTo(0.7, -0.6, 1.3, -0.46); c.quadraticCurveTo(1.9, -0.3, 1.84, 0.34); c.closePath(); };

// ---- C: Bagger, die Schaufel ist die Spitze ----
const hausC = c => eck(c, [[-1.1, 0.12], [-1.1, -0.5], [-0.72, -0.62], [-0.62, -1.2], [0.3, -1.2, 0.2], [0.55, -0.5], [0.55, 0.12]], 0.14);
const armC = (c, d) => [[0.36, -0.36], [0.92, -1.3 + d], [1.72, -0.62 + d]];
const schaufelC = (c, d, rot) => { c.save(); c.translate(1.72, -0.6 + d); c.rotate(rot); c.beginPath(); c.moveTo(-0.24, -0.06); c.lineTo(0.3, -0.12); c.quadraticCurveTo(0.56, 0.3, 0.3, 0.62); c.quadraticCurveTo(-0.05, 0.82, -0.42, 0.56); c.lineTo(-0.16, 0.42); c.closePath(); c.restore(); };
const zug = (c, pts) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); };

const zufall = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Erdkrümel im Bogen: fliegt nach hinten weg und landet */
function kruemel(c, p, r, z, hoch) {
  const u = p.age / 0.5, g = r * (0.13 + 0.13 * z) * p.k * (1 - u * 0.4), x = p.x - p.dir * u * r * (0.3 + z * 0.6), y = p.y - g - Math.sin(Math.min(1, u * 1.5) * Math.PI) * r * hoch * (0.4 + 0.6 * z);
  c.save(); c.globalAlpha = Math.min(1, (1 - u) * 2.5); c.translate(x, y); c.rotate(z * 6 + u * 5); fi(c, () => eck(c, [[-g, -g * 0.7], [g * 0.8, -g], [g, g * 0.6], [-g * 0.5, g]], g * 0.3), z > 0.5 ? ERDE : "#6b3f20"); c.lineWidth = 1.3; c.strokeStyle = INK; c.stroke(); c.restore();
}
const druck = (c, p, r, b, h) => { c.globalAlpha = Math.min(1, (1 - p.age / 0.5) * 2) * p.k; fi(c, () => { c.beginPath(); c.moveTo(p.x - b, p.y + h); c.lineTo(p.x - b * 0.3, p.y - 1); c.lineTo(p.x + b, p.y - 1); c.lineTo(p.x + b * 0.3, p.y + h); c.closePath(); }, "#5a3418"); c.globalAlpha = 1; };

export const varianten = [
  {
    idee: "Planierraupe mit Augenlampe und Schild",
    outline: s => { const c = s.c; return [() => haubeA(c), () => kabineA(c), () => dachA(c), () => domRand(c, -0.36, -1.16, 1), () => kasten(c, -1.12, 1.66, 0.12, 0.86), () => schildA(c, 0)]; },
    draw(s, t = 0, lw) {
      const c = s.c, d = -0.05 - 0.05 * Math.sin(t * 2.2), r = 0.012 * Math.sin(t * 17);
      licht(c, -0.36, -1.14, 1, t, lw);
      strich(c, INK, 0.3, [[1.1, 0.42], [1.86, 0.34 + d]]); strich(c, SATT, 0.14, [[1.1, 0.42], [1.86, 0.34 + d]]);
      c.save(); c.translate(0, r);
      fi(c, () => haubeA(c), verlauf(c, -0.62, 0.2, HELL, GELB), lw);
      fi(c, () => kabineA(c), verlauf(c, -1, 0.2, GELB, SATT), lw);
      const glas = () => eck(c, [[-0.72, -0.28], [-0.68, -0.86], [-0.02, -0.86], [0.06, -0.28]], 0.08);
      fi(c, glas, GLAS, lw * 0.7); clip(c, glas, () => strich(c, "#fff", 0.13, [[-0.62, -0.3], [-0.3, -0.9]]));
      fi(c, () => dachA(c), GELB, lw * 0.9);
      lampe(c, 1.12, -0.2, 0.25, t, lw * 0.75); strich(c, INK, 0.07, [[0.44, -0.34], [0.72, -0.34]]); strich(c, INK, 0.07, [[0.44, -0.14], [0.72, -0.14]]);
      c.restore();
      kette(c, -1.12, 1.66, 0.12, 0.86, t, lw, [[-0.7, 0.17], [0.27, 0.13], [1.24, 0.17]]);
      fi(c, () => schildA(c, d), verlauf(c, -0.2, 0.8, "#e6ecf7", STAHL), lw);
    },
    spur(c, pts, r) { c.save(); pts.forEach(p => { if (p.age >= 0.5) return; if (p.id % 2 === 0) druck(c, p, r, 5, 6); }); pts.forEach(p => { if (p.age < 0.5 && p.id % 3 === 0) kruemel(c, p, r, zufall(p.id), 0.8); }); c.restore(); },
  },
  {
    idee: "Turnschuh auf laufender Kette",
    outline: s => { const c = s.c; return [() => schuhB(c), () => kasten(c, -1.16, 1.98, 0.1, 0.88), () => domRand(c, -0.86, -0.84, 0.9)]; },
    draw(s, t = 0, lw) {
      const c = s.c;
      licht(c, -0.86, -0.82, 0.9, t, lw);
      fi(c, () => schuhB(c), verlauf(c, -1, 0.3, HELL, GELB), lw);
      clip(c, () => schuhB(c), () => {
        const kappe = () => { c.beginPath(); c.moveTo(1.0, 0.4); c.quadraticCurveTo(0.96, -0.3, 1.3, -0.6); c.lineTo(2, -0.6); c.lineTo(2, 0.4); c.closePath(); };
        fi(c, kappe, "#fff"); clip(c, kappe, () => streifen(c, 0.7, 2.6, -0.6, 0.4, 0.2)); kappe(); stroke(c, lw * 0.7);
        fi(c, () => { c.beginPath(); c.moveTo(-1.2, -0.34); c.quadraticCurveTo(-0.5, -0.4, -0.42, 0.4); c.lineTo(-1.2, 0.4); c.closePath(); }, SATT, lw * 0.6);
      });
      const senkel = [[0.16, -0.66], [0.44, -0.5], [0.73, -0.4]].map(([x, y]) => [[x - 0.1, y - 0.12], [x + 0.04, y + 0.18]]); senkel.forEach(l => strich(c, INK, 0.2, l)); senkel.forEach(l => strich(c, "#fff", 0.1, l));
      schuhB(c); stroke(c, lw);
      kette(c, -1.16, 1.98, 0.1, 0.88, t, lw, [[-0.72, 0.18], [0.0, 0.14], [0.8, 0.14], [1.54, 0.18]]);
    },
    // Doppelte Stollenreihe und Staubwölkchen
    spur(c, pts, r) {
      c.save(); pts.forEach(p => { if (p.age < 0.5 && p.id % 3 === 0) { druck(c, p, r, 7, 5); } });
      [[1.5, "rgba(90,52,24,.8)"], [0, "#d9a873"]].forEach(([e, f]) => pts.forEach(p => { if (p.id % 5 || p.age >= 0.5) return; const u = p.age / 0.5, z = zufall(p.id), g = r * (0.14 + 0.24 * Math.sin(Math.min(1, u * 1.1 + 0.15) * Math.PI)) * p.k; c.globalAlpha = Math.min(1, (1 - u) * 2); c.fillStyle = f; [[0, 0, 1], [-0.9, 0.2, 0.7], [0.9, 0.25, 0.65]].forEach(([x, y, k]) => { circ(c, p.x + x * g, p.y - g * 0.7 - u * r * 0.35 * (0.5 + z) + y * g, g * k + e); c.fill(); }); }));
      pts.forEach(p => { if (p.age < 0.5 && p.id % 6 === 1) kruemel(c, p, r, zufall(p.id), 0.9); }); c.restore();
    },
  },
  {
    idee: "Bagger, die Schaufel ist die Spitze",
    outline: s => { const c = s.c; return [() => hausC(c), () => domRand(c, -0.2, -1.2, 0.9), () => kasten(c, -1.12, 1.24, 0.12, 0.86), () => { zug(c, armC(c, 0)); }, () => { zug(c, [[0.62, -0.8], [0.92, -1.28], [1.3, -0.98]]); }, () => schaufelC(c, 0, 0)]; },
    draw(s, t = 0, lw) {
      const c = s.c, d = 0.05 * Math.sin(t * 2.2), rot = 0.16 * Math.sin(t * 2.2 + 0.8), arm = armC(c, d);
      licht(c, -0.2, -1.17, 0.9, t, lw);
      fi(c, () => schaufelC(c, d, rot), verlauf(c, -0.6, 0.2, "#e6ecf7", STAHL), lw);
      strich(c, INK, 0.42, arm); strich(c, GELB, 0.24, arm); strich(c, HELL, 0.07, [[0.46, -0.6], [0.88, -1.3 + d]]);
      [arm[1], arm[2]].forEach(([x, y]) => fi(c, () => circ(c, x, y, 0.13), DUNKEL, lw * 0.5));
      fi(c, () => hausC(c), verlauf(c, -1.2, 0.1, HELL, GELB), lw);
      clip(c, () => hausC(c), () => { c.save(); c.beginPath(); c.rect(-1.2, -0.16, 1.2, 0.3); c.clip(); streifen(c, -1.2, 0.2, -0.16, 0.14, 0.16); c.restore(); }); hausC(c); stroke(c, lw);
      const glas = () => eck(c, [[-0.36, -0.36], [-0.32, -0.98], [0.16, -0.98], [0.32, -0.36]], 0.1); fi(c, glas, GLAS, lw * 0.7);
      clip(c, glas, () => strich(c, "#fff", 0.12, [[-0.28, -0.4], [0.02, -1]]));
      kette(c, -1.12, 1.24, 0.12, 0.86, t, lw, [[-0.7, 0.18], [0.06, 0.14], [0.82, 0.18]]);
    },
    // Kleine Erdhaufen, aus denen Krümel purzeln
    spur(c, pts, r) {
      c.save(); pts.forEach(p => { if (p.age >= 0.5) return; const f = (1 - p.age / 0.5) * p.k; if (p.id % 3 === 0) druck(c, p, r, 6, 5); if (p.id % 7 === 0) { const h = r * 0.42 * f, b = r * 0.55; c.globalAlpha = Math.min(1, f * 2); fi(c, () => { c.beginPath(); c.moveTo(p.x - b, p.y); c.quadraticCurveTo(p.x - b * 0.4, p.y - h * 1.3, p.x, p.y - h); c.quadraticCurveTo(p.x + b * 0.6, p.y - h * 1.1, p.x + b, p.y); c.closePath(); }, ERDE); c.lineWidth = 1.8; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); c.globalAlpha = 1; } });
      pts.forEach(p => { if (p.age < 0.5 && p.id % 4 === 0) kruemel(c, p, r, zufall(p.id), 1); }); c.restore();
    },
  },
];
