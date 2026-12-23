// Rahmen "Gespenst": runder, schnörkeliger Goldrahmen, zwei freundliche Gespenster gucken hervor und verstecken sich.
// Einheit = r, Mitte 0/0. Bogen-Koordinaten: s entlang des Rings, h nach außen.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, RAD = PI / 180, STILL = 1.5;
const klemm = v => Math.min(1, Math.max(0, v)), weich = v => (v = klemm(v), v * v * (3 - 2 * v)), feder = v => (v = klemm(v), 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2);
const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], bogen = (a0, R, dir) => (s, h) => polar(a0 + dir * s / R, R + h);
function einheit(ctx, x, y, r, lw, fn) { ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.lineJoin = ctx.lineCap = "round"; fn(ctx, lw / r); ctx.restore(); }
function rand(c, wege, lw, weiss = true) { if (weiss) { c.strokeStyle = "#fff"; c.lineWidth = lw * 4; wege.forEach(w => { w(); c.stroke(); }); } c.strokeStyle = INK; c.lineWidth = lw * 1.9; wege.forEach(w => { w(); c.stroke(); }); }
function bandPfad(c, p) {
  const l = [], r = []; p.forEach(([x, y, w], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; l.push([x - dy / d * w, y + dx / d * w]); r.push([x + dy / d * w, y - dx / d * w]); });
  c.beginPath(); l.concat(r.reverse()).forEach(q => c.lineTo(...q)); c.closePath();
}

// ---------- Gold ----------
const gold = (c, R = 1.35) => { const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, "#fff3a0"); g.addColorStop(0.35, "#ffd137"); g.addColorStop(0.7, "#f2a51d"); g.addColorStop(1, "#c97608"); return g; };
/** Schnörkel: wächst bei Winkel a (Grad) aus dem Ring, läuft in Richtung dir und rollt sich ein */
function schnoerkel(c, a, dir, R, lang, rho, w) {
  const M = bogen(a * RAD, R, dir), p = []; for (let i = 0; i < 7; i++) { const u = i / 7; p.push([...M(lang * u, 0.05 * Math.sin(u * PI)), w * (0.55 + 0.45 * u)]); }
  for (let i = 0; i <= 30; i++) { const u = i / 30, th = -PI / 2 + u * TAU * 1.02, q = rho * (1 - u * 0.66); p.push([...M(lang + Math.cos(th) * q, rho + Math.sin(th) * q), w * (1 - u * 0.45)]); }
  const e = p[p.length - 1]; return { band: () => bandPfad(c, p), knopf: () => circ(c, e[0], e[1], w * 1.15), p };
}
function schnoerkelMalen(c, l, lw) {
  c.fillStyle = gold(c); l.forEach(s => { s.band(); c.fill(); s.knopf(); c.fill(); });
  c.strokeStyle = "rgba(255,255,255,.75)"; l.forEach(s => { c.beginPath(); s.p.slice(3, 21).forEach(q => c.lineTo(q[0] - 0.012, q[1] - 0.014)); c.lineWidth = Math.max(0.022, lw * 0.35); c.stroke(); });
}
/** Runde Leiste mit Kehle und Perlen */
function leiste(c, r0, r1, lw, perlen) {
  const w = r1 - r0; circ(c, 0, 0, r1); c.fillStyle = gold(c, r1); c.fill(); circ(c, 0, 0, r0 + w * 0.42); c.strokeStyle = "#b8690a"; c.lineWidth = w * 0.34; c.stroke();
  for (let k = 0; k < perlen; k++) { const [x, y] = polar(k * TAU / perlen, r0 + w * 0.42); circ(c, x, y, w * 0.17); c.fillStyle = "#ffe98a"; c.fill(); }
  c.beginPath(); c.arc(0, 0, r1 - w * 0.16, PI * 1.03, PI * 1.7); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = w * 0.13; c.stroke(); circ(c, 0, 0, r0); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
}
/** Muschel als Krönung, Fuß bei 0/0, Fächer nach -y */
function muschel(c, a, R, s, lw) {
  c.save(); c.rotate((a + 90) * RAD); c.translate(0, -R); const N = 5, bl = Array.from({ length: N }, (_, k) => { const w = (k - 2) * 0.46; return () => { c.beginPath(); c.ellipse(Math.sin(w) * s * 0.56, -Math.cos(w) * s * 0.56, s * 0.2, s * 0.48, w, 0, TAU); }; }), fuss = () => circ(c, 0, 0, s * 0.27);
  rand(c, [...bl, fuss], lw); [0, 4, 1, 3, 2].forEach(k => { bl[k](); c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.stroke(); c.fillStyle = ["#e89a17", "#ffc62e", "#ffe26a", "#ffc62e", "#e08f12"][k]; c.fill(); });
  fuss(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); c.fillStyle = "#ff5f8f"; c.fill(); circ(c, -s * 0.08, -s * 0.09, s * 0.08); c.fillStyle = "#fff"; c.fill(); c.restore();
}
/** Glanzstern, der über den Rahmen wandert */
function funkel(c, t, R) { if (t === undefined) return; const k = Math.floor(t / 1.3), u = t / 1.3 - k, s = Math.sin(u * PI) * 0.13, [x, y] = polar(-2.5 + k * 2.4, R); if (s < 0.01) return; c.beginPath(); c.moveTo(x, y - s); [[s, 0], [0, s], [-s, 0], [0, -s]].forEach(([a, b]) => c.quadraticCurveTo(x, y, x + a, y + b)); c.fillStyle = "#fff"; c.fill(); }

// ---------- Gespenster ----------
const WEISS = ["#ffffff", "#c9dcff"], ROSA = ["#fff0fa", "#ffb9e0"];
/** Gesicht: bx/by Blick -1..1, art "froh" | "oh" | "zu" */
function gesicht(c, s, bx, by, art, lw) {
  [-1, 1].forEach(d => {
    const x = d * s * 0.42; if (art === "zu") { c.beginPath(); c.arc(x, 0, s * 0.2, PI, 0); c.strokeStyle = INK; c.lineWidth = Math.max(lw, s * 0.1); c.stroke(); return; }
    c.beginPath(); c.ellipse(x + bx * s * 0.12, by * s * 0.1, s * 0.215, s * 0.29, 0, 0, TAU); c.fillStyle = INK; c.fill(); circ(c, x + bx * s * 0.17 - s * 0.05, by * s * 0.12 - s * 0.11, s * 0.095); c.fillStyle = "#fff"; c.fill();
  });
  c.fillStyle = "rgba(255,95,143,.55)"; [-1, 1].forEach(d => { c.beginPath(); c.ellipse(d * s * 0.74 + bx * s * 0.08, s * 0.32, s * 0.16, s * 0.1, 0, 0, TAU); c.fill(); });
  c.beginPath(); if (art === "oh") { c.ellipse(bx * s * 0.12, s * 0.42, s * 0.12, s * 0.15, 0, 0, TAU); c.fillStyle = "#7a2a5c"; c.fill(); } else { c.arc(bx * s * 0.12, s * 0.24, s * 0.2, 0.08 * PI, 0.92 * PI); c.closePath(); c.fillStyle = "#7a2a5c"; c.fill(); }
}
const stoff = (c, w, y0, y1, F) => { const g = c.createLinearGradient(-w, y0, w * 0.8, y1); g.addColorStop(0.25, F[0]); g.addColorStop(1, F[1]); return g; };
/** Laken: halbe Breite w, Kuppe bei -h, Saum bei 0 mit drei Wellen */
function laken(c, w, h, t, breit = 1.12) {
  const b = w * breit, s = Math.sin(t * 3) * w * 0.06; c.beginPath(); c.moveTo(-b, 0); c.bezierCurveTo(-w * 1.02, -h * 0.35, -w * 1.04, -h, 0, -h); c.bezierCurveTo(w * 1.04, -h, w * 1.02, -h * 0.35, b, 0);
  for (let k = 0; k < 3; k++) { const x0 = b - k * b * 2 / 3; c.quadraticCurveTo(x0 - b / 3 + s, w * 0.42, x0 - b * 2 / 3, 0); } c.closePath();
}
/** Auf- und Abtauchen: hoch, umschauen, schnell weg. u = Zeit im Takt (s), dauer */
const tauch = (u, dauer) => (u < 0.55 ? feder(u / 0.55) : u < dauer - 0.3 ? 1 : 1 - weich((u - dauer + 0.3) / 0.3));
const umschau = u => { const k = weich((u - 0.7) / 0.25) - 2 * weich((u - 1.5) / 0.3) + weich((u - 2.3) / 0.25); return -k; };

const A = {
  idee: "Barockrahmen mit vier Schnörkelpaaren; die Gespenster tauchen an wechselnden Ecken auf, Finger auf der Leiste",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const tt = t ?? STILL;
    einheit(ctx, x, y, r, lw0, (c, lw) => {
      const G = [[[-135, 45], 0, WEISS], [[-45, 135], 1.1, ROSA]].map(([orte, off, F]) => { const T = 3.4, v = tt + off + (off ? 0 : 0), i = Math.floor(v / T), u = v - i * T; return { a: orte[i % 2], F, u, e: tauch(u, 2.9) }; });
      const lokal = (g, fn) => { c.save(); c.rotate((g.a + 90) * RAD); fn(); c.restore(); };
      if (layer === "back") {
        const S = []; [-90, 0, 90, 180].forEach(a => [1, -1].forEach(d => S.push(schnoerkel(c, a, d, 1.17, 0.31, 0.15, 0.042))));
        const ring = () => circ(c, 0, 0, 1.2);
        rand(c, [ring, ...S.flatMap(s => [s.band, s.knopf])], lw);
        ring(); c.strokeStyle = INK; c.lineWidth = lw * 1.9; c.stroke(); schnoerkelMalen(c, S, lw); leiste(c, 0.98, 1.2, lw, 32); return;
      }
      // Gespenster vor Frisuren, aber hinter der Leiste: nur außerhalb des Rings sichtbar
      c.save(); c.beginPath(); c.rect(-2, -2, 4, 4); c.arc(0, 0, 1.18, 0, TAU, true); c.clip("evenodd");
      G.forEach(g => { if (g.e < 0.03) return; lokal(g, () => { c.translate(0, -0.98 - (g.e - 1) * 0.6); const p = () => laken(c, 0.31, 0.56, tt); rand(c, [p], lw); p(); c.fillStyle = stoff(c, 0.31, -0.56, 0, g.F); c.fill(); c.translate(0, -0.37); c.rotate(-(g.a + 90) * RAD + Math.sin((g.a + 90) * RAD) * (g.a > 0 ? -0.25 : 0.3)); c.translate(0, g.a > 0 ? 0 : -0.01); gesicht(c, 0.215, umschau(g.u), 0.1, g.u > 2.45 ? "oh" : g.u > 2.0 && g.u < 2.12 ? "zu" : "froh", lw); }); });
      c.restore();
      [-90, 0, 90, 180].forEach(a => muschel(c, a, 1.13, a === -90 ? 0.3 : 0.24, lw));
      G.forEach(g => { const k = weich((g.e - 0.35) / 0.4); if (k <= 0) return; lokal(g, () => [-1, 1].forEach(d => { const fi = [-0.055, 0.035].map(o => () => { c.beginPath(); c.ellipse(d * (0.27 + o), -1.12 + (1 - k) * -0.05, 0.047, 0.075 * k + 0.01, d * 0.2, 0, TAU); }); rand(c, fi, lw * 0.75, false); fi.forEach(p => { p(); c.fillStyle = g.F[0]; c.fill(); }); })); });
      funkel(c, t, 1.12);
    });
  },
};

const B = {
  idee: "Zwei Kometen-Gespenster huschen um den Rahmen und schlüpfen hinter die Muscheln oben und unten",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const tt = t ?? STILL;
    einheit(ctx, x, y, r, lw0, (c, lw) => {
      if (layer === "back") {
        const S = []; [-35, 35, 145, -145].forEach(a => S.push(schnoerkel(c, a, a === -35 || a === 145 ? -1 : 1, 1.14, 0.2, 0.15, 0.042))); [-8, 8, 172, 188].forEach((a, i) => S.push(schnoerkel(c, a, i % 2 ? 1 : -1, 1.14, 0.14, 0.12, 0.036)));
        const ring = () => circ(c, 0, 0, 1.18); rand(c, [ring, ...S.flatMap(s => [s.band, s.knopf])], lw); schnoerkelMalen(c, S, lw); ring(); c.strokeStyle = INK; c.lineWidth = lw * 1.2; c.stroke(); leiste(c, 0.98, 1.18, lw, 30); return;
      }
      // Weg: hinter Muschel, herausgucken, halbe Runde mit Halt in der Mitte, hinter die nächste Muschel
      const T = 4.4; [[0, WEISS], [0.5, ROSA]].forEach(([o, F]) => {
        const v = (tt + 0.55) / T + o * 2.7, i = Math.floor(v), u = v - i, q = 0.12 * weich(u / 0.12) + 0.4 * weich((u - 0.22) / 0.2) + 0.48 * weich((u - 0.66) / 0.2), start = -90 + 180 * i, w = (start + q * 180) * RAD, halt = u > 0.4 && u < 0.68, sicht = Math.sin(klemm(q) * PI);
        if (u > 0.9 || sicht < 0.02) return; const gr = 0.62 + 0.38 * weich(sicht * 1.8), R = 1.17 + Math.sin(tt * 2.6 + o * 5) * 0.025, tempo = u > 0.22 && u < 0.42 || u > 0.66 ? 1 : 0.62;
        const M = bogen(w, R, 1), lang = (0.62 + 0.24 * tempo) * gr, p = []; for (let k = 0; k <= 22; k++) { const z = k / 22; p.push([...M(-z * lang, Math.sin(z * 6 - tt * 7) * 0.075 * z), 0.27 * gr * Math.sqrt(Math.max(0.004, 1 - z * z * 0.55 - z * 0.44))]); }
        const kopf = M(0, 0), wege = [() => bandPfad(c, p), () => circ(c, ...kopf, 0.27 * gr)], arm = [-1, 1].map(d => () => { c.beginPath(); c.ellipse(kopf[0] + d * 0.26 * gr, kopf[1] + 0.09 + Math.sin(tt * 6 + d) * 0.02, 0.085 * gr, 0.06 * gr, d * -0.6, 0, TAU); });
        rand(c, [...wege, ...arm], lw); { const g = c.createLinearGradient(kopf[0] - 0.3, kopf[1] - 0.3, kopf[0] + 0.3, kopf[1] + 0.45); g.addColorStop(0.3, F[0]); g.addColorStop(1, F[1]); c.fillStyle = g; } [...wege, ...arm].forEach(g => { g(); c.fill(); });
        c.save(); c.translate(kopf[0], kopf[1] - 0.045); const um = halt ? Math.sin((u - 0.4) / 0.28 * TAU) : Math.cos(w + PI / 2), vb = halt ? 0 : Math.sin(w + PI / 2); gesicht(c, 0.21 * gr, um, vb * 0.8, u > 0.62 && u < 0.7 ? "oh" : u > 0.52 && u < 0.545 ? "zu" : "froh", lw); c.restore();
      });
      [-90, 90].forEach(a => { const S = [1, -1].map(d => schnoerkel(c, a, d, 1.12, 0.36, 0.15, 0.045)); rand(c, S.flatMap(s => [s.band, s.knopf]), lw); schnoerkelMalen(c, S, lw); muschel(c, a, 1.02, 0.47, lw); });
      funkel(c, t, 1.1);
    });
  },
};

const C = {
  idee: "Ein großes Gespenst hält den Bilderrahmen im Arm und duckt sich dahinter, ein kleines lugt unten hervor",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const tt = t ?? STILL, T = 4.6, u = tt % T;
    einheit(ctx, x, y, r, lw0, (c, lw) => {
      const e = u < 3 ? 1 : u < 3.3 ? 1 - weich((u - 3) / 0.3) : u < 4 ? 0 : feder((u - 4) / 0.55), sink = (1 - e) * 0.27, v = (tt + 1.6) % T, k = tauch(v, 3.1), um = u < 3 ? Math.sin(klemm((u - 0.5) / 2) * TAU) : 0;
      const leib = () => { c.save(); c.translate(0, 1.28 + sink * 0.35); const h = 2.8 - sink * 0.65, s = Math.sin(tt * 2.4) * 0.035; c.beginPath(); c.moveTo(-1.36, -0.08); c.bezierCurveTo(-1.12, -0.5, -1.3, -1.3, -0.96, -1.9 + sink * 0.4); c.bezierCurveTo(-0.72, -h * 0.9, -0.46, -h, 0, -h); c.bezierCurveTo(0.46, -h, 0.72, -h * 0.9, 0.96, -1.9 + sink * 0.4); c.bezierCurveTo(1.3, -1.3, 1.12, -0.5, 1.36, -0.08); const n = 5, b = 2.72 / n; for (let i = 0; i < n; i++) { const x0 = 1.36 - i * b, hy = i === 2 ? 0.24 : 0.22; c.quadraticCurveTo(x0 - b / 2 + s, hy + (i === 1 || i === 3 ? 0.18 : 0.1), x0 - b, i === 4 ? -0.08 : i === 0 || i === 3 ? 0.05 : 0.1); } c.closePath(); c.restore(); };
      if (layer === "back") {
        // kleines Gespenst unten rechts
        const klein = () => { c.save(); c.translate(...polar(47 * RAD, 1.0 + 0.24 * k)); c.rotate(-0.25 - (1 - k) * 0.3); };
        const kw = () => { c.beginPath(); c.moveTo(-0.24, -0.3); c.bezierCurveTo(0.02, -0.42, 0.33, -0.27, 0.32, 0.02); c.bezierCurveTo(0.31, 0.3, 0, 0.33, -0.18, 0.2); c.closePath(); };
        rand(c, [leib], lw); leib(); c.fillStyle = stoff(c, 1.3, -1.5, 1.4, WEISS); c.fill();
        c.save(); leib(); c.clip(); c.fillStyle = "rgba(90,120,220,.28)"; circ(c, 0.05, 0.07, 1.27); c.fill(); c.restore();
        if (k > 0.03) { klein(); rand(c, [kw], lw); kw(); c.fillStyle = stoff(c, 0.32, -0.3, 0.3, ROSA); c.fill(); c.translate(0.07, -0.05); c.rotate(0.12); gesicht(c, 0.215, umschau(v), 0, v > 2.6 ? "oh" : "froh", lw); c.restore(); }
        const S = [[150, 1], [150, -1], [-30, 1], [-30, -1], [90, 1], [90, -1]].filter((_, i) => i > 3 || true).map(([a, d]) => schnoerkel(c, a === 150 ? 180 : a === -30 ? 0 : a, d, 1.1, 0.24, a === 90 ? 0.14 : 0.115, 0.038)), ring = () => circ(c, 0, 0, 1.13);
        rand(c, [ring, ...S.flatMap(s => [s.band, s.knopf])], lw); schnoerkelMalen(c, S, lw); ring(); c.strokeStyle = INK; c.lineWidth = lw * 1.2; c.stroke(); leiste(c, 0.97, 1.13, lw, 30); return;
      }
      // Kopf des großen Gespensts vor hohen Frisuren, aber hinter der Leiste
      c.save(); c.beginPath(); c.rect(-2, -2, 4, 1.56); c.arc(0, 0, 1.15, 0, TAU, true); c.clip("evenodd"); c.beginPath(); c.rect(-2, -2, 4, 1.56); c.clip();
      rand(c, [leib], lw); leib(); c.fillStyle = stoff(c, 1.3, -1.5, 1.4, WEISS); c.fill(); c.translate(0, -1.345 + sink * 0.8); gesicht(c, 0.25, um, 0.05, u > 2.7 && u < 3.3 ? "oh" : u > 1.45 && u < 1.6 ? "zu" : "froh", lw); c.restore();
      muschel(c, 90, 1.07, 0.27, lw);
      // Hände des großen Gespensts auf der Leiste
      [-1, 1].forEach(d => { c.save(); c.scale(d, 1); c.rotate((-24 + (1 - e) * 5 + (d > 0 ? Math.max(0, Math.sin(tt * 9)) * (u > 1.7 && u < 2.7 ? -5 : 0) : 0)) * RAD); const fi = [-0.095, 0, 0.095].map(o => () => { c.beginPath(); c.ellipse(1.06, o, 0.13, 0.058, o * 1.6, 0, TAU); }); rand(c, fi, lw * 0.85, false); fi.forEach(p => { p(); c.fillStyle = d > 0 ? "#dbe7ff" : "#fff"; c.fill(); }); c.restore(); });
      funkel(c, t, 1.05);
    });
  },
};

export const varianten = [A, B, C];
