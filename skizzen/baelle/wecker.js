// Ball "Wecker": schläft mit Zipfelmütze und Schnarchblase, Zeiger rasen beim Drehen; Treffer: er schreckt auf, Zeiger und Mütze hoch, Glocken klingeln
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, MASS = 0.87, PI = Math.PI, GOLD = "#ffc42e", ROT = "#f0323f", MESSING = "#e8a317", BLAU = "#4a63e6";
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
const neig = s => 0.18 * Math.sin(s.a) + 0.07 * ruettel(s);

// ---------- Anbauten: Pfad-Funktionen für Umriss und Füllung ----------
const GW = 0.86, kuppel = c => { c.moveTo(-0.4, 0.08); c.bezierCurveTo(-0.41, -0.4, 0.41, -0.4, 0.4, 0.08); c.closePath(); };
const anGlocke = (c, s, d, fn) => { c.save(); c.rotate(d * GW + 0.08 * ruettel(s, d > 0 ? 1 : 0)); c.translate(0, -1.03 - 0.03 * Math.abs(ruettel(s))); fn(); c.restore(); };
const anFuss = (c, s, d, fn) => { c.save(); c.rotate(-d * 0.5); c.translate(0, -0.05 * Math.max(0, d * ruettel(s))); fn(); c.restore(); };
const fuss = c => c.roundRect(-0.14, 0.8, 0.28, 0.47, 0.13);
/** Aufziehschlüssel: zwei runde Flügel mit Loch, klappen beim Drehen */
const fluegel = (c, s, z = 1) => { const h = 0.13 + 0.06 * Math.abs(Math.cos(s.a * 1.5 + 0.4)); for (const d of [-1, 1]) ell(c, 1.3, 0.2 + d * (h + 0.02), 0.145 * z, h * z); };
/** Mütze: klein und schräg zwischen den Glocken, der Zipfel schwingt nach; beim Treffer fliegt sie hoch */
const pendel = s => 0.17 * Math.sin(s.t * 2.6) + 0.12 * ruettel(s);
const anMuetze = (c, s, fn) => { const u = klang(s) ? Math.sin(PI * weich(s.hit / 0.5)) : 0; bei(c, -0.03, -0.93 - 0.14 * u, -0.14 - 0.3 * u, fn); };
const spitze = s => { const z = pendel(s); return [0.3 + z, -0.4 + 0.5 * Math.max(0, z) - 0.1 * Math.min(0, z)]; };
const zipfel = (c, s) => { const [x, y] = spitze(s); c.moveTo(-0.33, 0.04); c.bezierCurveTo(-0.32, -0.3, -0.12, -0.52, x, y - 0.07); c.lineTo(x, y + 0.07); c.quadraticCurveTo(0.24, -0.2, 0.33, 0.04); c.closePath(); };
const bommel = (c, s) => ell(c, ...spitze(s), 0.13, 0.13);
const bund = c => { c.moveTo(-0.32, 0.05); c.quadraticCurveTo(0, -0.05, 0.32, 0.05); };

/** Uhrzeiger von der Nabe aus: n Länge, b halbe Breite, Pfeilspitze */
const NABE = 0.08, zeiger = (c, w, n, b) => bei(c, 0, NABE, w, () => { c.beginPath(); c.moveTo(-b * 0.7, 0.03); c.lineTo(-b, 0.13 - n); c.lineTo(-b * 2.1, 0.13 - n); c.lineTo(0, -n); c.lineTo(b * 2.1, 0.13 - n); c.lineTo(b, 0.13 - n); c.lineTo(b * 0.7, 0.03); c.closePath(); c.fillStyle = "#1c2660"; c.fill(); stroke(c, 0.025); });
function auge(c, d, w, halb) {
  const x = d * (0.32 - 0.05 * w), y = -0.2 - 0.13 * w;
  if (Math.max(w, halb) < 0.15) { c.beginPath(); c.arc(x, y - 0.03, 0.165, 0.15, PI - 0.15); stroke(c, 0.12); return; }
  const q = 0.18 * (1 + 0.2 * w), pu = q * (0.75 - 0.25 * w); c.save(); form(c, () => ell(c, x, y, q, q), "#fff"); c.clip(); circ(c, x, y + 0.02, pu); c.fillStyle = INK; c.fill(); circ(c, x - pu * 0.35, y - pu * 0.3, pu * 0.36); c.fillStyle = "#fff"; c.fill();
  if (w < 0.5) form(c, () => c.rect(x - 0.3, y - 0.33, 0.6, 0.33), "#ffc78f", 0.035); c.restore();
}
function gesicht(c, s) {
  const w = wach(s), k = tempo(s), u = (s.t / 2.6 + 0.2) % 1, platz = u > 0.88 ? (u - 0.88) / 0.12 : 0;
  for (let i = 0; i < 4; i++) bei(c, 0, 0, i * PI / 2, () => { c.beginPath(); c.moveTo(0, -0.7); c.lineTo(0, -0.6); stroke(c, 0.1); });
  c.beginPath(); for (const d of [-1, 1]) ell(c, d * 0.47, 0.27, 0.12, 0.085); c.fillStyle = "#ffb3a6"; c.fill();
  // schlafend neun Uhr, beim Rollen rast der lange Zeiger, wach reißt er beide hoch wie Arme
  const lauf = Math.atan2(Math.sin(s.a * 2), Math.cos(s.a * 2)) * k * (1 - w), r = 0.12 * ruettel(s);
  zeiger(c, -PI / 2 + w * 0.3 + r, 0.4 + 0.12 * w, 0.05); zeiger(c, w * 1.27 + lauf + r + 0.03 * Math.sin(s.t * 5.2) * (1 - w), 0.63, 0.034);
  for (const d of [-1, 1]) auge(c, d, w, Math.max(k * 0.55, platz ? 0.5 : 0));
  if (w > 0.3) { form(c, () => ell(c, 0, 0.42, 0.17, 0.14), "#8c1230", 0.045); form(c, () => ell(c, 0, 0.49, 0.09, 0.045), "#ff7a8c", 0); }
  else { c.beginPath(); c.arc(-0.08, 0.34, 0.1, 0.2, PI - 0.2); stroke(c, 0.07); }
  if (w <= 0.3 && k < 0.5) { // Schnarchblase seitlich an der Nase: wächst und platzt
    const q = 0.11 + 0.16 * weich(u / 0.88), x = 0.09 + q * 0.92, y = NABE + 0.06 + q * 0.5;
    if (!platz) { form(c, () => ell(c, x, y, q, q), "#8fd8ff", 0.045); circ(c, x - q * 0.35, y - q * 0.38, q * 0.27); c.fillStyle = "#fff"; c.fill(); }
    else { c.beginPath(); for (let i = 0; i < 6; i++) { const e = i * TAU / 6 + 0.3, f = 0.2 + 0.1 * platz; c.moveTo(x + Math.cos(e) * f, y + Math.sin(e) * f); c.lineTo(x + Math.cos(e) * (f + 0.09), y + Math.sin(e) * (f + 0.09)); } stroke(c, 0.12); c.lineWidth = 0.06; c.strokeStyle = "#8fd8ff"; c.stroke(); }
  }
  form(c, () => ell(c, 0, NABE, 0.095, 0.09), GOLD, 0.045);
}
/** Klingelbogen um (x,y) in Richtung w, Abstand d */
const bogen = (c, x, y, w, d, z, col) => { c.lineCap = "round"; c.beginPath(); c.arc(x, y, d, w - 0.55, w + 0.55); c.lineWidth = z * 2.1; c.strokeStyle = INK; c.stroke(); c.lineWidth = z * 1.15; c.strokeStyle = col; c.stroke(); };
/** Glöckchen für die Spur */
const gloeckchen = (c, x, y, z, rot) => bei(c, x, y, rot, () => {
  c.scale(z, z); c.lineJoin = "round"; const p = () => { c.beginPath(); ell(c, 0, 0.62, 0.24, 0.24); c.moveTo(-0.85, 0.55); c.quadraticCurveTo(-0.55, 0.3, -0.55, -0.2); c.bezierCurveTo(-0.5, -1.05, 0.5, -1.05, 0.55, -0.2); c.quadraticCurveTo(0.55, 0.3, 0.85, 0.55); c.closePath(); };
  p(); c.lineWidth = 0.7; c.strokeStyle = "#fff"; c.stroke(); stroke(c, 0.36); c.fillStyle = GOLD; c.fill();
  c.beginPath(); c.arc(0, 0.6, 0.24, 0, PI); c.fillStyle = "#d98a10"; c.fill(); c.beginPath(); ell(c, -0.2, -0.3, 0.1, 0.24, 0.2); c.fillStyle = "#fff3b8"; c.fill();
});

const WECKER = {
  idee: "Schläft mit Zipfelmütze, Treffer weckt ihn", shade: false,
  path(c, r, s) {
    c.save(); c.scale(r * MASS, r * MASS); c.rotate(neig(s)); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU); c.rect(0.95, 0.12, 0.3, 0.16); fluegel(c, s);
    for (const d of [-1, 1]) { anGlocke(c, s, d, () => { kuppel(c); ell(c, 0, -0.31, 0.08, 0.07); }); anFuss(c, s, d, () => fuss(c)); }
    anMuetze(c, s, () => { zipfel(c, s); bommel(c, s); c.roundRect(-0.42, -0.09, 0.84, 0.25, 0.1); }); c.restore();
  },
  draw(c, r, s) {
    c.save(); c.scale(r * MASS, r * MASS); c.lineJoin = c.lineCap = "round"; c.save(); c.rotate(neig(s));
    form(c, () => c.rect(0.9, 0.13, 0.4, 0.14), MESSING, 0.045); form(c, () => fluegel(c, s), GOLD); form(c, () => fluegel(c, s, 0.4), INK, 0);
    for (const d of [-1, 1]) {
      anFuss(c, s, d, () => form(c, () => fuss(c), GOLD));
      anGlocke(c, s, d, () => { form(c, () => ell(c, 0, -0.31, 0.07, 0.06), "#e09a10"); form(c, () => kuppel(c), GOLD); c.beginPath(); ell(c, -0.14, -0.08, 0.06, 0.1, 0.6); c.fillStyle = "#fff3b8"; c.fill(); });
    }
    // Klöppel zwischen den Glocken, sichtbar wenn die Mütze fliegt
    c.save(); c.rotate(0.3 * ruettel(s)); form(c, () => c.rect(-0.04, -1.16, 0.08, 0.3), "#8fa3c8", 0.045); form(c, () => ell(c, 0, -1.16, 0.12, 0.09), "#e6eefb", 0.045); c.restore();
    const g = c.createLinearGradient(-0.7, -0.8, 0.6, 0.9); g.addColorStop(0, "#ff6a5e"); g.addColorStop(0.45, ROT); g.addColorStop(1, "#b5122f");
    form(c, () => ell(c, 0, 0, 1, 1), g); form(c, () => ell(c, 0, 0, 0.79, 0.79), "#fff6e0");
    c.save(); c.rotate(s.a); c.beginPath(); for (let i = 0; i < 6; i++) { const q = i * TAU / 6; ell(c, Math.cos(q) * 0.895, Math.sin(q) * 0.895, 0.055, 0.055); } c.fillStyle = "#ffd98a"; c.fill(); c.restore();
    gesicht(c, s);
    anMuetze(c, s, () => {
      form(c, () => zipfel(c, s), BLAU); c.save(); c.clip(); c.beginPath(); for (const x of [-0.18, 0.12]) { c.moveTo(x, 0.1); c.quadraticCurveTo(x, -0.2, x + 0.26, -0.6); } c.lineWidth = 0.13; c.strokeStyle = "#8fd0ff"; c.stroke(); c.restore();
      c.beginPath(); bund(c); stroke(c, 0.26); c.lineWidth = 0.15; c.strokeStyle = "#e3f2ff"; c.stroke(); 
      form(c, () => bommel(c, s), "#e3f2ff");
    });
    c.restore(); c.beginPath(); c.arc(0, 0, 0.895, PI * 1.0, PI * 1.2); c.lineWidth = 0.08; c.strokeStyle = "rgba(255,255,255,.9)"; c.stroke(); c.restore();
  },
  over(c, r, s) {
    const k = klang(s); if (!k) return; c.save(); c.scale(r * MASS, r * MASS); c.rotate(neig(s));
    for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (s.hit * 5 + i * 0.5) % 1, z = 0.055 * Math.min(1, k * 3, Math.sin(PI * (0.08 + 0.9 * u)) * 1.7); if (z > 0.012) bogen(c, d * Math.sin(GW), -Math.cos(GW), -PI / 2 + d * (GW + 0.25), 0.46 + u * 0.2, z, "#ffe14d"); }
    c.restore();
  },
  trail(c, pts, r) {
    for (const p of pts) {
      const u = p.age / DAUER, n = p.id / 4; if (p.id % 4 || u >= 1 || p.k < 0.02) continue; c.save(); c.globalAlpha *= klemm(p.k * (1 - u) * 2.4);
      gloeckchen(c, p.x, p.y + (hash(n * 3.3) - 0.5) * r * 1.2, r * (n % 2 ? 0.42 : 0.32) * (1 - 0.3 * u), (n % 2 ? 0.5 : -0.5) * Math.cos(u * 14)); c.restore();
    }
  },
};

export const varianten = [WECKER];
