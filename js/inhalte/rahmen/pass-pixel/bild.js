// Pass Premium: Pixel – 8-Bit-Treppenring in Regenbogenfarben, Münzen und Herzen kreisen
import { INK, shade, TAU } from "../../zeichnen.js";

export default (ctx, f, x, y, r, t, lw, ebene) => {
  const s = r * 0.14, R0 = r, R1 = r + s * 2.2, cols = ["#ff3d6e", "#ff9f1c", "#ffe14d", "#3ddc84", "#22d3ee", "#b28cff"];
  if (ebene === "back") {
    ctx.fillStyle = "#fff";
    for (let gx = -R1 - s * 2; gx < R1 + s * 2; gx += s) for (let gy = -R1 - s * 2; gy < R1 + s * 2; gy += s) { const d = Math.hypot(gx + s / 2, gy + s / 2); if (d >= R0 && d <= R1 + s * 0.55) ctx.fillRect(x + gx - lw, y + gy - lw, s + lw * 2, s + lw * 2); }
    for (let gx = -R1 - s; gx < R1 + s; gx += s) for (let gy = -R1 - s; gy < R1 + s; gy += s) {
      const d = Math.hypot(gx + s / 2, gy + s / 2); if (d < R0 || d > R1) continue;
      const k = Math.floor((Math.atan2(gy, gx) + Math.PI) / TAU * 12 + (t ?? 0) * 3) % cols.length, edge = d > R1 - s || d < R0 + s;
      ctx.fillStyle = edge ? shade(cols[k], -0.25) : cols[k]; ctx.fillRect(x + gx, y + gy, s, s);
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x + gx, y + gy, s, s * 0.25);
      ctx.lineWidth = lw * 0.45; ctx.strokeStyle = INK; ctx.strokeRect(x + gx, y + gy, s, s);
    }
    return;
  }
  if (t === undefined) return;
  const px = (cx, cy, map, col) => map.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== "#") return; ctx.fillStyle = col; ctx.fillRect(cx + (i - row.length / 2) * s * 0.42, cy + (j - map.length / 2) * s * 0.42, s * 0.42, s * 0.42); }));
  for (let k = 0; k < 4; k++) {
    const a = t * 0.8 + k * TAU / 4, cx = x + Math.cos(a) * (R1 + s * 1.6), cy = y + Math.sin(a) * (R1 + s * 1.6);
    if (k % 2) px(cx, cy, [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."], "#ff3d6e");
    else px(cx, cy, ["..###..", ".#####.", "##.#.##", "##.#.##", ".#####.", "..###.."], "#ffe14d");
  }
};
