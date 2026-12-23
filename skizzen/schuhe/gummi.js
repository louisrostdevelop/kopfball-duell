// Gummistiefel: knallgelber Entenstiefel, die Spitze ist ein Entenkopf, der blinzelt und quakt
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const GELB_L = "#fff27a", GELB = "#ffd21a", GELB_D = "#f2a200", BLAU = "#2f7bf0", ORANGE = "#ff7314", ORANGE_D = "#d94e06";
const WASSER = "#62d2ff", TIEF = "#2f8fe8", KANTE = "rgba(18,52,130,.92)";
const fuell = (c, bau, f, w) => { bau(); c.fillStyle = f; c.fill(); if (w) stroke(c, w); };
const linie = (c, f, w, bau) => { c.beginPath(); bau(); c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
const inForm = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
/** Weiche geschlossene Form aus Führungspunkten; dritter Wert 1 = spitze Ecke */
const weich = (c, p) => {
  const m = i => { const a = p[i % p.length], b = p[(i + 1) % p.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  c.beginPath(); c.moveTo(...m(p.length - 1)); p.forEach((q, i) => { if (q[2]) { c.lineTo(q[0], q[1]); c.lineTo(...m(i)); } else c.quadraticCurveTo(q[0], q[1], ...m(i)); }); c.closePath();
};
const zufall = n => { const v = Math.sin(n * 57.1) * 3911.3; return v - Math.floor(v); };

// ---------- Körper: Schaft, Bürzel, Rist und Kopf in einem Zug ----------
const stiefel = (c, w = 0) => weich(c, [[-1.04, -1.16, 1], [-0.86, -0.4], [-0.92, 0.1], [-1.16, 0.16], [-1.44, -0.24 + w, 1], [-1.54, 0.5], [-1.0, 0.62], [0.3, 0.6], [1.5, 0.62], [1.74, 0.0], [1.62, -0.9], [0.76, -0.98], [0.68, -0.3], [0.3, -0.24], [0.02, -0.4], [0.08, -1.16, 1]]);
const bund = c => { c.beginPath(); c.moveTo(-1.18, -1.27); c.lineTo(-1.14, -0.88); c.quadraticCurveTo(-0.48, -0.64, 0.18, -0.88); c.lineTo(0.22, -1.27); c.closePath(); };
const oeffnung = (c, d = 0) => oval(c, -0.48, -1.27, 0.7 - d, 0.21 - d * 0.6);
const sohle = c => { c.beginPath(); c.moveTo(-1.08, 0.43); c.lineTo(1.62, 0.43); c.quadraticCurveTo(1.82, 0.42, 1.78, 0.66); c.quadraticCurveTo(1.72, 0.86, 1.48, 0.86); c.lineTo(0.16, 0.86); c.lineTo(0.06, 0.74); c.lineTo(-0.24, 0.74); c.lineTo(-0.32, 0.86); c.lineTo(-0.94, 0.86); c.quadraticCurveTo(-1.14, 0.84, -1.08, 0.43); c.closePath(); };
/** Schnabelhälften, m = 0..1 offen; Drehpunkt am Mundwinkel */
const drehen = (c, w, bau) => { c.save(); c.translate(1.46, -0.16); c.rotate(w); bau(); c.restore(); };
const oben = (c, m) => drehen(c, -m * 0.3, () => { c.beginPath(); c.moveTo(-0.1, -0.24); c.quadraticCurveTo(0.24, -0.38, 0.46, -0.16); c.quadraticCurveTo(0.82, -0.18, 0.78, 0.04); c.quadraticCurveTo(0.44, 0.2, -0.08, 0.12); c.closePath(); });
const unten = (c, m) => drehen(c, m * 0.5, () => { c.beginPath(); c.moveTo(-0.08, 0.02); c.lineTo(0.62, 0.06); c.quadraticCurveTo(0.56, 0.32, 0.22, 0.32); c.quadraticCurveTo(-0.06, 0.28, -0.08, 0.02); c.closePath(); });
const fluegel = c => { c.beginPath(); c.moveTo(0.42, -0.06); c.quadraticCurveTo(0.44, 0.3, 0.02, 0.28); c.quadraticCurveTo(-0.24, 0.28, -0.4, 0.14); c.lineTo(-0.2, 0.08); c.quadraticCurveTo(-0.42, 0.02, -0.52, -0.16); c.quadraticCurveTo(0.0, -0.1, 0.12, -0.18); c.quadraticCurveTo(0.36, -0.26, 0.42, -0.06); c.closePath(); };

// ---------- Spur ----------
const ringe = (c, x, y, b, a) => [[4.4, KANTE], [2.2, "#d4f5ff"]].forEach(([w, f]) => { c.save(); c.globalAlpha *= a; oval(c, x, y, b, b * 0.3); c.lineWidth = w; c.strokeStyle = f; c.stroke(); c.restore(); });
/** Tropfen im Bogen: vx Weite, h Scheitelhöhe, u 0..1 */
function bogen(c, x, y, vx, h, u, g) {
  if (u >= 1) return;
  c.save(); c.translate(x + vx * u, y - 4 * h * u * (1 - u)); c.rotate(Math.atan2(4 * h * (2 * u - 1), vx) - Math.PI / 2); c.beginPath(); c.moveTo(0, -g * 1.7); c.quadraticCurveTo(g, -g * 0.3, g * 0.9, g * 0.15); c.arc(0, g * 0.1, g * 0.9, 0.05, Math.PI - 0.05); c.quadraticCurveTo(-g, -g * 0.3, 0, -g * 1.7); c.closePath();
  c.lineWidth = 2.8; c.lineJoin = "round"; c.strokeStyle = KANTE; c.stroke(); c.fillStyle = WASSER; c.fill(); circ(c, -g * 0.25, 0, g * 0.3); c.fillStyle = "#fff"; c.fill(); c.restore();
}

export const varianten = [{
  idee: "Entenstiefel: die Spitze ist ein Entenkopf, der blinzelt, quakt und flattert",
  outline: ({ c }) => [() => stiefel(c), () => bund(c), () => oeffnung(c), () => sohle(c)],
  draw({ c }, t = 0, lw) {
    const q = (t % 1.8) - 0.95, quakt = q > 0 && q < 0.56, m = quakt ? Math.abs(Math.sin(q / 0.28 * Math.PI)) : 0, zu = (t + 0.9) % 2.3 < 0.14, st = () => stiefel(c, Math.sin(t * (quakt ? 22 : 5)) * 0.05);
    [oben, unten].forEach(f => { f(c, m); c.lineWidth = lw * 2.4; c.strokeStyle = "#fff"; c.stroke(); });
    const g = c.createLinearGradient(-1, 0, 1.7, 0); [[0, GELB], [0.15, GELB_L], [0.36, GELB], [0.64, GELB_L], [1, GELB]].forEach(([o, f]) => g.addColorStop(o, f));
    fuell(c, st, g, lw * 1.25);
    inForm(c, st, () => {
      c.fillStyle = g; c.fillRect(-1.7, -1.3, 3.6, 2);
      // Schatten: rechte Schaftseite, Rist, über der Sohle
      c.fillStyle = GELB_D; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(0.2, -1.2); c.lineTo(-0.16, -1.2); c.quadraticCurveTo(-0.2, -0.36, 0.06, -0.08); c.quadraticCurveTo(0.46, 0.16, 0.84, -0.14); c.quadraticCurveTo(0.62, -0.2, 0.56, -0.5); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-1.6, 0.2); c.quadraticCurveTo(0.4, 0.36, 1.8, 0.14); c.lineTo(1.8, 0.7); c.lineTo(-1.6, 0.7); c.fill(); c.globalAlpha = 1;
      // Gummiglanz: langer Streifen mit Punkt, Kopfglanz
      linie(c, "#fff", 0.17, () => { c.moveTo(-0.74, -0.58); c.quadraticCurveTo(-0.7, -0.4, -0.7, -0.24); c.moveTo(-0.7, 0.02); c.lineTo(-0.7, 0.03); });
      linie(c, "#fff", 0.13, () => { c.moveTo(0.72, -0.5); c.quadraticCurveTo(0.78, -0.68, 0.98, -0.74); });
      oval(c, 1.14, 0.12, 0.17, 0.11); c.fillStyle = "#ff9a72"; c.fill();
    });
    // Flügel flattert beim Quaken
    c.save(); c.translate(-0.12, 0.14); c.scale(0.88, 0.88); c.rotate(quakt ? Math.sin(q * 34) * 0.16 + 0.1 : Math.sin(t * 2.6) * 0.03); fuell(c, () => fluegel(c), "#ffc21a", lw * 0.7); linie(c, GELB_L, 0.09, () => { c.moveTo(-0.14, -0.02); c.quadraticCurveTo(0.12, -0.02, 0.24, -0.08); }); c.restore();
    // Schnabel: Rachen, Unterhälfte, Oberhälfte
    if (m > 0.1) fuell(c, () => { c.beginPath(); c.moveTo(1.44, -0.24); c.lineTo(1.98, -0.16 - m * 0.16); c.lineTo(1.9, 0.02 + m * 0.2); c.lineTo(1.44, 0.0); c.closePath(); }, "#8c1f2e");
    fuell(c, () => unten(c, m), ORANGE_D, lw * 0.8); fuell(c, () => oben(c, m), ORANGE, lw * 0.9);
    drehen(c, -m * 0.3, () => linie(c, "#ffc08a", 0.09, () => { c.moveTo(0.14, -0.16); c.quadraticCurveTo(0.28, -0.14, 0.4, -0.02); }));
    if (zu) linie(c, INK, 0.13, () => c.arc(1.04, -0.36, 0.17, 0.2, Math.PI - 0.2));
    else { fuell(c, () => oval(c, 1.04, -0.36, 0.2, 0.24), "#fff", lw * 0.55); oval(c, 1.08, -0.34, 0.125, 0.165); c.fillStyle = INK; c.fill(); circ(c, 1.03, -0.42, 0.06); c.fillStyle = "#fff"; c.fill(); }
    // Bund mit offenem Schaft
    fuell(c, () => bund(c), BLAU, lw); fuell(c, () => oeffnung(c), "#8cc6ff", lw * 0.7); fuell(c, () => oeffnung(c, 0.13), "#163a94"); inForm(c, () => oeffnung(c, 0.13), () => { oval(c, -0.42, -1.12, 0.54, 0.12); c.fillStyle = "#2d62d0"; c.fill(); });
    linie(c, "rgba(255,255,255,.8)", 0.08, () => { c.moveTo(-0.98, -0.93); c.quadraticCurveTo(-0.82, -0.87, -0.64, -0.85); });
    fuell(c, () => sohle(c), ORANGE, lw * 0.85); linie(c, "#ffb072", 0.07, () => { c.moveTo(-0.88, 0.56); c.lineTo(0.7, 0.56); });
  },
  spur(c, pts, r) {
    if (!pts.length) return; const lachen = [];
    for (const p of pts) { const u = p.age / 0.5; if (p.id % 3 || u >= 1) continue; const b = r * (0.52 + 0.3 * Math.abs(Math.sin(p.id * 0.27))) * Math.min(1, 0.5 + u * 3) * (1 - u * u); if (b > 2) lachen.push([p.x, p.y + 4, b]); }
    // Zusammenhängende Pfütze: eine Kontur um alle Lachen
    const f = (d, dy) => { c.beginPath(); lachen.forEach(([x, y, b]) => { const w = Math.max(0.5, b - d); c.moveTo(x + w, y + dy); c.ellipse(x, y + dy, w, w * 0.32, 0, 0, TAU); }); };
    c.save(); c.globalAlpha *= pts[0].k; f(0, 0); c.lineWidth = 3.4; c.strokeStyle = KANTE; c.stroke(); c.fillStyle = TIEF; c.fill(); f(2.2, -1); c.fillStyle = WASSER; c.fill(); c.restore();
    for (const p of pts) {
      const u = p.age / 0.5; if (p.id % 9 || u >= 1) continue;
      ringe(c, p.x, p.y + 4, r * (0.3 + u * 0.95), p.k * Math.min(1, (1 - u) * 1.8));
      for (let i = -2; i < 3; i++) { const z = zufall(p.id + i); bogen(c, p.x + i * 4, p.y + 2, i * 13 - p.dir * 4, [22, 13, 9][Math.abs(i)] + z * 6, u * 1.15 + z * 0.3, r * (0.16 + z * 0.1) * p.k); }
    }
  },
}];
