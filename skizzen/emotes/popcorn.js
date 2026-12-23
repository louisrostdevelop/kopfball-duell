// Emote Popcorn: Zuschauen und knabbern. Rechnet in Kopf-Radien: Boden = 0, Kopfmitte = (0, -1), +x = Blickrichtung
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { charById } from "/js/content/config.js";
const L = 0.075, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x));
const plopp = x => (x = cl(x), 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2), mix = (a, b, u) => a + (b - a) * u, huegel = (x, m, w) => glatt(1 - Math.abs(x - m) / w);
const zufall = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5; return s - Math.floor(s); };
function raum(c, p, r, f, a = {}) { c.save(); c.translate(p.x - (a.dx || 0), p.y + r - (a.dy || 0)); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round"; f(); c.restore(); }
/** Pose (Vorwärts-Koordinaten in r) -> Rückgabewerte, dazu welt(): Punkt am Kopf -> Punkt im Raum */
function pose(p, r, { x = 0, y = 0, rot = 0, sx = 1, sy = 1 }) {
  const C = Math.cos(rot), S = Math.sin(rot);
  return { dx: x * p.dir * r, dy: y * r, rot: rot * p.dir, sx, sy, welt: (a, b) => [x + a * sx * C - b * sy * S, y + a * sx * S + b * sy * C] };
}
const MX = 0.14, MY = -0.56;

function korn(c, x, y, s, a = 0, art = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  const B = art % 2 ? [[-0.45, -0.3, 0.52], [0.42, -0.38, 0.56], [0.1, 0.45, 0.55]] : [[-0.5, 0.08, 0.5], [0, -0.5, 0.54], [0.5, 0.05, 0.52], [0.02, 0.42, 0.5]];
  const lw = Math.min(0.3, 0.045 / s);
  c.fillStyle = INK; for (const [u, v, q] of B) { circ(c, u, v, q + lw); c.fill(); }
  c.fillStyle = "#f3cf73"; for (const [u, v, q] of B) { circ(c, u, v, q); c.fill(); }
  c.fillStyle = "#fff6d8"; for (const [u, v, q] of B) { circ(c, u - 0.08, v - 0.1, q * 0.8); c.fill(); }
  c.fillStyle = "#e39a2b"; c.beginPath(); c.ellipse(0.02, 0.06, 0.2, 0.14, 0.5, 0, TAU); c.fill();
  c.restore();
}
/** Gestreifte Tüte, Ursprung unten Mitte; oben w breit, voll = Füllung 0..1 (Berg sinkt), d = Blickrichtung (Licht bleibt links) */
function tuete(c, w, h, voll, d, { k = 0, rund = false, col = "#ff3b45" } = {}) {
  const o = w / 2, u = w * (rund ? 0.4 : 0.35), n = 6, zack = rund ? 0 : 0.09;
  const weg = () => {
    c.beginPath(); c.moveTo(-u, -0.03); c.lineTo(-o, -h);
    if (zack) for (let i = 1; i <= n * 2; i++) c.lineTo(-o + w * i / (n * 2), -h - (i % 2 ? zack : 0)); else c.quadraticCurveTo(0, -h + 0.14, o, -h);
    c.lineTo(u, -0.03); c.quadraticCurveTo(0, 0.07, -u, -0.03); c.closePath();
  };
  // Rückwand, dann Körnerberg, dann Vorderseite
  c.lineWidth = L * 2.9; c.strokeStyle = "#fff"; weg(); c.stroke();
  c.fillStyle = shade(col, -0.45); c.beginPath(); c.ellipse(0, -h, o, 0.13, 0, 0, TAU); c.fill(); stroke(c, L);
  if (voll > 0.02) {
    const R = [[-0.3, 0.1], [0.3, 0.1], [0, 0.14], [-0.16, 0.24], [0.17, 0.25], [0.01, 0.36]];
    for (let i = R.length - 1; i >= 0; i--) { const [q, v] = R[i]; korn(c, q * w, -h - v * voll * w * 0.85 + (1 - voll) * 0.14 + Math.sin(k * 11 + i * 2) * 0.008, 0.13, i * 1.3, i); }
  }
  weg(); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip();
  c.fillStyle = col; for (let i = 0; i < 4; i++) { const a = (i * 2 + 0.0) / 7, b = (i * 2 + 1) / 7; c.beginPath(); c.moveTo(-o + w * a, -h - 0.2); c.lineTo(-o + w * b, -h - 0.2); c.lineTo(-u + 2 * u * b, 0.1); c.lineTo(-u + 2 * u * a, 0.1); c.fill(); }
  c.fillStyle = "rgba(10,18,48,.2)"; c.beginPath(); c.moveTo(d * o, -h - 0.2); c.lineTo(d * o * 0.5, -h - 0.2); c.lineTo(d * u * 0.45, 0.1); c.lineTo(d * u, 0.1); c.fill();
  // Papierschild mit einem Korn
  c.restore(); weg(); stroke(c, L);
  c.save(); c.translate(0, -h * 0.46); c.fillStyle = "#ffd23f"; circ(c, 0, 0, w * 0.2); c.fill(); stroke(c, L * 0.8); korn(c, 0, 0.01, w * 0.1, 0.3, 0); c.restore();
  if (rund) { c.lineWidth = L * 2.2; c.strokeStyle = INK; c.beginPath(); c.moveTo(-o, -h); c.quadraticCurveTo(0, -h + 0.14, o, -h); c.stroke(); c.lineWidth = L * 0.9; c.strokeStyle = "#fff"; c.stroke(); }
}
/** Mund in Kopf-Koordinaten: o = Öffnung 0..1, kau = Kauphase (undefined = nicht kauen) */
function mund(c, o, kau, gross = 1) {
  c.save(); c.translate(MX, MY);
  if (kau !== undefined && o < 0.12) {
    const v = Math.sin(kau), h = 0.115 + 0.035 * v; c.translate(Math.cos(kau) * 0.035, 0);
    c.beginPath(); c.roundRect(-0.27, -h, 0.54, h * 2, h); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.07);
    c.beginPath(); c.moveTo(-0.22, v * 0.03); c.quadraticCurveTo(0, 0.05 + v * 0.03, 0.22, v * 0.03); stroke(c, 0.05);
  } else {
    const w = (0.23 + 0.1 * o) * gross, h = (0.12 + 0.22 * o) * gross; c.translate(0, h * 0.12);
    c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, TAU); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); c.clip();
    c.fillStyle = "#ff7a8a"; c.beginPath(); c.ellipse(0, h * 0.85, w * 0.75, h * 0.6, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.fillRect(-w, -h * 1.05, w * 2, h * 0.36); c.restore();
    c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, TAU); stroke(c, 0.07);
  }
  c.restore();
}
/** Hamsterbacken in Hautfarbe, v = Fülle 0..1 */
function backen(c, p, v, kau) {
  if (v < 0.05) return; const haut = charById(p.ch)?.skin || "#f2c79b";
  for (const s of [-1, 1]) {
    const q = v * (0.3 + 0.03 * Math.sin(kau + s)), x = MX + s * (0.3 + 0.2 * v), y = MY - 0.02;
    c.fillStyle = haut; circ(c, x, y, q); c.fill(); c.beginPath(); c.arc(x, y, q, s > 0 ? -1.15 : TAU / 2 - 1.5, s > 0 ? 1.5 : TAU / 2 + 1.15); stroke(c, 0.06);
    c.globalAlpha = 0.45; c.fillStyle = "#ff7a8a"; circ(c, x + s * q * 0.1, y, q * 0.5); c.fill(); c.globalAlpha = 1;
  }
}
/** Krümel nach dem Biss: t0 = Zeitpunkt, an (x, y) */
function kruemel(c, k, t0, x, y, n = 5, w = 0.55) {
  const u = (k - t0) / 0.42; if (u <= 0 || u >= 1) return;
  for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + 0.8 * (i + 0.5) / n), v = w * (0.7 + 0.5 * zufall(i + t0 * 10)); c.fillStyle = i % 2 ? "#fff6d8" : "#f3cf73"; circ(c, x + Math.cos(a) * v * u, y + Math.sin(a) * v * u + 0.75 * u * u, 0.055 * (1 - u * 0.6)); c.fill(); stroke(c, 0.035); }
}
function schatten(c, x, w) { c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(x, 0.02, w, 0.08, 0, 0, TAU); c.fill(); }

// A: Tüte vor dem Gesicht, ein Korn nach dem anderen springt im Bogen in den Mund, zuletzt ein Riesenkorn
const FLUG = [[0.55, 0.15, 0.35], [0.84, 0.15, 0.4], [1.11, 0.16, 0.38], [1.56, 0.33, 0.32]];   // Ankunft, Größe, Dauer
const A = {
  idee: "Tüte schnippt Körner in den Mund, zuletzt ein Riesenkorn",
  fx(c0, p, r, k) {
    const raus = cl((2.2 - k) * 5), da = plopp(k / 0.28) * glatt(raus), letzt = k - 1.56;
    let auf = 0, stoss = 0; for (const [t, g] of FLUG) { auf = Math.max(auf, (g > 0.2 ? 1.25 : 0.8) * (k < t ? glatt(1 - (t - k) / 0.2) : glatt(1 - (k - t) / 0.06))); stoss += huegel(k, t - (g > 0.2 ? 0.34 : 0.37), 0.09) * (g > 0.2 ? 1.6 : 1); }
    const kau = k * 26, isst = k > 0.55, voll = letzt > 0 ? glatt(letzt / 0.07) * glatt((2.12 - k) / 0.12) : 0, happs = huegel(k, 1.6, 0.09);
    const a = pose(p, r, { rot: 0.05 - 0.14 * auf + (isst && auf < 0.1 ? Math.sin(kau) * 0.018 : 0), sx: 1 + 0.07 * voll + 0.05 * happs, sy: 1 + 0.05 * auf - 0.09 * happs + (isst && auf < 0.1 ? Math.sin(kau) * 0.018 : 0) });
    const [mx, my] = a.welt(MX + 0.02, MY), bx = 1.05;
    return {
      ...a, mood: k > 2.02 ? "happy" : "",
      face: c => raum(c, p, r, () => { if (k > 0.2 && k < 2.03) { backen(c, p, voll, kau); if (isst || auf > 0.05) mund(c, auf, isst ? kau : undefined, 1); } }),
      front: c => raum(c, p, r, () => {
        schatten(c, bx, 0.45 * da);
        c.save(); c.translate(bx, 0); c.rotate(0.06 - 0.1 * stoss); c.scale(da * (1 + 0.08 * stoss), da * (1 - 0.13 * stoss)); tuete(c, 0.88, 0.86, 1 - 0.75 * glatt((k - 0.4) / 1.1), p.dir, { k }); c.restore();
        FLUG.forEach(([t, g, dau], i) => {
          const u = 1 - (t - k) / dau; if (u <= 0 || u >= 1) return;
          const x = mix(bx, mx, u), y = mix(-1.0, my, u) - (g > 0.2 ? 0.95 : 0.85) * 4 * u * (1 - u) * (1 - 0.2 * u), s = g * mix(0.8, 1, cl(u * 4)) * (u > 0.86 ? 1 - (u - 0.86) * 3 : 1);
          korn(c, x, y, s, u * 7 + i, i);
        });
        FLUG.forEach(([t, g]) => kruemel(c, k, t + 0.04, mx + 0.1, my, g > 0.2 ? 8 : 4, g > 0.2 ? 0.9 : 0.55));
      }, a),
    };
  },
};

// B: Tüte kippt über dem Kopf aus, Schütte direkt in den weit offenen Mund, Hamsterbacken, Schluck, ein Korn ploppt zurück
const B = {
  idee: "Kopf im Nacken, Tüte auf Ex: Backen platzen fast",
  fx(c0, p, r, k) {
    const raus = glatt((2.2 - k) * 5), giess = glatt((k - 0.25) / 0.25) * glatt((1.42 - k) / 0.18), fuell = glatt((k - 0.62) / 0.75) * (1 - glatt((k - 1.72) / 0.1));
    const kaut = k > 1.4 && k < 1.72, kau = k * 30, schluck = huegel(k, 1.78, 0.13), auf = glatt((k - 0.3) / 0.18) * glatt((1.42 - k) / 0.08), hick = huegel(k, 1.95, 0.08);
    const a = pose(p, r, { x: -0.1 * giess, rot: -0.4 * giess, sx: 1 + 0.1 * fuell - 0.1 * schluck, sy: 1 - 0.05 * fuell + 0.13 * schluck + 0.04 * hick + (kaut ? Math.sin(kau) * 0.03 : 0) });
    const [mx, my] = a.welt(MX, MY), wackel = Math.sin(k * 24) * 0.05 * giess, da = plopp(k / 0.25) * raus;
    const gx = mix(1.08, 1.02, giess), gy = mix(-0.62, -1.88, glatt((k - 0.2) / 0.25) * glatt((1.62 - k) / 0.2)) + wackel, w = -2.15 * giess;
    const oeff = [gx + Math.sin(w) * 0.42, gy - Math.cos(w) * 0.42];
    return {
      ...a, mood: k > 1.8 ? "happy" : "", blink: kaut || (k > 0.7 && k <= 1.4),
      face: c => raum(c, p, r, () => { backen(c, p, fuell, kau); if (auf > 0.05 || kaut) mund(c, auf * 1.1, kaut ? kau : undefined, 1.15); if (hick > 0.1) mund(c, hick * 0.5, undefined, 0.8); }),
      front: c => raum(c, p, r, () => {
        if (k > 0.45 && k < 1.5) for (let i = 0; i < 13; i++) {
          const u = (k - 0.47 - i * 0.068) / 0.24; if (u <= 0 || u >= 1) continue; const q = (zufall(i) - 0.5) * 0.28;
          korn(c, mix(oeff[0], mx, u ** 0.8) + q * (1 - u), mix(oeff[1], my - 0.05, u) - 0.22 * Math.sin(u * Math.PI), 0.135 * (u > 0.85 ? 0.75 : 1), i + u * 5, i);
        }
        c.save(); c.translate(gx, gy); c.rotate(w); c.scale(da, da); c.translate(0, 0.43); tuete(c, 0.84, 0.82, cl(1 - glatt((k - 0.5) / 0.85)), p.dir * (giess > 0.5 ? -1 : 1), { k, col: "#2f8bff" }); c.restore();
        for (let i = 0; i < 4; i++) { const t0 = 0.72 + i * 0.18, u = (k - t0) / 0.45; if (u > 0 && u < 1) korn(c, mx + (0.25 + 0.55 * u) * (i % 2 ? -0.8 : 1), my - 0.2 - 0.5 * u + 1.35 * u * u, 0.1, u * 9, i); }
        const z = (k - 1.93) / 0.27; if (z > 0) korn(c, MX + 0.1 + 0.75 * z, MY - 1.1 * z + 1.35 * z * z, 0.13 * raus, z * 8, 1);
      }, a),
    };
  },
};

// C: Kino. Roter Sessel, 3D-Brille, Eimer. Die Leinwand flackert weich, dann Schreck: alles fliegt, ein Korn landet im Mund
const KNALL = 1.02;
const C = {
  idee: "Kinosessel und 3D-Brille: beim Schreck fliegt alles hoch",
  fx(c0, p, r, k) {
    const raus = glatt((2.2 - k) * 5), da = plopp(k / 0.26) * raus, s = k - KNALL, schreck = s > 0 ? glatt(s / 0.05) * glatt((1.72 - k) / 0.12) : 0, kau = k * 26, hop = s > 0 && s < 0.36 ? 4 * (s / 0.36) * (1 - s / 0.36) : 0;
    const knab = Math.max(huegel(k, 0.52, 0.12), huegel(k, 0.82, 0.12)), kaut = !schreck && ((k > 0.56 && k < KNALL) || k > 1.74), fang = huegel(k, 1.72, 0.12);
    const a = pose(p, r, { x: 0.05 * (1 - schreck) * da - 0.12 * schreck, y: -0.3 * hop, rot: 0.08 * da * (1 - schreck) - 0.14 * schreck, sx: 1 - 0.06 * hop, sy: 1 + 0.08 * hop + (kaut ? Math.sin(kau) * 0.018 : 0) });
    const licht = 0.5 + 0.5 * Math.sin(k * 7), brille = 0.3 * hop, [mx, my] = a.welt(MX, MY);
    return {
      ...a, mood: "",
      back: c => raum(c, p, r, () => {
        // Sessel: gepolsterte Lehne, Knöpfe, Armlehnen
        c.save(); c.scale(mix(0.8, 1, da), da); const lehne = () => { c.beginPath(); c.moveTo(-1.36, 0); c.lineTo(-1.32, -1.5); c.bezierCurveTo(-1.28, -2.62, 1.0, -2.62, 1.08, -1.5); c.lineTo(1.14, 0); c.closePath(); };
        lehne(); c.lineWidth = L * 2.9; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#c81e3a"; c.fill(); stroke(c, L); c.save(); c.clip();
        c.fillStyle = "#f0405a"; c.beginPath(); c.moveTo(-1.12, 0); c.lineTo(-1.1, -1.45); c.bezierCurveTo(-1.05, -2.38, 0.8, -2.38, 0.86, -1.45); c.lineTo(0.9, 0); c.fill(); c.restore();
        c.fillStyle = "#ffd23f"; for (const x of [-0.62, -0.12, 0.38]) { circ(c, x, -2.12 + Math.abs(x + 0.12) * 0.12, 0.055); c.fill(); stroke(c, 0.035); }
        c.restore();
      }),
      face: c => raum(c, p, r, () => {
        // weicher Schein der Leinwand von vorn
        c.save(); circ(c, 0, -1, 0.93); c.clip(); const g = c.createLinearGradient(1, 0, -0.5, 0); g.addColorStop(0, `rgba(${120 + 100 * licht | 0},${220 - 60 * licht | 0},255,${0.5 * da})`); g.addColorStop(1, "rgba(120,200,255,0)"); c.fillStyle = g; c.fillRect(-1, -2, 2, 2); c.restore();
        if (schreck > 0.1) mund(c, schreck, undefined, 1.15); else if (fang > 0.1 || knab > 0.3) mund(c, Math.max(fang, knab) * 0.8); else if (kaut) mund(c, 0, kau);
        c.save(); c.translate(MX, -1.03 - brille); c.rotate(-0.25 * hop); c.scale(da, da);
        c.beginPath(); c.roundRect(-0.62, -0.25, 1.24, 0.5, 0.13); c.fillStyle = "#fff"; c.fill(); stroke(c, L);
        for (const [x, f] of [[-0.3, "#ff3b45"], [0.3, "#27c4ff"]]) {
          c.beginPath(); c.roundRect(x - 0.22, -0.155, 0.44, 0.31, 0.07); c.fillStyle = f; c.fill(); stroke(c, 0.05);
          c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); const h = (licht - 0.5) * 0.16; c.moveTo(x - 0.1 + h, -0.12); c.lineTo(x + 0.01 + h, -0.12); c.lineTo(x - 0.06 + h, 0.12); c.lineTo(x - 0.17 + h, 0.12); c.fill();
        }
        c.restore();
      }),
      front: c => raum(c, p, r, () => {
        // Armlehne vorn, darauf nichts: Eimer steht davor
        const kipp = s > 0 ? 0.32 * hop : 0; schatten(c, 0.98, 0.5 * da);
        c.save(); c.translate(0.98, -0.42 * hop); c.rotate(-kipp); c.scale(da, da * (1 - 0.1 * huegel(k, KNALL, 0.06))); tuete(c, 1.04, 0.64, s > 0.02 ? 0.12 : 1 - 0.15 * k, p.dir, { k, rund: true }); c.restore();
        for (const t0 of [0.54, 0.84]) { const u = 1 - (t0 - k) / 0.26; if (u > 0 && u < 1) korn(c, mix(0.9, mx, u), mix(-0.85, my, u) - 0.3 * Math.sin(u * Math.PI), 0.13, u * 5, 1); }
        if (s > 0) for (let i = 0; i < 15; i++) {
          const v = 3.1 + 2.0 * zufall(i), vx = (i / 14 - 0.62) * 2.3, T = s, x = 0.95 + vx * T * 1.05, y = -0.85 - v * T + 3.9 * T * T; if (y > -0.08) { if (T < 1.1) korn(c, cl(x, -1.45, 1.5), -0.1, 0.12 * raus, i, i); } else if (y > -2.75) korn(c, cl(x, -1.45, 1.5), y, 0.14 * raus, i + T * 6 * (i % 2 ? 1 : -1), i);
        }
        const z = (k - 1.3) / 0.42; if (z > 0 && z < 1) korn(c, mix(0.7, mx, z), mix(-2.3, my, z * z), 0.17, z * 6, 0);
        kruemel(c, k, 1.74, mx, my, 5);
        // Schrecklinien
        if (schreck > 0.05 && s < 0.4) { c.globalAlpha = 1 - s / 0.4; for (const w of [-2.35, -1.95, -1.55]) { const d0 = 1.2, d1 = 1.32 + 0.22 * glatt(s / 0.12); for (const [lw, f] of [[0.15, INK], [0.075, "#ffe14d"]]) { c.strokeStyle = f; c.lineWidth = lw; c.beginPath(); c.moveTo(Math.cos(w) * d0, -1.1 + Math.sin(w) * d0); c.lineTo(Math.cos(w) * d1, -1.1 + Math.sin(w) * d1); c.stroke(); } } c.globalAlpha = 1; }
      }, a),
    };
  },
};
export const varianten = [A, B, C];
