// Neon City: Straße der Zukunft vor einer untergehenden Streifensonne. Reine Zeichnung, Aufbau wie arena-welten.js. Bei
// Toren schlagen die Türme wie ein Equalizer aus, Laser fächern auf und die Ringe leuchten in der Farbe des Schützen.
import { bauBlock, blit, bodenX, box, clamp, ell, feldX, FT, glow, H, hintenX, INK, inside, JUBEL, layer, lin, linX, poly, rng, roehre, rundKasten, shade, shape, star, sterne, streu, TAU, TEAM_RGB, tile, treffer, trefferRing, W } from "../../zeichnen.js";

const N = "#0b0a2c", PINK = "#ff4fd8", CYAN = "#2be4ff", GELB = "#ffe45e";


function sonne(b, x, y) {
  glow(b, x, y + 30, 460, "255,120,190", 0.75);
  inside(b, ell(x, y, 168), () => { b.fillStyle = lin(b, y - 168, y + 168, [[0, "#fff27a"], [0.45, "#ffab4f"], [1, "#ff3f9e"]]); for (let k = 0, yy = y - 170; yy < y + 170; k++) { const h = Math.max(9, 92 - k * 13); b.fillRect(x - 170, yy, 340, h); yy += h + 3 + k * 1.7; } });
}
function ferne(b, R, seed, h0, h1, a, z) {
  const r = rng(seed); b.fillStyle = lin(b, FT - h1, FT, [[0, a], [1, z]]);
  for (let x = R.x0 - 20; x < R.x1;) { const w = r(46, 104), h = r(h0, h1) * (0.55 + 0.6 * Math.min(1, Math.abs(x - (W / 2)) / 520)); b.fillRect(x, FT - h, w, h); if (r() < 0.4) b.fillRect(x + w / 2 - 2, FT - h - 34, 4, 36); x += w + r(-4, 10); }
}
// Vordere Türme: Ort, Breite, Höhe, Farbe der Röhren, Dach
const TUERME = [[-120, 170, 330, CYAN, 0], [62, 150, 250, PINK, 1], [226, 136, 386, CYAN, 2], [404, 128, 270, GELB, 0], [1240, 128, 290, PINK, 0], [1400, 140, 400, CYAN, 2], [1562, 150, 262, GELB, 1], [1726, 176, 348, PINK, 0]];
function turm(b, x, w, h, col, dach) {
  const y = FT - h, p = box(x, y, w, h + 8, 6); shape(b, p, linX(b, x, x + w, [[0, "#2c2274"], [0.6, "#1d1856"], [1, "#15113f"]]), N, 6);
  if (dach === 1) shape(b, poly([[x + 10, y], [x + w * 0.5, y - 54], [x + w - 10, y]]), "#2c2274", N, 6); if (dach === 2) { shape(b, box(x + w * 0.24, y - 34, w * 0.52, 36, 4), "#2c2274", N, 6); b.fillStyle = N; b.fillRect(x + w / 2 - 3, y - 92, 6, 60); shape(b, ell(x + w / 2, y - 94, 6), "#ff6a7a", N, 3); }
  // Röhren an den Kanten
  roehre(b, c => { c.moveTo(x + 9, FT - 30); c.lineTo(x + 9, y + 10); c.lineTo(x + w - 9, y + 10); c.lineTo(x + w - 9, FT - 30); }, col, N, 5);
}
/** Fensterreihen der Türme als Balken, die langsam auf und ab laufen */
function fenster(c, t) {
  TUERME.forEach(([x0, w, h, col], i) => { const x = feldX(x0), n = Math.floor((h - 70) / 22), an = n * (0.5 + 0.28 * Math.sin(t * 0.7 + i * 1.9)); for (const hell of [0, 1]) { c.fillStyle = hell ? col : "rgba(120,110,220,.25)"; c.globalAlpha = hell ? 0.85 : 1; c.beginPath(); for (let k = 0; k < n; k++) if ((k < an) === !!hell) for (let q = 0; q < 3; q++) c.rect(x + 24 + q * (w - 48) / 3, FT - 52 - k * 22, (w - 48) / 3 - 7, 11); c.fill(); } }); c.globalAlpha = 1;
}
/** Ein Stück Hochbahn mit Pfeiler */
function trasse(b) {
  const y = FT - 66, x = 60; shape(b, poly([[x - 26, y], [x + 26, y], [x + 11, y + 20], [x + 11, FT], [x - 11, FT], [x - 11, y + 20]]), "#3a2d86", N, 5);
  b.fillStyle = N; b.fillRect(0, y - 10, 250, 20); b.fillStyle = "#5c49b8"; b.fillRect(0, y - 6, 250, 12); b.fillStyle = CYAN; b.fillRect(0, y + 1, 250, 3);
}
/** Schwebebahn fährt über die Trasse */
function bahn(c, t, x0, x1) {
  const l = x1 - x0 + 1400, x = x0 - 560 + ((t * 190 + 700) % l), y = FT - 76;
  blit(c, layer("neon-bahn", -270, -62, 270, 12, b => {
    glow(b, 0, 2, 250, "43,228,255", 0.5, 0.08); const p = c2 => { c2.moveTo(-262, 0); c2.lineTo(-262, -36); c2.quadraticCurveTo(-258, -50, -240, -50); c2.lineTo(196, -50); c2.quadraticCurveTo(246, -46, 262, 0); c2.closePath(); };
    shape(b, p, lin(b, -50, 0, [[0, "#f6f3ff"], [1, "#a79be6"]]), N, 5); for (let k = 0; k < 8; k++) shape(b, box(-244 + k * 52, -40, 40, 19, 5), k % 3 === 1 ? GELB : "#ffd6f2", N, 3); shape(b, poly([[186, -40], [212, -36], [238, -18], [186, -18]]), "#2be4ff", N, 3); b.fillStyle = PINK; b.fillRect(-258, -13, 510, 5);
  }), x, y);
}
function flitzer(c, t, y, v, k, col, x0, x1) {
  const l = x1 - x0 + 500, u = (((t * Math.abs(v) + y * 7) % l) + l) % l, x = v > 0 ? x0 - 250 + u : x1 + 250 - u;
  c.save(); c.translate(x, y + Math.sin(t * 1.4 + y) * 5); c.scale(v > 0 ? k : -k, k); c.fillStyle = linX(c, -190, -30, [[0, "rgba(255,255,255,0)"], [1, "rgba(255,190,240,.7)"]]); c.fillRect(-190, -4, 160, 7);
  shape(c, q => { q.moveTo(-38, 8); q.lineTo(-42, -6); q.lineTo(-18, -9); q.quadraticCurveTo(-4, -24, 16, -10); q.quadraticCurveTo(40, -7, 42, 4); q.lineTo(34, 10); q.closePath(); }, col, N, 4); shape(c, poly([[-9, -9], [0, -16], [10, -9]]), "#eafcff", N, 2.5); c.fillStyle = "#fff"; c.fillRect(35, -3, 7, 5); c.restore();
}
/** Schwebender Ring mit Stern */
function ring(c, x, y, t, g, i, calm) {
  const an = g < JUBEL, rgb = an ? TEAM_RGB[i ? 1 : 0] : "255,79,216", hub = calm ? 0 : Math.sin(t * 1.1) * 7;
  c.save(); c.translate(x, y + hub); glow(c, 0, 0, 130, rgb, an ? 0.9 : 0.5); shape(c, ell(0, 0, 62), "rgba(11,10,44,.72)", null);
  blit(c, layer("neon-ring" + rgb, -80, -80, 80, 80, b => { roehre(b, ell(0, 0, 62), `rgb(${rgb})`, N); })); c.rotate(calm ? 0 : Math.sin(t * 0.8) * 0.25); blit(c, layer("neon-stern", -50, -50, 50, 50, b => roehre(b, star(0, 2, 15, 34), GELB, N, 6))); c.restore();
}
function strasse(b, R, L) {
  const w = R.x1 - R.x0, M = (W / 2);
  b.fillStyle = lin(b, FT, R.y1, [[0, "#6a2f9e"], [0.3, "#45309c"], [1, "#2a2478"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  // Sonne spiegelt sich im nassen Boden
  b.globalCompositeOperation = "lighter"; for (let k = 0; k < 9; k++) { const y = FT + 8 + k * k * 3.4 + k * 9; b.fillStyle = `rgba(255,120,170,${0.36 - k * 0.034})`; b.beginPath(); b.ellipse(M, y, 190 - k * 9, 4 + k * 0.9, 0, 0, TAU); b.fill(); } b.globalCompositeOperation = "source-over";
  // Leuchtgitter
  b.strokeStyle = "rgba(255,110,225,.5)"; for (let i = 0; i < 11; i++) { const y = FT + (R.y1 - FT) * (i / 10) ** 1.9; b.lineWidth = 1.4 + i * 0.22; b.beginPath(); b.moveTo(R.x0, y); b.lineTo(R.x1, y); b.stroke(); }
  b.lineWidth = 2; for (let i = -8; i <= 24; i++) { const x = i * W / 16; b.beginPath(); b.moveTo(hintenX(x), FT); b.lineTo(bodenX(x, R.y1), R.y1); b.stroke(); }
  b.restore();
  L.fieldLines(b, "rgba(190,250,255,.95)", R);
  shape(b, box(R.x0 - 10, FT - 12, w + 20, 15, 3), shade("#5c49b8", -0.2), N, 4); b.fillStyle = PINK; b.fillRect(R.x0, FT - 6, w, 4);
  L.front(b, R, "", "#0f0c3c", "", true);
}
function jubel(c, g, i, calm) {
  const a = clamp((JUBEL - g) / 0.9, 0, 1), M = (W / 2), rgb = TEAM_RGB[i ? 1 : 0]; c.save(); c.globalCompositeOperation = "lighter";
  // Laser fächern über der Stadt auf
  for (let k = -3; k <= 3; k++) { const w = k * 0.26 + (calm ? 0 : Math.sin(g * 1.8 + k) * 0.1), x = M + k * 70, l = 680; c.fillStyle = `rgba(${k % 2 ? rgb : "255,79,216"},${0.3 * a})`; c.beginPath(); c.moveTo(x - 4, FT - 60); c.lineTo(x + Math.sin(w) * l - 26, FT - 60 - Math.cos(w) * l); c.lineTo(x + Math.sin(w) * l + 26, FT - 60 - Math.cos(w) * l); c.lineTo(x + 4, FT - 60); c.fill(); }
  // Türme schlagen aus wie ein Equalizer
  c.fillStyle = `rgba(${rgb},${0.5 * a})`; TUERME.forEach(([x, w, h], n) => { const k = calm ? 0.7 : 0.45 + 0.5 * Math.abs(Math.sin(g * 4.2 + n * 1.3)); c.fillRect(feldX(x) + 14, FT - 40 - (h - 56) * k, w - 28, (h - 56) * k); }); c.restore();
}

export default ({ fieldLines, front }) => ({
  bg(b, R) {
    const w = R.x1 - R.x0, r = rng(23), M = (W / 2);
    if (R.himmel) R.himmel(b, R); else {
      b.fillStyle = lin(b, R.y0, FT, [[0, "#10104a"], [0.45, "#4a1f98"], [0.78, "#e0409c"], [1, "#ffa35c"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
      sterne(b, R, r, 80, 60, "210,240,255");
      sonne(b, M, 116);
    }
    for (const [seed, h0, h1, a, z] of [[5, 90, 210, "#8a35a8", "#c4489f"], [9, 60, 150, "#542a93", "#7d349c"]]) ferne(b, R, seed, h0, h1, a, z);
    for (const t of TUERME) turm(b, feldX(t[0]), t[1], t[2], t[3], t[4]);
    strasse(b, R, { fieldLines, front });
  },
  mid(c, s) {
    const t = s.calm ? 2 : s.t, g = s.goalT;
    if (g < JUBEL) jubel(c, g, s.goalI, s.calm);
    fenster(c, t);
    tile(c, layer("neon-trasse", 0, FT - 80, 250, FT, trasse), 0, s.x0, s.x1);
    bahn(c, t, s.x0, s.x1);
    if (!s.calm) for (const [y, v, k, col] of [[-128, 92, 0.8, GELB], [-70, -74, 1, CYAN], [22, 120, 0.7, PINK]]) flitzer(c, t, y, v, k, col, s.x0, s.x1);
    ring(c, feldX(300), -4, t, g, s.goalI, s.calm); ring(c, feldX(1463), -4, -t, g, s.goalI, s.calm);
  },
  air(c, s) { // Nieselregen
    const t = s.calm ? 2 : s.t; c.strokeStyle = "rgba(200,180,255,.26)"; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < 60; i++) { const [u, v] = streu(i + 1), x = -200 + u * (W + 400) - ((t * 120) % 200), y = ((v * (H + 80) + t * 900) % (H + 80)) - 40; c.moveTo(x, y); c.lineTo(x - 6, y + 22); } c.stroke();
  },
  lite(c, s) { if (s.goalT < JUBEL) { jubel(c, s.goalT, s.goalI, s.calm); for (const x of [300, 1463]) ring(c, feldX(x), -4, 2, s.goalT, s.goalI, true); } },
  obs(c, o, q, t, el, s) {
    const { hi, farben } = s, x = q.x, y = q.y;
    if (o.t === "plat" && o.block) { bauBlock(c, o, q, t, el, { ...s, kante: 0.9 }); return true; }
    if (o.t === "plat") { // Laserbalken
      const x0 = x - o.w / 2, w = o.w, h = o.h;
      c.globalCompositeOperation = "lighter";
      if (hi) { const gl = c.createLinearGradient(0, y - 14, 0, y + h + 14); gl.addColorStop(0, "rgba(255,79,216,0)"); gl.addColorStop(0.5, "rgba(255,79,216,.45)"); gl.addColorStop(1, "rgba(255,79,216,0)"); c.fillStyle = gl; c.fillRect(x0 - 12, y - 14, w + 24, h + 28); }
      c.fillStyle = farben.edge; c.beginPath(); box(x0, y + h * 0.25, w, h * 0.5, h * 0.25)(c); c.fill();
      c.fillStyle = "#fff"; rundKasten(c, x0 + 6, y + h * 0.42, w - 12, h * 0.16, 2); c.fill();
      c.globalCompositeOperation = "source-over"; c.fillStyle = INK; c.fillRect(x0 - 4, y, 10, h); c.fillRect(x0 + w - 6, y, 10, h);
      return true;
    }
    if (o.t !== "bump") return false;
    // Neonring
    const flash = treffer(o, t), rr = o.r * (1 + 0.12 * flash);
    c.globalCompositeOperation = "lighter";
    if (hi) { const gr = c.createRadialGradient(x, y, rr * 0.6, x, y, rr + 18 + 14 * flash); gr.addColorStop(0, "rgba(34,211,238,.55)"); gr.addColorStop(1, "rgba(34,211,238,0)"); c.fillStyle = gr; c.beginPath(); c.arc(x, y, rr + 18 + 14 * flash, 0, TAU); c.fill(); }
    c.strokeStyle = farben.bump; c.lineWidth = 6; c.beginPath(); c.arc(x, y, rr - 3, 0, TAU); c.stroke();
    c.fillStyle = flash > 0 ? "#fff" : "#ff4fd8"; c.beginPath(); c.arc(x, y, rr * 0.35, 0, TAU); c.fill();
    c.globalCompositeOperation = "source-over";
    trefferRing(c, o, q, flash); return true;
  },
});
