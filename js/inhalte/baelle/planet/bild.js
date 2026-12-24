// Planet: Erde mit Wolken; Treffer schlägt Gesteinsbrocken heraus, Spur als blauer Atmosphären-Schweif
import { INK, ballBand, circ, clamp, farbRampe, KUGEL_LICHT, kugelBild, kugelUmkehr, mix, poly, shape, trefferKranz, TAU, hash } from "../../zeichnen.js";

const PW = 256, PH = 128;
const vnoise = (x, y, z, sd) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const sm = t => t * t * (3 - 2 * t), u = sm(xf), v = sm(yf), w = sm(zf), H = (a, b, c2) => hash(a * 157.3 + b * 113.1 + c2 * 71.7 + sd);
  const l = (a, b) => mix(a, b, u);
  return mix(mix(l(H(xi, yi, zi), H(xi + 1, yi, zi)), l(H(xi, yi + 1, zi), H(xi + 1, yi + 1, zi)), v), mix(l(H(xi, yi, zi + 1), H(xi + 1, yi, zi + 1)), l(H(xi, yi + 1, zi + 1), H(xi + 1, yi + 1, zi + 1)), v), w);
};
const fbm = (x, y, z, sd) => vnoise(x * 2, y * 2, z * 2, sd) * 0.55 + vnoise(x * 4, y * 4, z * 4, sd) * 0.3 + vnoise(x * 8, y * 8, z * 8, sd) * 0.15;
let PLANET = null;
function planetMap() {
  if (PLANET) return PLANET;
  const col = new Uint8ClampedArray(PW * PH * 3), cloud = new Float32Array(PW * PH), land = new Uint8Array(PW * PH);
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const lon = i / PW * TAU, lat = (j / PH - 0.5) * Math.PI, x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
    const e = fbm(x + 3, y + 3, z + 3, 1), o = j * PW + i, cap = Math.abs(lat) > 1.2 + (e - 0.5) * 0.4;
    let c3;
    if (cap) c3 = [240, 246, 255];
    else if (e < 0.5) c3 = farbRampe([[12, 50, 140], [30, 110, 215], [70, 170, 240]], clamp((e - 0.3) / 0.2, 0, 1));
    else { c3 = farbRampe([[80, 200, 90], [46, 150, 64], [40, 130, 58], [150, 130, 74], [230, 226, 210]], clamp((e - 0.5) / 0.3, 0, 1)); land[o] = 1; }
    col.set(c3, o * 3);
    cloud[o] = clamp((fbm(x + 9, y * 1.6 + 9, z + 9, 5) - 0.6) * 4, 0, 0.75);
  }
  PLANET = { col, cloud, land }; return PLANET;
}
const brocken = poly([[-1, 0.4], [-0.5, -0.8], [0.6, -0.9], [1, 0.1], [0.3, 0.9]]);

export default {
  shade: false,
  draw(c, r, s) {
    const P = planetMap(), B = kugelUmkehr(s.a, 0.45), cs = s.t * 0.15;
    kugelBild(c, r, (x, y, z) => {
      const b = B(x, y, z), lat = Math.asin(clamp(b[1], -1, 1)), lon = Math.atan2(b[2], b[0]);
      const j = clamp(Math.floor((lat / Math.PI + 0.5) * PH), 0, PH - 1), i = ((Math.floor(lon / TAU * PW) % PW) + PW) % PW, ic = ((Math.floor((lon + cs) / TAU * PW) % PW) + PW) % PW, o = j * PW + i;
      const lam = x * KUGEL_LICHT[0] + y * KUGEL_LICHT[1] + z * KUGEL_LICHT[2], k = 0.12 + 1.0 * Math.max(0, lam), cl = P.cloud[j * PW + ic];
      const r0 = P.col[o * 3] * k, g0 = P.col[o * 3 + 1] * k, b0 = P.col[o * 3 + 2] * k;
      const ck = 255 * (0.2 + 0.85 * Math.max(0, lam));
      return [mix(r0, ck, cl), mix(g0, ck, cl), mix(b0, ck * 1.04, cl)];
    });
    const at = c.createRadialGradient(0, 0, r * 0.7, 0, 0, r); at.addColorStop(0, "rgba(90,180,255,0)"); at.addColorStop(1, "rgba(120,200,255,.55)");
    circ(c, 0, 0, r); c.fillStyle = at; c.fill();
  },
  over(c, r, s) { trefferKranz(c, r, s, 6, i => { shape(c, brocken, "#fff", "#fff", 0.6); shape(c, brocken, i % 2 ? "#c3c8d6" : "#8f95a8", INK, 0.24); }); },
  trail(c, pts, r) {
    ballBand(c, pts, u => r * 1.6 * (1 - u * 0.7), (u, p) => `rgba(90,175,255,${0.32 * p.k * (1 - u)})`);
    ballBand(c, pts, u => r * 0.5 * (1 - u), (u, p) => `rgba(210,240,255,${0.5 * p.k * (1 - u)})`);
  },
};
