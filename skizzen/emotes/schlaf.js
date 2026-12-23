// Emote Schlaf: einnicken, Schnarchblase hebt ihn hoch, ein Vogel pickt hinein, Schreck. Kopf-Radien: Boden = 0, +x = Blickrichtung.
// weg = true: Die Figur hängt schräg an der Blase, der Schuh baumelt; sie zeichnet sich deshalb hier selbst (p.shoes = getragener Schuh).
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { drawHead, drawWornShoe } from "/js/ui/render/art.js";
import { charById } from "/js/content/config.js";
const L = 0.075, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, u) => a + (b - a) * u;
const plopp = x => (x = cl(x), 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2), huegel = (x, m, w) => glatt(1 - Math.abs(x - m) / w);
const teil = (c, x, y, rot, sx, sy, f) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); f(); c.restore(); };
const fuell = (c, f, lw = L) => { c.fillStyle = f; c.fill(); if (lw) stroke(c, lw); };
const linie = (c, form, ...lagen) => { for (const [lw, f] of lagen) { form(); c.lineWidth = lw; c.strokeStyle = f; c.stroke(); } };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const stern = (c, x, y, s) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? s * 0.5 : s, w = i * Math.PI / 5 + x; c.lineTo(x + Math.sin(w) * q, y - Math.cos(w) * q); } c.closePath(); };

/** Schlafmütze, Ursprung Mitte des Bunds; (zx, zy) = Bommel */
function muetze(c, zx, zy) {
  const form = () => { c.beginPath(); c.moveTo(0.94, 0.03); c.bezierCurveTo(1.0, -0.62, 0.5, -0.98, -0.1, -0.96); c.bezierCurveTo(-0.8, -0.94, zx - 0.16, mix(-0.9, zy, 0.35), zx - 0.1, zy); c.lineTo(zx + 0.12, zy + 0.02); c.bezierCurveTo(zx + 0.2, mix(-0.5, zy, 0.6), -0.98, -0.45, -0.94, 0.03); c.closePath(); };
  const bund = () => { c.beginPath(); c.moveTo(-0.96, 0.05); c.quadraticCurveTo(0, -0.18, 0.96, 0.05); };
  linie(c, form, [0.22, "#fff"]); linie(c, bund, [0.46, "#fff"]); circ(c, zx, zy + 0.1, 0.31); fuell(c, "#fff", 0);
  form(); fuell(c, "#3f6bff", 0); c.save(); c.clip(); for (const [x, y, s] of [[0.42, -0.5, 0.2], [-0.2, -0.66, 0.17], [-0.42, -0.3, 0.12], [0.06, -0.28, 0.1], [0.78, -0.28, 0.1]]) { stern(c, x, y, s); fuell(c, "#ffd23f", 0); } c.restore(); form(); stroke(c, L);
  linie(c, bund, [0.35, INK], [0.2, "#f4f7ff"]); circ(c, zx, zy + 0.1, 0.22); fuell(c, "#f4f7ff");
}
/** Schnarchblase bei (x, y), Radius s, dünner gebogener Tropfenhals bis zur Nase (nx, ny); d = Blickrichtung (Licht bleibt links) */
function blase(c, x, y, s, nx, ny, d) {
  const w = Math.atan2(ny + 0.12 - y, nx - x), an = (q, z) => [x + Math.cos(w + q) * s * z, y + Math.sin(w + q) * s * z];
  const form = () => { c.beginPath(); c.arc(x, y, s, w + 0.42, w - 0.42 + TAU); c.quadraticCurveTo(...an(-0.12, 1.12), nx, ny); c.quadraticCurveTo(...an(0.3, 1.25), ...an(0.42, 1)); c.closePath(); };
  const g = c.createRadialGradient(x - d * s * 0.3, y - s * 0.35, s * 0.1, x, y, s); g.addColorStop(0, "#f2fdff"); g.addColorStop(0.7, "#b5eaff"); g.addColorStop(1, "#6cc4ff");
  linie(c, form, [0.23, "#fff"]); form(); fuell(c, g);
  c.lineCap = "butt"; ["#ff9ed2", "#ffe27a", "#8df0c0"].forEach((f, i) => linie(c, () => { c.beginPath(); c.arc(x, y, s * (0.86 - i * 0.09), d > 0 ? 0.0 : TAU * 0.29, d > 0 ? TAU * 0.21 : TAU / 2); }, [s * 0.1, f])); c.lineCap = "round";
  oval(c, x - d * s * 0.38, y - s * 0.42, s * 0.3, s * 0.17, -d * 0.75); fuell(c, "#fff", 0);
}
/** Platzen: Tropfen fliegen nach außen, nie Richtung Gesicht. u 0..1 */
function platz(c, x, y, u) {
  if (u > 0 && u < 1) for (let i = 0; i < 7; i++) { const w = -2.0 + i * 0.52, q = 0.45 + 0.6 * (1 - (1 - u) ** 3), g = (i % 2 ? 0.7 : 1) * (1 - u * u); teil(c, x + Math.cos(w) * q, y + Math.sin(w) * q + 0.3 * u * u, w, g, g, () => { const f = () => { c.beginPath(); c.moveTo(-0.24, 0); c.quadraticCurveTo(0.02, -0.14, 0.12, -0.08); c.arc(0.12, 0, 0.09, -1.5, 1.5); c.quadraticCurveTo(0.02, 0.14, -0.24, 0); c.closePath(); }; linie(c, f, [0.24, "#fff"], [0.14, INK]); fuell(c, i % 2 ? "#b5eaff" : "#4fc0ff", 0); }); }
}
/** Gelber Vogel, schaut nach hinten zur Blase; pick 0..1 = Schnabelhieb */
function vogel(c, x, y, s, k, pick, fliegt) {
  teil(c, x, y, -0.55 * pick, -s, s, () => {
    linie(c, () => oval(c, 0, 0, 1, 0.92), [0.72, "#fff"]); linie(c, () => { c.beginPath(); c.moveTo(-0.85, 0.1); c.lineTo(-1.45, -0.25); }, [0.55, INK], [0.28, "#ffb01f"]);
    c.beginPath(); c.moveTo(0.78, -0.36); c.lineTo(1.85, 0.08); c.lineTo(0.78, 0.4); c.closePath(); fuell(c, "#ff7a1f", 0.22); oval(c, 0, 0, 1, 0.92); fuell(c, "#ffd23f", 0.24); oval(c, 0.25, 0.42, 0.5, 0.34); fuell(c, "#fff0b0", 0);
    linie(c, () => { c.beginPath(); c.moveTo(-0.05, -0.9); c.quadraticCurveTo(-0.3, -1.5, -0.6, -1.3); }, [0.22, INK]); circ(c, 0.42, -0.24, 0.24); fuell(c, INK, 0); circ(c, 0.34, -0.33, 0.09); fuell(c, "#fff", 0);
    teil(c, -0.2, 0.05, fliegt ? 0.5 + Math.sin(k * 36) * 0.9 : -0.2, 1, 1, () => { oval(c, -0.5, 0, 0.68, 0.36); fuell(c, "#ffb01f", 0.2); });
  });
}
/** Gesicht auf dem Kopf: müde Lider mit Schnarchmund oder Riesenaugen mit Schreckmund (wach 0..1), atem -1..1 */
function gesicht(c, haut, zu, wach, atem, bx, by) {
  for (const x of [-0.17, 0.45]) if (wach > 0.05) { oval(c, x, -0.06, 0.24 + 0.05 * wach, 0.24 + 0.1 * wach); fuell(c, "#fff"); circ(c, x + bx, -0.06 + by, 0.09); fuell(c, INK, 0); circ(c, x + bx - 0.03, -0.09 + by, 0.035); fuell(c, "#fff", 0); }
    else if (zu > 0.3) { oval(c, x, -0.03, 0.225, 0.25); fuell(c, shade(haut, -0.1), 0); linie(c, () => { c.beginPath(); c.arc(x, -0.1, 0.225, 0.3, Math.PI - 0.3); }, [0.12, INK]); }
  const w = wach > 0.05 ? 0.2 : 0.17 + 0.03 * atem, h = wach > 0.05 ? 0.1 + 0.16 * wach : 0.15 + 0.055 * atem;
  if (zu > 0.6 || wach > 0.05) { oval(c, 0.08, 0.5, w, h); fuell(c, "#7a1f2b", 0); c.save(); c.clip(); oval(c, 0.08, 0.5 + h, w * 0.85, h * 0.8); fuell(c, "#ff7a8a", 0); c.restore(); oval(c, 0.08, 0.5, w, h); stroke(c, 0.075); }
}
const P = 1.48;     // Zeitpunkt des Platzens
const Endfassung = {
  idee: "Schnarchblase hebt ihn wie ein Ballon hoch, bis ein Vogel hineinpickt",
  fx(c0, p, r, k, e, t) {
    const s = k - P, auf = glatt(k / 0.22) * glatt((2.2 - k) / 0.18), da = plopp(k / 0.22) * glatt((2.2 - k) / 0.14), schlaf = s < 0 ? 0.4 * glatt((k - 0.18) / 0.1) + 0.6 * glatt((k - 0.34) / 0.12) : 0, atem = Math.sin((k - 0.5) * 9), wach = s > 0 ? glatt(s / 0.04) * glatt((2.06 - k) / 0.08) : 0;
    const fall = cl((s - 0.12) / 0.16), hoch = s < 0 ? glatt((k - 0.72) / 0.5) : 1 - fall * fall, wieg = Math.sin(k * 5) * hoch, land = huegel(s, 0.32, 0.07), nach = s > 0.36 && s < 0.5 ? Math.sin((s - 0.36) / 0.14 * Math.PI) : 0, muh = Math.sin(cl(s / 0.4) * Math.PI);
    const sc = mix(1, 0.78, auf), X = mix(0, -0.5, auf), Y = -0.78 * hoch - 0.1 * nach + 0.03 * wieg, rot = s < 0 ? mix(0.2 * schlaf, -0.24 + 0.05 * wieg, hoch) : -0.24 * hoch, sx = 1 + 0.18 * land, sy = 1 - 0.2 * land - 0.04 * schlaf * (1 - hoch) + 0.07 * wach * hoch, cy = Y - sc * sy;
    const kopf = (a, b) => [X + sc * (a * Math.cos(rot) - b * Math.sin(rot)), cy + sc * (a * Math.sin(rot) + b * Math.cos(rot))], [nx, ny] = kopf(0.2, 0.24), gr = 0.58 * glatt((k - 0.46) / 0.72) ** 0.75 * (0.9 + 0.1 * atem), weit = glatt(gr / 0.5), bx = nx + 0.24 + gr * 0.72 + 0.4 * weit, by = ny - gr * 0.72 * weit + 0.06 * (1 - weit);
    const an = glatt((k - 1.0) / 0.36), pick = huegel(k, P, 0.09), vx = s < 0 ? mix(2.3, 1.42, an) - 0.12 * pick : mix(1.3, 1.24, glatt(s / 0.25)), vy = s < 0 ? mix(-3.3, by - 0.72, an) + 0.05 * Math.sin(k * 14) + 0.12 * pick : -2.28 + 1.95 * glatt((s - 0.12) / 0.3), haut = charById(p.ch)?.skin || "#f2c79b";
    return {
      weg: true,
      back: c => { c.translate(p.x, p.y + r); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round";
        oval(c, X, 0.02, 0.8 * mix(1, 0.6, hoch), 0.09); fuell(c, `rgba(0,0,20,${0.32 - 0.1 * hoch})`, 0);
        const u = (s - 0.27) / 0.35; if (u > 0 && u < 1) for (const [z, f] of [[0.06, INK], [0, "#fff"]]) for (const q of [-1, 1]) for (const [x, y, g] of [[0, 0, 0.17], [0.22, 0.06, 0.12]]) { circ(c, X + q * (0.72 + 0.3 * u + x), -0.16 - 0.1 * u + y, (g + z) * (1 - u * u)); fuell(c, f, 0); }
        teil(c, X, cy, rot, sc * sx, sc * sy, () => {
          // Unter der Mütze bleibt nur das runde Gesicht: Frisuren, Kronen und Ohren verschwinden sauber
          const zeig = () => teil(c, 0, 0, 0, p.dir / r, 1 / r, () => drawHead(c, p.ch, 0, 0, r, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, mood: k > 2.02 ? "happy" : "", blink: schlaf > 0.3, t }));
          if (da > 0.6) { circ(c, 0, 0, 1.12); fuell(c, "#fff", 0); c.save(); circ(c, 0, 0, 0.97); fuell(c, haut, 0); c.clip(); zeig(); c.restore(); circ(c, 0, 0, 0.96); stroke(c, 0.085); } else zeig();
          gesicht(c, haut, schlaf, wach, atem, 0.09 * glatt((s - 0.3) / 0.1), -0.02);
          if (da > 0.02) teil(c, 0, -0.5 - 0.42 * muh, -0.3 * muh, da, da, () => muetze(c, -1.14, 0.42 - 0.95 * muh + 0.07 * Math.sin(k * 6 + 1) - 0.1 * hoch));
        });
        const [fx, fy] = kopf(mix(0.26, 0.56, auf), 0.74 + 0.36 * hoch); teil(c, fx, Math.min(fy, -0.26 * sc), hoch * (0.5 + 0.22 * Math.sin(k * 8)), sc * p.dir / r, sc / r, () => drawWornShoe(c, p.shoes, 0, 0, r * 18 / 46, p.dir, p.i ? "#22d3ee" : "#ff6b1a", 0, t));
        if (s < 0 && gr > 0.03) blase(c, bx, by, gr, nx, ny, p.dir);
        platz(c, 0.75, -1.75, s / 0.34);
        if (k > 1.0) vogel(c, vx, vy, 0.27 * glatt((2.2 - k) / 0.12), k, pick, s < 0.4);
      },
    };
  },
};
export const varianten = [Endfassung];
