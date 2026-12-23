// Schuh "raupe": gelber Raupenschuh mit Kabine als Schaft und Räumschild, die Kette läuft mit, das Warnlicht dreht gemächlich
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const GELB = "#ffc91f", HELL = "#ffe574", SATT = "#f09a00", STAHL = "#c3cde0", DUNKEL = "#2c3350", GLAS = "#a5e6ff", ERDE = "#8a5630", ERDTIEF = "#5a3418";
const fi = (c, bau, farbe, w) => { bau(c); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(c); c.clip(); fn(); c.restore(); };
const strich = (c, farbe, w, pts) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
const verlauf = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
/** Geschlossene Form: [x, y] = Linie, [qx, qy, x, y] = Bogen */
const form = (...pts) => c => { c.beginPath(); pts.forEach(p => (p.length > 2 ? c.quadraticCurveTo(...p) : c.lineTo(...p))); c.closePath(); };
const kasten = (x, y, b, h, r) => c => { c.beginPath(); c.roundRect(x, y, b, h, r); };
const kreis = (x, y, r) => c => circ(c, x, y, r);

// Kabine und Haube in einem Zug: hoher Schaft, abfallender Rist, runde Kappe
const schuh = form([-1.04, 0.4], [-1.0, -0.98], [-0.04, -0.98], [0.02, -0.66, 0.3, -0.64], [0.6, -0.76, 0.96, -0.76], [1.58, -0.72, 1.56, 0.4]);
const dach = kasten(-1.14, -1.16, 1.24, 0.25, 0.1);
const fenster = form([-0.76, -0.34], [-0.74, -0.76], [-0.2, -0.76], [-0.08, -0.34]);
const schild = form([1.7, -0.44], [1.94, -0.56, 2.16, -0.44], [1.96, 0.2, 2.26, 0.78], [2.0, 0.94, 1.7, 0.84], [1.5, 0.2, 1.7, -0.44]);
const LICHT = [-0.52, -1.28], dom = kasten(-0.72, -1.42, 0.4, 0.34, 0.17);
const KETTE = [-1.14, 0.14, 2.66, 0.73];
const innen = e => kasten(KETTE[0] + e, KETTE[1] + e, KETTE[2] - 2 * e, KETTE[3] - 2 * e, KETTE[3] / 2 - e);

/** Laufende Kette: große Glieder wandern als Strichelung um den Umfang */
function kette(c, t, lw) {
  const h = KETTE[3] - 0.24, d = (2 * (KETTE[2] - 0.24 - h) + Math.PI * h) / 12;
  fi(c, innen(0), INK, lw * 0.8);
  c.save(); c.lineCap = "butt"; c.setLineDash([d * 0.72, d * 0.28]); c.lineDashOffset = -t * 1.1; innen(0.11)(c); c.strokeStyle = STAHL; c.lineWidth = 0.18; c.stroke(); c.restore();
  fi(c, innen(0.24), DUNKEL);
  [-0.72, 1.1].forEach(x => {
    fi(c, kreis(x, 0.505, 0.25), GELB, lw * 0.7);
    [0, 1].forEach(i => fi(c, kreis(x + Math.cos(t * 2.4 + i * Math.PI) * 0.12, 0.505 + Math.sin(t * 2.4 + i * Math.PI) * 0.12, 0.055), INK));
  });
}
/** Drehlicht: drei kurze Strahlen wandern von Seite zu Seite, eine Runde in 1,8 s */
function warnlicht(c, t, lw) {
  const [x, y] = LICHT, a = t * TAU / 1.8, q = Math.sin(a), s = Math.sign(q);
  c.save(); c.globalAlpha = Math.abs(q);
  [-1, -0.5, 0].forEach(w => { const cx = Math.cos(w) * s, sy = Math.sin(w), l = 0.5 + 0.16 * Math.abs(q); const p = [[x + cx * 0.42, y + sy * 0.42], [x + cx * l, y + sy * l]]; strich(c, INK, 0.17, p); strich(c, "#ffd34a", 0.09, p); });
  c.restore();
  fi(c, dom, "#ff7a1a", lw * 0.8);
  clip(c, dom, () => { c.globalAlpha = 0.4 + 0.6 * Math.max(0, Math.cos(a)); fi(c, kreis(x + q * 0.14, y + 0.02, 0.12), "#fff3b0"); });
}
function auge(c, x, y, r, t, lw) {
  const u = (t % 3) - 2.05, zu = u > 0 && u < 0.3 ? Math.sin(u / 0.3 * Math.PI) : 0, rund = kreis(x, y, r), b = 0.05 * Math.sin(t * 1.5);
  fi(c, rund, "#fff");
  clip(c, rund, () => {
    fi(c, kreis(x + r * 0.24 + b, y + 0.03, r * 0.54), INK); fi(c, kreis(x + r * 0.04 + b, y - r * 0.2, r * 0.2), "#fff");
    if (zu > 0.02) { // Lider treffen sich in einer geschwungenen Linie
      const o = y - r + 1.15 * r * zu, un = y + r - 0.85 * r * zu;
      fi(c, kasten(x - r, y - r, 2 * r, o - y + r, 0), GELB); fi(c, kasten(x - r, un, 2 * r, r, 0), GELB); strich(c, INK, 0.1, [[x - r, o - 0.04], [x - r * 0.4, o + 0.03], [x + r * 0.4, o + 0.03], [x + r, o - 0.04]]);
    }
  });
  rund(c); stroke(c, lw);
}

const zufall = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Erdkrümel fliegt im Bogen nach hinten weg und landet */
function kruemel(c, p, r, u, z) {
  const g = r * (0.15 + 0.12 * z) * p.k * (1 - u * 0.4), x = p.x - p.dir * u * r * (0.3 + z * 0.6), y = p.y - g - Math.sin(Math.min(1, u * 1.5) * Math.PI) * r * (0.35 + 0.5 * z);
  c.save(); c.globalAlpha = Math.min(1, (1 - u) * 2.5); c.translate(x, y); c.rotate(z * 6 + u * 5);
  fi(c, kasten(-g, -g * 0.8, 2 * g, 1.6 * g, g * 0.5), z > 0.5 ? "#a86a3a" : ERDE); stroke(c, 1.6); c.restore();
}

export const varianten = [{
  idee: "Raupenschuh mit Schild und Warnlicht",
  outline: s => [dom, dach, schuh, innen(0), schild].map(bau => () => bau(s.c)),
  draw(s, t = 0, lw) {
    const c = s.c, d = -0.05 - 0.05 * Math.sin(t * 2.2);
    warnlicht(c, t, lw);
    c.save(); c.translate(0, 0.012 * Math.sin(t * 17)); // leises Motortuckern
    fi(c, schuh, verlauf(c, -0.9, 0.3, HELL, SATT), lw);
    clip(c, schuh, () => { // Warnstreifen am Kabinensockel
      fi(c, kasten(-1.2, -0.16, 1.3, 0.4, 0), GELB); c.fillStyle = INK;
      [-1.16, -0.52].forEach(x => { form([x, 0.24], [x + 0.36, -0.16], [x + 0.68, -0.16], [x + 0.32, 0.24])(c); c.save(); c.clip(); c.fillRect(-1.2, -0.16, 1.28, 0.4); c.restore(); });
      strich(c, INK, 0.07, [[-1.2, -0.17], [0.08, -0.17], [0.08, 0.3]]);
    });
    schuh(c); stroke(c, lw);
    fi(c, fenster, GLAS, lw * 0.7); clip(c, fenster, () => strich(c, "#fff", 0.13, [[-0.64, -0.3], [-0.42, -0.84]]));
    fi(c, dach, GELB, lw * 0.9);
    const senkel = [[0.2, -0.64], [0.46, -0.7]].map(([x, y]) => [[x, y], [x + 0.1, y + 0.32]]);
    senkel.forEach(l => strich(c, INK, 0.24, l)); senkel.forEach(l => strich(c, "#fff", 0.12, l));
    auge(c, 0.99, -0.25, 0.34, t, lw * 0.7);
    c.restore();
    kette(c, t, lw);
    const arm = [[1.1, 0.5], [1.76, 0.3 + d]]; strich(c, INK, 0.32, arm); strich(c, SATT, 0.16, arm); fi(c, kreis(1.1, 0.5, 0.08), INK);
    c.save(); c.translate(0, d);
    fi(c, schild, verlauf(c, -0.3, 0.8, "#b4c2da", "#8797b8"), lw);
    clip(c, schild, () => { c.beginPath(); c.moveTo(2.06, -0.5); c.quadraticCurveTo(1.82, 0.2, 2.16, 0.9); c.strokeStyle = "#ffffff"; c.lineWidth = 0.3; c.stroke(); });
    schild(c); stroke(c, lw); c.restore();
  },
  // Kettenabdruck am Boden, Staubwölkchen und fliegende Krümel
  spur(c, pts, r) {
    c.save(); const da = pts.filter(p => p.age < 0.5).map(p => ({ ...p, u: p.age / 0.5, z: zufall(p.id) }));
    da.forEach(p => { if (p.id % 2) return; c.globalAlpha = Math.min(1, (1 - p.u) * 2) * p.k; fi(c, form([p.x - 5, p.y + 6], [p.x - 1.5, p.y - 1], [p.x + 5, p.y - 1], [p.x + 1.5, p.y + 6]), ERDTIEF); });
    const staub = da.filter(p => p.id % 7 === 0);
    [[1.7, ERDTIEF], [0, "#e2b583"]].forEach(([e, f]) => staub.forEach(p => {
      const g = r * (0.16 + 0.2 * Math.sin(Math.min(1, p.u + 0.15) * Math.PI)) * p.k, y = p.y - g * 0.7 - p.u * r * 0.35;
      c.globalAlpha = Math.min(1, (1 - p.u) * 2); c.fillStyle = f; [[0, 0, 1], [-0.9, 0.2, 0.7], [0.9, 0.25, 0.65]].forEach(([dx, dy, k]) => { circ(c, p.x + dx * g, y + dy * g, g * k + e); c.fill(); });
    }));
    c.globalAlpha = 1; da.forEach(p => { if (p.id % 4 === 1) kruemel(c, p, r, p.u, p.z); }); c.restore();
  },
}];
