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
/** Riesenauge, füllt das Glas (Radius R): Blick px/py -1..1, pu Größe der Pupille */
function auge(c, R, px, py, pu) {
  punkt(c, 0, 0, R, "#cfe6f7"); punkt(c, -R * 0.07, -R * 0.09, R * 0.95, "#fff");
  const x = px * R * 0.46, y = py * R * 0.46;
  punkt(c, x, y, R * 0.54, "#1487e6"); punkt(c, x + R * 0.04, y + R * 0.07, R * 0.42, "#4cc4ff"); circ(c, x, y, R * 0.54); c.lineWidth = LW * 0.8; c.strokeStyle = INK; c.stroke();
  punkt(c, x, y, R * pu, INK); punkt(c, x - R * 0.17, y - R * 0.2, R * 0.15, "#fff"); punkt(c, x + R * 0.16, y + R * 0.18, R * 0.07, "#fff");
}
/** Handschuh, greift einen Stab entlang x um 0/0 */
function faust(c) {
  kleb(c, [[q => q.roundRect(-0.23, -0.21, 0.46, 0.42, 0.17), "#fff"]], 0.065);
  c.lineWidth = 0.05; c.beginPath(); for (const x of [-0.08, 0.07]) { c.moveTo(x, -0.05); c.lineTo(x, 0.17); } c.stroke();
}
const GRIFF = 0.98;
/** Lupe mit Mitte 0/0, Radius R, Griff nach vorn unten; inhalt zeichnet ins Glas */
function lupe(c, R, d, inhalt) {
  c.save(); c.scale(d, 1); c.rotate(GRIFF);
  kleb(c, [[q => q.roundRect(R + 0.08, -0.08, 0.2, 0.16, 0.03), "#d98a12"], [q => q.roundRect(R + 0.22, -0.13, 0.9, 0.26, 0.13), "#e8443a"], [q => q.arc(0, 0, R + 0.16, 0, TAU), "#ffc62e"]]);
  c.translate(R + 0.74, 0); faust(c); c.restore();
  c.save(); circ(c, 0, 0, R); c.clip(); punkt(c, 0, 0, R, "#c9ecff"); inhalt(c); c.restore();
  c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = 0.07; c.beginPath(); c.arc(0, 0, R * 0.82, Math.PI * 1.08, Math.PI * 1.4); c.stroke();
  circ(c, 0, 0, R); c.strokeStyle = INK; c.lineWidth = LW * 0.8; c.stroke();
  c.lineWidth = 0.055; c.strokeStyle = "#fff2b8"; c.beginPath(); c.arc(0, 0, R + 0.08, Math.PI * 1.05, Math.PI * 1.5); c.stroke();
}
/** Käfer von oben, Kopf nach -y, Größe 1 = halbe Länge; flug 0..1 öffnet die Flügel, rand = weißer Aufkleberrand */
function kaefer(c, flug, k, rand = true) {
  const zap = Math.sin(k * 16) * 0.08, beine = q => { for (const v of [-1, 1]) { for (const y of [-0.15, 0.25, 0.62]) { q.moveTo(v * 0.5, y); q.lineTo(v * 1.0, y + (y - 0.2) * 0.45 + zap * v); } q.moveTo(v * 0.2, -0.8); q.lineTo(v * 0.4, -1.22 + zap * 0.4); } };
  const fluegel = flug > 0.05 ? [-1, 1].map(v => [q => { const a = v * (0.9 + 0.4 * Math.sin(k * 40)) * flug; q.moveTo(0, 0); q.ellipse(Math.sin(a) * 0.95, 0.15 + Math.cos(a) * 0.45, 0.42, 0.85, -a, 0, TAU); }, "#d6f3ff"]) : [];
  const leib = [[q => q.arc(0, -0.58, 0.48, 0, TAU), "#2a3566"], [q => q.ellipse(0, 0.2, 0.8, 0.76, 0, 0, TAU), "#ff3b3b"]];
  c.lineCap = c.lineJoin = "round"; if (rand) { c.strokeStyle = "#fff"; c.lineWidth = 0.46; for (const q of [beine, ...fluegel.map(f => f[0]), ...leib.map(f => f[0])]) { c.beginPath(); q(c); c.stroke(); } }
  c.strokeStyle = INK; c.lineWidth = 0.2; c.beginPath(); beine(c); c.stroke();
  c.lineWidth = 0.13; for (const [q, f] of [...fluegel, ...leib]) { c.beginPath(); q(c); c.fillStyle = f; c.fill(); c.stroke(); }
  c.fillStyle = "#ff9d8c"; c.beginPath(); c.ellipse(-0.42, -0.16, 0.2, 0.1, -0.7, 0, TAU); c.fill();
  c.lineWidth = 0.11; c.beginPath(); c.moveTo(0, -0.5); c.lineTo(0, 0.92); c.stroke();
  for (const v of [-1, 1]) { punkt(c, v * 0.36, 0.08, 0.17, INK); punkt(c, v * 0.34, 0.56, 0.15, INK); }
  for (const v of [-1, 1]) { punkt(c, v * 0.27, -0.72, 0.28, "#fff"); c.lineWidth = 0.08; c.stroke(); punkt(c, v * 0.21, -0.72, 0.13, INK); }
}
/** Gesicht ab dem Fund: Staunen (freies Auge riesig, Mund offen), dann Schielen auf die Nase mit breitem Grinsen */
function gesicht(c, d, nase, g) {
  c.lineJoin = c.lineCap = "round"; c.strokeStyle = INK;
  const m = d * 0.14, y = mix(-0.08, -0.24, nase);
  for (const v of [-1, 1]) { const x = m + v * d * mix(0.28, 0.33, nase);
    c.lineWidth = 0.06; c.beginPath(); c.ellipse(x, y, 0.25, 0.3 * g, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.stroke();
    const px = x + mix(d * 0.09, -v * d * 0.12, nase), py = y + mix(-0.02, 0.12, nase); punkt(c, px, py, 0.11, INK); punkt(c, px - 0.035, py - 0.04, 0.035, "#fff");
    c.lineWidth = 0.1; c.beginPath(); c.moveTo(x - 0.17, y - 0.43 + v * d * 0.03); c.quadraticCurveTo(x, y - 0.52, x + 0.17, y - 0.43 - v * d * 0.03); c.stroke(); }
  const b = mix(0.17, 0.46, nase), o = mix(0.32, 0.36, nase), h = mix(0.44, 0.36, nase) * g, t = nase > 0.5 ? 0 : 0.14;
  const mund = () => { c.beginPath(); c.moveTo(m - b, o + t); c.bezierCurveTo(m - b, o - t * 0.6, m + b, o - t * 0.6, m + b, o + t); c.bezierCurveTo(m + b * 0.95, o + h * 1.2, m - b * 0.95, o + h * 1.2, m - b, o + t); c.closePath(); };
  mund(); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff6b7d"; c.beginPath(); c.ellipse(m, o + h, b * 0.7, 0.13, 0, 0, TAU); c.fill(); if (nase > 0.5) { c.fillStyle = "#fff"; c.fillRect(m - 0.5, o - 0.05, 1, 0.14); } c.restore(); mund(); c.lineWidth = 0.065; c.stroke();
}
const LAND = 1.0, AB = 1.46, SITZ = 1.7;
export const varianten = [{
  idee: "Riesenauge sucht, plötzlich sitzt ein Marienkäfer riesig in der Lupe und hüpft auf die Nase",
  fx(c0, p, r, k, e) {
    const d = p.dir, da = k >= LAND, stoss = da ? Math.exp(-(k - LAND) * 7) : 0, weg = glatt((k - AB) / 0.2), nase = glatt((k - AB) / (SITZ - AB)), imGlas = da && k < AB, dy = -mix(0.3, 0.42, nase) * e;
    const blick = bahn(k, [[0.22, 0], [0.34, 1], [0.5, 1], [0.62, -1]]), rot = d * (bahn(k, [[0.22, 0], [0.34, 0.1], [0.5, 0.1], [0.64, -0.12], [0.75, -0.1], [0.95, 0.04], [1.2, 0]]) * e - stoss * 0.16);
    // Lupe: hebt sich seitlich vors Auge, wächst zum Fund, geht dann zur Seite
    const R = 0.5, gross = glatt((k - LAND + 0.06) / 0.12) * (1 - weg), gr = auf(k / 0.26) * (1 + 0.16 * gross - 0.3 * weg) * cl((2.2 - k) * 8), lx = mix(mix(1.3, 0.88, glatt(k / 0.24)) + 0.12 * gross, 1.3, weg), ly = mix(mix(0, -0.2, glatt(k / 0.24)) - 0.1 * gross, -0.12, weg);
    // Käfer: Bogen außen um den Kopf (von hinten nach vorn), aufs Glas, dann auf die Nase
    const ort = z => { const w = glatt((z - 0.26) / 0.66), a = Math.PI * (1.1 - 0.86 * w), n = glatt((z - 0.84) / 0.16); return [mix(Math.cos(a) * 1.5, lx, n), mix(0.08 - Math.sin(a) * 1.5 + Math.sin(z * 17) * 0.05, ly, n)]; };
    let [bx, by] = ort(Math.min(k, LAND)); bx = mix(bx, 0.14, nase); by = mix(by, 0.02, nase) - Math.sin(nase * Math.PI) * 0.45;
    const L = Math.hypot(bx - lx, by - ly) || 1, folg = glatt((k - 0.56) / 0.14), [ax, ay] = ort(k + 0.03), kurs = Math.atan2(ax - bx, by - ay) * (1 - glatt((k - 0.86) / 0.12));
    return {
      rot, dy: dy * r, dx: Math.sin(k * 48) * stoss * r * 0.07, sy: 1 + stoss * 0.1, blink: k > 0.12 && k < 2.14,
      face: c => { if (!da || k > 2.14) return; c.translate(p.x, p.y); c.scale(r, r); gesicht(c, d, nase, auf((k - LAND) / 0.12)); },
      front: c => {
        c.translate(p.x, p.y + r); c.rotate(rot); c.scale(r, r); c.translate(0, -1);
        an(c, d * lx, ly, gr, 0, () => lupe(c, R, d, () => {
          if (imGlas) an(c, 0, 0.13, 0.48 * auf((k - LAND) / 0.16), Math.sin(k * 11) * 0.1, () => kaefer(c, 0, k, false));
          else if (!da) auge(c, R, d * mix(blick, (bx - lx) / L, folg), mix(0, (by - ly) / L, folg), 0.3);
        }));
        if (da) for (let i = 0; i < 5; i++) { const q = cl((k - LAND) / 0.3), a = -Math.PI / 2 + d * (i - 1.2) * 0.5, m = 1.0 + q * 0.15, l = 0.2 * (1 - q); if (q < 0.8) kleb(c, [[g => { g.moveTo(d * lx + Math.cos(a) * m, ly + Math.sin(a) * m); g.lineTo(d * lx + Math.cos(a) * (m + l), ly + Math.sin(a) * (m + l)); }, INK]], 0.1 * (1 - q * 0.5)); }
        if (k > 0.26 && !imGlas) an(c, d * bx, by, mix(0.36, 0.33, nase) * auf((k - 0.26) / 0.16) * cl((2.2 - k) * 9), d * kurs + (da ? Math.sin(k * 11) * 0.1 : 0), () => kaefer(c, da ? Math.sin(nase * Math.PI) : 1, k));
      },
    };
  },
}];
