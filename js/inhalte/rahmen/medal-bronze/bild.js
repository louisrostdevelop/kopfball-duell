// Erfolge: Bronze schlicht mit Nieten und Stern unten im Ring (oben verdecken ihn Hüte), Silber mit Flügelchen und Edelstein, Gold mit großen Flügeln, Strahlenkranz und Sternenkrone
import { circ, RAHMEN_METALL, rahmenEdelstein, rahmenFluegel, rahmenFunkeln, rahmenGlanzlauf, rahmenLeuchten, rahmenMetallring, rahmenStern, rahmenStrahlen, TAU } from "../../zeichnen.js";

const BRONZE = ["#ffe2c4", "#ec9355", "#a3521f"];   // heller als das Liga-Bronze: hebt sich von Bart und dunklem Grund ab

export default (ctx, f, x, y, r, t, lw, ebene) => {
  const tier = { bronze: 0, silver: 1, gold: 2 }[f.metal], M = tier ? RAHMEN_METALL[f.metal] : BRONZE, w = r * (0.28 + tier * 0.03);
  if (ebene === "back") {
    if (tier === 2) { rahmenLeuchten(ctx, x, y, r, r * 2.1, "#ffcb2b", 0.55); rahmenStrahlen(ctx, x, y, r, r * 2.05, 16, "#fff1a8", t, 0.35, 0.55); }
    if (tier >= 1) rahmenFluegel(ctx, x, y, r + w * 0.4, r * (0.4 + tier * 0.16), tier === 2 ? RAHMEN_METALL.gold : RAHMEN_METALL.silver, lw, Math.sin((t ?? 0) * 2) * 0.05);
    rahmenMetallring(ctx, x, y, r, r + w, M, lw);
    for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + 0.26, px = x + Math.cos(a) * (r + w / 2), py = y + Math.sin(a) * (r + w / 2); circ(ctx, px, py, w * 0.13); ctx.fillStyle = M[2]; ctx.fill(); circ(ctx, px - w * 0.04, py - w * 0.04, w * 0.06); ctx.fillStyle = M[0]; ctx.fill(); }
    if (tier >= 1) rahmenGlanzlauf(ctx, x, y, r, r + w, t, 0.9, tier === 2 ? 0.75 : 0.45);
    return;
  }
  if (tier === 0) rahmenStern(ctx, x, y + r + w * 0.5, r * 0.3, "#fff0dc", lw);
  if (tier === 1) rahmenEdelstein(ctx, x, y - r - w * 0.5, r * 0.2, "#8cc2ff", lw);
  if (tier === 2) {
    [-0.62, -0.31, 0, 0.31, 0.62].forEach((d, i) => rahmenStern(ctx, x + Math.sin(d) * (r + w * 1.05), y - Math.cos(d) * (r + w * 1.05), r * (i === 2 ? 0.26 : i % 2 ? 0.17 : 0.13), "#fff6b0", lw * 0.7));
    rahmenEdelstein(ctx, x, y + r + w * 0.5, r * 0.18, "#ff3d6e", lw);
    rahmenFunkeln(ctx, x, y, r + w * 1.5, 8, t, "#fff6b0", r * 0.17);
  }
};
