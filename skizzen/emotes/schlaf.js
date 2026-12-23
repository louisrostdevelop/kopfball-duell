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

/** Schlafmütze auf dem Kopf (Bund bei y = -0.5): hohe Haube, langer umgeknickter Zipfel; (zx, zy) = Bommel */
function muetze(c, zx, zy) {
  const w = Math.atan2(zy + 1.2, zx + 0.75), nx = -Math.sin(w) * 0.13, ny = Math.cos(w) * 0.13;
  const form = () => { c.beginPath(); c.moveTo(0.86, -0.5); c.bezierCurveTo(0.86, -1.1, 0.3, -1.62, -0.35, -1.52); c.quadraticCurveTo(-1.0, -1.44, zx + nx, zy + ny); c.lineTo(zx - nx, zy - ny); c.quadraticCurveTo(-0.92, -1.06, -0.74, -1.02); c.quadraticCurveTo(-0.88, -0.78, -0.86, -0.5); c.closePath(); };
  const bund = () => { c.beginPath(); c.moveTo(-0.86, -0.46); c.quadraticCurveTo(0, -0.72, 0.86, -0.46); };
  linie(c, form, [0.22, "#fff"]); linie(c, bund, [0.42, "#fff"]); circ(c, zx, zy, 0.33); fuell(c, "#fff", 0);
  form(); fuell(c, "#3f6bff", 0); c.save(); c.clip(); for (const [x, y, s] of [[0.42, -0.9, 0.2], [-0.18, -1.2, 0.19], [-0.42, -0.8, 0.13], [0.06, -0.82, 0.1]]) { stern(c, x, y, s); fuell(c, "#ffd23f", 0); } c.restore(); form(); stroke(c, L);
  linie(c, bund, [0.31, INK], [0.17, "#f4f7ff"]); circ(c, zx, zy, 0.24); fuell(c, "#f4f7ff");
}
/** Schnarchblase bei (x, y), Radius s, kurzer weicher Hals zum Nasenloch (nx, ny); d = Blickrichtung (Licht bleibt links) */
function blase(c, x, y, s, nx, ny, d) {
  const w = Math.atan2(ny - y, nx - x), an = (q, z) => [x + Math.cos(w + q) * s * z, y + Math.sin(w + q) * s * z], o = 0.045;
  const px = -Math.sin(w) * o, py = Math.cos(w) * o, form = () => { c.beginPath(); c.arc(x, y, s, w + 0.42, w - 0.42 + TAU); c.quadraticCurveTo(...an(-0.09, 1.02), nx - px, ny - py); c.lineTo(nx + px, ny + py); c.quadraticCurveTo(...an(0.09, 1.02), ...an(0.42, 1)); c.closePath(); };
  const g = c.createRadialGradient(x - d * s * 0.3, y - s * 0.35, s * 0.1, x, y, s * 1.05); g.addColorStop(0, "rgba(242,253,255,.8)"); g.addColorStop(0.7, "rgba(181,234,255,.8)"); g.addColorStop(1, "rgba(108,196,255,.92)");
  linie(c, () => { c.beginPath(); c.arc(x, y, s + 0.03, w + 0.35, w - 0.35 + TAU); }, [0.12, "#fff"]); form(); fuell(c, g, 0); linie(c, form, [0.05, "#1f55a8"]);
  c.lineCap = "butt"; ["#ff9ed2", "#ffe27a", "#8df0c0"].forEach((f, i) => linie(c, () => { c.beginPath(); c.arc(x, y, s * (0.86 - i * 0.09), d > 0 ? 0.0 : TAU * 0.29, d > 0 ? TAU * 0.21 : TAU / 2); }, [s * 0.1, f])); c.lineCap = "round";
  oval(c, x - d * s * 0.38, y - s * 0.42, s * 0.3, s * 0.17, -d * 0.75); fuell(c, "#fff", 0);
}
/** Platzen am Ort der Blase: Zackenstern und Fetzen der Blasenhaut, die nach außen wegfliegen. s = Sekunden seit dem Knall */
function platz(c, x, y, s) {
  const u = s / 0.36, z = Math.min(1, 0.55 + s * 7) * glatt((0.17 - s) / 0.07); if (u <= 0 || u >= 1) return;
  if (z > 0.02) for (const [g, f] of [[0.74, "#ffd23f"], [0.44, "#fff"]]) { const form = () => { c.beginPath(); for (let i = 0; i < 18; i++) { const q = g * z * (i % 2 ? 0.58 : i % 4 ? 0.86 : 1), w = i * TAU / 18 - 0.2; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); }; if (g > 0.5) linie(c, form, [0.24, "#fff"], [0.14, INK]); form(); fuell(c, f, 0); }
  const q = 0.74 + 0.3 * (1 - (1 - u) ** 3), g = 1 - u * u * u;
  for (let i = 0; i < 6; i++) { const w = -2.5 + i * 0.8; teil(c, x + Math.cos(w) * q, y + Math.sin(w) * q + 0.35 * u * u, w + u * (i % 2 ? 2 : -2), g, g, () => { const f = () => { c.beginPath(); c.arc(-0.3, 0, 0.36, -0.62, 0.62); c.quadraticCurveTo(-0.3, 0, -0.3 + 0.36 * Math.cos(0.62), -0.36 * Math.sin(0.62)); c.closePath(); }; linie(c, f, [0.24, "#fff"], [0.14, INK]); f(); fuell(c, i % 2 ? "#b5eaff" : "#4fc0ff", 0.05); }); }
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
  const mx = 0.06, my = wach > 0.05 ? 0.48 : 0.57, w = wach > 0.05 ? 0.2 : 0.15 + 0.03 * atem, h = wach > 0.05 ? 0.1 + 0.16 * wach : 0.12 + 0.04 * atem;
  if (zu > 0.6 || wach > 0.05) { oval(c, mx, my, w, h); fuell(c, "#7a1f2b", 0); c.save(); c.clip(); oval(c, mx, my + h, w * 0.85, h * 0.8); fuell(c, "#ff7a8a", 0); c.restore(); oval(c, mx, my, w, h); stroke(c, 0.075); }
}
const P = 1.48;     // Zeitpunkt des Platzens
const Endfassung = {
  idee: "Schnarchblase hebt ihn wie ein Ballon hoch, bis ein Vogel hineinpickt",
  fx(c0, p, r, k, e, t) {
    const s = k - P, auf = glatt(k / 0.22) * glatt((2.2 - k) / 0.18), da = plopp(k / 0.22) * glatt((2.2 - k) / 0.14), schlaf = s < 0 ? 0.4 * glatt((k - 0.18) / 0.1) + 0.6 * glatt((k - 0.34) / 0.12) : 0, atem = Math.sin((k - 0.5) * 9), wach = s > 0 ? glatt(s / 0.04) * glatt((2.06 - k) / 0.08) : 0;
    const fall = cl((s - 0.12) / 0.16), hoch = s < 0 ? glatt((k - 0.64) / 0.44) : 1 - fall * fall, wieg = Math.sin(k * 5) * hoch, land = huegel(s, 0.32, 0.07), nach = s > 0.36 && s < 0.5 ? Math.sin((s - 0.36) / 0.14 * Math.PI) : 0, muh = s > 0 ? glatt((s - 0.1) / 0.1) * glatt((0.46 - s) / 0.16) : 0;
    const sc = mix(1, 0.65, auf), X = mix(0, -0.5, auf), Y = -0.62 * hoch - 0.1 * nach + 0.03 * wieg, rot = (s < 0 ? 0.2 * schlaf * (1 - hoch) : 0) - (0.8 - 0.06 * wieg) * hoch, sx = 1 + 0.18 * land, sy = 1 - 0.2 * land - 0.04 * schlaf * (1 - hoch), cy = Y - sc * sy;
    const kopf = (a, b) => [X + sc * (a * Math.cos(rot) - b * Math.sin(rot)), cy + sc * (a * Math.sin(rot) + b * Math.cos(rot))], [nx, ny] = kopf(0.33, 0.26), gr = 0.72 * glatt((k - 0.44) / 0.6) ** 0.75 * (0.96 + 0.04 * atem), zug = mix(0.1, -0.8, hoch), ab = gr + 0.03 + 0.23 * glatt(gr / 0.6), bx = nx + Math.cos(zug) * ab, by = ny + Math.sin(zug) * ab;
    const [PX, PY] = [0.52, -2.02], an = glatt((k - 1.0) / 0.36), pick = huegel(k, P, 0.09), vx = s < 0 ? mix(2.3, 1.72, an) - 0.12 * pick : mix(1.6, 1.3, glatt(s / 0.25)), vy = s < 0 ? mix(-3.3, by - 0.1, an) + 0.05 * Math.sin(k * 14) : mix(PY - 0.1, -0.33, glatt((s - 0.12) / 0.3)), haut = charById(p.ch)?.skin || "#f2c79b";
    // Zipfel hängt immer zum Boden, beim Fallen weht er nach oben
    const haengt = 1.05 * (1 - 2 * muh), pendel = 0.16 * Math.sin(k * 6 + 1) * (0.4 + hoch), zx = -1.0 + haengt * Math.sin(rot) + pendel, zy = -1.2 + haengt * Math.cos(rot) - 0.1 * muh;
    return {
      weg: true,
      back: c => { c.translate(p.x, p.y + r); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round";
        oval(c, X, 0.02, 0.8 * mix(1, 0.6, hoch), 0.09); fuell(c, `rgba(0,0,20,${0.32 - 0.1 * hoch})`, 0);
        const u = (s - 0.27) / 0.35; if (u > 0 && u < 1) for (const [z, f] of [[0.06, INK], [0, "#fff"]]) for (const q of [-1, 1]) for (const [x, y, g] of [[0, 0, 0.17], [0.22, 0.06, 0.12]]) { circ(c, X + q * (0.72 + 0.3 * u + x), -0.16 - 0.1 * u + y, (g + z) * (1 - u * u)); fuell(c, f, 0); }
        teil(c, X, cy, rot, sc * sx, sc * sy, () => {
          // Was oben aus der Mütze stechen würde (Krone, Stacheln), bleibt darunter; seitliche Haare und Ohren schauen heraus
          c.save(); if (da > 0.85) { c.beginPath(); c.rect(-3, -0.55, 6, 5); c.rect(-3, -1.3, 2.5, 0.75); c.rect(0.5, -1.3, 2.5, 0.75); c.clip(); }
          teil(c, 0, 0, 0, p.dir / r, 1 / r, () => drawHead(c, p.ch, 0, 0, r, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, mood: k > 2.02 ? "happy" : "", blink: schlaf > 0.3, t })); c.restore();
          gesicht(c, haut, schlaf, wach, atem, 0.09 * glatt((s - 0.3) / 0.1), -0.02);
          if (gr > 0.03 && s < 0) { oval(c, 0.3, 0.26, 0.12, 0.09); fuell(c, shade(haut, -0.12), 0.05); }
          if (da > 0.02) teil(c, 0, -0.5 * (1 - da) - 0.2 * muh, -0.12 * muh, da, da, () => muetze(c, zx, zy));
        });
        // Schuh: am Boden vor dem Kopf, in der Luft baumelt er unten
        teil(c, X + mix(0.26, mix(0.72, 0.12, hoch), auf), mix(-0.26 * sc, cy + sc * 1.14, hoch), hoch * (0.35 + 0.22 * Math.sin(k * 8)), sc * p.dir / r, sc / r, () => drawWornShoe(c, p.shoes, 0, 0, r * 18 / 46, p.dir, p.i ? "#22d3ee" : "#ff6b1a", 0, t));
        if (s < 0 && gr > 0.03) blase(c, bx, by, gr, nx, ny, p.dir);
        platz(c, PX, PY, s);
        if (k > 1.0) vogel(c, vx, vy, 0.27 * glatt((2.2 - k) / 0.12), k, pick, s < 0.4);
      },
    };
  },
};
export const varianten = [Endfassung];
