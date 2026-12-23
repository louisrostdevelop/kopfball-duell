// Rollschuh: A hoher Stiefel mit Regenbogenstreifen, B Straßenkreuzer mit Radkästen, C Ringelstrumpf mit Orangenrollen. Spur: Regenbogen
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const fi = (c, form, farbe, w) => { form(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, form, fn) => { c.save(); form(); c.clip(); fn(); c.restore(); };
const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const strich = (c, farbe, w, form) => { c.beginPath(); form(); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
// Sticker-Rand für bewegte Teile (outline() kennt die Zeit nicht), immer vor allem anderen zeichnen
const rand = (c, lw, ...formen) => formen.forEach(f => { f(); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); });

const BUNT = ["#ff3f56", "#ff9a24", "#ffe04a", "#35cf7c", "#3aa3ff"];
const dreh = t => (t ?? 0.12) * 7;
const holpern = (t, f = 0) => (t === undefined ? 0 : 0.03 * Math.sin(t * 14 + f));

// Rolle mit Speichen; die helle Speiche macht die Drehung sichtbar
function rolle(c, x, y, g, t, lw, reifen, felge) {
  fi(c, () => circ(c, x, y, g), reifen, lw); strich(c, "rgba(255,255,255,.7)", 0.07, () => c.arc(x, y, g * 0.76, -2.7, -1.6));
  fi(c, () => circ(c, x, y, g * 0.56), felge); c.save(); c.translate(x, y); c.rotate(dreh(t)); strich(c, INK, g * 0.2, () => { for (let k = 0; k < 3; k++) { c.moveTo(0, 0); c.lineTo(Math.cos(k * TAU / 3) * g * 0.56, Math.sin(k * TAU / 3) * g * 0.56); } }); c.restore(); fi(c, () => circ(c, x, y, g * 0.2), "#fff");
}
// ---------- A ----------
const STIEFEL = c => { c.beginPath(); c.moveTo(-0.98, 0.24); c.quadraticCurveTo(-1.12, -0.2, -0.92, -0.56); c.lineTo(-1.02, -1.18); c.quadraticCurveTo(-1.0, -1.42, -0.74, -1.4); c.lineTo(-0.16, -1.34); c.quadraticCurveTo(0.06, -1.3, 0.08, -1.08); c.lineTo(0.14, -0.72); c.quadraticCurveTo(0.34, -0.5, 1.02, -0.46); c.quadraticCurveTo(1.78, -0.38, 1.74, 0.24); c.closePath(); };
const PLATTE = c => { c.beginPath(); c.roundRect(-1.08, 0.12, 2.94, 0.24, 0.1); };
const STOPPER = c => { c.beginPath(); c.moveTo(1.64, 0.2); c.lineTo(1.98, 0.14); c.lineTo(2.18, 0.52); c.quadraticCurveTo(2.02, 0.74, 1.74, 0.66); c.closePath(); };
// ---------- B ----------
const KREUZER = c => { c.beginPath(); c.moveTo(-1.34, 0.42); c.quadraticCurveTo(-1.42, -0.06, -1.16, -0.18); c.lineTo(-1.3, -0.6); c.quadraticCurveTo(-1.0, -0.68, -0.78, -0.5); c.quadraticCurveTo(-0.4, -0.38, -0.06, -0.56); c.lineTo(0.08, -0.84); c.quadraticCurveTo(0.3, -0.92, 0.4, -0.66); c.quadraticCurveTo(0.7, -0.34, 1.2, -0.38); c.quadraticCurveTo(1.98, -0.36, 2.02, 0.42); c.closePath(); };
// ---------- C ----------
const STRUMPF = c => { c.beginPath(); c.moveTo(-0.86, 0.0); c.lineTo(-1.0, -1.34); c.quadraticCurveTo(-0.98, -1.54, -0.8, -1.54); c.lineTo(0.0, -1.54); c.quadraticCurveTo(0.18, -1.52, 0.16, -1.34); c.lineTo(0.12, -0.3); c.closePath(); };
const HALB = c => { c.beginPath(); c.moveTo(-1.02, 0.26); c.quadraticCurveTo(-1.16, -0.2, -1.02, -0.52); c.quadraticCurveTo(-0.6, -0.24, -0.1, -0.4); c.lineTo(0.12, -0.6); c.quadraticCurveTo(0.4, -0.38, 1.0, -0.36); c.quadraticCurveTo(1.82, -0.32, 1.8, 0.26); c.closePath(); };
const orange = (c, x, y, g, t, lw) => {
  fi(c, () => circ(c, x, y, g), "#ff9420", lw); fi(c, () => circ(c, x, y, g * 0.74), "#fff1c2"); c.save(); c.translate(x, y); c.rotate(dreh(t));
  for (let k = 0; k < 5; k++) { c.save(); c.rotate(k * TAU / 5); fi(c, () => { c.beginPath(); c.moveTo(g * 0.12, 0); c.lineTo(g * 0.58, -g * 0.27); c.quadraticCurveTo(g * 0.72, 0, g * 0.58, g * 0.27); c.closePath(); }, k ? "#ffab30" : "#ff6a1a"); c.restore(); } c.restore();
};
const BOMMEL = (c, x, y, g, a) => { c.beginPath(); for (let k = 0; k <= 9; k++) { const w = a + k * TAU / 9, m = w - TAU / 18; k ? c.quadraticCurveTo(x + Math.cos(m) * g * 1.32, y + Math.sin(m) * g * 1.32, x + Math.cos(w) * g, y + Math.sin(w) * g) : c.moveTo(x + Math.cos(w) * g, y + Math.sin(w) * g); } c.closePath(); };

// ---------- Spur ----------
// Zusammenhängende Stücke der Spur (Lücken durch Sprünge trennen)
const stuecke = (pts, r) => pts.reduce((l, p) => { const v = l.at(-1)?.at(-1); if (p.age > 0.5) return l; !v || v.id - p.id > 1 || Math.abs(v.x - p.x) > r * 2 ? l.push([p]) : l.at(-1).push(p); return l; }, []).filter(l => l.length > 1);
// Regenbogenband: hoehe(p) = Dicke, mitte(p) = Versatz nach oben; wird nach hinten schmal statt durchsichtig
function band(c, pts, r, dicke, welle) {
  c.save(); c.lineJoin = "round"; stuecke(pts, r).forEach(l => {
    const h = p => r * dicke * Math.sqrt(Math.max(0, 1 - p.age / 0.5)) * p.k, y = (p, u) => p.y - r * 0.1 - h(p) * u - welle(p) * r;
    const zug = (a, b) => { c.beginPath(); l.forEach(p => c.lineTo(p.x, y(p, b))); [...l].reverse().forEach(p => c.lineTo(p.x, y(p, a))); c.closePath(); };
    zug(0, 1); c.strokeStyle = "#fff"; c.lineWidth = r * 0.16; c.stroke(); BUNT.forEach((f, i) => fi(c, () => zug(1 - (i + 1) / 5, 1 - i / 5 + (i ? 0.03 : 0)), f)); }); c.restore();
}
const FUNKEL = (c, x, y, g) => { c.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? g * 0.34 : g; c.lineTo(x + Math.cos(k * TAU / 8) * q, y + Math.sin(k * TAU / 8) * q); } c.closePath(); };

export const varianten = [
  { idee: "Hoher Disco-Stiefel mit Regenbogenschwung",
    outline: s => [() => STIEFEL(s.c), () => PLATTE(s.c), () => STOPPER(s.c), () => circ(s.c, -0.58, 0.5, 0.37), () => circ(s.c, 1.08, 0.5, 0.37)],
    draw(s, t, lw) {
      const c = s.c, b = holpern(t), stiefel = () => STIEFEL(c); fi(c, () => STOPPER(c), "#ff3f56", lw * 0.85); c.save(); c.translate(0, b);
      fi(c, stiefel, grad(c, -1.4, 0.3, "#ffffff", "#e6e3f4"), lw);
      clip(c, stiefel, () => { BUNT.forEach((f, i) => strich(c, f, 0.155, () => { c.moveTo(-1.2, -0.98 + i * 0.15); c.bezierCurveTo(-0.3, -1.02 + i * 0.15, -0.1, -0.24 + i * 0.13, 1.5, -0.26 + i * 0.13); })); strich(c, INK, 0.36, () => { c.moveTo(-1.2, -1.32); c.lineTo(0.2, -1.24); }); strich(c, "#ff3f56", 0.24, () => { c.moveTo(-1.2, -1.34); c.lineTo(0.2, -1.26); }); fi(c, () => { c.beginPath(); c.ellipse(1.76, 0.2, 0.5, 0.62, 0, 0, TAU); }, "#3aa3ff", lw * 0.6); });
      strich(c, "#5b4bd0", 0.1, () => { [[-0.1, -0.98], [-0.06, -0.74], [0.12, -0.52], [0.42, -0.4]].forEach(([x, y], i) => { c.moveTo(x - 0.1, y - 0.02 + i * 0.02); c.lineTo(x + 0.18, y - 0.08 + i * 0.02); }); });
      stiefel(); stroke(c, lw); c.restore(); fi(c, () => PLATTE(c), "#5b4bd0", lw * 0.85);
      rolle(c, -0.58, 0.5, 0.37, t, lw * 0.9, "#ffcf33", "#ff7a2b"); rolle(c, 1.08, 0.5, 0.37, t, lw * 0.9, "#ffcf33", "#ff7a2b");
    },
    spur(c, pts, r) { band(c, pts, r, 0.85, () => 0); } },

  { idee: "Straßenkreuzer mit Heckflosse, Riesenrollen",
    outline: s => [() => KREUZER(s.c), () => circ(s.c, -0.66, 0.42, 0.44), () => circ(s.c, 1.16, 0.42, 0.44)],
    draw(s, t, lw) {
      const c = s.c, b = holpern(t), auto = () => KREUZER(c); c.save(); c.translate(0, b); fi(c, auto, grad(c, -0.8, 0.45, "#36d6cf", "#0f9fb4"), lw);
      clip(c, auto, () => { ["#ff3f56", "#ff9a24", "#ffe04a"].forEach((f, i) => strich(c, f, 0.135, () => { c.moveTo(-1.5, -0.2 + i * 0.125); c.quadraticCurveTo(0.2, 0.06 + i * 0.125, 2.2, -0.12 + i * 0.125); })); strich(c, "rgba(255,255,255,.85)", 0.09, () => { c.moveTo(0.66, -0.28); c.quadraticCurveTo(0.95, -0.24, 1.24, -0.25); }); });
      auto(); stroke(c, lw); strich(c, "#fff", 0.1, () => { [[0.14, -0.58], [0.34, -0.42]].forEach(([x, y]) => { c.moveTo(x - 0.12, y); c.lineTo(x + 0.12, y - 0.14); }); });
      fi(c, () => { c.beginPath(); c.ellipse(1.88, 0.02, 0.14, 0.18, -0.2, 0, TAU); }, "#fff6b8", lw * 0.65); fi(c, () => circ(c, -1.24, -0.3, 0.09), "#ff3f56", lw * 0.5); c.restore();
      // Radkästen, dann die Rollen mit Weißwand
      [-0.66, 1.16].forEach(x => { fi(c, () => { c.beginPath(); c.arc(x, 0.42, 0.53, Math.PI, 0); c.closePath(); }, INK); fi(c, () => circ(c, x, 0.42, 0.43), "#ff4f9a", lw * 0.9); fi(c, () => circ(c, x, 0.42, 0.3), "#fff"); c.save(); c.translate(x, 0.42); c.rotate(dreh(t)); fi(c, () => { c.beginPath(); for (let k = 0; k < 10; k++) { const w = k * TAU / 10, q = k % 2 ? 0.12 : 0.26; c.lineTo(Math.cos(w) * q, Math.sin(w) * q); } c.closePath(); }, "#5b4bd0"); c.restore(); });
      fi(c, () => { c.beginPath(); c.roundRect(-0.12, 0.36, 0.72, 0.2, 0.09); }, "#e8ecf8", lw * 0.7);
    },
    // Wellenband mit Funkeln
    spur(c, pts, r, t) { band(c, pts, r, 0.62, p => 0.16 * (1 + Math.sin(p.id * 0.5)) * Math.min(1, p.age * 8)); void t; pts.forEach(p => { if (p.id % 7 || p.age > 0.42) return; const g = r * 0.3 * Math.sin(p.age / 0.42 * Math.PI) * p.k; fi(c, () => FUNKEL(c, p.x, p.y - r * (1.05 + (p.id % 3) * 0.12), g), "#fff"); }); } },

  { idee: "Ringelstrumpf, Bommel und Orangenrollen",
    outline: s => [() => STRUMPF(s.c), () => HALB(s.c), () => circ(s.c, -0.58, 0.5, 0.36), () => circ(s.c, 1.08, 0.5, 0.36)],
    draw(s, t, lw) {
      const c = s.c, b = holpern(t), T = t ?? 0, strumpf = () => STRUMPF(c), halb = () => HALB(c), bx = 0.44 + 0.05 * Math.sin(T * 7 + 1), by = -0.62 - 0.08 * Math.abs(Math.sin(T * 7)); rand(c, lw, () => BOMMEL(c, bx, by, 0.25, 0.3));
      c.save(); c.translate(0, b); fi(c, strumpf, "#fff", lw); clip(c, strumpf, () => { BUNT.forEach((f, i) => { c.fillStyle = f; c.fillRect(-1.2, -1.3 + i * 0.17, 1.5, 0.172); }); c.fillStyle = "rgba(10,18,48,.16)"; c.fillRect(-1.1, -1.6, 0.3, 1.6); }); strumpf(); stroke(c, lw);
      fi(c, halb, grad(c, -0.5, 0.3, "#8a6bff", "#5a3bd8"), lw); clip(c, halb, () => { fi(c, () => { c.beginPath(); c.ellipse(1.82, 0.22, 0.56, 0.56, 0, 0, TAU); }, "#ff5fa8", lw * 0.6); strich(c, "#ffe04a", 0.14, () => { c.moveTo(-1.2, -0.1); c.quadraticCurveTo(-0.3, 0.3, 0.8, -0.4); }); strich(c, "rgba(255,255,255,.6)", 0.08, () => { c.moveTo(0.9, -0.22); c.lineTo(1.12, -0.2); }); }); halb(); stroke(c, lw);
      fi(c, () => BOMMEL(c, bx, by, 0.25, 0.3), "#ff5fa8", lw * 0.75); fi(c, () => circ(c, bx - 0.09, by - 0.09, 0.07), "#ffd0e4"); c.restore();
      fi(c, () => { c.beginPath(); c.roundRect(-1.06, 0.14, 2.94, 0.2, 0.1); }, "#ffe04a", lw * 0.8); fi(c, () => { c.beginPath(); c.roundRect(1.66, 0.22, 0.38, 0.34, 0.12); }, "#ff5fa8", lw * 0.75);
      orange(c, -0.58, 0.5, 0.35, t, lw * 0.9); orange(c, 1.08, 0.5, 0.35, t, lw * 0.9);
    },
    // Kleine Regenbögen, die hinter dem Schuh aus dem Boden wachsen
    spur(c, pts, r) { c.save(); pts.forEach(p => { if (p.id % 8 || p.age > 0.5) return; const g = r * 0.98 * Math.min(1, p.age * 9) * Math.min(1, (0.5 - p.age) * 6) * p.k; if (g < 1) return; const bogen = (q, w, f) => strich(c, f, w, () => c.arc(p.x, p.y, q, Math.PI, TAU)); c.lineCap = "butt"; bogen(g * 0.67, g * 0.78, "#fff"); BUNT.forEach((f, i) => bogen(g * (0.93 - i * 0.13), g * 0.137, f)); }); c.restore(); } },
];
