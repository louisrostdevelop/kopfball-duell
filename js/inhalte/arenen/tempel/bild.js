// Dschungeltempel: Stufenpyramide zwischen Wasserfällen, Baumstämme und Ranken davor. Bei Toren glühen die Runen, und
// Papageien fliegen auf. Den schwingenden Stein zeichnet das Bauteil „pend“.
import { blit, bodenX, box, ell, feldX, FT, G, glow, INK, inside, JUBEL, layer, lin, linX, poly, rng, shade, shape, TAU, W } from "../../zeichnen.js";

let M = W / 2;                                      // Feldmitte; folgt der Feldgröße (frisch)
const frisch = () => { M = W / 2; };

function pyramide(b) {
  const y0 = FT - 6, steps = 6, line = "#3f6b58";
  for (let i = 0; i < steps; i++) { const w = 660 - i * 96, h = 47, y = y0 - i * h; shape(b, poly([[M - w / 2, y], [M - w / 2 + 14, y - h], [M + w / 2 - 14, y - h], [M + w / 2, y]]), linX(b, M - w / 2, M + w / 2, [[0, "#6d9a78"], [0.5, "#b9c78f"], [1, "#7fa77c"]]), line, 4); b.fillStyle = "rgba(255,255,220,.3)"; b.fillRect(M - w / 2 + 16, y - h + 2, w - 32, 6); b.fillStyle = "rgba(40,90,72,.24)"; for (let x = M - w / 2 + 30 + (i % 2) * 26; x < M + w / 2 - 20; x += 58) b.fillRect(x, y - h + 10, 3, h - 12); }
  // Treppe und Tempelhaus
  shape(b, poly([[M - 62, y0], [M - 34, y0 - 6 * 47], [M + 34, y0 - 6 * 47], [M + 62, y0]]), "#cdd6a0", line, 4); b.fillStyle = "rgba(50,96,76,.4)"; for (let k = 1; k < 22; k++) { const y = y0 - k * 12.8, ww = 60 - k * 1.25; b.fillRect(M - ww, y, ww * 2, 4); }
  const ty = y0 - 6 * 47; shape(b, box(M - 84, ty - 84, 168, 84, 4), "#a9bd88", line, 4); shape(b, box(M - 102, ty - 108, 204, 28, 6), "#c4d09a", line, 4); shape(b, box(M - 25, ty - 58, 50, 58, 6), "#24483f", line, 4);
  // Moos
  const r = rng(9); b.fillStyle = "#5fa562"; for (let i = 0; i < 24; i++) { const k = Math.floor(r(0, 6)), w = 640 - k * 96; b.beginPath(); b.ellipse(M + r(-w / 2, w / 2), y0 - k * 47 - 45, r(12, 32), r(4, 9), 0, 0, TAU); b.fill(); }
}
function fels(b, d) {
  const x = M + d * 560, p = c => { c.moveTo(x - 190, FT); c.lineTo(x - 168, 120); c.lineTo(x - 118, 40); c.lineTo(x - 54, 18); c.lineTo(x + 62, 20); c.lineTo(x + 128, 52); c.lineTo(x + 176, 132); c.lineTo(x + 200, FT); c.closePath(); };
  shape(b, p, lin(b, 20, FT, [[0, "#5a8a74"], [1, "#2f5e55"]]), "#1f463f", 5);
  inside(b, p, () => { b.fillStyle = "rgba(210,240,190,.22)"; b.beginPath(); b.moveTo(x - d * 60, 10); b.lineTo(x - d * 190, 140); b.lineTo(x - d * 160, FT); b.lineTo(x - d * 90, FT); b.fill(); b.strokeStyle = "rgba(20,56,50,.4)"; b.lineWidth = 5; for (const [dx, dy] of [[-120, 130], [-96, 214], [92, 116], [112, 226]]) { b.beginPath(); b.moveTo(x + dx - 34, dy); b.lineTo(x + dx, dy + 12); b.lineTo(x + dx + 28, dy - 4); b.stroke(); } });
  b.fillStyle = "#58ab5c"; b.strokeStyle = "#1f463f"; b.lineWidth = 4; b.beginPath(); b.moveTo(x - 178, 134); for (const [dx, dy] of [[-150, 60], [-90, 14], [-20, 2], [50, 4], [120, 30], [182, 134]]) b.quadraticCurveTo(x + dx - 22, dy - 22, x + dx, dy + 14); b.quadraticCurveTo(x + 120, 70, x + 64, 36); b.lineTo(x - 56, 34); b.quadraticCurveTo(x - 130, 70, x - 178, 134); b.fill(); b.stroke();
}
function wasserfall(c, x, y0, y1, w, t) {
  // Wasser als senkrecht laufende, vorgezeichnete Bahn
  const H2 = 340, l = layer("tempel-wasser", -w / 2, -2, w / 2, H2 + 2, b => { b.fillStyle = linX(b, -w / 2, w / 2, [[0, "#6fd0dc"], [0.5, "#c7f6f4"], [1, "#6fd0dc"]]); b.fillRect(-w / 2, -5, w, H2 + 10); const r = rng(3); for (let i = 0; i < 26; i++) { const xx = r(-w / 2 + 5, w / 2 - 5), yy = r(0, H2), h = r(40, 120); b.fillStyle = i % 3 ? "rgba(255,255,255,.75)" : "rgba(58,160,184,.6)"; for (const o of [0, -H2, H2]) { b.beginPath(); box(xx - 2.5, yy + o, 5, h, 3)(b); b.fill(); } } });
  c.save(); c.beginPath(); c.rect(x - w / 2, y0, w, y1 - y0); c.clip(); const off = (t * 420) % H2; blit(c, l, x, y0 + off - H2); blit(c, l, x, y0 + off); c.restore();
  c.strokeStyle = "#1f463f"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - w / 2, y0 + 4); c.lineTo(x - w / 2, y1); c.moveTo(x + w / 2, y0 + 4); c.lineTo(x + w / 2, y1); c.stroke();
  for (let k = 0; k < 7; k++) { const ph = (t * 1.1 + k / 7) % 1; c.fillStyle = `rgba(255,255,255,${0.85 * (1 - ph)})`; c.beginPath(); c.arc(x + Math.sin(k * 2.4) * w * 0.62, y1 + 4 - ph * 34, 14 + ph * 20, 0, TAU); c.fill(); }
}
function runen(c, t, g, i) {
  const on = g < 3 ? 1 - g / 3 : 0, a = Math.max(on, 0.7 + 0.3 * Math.sin(t * 1.6)), col = on ? (i ? "34,211,238" : "255,107,26") : "255,226,110";
  glow(c, M, FT - 6 - 6 * 47 - 24, 60 + on * 190, col, a);
  c.fillStyle = `rgba(${col},${a})`; for (const [dx, k] of [[-190, 0], [190, 0], [-146, 2], [146, 2], [-100, 4], [100, 4]]) { const y = FT - 6 - k * 47 - 22; c.beginPath(); box(M + dx - 13, y - 13, 26, 26, 5)(c); c.rect(M + dx + 5, y - 5, -10, 10); c.fill("evenodd"); }
}
function papageien(c, t, g, x0, x1) {
  const fly = g < 3.2; for (let i = 0; i < (fly ? 6 : 2); i++) {
    const sp = fly ? 210 : 120, x = fly ? M - 300 + i * 120 + (i % 2 ? 1 : -1) * g * sp : x0 - 100 + ((t * sp + i * 1100) % (x1 - x0 + 200)), y = (fly ? 190 - g * 95 : -20) + i * 26 + Math.sin(t * 2 + i) * 14, d = fly && !(i % 2) ? -1 : 1, f = Math.sin(t * 14 + i) * 26, col = ["#ff4f4a", "#ffc531", "#2f9bff"][i % 3];
    c.save(); c.translate(x, y); c.scale(d, 1); shape(c, poly([[-16, 0], [-52, 8], [-18, 12]]), shade(col, -0.2), INK, 3); shape(c, ell(0, 2, 20, 12, -0.15), col, INK, 3); shape(c, ell(17, -7, 10), col, INK, 3); shape(c, poly([[25, -11], [37, -4], [25, -2]]), "#ffe9a8", INK, 3); shape(c, poly([[-12, -2], [2, -4 - f], [12, -2]]), shade(col, 0.28), INK, 3); c.restore();
  }
}
function stamm(b, d) {
  const x = M + d * 820, p = c => { c.moveTo(x - 58, FT + 14); c.quadraticCurveTo(x - 34, 180, x - 44, -340); c.lineTo(x + 60, -340); c.quadraticCurveTo(x + 36, 160, x + 76, FT + 14); c.closePath(); };
  shape(b, p, linX(b, x - 60, x + 70, d < 0 ? [[0, "#3a2c2a"], [1, "#7a5a41"]] : [[0, "#7a5a41"], [1, "#3a2c2a"]]), "#231a20", 6);
  b.strokeStyle = "rgba(35,26,32,.45)"; b.lineWidth = 5; for (const dx of [-18, 14]) { b.beginPath(); b.moveTo(x + dx, FT); b.quadraticCurveTo(x + dx + 12, 100, x + dx, -330); b.stroke(); }
  inside(b, p, () => { b.fillStyle = "#4f9d55"; for (const [dx, dy, r] of [[-34, 260, 28], [44, 170, 24], [-30, 60, 26]]) { b.beginPath(); b.ellipse(x + dx, dy, r, r * 0.5, 0, 0, TAU); b.fill(); } });
  // Laubdach
  for (const [dx, dy, l, a, col] of [[0, -250, 210, 0.5, "#1c6b4c"], [0, -262, 240, 0.12, "#237a55"], [0, -230, 200, 0.95, "#175c43"], [0, -260, 210, 2.6, "#1c6b4c"], [0, -240, 180, 2.1, "#237a55"]]) blatt(b, x + dx, dy, l, d > 0 ? Math.PI - a : a, col, "#0c3b32");
  // Farne am Fuß
  for (const [dx, l, a, col] of [[-70, 110, -2.2, "#2c8a57"], [-50, 124, -1.75, "#37a064"], [40, 118, -1.3, "#37a064"], [64, 104, -0.85, "#2c8a57"]]) blatt(b, x + dx, FT + 18, l, a, col, "#0f4537");
}
function blatt(b, x, y, l, a, col, line) {
  b.save(); b.translate(x, y); b.rotate(a); shape(b, c => { c.moveTo(0, 0); c.quadraticCurveTo(l * 0.34, -l * 0.3, l, 0); c.quadraticCurveTo(l * 0.34, l * 0.3, 0, 0); c.closePath(); }, col, line, 4);
  b.strokeStyle = "rgba(220,255,190,.3)"; b.lineWidth = 3; b.beginPath(); b.moveTo(l * 0.06, 0); b.lineTo(l * 0.9, 0); for (const k of [0.25, 0.42, 0.6]) { b.moveTo(l * k, 0); b.lineTo(l * (k + 0.12), -l * 0.1); b.moveTo(l * k, 0); b.lineTo(l * (k + 0.12), l * 0.1); } b.stroke(); b.restore();
}
function ranke(c, x, y, l, sw) {
  c.lineCap = "round"; const p = () => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sw * 0.2, y + l * 0.6, x + sw, y + l); }; p(); c.lineWidth = 9; c.strokeStyle = "#0f4537"; c.stroke(); p(); c.lineWidth = 4; c.strokeStyle = "#4bb069"; c.stroke();
  for (let k = 1; k < 8; k++) { const u = k / 7.5, xx = x + sw * u * u, yy = y + l * u, d = k % 2 ? 1 : -1; shape(c, ell(xx + d * 11, yy, 12, 6.5, d * 0.5), "#37a064", "#0f4537", 3); }
}
function boden(b, R, L) {
  b.fillStyle = "#7d9268"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); L.pitch(b, R, "#7d9268", "#7d9268", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Platten im Verband, Fugen mit Moos
  const ys = [330, 352, 380, 415, 459, 514, 583, 668, 770], r = rng(77);
  for (let i = 0; i < ys.length - 1; i++) for (let k = -4; k < 15; k++) {
    const u = (k + (i % 2) * 0.5) * W / 10, v = u + W / 10, a = ys[i], e = ys[i + 1]; b.beginPath(); b.moveTo(bodenX(u, a), a); b.lineTo(bodenX(v, a), a); b.lineTo(bodenX(v, e), e); b.lineTo(bodenX(u, e), e); b.closePath();
    const q = r(); b.fillStyle = q < 0.28 ? "rgba(255,255,220,.13)" : q < 0.55 ? "rgba(40,70,50,.13)" : "rgba(0,0,0,0)"; b.fill(); b.strokeStyle = "rgba(40,66,48,.6)"; b.lineWidth = 2 + i * 0.4; b.stroke();
    if (q > 0.8) { b.fillStyle = "rgba(88,160,84,.6)"; b.beginPath(); b.ellipse(bodenX(u, e), e, r(16, 46), r(3, 7), 0, 0, TAU); b.fill(); }
  }
  b.restore();
  b.fillStyle = lin(b, FT, FT + 110, [[0, "rgba(10,50,44,.5)"], [1, "rgba(10,50,44,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 110);
  b.save(); b.globalCompositeOperation = "lighter"; glow(b, M, 520, 620, "255,246,170", 0.2, 0.3); b.restore();
  L.fieldLines(b, "rgba(255,252,226,.92)", R);
  b.fillStyle = "#3f7a4c"; b.fillRect(R.x0, FT - 8, R.x1 - R.x0, 10); for (let x = R.x0; x < R.x1; x += 13) { b.beginPath(); b.moveTo(x, FT + 1); b.lineTo(x + 5, FT - 18 - (x * 7 % 11)); b.lineTo(x + 11, FT + 1); b.fill(); }
  L.front(b, R, "", "#123a2f", "", true);
}

export default ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch();
    const w = R.x1 - R.x0;
    if (R.himmel) R.himmel(b, R); else {
      b.fillStyle = lin(b, R.y0, FT, [[0, "#0e5a5c"], [0.45, "#2f9a83"], [0.8, "#a9dfa6"], [1, "#e4f4b8"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
      glow(b, M, 60, 620, "244,255,196", 0.8);
    }
    // Ferne Baumkronen und Berge
    for (const [base, col, a, f, h0] of [[270, "#7cc7a0", 26, 0.012, 180], [300, "#55ab8c", 30, 0.017, 130]]) { b.fillStyle = col; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 8) b.lineTo(x, base - h0 + Math.abs(Math.sin(x * f)) * -a + Math.abs(x - M) * -0.06 + Math.sin(x * 0.05) * 5); b.lineTo(R.x1, FT); b.fill(); }
    pyramide(b);
    // Felswände links und rechts, aus denen die Wasserfälle kommen
    for (const d of [-1, 1]) fels(b, d);
    boden(b, R, { pitch, fieldLines, front });
    // Blätterrahmen vorn, nur in den Ecken
    for (const d of [-1, 1]) for (const [dx, dy, l, a, col] of [[840, 100, 150, -1.0, "#0c3b32"], [900, 74, 170, -1.4, "#114d3d"], [790, 116, 120, -0.72, "#0f4537"]]) blatt(b, M + d * feldX(dx), G + dy, l, d > 0 ? Math.PI - a : a, col, "#06251f");
  },
  mid(c, s) {
    frisch();
    const { x0, x1, y0, calm, goalT: g } = s, t = calm ? 2 : s.t;
    for (const d of [-1, 1]) wasserfall(c, M + d * 560, 26, FT - 8, 92, t);
    runen(c, t, g, s.goalI);
    papageien(c, t, calm ? 9 : g, x0, x1);
    // Baumstämme und Blätter vor den Felsen, Ranken wiegen sich
    for (const d of [-1, 1]) blit(c, layer("tempel-baum" + d, M + d * 780 - 262, -340, M + d * 780 + 262, FT + 26, b => stamm(b, d)));
    for (const [x, len, ph] of [[250, 190, 0], [335, 120, 1.3], [W - 262, 170, 2.1], [W - 350, 130, 0.6]]) ranke(c, x, y0 - 20, len + 200, Math.sin(t * 0.9 + ph) * 16);
  },
  lite(c, s) { if (s.goalT < JUBEL) { frisch(); runen(c, s.t, s.goalT, s.goalI); if (!s.calm) papageien(c, s.t, s.goalT, s.x0, s.x1); } },
  obs(c, o, q) {
    if (o.t === "plat" && o.block) { // Steinblock mit Moos und Rune
      const x = q.x - o.w / 2, y = q.y, h = G - y;
      shape(c, box(x, y, o.w, h + 4, 7), lin(c, y, G, [[0, "#c3c79a"], [1, "#7d8a68"]]), INK, 4);
      c.fillStyle = "rgba(255,255,220,.4)"; c.fillRect(x + 6, y + 5, o.w - 12, 5);
      c.fillStyle = "#5fa562"; for (const [u, w] of [[0.2, 15], [0.52, 20], [0.85, 12]]) { c.beginPath(); c.ellipse(x + o.w * u, y + 2, w, 5, 0, 0, TAU); c.fill(); }
      c.strokeStyle = "rgba(50,66,48,.75)"; c.lineWidth = 5; c.strokeRect(q.x - 10, y + h * 0.36, 20, 20);
      return true;
    }
    return false;
  },
  air(c, s) { // Glühwürmchen, Pollen
    const t = s.calm ? 2 : s.t; for (let i = 0; i < 26; i++) { const x = ((i * 0.618) % 1) * W + Math.sin(t * 0.5 + i * 1.7) * 44, y = -120 + ((i * 0.377) % 1) * 430 + Math.sin(t * 0.8 + i) * 24, a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2.3)); c.fillStyle = `rgba(236,255,140,${a * 0.25})`; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.fillStyle = `rgba(252,255,206,${a})`; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
  },
});
