// Sonnenblumenbeet: altes Gewächshaus vor Gewitterhimmel. Jeder Aufpraller des Balls pflanzt eine Sonnenblume. Sie wächst in
// zwei Sekunden zum Podest, hebt mit, was darauf steht, gähnt, welkt und sinkt zurück. Links alt, Mitte halb, rechts neu.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, at3, back, box, clamp, ell, eo, glow, inside, lin, linX, mix, poly, rng, shape, smooth, strich, tiefe } = K;

// ---------- Ablauf ----------
const P = 6, BODEN = G - 12;
const uhr = t => ((t % P) + P) % P;
const ORTE = [{ x: 404, t: 0, H: 478, R: 208 }, { x: 772, t: 1.12, H: 420, R: 156, k: 0.85 }, { x: 1124, t: 2, H: 330, R: 150 }];
const KOPF = [1536, 516, 2.95];
/** Wurf von a nach b mit Scheitelhöhe top; u 0..1. Runde Kuppe, fast gerade Schenkel: so liest sich der Abpraller als V */
const kuppe = v => (Math.sqrt(v * v + 0.1) - 0.3162) / 0.7326;
const wurf = (a, b, top, u, q0) => { const h0 = a[1] - top, h1 = b[1] - top, q = q0 || Math.sqrt(h0) / (Math.sqrt(h0) + Math.sqrt(h1)), v = (u - q) / (u < q ? q : 1 - q); return [mix(a[0], b[0], u), top + kuppe(v) * (u < q ? h0 : h1)]; };
const FLUG = [
  [[ORTE[0].x, BODEN], [ORTE[1].x, BODEN], 260, 0, ORTE[1].t],
  [[ORTE[1].x, BODEN], [ORTE[2].x, BODEN], 350, ORTE[1].t, ORTE[2].t, 0.38],
  [[ORTE[2].x, BODEN], KOPF, 196, ORTE[2].t, KOPF[2], 0.7],
  [KOPF, [ORTE[0].x, BODEN], -170, KOPF[2], P],
];
const ballOrt = t => { const u = uhr(t), f = FLUG.find(q => u < q[4]) || FLUG[3]; return wurf(f[0], f[1], f[2], (u - f[3]) / (f[4] - f[3]), f[5]); };
const alter = (t, i) => uhr(t - ORTE[i].t);
const wuchs = a => smooth(a / 2) * (1 - smooth((a - 3.6) / 1.3));
const welk = a => smooth((a - 3.2) / 0.9);
const blumenY = (t, i) => G - 6 - ORTE[i].H * wuchs(alter(t, i));
const radius = (o, g) => o.R * (0.38 + 0.62 * g);
/** Trittfläche oben auf dem Blütenteller (dort drückt der Schuh die Blätter ein) */
const tritt = (t, i, g) => blumenY(t, i) - radius(ORTE[i], g) * 0.76;
/** Wohin die Blumen schauen: immer dem Ball nach, wie echte Sonnenblumen der Sonne */
const blickZu = (t, x, y) => { const [bx, by] = ballOrt(t), d = Math.hypot(bx - x, by - y) || 1; return [(bx - x) / d, (by - y) / d]; };
const wiegen = (t, i, g) => Math.sin(t * 1.3 + i * 2) * 7 * g;

// ---------- Farben ----------
const C = { gelb: "#ffd21f", hell: "#fff07a", gold: "#f7a313", tief: "#d9700f", kern: "#7b3a1c", kern2: "#a4582a", kern3: "#4d2116", gruen: "#4fae3c", gruenH: "#95d94c", gruenD: "#25724a", ton: "#d9683c", tonH: "#f59a62", tonD: "#a6432f", rippe: "#eef6f4", rippeD: "#8fb0c6", blech: "#6fc0c4" };

// ---------- Blume ----------
/** Blütenblatt von der Mitte nach außen (+x), Spitze bei l */
const blatt = (l, w, innen) => c => { c.moveTo(innen, -w * 0.42); c.bezierCurveTo(l * 0.62, -w * 1.02, l * 0.86, -w * 0.62, l, 0); c.bezierCurveTo(l * 0.86, w * 0.62, l * 0.62, w * 1.02, innen, w * 0.42); c.closePath(); };
function kranz(c, R, n, drehen, offen, ww, hinten, last) {
  const l0 = R * (hinten ? 1.02 : 0.95), w = R * 1.55 / n * 1.55;
  for (let i = 0; i < n; i++) {
    let a = drehen + i / n * TAU; const oben = Math.max(0, -Math.sin(a)), licht = Math.cos(a + 0.75);
    if (last && oben > (hinten ? 0.82 : 0.9)) continue;               // hier steht jemand: Platz für die eingedrückten Blätter
    a += Math.cos(a) * 0.55 * ww;                                   // welk: Blätter hängen nach unten
    const l = l0 * mix(0.55, 1, offen) * (1 - 0.1 * oben ** 4) * (1 + 0.05 * Math.sin(i * 7.3));
    c.save(); c.rotate(a);
    const p = blatt(l, w * mix(0.6, 1, offen) * (1 - 0.25 * ww), R * 0.42);
    const f = hinten ? (licht > 0.1 ? C.gold : C.tief) : ww > 0.5 ? "#dca032" : licht > 0.25 ? "#ffdc36" : licht > -0.5 ? C.gelb : "#f9b51a";
    shape(c, p, f, INK, 6);
    inside(c, p, () => {
      if (!hinten) { c.fillStyle = "rgba(236,120,12,.55)"; c.beginPath(); c.ellipse(R * 0.5, 0, R * 0.2, w, 0, 0, TAU); c.fill(); }
      const unten = Math.cos(a) >= 0 ? 1 : -1; c.fillStyle = hinten ? "rgba(140,40,10,.3)" : "rgba(240,130,10,.42)"; c.beginPath(); c.rect(0, unten > 0 ? 3 : -w * 1.2, l, w * 1.2 - 3); c.fill();
      if (!hinten && licht > -0.2) { c.beginPath(); c.moveTo(R * 0.68, -unten * w * 0.42); c.quadraticCurveTo(l * 0.8, -unten * w * 0.42, l * 0.9, -unten * w * 0.1); strich(c, Math.max(3, R * 0.026), "rgba(255,252,200,.9)"); }
    });
    c.restore();
  }
}
/** Vier normale Blütenblätter, vom Gewicht umgebogen: außen zwei zur Seite, vorn zwei über den Tellerrand */
function trittblatt(c, R) {
  const y1 = -R * 0.83;
  const biege = (s, x0, y0, sx, sy, tx, ty, w, f) => {
    // Mittellinie: Wurzel, Scheitel unter dem Schuh, hängende Spitze; Breite nimmt zur Spitze ab
    const L = [], Q = []; for (let k = 0; k <= 14; k++) { const u = k / 14, v = 1 - u, x = v * v * x0 + 2 * v * u * sx + u * u * tx, y = v * v * y0 + 2 * v * u * sy + u * u * ty, dx = 2 * v * (sx - x0) + 2 * u * (tx - sx), dy = 2 * v * (sy - y0) + 2 * u * (ty - sy), d = Math.hypot(dx, dy) || 1, b = w * Math.sin(Math.PI * (0.2 + 0.8 * u)) ** 0.8; L.push([s * R * (x - dy / d * b), R * (y + dx / d * b)]); Q.push([s * R * (x + dy / d * b), R * (y - dx / d * b)]); }
    const p = poly([...L, ...Q.reverse()]); shape(c, p, f, INK, 6);
    inside(c, p, () => { c.beginPath(); c.moveTo(s * R * x0, R * y0); c.quadraticCurveTo(s * R * sx, R * sy, s * R * tx, R * ty); c.lineTo(s * R * (tx - 0.3), R * (ty + 0.3)); c.closePath(); c.fillStyle = "rgba(240,130,10,.45)"; c.fill(); });
  };
  for (const s of [-1, 1]) biege(s, 0.2, -0.5, 0.26, -1.0, 0.6, -0.68, 0.095, s > 0 ? "#ffdc36" : C.gelb);
  // vorn: runder Buckel unter dem Schuh, Spitze hängt über den Tellerrand
  for (const s of [-1, 1]) {
    const p = k => { k.moveTo(-s * R * 0.03, -R * 0.8); k.bezierCurveTo(s * R * 0.02, -R * 0.95, s * R * 0.27, -R * 0.95, s * R * 0.29, -R * 0.76); k.bezierCurveTo(s * R * 0.3, -R * 0.62, s * R * 0.22, -R * 0.52, s * R * 0.13, -R * 0.43); k.bezierCurveTo(s * R * 0.03, -R * 0.52, -s * R * 0.03, -R * 0.64, -s * R * 0.03, -R * 0.8); k.closePath(); };
    shape(c, p, s > 0 ? "#ffdc36" : C.gelb, INK, 6);
    inside(c, p, () => { c.fillStyle = "rgba(240,130,10,.5)"; c.beginPath(); c.moveTo(s * R * 0.13, -R * 0.8); c.quadraticCurveTo(s * R * 0.15, -R * 0.6, s * R * 0.13, -R * 0.42); c.lineTo(-R * 0.4 * s, -R * 0.42); c.lineTo(-R * 0.4 * s, -R * 0.8); c.fill(); });
  }
  // Kontaktschatten unter dem Schuh
  c.fillStyle = "rgba(110,40,10,.6)"; c.beginPath(); c.ellipse(-R * 0.01, y1 + R * 0.125, R * 0.24, R * 0.045, 0, 0, TAU); c.fill();
}
function gesicht(c, r, art, t, bl = [0.6, -0.6]) {
  const lw = Math.max(4.5, r * 0.06); c.lineCap = "round";
  for (const s of [-1, 1]) { c.fillStyle = "rgba(255,120,60,.55)"; c.beginPath(); c.ellipse(s * r * 0.56, r * 0.2, r * 0.15, r * 0.1, 0, 0, TAU); c.fill(); }
  if (art === "gaehnt") {
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.54, -r * 0.3); c.quadraticCurveTo(s * r * 0.34, -r * 0.06, s * r * 0.17, -r * 0.2); strich(c, lw * 1.25, "#2a0f14"); c.beginPath(); for (const [u, v] of [[0.5, 0.0], [0.38, 0.06]]) { c.moveTo(s * r * (u - 0.03), -r * (0.18 - v * 0.9)); c.lineTo(s * r * (u + 0.05), -r * (0.06 - v)); } strich(c, lw * 0.8, "#2a0f14"); c.beginPath(); c.moveTo(s * r * 0.22, -r * 0.5); c.quadraticCurveTo(s * r * 0.4, -r * 0.62, s * r * 0.56, -r * 0.47); strich(c, lw, "#2a0f14"); }
    const auf = 0.93 + 0.07 * Math.sin(t * 5), mund = ell(0, r * 0.32, r * 0.29, r * 0.37 * auf);
    shape(c, mund, "#4a0d20", "#2a0f14", lw); inside(c, mund, () => { c.fillStyle = "#ff6f7d"; c.beginPath(); c.ellipse(0, r * 0.62, r * 0.24, r * 0.2, 0, 0, TAU); c.fill(); c.fillStyle = "#ffa3a5"; c.beginPath(); c.ellipse(-r * 0.05, r * 0.52, r * 0.11, r * 0.05, 0, 0, TAU); c.fill(); }); c.beginPath(); mund(c); strich(c, lw, "#2a0f14");
    shape(c, k => { k.moveTo(r * 0.66, -r * 0.2); k.quadraticCurveTo(r * 0.8, r * 0.02, r * 0.66, r * 0.05); k.quadraticCurveTo(r * 0.54, r * 0.02, r * 0.66, -r * 0.2); }, "#8fe2ff", INK, lw * 0.7);
  } else if (art === "schlaeft") {
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.35, -r * 0.16, r * 0.17, 0.2, Math.PI - 0.2); strich(c, lw * 1.2, "#2a0f14"); }
    c.beginPath(); c.arc(0, r * 0.34, r * 0.1, 0, TAU); strich(c, lw, "#2a0f14");
  } else { // staunt nach oben, freut sich
    for (const s of [-1, 1]) { shape(c, ell(s * r * 0.33, -r * 0.16, r * 0.23, r * 0.28), "#fff", "#2a0f14", lw * 0.8); c.fillStyle = "#2a0f14"; c.beginPath(); c.ellipse(s * r * 0.33 + r * 0.1 * bl[0], -r * 0.16 + r * 0.12 * bl[1], r * 0.12, r * 0.15, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(s * r * 0.33 + r * (0.1 * bl[0] + 0.04), -r * 0.22 + r * 0.12 * bl[1], r * 0.045, 0, TAU); c.fill(); }
    const m = k => { k.moveTo(-r * 0.27, r * 0.27); k.quadraticCurveTo(0, r * 0.32, r * 0.27, r * 0.27); k.quadraticCurveTo(r * 0.2, r * 0.66, 0, r * 0.66); k.quadraticCurveTo(-r * 0.2, r * 0.66, -r * 0.27, r * 0.27); };
    shape(c, m, "#5a1224", "#2a0f14", lw * 0.9); inside(c, m, () => { c.fillStyle = "#ff7a86"; c.beginPath(); c.ellipse(0, r * 0.64, r * 0.16, r * 0.13, 0, 0, TAU); c.fill(); }); c.beginPath(); m(c); strich(c, lw * 0.9, "#2a0f14");
  }
}
/** Laubblatt am Stängel, zeigt nach +x und fällt an der Spitze */
function laub(c, x, y, rot, l, spiegel) {
  c.save(); c.translate(x, y); c.scale(spiegel, 1); c.rotate(rot);
  const p = k => { k.moveTo(0, 0); k.bezierCurveTo(l * 0.2, -l * 0.5, l * 0.75, -l * 0.42, l, l * 0.1); k.bezierCurveTo(l * 0.7, l * 0.3, l * 0.25, l * 0.26, 0, 0); };
  shape(c, p, C.gruen, INK, 6);
  inside(c, p, () => { c.fillStyle = C.gruenD; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -l * 0.14, l, l * 0.1); c.lineTo(l, l); c.lineTo(0, l); c.fill(); c.beginPath(); c.moveTo(l * 0.2, -l * 0.23); c.quadraticCurveTo(l * 0.52, -l * 0.36, l * 0.78, -l * 0.15); strich(c, l * 0.06, C.gruenH); });
  c.beginPath(); c.moveTo(l * 0.06, 0); c.quadraticCurveTo(l * 0.5, -l * 0.14, l * 0.88, l * 0.06); strich(c, 3.5, "#b9ea72"); c.restore();
}
function stiel(c, x, y, kx, ky, w, g) {
  const bieg = Math.min(46, (y - ky) * 0.12), p = k => { k.moveTo(x, y); k.bezierCurveTo(x - bieg, mix(y, ky, 0.35), kx + bieg, mix(y, ky, 0.65), kx, ky); };
  const pt = u => { const v = 1 - u; return [v ** 3 * x + 3 * v * v * u * (x - bieg) + 3 * v * u * u * (kx + bieg) + u ** 3 * kx, mix(y, ky, v * v * u * 1.05 + 2.1 * v * u * u * 0.93 + u ** 3)]; };
  c.lineCap = "butt"; c.beginPath(); p(c); strich(c, w + 13, INK); strich(c, w, C.gruen);
  c.save(); c.translate(-w * 0.27, 0); c.beginPath(); p(c); strich(c, w * 0.42, C.gruenD); c.restore();
  c.save(); c.translate(w * 0.27, 0); c.beginPath(); p(c); strich(c, w * 0.17, C.gruenH); c.restore(); c.lineCap = "round";
  if (g > 0.25) for (const [u, s, k] of [[0.34, 1, 1], [0.24, -1, 0.92]]) { const q = pt(u); laub(c, q[0] + s * w * 0.35, q[1], -0.42, (y - ky) * 0.12 * k + 62 * k * g, s); }
}
function blumenkopf(c, R, offen, ww, art, t, bl, last) {
  c.save(); c.scale(1, 0.92);
  kranz(c, R, 17, 0.1, offen, ww, true, last); kranz(c, R, 17, 0.1 + TAU / 34, offen, ww, false, last);
  const r = R * 0.62; shape(c, ell(0, 0, r), C.kern, INK, 7);
  inside(c, ell(0, 0, r), () => {
    c.fillStyle = C.kern3; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.arc(r * 0.09, -r * 0.11, r * 0.99, 0, TAU, true); c.fill("evenodd");
    for (let i = 60; i < 190; i++) { const q = Math.sqrt(i / 190) * r * 0.99, a = i * 2.39996; c.fillStyle = i % 3 ? "#c77a34" : "#e9a94c"; c.beginPath(); c.ellipse(Math.cos(a) * q, Math.sin(a) * q, r * 0.045, r * 0.026, a, 0, TAU); c.fill(); }
    c.fillStyle = lin(c, -r, r, [[0, "#d98b46"], [1, "#a9592b"]]); c.beginPath(); c.arc(0, 0, r * 0.78, 0, TAU); c.fill();
    c.beginPath(); c.arc(0, 0, r * 0.7, -1.35, -0.2); strich(c, r * 0.06, "rgba(255,214,140,.7)");
  });
  if (last) trittblatt(c, R);
  gesicht(c, r * 0.92, art, t, bl); c.restore();
}
/** Aufgebrochene Erde am Fuß */
function haufen(c, x, w) {
  const p = k => { k.moveTo(x - w, G + 14); k.bezierCurveTo(x - w * 0.8, G - w * 0.12, x - w * 0.4, G - w * 0.34, x, G - w * 0.32); k.bezierCurveTo(x + w * 0.45, G - w * 0.34, x + w * 0.8, G - w * 0.1, x + w, G + 14); k.quadraticCurveTo(x, G + 14 + w * 0.22, x - w, G + 14); };
  shape(c, p, "#8a4a2a", INK, 6); inside(c, p, () => { c.fillStyle = "#b56b3b"; c.beginPath(); c.ellipse(x + w * 0.2, G - w * 0.22, w * 0.72, w * 0.2, 0.1, 0, TAU); c.fill(); c.fillStyle = "#64301f"; for (const [a, b, r] of [[-0.55, 0.06, 0.09], [-0.1, 0.12, 0.12], [0.5, 0.05, 0.08], [0.2, -0.12, 0.06]]) { c.beginPath(); c.ellipse(x + a * w, G + b * w, r * w, r * w * 0.6, 0, 0, TAU); c.fill(); } });
}
function kruemel(c, x, a, n, kraft, seed) {
  const r = rng(seed); for (let i = 0; i < n; i++) { const w = -Math.PI / 2 + r(-0.72, 0.72), v = kraft * r(0.6, 1.15), gr = r(5, 14), dx = Math.cos(w) * v * a, y = G - 14 + Math.sin(w) * v * a + 900 * a * a; if (y > G + 8) continue; at(c, x + dx * 1.2, y, i + a * 6, 1, () => shape(c, poly([[-gr, -gr * 0.4], [0, -gr], [gr, -gr * 0.3], [gr * 0.6, gr * 0.8], [-gr * 0.7, gr * 0.7]]), i % 3 ? "#8a4a2a" : "#c57a45", INK, 4)); }
}
/** Kecker Keimling: zwei runde Keimblätter, eine Knospe mit Gesicht */
function keimling(c, x, k, t) {
  const bl = blickZu(t, x, 500), h = 118 * k, y = G - 8;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 20, y - h * 0.5, x + 2, y - h * 0.8); strich(c, 30, INK); strich(c, 18, C.gruenH);
  c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x - 25, y - h * 0.5, x - 3, y - h * 0.8); strich(c, 6, C.gruen);
  at(c, x + 2, y - h * 0.86, Math.sin(t * 6) * 0.05 + 0.08, Math.max(0.2, k) * 0.9, () => {
    for (const s of [-1, 1]) { c.save(); c.scale(s * 0.9, 0.9); c.rotate(-0.72); const p = q => { q.moveTo(14, 6); q.bezierCurveTo(34, -44, 88, -46, 96, -8); q.bezierCurveTo(92, 26, 44, 30, 14, 6); }; shape(c, p, C.gruenH, INK, 6); inside(c, p, () => { c.fillStyle = C.gruen; c.beginPath(); c.moveTo(14, 6); c.quadraticCurveTo(54, -6, 98, -8); c.lineTo(98, 40); c.lineTo(0, 40); c.fill(); }); c.restore(); }
    for (const r of [-0.62, 0.62, 0]) { c.save(); c.translate(0, -8); c.rotate(r); shape(c, q => { q.moveTo(-15, -20); q.quadraticCurveTo(-15, -50, 0, -66); q.quadraticCurveTo(15, -50, 15, -20); q.closePath(); }, r ? C.gold : C.gelb, INK, 5); c.restore(); }
    const p = ell(0, -8, 38, 36); shape(c, p, "#7cc944", INK, 6); inside(c, p, () => { c.fillStyle = C.gruen; c.beginPath(); c.arc(-8, -8, 44, 0.4, 2.8); c.fill(); });
    for (const s of [-1, 1]) { shape(c, ell(s * 14, -14, 11, 13), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(s * 14 + 5 * bl[0], -14 + 6 * bl[1], 6, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 14 + 5 * bl[0] + 2, -17 + 6 * bl[1], 2.2, 0, TAU); c.fill(); }
    const m = q => { q.moveTo(-15, 5); q.quadraticCurveTo(4, 10, 19, 1); q.quadraticCurveTo(14, 21, 1, 20); q.quadraticCurveTo(-10, 19, -15, 5); }; shape(c, m, "#5a1224", INK, 4); c.fillStyle = "#fff"; c.fillRect(0, 7, 8, 6);
  });
}
/** Schwungstriche neben dem Stiel: das schießt gerade hoch */
function schwung(c, x, y0, y1, w, t) {
  for (const [dx, a, b, k] of [[-1.5, 0.1, 0.72, 0.7], [-1, 0, 0.95, 1], [1, 0.02, 0.9, 1], [1.5, 0.16, 0.66, 0.7]]) {
    const z = Math.sin(t * 9 + dx * 3) * 5, u = mix(y1, y0, a) + z, v = mix(y1, y0, b) + z, q = x + dx * w, br = 5.5 * k;
    c.fillStyle = lin(c, u, v, [[0, "rgba(255,250,222,.95)"], [1, "rgba(255,240,190,0)"]]); c.beginPath(); c.moveTo(q - br, u + br); c.arc(q, u + br, br, Math.PI, TAU); c.lineTo(q + 1, v); c.lineTo(q - 1, v); c.fill();
  }
}
const zacken = (x, y, r1, r2, n, sy) => K.star(x, y, r1, r2, n, -Math.PI / 2, sy);
/** Aufprall auf der Erde: weiche Staubwolke, davor ein kleiner warmer Stern ohne Kontur. Genau hier kam der Ball auf */
function aufprall(c, x, a) {
  if (a > 1.1) return;
  const y = G + 2, frisch = 1 - smooth((a - 0.6) / 0.45), auf = back(a / 0.16), weit = eo(clamp(a / 0.8, 0, 1));
  c.save();
  for (const [dx, dy, q] of [[-1, -4, 30], [1, -4, 32], [-0.66, -24, 34], [0.68, -26, 36], [-0.25, -34, 34], [0.28, -36, 32]]) { const px = x + dx * (70 + 62 * weit), py = y + dy * (0.7 + 0.5 * weit), rr = q * (0.8 + 0.6 * weit), g = c.createRadialGradient(px, py - rr * 0.2, rr * 0.2, px, py, rr); g.addColorStop(0, `rgba(255,226,178,${0.72 * frisch})`); g.addColorStop(0.6, `rgba(246,204,150,${0.5 * frisch})`); g.addColorStop(1, "rgba(240,190,130,0)"); c.fillStyle = g; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill(); }
  c.globalAlpha = frisch;
  c.fillStyle = "#ffb52e"; c.beginPath(); zacken(x, y + 4, 122 * auf, 76 * auf, 13, 0.36)(c); c.fill(); c.fillStyle = "#ffd95c"; c.beginPath(); zacken(x, y + 4, 100 * auf, 64 * auf, 13, 0.36)(c); c.fill();
  c.restore();
}
/** Mittelgrund: auf eigener Folie gezeichnet, etwas kleiner und gedämpft wieder eingesetzt */
let folie;
function leiser(c, filter, fn) {
  folie ||= document.createElement("canvas"); const w = c.canvas.width, h = c.canvas.height; if (folie.width !== w || folie.height !== h) { folie.width = w; folie.height = h; }
  const f = folie.getContext("2d"); f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, w, h); f.setTransform(c.getTransform()); f.lineJoin = f.lineCap = "round"; fn(f);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = filter; c.drawImage(folie, 0, 0); c.restore();
}

function blume(c, i, t) {
  const o = ORTE[i], a = alter(t, i), g = wuchs(a), ww = welk(a);
  if (a > 4.95) return;
  if (g < 0.17 && a < 2) { keimling(c, o.x - 7, back(a / 0.3), t); haufen(c, o.x, 62); kruemel(c, o.x, a + 0.04, 13, 520, 31 + i); return; }
  const y = blumenY(t, i), x = o.x + wiegen(t, i, g), R = radius(o, g);
  stiel(c, o.x, G, x, y + R * 0.3, mix(18, 40, g) * (i ? 0.95 : 1.15), g);
  at(c, x, y, wiegen(t, i, g) * 0.004 + (i ? 0.05 : -0.04), 1, () => blumenkopf(c, R, clamp((g - 0.12) / 0.35, 0, 1), ww, a < 2.1 ? "staunt" : a < 3.4 ? "gaehnt" : "schlaeft", t, blickZu(t, x, y), !i && a > 0.3 && a < 4.8));
  haufen(c, o.x, 58 + 34 * g);
  if (a < 2.7) { const ph = (t * 1.6) % 1; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = (ph + k / 3) % 1; at(c, o.x + s * (42 + 26 * q + k * 7), G - 22 - 95 * q + 90 * q * q, k * 2 + t * 4, 1, () => shape(c, poly([[-9, -4], [0, -9], [9, -2], [5, 8], [-7, 7]]), k % 2 ? "#8a4a2a" : "#c57a45", INK, 4)); } }
}

// ---------- Kulisse ----------
const ZX = M, ZY = FT, SONNE = [1301, -40], LUKE = [0.72, 1.2];
const bogen = (rx, ry, a = 0, e = Math.PI) => c => c.ellipse(ZX, ZY, rx, ry, 0, Math.PI + a, Math.PI + e);
const aufBogen = a => [ZX - 815 * Math.cos(a), ZY - 545 * Math.sin(a)];
const rippe = (b, path, w, hell = "#7f9fbd") => { b.beginPath(); path(b); strich(b, w + 6, "#11204a"); strich(b, w, hell); };
function wolkenbank(b, pts, col, hell, dx, dy) {
  const p = c => { for (const [x, y, r] of pts) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
  b.fillStyle = col; b.beginPath(); p(b); b.fill();
  inside(b, p, () => { b.fillStyle = hell; for (const [x, y, r] of pts) { b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); } b.fillStyle = col; for (const [x, y, r] of pts) { b.beginPath(); b.arc(x + dx, y + dy, r * 0.97, 0, TAU); b.fill(); } });
}
function himmel(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#12246a"], [0.5, "#2a5cae"], [0.8, "#5fa0cc"], [1, "#a8d6d2"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  const [sx, sy] = SONNE;
  // helle Lücke um die Sonne, dann zwei ruhige Wolkenbänke
  glow(b, sx, sy, 430, "255,214,120", 0.75);
  wolkenbank(b, [[-40, 60, 130], [110, 96, 96], [250, 70, 120], [420, 110, 90], [560, 70, 110], [720, 100, 96], [880, 62, 110], [1030, 86, 90], [1160, 104, 66], [1260, 124, 54], [1350, 118, 60], [1450, 92, 84], [1590, 90, 110], [1740, 70, 130], [1860, 60, 120]], "#2f5fa6", "#4a7fc0", 0, -9);
  b.fillStyle = "#2f5fa6"; b.fillRect(R.x0, R.y0, R.x1 - R.x0, 80 - R.y0);
  wolkenbank(b, [[-40, -90, 150], [130, -60, 110], [280, -90, 130], [450, -70, 120], [610, -100, 120], [770, -70, 100], [920, -96, 110], [1050, -120, 90], [1165, -136, 92], [1290, -150, 90], [1410, -140, 84], [1510, -120, 90], [1620, -80, 110], [1770, -60, 140]], "#1c3d86", "#1c3d86", 0, 0);
  b.fillStyle = "#1c3d86"; b.fillRect(R.x0, R.y0, R.x1 - R.x0, -90 - R.y0);
  // Lücke: runder, weich auslaufender heller Fleck in der Wolkendecke
  { const g = b.createRadialGradient(sx, sy, 40, sx, sy, 250); for (const [o, a] of [[0, 1], [0.35, 0.95], [0.7, 0.45], [1, 0]]) g.addColorStop(o, `rgba(142,205,236,${a})`); b.fillStyle = g; b.fillRect(sx - 260, sy - 260, 520, 520); }
  // Strahlenfächer genau auf die große Blume, an allen Seiten weich
  { const cv = document.createElement("canvas"), w = R.x1 - R.x0, h = FT - R.y0; cv.width = Math.ceil(w); cv.height = Math.ceil(h); const f = cv.getContext("2d"), ox = sx - R.x0, oy = sy - R.y0, ziel = Math.atan2(G - 6 - ORTE[0].H - sy, ORTE[0].x - sx), g = f.createConicGradient(ziel - Math.PI, ox, oy), N = 90, br = 0.36;
    g.addColorStop(0, "rgba(255,228,120,0)"); for (let k = 0; k <= N; k++) { const q = k / N * 2 - 1, al = smooth((1 - Math.abs(q)) * 1.5) * (0.86 + 0.14 * Math.cos(q * 11)); g.addColorStop(0.5 + q * br / TAU, `rgba(255,228,120,${(al * 0.8).toFixed(3)})`); } g.addColorStop(1, "rgba(255,228,120,0)");
    f.fillStyle = g; f.fillRect(0, 0, w, h); f.globalCompositeOperation = "destination-in"; const m = f.createRadialGradient(ox, oy, 60, ox, oy, 1220); for (const [o, a] of [[0, 1], [0.35, 0.72], [0.7, 0.6], [1, 0]]) m.addColorStop(o, `rgba(0,0,0,${a})`); f.fillStyle = m; f.fillRect(0, 0, w, h); 
    // erst das Blau aufhellen, dann das Gold: so bleibt der Strahl klar statt schlammig
    const hell = document.createElement("canvas"); hell.width = cv.width; hell.height = cv.height; const hc = hell.getContext("2d"); hc.drawImage(cv, 0, 0); hc.globalCompositeOperation = "source-in"; hc.fillStyle = "#a9dcf2"; hc.fillRect(0, 0, w, h); b.drawImage(hell, R.x0, R.y0, w, h); b.drawImage(cv, R.x0, R.y0, w, h); }
  glow(b, sx, sy, 150, "255,240,170", 0.9); b.fillStyle = "#ffd24a"; b.beginPath(); b.arc(sx, sy, 55, 0, TAU); b.fill(); b.fillStyle = "#fff3b0"; b.beginPath(); b.arc(sx, sy, 46, 0, TAU); b.fill();
  // eine Wolke schiebt sich unter die Sonne
  { const w = [[-128, 104, 26], [-84, 90, 36], [-26, 82, 42], [36, 92, 36], [84, 104, 26]], p = c => { for (const [x, y, q] of w) { c.moveTo(sx + x + q, sy + y); c.arc(sx + x, sy + y, q, 0, TAU); } c.rect(sx - 128, sy + 96, 212, 34); }; b.fillStyle = "#4a7fc0"; b.beginPath(); p(b); b.fill(); inside(b, p, () => { b.fillStyle = "#ffe6a6"; b.fillRect(sx - 200, sy, 400, 160); b.fillStyle = "#4a7fc0"; b.beginPath(); for (const [x, y, q] of w) { b.moveTo(sx + x + q + 3, sy + y + 10); b.arc(sx + x + 3, sy + y + 10, q, 0, TAU); } b.rect(sx - 156, sy + 104, 300, 40); b.fill(); }); }
  // Regen in der Ferne
  b.save(); b.beginPath(); const r = rng(5); for (let i = 0; i < 60; i++) { const x = r(R.x0, R.x1), y = r(60, 270); if (Math.abs(x - sx) < 230 && y < 170) continue; b.moveTo(x, y); b.lineTo(x - 16, y + 44); } strich(b, 3, "rgba(170,210,240,.22)"); b.restore();
  b.beginPath(); for (let i = 0; i < 46; i++) { const x = r(R.x0, R.x1), y = r(R.y0, 40), d = (x - ZX) / 815; if (Math.abs(d) < 1 && y > ZY - 545 * Math.sqrt(1 - d * d) - 50) continue; b.moveTo(x, y); b.lineTo(x - 13, y + 38); } strich(b, 4, "rgba(150,195,240,.5)");
  // Hügel und vom Wind gebeugte Pappeln
  b.fillStyle = "#2f6c7c"; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 20) b.lineTo(x, 252 - Math.sin(x / 270) * 18 - Math.sin(x / 110) * 5); b.lineTo(R.x1, FT); b.fill();
  b.fillStyle = "#1f5166"; for (const [x, h] of [[640, 92], [684, 116], [1580, 92]]) { b.beginPath(); b.moveTo(x - 12, 280); b.quadraticCurveTo(x - 30, 280 - h * 0.6, x - 26, 280 - h); b.quadraticCurveTo(x + 14, 280 - h * 0.6, x + 12, 280); b.fill(); }
}
function gewaechshaus(b, R) {
  // Scheiben: äußeres Gewölbe dunkler, Glanz auf einzelnen Feldern
  b.save(); b.beginPath(); b.rect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0); b.closePath(); b.moveTo(ZX + 815, ZY); b.ellipse(ZX, ZY, 815, 545, 0, TAU, Math.PI, true); b.closePath(); b.fillStyle = "rgba(8,20,60,.42)"; b.fill("evenodd"); b.restore();
  const g = Math.PI / 12, strahl = (a, r0, r1) => c => { c.moveTo(ZX + Math.cos(a) * r0, ZY - Math.sin(a) * r0 * 0.67); c.lineTo(ZX + Math.cos(a) * r1, ZY - Math.sin(a) * r1 * 0.67); };
  // Glanz auf zwei Scheiben
  for (const [x, y] of [[150, 170], [1610, 150]]) { b.fillStyle = "rgba(200,232,255,.1)"; b.beginPath(); poly([[x - 60, y + 90], [x - 10, y + 90], [x + 60, y - 90], [x + 10, y - 90]])(b); b.fill(); }
  for (let i = 1; i < 12; i++) rippe(b, strahl(i * g, i % 2 ? 600 : 130, i === 8 ? 600 : 815), 4, "#6484ab");
  for (let i = 0; i <= 12; i++) if (i !== 8) rippe(b, strahl(i * g, 815, 1500), 4, "#4f6e9c");
  rippe(b, bogen(130, 87), 5, "#6484ab"); rippe(b, bogen(600, 402), 5, "#6484ab");
  for (const [a, e] of [[0, LUKE[0]], [LUKE[1], Math.PI]]) { rippe(b, bogen(815, 545, a, e), 17, "#a9c3d6"); b.beginPath(); bogen(818, 548, a, e)(b); strich(b, 6, "#e9f4f4"); }
  for (let i = 1; i < 12; i++) if (i !== 8 && i !== 9) { const a = i * g; shape(b, ell(ZX + Math.cos(a) * 815, ZY - Math.sin(a) * 545, 7), "#ffe08a", "#11204a", 4); }
  // Ziegelsockel mit Fensterbank
  b.fillStyle = "#a9503c"; b.fillRect(R.x0, 296, R.x1 - R.x0, 36); b.fillStyle = "#8a3b35"; b.fillRect(R.x0, 316, R.x1 - R.x0, 16);
  b.beginPath(); for (const [y, off] of [[307, 0], [319, 22]]) { b.moveTo(R.x0, y + 6); b.lineTo(R.x1, y + 6); for (let x = Math.floor(R.x0 / 44) * 44 + off; x < R.x1; x += 44) { b.moveTo(x, y - 6); b.lineTo(x, y + 6); } } strich(b, 2.5, "rgba(60,20,40,.55)");
  shape(b, box(R.x0 - 20, 284, R.x1 - R.x0 + 40, 16, 3), C.rippe, INK, 5); b.fillStyle = C.rippeD; b.fillRect(R.x0, 293, R.x1 - R.x0, 5);
}
/** Dachluke: die Riesenblume drückt sie auf. Angel links, der Flügel schwingt nach links oben weg und gibt den Himmel frei */
function luke(c, t) {
  const [hx, hy] = aufBogen(LUKE[0]), [ex, ey] = aufBogen(LUKE[1]), l = Math.hypot(ex - hx, ey - hy), a0 = Math.atan2(ey - hy, ex - hx), auf = smooth((wuchs(alter(t, 0)) - 0.6) / 0.3);
  at(c, hx, hy, a0 - auf * (1.86 + 0.02 * Math.sin(t * 2)), 1, () => {
    const d = -62 * auf, p = poly([[0, 0], [l, 0], [l - 14 * auf, d - 1], [14 * auf, d - 1]]);
    if (auf > 0.05) { shape(c, p, "#8fcbe8", INK, 6); inside(c, p, () => { c.fillStyle = "rgba(255,255,255,.5)"; for (const [x, w] of [[52, 22], [84, 9], [188, 16]]) { c.beginPath(); poly([[x, 0], [x + w, 0], [x + w + 26, d], [x + 26, d]])(c); c.fill(); } }); c.beginPath(); c.moveTo(l / 2, 0); c.lineTo(l / 2, d); strich(c, 13, INK); strich(c, 6, "#e9f4f4"); c.beginPath(); p(c); strich(c, 15, INK); strich(c, 8, "#e9f4f4"); }
    shape(c, box(-2, -9, l + 4, 18, 6), "#a9c3d6", INK, 5); c.fillStyle = "#e9f4f4"; c.fillRect(8, -5, l - 16, 5);
  });
  for (const [x, y] of [[hx, hy], [ex, ey]]) shape(c, ell(x, y, 11), "#ffe08a", INK, 5);
}
const topf = (b, x, y, w, h, voll) => {
  const p = poly([[x - w * 0.4, y - h * 0.72], [x + w * 0.4, y - h * 0.72], [x + w * 0.29, y], [x - w * 0.29, y]]); shape(b, p, C.ton, INK, 5); inside(b, p, () => { b.fillStyle = C.tonD; b.fillRect(x - w, y - h, w * 0.78, h); b.fillStyle = "rgba(70,15,30,.4)"; b.fillRect(x - w, y - h * 0.72, w * 2, h * 0.1); });
  if (voll) shape(b, ell(x, y - h * 0.97, w * 0.42, h * 0.09), "#5d2c1f", INK, 4);
  shape(b, box(x - w / 2, y - h, w, h * 0.3, 5), C.ton, INK, 5); b.fillStyle = C.tonH; b.fillRect(x - w * 0.1, y - h * 0.94, w * 0.5, h * 0.1);
};
function kanne(c, x, y, k, dir = 1, col = C.blech, rot = 0) {
  at(c, x, y, rot, k * dir, () => {
    c.beginPath(); c.moveTo(-26, -48); c.bezierCurveTo(-72, -60, -70, -4, -30, -12); strich(c, 15, INK); strich(c, 6, col);
    c.beginPath(); c.moveTo(24, -16); c.lineTo(70, -58); strich(c, 20, INK); strich(c, 10, col); shape(c, poly([[56, -62], [76, -40], [92, -60], [70, -82]]), col, INK, 5);
    const p = box(-34, -56, 62, 56, 8); shape(c, p, col, INK, 6); inside(c, p, () => { c.fillStyle = "rgba(10,50,90,.3)"; c.fillRect(-34, -56, 22, 60); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(12, -48, 7, 34); });
    c.beginPath(); c.arc(-3, -56, 24, Math.PI, 0); strich(c, 14, INK); strich(c, 6, col);
  }, k);
}
const farn = (b, x, y, l, n, a0, a1, col, dunkel) => { for (let i = 0; i < n; i++) { const a = mix(a0, a1, i / (n - 1)), q = l * (0.8 + 0.2 * Math.sin(i * 5)); at(b, x, y, a, 1, () => { const p = c => { c.moveTo(0, -7); c.quadraticCurveTo(q * 0.5, -26, q, 6); c.quadraticCurveTo(q * 0.5, 8, 0, 7); c.closePath(); }; shape(b, p, i % 2 ? col : dunkel, INK, 5); }); } };
function erde(b, R) {
  K.boden(b, R, "#c9864f", "#c9864f", null, "#3c1c20"); b.fillStyle = "#c9864f"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  const r = rng(11), pkt = (x, y) => [at3(x, y), y];
  // feuchte und trockene Flecken
  for (let i = 0; i < 26; i++) { const y = r(FT + 10, G + 60), x = at3(r(-100, W + 100), y), q = r(60, 170) * tiefe(y); b.fillStyle = i % 2 ? "rgba(214,142,84,.34)" : "rgba(120,58,40,.22)"; b.beginPath(); for (let k = 0; k <= 18; k++) { const a = k / 18 * TAU, d = q * (1 + 0.16 * Math.sin(a * 3 + i) + 0.09 * Math.sin(a * 5)); b.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.2); } b.fill(); }
  // Harkenzüge: Bündel aus fünf Zinken, kreuz und quer, am Ende ein kleiner Wall
  const zug = (x, y, w, dir) => { const L = w, n = 5, sp = 13 * mix(0.55, 1.15, (y - FT) / 310); for (let z = 0; z < n; z++) for (const [d, col, lw] of [[0, "rgba(122,60,36,.3)", 4], [3.4, "rgba(255,212,150,.36)", 2.6]]) { b.beginPath(); for (let k = 0; k <= 8; k++) { const u = k / 8, yy = y + (z - 2) * sp * 0.8 + dir * (u - 0.5) * L * 0.2 + Math.sin(u * 3.1) * -12 + d; const p = pkt(x + (u - 0.5) * L + z * dir * 9, yy); k ? b.lineTo(...p) : b.moveTo(...p); } strich(b, lw * mix(0.6, 1.1, (y - FT) / 310), col); } };
  let j = 0; for (let y = FT + 34; y < R.y1 + 20; y += mix(44, 74, (y - FT) / 390)) { j++; for (let x = -190 + (j % 2) * 105; x < W + 200; x += 214) zug(x + r(-16, 16), y + r(-6, 6), r(120, 165), (Math.round((x + 200) / 214) + j) % 2 ? 1 : -1); }
  // Klumpen
  for (let i = 0; i < 46; i++) { const y = r(FT + 12, G + 74), x = at3(r(-60, W + 60), y), q = r(3, i % 9 ? 8 : 14) * tiefe(y); b.fillStyle = "rgba(70,26,30,.4)"; b.beginPath(); b.ellipse(x - 2, y + q * 0.5, q * 1.7, q * 0.6, 0, 0, TAU); b.fill(); b.fillStyle = "#8a4a2c"; b.beginPath(); poly([[x - q * 1.2, y + q * 0.3], [x - q * 0.7, y - q * 0.7], [x + q * 0.3, y - q], [x + q * 1.2, y - q * 0.2], [x + q * 0.8, y + q * 0.7], [x - q * 0.6, y + q * 0.8]])(b); b.fill(); b.fillStyle = "#dc9a62"; b.beginPath(); poly([[x - q * 0.5, y - q * 0.45], [x + q * 0.3, y - q], [x + q * 1.1, y - q * 0.25], [x + q * 0.3, y - q * 0.25]])(b); b.fill(); }
  glow(b, 440, 590, 560, "255,214,96", 0.62, 0.36);
  b.fillStyle = linX(b, M - 100, R.x1, [[0, "rgba(40,24,90,0)"], [1, "rgba(40,24,90,.34)"]]); b.fillRect(M - 100, FT, R.x1 - M + 100, R.y1 - FT);
  // Erdwall am Sockel mit Grasbüscheln
  b.beginPath(); b.moveTo(R.x0 - 9, FT + 14); for (let x = R.x0; x < R.x1; x += 38) b.quadraticCurveTo(x + 19, FT - 22 - 9 * Math.sin(x * 0.7), x + 38, FT - 2 + 4 * Math.sin(x)); b.lineTo(R.x1 + 9, FT + 14); b.closePath(); strich(b, 8, "#4a2027"); b.fillStyle = "#7c3f2c"; b.fill(); b.fillStyle = lin(b, FT + 4, FT + 34, [[0, "#7c3f2c"], [1, "rgba(124,63,44,0)"]]); b.fillRect(R.x0, FT + 4, R.x1 - R.x0, 30);
  for (const x of [318, 600, 1040, 1390]) for (let k = -2; k <= 2; k++) { b.beginPath(); b.moveTo(x + k * 7 - 5, FT + 8); b.quadraticCurveTo(x + k * 9, FT - 10, x + k * 15, FT - 26 + Math.abs(k) * 6); b.quadraticCurveTo(x + k * 9 + 6, FT - 8, x + k * 7 + 5, FT + 8); b.fillStyle = k % 2 ? C.gruen : C.gruenH; b.fill(); strich(b, 3, INK); }
  K.fieldLines(b, "rgba(255,250,235,.9)", R);
}
/** Kaktus im Topf, seit Jahren gleich klein, misst sich am Zollstock */
function kaktus(c, x, y0, t, tore = 0) {
  const y = y0 - 8 * Math.min(tore, 5);   // je Tor genau einen Strich höher
  const blick = Math.sin(t * 0.8) > -0.6 ? 1 : -1;
  // Zollstock
  const zx = x + 62; shape(c, box(zx - 11, y0 - 206, 22, 206, 3), "#ffe27a", INK, 5); c.fillStyle = "#d99a1e"; c.fillRect(zx - 8, y0 - 202, 6, 198); c.beginPath(); for (let k = 1; k < 13; k++) { c.moveTo(zx + 9, y0 - k * 16); c.lineTo(zx + (k % 3 ? 2 : -5), y0 - k * 16); } strich(c, 3, INK);
  c.beginPath(); c.moveTo(x + 24, y - 78); c.quadraticCurveTo(x + 50, y - 72, x + 46, y - 98); strich(c, 26, INK); strich(c, 15, "#5cb87a");
  c.beginPath(); c.moveTo(x - 22, y - 74); c.quadraticCurveTo(x - 50, y - 70, x - 48, y - 92); strich(c, 26, INK); strich(c, 15, "#3f9468");
  const p = box(x - 31, y - 128, 62, 100 + y0 - y, 30); shape(c, p, "#5cb87a", INK, 6);
  inside(c, p, () => { c.fillStyle = "#3f9468"; c.fillRect(x - 31, y - 130, 20, 110); c.beginPath(); for (const d of [-12, 14]) { c.moveTo(x + d, y - 128); c.lineTo(x + d, y - 112); } strich(c, 4, "#2b7355"); });
  c.beginPath(); for (const [a, b] of [[-31, -60], [31, -58], [-30, -106], [31, -112], [-14, -128], [14, -128]]) { const s = Math.sign(a); c.moveTo(x + a, y + b); c.lineTo(x + a + s * 9, y + b - 7); } strich(c, 4, INK);
  // Hand am Zollstock markiert die eigene Höhe
  c.beginPath(); c.moveTo(x - 18, y - 137); c.lineTo(zx + 20, y - 137); strich(c, 11, INK); strich(c, 4.5, "#ff5a4d");
  for (const s of [-1, 1]) { shape(c, ell(x + s * 12 + 2, y - 88, 11, 12.5), "#fff", INK, 3.5); c.fillStyle = INK; c.beginPath(); c.arc(x + s * 12 + 2 + blick * 5, y - 90, 5.5, 0, TAU); c.fill(); }
  c.beginPath(); c.moveTo(x - 6, y - 62); c.quadraticCurveTo(x + 4, y - 70, x + 14, y - 62); strich(c, 4.5, INK);
  topf(c, x, y0 + 2, 84, 60, false);
}
/** Maikäfer mit Gießkanne, außer Atem */
function kaefer(c, x, y, t, dir, giesst) {
  const lauf = giesst ? 0 : t * 15, hops = giesst ? 0 : Math.abs(Math.sin(lauf)) * 9;
  K.schatten(c, x, 48, 0.28, y + 3);
  at(c, x, y - hops, 0, 1.02 * dir, () => {
    for (const s of [0, 1]) { const a = Math.sin(lauf + s * Math.PI) * 26; c.beginPath(); c.moveTo(-6 + s * 9, -34); c.quadraticCurveTo(a * 0.4 + 9, -18, a, -5 - Math.max(0, Math.cos(lauf + s * Math.PI)) * 12); c.lineTo(a + 12, -4 - Math.max(0, Math.cos(lauf + s * Math.PI)) * 14); strich(c, 13, INK); strich(c, 5, "#7a3520"); }
    c.save(); c.rotate(giesst ? 0.1 : 0.3);
    const p = ell(-6, -66, 36, 44); shape(c, p, "#6b2b25", INK, 6);
    inside(c, p, () => { c.fillStyle = "#b9512c"; c.beginPath(); c.ellipse(-20, -70, 34, 46, 0.1, 0, TAU); c.fill(); c.fillStyle = "#e07a3c"; c.beginPath(); c.ellipse(-26, -86, 9, 20, 0.35, 0, TAU); c.fill(); c.fillStyle = "#fff2da"; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(12, -90 + k * 17); c.lineTo(31, -85 + k * 17); c.lineTo(12, -78 + k * 17); c.fill(); } });
    c.beginPath(); c.moveTo(10, -108); c.quadraticCurveTo(16, -66, 4, -24); strich(c, 4.5, INK);
    // Kopf mit Fächerfühlern
    for (const s of [0, 1]) { const fx = 8 + s * 26, wi = Math.sin(t * 9 + s) * 0.12 - 0.5 + s * 0.35; c.beginPath(); c.moveTo(fx, -132); c.quadraticCurveTo(fx - 4, -154, fx - 10 + s * 8, -164); strich(c, 6, INK); for (let k = 0; k < 4; k++) at(c, fx - 10 + s * 8, -164, wi - 0.45 + k * 0.3, 1, () => shape(c, ell(0, -15, 5, 16), "#ff9a3c", INK, 3)); }
    shape(c, ell(20, -116, 29, 26), "#8c3c28", INK, 6); c.fillStyle = "#b9512c"; c.beginPath(); c.ellipse(18, -130, 18, 7, 0, 0, TAU); c.fill();
    for (const q of [13, 35]) { shape(c, ell(q, -122, 10, 12), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(q + 4, -123, 5, 0, TAU); c.fill(); }
    shape(c, ell(31, -101, 13, 10), "#4a0d20", INK, 4); shape(c, box(26, -101, 14, 23, 7), "#ff7a86", INK, 3.5); c.restore();
    const kr = giesst ? 0.55 : Math.sin(lauf * 2) * 0.12 - 0.05; kanne(c, 88, -18, 0.78, 1, "#39b7c9", kr);
    c.beginPath(); c.moveTo(30, -56); c.quadraticCurveTo(54, -48, 82, -76); strich(c, 13, INK); strich(c, 5, "#7a3520");
    // Schweiß und verschüttetes Wasser
    const tr = (a, b, r, w) => at(c, a, b, w, r, () => shape(c, k => { k.moveTo(0, -10); k.quadraticCurveTo(10, 5, 0, 8); k.quadraticCurveTo(-10, 5, 0, -10); }, "#8fe2ff", INK, 3.5));
    if (giesst) for (let k = 0; k < 4; k++) { const q = (t * 2 + k / 4) % 1; tr(158 + q * 10, -28 + q * 56, 0.9, 0); }
    else { for (let k = 0; k < 3; k++) { const q = (t * 1.7 + k / 3) % 1; tr(-22 - q * 34, -132 - 22 * q + 34 * q * q, 0.9 - q * 0.3, -1); } for (let k = 0; k < 2; k++) { const q = (t * 2 + k / 2 + 0.2) % 1; tr(160 + 14 * q, -76 + q * 60 - 20 * (1 - q), 0.95, 0.5); } }
  }, 1.02);
}
function kaeferLage(t) { // jeweils eine Blume zu spät
  const u = uhr(t), S = 215, Z = 905; if (u < 3.45) return { x: mix(S, Z, clamp((u - 1.65) / 1.75, 0, 1)), dir: 1, g: u < 1.65 || u > 3.38 }; if (u < 4) return { x: Z, dir: 1, g: true };
  return { x: mix(Z, S, clamp((u - 4) / 1.7, 0, 1)), dir: -1, g: u > 5.7 };
}
/** Schnecke, die unverhofft Aufzug fährt */
function schnecke(c, x, y, t) {
  at(c, x, y, 0.06, 1, () => {
    const l = k => { k.moveTo(-50, 0); k.quadraticCurveTo(-20, -18, 14, -16); k.quadraticCurveTo(22, -52, 42, -46); k.quadraticCurveTo(62, -38, 52, -4); k.quadraticCurveTo(46, 4, -50, 0); };
    for (const [a, b] of [[34, -78], [58, -74]]) { c.beginPath(); c.moveTo(a * 0.4 + 28, -42); c.lineTo(a, b); strich(c, 11, INK); strich(c, 4, "#ffd9a8"); }
    shape(c, l, "#ffd9a8", INK, 5.5); shape(c, ell(-8, -30, 29, 27), "#e8628d", INK, 5.5); c.beginPath(); for (let k = 0; k <= 26; k++) { const a = k * 0.42, r = 2 + k * 0.78; const px = -8 + Math.cos(a) * r, py = -30 + Math.sin(a) * r; k ? c.lineTo(px, py) : c.moveTo(px, py); } strich(c, 4.5, "#8d2857");
    for (const [a, b] of [[34, -80], [58, -76]]) { shape(c, ell(a, b, 11), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(a + 1, b + 4, 4.5, 0, TAU); c.fill(); }
    shape(c, ell(46, -22, 5, 6.5), "#7a1f35", INK, 3);
  });
}

/** Spur des Abprallers als V, vor dem Keimling: die Spitze sitzt auf dem Erdhügel im Aufprallstern */
function huepfbahn(c, t) {
  const u = uhr(t);
    // Hüpfbahn: nur die letzten zwei Bögen, nach hinten kleiner und blasser, frei von Blumen
    const bahn = (f, von, bis, k0, k1, a) => { let d = 14, v = wurf(f[0], f[1], f[2], von, f[5]); for (let k = 1; k <= 160; k++) { const q = k / 160, z = mix(von, bis, q), n = wurf(f[0], f[1], f[2], z, f[5]); d += Math.hypot(n[0] - v[0], n[1] - v[1]); if (d > 41) { d = 0; const m = mix(k0, k1, q); c.save(); c.globalAlpha = a * clamp(m * 1.3 - 0.05, 0, 1); at(c, n[0], n[1], Math.atan2(n[1] - v[1], n[0] - v[0]), mix(0.5, 1.12, m), () => shape(c, box(-13, -6, 26, 12, 6), "#fffbe6", INK, 5)); c.restore(); } v = n; } };
    const weg = u > 2.95 ? clamp((3.5 - u) / 0.55, 0, 1) : 1;
    if (u > ORTE[1].t && weg) { const f = FLUG[1], z = clamp((u - f[3]) / (f[4] - f[3]), 0, 1); if (z > 0.4) bahn(f, z, 0.42, 0.66, 0.36, weg); }
    if (u > ORTE[2].t && weg) { const f = FLUG[2], z = clamp((u - f[3]) / (f[4] - f[3]), 0, 1); if (z > 0.1) bahn(f, 0, z - 0.09, 0.78, 1.25, weg); }
}

// ---------- Blatt ----------
export default {
  name: "Sonnenblumenbeet", satz: "Wo der Ball aufkommt, schießt eine Sonnenblume hoch und hebt alles mit, was darauf steht.",
  zeit: 2.5,
  arena: {
    bg(b, R) {
      b.save(); b.lineJoin = b.lineCap = "round"; himmel(b, R); b.lineCap = "butt"; gewaechshaus(b, R); b.lineCap = "round"; b.restore();
      b.save(); b.lineJoin = b.lineCap = "round"; erde(b, R);
      farn(b, 40, 300, 150, 8, -2.7, -0.4, "#3f9a4c", "#2a7750"); topf(b, 40, 392, 128, 104, true); topf(b, 158, 372, 74, 62); topf(b, 158, 340, 74, 62); topf(b, 166, 308, 74, 62);
      farn(b, 1720, 300, 140, 8, -2.75, -0.5, "#3f9a4c", "#2a7750"); topf(b, 1720, 392, 122, 100, true);
      b.restore();
    },
    mid(c, s) {
      c.save(); c.lineJoin = c.lineCap = "round"; luke(c, s.t); leiser(c, "saturate(.62) brightness(.86)", f => at(f, 1496, 366, 0, 0.6, () => kaktus(f, 0, 0, s.t, 3))); c.restore();
      // Lichtschein um die größte Blume, Staub in der Lichtbahn
      c.save(); const da = smooth(wuchs(alter(s.t, 0)) * 2); glow(c, ORTE[0].x, blumenY(s.t, 0), 350, "255,226,130", da * (0.5 + 0.05 * Math.sin(s.t * 0.9)));
      { const g = wuchs(alter(s.t, 0)), hell = smooth((g - 0.6) / 0.3), y = tritt(s.t, 0, g) - 62; if (hell > 0.01) { const q = c.createRadialGradient(ORTE[0].x, y, 30, ORTE[0].x, y, 230); for (const [o, a] of [[0, 1], [0.3, 0.95], [0.5, 0.7], [0.75, 0.25], [1, 0]]) q.addColorStop(o, `rgba(255,243,184,${a * hell})`); c.fillStyle = q; c.fillRect(ORTE[0].x - 230, y - 230, 460, 460); } }
      for (let i = 0; i < 16; i++) { const [a, b] = K.streu(i + 3), q = (a + s.t * 0.02) % 1, px = mix(1150, 260, q), py = mix(-40, 420, q) + (b - 0.5) * 340 * q; c.fillStyle = `rgba(255,236,160,${0.35 + 0.3 * Math.sin(s.t * 2 + i)})`; c.beginPath(); c.arc(px, py, 3 + b * 3, 0, TAU); c.fill(); }
      c.restore();
    },
  },
  lage(t) {
    const u = uhr(t), [bx, by] = ballOrt(t), o = ORTE[0], a = alter(t, 0), g = wuchs(a), auf = smooth(u / 0.3) * (1 - smooth((u - 5) / 0.6));
    const oben = Math.max(0, G - tritt(t, 0, g)) * (g > 0.1 ? 1 : g * 10);
    return { p: [{ x: mix(330, o.x + wiegen(t, 0, g), auf), h: oben * auf, dir: 1, mood: u > 0.4 && u < 4 ? "happy" : "" }, { x: 1574, dir: -1, h: u > 2.7 && u < 3.2 ? 40 * Math.sin((u - 2.7) / 0.5 * Math.PI) : 0 }], b: { x: bx, y: by } };
  },
  hinten(c, s) {
    const t = s.t, u = uhr(t); c.save(); c.lineJoin = c.lineCap = "round";
    if (u >= ORTE[2].t) aufprall(c, ORTE[2].x, alter(t, 2));
    // Ball: weicher heller Schein und kurzer Schweif
    { const [bx, by] = ballOrt(t); glow(c, bx, by, 215, "255,246,190", 1); glow(c, bx, by, 110, "255,253,232", 1); c.fillStyle = "rgba(255,252,226,.6)"; c.beginPath(); c.arc(bx, by, 41, 0, TAU); c.fill(); const S = 9; for (let k = S; k > 0; k--) { const q = ballOrt(Math.max(t - k * 0.013, t - u + 0.001)); c.fillStyle = `rgba(255,252,226,${0.62 * (1 - k / (S + 1))})`; c.beginPath(); c.arc(q[0], q[1], 25 * (1 - k / (S + 3)), 0, TAU); c.fill(); } }
    for (const o of ORTE) if (wuchs(alter(t, ORTE.indexOf(o))) > 0.17) K.schatten(c, o.x - 30, 60 + 90 * wuchs(alter(t, ORTE.indexOf(o))), 0.26, G + 10);
    aufprall(c, ORTE[1].x, alter(t, 1));
    for (const i of [0]) { const a = alter(t, i), g = wuchs(a), y = blumenY(t, i) + radius(ORTE[i], g) * 0.9; if (a > 0.6 && a < 2.7 && y < G - 120) schwung(c, ORTE[i].x + (i ? 2 : 6), G - 40, y + 14, i ? 44 : 62, t); }
    leiser(c, "saturate(.8) brightness(.93)", f => { const o = ORTE[1]; at(f, o.x, G, 0, o.k, () => { f.translate(-o.x, -G); blume(f, 1, t); const g1 = wuchs(alter(t, 1)); if (g1 > 0.2 && alter(t, 1) < 4.6) schnecke(f, o.x + wiegen(t, 1, g1) - 4, blumenY(t, 1) - radius(o, g1) * 0.72, t); }); });
    blume(c, 0, t);
    const kl = kaeferLage(t); if (kl.dir < 0) kaefer(c, kl.x, G + 6, t, -1, kl.g);   // zurück läuft er hinter den Spielern
    c.restore();
  },
  vorn(c, s) {
    c.save(); c.lineJoin = c.lineCap = "round"; blume(c, 2, s.t); huepfbahn(c, s.t);
    const k = kaeferLage(s.t); if (k.dir > 0) kaefer(c, k.x, G + 60, s.t, 1, k.g); c.restore();
  },
};
