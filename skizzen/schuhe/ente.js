// Schuh "ente": Quietscheente auf Watschelsohle, der Schnabel ist die Spitze
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const GELB = "#ffd62e", HELL = "#fff07a", SATT = "#f39a0c", ORANGE = "#ff8a1f", ROST = "#e0590c", ROT = "#e8364a";
const fi = (c, bau, farbe, w) => { bau(c); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(c); c.clip(); fn(); c.restore(); };
const verlauf = (c, y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((x, i) => g.addColorStop(i / (f.length - 1), x)); return g; };
const glanz = (c, w, a, b) => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = w; c.stroke(); };
/** Geschlossene Form: [x, y] = Linie, [qx, qy, x, y] = Bogen */
const form = (...pts) => c => { c.beginPath(); pts.forEach(p => (p.length > 2 ? c.quadraticCurveTo(...p) : c.lineTo(...p))); c.closePath(); };
const kreis = (x, y, r) => c => circ(c, x, y, r);
const oval = (x, y, a, b) => c => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); };
const dreh = (c, x, y, w, fn) => { c.save(); c.translate(x, y); c.rotate(w); fn(); c.restore(); };

const rumpf = form([-1.3, -0.72], [-0.9, -0.34, -0.36, -0.3], [0.1, -0.3, 0.3, -0.46], [1.3, -0.1], [1.6, 0.2, 1.4, 0.56], [-1.0, 0.56], [-1.2, 0.3, -1.3, -0.72]);
// Sohle mit drei Schwimmzehen vorn
const sohle = form([-1.04, 0.44], [1.46, 0.44], [1.98, 0.46, 1.92, 0.72], [1.84, 0.92, 1.6, 0.82], [1.42, 0.94, 1.18, 0.83], [1.0, 0.92, 0.76, 0.86], [-0.9, 0.86], [-1.16, 0.84, -1.04, 0.44]);
const KOPF = [0.72, -0.52, 0.62];
const schopf = form([0.42, -0.98], [0.2, -1.12, 0.14, -1.36], [0.36, -1.36, 0.48, -1.24], [0.5, -1.46, 0.7, -1.56], [0.88, -1.34, 0.86, -1.02]);
// Schnabelhälften, Drehpunkt im Mundwinkel bei 0/0
const S = [1.18, -0.42];
const ober = form([-0.04, -0.2], [0.24, -0.42, 0.48, -0.22], [0.62, -0.16, 0.8, -0.22], [1.04, 0.0, 0.76, 0.1], [0, 0.1]);
const unter = form([-0.04, 0], [0.66, 0.04], [0.62, 0.42, 0.0, 0.36]);
const rachen = q => c => { c.beginPath(); c.moveTo(...S); c.arc(...S, 0.66, -0.16 * q, 0.62 * q); c.closePath(); };
const fluegel = form([0.42, -0.12], [0.35, 0.36, -0.08, 0.34], [-0.45, 0.3, -0.62, -0.12], [-0.35, 0, -0.2, -0.14], [0.1, -0.34, 0.42, -0.12]);
const SCHAUM = [[-1.08, 0.66, 0.2], [-0.8, 0.74, 0.15], [-0.6, 0.79, 0.1]];

const bogen = (t, ab, dauer) => { const u = ((t % 2.8) - ab) / dauer; return u > 0 && u < 1 ? u : 0; };
/** Quak: Schnabel geht zweimal weit auf, 0..1 */
const quak = t => Math.abs(Math.sin(bogen(t, 0.45, 0.75) * TAU));

function auge(c, x, y, r, t, lw) {
  const zu = Math.sin(bogen(t, 1.9, 0.3) * Math.PI);
  if (zu > 0.6) { c.beginPath(); c.arc(x, y + r * 0.45, r * 0.8, 1.15 * Math.PI, 1.85 * Math.PI); return stroke(c, lw * 1.3); }
  c.save(); c.translate(x, y); c.scale(1, 1 - zu * 0.7);
  fi(c, kreis(0, 0, r), "#fff", lw); fi(c, kreis(r * 0.28, r * 0.06, r * 0.54), INK); fi(c, kreis(r * 0.1, -r * 0.2, r * 0.21), "#fff"); c.restore();
}

const zufall = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Seifenblase; u = Lebenszeit 0..1, platzt am Ende mit kurzen Strahlen */
function blase(c, x, y, r, u) {
  const rand = (f, w) => { c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
  if (u > 0.8) {
    const k = (u - 0.8) / 0.2; c.globalAlpha = 1 - k; c.beginPath();
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.4, cx = Math.cos(a) * r, sy = Math.sin(a) * r; c.moveTo(x + cx * (0.7 + k * 0.3), y + sy * (0.7 + k * 0.3)); c.lineTo(x + cx * (1 + k * 0.5), y + sy * (1 + k * 0.5)); }
    rand("#12509e", 4); rand("#fff", 1.8); c.globalAlpha = 1; return;
  }
  fi(c, kreis(x, y, r), "rgba(150,225,255,.7)"); rand("#12509e", 2.2);
  c.beginPath(); c.arc(x, y, r * 0.64, 0.1, 1.4); rand("#ff7fd4", Math.max(1.2, r * 0.26));
  fi(c, kreis(x - r * 0.34, y - r * 0.36, r * 0.3), "#fff");
}
/** Entenfuß von oben, flach auf dem Boden */
function fuss(c, p, r, u) {
  c.save(); c.globalAlpha = (1 - u) * p.k; c.translate(p.x, p.y + 1); c.scale(p.dir * r * 0.5, r * 0.34);
  form([-0.9, 0], [-0.4, -0.5, 0.5, -1], [0.85, -1, 0.7, -0.5], [1.2, -0.3, 1.2, 0], [1.2, 0.3, 0.7, 0.5], [0.85, 1, 0.5, 1], [-0.4, 0.5, -0.9, 0])(c);
  c.restore(); c.save(); c.globalAlpha = Math.min(1, (1 - u) * 1.6) * p.k; c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); c.fillStyle = ORANGE; c.fill(); c.restore();
}

export const varianten = [{
  idee: "Quietscheente auf Watschelsohle",
  outline: s => [schopf, rumpf, sohle, kreis(...SCHAUM[0]), kreis(...KOPF), c => dreh(c, ...S, 0, () => ober(c)), c => dreh(c, ...S, 0, () => unter(c))].map(bau => () => bau(s.c)),
  draw(s, t = 0, lw) {
    const c = s.c, q = quak(t), w = 0.05 * Math.sin(t * 3.4) + q * 0.1;
    fi(c, sohle, verlauf(c, 0.5, 0.86, "#ffa03a", "#f0660f"), lw);
    fi(c, rumpf, verlauf(c, -0.6, 0.68, HELL, GELB, SATT), lw);
    clip(c, rumpf, () => { fi(c, oval(0.7, -0.02, 0.72, 0.3), "rgba(214,84,8,.32)"); fi(c, oval(0.3, 0.66, 1.7, 0.26), "rgba(214,84,8,.35)"); });
    glanz(c, 0.11, [-1.04, -0.32], [-0.84, -0.12, -0.6, -0.08]); glanz(c, 0.12, [1.36, 0.12], [1.42, 0.24, 1.36, 0.4]);
    dreh(c, 0.6, -1, w, () => { c.translate(-0.6, 1); fi(c, schopf, GELB, lw * 0.9); });
    if (q > 0.05) fi(c, rachen(q), "#8f1230", lw * 0.7);
    dreh(c, ...S, q * 0.62, () => { fi(c, unter, ROST, lw * 0.85); if (q > 0.2) fi(c, oval(0.32, 0.03, 0.26, 0.1), ROT); });
    fi(c, kreis(...KOPF), verlauf(c, -1.14, 0.1, HELL, GELB, "#ffb81a"), lw);
    glanz(c, 0.12, [0.28, -0.66], [0.32, -0.86, 0.5, -0.95]);
    fi(c, oval(0.86, -0.18, 0.14, 0.09), "rgba(255,100,60,.6)");
    dreh(c, ...S, -q * 0.16, () => { fi(c, ober, verlauf(c, -0.3, 0.1, "#ffb055", ORANGE), lw * 0.95); glanz(c, 0.08, [0.16, -0.17], [0.28, -0.22, 0.38, -0.14]); });
    auge(c, 0.8, -0.68, 0.26, t, lw * 0.7);
    dreh(c, -0.24, 0.14, 0.1 + q * 0.4 + 0.06 * Math.sin(t * 3), () => fi(c, fluegel, "#ffe45c", lw * 0.8));
    [[0.07, INK], [0, "#eefaff"]].forEach(([e, f]) => SCHAUM.forEach(([x, y, r], i) => fi(c, kreis(x, y - 0.02 * Math.sin(t * 3 + i * 2), r + e), f)));
  },
  // Blasen steigen in kleinen Bögen auf und platzen, dazwischen Watschelabdrücke
  spur(c, pts, r) {
    c.save(); c.lineCap = c.lineJoin = "round"; const da = pts.filter(p => p.age < 0.5);
    da.forEach(p => { if (p.id % 9 === 0) fuss(c, p, r, p.age / 0.5); });
    da.forEach(p => {
      if (p.id % 3 !== 1) return;
      const z = zufall(p.id), u = p.age / 0.5, g = r * (0.18 + 0.28 * z) * p.k * Math.min(1, 0.4 + u * 3);
      blase(c, p.x + Math.sin(u * 5 + z * 6) * 3, p.y - g - u * r * (0.4 + z * 0.75), g, u);
    });
    c.restore();
  },
}];
