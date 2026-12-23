// Schuh "raupe": gelber Turnschuh auf laufender Raupenkette, hebt sein Räumschild und lässt es fallen, das Warnlicht schwenkt
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const GELB = "#ffc91f", HELL = "#ffe574", SATT = "#f09a00", STAHL = "#c3cde0", ERDE = "#8a5630", ERDTIEF = "#5a3418";
const fi = (c, bau, farbe, w) => { bau(c); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(c); c.clip(); fn(); c.restore(); };
const strich = (c, farbe, w, pts) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
const verlauf = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
/** Geschlossene Form: [x, y] = Linie, [qx, qy, x, y] = Bogen */
const form = (...pts) => c => { c.beginPath(); pts.forEach(p => (p.length > 2 ? c.quadraticCurveTo(...p) : c.lineTo(...p))); c.closePath(); };
const kasten = (x, y, b, h, r) => c => { c.beginPath(); c.roundRect(x, y, b, h, r); };
const kreis = (x, y, r) => c => circ(c, x, y, r);

// Turnschuh: hoher Schaft, runde Kappe mit großem Auge; Räumschild und Drehlicht machen ihn zur Raupe
const schuh = form([-1.0, 0.4], [-1.1, -0.3, -1.0, -0.95], [0.02, -0.95], [0.1, -0.62, 0.46, -0.6], [1.5, -0.8, 1.42, 0.4]);
const bund = kasten(-1.16, -1.1, 1.3, 0.36, 0.18);
const schild = form([1.5, -0.38], [1.84, -0.52, 2.16, -0.38], [1.96, 0.16, 2.24, 0.74], [2.1, 0.9, 1.6, 0.84], [1.36, 0.2, 1.5, -0.38]);
const kante = kasten(1.3, 0.38, 1.1, 0.7, 0);
const LICHT = [-0.51, -1.2], dom = kasten(-0.8, -1.52, 0.58, 0.58, 0.27);
const KETTE = [-1.14, 0.1, 2.56, 0.77], GELENK = [0.86, 0.48];
const innen = e => kasten(KETTE[0] + e, KETTE[1] + e, KETTE[2] - 2 * e, KETTE[3] - 2 * e, KETTE[3] / 2 - e);

/** Laufende Kette: acht große Glieder wandern um den Umfang, zwei gelbe machen das Laufen sichtbar */
function kette(c, t, lw) {
  const h = KETTE[3] - 0.26, d = (2 * (KETTE[2] - 0.26 - h) + Math.PI * h) / 8, y = GELENK[1], a = t * 3;
  fi(c, innen(0), INK, lw * 0.8);
  c.save(); c.lineCap = "butt"; c.lineWidth = 0.21; c.lineDashOffset = -t * 1.3; innen(0.13)(c);
  [[STAHL, d], [GELB, 4 * d]].forEach(([f, n]) => { c.setLineDash([d * 0.74, n - d * 0.74]); c.strokeStyle = f; c.stroke(); }); c.restore();
  fi(c, innen(0.27), "#3b4a72");
  fi(c, kreis(-0.6, y, 0.29), SATT, lw * 0.6);
  for (let i = 0; i < 3; i++) strich(c, INK, 0.1, [[-0.6, y], [-0.6 + Math.cos(a + i * TAU / 3) * 0.22, y + Math.sin(a + i * TAU / 3) * 0.22]]);
}
/** Drehlicht: Lichtkegel schwenkt von Seite zu Seite, eine Runde in 1,8 s */
function warnlicht(c, t, lw) {
  const [x, y] = LICHT, a = 0.7 + t * TAU / 1.8, q = Math.sin(a), l = 0.9 * q, g = c.createLinearGradient(x, 0, x + l, 0);
  g.addColorStop(0.2, "rgba(255,170,30,0.95)"); g.addColorStop(1, "rgba(255,210,70,0)");
  fi(c, form([x, y - 0.12], [x + l, y - 0.4], [x + l, y + 0.16], [x, y + 0.02]), g);
  fi(c, dom, "#ff6a1a", lw * 0.8);
  clip(c, dom, () => { c.globalAlpha = 0.45 + 0.55 * Math.max(0, Math.cos(a)); fi(c, kreis(x + q * 0.2, y - 0.04, 0.18), "#fff3b0"); });
}
function auge(c, x, y, r, t, lw) {
  const u = (t % 3) - 2.05, zu = u > 0 && u < 0.3 ? Math.sin(u / 0.3 * Math.PI) : 0, rund = kreis(x, y, r), b = 0.05 * Math.sin(t * 1.5), v = hub(t) * -0.16;
  fi(c, rund, "#fff");
  clip(c, rund, () => {
    fi(c, kreis(x + r * 0.3 + b, y + 0.06 + v, r * 0.5), INK); fi(c, kreis(x + r * 0.1 + b, y - r * 0.18 + v, r * 0.2), "#fff");
    if (zu > 0.02) { // Lider treffen sich in einer geschwungenen Linie
      const o = y - r + 1.15 * r * zu, un = y + r - 0.85 * r * zu;
      fi(c, kasten(x - r, y - r, 2 * r, o - y + r, 0), GELB); fi(c, kasten(x - r, un, 2 * r, r, 0), GELB); strich(c, INK, 0.1, [[x - r, o - 0.04], [x - r * 0.4, o + 0.03], [x + r * 0.4, o + 0.03], [x + r, o - 0.04]]);
    }
  });
  rund(c); stroke(c, lw);
}
/** Schild 0 = am Boden, 1 = oben: weich hoch, kurz halten, fallen lassen, alle 2,4 s */
function hub(t) {
  const u = (t % 2.4) / 2.4, w = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  return w((u - 0.12) / 0.33) - Math.max(0, Math.min(1, (u - 0.66) / 0.09)) ** 2;
}
/** Ruck beim Absetzen: kurzes, abklingendes Nachfedern */
const ruck = t => { const u = t % 2.4 - 1.8; return u > 0 && u < 0.5 ? Math.sin(u * 25) * (1 - u / 0.5) ** 2 : 0; };

const zufall = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Erdkrümel fliegt im Bogen nach hinten weg und landet */
function kruemel(c, p, r, u, z) {
  const g = r * (0.15 + 0.12 * z) * p.k * (1 - u * 0.4), x = p.x - p.dir * u * r * (0.3 + z * 0.6), y = p.y - g - Math.sin(Math.min(1, u * 1.5) * Math.PI) * r * (0.35 + 0.5 * z);
  c.save(); c.globalAlpha = Math.min(1, (1 - u) * 2.5); c.translate(x, y); c.rotate(z * 6 + u * 5);
  fi(c, kasten(-g, -g * 0.8, 2 * g, 1.6 * g, g * 0.5), z > 0.5 ? "#a86a3a" : ERDE); stroke(c, 1.6); c.restore();
}

export const varianten = [{
  idee: "Turnschuh auf Raupenkette hebt sein Schild",
  outline: s => [dom, bund, schuh, innen(0)].map(bau => () => bau(s.c)),
  draw(s, t = 0, lw) {
    const c = s.c, h = hub(t), k = ruck(t), d = -0.85 * h + 0.05 * k;
    const amSchild = fn => { c.save(); c.translate(1.5, 0.3 + d); c.rotate(-0.22 * h); c.translate(-1.5, -0.3); fn(); c.restore(); };
    amSchild(() => { schild(c); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); }); // weißer Rand wandert mit
    warnlicht(c, t, lw);
    c.save(); c.translate(0, -0.07 * k); c.rotate(0.03 * h); // Aufbau nickt unter der Last
    fi(c, schuh, verlauf(c, -0.9, 0.3, GELB, "#ffb60a"), lw);
    fi(c, bund, SATT, lw * 0.9); strich(c, HELL, 0.1, [[-0.94, -0.98], [-0.56, -0.98]]);
    const senkel = [[[0.14, -0.8], [-0.14, -0.52]], [[0.34, -0.6], [0.06, -0.3]]];
    [[INK, 0.32], ["#fff", 0.17]].forEach(([f, b]) => senkel.forEach(l => strich(c, f, b, l)));
    auge(c, 0.86, -0.32, 0.42, t, lw * 0.8);
    c.restore();
    kette(c, t, lw);
    const arm = [GELENK, [1.62, 0.36 + d]]; strich(c, INK, 0.44, arm); strich(c, SATT, 0.25, arm);
    fi(c, kreis(...GELENK, 0.25), HELL, lw * 0.8); fi(c, kreis(...GELENK, 0.09), INK);
    amSchild(() => {
      fi(c, schild, "#6f80a8");
      clip(c, schild, () => {
        c.beginPath(); c.moveTo(1.74, -0.28); c.quadraticCurveTo(1.6, 0, 1.64, 0.3); c.strokeStyle = "#b9c7e4"; c.lineWidth = 0.13; c.stroke();
        fi(c, kante, GELB, lw * 0.6); strich(c, INK, 0.13, [[1.92, 0.42], [1.8, 0.9]]);
      });
      schild(c); stroke(c, lw * 0.85);
    });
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
