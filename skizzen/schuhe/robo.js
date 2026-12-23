// Schuh "robo": Roboterfuß in Türkis und Weiß, mit Leuchtauge, Gelenk und Federdämpfer
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const WEISS = "#f4f8ff", GRAU = "#c3cfe2", TUERKIS = "#19c9c4", TIEF = "#0f8f9c", DUNKEL = "#16224a", LICHT = "#7dfff2";
const fi = (c, bau, farbe, w) => { bau(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const strich = (c, farbe, w, pts) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
/** Vieleck mit runden Ecken: [x, y, Radius] */
const eck = (c, pts, rad = 0.12) => { const n = pts.length, a = pts[n - 1], b = pts[0]; c.beginPath(); c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pts.forEach((p, i) => { const q = pts[(i + 1) % n]; c.arcTo(p[0], p[1], q[0], q[1], p[2] ?? rad); }); c.closePath(); };
const verlauf = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
/** Lidschluss 0..1, einmal je Runde */
const lid = (t, runde = 3, ab = 2) => { const u = (t % runde) - ab; return u > 0 && u < 0.26 ? Math.sin(u / 0.26 * Math.PI) : 0; };

function feder(c, x0, y0, x1, y1, n, b, w, farbe) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * b, ny = dx / l * b, p = [[x0, y0]];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, s = i % 2 ? 1 : -1; p.push([x0 + dx * u + nx * s, y0 + dy * u + ny * s]); }
  p.push([x1, y1]); strich(c, INK, w + 0.15, p); strich(c, farbe, w, p); p.slice(1, -2).forEach((q, i) => { if (i % 2 === 0) strich(c, "#fff", w * 0.4, [[q[0] + (p[i + 2][0] - q[0]) * 0.15, q[1] + (p[i + 2][1] - q[1]) * 0.15], [q[0] + (p[i + 2][0] - q[0]) * 0.45, q[1] + (p[i + 2][1] - q[1]) * 0.45]]); });
}
function auge(c, x, y, r, t, lw) {
  const blick = Math.sin(t * 1.7) * r * 0.16, zu = lid(t);
  fi(c, () => circ(c, x, y, r), DUNKEL, lw);
  clip(c, () => circ(c, x, y, r - lw * 0.3), () => {
    c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 3); fi(c, () => circ(c, x + blick, y, r * 0.86), TUERKIS); c.globalAlpha = 1;
    fi(c, () => circ(c, x + blick, y, r * 0.6), LICHT); fi(c, () => circ(c, x + blick, y, r * 0.28), "#ffffff");
    if (zu > 0.02) { c.fillStyle = TIEF; c.fillRect(x - r, y - r, 2 * r, 2 * r * zu); }
  });
  fi(c, () => circ(c, x - r * 0.42, y - r * 0.45, r * 0.15), "#fff");
}

// ---- A: Fuß mit Leuchtauge in der Kappe, Schienbein auf Federbein ----
const fussA = c => eck(c, [[-1.08, 0.6], [-1.06, -0.12], [-0.45, -0.32], [0.2, -0.36], [0.6, -0.66, 0.2], [1.3, -0.6, 0.4], [1.86, -0.05, 0.3], [1.92, 0.6]], 0.2);
const sohleA = c => { c.beginPath(); c.roundRect(-1.12, 0.42, 3.06, 0.42, 0.16); };
const schaftA = (c, d) => eck(c, [[-1.02, -1.5 + d], [0.2, -1.5 + d], [0.08, -1.0 + d], [-0.9, -1.0 + d]], 0.12);
const beinA = c => { c.beginPath(); c.rect(-0.7, -1.2, 0.6, 1); };

// ---- B: kleiner Bot mit Visier, federt auf zwei Spiralen ----
const kopfB = (c, d) => { c.beginPath(); d -= 0.12; c.moveTo(-1.08, -0.02 + d); c.lineTo(-1.08, -0.35 + d); c.quadraticCurveTo(-1.02, -0.98 + d, -0.35, -1 + d); c.lineTo(0.7, -1 + d); c.quadraticCurveTo(1.85, -0.92 + d, 1.92, -0.06 + d); c.quadraticCurveTo(1.92, 0.12 + d, 1.7, 0.12 + d); c.lineTo(-0.95, 0.12 + d); c.quadraticCurveTo(-1.08, 0.12 + d, -1.08, -0.02 + d); c.closePath(); };
const visierB = (c, d) => eck(c, [[0.25, -0.82 + d], [1.15, -0.84 + d, 0.3], [1.72, -0.42 + d, 0.2], [1.72, -0.17 + d], [0.25, -0.17 + d]], 0.2);
const plattenB = c => { c.beginPath(); c.roundRect(-1.1, 0.56, 3.02, 0.29, 0.13); };

// ---- C: großes Gelenk mit Auge, drei Panzerzehen wie beim Gürteltier ----
const G = [-0.36, -0.55, 0.66];
const zehe = (c, x, b, h, d) => { c.beginPath(); c.moveTo(x, 0.62); c.lineTo(x, -h + 0.25 + d); c.quadraticCurveTo(x + 0.05, -h + d, x + b * 0.4, -h + 0.02 + d); c.quadraticCurveTo(x + b, -h + 0.2 + d, x + b, 0.62); c.closePath(); };
const ZC = [[1.0, 0.92, 0.2], [0.42, 0.9, 0.42], [-0.18, 0.92, 0.6]];
const ferseC = c => eck(c, [[-1.12, 0.62], [-1.1, -0.1], [-0.7, -0.4], [0.2, -0.3], [0.2, 0.62]], 0.18);

// Lichtpunkt: eckig, mit dunklem Rand (liest sich auf Wiese und Himmel)
const punkt = (c, x, y, g, kern = LICHT) => { c.fillStyle = "rgba(10,18,48,.85)"; c.fillRect(x - g / 2 - 1.5, y - g / 2 - 1.5, g + 3, g + 3); c.fillStyle = kern; c.fillRect(x - g / 2, y - g / 2, g, g); };
const rest = p => Math.max(0, 1 - p.age / 0.5) * p.k;

export const varianten = [
  {
    idee: "Fuß mit Leuchtauge, Bein federt",
    outline: s => { const c = s.c; return [() => beinA(c), () => schaftA(c, 0.045), () => fussA(c), () => sohleA(c)]; },
    draw(s, t = 0, lw) {
      const c = s.c, d = 0.09 * (0.5 - 0.5 * Math.cos(t * 4.2));
      strich(c, INK, 0.34, [[-0.4, -1 + d], [-0.4, -0.2]]); strich(c, GRAU, 0.18, [[-0.4, -1 + d], [-0.4, -0.2]]);
      feder(c, -0.4, -1.02 + d, -0.4, -0.3, 4, 0.27, 0.13, LICHT);
      fi(c, () => schaftA(c, d), verlauf(c, -1.5, -1, "#fff", GRAU), lw);
      clip(c, () => schaftA(c, d), () => { c.fillStyle = TUERKIS; c.fillRect(-1.1, -1.24 + d, 1.4, 0.3); });
      schaftA(c, d); stroke(c, lw);
      fi(c, () => fussA(c), verlauf(c, -0.6, 0.5, "#ffffff", GRAU), lw);
      clip(c, () => fussA(c), () => {
        fi(c, () => { c.beginPath(); c.moveTo(0.34, 0.6); c.quadraticCurveTo(0.2, -0.3, 0.62, -0.8); c.lineTo(2, -0.8); c.lineTo(2, 0.6); c.closePath(); }, verlauf(c, -0.6, 0.5, "#4be6dc", TIEF), lw * 0.7);
        strich(c, "rgba(255,255,255,.75)", 0.09, [[0.72, -0.45], [0.95, -0.49]]);
        fi(c, () => circ(c, -0.72, 0.14, 0.09), TUERKIS); fi(c, () => circ(c, -0.12, 0.14, 0.09), TUERKIS);
      });
      fussA(c); stroke(c, lw);
      auge(c, 1.08, -0.06, 0.37, t, lw * 0.8);
      fi(c, () => circ(c, -0.4, -0.2, 0.23), TUERKIS, lw * 0.8); fi(c, () => circ(c, -0.46, -0.27, 0.07), "#fff");
      fi(c, () => sohleA(c), DUNKEL, lw);
      for (let i = 0; i < 5; i++) { c.fillStyle = Math.floor(t * 5) % 5 === i ? LICHT : TIEF; c.fillRect(-0.88 + i * 0.56, 0.55, 0.34, 0.15); }
    },
    // Leiterbahn: Bahn knickt schräg zwischen zwei Höhen, Knoten sind Lichtpunkte
    spur(c, pts, r) {
      const kn = pts.filter(p => p.id % 4 === 0 && p.age < 0.5).map(p => ({ x: p.x, y: p.y - ((p.id / 4) % 2 ? r * 0.78 : r * 0.2), f: rest(p), id: p.id }));
      c.save(); c.lineJoin = "round"; c.lineCap = "round";
      kn.forEach((a, i) => { const b = kn[i + 1]; if (!b || a.id - b.id !== 4) return; const m = (a.x + b.x) / 2, s = (b.x - a.x) * 0.15; c.globalAlpha = b.f; [["rgba(10,18,48,.8)", 5.5], [TUERKIS, 2.6]].forEach(([f, w]) => strich(c, f, w, [[a.x, a.y], [m - s, a.y], [m + s, b.y], [b.x, b.y]])); });
      kn.forEach(a => { c.globalAlpha = Math.min(1, a.f * 1.5); punkt(c, a.x, a.y, 3 + 4 * a.f, a.f > 0.7 ? "#fff" : LICHT); }); c.restore();
    },
  },
  {
    idee: "Kleiner Bot mit Visier auf Federn",
    outline: s => { const c = s.c; return [() => kopfB(c, 0), () => plattenB(c), () => { c.beginPath(); c.rect(-0.86, 0, 2.37, 0.6); c.moveTo(-0.5, 0.3); c.lineTo(1.2, 0.3); }, () => { c.beginPath(); c.moveTo(-0.62, -0.9); c.lineTo(-0.8, -1.35); }, () => circ(c, -0.82, -1.4, 0.13)]; },
    draw(s, t = 0, lw) {
      const c = s.c, d = 0.07 * Math.sin(t * 4.2), w = Math.sin(t * 4.2 - 0.9) * 0.08;
      [-0.55, 1.2].forEach(x => feder(c, x, 0.0 + d, x, 0.62, 4, 0.27, 0.13, "#ffd23f"));
      strich(c, INK, 0.16, [[-0.6, -0.85 + d], [-0.8 + w, -1.36 + d]]);
      fi(c, () => circ(c, -0.82 + w, -1.4 + d, 0.15), Math.sin(t * 5) > 0 ? "#ffd23f" : "#e8a200", lw * 0.7);
      fi(c, () => kopfB(c, d), verlauf(c, -1, 0.2, "#ffffff", GRAU), lw);
      clip(c, () => kopfB(c, d), () => {
        fi(c, () => { c.beginPath(); c.moveTo(-1.2, -1.1); c.lineTo(-0.5, -1.1); c.quadraticCurveTo(-0.2, -0.4 + d, -0.42, 0.3 + d); c.lineTo(-1.2, 0.3 + d); c.closePath(); }, verlauf(c, -1, 0.2, "#4be6dc", TIEF), lw * 0.7);
        strich(c, "#fff", 0.1, [[-0.86, -0.6 + d], [-0.72, -0.8 + d]]);
      });
      kopfB(c, d); stroke(c, lw);
      fi(c, () => visierB(c, d), DUNKEL, lw * 0.8);
      const zu = 1 - lid(t) * 0.85, bl = Math.sin(t * 1.7) * 0.06;
      [[0.68, 0.15], [1.24, 0.15]].forEach(([x, b]) => { const h = 0.4 * zu; c.fillStyle = LICHT; c.beginPath(); c.roundRect(x - b / 2 - 0.05 + bl, -0.5 - h / 2 + d, b + 0.1, h, Math.min(0.11, h / 2)); c.fill(); });
      fi(c, () => plattenB(c), TUERKIS, lw);
    },
    // Pixel hüpfen in Stufen hoch und werden kleiner
    spur(c, pts, r) {
      c.save(); pts.forEach(p => { if (p.id % 3 || p.age >= 0.5) return; const n = p.id / 3, u = p.age / 0.5, f = rest(p), g = Math.round(3 + 5 * f); c.globalAlpha = Math.min(1, f * 1.6); punkt(c, p.x, p.y - 4 - Math.floor(u * 4) / 4 * r * (0.35 + (n % 3) * 0.3), g, ["#fff", LICHT, "#ffd23f"][n % 3]); }); c.restore();
    },
  },
  {
    idee: "Großes Augengelenk, Panzerzehen",
    outline: s => { const c = s.c; return [() => ferseC(c), () => circ(c, ...G), () => { c.beginPath(); c.moveTo(0.2, -0.95); c.lineTo(1.22, -0.55); c.lineTo(1, -0.2); c.closePath(); }, ...ZC.map(([x, b, h]) => () => zehe(c, x, b, h, 0)), () => { c.beginPath(); c.roundRect(-1.1, 0.5, 3.02, 0.34, 0.14); }]; },
    draw(s, t = 0, lw) {
      const c = s.c;
      fi(c, () => ferseC(c), verlauf(c, -0.4, 0.6, "#fff", GRAU), lw);
      ZC.forEach(([x, b, h], i) => {
        const d = Math.max(0, Math.sin(t * 4.2 - i * 0.7)) * -0.07;
        fi(c, () => zehe(c, x, b, h, d), verlauf(c, -h, 0.6, i % 2 ? "#4be6dc" : "#ffffff", i % 2 ? TIEF : GRAU), lw);
        strich(c, i % 2 ? "rgba(255,255,255,.8)" : TUERKIS, 0.1, [[x + b * 0.62, -h + 0.32 + d], [x + b * 0.76, -h + 0.6 + d]]);
      });
      [[-1.08, 0.9], [-0.1, 0.62], [0.6, 0.56], [1.24, 0.68]].forEach(([x, b]) => fi(c, () => { c.beginPath(); c.roundRect(x, 0.5, b, 0.35, 0.13); }, DUNKEL, lw * 0.7));
      const dz = Math.max(0, Math.sin(t * 4.2 - 0.7)) * -0.05;
      strich(c, INK, 0.3, [[0.1, -0.82], [1.12, -0.42 + dz]]); strich(c, GRAU, 0.12, [[0.1, -0.82], [1.12, -0.42 + dz]]);
      feder(c, 0.1, -0.82, 1.12, -0.42 + dz, 5, 0.17, 0.12, "#ffd23f"); fi(c, () => circ(c, 1.14, -0.36 + dz, 0.16), WEISS, lw * 0.7);
      fi(c, () => circ(c, ...G), verlauf(c, -1.2, 0.1, "#4be6dc", TIEF), lw);
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 0.6; fi(c, () => circ(c, G[0] + Math.cos(a) * 0.52, G[1] + Math.sin(a) * 0.52, 0.055), WEISS); }
      auge(c, G[0], G[1], 0.4, t, lw * 0.7);
    },
    // Gerade Bahn am Boden mit Abzweigen nach oben
    spur(c, pts, r) {
      c.save(); c.lineCap = "round";
      const kn = pts.filter(p => p.id % 5 === 0 && p.age < 0.5);
      kn.forEach((p, i) => { const f = rest(p), h = r * (0.35 + 0.4 * ((p.id / 5) % 3) / 2) * Math.min(1, p.age * 9), q = kn[i + 1], y = p.y - 2, sx = p.x - p.dir * 6; c.globalAlpha = Math.min(1, f * 1.4);
        const wege = [[[p.x, y], [sx, y - 6], [sx, y - 6 - h]]]; if (q && p.id - q.id === 5) wege.push([[p.x, y], [q.x, q.y - 2]]);
        [["rgba(10,18,48,.8)", 5.5], [TUERKIS, 2.6]].forEach(([k, w]) => wege.forEach(l => strich(c, k, w, l))); punkt(c, sx, y - 6 - h, 3 + 4 * f, "#fff"); });
      c.restore();
    },
  },
];
