// Lupe: ein Auge wird riesig, sucht links und rechts und findet etwas
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const LW = 0.075, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); };
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** weich zwischen Stützpunkten [zeit, wert] */
const bahn = (k, ps) => { if (k <= ps[0][0]) return ps[0][1]; for (let i = 1; i < ps.length; i++) if (k < ps[i][0]) { const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * glatt((k - a) / (b - a)); } return ps[ps.length - 1][1]; };
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur */
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.4; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
const lokal = (c, p, r, fn) => { c.save(); c.translate(p.x, p.y); c.scale(r, r); fn(c); c.restore(); };
/** Riesenauge: R Radius der Iris-Kugel, px/py Blick -1..1, pu Pupille 0..1, zu = Lid 0..1 */
function auge(c, x, y, R, px, py, pu, iris, zu = 0, lw = LW * 0.8) {
  R = Math.max(0.05, R);
  c.save(); circ(c, x, y, R); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip();
  c.fillStyle = "rgba(120,180,230,.35)"; c.beginPath(); c.arc(x, y, R, 0, TAU); c.arc(x + R * 0.1, y + R * 0.14, R * 0.95, 0, TAU, true); c.fill();
  const ix = x + px * R * 0.42, iy = y + py * R * 0.42;
  circ(c, ix, iy, R * 0.56); c.fillStyle = iris; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
  circ(c, ix, iy, R * (0.2 + 0.26 * pu)); c.fillStyle = INK; c.fill();
  c.fillStyle = "#fff"; circ(c, ix - R * 0.2, iy - R * 0.22, R * 0.15); c.fill(); circ(c, ix + R * 0.17, iy + R * 0.2, R * 0.075); c.fill();
  if (zu > 0) { c.beginPath(); c.rect(x - R * 1.1, y - R * 1.1, R * 2.2, R * 2.2 * zu); c.fillStyle = "#8ad0f5"; c.fill(); c.stroke(); }
  c.restore(); circ(c, x, y, R); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
  if (zu > 0.7) { c.lineCap = "round"; c.lineWidth = lw * 1.5; c.beginPath(); c.arc(x, y + R * 0.3, R * 0.55, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  c.restore();
}
/** Lupe mit Mitte 0/0, Radius R, Griff in Richtung wi; inhalt zeichnet ins Glas */
function lupe(c, R, wi, L, ring, griff, inhalt) {
  c.save(); c.rotate(wi);
  kleb(c, [[q => q.roundRect(R + 0.1, -0.06, 0.18, 0.12, 0.03), "#ffd84a"], [q => q.roundRect(R + 0.23, -0.115, L - 0.06, 0.23, 0.11), griff], [q => q.arc(0, 0, R + 0.15, 0, TAU), ring]]);
  c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 0.05; c.beginPath(); c.moveTo(R + 0.34, -0.045); c.lineTo(R + L * 0.8, -0.045); c.stroke();
  c.restore();
  circ(c, 0, 0, R); c.fillStyle = "#bfeaff"; c.fill(); c.save(); c.clip(); inhalt(c); c.restore();
  circ(c, 0, 0, R); c.strokeStyle = INK; c.lineWidth = LW * 0.8; c.stroke();
  c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 0.05; c.beginPath(); c.arc(0, 0, R + 0.075, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
}
/** front dreht nicht mit dem Kopf: um den Bodenpunkt nachdrehen */
const dreh = (c, p, r, w) => { c.translate(p.x, p.y + r); c.rotate(w); c.translate(-p.x, -p.y - r); };
const glanz = (c, R, a) => { c.save(); circ(c, 0, 0, R); c.clip(); c.rotate(-0.6); c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(-R * 0.75, -R * 1.2, R * 0.22, R * 2.4); c.fillRect(-R * 0.42, -R * 1.2, R * 0.09, R * 2.4); c.restore(); };
const funkel = (c, x, y, s, f) => { if (s < 0.02) return; c.save(); c.translate(x, y); c.scale(s, s); kleb(c, [[q => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = i % 2 ? 0.36 : 1; q[i ? "lineTo" : "moveTo"](Math.sin(a) * d, -Math.cos(a) * d); } q.closePath(); }, f]], 0.17); c.restore(); };
function klee(c, s, w) {
  if (s <= 0.02) return; c.save(); c.scale(s, s); c.rotate(w); c.lineCap = "round";
  for (const [l, f] of [[0.24, "#fff"], [0.15, INK], [0.07, "#2fae4a"]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.1, -0.2, 0, -0.42); c.stroke(); }
  c.translate(0, -0.52); const b = [0, 1, 2, 3].map(i => { const a = i * TAU / 4 + 0.785, x = Math.cos(a) * 0.2, y = Math.sin(a) * 0.2; return [q => { q.moveTo(0, 0); q.bezierCurveTo(x * 0.4 - y * 1.5, y * 0.4 + x * 1.5, x * 2.3 - y * 0.9, y * 2.3 + x * 0.9, x * 1.5, y * 1.5); q.bezierCurveTo(x * 2.3 + y * 0.9, y * 2.3 - x * 0.9, x * 0.4 + y * 1.5, y * 0.4 - x * 1.5, 0, 0); }, i > 1 ? "#6fe06a" : "#3cc653"]; });
  kleb(c, b, 0.06); c.restore();
}
// A ------------------------------------------------------------
const A = {
  idee: "Riesenauge sucht und findet ein Kleeblatt",
  fx(c0, p, r, k, e) {
  const d = p.dir, blick = bahn(k, [[0.35, 0], [0.5, 1], [0.82, 1], [0.98, -1], [1.28, -1], [1.42, -0.95]]), fund = cl((k - 1.38) * 6), hops = Math.max(0, Math.sin(cl((k - 1.42) / 0.32) * Math.PI)), da = auf(k / 0.3) * e;
  return {
    dx: d * blick * r * 0.16 * e, dy: -hops * r * 0.22, feet: true, rot: d * blick * 0.1 * e, sy: 1 + hops * 0.05, mood: fund > 0.5 ? "happy" : "", blink: k > 0.16 && fund < 0.5,
    front: c => { c.save(); dreh(c, p, r, d * blick * 0.1 * e); lokal(c, p, r, () => {
      const u = glatt(k / 0.26) * e; c.translate(d * (0.56 + (1 - u) * 0.8), -0.02 + (1 - u) * 0.9); const s = Math.max(0.01, da); c.scale(s, s);
      const gr = 0.2 + 0.36 * auf((k - 0.2) / 0.28);
      lupe(c, 0.56, d > 0 ? 0.8 : Math.PI - 0.8, 0.56, "#ffc62e", "#e0503a", () => { auge(c, 0, 0, Math.max(0.05, gr) * (1 + 0.05 * hops), d * blick, fund * 0.55 - 0.05, 0.5 + 0.5 * fund, "#35b6ff"); });
      glanz(c, 0.56, 0.3);
    }); c.restore(); c.translate(-d * blick * r * 0.16 * e, hops * r * 0.22); lokal(c, p, r, () => {
      const b = auf((k - 1.32) / 0.25) * e; c.save(); c.translate(-d * 1.22, 1); klee(c, b * 1.15, Math.sin(k * 9) * 0.12); c.restore();
      [[-1.5, 0.02, 0], [-0.92, -0.02, 0.1], [-1.22, -0.2, 0.05]].forEach(([x, y, v]) => funkel(c, d * x, y, 0.17 * Math.sin(cl((k - 1.45 - v) / 0.5) * Math.PI), "#fff36b"));
    }); },
  };
  },
};
// B ------------------------------------------------------------
function kaefer(c, s, w, flug, k) {
  c.save(); c.rotate(w); c.scale(s, s);
  if (flug > 0.05) { c.fillStyle = "rgba(255,255,255,.85)"; c.strokeStyle = INK; c.lineWidth = 0.09; for (const v of [-1, 1]) { c.save(); c.rotate(v * (0.55 + 0.35 * Math.sin(k * 34)) * flug); c.beginPath(); c.ellipse(-0.35, v * 0.75, 0.32, 0.72, v * 0.3, 0, TAU); c.fill(); c.stroke(); c.restore(); } }
  kleb(c, [[q => q.arc(0.62, 0, 0.4, 0, TAU), INK], [q => q.ellipse(-0.1, 0, 0.8, 0.72, 0, 0, TAU), "#ff3f3f"]], 0.15);
  c.fillStyle = "#ff8a7a"; c.beginPath(); c.ellipse(-0.2, -0.42, 0.34, 0.12, -0.2, 0, TAU); c.fill();
  c.strokeStyle = INK; c.lineWidth = 0.13; c.beginPath(); c.moveTo(-0.88, 0); c.lineTo(0.5, 0); c.stroke();
  c.fillStyle = INK; for (const [x, y] of [[0.2, -0.36], [0.2, 0.36], [-0.4, -0.32], [-0.4, 0.32]]) { circ(c, x, y, 0.17); c.fill(); }
  c.fillStyle = "#fff"; circ(c, 0.74, -0.2, 0.15); c.fill(); circ(c, 0.74, 0.2, 0.15); c.fill(); c.fillStyle = INK; circ(c, 0.8, -0.2, 0.07); c.fill(); circ(c, 0.8, 0.2, 0.07); c.fill();
  c.restore();
}
const B = {
  idee: "Marienkäfer landet mitten auf der Lupe",
  fx(c0, p, r, k, e) {
    const d = p.dir, da = k > 1.42 ? 1 : 0, sch = Math.exp(-Math.max(0, k - 1.42) * 7) * da;
    const w = bahn(k, [[0.25, 0], [1.05, 1], [1.42, 1.36]]), an = glatt((k - 1.1) / 0.32);
    // Bogen von hinten unten über den Kopf nach vorn, dann auf das Glas
    const a = Math.PI * (1.02 - w), rx = 1.42, bx0 = d * Math.cos(a) * rx, by0 = -0.05 - Math.sin(a) * 1.42 + Math.sin(k * 13) * 0.07, zx = d * 0.62, zy = -0.12;
    const bx = bx0 + (zx - bx0) * an, by = by0 + (zy - by0) * an, L = Math.hypot(bx - zx, by - zy) || 1, bl = cl(L * 2), rot = d * bahn(k, [[0.2, 0], [0.4, -0.16], [0.75, -0.05], [1.1, 0.14], [1.45, 0]]) * e - d * sch * 0.16;
    return {
      rot, dx: Math.sin(k * 50) * sch * r * 0.06, mood: k > 1.72 ? "happy" : "", blink: k > 0.16 && k < 1.72, sy: 1 + sch * 0.09,
      front: c => { c.save(); dreh(c, p, r, rot); lokal(c, p, r, () => {
        const u = glatt(k / 0.24) * e; c.translate(d * 0.6, 0.0 + (1 - u) * 1.1); c.scale(Math.max(0.01, u), Math.max(0.01, u));
        lupe(c, 0.6, d > 0 ? 1.2 : Math.PI - 1.2, 0.52, "#2fd3c4", "#7a4be0", () => auge(c, 0, 0, 0.2 + 0.4 * auf((k - 0.18) / 0.26), (bx - zx) / L * bl, (by - zy) / L * bl, da ? 0.15 + 0.85 * glatt((k - 1.6) / 0.2) : 0.6, "#5bd15a", 0));
        glanz(c, 0.6, 0.28);
      }); c.restore(); c.translate(-Math.sin(k * 50) * sch * r * 0.06, 0); lokal(c, p, r, () => {
        // Flugbahn als Punkte
        if (!da) for (let i = 1; i < 6; i++) { const ww = Math.max(0, w - i * 0.075), aa = Math.PI * (1.02 - ww); if (ww <= 0 || an > 0.6) continue; c.fillStyle = "#fff"; c.globalAlpha = (1 - i / 6) * e * (1 - an); circ(c, d * Math.cos(aa) * rx, -0.05 - Math.sin(aa) * 1.42, 0.05); c.fill(); }
        c.globalAlpha = 1; c.translate(bx, by); const s = (0.2 + 0.09 * an) * cl((k - 0.1) * 6) * e * (1 + sch * 0.3); if (s > 0.01) kaefer(c, s, da ? -d * 0.9 + Math.sin(k * 12) * 0.12 : Math.atan2(-Math.cos(a) * 0.9, d * Math.sin(a)), 1 - an, k);
      }); lokal(c, p, r, () => { if (da) for (let i = 0; i < 6; i++) { const q = cl((k - 1.42) / 0.35), aa = i / 6 * TAU + 0.3; c.strokeStyle = "#fff"; c.lineCap = "round"; c.lineWidth = 0.07 * (1 - q); if (q < 1) { c.beginPath(); c.moveTo(zx + Math.cos(aa) * (0.76 + q * 0.15), zy + Math.sin(aa) * (0.76 + q * 0.15)); c.lineTo(zx + Math.cos(aa) * (0.8 + q * 0.32), zy + Math.sin(aa) * (0.8 + q * 0.32)); c.stroke(); } } }); },
    };
  },
};
// C ------------------------------------------------------------
const C = {
  idee: "Riesenlupe vor dem ganzen Gesicht, Zwinkern",
  fx(c0, p, r, k, e) {
    const d = p.dir, x = bahn(k, [[0.25, 0], [0.45, 1], [0.8, 1], [1.0, -1], [1.32, -1], [1.5, 0]]), nah = auf((k - 1.45) / 0.25) * cl((2.2 - k) * 6) * (k > 1.45 ? 1 : 0), zw = Math.sin(cl((k - 1.68) / 0.26) * Math.PI);
    const u = glatt(k / 0.24) * e;
    return {
      rot: x * 0.12 * d * e, sc: 1 - 0.04 * nah, dir: x * d < -0.2 ? -1 : x * d > 0.2 ? 1 : d,
      front: c => lokal(c, p, r, () => {
        c.translate(d * (x * 0.42 + (1 - u) * 1.2), -0.05 + (1 - u) * 1.0 - Math.abs(x) * 0.03); c.rotate(d * x * 0.1); const s = Math.max(0.01, u * (0.94 + 0.16 * nah)); c.scale(s, s);
        lupe(c, 0.82, d > 0 ? 1.05 : Math.PI - 1.05, 0.5, "#ff5d8f", "#3b6cff", () => {
          const g = c.createRadialGradient(-0.3, -0.35, 0.1, 0, 0, 0.85); g.addColorStop(0, "#e9fbff"); g.addColorStop(1, "#93d6f7"); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
          const w = 0.4 * auf((k - 0.16) / 0.26);
          auge(c, -0.37, -0.12, w * (d > 0 ? 0.92 : 1.12), d * x, 0.05, 0.55 + 0.35 * nah, "#9a63ff", d < 0 ? 0 : zw); auge(c, 0.37, -0.12, w * (d > 0 ? 1.12 : 0.92), d * x, 0.05, 0.55 + 0.35 * nah, "#9a63ff", d < 0 ? zw : 0);
          c.beginPath(); if (nah > 0.4) { c.moveTo(-0.36, 0.4); c.quadraticCurveTo(0, 0.95, 0.36, 0.4); c.closePath(); c.fillStyle = "#7a1f2b"; c.fill(); } else c.ellipse(d * x * 0.12, 0.54, 0.1, 0.12, 0, 0, TAU), c.fillStyle = "#7a1f2b", c.fill();
          c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = 0.065; c.stroke(); if (nah > 0.4) { c.fillStyle = "#fff"; c.beginPath(); c.roundRect(-0.15, 0.4, 0.3, 0.16, 0.04); c.fill(); c.lineWidth = 0.045; c.stroke(); c.beginPath(); c.moveTo(0, 0.4); c.lineTo(0, 0.55); c.stroke(); }
        });
        glanz(c, 0.82, 0.24); funkel(c, d * 0.62, -0.66, 0.26 * Math.sin(cl((k - 1.72) / 0.4) * Math.PI), "#fff");
      }),
    };
  },
};
export const varianten = [A, B, C];
