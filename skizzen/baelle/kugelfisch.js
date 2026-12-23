// Kugelfisch von vorn: hält im Flug die Luft an (Stacheln angelegt), beim Treffer bläst er sich auf und der Stachelkranz springt auf
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const DAUER = 0.45, N = 11;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Aufblasen: schnell an, kurz halten, weich zurück
const puff = s => (s.hit < 0.5 ? Math.min(1, 0.3 + s.hit / 0.08) * Math.min(1, (0.5 - s.hit) / 0.25) : 0);
const fuelle = (c, col) => { c.fillStyle = col; c.fill(); };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const koerper = s => 0.93 + 0.13 * puff(s);

// ---------- Umriss (alle Teile laufen im Uhrzeigersinn, damit sie zu einer Fläche verschmelzen) ----------
// Stachelkranz rollt mit; im Flug liegen die Spitzen schräg an, beim Treffer stehen sie gerade ab
function kranz(c, r, s) {
  const k = puff(s), R = koerper(s) * r, H = (1.18 + 0.18 * k) * r, d = TAU / N, lage = 0.11 * (1 - k), P = (w, z) => [Math.cos(w) * z, Math.sin(w) * z];
  for (let i = 0; i < N; i++) {
    const m = s.a + i * d, a = m - d * 0.4, b = m + d * 0.4, q = R + (H - R) * 0.45;
    if (i) c.lineTo(...P(a, R)); else c.moveTo(...P(a, R));
    c.quadraticCurveTo(...P(m - d * 0.13 + lage * 0.3, q), ...P(m + lage, H)); c.quadraticCurveTo(...P(m + d * 0.13 + lage * 0.5, q), ...P(b, R));
  }
  c.closePath();
}
// Fächerflosse, Wurzel im Ursprung, zeigt nach +x, vorn drei runde Lappen
function faecher(c, z) {
  c.moveTo(0, -z * 0.3); c.quadraticCurveTo(z * 0.45, -z * 0.8, z * 0.86, -z * 0.66);
  c.quadraticCurveTo(z * 1.06, -z * 0.42, z * 0.9, -z * 0.22); c.quadraticCurveTo(z * 1.16, 0, z * 0.9, z * 0.22); c.quadraticCurveTo(z * 1.06, z * 0.42, z * 0.86, z * 0.66);
  c.quadraticCurveTo(z * 0.45, z * 0.8, 0, z * 0.3); c.closePath();
}
// Seitenflossen paddeln, Rückenflosse oben auf dem Kopf
function flossen(c, r, s, fn) {
  const k = puff(s), w = Math.sin(s.t * 9) * 0.2 - k * 0.45, R = koerper(s) * r;
  for (const [x, y, rot, z] of [[R * 0.82, r * 0.2, 0.12 + w, 0.45], [-R * 0.82, r * 0.2, Math.PI - 0.12 - w, 0.45], [0, -R * 0.8, -TAU / 4 + Math.sin(s.t * 4) * 0.06, 0.5]]) { c.save(); c.translate(x, y); c.rotate(rot); fn(z * r); c.restore(); }
}

// ---------- Gesicht ----------
function gesicht(c, r, s) {
  const k = puff(s), v = Math.hypot(s.vx, s.vy), [lx, ly] = v > 60 ? [s.vx / v, s.vy / v] : [Math.sin(s.t * 1.1) * 0.6, Math.sin(s.t * 0.7) * 0.3];
  c.save(); c.translate(lx * r * 0.05, ly * r * 0.04);
  for (const d of [-1, 1]) {
    oval(c, d * r * 0.62, r * 0.28, r * 0.14, r * 0.09); fuelle(c, "#ff8a78");
    const x = d * r * (0.34 + 0.05 * k), y = -r * 0.16, z = r * (0.28 + 0.1 * k), q = z * (0.62 - 0.24 * k), px = x + lx * (z - q) * 0.7, py = y + ly * (z - q) * 0.7;
    circ(c, x, y, z); fuelle(c, "#fff"); stroke(c, r * 0.065);
    circ(c, px, py, q); fuelle(c, INK); circ(c, px - q * 0.32, py - q * 0.38, q * 0.36); fuelle(c, "#fff"); circ(c, px + q * 0.36, py + q * 0.36, q * 0.16); c.fill();
  }
  // Kussmund, wird beim Treffer zum O
  oval(c, 0, r * 0.38, r * (0.17 + 0.04 * k), r * (0.12 + 0.12 * k)); fuelle(c, "#ff5f6d"); stroke(c, r * 0.055); oval(c, 0, r * 0.38, r * (0.075 + 0.02 * k), r * (0.03 + 0.12 * k)); fuelle(c, INK);
  c.restore();
}
function blase(c, x, y, z, r) {
  circ(c, x, y, z); fuelle(c, "#6fd0ff"); c.lineWidth = r * 0.075; c.strokeStyle = "#12337a"; c.stroke();
  c.beginPath(); c.arc(x, y, z * 0.62, 0.2, 1.5); c.lineWidth = z * 0.22; c.lineCap = "round"; c.strokeStyle = "#d8f5ff"; c.stroke(); circ(c, x - z * 0.32, y - z * 0.34, z * 0.27); fuelle(c, "#fff");
}

export const varianten = [{
  idee: "Hält die Luft an, beim Treffer springt der Stachelkranz auf", shade: false,
  path(c, r, s) { kranz(c, r, s); flossen(c, r, s, z => faecher(c, z)); },
  under(c, r, s) {
    // Runde weiße Unterlage glättet den Rand in den Tälern
    circ(c, 0, 0, r * (koerper(s) + 0.17)); fuelle(c, "#fff");
    if (s.hit >= 0.48) return;
    const u = s.hit / 0.48, A0 = c.globalAlpha; c.globalAlpha = A0 * Math.min(1, (1 - u) * 2.5);
    for (let i = 0; i < 6; i++) { const w = -TAU / 4 + (i - 2.5) * 0.5, d = r * (1.24 + (0.26 + 0.15 * hash(i * 7)) * (1 - (1 - u) ** 2)); blase(c, Math.cos(w) * d, Math.sin(w) * d, r * (0.08 + 0.08 * hash(i * 3 + 1)), r * 0.8); }
    c.globalAlpha = A0;
  },
  draw(c, r, s) {
    const R = koerper(s) * r; c.lineJoin = c.lineCap = "round";
    c.beginPath(); kranz(c, r, s); fuelle(c, "#ff7d1a"); stroke(c, r * 0.085);
    flossen(c, r, s, z => {
      c.beginPath(); faecher(c, z); fuelle(c, "#ff5a3c"); stroke(c, r * 0.085);
      c.beginPath(); for (const d of [-0.36, 0, 0.36]) { c.moveTo(z * 0.45, d * z * 0.7); c.lineTo(z * 0.76, d * z * 1.1); } c.lineWidth = r * 0.055; c.strokeStyle = "#ffd08a"; c.stroke();
    });
    // Rücken satt, Bauch hell; Flecken rollen mit
    c.save(); circ(c, 0, 0, R * 0.97); c.clip(); c.fillStyle = "#ffb514"; c.fillRect(-R, -R, 2 * R, 2 * R);
    for (let i = 0; i < 7; i++) { const w = s.a + i * TAU / 7, z = R * (i % 2 ? 0.12 : 0.18); oval(c, Math.cos(w) * R * 0.76, Math.sin(w) * R * 0.76, z, z * 1.15, w); fuelle(c, "#d9560b"); }
    oval(c, 0, R * 0.74, R * 0.84, R * 0.72); fuelle(c, "#fff6dc");
    const g = c.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.2, 0, 0, R); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(120,30,0,.32)"); circ(c, 0, 0, R); fuelle(c, g);
    c.restore(); oval(c, -R * 0.5, -R * 0.66, R * 0.18, R * 0.08, -0.65); fuelle(c, "#fff");
    gesicht(c, R, s);
  },
  // Luftblasen steigen auf, große und kleine im Wechsel
  trail(c, pts, r) {
    const A0 = c.globalAlpha;
    for (const p of pts) {
      const u = p.age / DAUER; if (p.id % 2 || u >= 1 || p.k <= 0.01) continue;
      const z = p.id % 6 ? 0.13 + 0.1 * hash(p.id * 5) : 0.34; c.globalAlpha = A0 * p.k * Math.min(1, (1 - u) * 3);
      blase(c, p.x + (hash(p.id) - 0.5) * r * 1.3 + Math.sin(u * 7 + p.id) * r * 0.12, p.y + ((hash(p.id * 3) - 0.5) * 1.1 - u * 0.8) * r, z * r * (0.8 + 0.4 * u), r);
    }
    c.globalAlpha = A0;
  },
}];
