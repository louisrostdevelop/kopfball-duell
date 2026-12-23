// Lupe: ein Auge wird riesig, sucht links und rechts, da landet ein Marienkäfer mitten auf dem Glas
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const LW = 0.075, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const auf = u => { const q = cl(u) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** weich zwischen Stützpunkten [zeit, wert] */
const bahn = (k, ps) => { const i = ps.findIndex(q => k < q[0]); if (i < 0) return ps[ps.length - 1][1]; if (!i) return ps[0][1]; const [a, x] = ps[i - 1], [b, y] = ps[i]; return mix(x, y, glatt((k - a) / (b - a))); };
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur */
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.4; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
const punkt = (c, x, y, R, f) => { circ(c, x, y, R); c.fillStyle = f; c.fill(); };
const an = (c, x, y, s, w, fn) => { if (s < 0.02) return; c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); fn(c); c.restore(); };
const stern = c => kleb(c, [[q => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, m = i % 2 ? 0.36 : 1; q[i ? "lineTo" : "moveTo"](Math.sin(a) * m, -Math.cos(a) * m); } q.closePath(); }, "#fff36b"]], 0.2);
/** Riesenauge, füllt das Glas (Radius R): Blick px/py -1..1, pu Größe der Pupille */
function auge(c, R, px, py, pu) {
  punkt(c, 0, 0, R, "#cfe6f7"); punkt(c, -R * 0.07, -R * 0.09, R * 0.95, "#fff");
  const x = px * R * 0.46, y = py * R * 0.46;
  punkt(c, x, y, R * 0.54, "#1487e6"); punkt(c, x + R * 0.04, y + R * 0.07, R * 0.42, "#4cc4ff"); circ(c, x, y, R * 0.54); c.lineWidth = LW * 0.8; c.strokeStyle = INK; c.stroke();
  punkt(c, x, y, R * pu, INK); punkt(c, x - R * 0.17, y - R * 0.2, R * 0.15, "#fff"); punkt(c, x + R * 0.16, y + R * 0.18, R * 0.07, "#fff");
}
/** Lupe mit Mitte 0/0, Radius R, Griff nach vorn unten; inhalt zeichnet ins Glas */
function lupe(c, R, d, inhalt) {
  c.save(); c.rotate(d > 0 ? 0.72 : Math.PI - 0.72);
  kleb(c, [[q => q.roundRect(R + 0.08, -0.08, 0.2, 0.16, 0.03), "#d98a12"], [q => q.roundRect(R + 0.24, -0.13, 0.62, 0.26, 0.13), "#e8443a"], [q => q.arc(0, 0, R + 0.16, 0, TAU), "#ffc62e"]]);
  c.fillStyle = "#ff9a86"; c.beginPath(); c.roundRect(R + 0.36, d > 0 ? -0.075 : 0.02, 0.36, 0.055, 0.03); c.fill(); c.restore();
  c.save(); circ(c, 0, 0, R); c.clip(); inhalt(c); c.rotate(-0.6); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(-R * 0.8, -R, R * 0.2, R * 2); c.restore();
  circ(c, 0, 0, R); c.strokeStyle = INK; c.lineWidth = LW * 0.8; c.stroke();
  c.lineWidth = 0.055; c.strokeStyle = "#fff2b8"; c.beginPath(); c.arc(0, 0, R + 0.08, Math.PI * 1.05, Math.PI * 1.5); c.stroke();
  c.strokeStyle = "#d98a12"; c.beginPath(); c.arc(0, 0, R + 0.09, 0.2, Math.PI * 0.62); c.stroke();
}
/** Käfer von oben, Kopf nach -y, Größe 1 = halbe Länge; flug 0..1 öffnet die Flügel */
function kaefer(c, flug, k) {
  const zap = Math.sin(k * 16) * 0.12;
  c.lineCap = "round"; for (const [f, w] of [["#fff", 0.34], [INK, 0.15]]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); for (const v of [-1, 1]) { for (const y of [-0.2, 0.2, 0.55]) { c.moveTo(v * 0.6, y); c.lineTo(v * 1.02, y + (y - 0.1) * 0.5 + zap * v); } c.moveTo(v * 0.2, -0.9); c.lineTo(v * 0.36, -1.2 + zap * 0.4); } c.stroke(); }
  if (flug > 0.05) kleb(c, [-1, 1].map(v => [q => { const a = v * (0.9 + 0.4 * Math.sin(k * 40)) * flug; q.ellipse(Math.sin(a) * 0.95, 0.15 + Math.cos(a) * 0.45, 0.42, 0.85, -a, 0, TAU); }, "#d6f3ff"]), 0.13);
  kleb(c, [[q => q.arc(0, -0.58, 0.46, 0, TAU), "#2a3566"], [q => q.ellipse(0, 0.2, 0.8, 0.76, 0, 0, TAU), "#ff3b3b"]], 0.13);
  c.fillStyle = "#ff9d8c"; c.beginPath(); c.ellipse(-0.42, -0.16, 0.2, 0.1, -0.7, 0, TAU); c.fill();
  c.lineWidth = 0.11; c.beginPath(); c.moveTo(0, -0.5); c.lineTo(0, 0.92); c.stroke();
  for (const v of [-1, 1]) { punkt(c, v * 0.36, 0.08, 0.16, INK); punkt(c, v * 0.34, 0.56, 0.15, INK); }
  for (const v of [-1, 1]) { punkt(c, v * 0.25, -0.72, 0.25, "#fff"); c.lineWidth = 0.08; c.stroke(); punkt(c, v * 0.21, -0.72, 0.11, INK); }
}
const LAND = 1.18, AB = 1.62, SITZ = 1.8;
export const varianten = [{
  idee: "Riesenauge sucht, ein Marienkäfer landet mitten auf der Lupe und bleibt auf der Nase",
  fx(c0, p, r, k, e) {
    const d = p.dir, da = k >= LAND, stoss = da ? Math.exp(-(k - LAND) * 7) : 0, weg = glatt((k - AB) / 0.2), nase = glatt((k - AB) / (SITZ - AB));
    const blick = bahn(k, [[0.28, 0], [0.4, 1], [0.58, 1], [0.7, -1]]), rot = d * (bahn(k, [[0.28, 0], [0.4, 0.1], [0.58, 0.1], [0.72, -0.14], [0.85, -0.12], [1.15, 0.06], [1.4, 0]]) * e - stoss * 0.16);
    // Lupe: hebt sich seitlich vors Auge, wächst zur Pointe, geht dann zur Seite
    const R = 0.5, gr = auf(k / 0.26) * (1 + 0.2 * glatt((k - LAND + 0.05) / 0.12)) * mix(1, 0.62, weg) * cl((2.2 - k) * 8), lx = mix(mix(1.25, 0.74, glatt(k / 0.24)), 1.12, weg), ly = mix(mix(-0.35, -0.14, glatt(k / 0.24)), -0.1, weg);
    // Käfer: Bogen außen um den Kopf (von hinten nach vorn), aufs Glas, dann auf die Nase
    const ort = z => { const w = glatt((z - 0.4) / 0.72), a = Math.PI * (1.12 - 0.98 * w), n = glatt((z - 1.0) / 0.18); return [mix(Math.cos(a) * 1.55, lx, n), mix(0.08 - Math.sin(a) * 1.62 + Math.sin(z * 17) * 0.05, ly, n)]; };
    let [bx, by] = ort(Math.min(k, LAND)); bx = mix(bx, 0.15, nase); by = mix(by, 0.2, nase) - Math.sin(nase * Math.PI) * 0.45;
    const L = Math.hypot(bx - lx, by - ly) || 1, folg = glatt((k - 0.66) / 0.14), [ax, ay] = ort(k + 0.03), kurs = Math.atan2(ax - bx, by - ay) * (1 - glatt((k - 1.02) / 0.14));
    return {
      rot, dy: -0.2 * e * r, dx: Math.sin(k * 48) * stoss * r * 0.07, sy: 1 + stoss * 0.1, mood: k > AB + 0.05 ? "happy" : "", blink: k > 0.12 && k < AB,
      front: c => {
        c.translate(p.x, p.y + r); c.rotate(rot); c.scale(r, r); c.translate(0, -1);
        an(c, d * lx, ly, gr, 0, () => lupe(c, R, d, () => {
          if (da && k < AB + 0.06) { punkt(c, 0, 0, R, "#cfe6f7"); punkt(c, -R * 0.07, -R * 0.09, R * 0.95, "#fff"); } else auge(c, R, d * mix(blick, (bx - lx) / L, folg) * (1 - weg), mix(0, (by - ly) / L, folg) * (1 - weg), 0.3);
        }));
        if (da) for (let i = 0; i < 5; i++) { const q = cl((k - LAND) / 0.26), a = -Math.PI / 2 + d * (i - 1.4) * 0.62, m = 0.98 + q * 0.25, l = 0.2 * (1 - q); if (q < 0.7) kleb(c, [[g => { g.moveTo(d * lx + Math.cos(a) * m, ly + Math.sin(a) * m); g.lineTo(d * lx + Math.cos(a) * (m + l), ly + Math.sin(a) * (m + l)); }, INK]], 0.09 * (1 - q * 0.6)); }
        const s = da ? mix(0.4 * (1 + stoss * 0.35), 0.29, nase) : mix(0.31, 0.4, glatt((k - 1.02) / 0.16)) * auf((k - 0.36) / 0.16);
        if (k > 0.36) an(c, d * bx, by, s * cl((2.2 - k) * 9), d * kurs + (da ? Math.sin(k * 11) * 0.12 : 0), () => kaefer(c, da ? Math.sin(nase * Math.PI) : 1, k));
        an(c, d * 1.42, -0.5, 0.27 * Math.sin(cl((k - 1.78) / 0.38) * Math.PI), k, stern);
      },
    };
  },
}];
