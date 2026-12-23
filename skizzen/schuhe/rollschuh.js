// Rollschuh: weißer Disco-Stiefel mit Regenbogenschwung auf großen Orangenscheiben-Rollen. Spur: Regenbogenband mit Funkeln
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const fi = (c, form, farbe, w) => { form(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, form, fn) => { c.save(); form(); c.clip(); fn(); c.restore(); };
const grad = (c, y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((x, i) => g.addColorStop(i / (f.length - 1), x)); return g; };
const strich = (c, farbe, w, form) => { c.beginPath(); form(); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
// Sticker-Rand für bewegte Teile (outline() kennt die Zeit nicht), immer vor allem anderen zeichnen
const rand = (c, lw, ...formen) => formen.forEach(f => { f(); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); });

const BUNT = ["#ff3f56", "#ffb01f", "#2fcf76", "#2f9bff"], LILA = "#7a52f0", ROLLEN = [-0.56, 1.1], RG = 0.45;
const STIEFEL = c => { c.beginPath(); c.moveTo(-0.98, 0.1); c.quadraticCurveTo(-1.16, -0.3, -0.92, -0.62); c.lineTo(-1.0, -1.2); c.quadraticCurveTo(-1.0, -1.44, -0.76, -1.44); c.lineTo(-0.1, -1.44); c.quadraticCurveTo(0.12, -1.42, 0.12, -1.2); c.lineTo(0.16, -0.86); c.quadraticCurveTo(0.4, -0.62, 1.0, -0.62); c.bezierCurveTo(1.66, -0.62, 1.94, -0.3, 1.86, 0.1); c.closePath(); };
const CHASSIS = c => { c.beginPath(); c.roundRect(-1.1, -0.06, 3.0, 0.3, 0.13); };
const HALTER = c => { c.beginPath(); c.moveTo(1.72, 0.02); c.lineTo(2.0, 0.02); c.lineTo(2.08, 0.4); c.lineTo(1.88, 0.4); c.closePath(); };
const PUFFER = c => circ(c, 1.99, 0.42, 0.24);
const BOMMEL = (c, x, y, g, a) => { c.beginPath(); for (let k = 0; k <= 9; k++) { const w = a + k * TAU / 9, m = w - TAU / 18; k ? c.quadraticCurveTo(x + Math.cos(m) * g * 1.32, y + Math.sin(m) * g * 1.32, x + Math.cos(w) * g, y + Math.sin(w) * g) : c.moveTo(x + Math.cos(w) * g, y + Math.sin(w) * g); } c.closePath(); };
const FUNKEL = (c, x, y, g) => { c.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? g * 0.34 : g; c.lineTo(x + Math.cos(k * TAU / 8) * q, y + Math.sin(k * TAU / 8) * q); } c.closePath(); };

// Orangenscheibe: fünf Schnitze, einer dunkler, damit man das Drehen sieht
function rolle(c, x, t, lw) {
  const g = RG, y = 0.42; fi(c, () => circ(c, x, y, g), "#ff8a1a", lw); fi(c, () => circ(c, x, y, g * 0.74), "#fff3cc"); c.save(); c.translate(x, y); c.rotate((t ?? 0.12) * 7);
  [1, 0].forEach(art => fi(c, () => { c.beginPath(); for (let k = art ? 1 : 0; k < (art ? 5 : 1); k++) { const w = k * TAU / 5, p = (q, d) => [Math.cos(w + d) * q * g, Math.sin(w + d) * q * g]; c.moveTo(...p(0.13, 0)); c.lineTo(...p(0.64, -0.46)); c.quadraticCurveTo(...p(0.76, 0), ...p(0.64, 0.46)); c.closePath(); } }, art ? "#ffa62b" : "#ff5a1f"));
  c.restore(); strich(c, "rgba(255,255,255,.8)", 0.08, () => c.arc(x, y, g * 0.82, -2.6, -1.8));
}

export const varianten = [
  { idee: "Disco-Rollschuh mit Regenbogenschwung und Orangenrollen",
    outline: s => [() => STIEFEL(s.c), () => CHASSIS(s.c), () => HALTER(s.c), () => PUFFER(s.c), ...ROLLEN.map(x => () => circ(s.c, x, 0.42, RG))],
    draw(s, t, lw) {
      const c = s.c, T = t ?? 0.4, stiefel = () => STIEFEL(c), hops = Math.abs(Math.sin(T * 7)), bx = 0.44 + 0.05 * Math.sin(T * 7 + 1), by = -0.9 - 0.09 * hops, bommel = () => BOMMEL(c, bx, by, 0.22, 0.3 + 0.2 * Math.sin(T * 7));
      rand(c, lw, bommel); fi(c, () => HALTER(c), "#c9d2ea", lw * 0.8); fi(c, () => PUFFER(c), "#ff3f56", lw * 0.8); fi(c, () => circ(c, 1.93, 0.35, 0.06), "#ffd0d4");
      // Der Stiefel federt leicht auf dem Fahrgestell
      c.save(); c.translate(0, t === undefined ? 0 : 0.025 * Math.sin(t * 14)); fi(c, stiefel, grad(c, -1.4, 0.1, "#ffffff", "#dcdcf2"), lw);
      clip(c, stiefel, () => {
        BUNT.forEach((f, i) => strich(c, f, 0.17, () => { c.moveTo(-1.3, -0.72 + i * 0.16); c.bezierCurveTo(-0.5, -0.8 + i * 0.16, 0.1, -0.3 + i * 0.13, 1.6, -0.36 + i * 0.13); }));
        fi(c, () => { c.beginPath(); c.ellipse(1.84, 0.14, 0.86, 0.82, 0, 0, TAU); }, "#2f7bff", lw * 0.65); strich(c, "#fff", 0.1, () => { c.moveTo(1.28, -0.24); c.quadraticCurveTo(1.36, -0.38, 1.5, -0.42); });
        // Lila Lasche mit weißen Senkeln
        fi(c, () => { c.beginPath(); c.moveTo(-0.32, -1.6); c.lineTo(-0.28, -0.86); c.quadraticCurveTo(0.0, -0.44, 0.84, -0.42); c.lineTo(1.0, -0.9); c.lineTo(0.4, -1.6); c.closePath(); }, LILA, lw * 0.5);
        strich(c, "#fff", 0.12, () => [[-0.16, -0.98, 0.02, -1.04], [0.0, -0.66, 0.2, -0.8]].forEach(([a, b, d, e]) => { c.moveTo(a, b); c.lineTo(d, e); }));
        strich(c, INK, 0.4, () => { c.moveTo(-1.2, -1.36); c.lineTo(0.3, -1.36); }); strich(c, LILA, 0.27, () => { c.moveTo(-1.2, -1.38); c.lineTo(0.3, -1.38); });
      });
      stiefel(); stroke(c, lw);
      // Schleife mit Bommel, wippt nach
      [[INK, 0.24], ["#fff", 0.11]].forEach(([f, w]) => strich(c, f, w, () => { c.moveTo(0.2, -0.82); c.quadraticCurveTo(0.34, -0.8, bx, by); })); fi(c, bommel, "#ff5fa8", lw * 0.75); fi(c, () => circ(c, bx - 0.08, by - 0.08, 0.065), "#ffd8e8"); c.restore();
      // Rollen, davor die Achshalter aus Chrom
      ROLLEN.forEach(x => rolle(c, x, t, lw * 0.85)); [[INK, 0.25], ["#e3eafa", 0.12]].forEach(([f, w]) => strich(c, f, w, () => ROLLEN.forEach(x => { c.moveTo(x, 0.14); c.lineTo(x, 0.42); }))); fi(c, () => CHASSIS(c), LILA, lw * 0.85); strich(c, "#c9b5ff", 0.08, () => { c.moveTo(-0.9, 0.04); c.lineTo(1.1, 0.04); });
      // Disco-Funkeln: drei Sterne blitzen nacheinander auf
      [[-0.66, -0.98, 0.26], [1.62, -0.2, 0.22], [0.27, 0.09, 0.2]].forEach(([x, y, g], i) => { const u = (T * 0.9 + 0.1 + i / 3) % 1; if (u < 0.45) fi(c, () => FUNKEL(c, x, y, g * Math.sin(u / 0.45 * Math.PI)), i ? "#fff" : "#ffd23f"); });
    },
    // Regenbogenband, wird nach hinten schmal; Lücken durch Sprünge trennen es in Stücke
    spur(c, pts, r) {
      const teile = []; pts.forEach(p => { const l = teile.at(-1), v = l?.at(-1); if (p.age > 0.5) return; !v || v.id - p.id > 1 || Math.abs(v.x - p.x) > r * 2 ? teile.push([p]) : l.push(p); });
      c.save(); c.lineJoin = "round"; teile.filter(l => l.length > 1).forEach(l => {
        const y = (p, u) => p.y - r * (0.1 + 0.85 * u * Math.sqrt(1 - p.age / 0.5) * p.k), zug = (a, b) => { c.beginPath(); l.forEach(p => c.lineTo(p.x, y(p, b))); for (let i = l.length; i--;) c.lineTo(l[i].x, y(l[i], a)); c.closePath(); };
        zug(0, 1); c.strokeStyle = "#fff"; c.lineWidth = r * 0.16; c.stroke(); BUNT.forEach((f, i) => fi(c, () => zug(0, 1 - i / 4), f));
      });
      pts.forEach(p => { if (p.id % 6 || p.age > 0.44) return; const f = () => FUNKEL(c, p.x, p.y - r * (0.95 + (p.id / 6 % 3) * 0.22), r * 0.42 * Math.sin(p.age / 0.44 * Math.PI) * p.k); f(); stroke(c, r * 0.12); fi(c, f, p.id % 4 ? "#fff" : "#ffe04a"); }); c.restore();
    } },
];
