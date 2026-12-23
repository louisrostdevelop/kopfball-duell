// Emote Schlaf: einnicken, Schnarchblase, Plopp, Schreck. Rechnet in Kopf-Radien: Boden = 0, Kopfmitte = (0, -1), +x = Blickrichtung
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
const L = 0.075, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x));
const plopp = x => (x = cl(x), 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2), mix = (a, b, u) => a + (b - a) * u, huegel = (x, m, w) => glatt(1 - Math.abs(x - m) / w);
const zufall = n => { const s = Math.sin(n * 91.7 + 1.3) * 43758.5; return s - Math.floor(s); };
function raum(c, p, r, f, a = {}) { c.save(); c.translate(p.x - (a.dx || 0), p.y + r - (a.dy || 0)); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round"; f(); c.restore(); }
function pose(p, r, { x = 0, y = 0, rot = 0, sx = 1, sy = 1 }) {
  const C = Math.cos(rot), S = Math.sin(rot);
  return { dx: x * p.dir * r, dy: y * r, rot: rot * p.dir, sx, sy, welt: (a, b) => [x + a * sx * C - b * sy * S, y + a * sx * S + b * sy * C] };
}
const stern = (c, x, y, s, a = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? s * 0.48 : s, w = a - Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); };

/** Schlafmütze auf dem Kopf (Kopf-Koordinaten). zipf = Ende des Zipfels, m = Muster, auf = Höhe über dem Kopf */
function muetze(c, { col, col2, zipf = [-1.3, -0.75], hoch = 1.5, m = "sterne", auf = 0, kipp = 0, sc = 1 }) {
  c.save(); c.translate(0, -1.5 - auf); c.rotate(kipp); c.scale(sc, sc); c.translate(0, 1.5);
  const [zx, zy] = zipf, sp = -hoch - 0.98, q = Math.hypot(zx + 0.35, zy - sp) || 1;
  const form = () => {
    c.beginPath(); c.moveTo(0.86, -1.5); c.bezierCurveTo(0.8, -2.15, 0.35, sp + 0.02, -0.12, sp);
    c.bezierCurveTo(-0.75, sp - 0.02, zx + 0.02 - 0.12, mix(sp, zy, 0.35), zx - 0.09, zy); c.lineTo(zx + 0.1, zy + 0.03);
    c.bezierCurveTo(zx + 0.16, mix(sp, zy, 0.62), -0.95, -2.0, -0.86, -1.5); c.closePath();
  };
  const band = () => { c.beginPath(); c.moveTo(-0.9, -1.5); c.quadraticCurveTo(0, -1.72, 0.9, -1.5); };
  c.strokeStyle = "#fff"; c.lineWidth = L * 2.9; form(); c.stroke(); c.lineWidth = 0.42; band(); c.stroke(); circ(c, zx, zy + 0.08, 0.27); c.fillStyle = "#fff"; c.fill();
  form(); c.fillStyle = col; c.fill(); c.save(); c.clip();
  if (m === "sterne") { c.fillStyle = col2; for (const [x, y, s] of [[0.35, -1.9, 0.14], [-0.22, -2.12, 0.16], [-0.62, -1.82, 0.1], [0.02, -1.8, 0.08]]) { stern(c, x, y, s, x); c.fill(); } }
  if (m === "ringel") { c.strokeStyle = col2; c.lineWidth = 0.15; for (const u of [0, 1, 2, 3, 4]) { c.beginPath(); c.moveTo(0.95 - u * 0.36, -2.6 + u * 0.03); c.quadraticCurveTo(0.45 - u * 0.4, -2.0, 0.45 - u * 0.36, -1.3); c.stroke(); } }
  if (m === "punkte") { c.fillStyle = col2; for (const [x, y] of [[0.45, -1.82], [0.1, -2.12], [-0.05, -1.8], [-0.42, -2.08], [-0.55, -1.8], [-0.9, -2.0]]) { circ(c, x, y, 0.085); c.fill(); } }
  c.fillStyle = "rgba(10,18,48,.18)"; c.beginPath(); c.ellipse(-0.1, -1.55, 1.1, 0.22, 0, 0, TAU); c.fill();
  c.restore(); form(); stroke(c, L);
  band(); c.lineWidth = 0.32; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.18; c.strokeStyle = "#f4f7ff"; c.stroke();
  circ(c, zx, zy + 0.08, 0.2); c.fillStyle = "#f4f7ff"; c.fill(); stroke(c, L * 0.9); c.fillStyle = "#c9d5f2"; circ(c, zx + 0.05, zy + 0.14, 0.09); c.fill();
  void q; c.restore();
}
/** Schnarchblase mit Hals zur Nase (nx, ny) */
function blase(c, x, y, s, nx, ny, d, k) {
  if (s < 0.03) return; const w = 1 + Math.sin(k * 9) * 0.025, a = Math.atan2(ny - y, nx - x);
  const form = () => { c.beginPath(); c.moveTo(nx, ny); const b = 0.42; c.lineTo(x + Math.cos(a - b) * s, y + Math.sin(a - b) * s); c.ellipse(x, y, s * w, s / w, 0, a - b, a + b, true); c.closePath(); };
  form(); const g = c.createRadialGradient(x - d * s * 0.3, y - s * 0.35, s * 0.1, x, y, s * 1.05); g.addColorStop(0, "rgba(235,252,255,.62)"); g.addColorStop(0.65, "rgba(130,214,255,.5)"); g.addColorStop(1, "rgba(70,150,255,.75)");
  c.fillStyle = g; c.fill(); c.lineWidth = Math.min(0.2, s * 0.4); c.strokeStyle = "#fff"; c.stroke(); stroke(c, Math.min(L, s * 0.18));
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x - d * s * 0.42, y - s * 0.42, s * 0.24, s * 0.13, -d * 0.75, 0, TAU); c.fill(); circ(c, x - d * s * 0.66, y - s * 0.06, s * 0.07); c.fill();
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = s * 0.09; c.beginPath(); c.arc(x, y, s * 0.72, d > 0 ? 0.25 : TAU / 2 - 1.15, d > 0 ? 1.15 : TAU / 2 - 0.25); c.stroke();
}
/** Platzen: zerrissener Ring und Tropfen, u 0..1 */
function platz(c, x, y, s, u) {
  if (u <= 0 || u >= 1) return; const n = 9, z = 1 - (1 - u) ** 3;
  for (let i = 0; i < n; i++) {
    const w = i / n * TAU + 0.2, d0 = s * (0.75 + z * 0.55), g = (1 - u) * (i % 2 ? 0.7 : 1), x0 = x + Math.cos(w) * d0, y0 = y + Math.sin(w) * d0 + u * u * 0.25;
    c.save(); c.translate(x0, y0); c.rotate(w); c.beginPath(); c.moveTo(s * 0.42 * g, 0); c.quadraticCurveTo(0, s * 0.24 * g, -s * 0.12 * g, 0); c.quadraticCurveTo(0, -s * 0.24 * g, s * 0.42 * g, 0); c.closePath(); c.lineWidth = L * 2.4 * g; c.strokeStyle = INK; c.stroke(); c.fillStyle = i % 2 ? "#fff" : "#7fd6ff"; c.fill(); c.restore();
  }
}
/** Weit aufgerissene Augen, w = Weite 0..1, blick = Pupillenversatz */
function schreckaugen(c, w, bx = 0, by = 0) {
  if (w < 0.05) return;
  for (const s of [-1, 1]) { const x = 0.14 + s * 0.28, g = 0.21 + 0.08 * w; c.beginPath(); c.ellipse(x, -1.03, g * 0.92, g * 1.12, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.07); circ(c, x + bx, -1.03 + by, 0.075); c.fillStyle = INK; c.fill(); circ(c, x + bx - 0.025, -1.055 + by, 0.025); c.fillStyle = "#fff"; c.fill(); }
}
/** Mund: offen o, breit w */
function mund(c, w, h, zunge = true) { c.beginPath(); c.ellipse(0.14, -0.53, w, h, 0, 0, TAU); c.fillStyle = "#7a1f2b"; c.fill(); if (zunge) { c.save(); c.clip(); c.fillStyle = "#ff7a8a"; c.beginPath(); c.ellipse(0.14, -0.53 + h * 0.85, w * 0.8, h * 0.6, 0, 0, TAU); c.fill(); c.restore(); c.beginPath(); c.ellipse(0.14, -0.53, w, h, 0, 0, TAU); } stroke(c, 0.07); }
function zacken(c, k, mx, my, d0, w) { // Schrecklinien
  if (k <= 0 || k >= 1) return; c.globalAlpha = 1 - k * k; for (const a of w) for (const [lw, f] of [[0.17, INK], [0.085, "#ffe14d"]]) { c.strokeStyle = f; c.lineWidth = lw; const d1 = d0 + 0.12 + 0.18 * glatt(k * 3); c.beginPath(); c.moveTo(mx + Math.cos(a) * (d0 + k * 0.1), my + Math.sin(a) * (d0 + k * 0.1)); c.lineTo(mx + Math.cos(a) * d1, my + Math.sin(a) * d1); c.stroke(); } c.globalAlpha = 1;
}

// A: Klassiker im Stehen. Kopf sackt in Rucken weg, Blase atmet immer größer, Plopp: Mütze springt hoch und fällt wieder drauf
const A = {
  idee: "Nickt im Stehen ein, Blase atmet, Mütze springt beim Schreck",
  fx(c0, p, r, k) {
    const P = 1.45, s = k - P, raus = glatt((2.2 - k) * 5), schlaf = s < 0 ? 0.35 * glatt((k - 0.2) / 0.12) + 0.65 * glatt((k - 0.42) / 0.2) - 0.25 * huegel(k, 0.4, 0.07) : 0;
    const atem = Math.sin((k - 0.55) * 7.2), hop = s > 0 && s < 0.34 ? 4 * (s / 0.34) * (1 - s / 0.34) : 0, land = huegel(k, P + 0.37, 0.07), wach = s > 0 ? glatt((2.0 - k) / 0.08) : 0;
    const a = pose(p, r, { x: 0.08 * schlaf, y: -0.36 * hop, rot: 0.3 * schlaf - 0.1 * hop, sx: 1 + 0.03 * schlaf * atem + 0.09 * land - 0.05 * hop, sy: 1 - 0.05 * schlaf - 0.03 * schlaf * atem - 0.12 * land + 0.1 * hop });
    const gr = 0.68 * glatt((k - 0.5) / 0.9) ** 0.8 * (0.86 + 0.14 * atem), [nx, ny] = a.welt(0.3, -0.77), bx = nx + 0.16 + gr * 0.72, by = ny - 0.02 - gr * 0.45, flug = s > 0 && s < 0.5 ? 4 * (s / 0.5) * (1 - s / 0.5) : 0;
    return {
      ...a, blink: k > 0.24 && s < 0, mood: k > 2.0 ? "happy" : "",
      face: c => raum(c, p, r, () => {
        if (k > 0.5 && s < 0) mund(c, 0.1 + 0.03 * atem, 0.09 + 0.045 * atem, false);
        if (wach > 0.05) { schreckaugen(c, wach, Math.sin(s * 14) * 0.08); mund(c, 0.15, 0.2 * wach); }
        const da = plopp(k / 0.24) * raus; if (da > 0.02) muetze(c, { col: "#3f6bff", col2: "#ffd23f", sc: da, auf: 0.2 * flug, kipp: -0.35 * flug, hoch: 1.4, zipf: [mix(-1.22, -1.0, schlaf), -1.05 - 0.9 * flug + 0.1 * Math.sin(k * 7.2) * schlaf - 0.12 * land] });
      }),
      front: c => raum(c, p, r, () => {
        if (s < 0 && k > 0.5) blase(c, bx, by, gr, nx, ny, p.dir, k);
        platz(c, 0.98, -1.05, 0.7, s / 0.36); zacken(c, s / 0.4, 0, -1.2, 1.15, [-0.5, -0.9, -2.3, -2.7]);
      }, a),
    };
  },
};

// B: Legt sich hin. Kissen, Flickendecke, Mond; die Blase wächst nach oben, Plopp: Decke fliegt weg, Federn wirbeln
const B = {
  idee: "Bettchen mit Kissen und Decke, beim Schreck fliegen Federn",
  fx(c0, p, r, k) {
    const P = 1.42, s = k - P, raus = glatt((2.2 - k) * 5), lieg = s < 0 ? glatt((k - 0.18) / 0.3) : 1 - glatt(s / 0.13), bett = plopp(k / 0.26) * raus, atem = Math.sin((k - 0.5) * 7), hop = s > 0 && s < 0.36 ? 4 * (s / 0.36) * (1 - s / 0.36) : 0, wach = s > 0 ? glatt((2.0 - k) / 0.08) : 0;
    const W = 1.12 * lieg, a0 = { rot: W, x: -Math.sin(W) + 0.08 * lieg, y: Math.cos(W) - 1 - 0.16 * lieg - 0.32 * hop, sx: 1 + 0.02 * atem * lieg, sy: 1 - 0.02 * atem * lieg + 0.08 * hop }, a = pose(p, r, a0);
    const gr = 0.6 * glatt((k - 0.52) / 0.8) ** 0.8 * (0.88 + 0.12 * atem), [nx, ny] = a.welt(0.2, -0.77), bx = nx - 0.1 - gr * 0.5, by = ny - 0.1 - gr * 0.8;
    return {
      ...a, blink: k > 0.2 && s < 0, mood: k > 2.0 ? "happy" : "",
      back: c => raum(c, p, r, () => {
        c.save(); c.translate(0.72, 0); const dr = 0.12 * lieg; c.scale(bett, bett * (1 - dr));
        const ki = () => { c.beginPath(); c.moveTo(-0.95, -0.12); c.bezierCurveTo(-1.1, -0.75, -0.75, -0.62, -0.5, -0.68); c.bezierCurveTo(-0.1, -0.78, 0.2, -0.76, 0.5, -0.74); c.bezierCurveTo(0.95, -0.9, 0.9, -0.55, 0.82, -0.36); c.bezierCurveTo(0.84, -0.12, 0.95, 0.06, 0.55, 0.0); c.lineTo(-0.6, 0.0); c.quadraticCurveTo(-0.9, 0.06, -0.95, -0.12); c.closePath(); };
        ki(); c.lineWidth = L * 2.9; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#ff9ec7"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ffd0e3"; c.beginPath(); c.ellipse(-p.dir * 0.1, -0.6, 0.9, 0.3, 0, 0, TAU); c.fill(); c.restore(); ki(); stroke(c, L); c.restore();
      }),
      face: c => raum(c, p, r, () => {
        if (lieg > 0.7 && s < 0) mund(c, 0.1 + 0.03 * atem, 0.09 + 0.045 * atem, false);
        if (wach > 0.05) { schreckaugen(c, wach, 0, Math.sin(s * 14) * 0.06); mund(c, 0.17, 0.19 * wach); }
        const da = plopp(k / 0.24) * raus; if (da > 0.02) muetze(c, { col: "#ff4f64", col2: "#fff", m: "ringel", sc: da, hoch: 1.32, auf: 0.12 * hop, zipf: [mix(-1.2, -0.35, lieg), mix(-1.0, -2.5, lieg) + 0.04 * atem * lieg] });
      }),
      front: c => raum(c, p, r, () => {
        // Decke: am Körperende, atmet; beim Schreck fliegt sie weg
        const f = s > 0 ? cl(s / 0.5) : 0, da = s < 0 ? plopp((k - 0.2) / 0.3) : 1 - glatt((f - 0.6) / 0.4);
        if (k > 0.2 && da > 0.02) {
          c.save(); c.translate(-0.72 - 0.35 * f, -1.5 * Math.sin(f * Math.PI * 0.75) * (f > 0 ? 1 : 0)); c.rotate(-1.2 * f); c.scale(da, da * (1 + 0.035 * atem));
          const de = () => { c.beginPath(); c.moveTo(-0.84, 0); c.bezierCurveTo(-0.92, -0.7, -0.5, -0.9, 0, -0.88); c.bezierCurveTo(0.42, -0.86, 0.68, -0.55, 0.8, 0); c.quadraticCurveTo(0.6, 0.06, 0.4, 0); c.quadraticCurveTo(0.2, 0.07, 0, 0); c.quadraticCurveTo(-0.2, 0.07, -0.42, 0); c.quadraticCurveTo(-0.65, 0.07, -0.84, 0); c.closePath(); };
          de(); c.lineWidth = L * 2.9; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#35c98a"; c.fill(); c.save(); c.clip();
          const F = ["#35c98a", "#ffd23f", "#3f8bff"]; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { c.fillStyle = F[(i + j) % 3]; c.fillRect(-0.95 + i * 0.36, -0.95 + j * 0.34, 0.36, 0.34); }
          c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.035; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-0.95 + i * 0.36, -1); c.lineTo(-0.95 + i * 0.36, 0.1); c.stroke(); } for (let j = 1; j < 3; j++) { c.beginPath(); c.moveTo(-1, -0.95 + j * 0.34); c.lineTo(1, -0.95 + j * 0.34); c.stroke(); }
          c.restore(); de(); stroke(c, L); c.restore();
        }
        if (s < 0 && k > 0.52) blase(c, bx, by, gr, nx, ny, p.dir, k);
        platz(c, -0.55, -1.75, 0.6, s / 0.36); zacken(c, s / 0.4, 0, -1.2, 1.2, [-0.35, -0.8, -2.8]);
        if (s > 0) for (let i = 0; i < 7; i++) {
          const T = s, x = 0.75 + (zufall(i) - 0.5) * 1.5 * glatt(T * 3) + 0.12 * Math.sin(T * 8 + i * 2), y = -0.5 - (1.1 + zufall(i + 9)) * (1 - Math.exp(-T * 6)) + 1.15 * T * T * 1.2, g = raus * glatt(T * 9);
          c.save(); c.translate(Math.min(x, 1.5), Math.min(y, -0.08)); c.rotate(Math.sin(T * 7 + i) * 0.9 + i); c.scale(g, g); c.beginPath(); c.moveTo(-0.2, 0); c.quadraticCurveTo(-0.02, -0.17, 0.2, 0); c.quadraticCurveTo(-0.02, 0.15, -0.2, 0); c.closePath(); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.05); c.beginPath(); c.moveTo(-0.12, 0); c.lineTo(0.08, 0); c.strokeStyle = "#ff9ec7"; c.lineWidth = 0.035; c.stroke(); c.restore();
        }
      }, a),
    };
  },
};

/** Kleiner gelber Vogel, pick = Schnabel nach unten 0..1 */
function vogel(c, x, y, s, k, pick, fliegt, sauer) {
  c.save(); c.translate(x, y); c.scale(-s, s); c.rotate(pick * 0.9);
  const kp = () => { c.beginPath(); c.ellipse(0, 0, 1, 0.9, 0, 0, TAU); }; kp(); c.lineWidth = 0.75; c.strokeStyle = "#fff"; c.stroke();
  c.fillStyle = "#ff8a1f"; c.beginPath(); c.moveTo(0.8, -0.3); c.lineTo(1.65, 0.05); c.lineTo(0.8, 0.35); c.closePath(); c.fill(); stroke(c, 0.26);
  kp(); c.fillStyle = "#ffd23f"; c.fill(); stroke(c, 0.28); c.beginPath(); c.moveTo(-0.1, -0.88); c.quadraticCurveTo(-0.4, -1.5, -0.65, -1.3); stroke(c, 0.26);
  c.save(); c.translate(-0.25, 0.1); c.rotate(fliegt ? Math.sin(k * 34) * 0.9 - 0.3 : 0.2); c.beginPath(); c.ellipse(-0.4, 0, 0.6, 0.34, 0, 0, TAU); c.fillStyle = "#ffb01f"; c.fill(); stroke(c, 0.22); c.restore();
  circ(c, 0.42, -0.24, sauer ? 0.25 : 0.19); c.fillStyle = INK; c.fill(); circ(c, 0.36, -0.32, 0.08); c.fillStyle = "#fff"; c.fill(); c.restore();
}
// C: Die Blase wird zum Ballon und trägt ihn schlafend in die Luft, ein Vögelchen pickt hinein, er plumpst herunter
const C = {
  idee: "Blase hebt ihn wie ein Ballon hoch, bis ein Vogel hineinpickt",
  fx(c0, p, r, k) {
    const P = 1.5, s = k - P, raus = glatt((2.2 - k) * 5), schlaf = s < 0 ? glatt((k - 0.2) / 0.25) : 0, fall = s > 0 ? cl(s / 0.15) : 0, hoch = s < 0 ? glatt((k - 0.68) / 0.6) : 1 - fall * fall, wieg = Math.sin(k * 5) * hoch, land = huegel(k, P + 0.2, 0.1), nach = s > 0.24 && s < 0.42 ? Math.sin((s - 0.24) / 0.18 * Math.PI) : 0, wach = s > 0 ? glatt((2.0 - k) / 0.08) : 0;
    const a = pose(p, r, { x: s < 0 ? 0.02 * wieg - 0.18 * hoch : -0.18 * hoch, y: -0.42 * hoch - 0.12 * nach, rot: 0.24 * schlaf * (1 - hoch) - (s < 0 ? 0.2 * hoch - 0.07 * wieg : 0), sx: 1 + 0.17 * land - 0.04 * hoch, sy: 1 - 0.2 * land + 0.05 * hoch });
    const gr = 0.62 * glatt((k - 0.45) / 0.55) ** 0.8, [nx, ny] = a.welt(0.3, -0.77), bx = nx + mix(0.35, 0.5, hoch) + gr * 0.3, by = mix(ny - gr * 0.7, -1.98, hoch * 0.9) + 0.03 * wieg, top = by - gr;
    const an = glatt((k - 0.85) / 0.3), pick = huegel(k, P - 0.03, 0.1) + 0.5 * huegel(k, P - 0.24, 0.08), vx = s < 0 ? mix(1.7, bx + gr * 0.72, an) : 1.12 + 0.12 * glatt(s / 0.3), vy = s < 0 ? mix(-2.5, by - gr * 0.72 - 0.14, an) : -1.98 + 0.06 * Math.sin(s * 14);
    return {
      ...a, feet: true, blink: k > 0.24 && s < 0, mood: k > 2.0 ? "happy" : "",
      back: c => raum(c, p, r, () => {
        const u = (s - 0.15) / 0.35; if (u > 0 && u < 1) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { circ(c, q * (0.85 + 0.5 * glatt(u) * (1 - i * 0.2)), -0.1 - i * 0.12 * u, 0.2 * (1 - u) + 0.03); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.045); }
      }),
      face: c => raum(c, p, r, () => {
        if (schlaf > 0.7) mund(c, 0.1, 0.08 + 0.03 * Math.sin(k * 7), false);
        if (wach > 0.05) { schreckaugen(c, wach, 0.06, -0.09 * glatt((s - 0.2) / 0.1)); mund(c, 0.16, mix(0.21, 0.1, glatt((s - 0.2) / 0.1))); }
        const da = plopp(k / 0.24) * raus; if (da > 0.02) muetze(c, { col: "#8a4dff", col2: "#5effc8", m: "punkte", sc: da, hoch: 1.3, auf: 0.3 * Math.sin(cl(s / 0.32) * Math.PI), zipf: [-1.2, -0.95 + 0.12 * Math.sin(k * 5 + 1) - 0.75 * Math.sin(cl(s / 0.3) * Math.PI)] });
      }),
      front: c => raum(c, p, r, () => {
        if (s < 0 && k > 0.45) blase(c, bx, by, gr, nx, ny, p.dir, k);
        void top; platz(c, 0.75, -2.0, 0.6, s / 0.34);
        if (k > 0.85) vogel(c, vx, vy, 0.17 * glatt((k - 0.85) / 0.1) * raus, k, pick, an < 0.98 || s > 0, s > 0);
      }, a),
    };
  },
};
export const varianten = [A, B, C];
void shade;
