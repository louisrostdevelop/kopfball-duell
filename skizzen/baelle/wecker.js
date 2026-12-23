// Ball "Wecker": schläft mit Zipfelmütze, Zeiger rasen beim Drehen; Treffer: er schreckt auf, Mütze hoch, Glocken klingeln
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, PI = Math.PI, GOLD = "#ffc42e", ROT = "#f0323f", TUERKIS = "#25cdbf", BLAU = "#4a63e6";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const klemm = x => Math.max(0, Math.min(1, x)), weich = x => { x = klemm(x); return x * x * (3 - 2 * x); };
const form = (c, fn, col, lw = 0.055) => { c.beginPath(); fn(); if (lw) stroke(c, lw * 2); c.fillStyle = col; c.fill(); };
const ell = (c, x, y, a, b, w = 0) => { c.moveTo(x + Math.cos(w) * a, y + Math.sin(w) * a); c.ellipse(x, y, a, b, w, 0, TAU); };
const bei = (c, x, y, w, fn) => { c.save(); c.translate(x, y); c.rotate(w); fn(); c.restore(); };

/** Klingeln: rüttelt 0.5 s lang und klingt aus */
const klang = s => (s.hit >= 0 && s.hit < 0.5 ? 1 - s.hit / 0.5 : 0);
const ruettel = (s, i = 0) => Math.sin(s.hit * 64 + i * PI) * klang(s);
const wach = s => Math.min(1, klang(s) * 4);
const tempo = s => weich((Math.hypot(s.vx || 0, s.vy || 0) - 60) / 220);
const neig = s => 0.22 * Math.sin(s.a) + 0.07 * ruettel(s);

// ---------- Anbauten: Pfad-Funktionen für Umriss und Füllung ----------
const GW = 0.92, kuppel = c => { c.moveTo(-0.37, 0.08); c.bezierCurveTo(-0.38, -0.36, 0.38, -0.36, 0.37, 0.08); c.closePath(); };
const anGlocke = (c, s, d, fn) => { c.save(); c.rotate(d * GW + 0.08 * ruettel(s, d > 0 ? 1 : 0)); c.translate(0, -1.03 - 0.03 * Math.abs(ruettel(s))); fn(); c.restore(); };
const anFuss = (c, s, d, fn) => { c.save(); c.rotate(-d * 0.5); c.translate(0, -0.05 * Math.max(0, d * ruettel(s))); fn(); c.restore(); };
const fuss = c => c.roundRect(-0.14, 0.8, 0.28, 0.47, 0.13);
/** Aufziehschraube: Flügel klappen beim Drehen */
const fluegel = (c, s) => { const h = 0.09 + 0.1 * Math.abs(Math.cos(s.a * 1.5 + 0.4)); for (const d of [-1, 1]) ell(c, 1.2, 0.2 + d * h * 0.9, 0.12, h); };
/** Mütze sitzt oben, beim Treffer fliegt sie hoch und kippt */
const anMuetze = (c, s, fn) => { const u = klang(s) ? Math.sin(PI * weich(s.hit / 0.5)) : 0; bei(c, -0.06 * u, -0.9 - 0.36 * u, -0.1 - 0.3 * u, fn); };
const zipfel = (c, s) => { const z = 0.03 * Math.sin(s.t * 2.2); c.moveTo(-0.44, 0.04); c.bezierCurveTo(-0.42, -0.3, -0.16, -0.52, 0.14, -0.5); c.bezierCurveTo(0.42, -0.48, 0.62, -0.32, 0.68, -0.1 + z); c.lineTo(0.5, -0.06 + z); c.quadraticCurveTo(0.42, -0.2, 0.32, -0.2); c.quadraticCurveTo(0.4, -0.08, 0.44, 0.04); c.closePath(); };
const bommel = (c, s) => ell(c, 0.62, -0.02 + 0.03 * Math.sin(s.t * 2.2), 0.14, 0.14);
const bund = c => { c.moveTo(-0.46, 0.05); c.quadraticCurveTo(0, -0.13, 0.46, 0.05); };

/** Zeiger von der Mitte nach oben: n Länge, b Breite */
const zeiger = (c, w, n, b) => bei(c, 0, 0.17, w, () => form(c, () => { c.moveTo(-b * 0.6, 0.05); c.lineTo(-b, -n * 0.55); c.lineTo(0, -n); c.lineTo(b, -n * 0.55); c.lineTo(b * 0.6, 0.05); c.closePath(); }, BLAU, 0.04));
function auge(c, x, y, w, halb) {
  if (Math.max(w, halb) < 0.15) { c.beginPath(); c.arc(x, y - 0.03, 0.17, 0.15, PI - 0.15); stroke(c, 0.13); return; }
  const q = 0.18 * (1 + 0.3 * w), pu = q * (0.75 - 0.3 * w); c.save(); form(c, () => ell(c, x, y, q, q), "#fff"); c.clip(); circ(c, x, y + 0.02, pu); c.fillStyle = INK; c.fill(); circ(c, x - pu * 0.35, y - pu * 0.3, pu * 0.36); c.fillStyle = "#fff"; c.fill();
  if (w < 0.5) form(c, () => c.rect(x - 0.3, y - 0.33, 0.6, 0.33), "#ffc78f", 0.035); c.restore();
}
function gesicht(c, s) {
  const w = wach(s), k = tempo(s);
  c.beginPath(); for (let i = 0; i < 4; i++) { const x = Math.sin(i * PI / 2), y = -Math.cos(i * PI / 2); c.moveTo(x * 0.69, y * 0.69); c.lineTo(x * 0.57, y * (i === 2 ? 0.65 : 0.57)); } stroke(c, 0.13);
  c.beginPath(); for (const d of [-1, 1]) ell(c, d * 0.44, 0.17, 0.11, 0.075); c.fillStyle = "#ffa899"; c.fill();
  zeiger(c, 2.0 + s.a * 1.3, 0.27, 0.085); zeiger(c, -1.9 + s.a * 4, 0.37, 0.075);
  for (const d of [-1, 1]) auge(c, d * 0.29, -0.17, w, k * 0.55);
  form(c, () => ell(c, 0, 0.17, 0.095, 0.085), ROT, 0.035);
  if (w > 0.3) { form(c, () => ell(c, 0, 0.45, 0.17, 0.13), "#8c1230", 0.045); form(c, () => ell(c, 0, 0.52, 0.09, 0.045), "#ff7a8c", 0); }
  else { c.beginPath(); c.arc(-0.04, 0.4, 0.1, 0.2, PI - 0.2); stroke(c, 0.08); }
  if (!w && k < 0.5) { const q = 0.13 + 0.1 * (0.5 - 0.5 * Math.cos(s.t * 2.2)); form(c, () => ell(c, 0.17 + q, 0.17 + q * 0.6, q, q), "#a5e2ff", 0.045); circ(c, 0.17 + q * 0.7, 0.17 + q * 0.25, q * 0.24); c.fillStyle = "#fff"; c.fill(); }
}
/** Klingelbogen um (x,y) in Richtung w, Abstand d */
const bogen = (c, x, y, w, d, z, col) => { c.lineCap = "round"; c.beginPath(); c.arc(x, y, d, w - 0.55, w + 0.55); c.lineWidth = z * 2.1; c.strokeStyle = INK; c.stroke(); c.lineWidth = z * 1.15; c.strokeStyle = col; c.stroke(); };
function zeigerlein(c, x, y, z, rot, col) { bei(c, x, y, rot, () => { c.scale(z, z); c.lineJoin = "round"; c.beginPath(); c.moveTo(0, -1); c.lineTo(0.4, -0.25); c.lineTo(0.16, -0.25); c.lineTo(0.16, 0.4); c.arc(0, 0.62, 0.27, -0.9, PI + 0.9); c.lineTo(-0.16, -0.25); c.lineTo(-0.4, -0.25); c.closePath(); c.lineWidth = 0.62; c.strokeStyle = "#fff"; c.stroke(); stroke(c, 0.3); c.fillStyle = col; c.fill(); }); }

const WECKER = {
  idee: "Schläft mit Zipfelmütze, Treffer weckt ihn", shade: false,
  path(c, r, s) {
    c.save(); c.scale(r, r); c.rotate(neig(s)); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU); c.rect(0.95, 0.12, 0.2, 0.16); fluegel(c, s);
    for (const d of [-1, 1]) { anGlocke(c, s, d, () => { kuppel(c); ell(c, 0, -0.28, 0.08, 0.07); }); anFuss(c, s, d, () => fuss(c)); }
    anMuetze(c, s, () => { zipfel(c, s); bommel(c, s); c.roundRect(-0.52, -0.1, 1.04, 0.24, 0.1); }); c.restore();
  },
  draw(c, r, s) {
    c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; c.save(); c.rotate(neig(s));
    form(c, () => fluegel(c, s), TUERKIS); form(c, () => c.roundRect(0.9, 0.12, 0.36, 0.16, 0.07), "#7ff0e2", 0.045);
    for (const d of [-1, 1]) {
      anFuss(c, s, d, () => form(c, () => fuss(c), GOLD));
      anGlocke(c, s, d, () => { form(c, () => ell(c, 0, -0.28, 0.07, 0.06), "#e09a10"); form(c, () => kuppel(c), GOLD); c.beginPath(); ell(c, -0.14, -0.08, 0.06, 0.1, 0.6); c.fillStyle = "#fff3b8"; c.fill(); });
    }
    // Klöppel zwischen den Glocken, sichtbar wenn die Mütze fliegt
    c.save(); c.rotate(0.3 * ruettel(s)); form(c, () => c.rect(-0.04, -1.16, 0.08, 0.3), "#8fa3c8", 0.045); form(c, () => ell(c, 0, -1.16, 0.12, 0.09), "#e6eefb", 0.045); c.restore();
    const g = c.createLinearGradient(-0.7, -0.8, 0.6, 0.9); g.addColorStop(0, "#ff6a5e"); g.addColorStop(0.45, ROT); g.addColorStop(1, "#b5122f");
    form(c, () => ell(c, 0, 0, 1, 1), g); form(c, () => ell(c, 0, 0, 0.79, 0.79), "#fff6e0");
    c.save(); c.rotate(s.a); c.beginPath(); for (let i = 0; i < 6; i++) { const q = i * TAU / 6; ell(c, Math.cos(q) * 0.895, Math.sin(q) * 0.895, 0.055, 0.055); } c.fillStyle = "#ffd98a"; c.fill(); c.restore();
    gesicht(c, s);
    anMuetze(c, s, () => {
      form(c, () => zipfel(c, s), BLAU); c.save(); c.clip(); c.beginPath(); for (const x of [-0.3, 0.02, 0.34]) { c.moveTo(x - 0.02, 0.1); c.quadraticCurveTo(x, -0.3, x + 0.22, -0.6); } c.lineWidth = 0.13; c.strokeStyle = "#8fd0ff"; c.stroke(); c.restore();
      c.beginPath(); bund(c); stroke(c, 0.29); c.lineWidth = 0.18; c.strokeStyle = "#b9dcff"; c.stroke(); c.save(); c.translate(-0.02, -0.03); c.beginPath(); bund(c); c.lineWidth = 0.08; c.strokeStyle = "#fff"; c.stroke(); c.restore();
      form(c, () => bommel(c, s), "#b9dcff"); circ(c, 0.59, -0.05, 0.08); c.fillStyle = "#fff"; c.fill();
    });
    c.restore(); c.beginPath(); c.arc(0, 0, 0.895, PI * 1.0, PI * 1.2); c.lineWidth = 0.08; c.strokeStyle = "rgba(255,255,255,.9)"; c.stroke(); c.restore();
  },
  over(c, r, s) {
    const k = klang(s); if (!k) return; c.save(); c.scale(r, r); c.rotate(neig(s));
    for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (s.hit * 5 + i * 0.5) % 1, z = 0.055 * Math.min(1, k * 3, Math.sin(PI * (0.08 + 0.9 * u)) * 1.7); if (z > 0.012) bogen(c, d * Math.sin(GW), -Math.cos(GW), -PI / 2 + d * (GW + 0.25), 0.46 + u * 0.2, z, "#ffe14d"); }
    c.restore();
  },
  trail(c, pts, r) {
    pts.forEach((p, j) => {
      const u = p.age / DAUER, n = p.id / 3; if (p.id % 3 || u >= 1 || p.k < 0.02) return; c.save(); c.globalAlpha *= klemm(p.k * (1 - u) * 2.4);
      if (n % 2) zeigerlein(c, p.x, p.y + (hash(n * 3.3) - 0.5) * r * 1.4, r * 0.46 * (1 - 0.35 * u), n * 2.1 + u * 8, n % 4 === 1 ? ROT : "#5b78ff");
      else { const v = pts[Math.min(pts.length - 1, j + 1)], w = v === p ? PI : Math.atan2(v.y - p.y, v.x - p.x); bogen(c, p.x - Math.cos(w) * r * 0.6, p.y - Math.sin(w) * r * 0.6, w, r * (0.95 - 0.4 * u), r * 0.12 * (1 - 0.4 * u), "#ffe14d"); }
      c.restore();
    });
  },
};

export const varianten = [WECKER];
