// Gemeinsame Teile der drei Kanonen-Skizzen: Artist mit Helm, Rohr, Rad, Lunte, Knall
import { COL, INK, TAU, L, at, blit, box, drawHead, ell, inside, layer, poly, rohr, shade, shape, star, strich, clamp } from "../kit.js";

export const ROT = "#e8303f", CREME = "#fff4dc";
/** Kopf mit Artistenhelm; Haare oberhalb der Helmkante verschwinden unter der Schale */
export function helmkopf(c, s, x, y, r, rot = 0, mood = "happy", sx = 1, sy = sx) {
  at(c, x, y, rot, sx, () => {
    c.save(); c.beginPath(); c.rect(-1.7 * r, -0.4 * r, 3.4 * r, 3 * r); c.clip(); drawHead(c, s.ch, 0, 0, r, { dir: 1, mood, look: 0, t: s.t }); c.restore();
    c.save(); c.scale(r / 100, r / 100);
    blit(c, layer("kan-helm" + s.col, -140, -160, 140, 90, q => {
      rohr(q, u => { u.moveTo(-104, -20); u.quadraticCurveTo(-108, 30, -88, 62); u.moveTo(104, -20); u.quadraticCurveTo(108, 30, 88, 62); }, 13, "#4a3340");
      const schale = u => { u.moveTo(-122, -14); u.bezierCurveTo(-134, -104, -72, -140, 0, -140); u.bezierCurveTo(72, -140, 134, -104, 122, -14); u.quadraticCurveTo(100, -30, 84, -38); u.quadraticCurveTo(0, -58, -84, -38); u.quadraticCurveTo(-100, -30, -122, -14); u.closePath(); };
      shape(q, schale, "#fff", null);
      inside(q, schale, () => {
        q.fillStyle = s.col; q.fillRect(-32, -160, 64, 150); q.fillStyle = "rgba(20,30,80,.2)"; q.beginPath(); q.moveTo(64, -160); q.quadraticCurveTo(104, -90, 78, 0); q.lineTo(150, 0); q.lineTo(150, -160); q.fill();
        q.beginPath(); q.moveTo(-98, -62); q.quadraticCurveTo(-92, -104, -58, -118); strich(q, 12, "#d9f3ff");
        q.beginPath(); q.moveTo(-32, -150); q.lineTo(-32, -30); q.moveTo(32, -150); q.lineTo(32, -30); strich(q, 6, INK);
      });
      shape(q, schale, null, INK, 9);
      shape(q, star(0, -94, 13, 30), COL.gold, INK, 6);
      q.beginPath(); q.moveTo(-122, -16); q.quadraticCurveTo(-100, -32, -84, -40); q.quadraticCurveTo(0, -60, 84, -40); q.quadraticCurveTo(100, -32, 122, -16); strich(q, 21, INK); strich(q, 11, COL.gold);
    }, 1.6));
    c.restore();
  }, sy);
}
export const hand = (c, x, y, r = 13) => shape(c, ell(x, y, r), "#fff", INK, 4);
/** Fliegender Artist: Kopf im Ursprung, Flugrichtung +x, Umhang und Stiefel dahinter; r = Kopfradius */
export function flieger(c, s, r, w = 0) {
  c.save(); c.scale(r / 50, r / 50);
  shape(c, q => { q.moveTo(-18, -26); q.bezierCurveTo(-80, -70, -130, -20 + w * 12, -196, -52 + w * 20); q.lineTo(-172, -18 + w * 14); q.lineTo(-204, 8 - w * 14); q.bezierCurveTo(-130, 26, -80, 0, -20, 30); q.closePath(); }, ROT, INK, L);
  c.beginPath(); c.moveTo(-40, -18); c.bezierCurveTo(-90, -40, -120, -6 + w * 9, -170, -24 + w * 12); strich(c, 6, shade(ROT, -0.3));
  rohr(c, q => { q.moveTo(-70, 16); q.lineTo(-118, 22 + w * 5); q.moveTo(-70, 26); q.lineTo(-112, 44 - w * 5); }, 17, "#fff");
  for (const [x, y] of [[-122, 20 + w * 5], [-116, 46 - w * 5]]) shape(c, ell(x, y, 16, 12, 0.3), COL.gold, INK, 4);
  shape(c, ell(-54, 18, 44, 27, 0.1), s.col, INK, L); shape(c, star(-58, 20, 6, 14), COL.gold, INK, 2.5);
  rohr(c, q => { q.moveTo(-20, 34); q.lineTo(62, 44); }, 14, s.col); hand(c, 74, 45, 15);
  c.restore(); helmkopf(c, s, 0, 0, r, 0.06);
}
/** Kanonenrohr liegend, Drehpunkt 0,0, Mündung bei x = 250 */
export function mund(c) { shape(c, ell(250, 0, 25, 84), "#1a1230", INK, L + 1); shape(c, ell(246, 0, 15, 66), "#3a2350", null); }
export function rohrvorn(c, s) {
  blit(c, layer("kan-rohr" + s.col, -190, -110, 290, 110, q => {
    shape(q, ell(-150, 0, 22), COL.gold, INK, L);
    const leib = u => { u.moveTo(-86, -80); u.bezierCurveTo(-154, -76, -154, 76, -86, 80); u.lineTo(170, 62); u.quadraticCurveTo(210, 64, 246, 86); u.bezierCurveTo(222, 60, 222, -60, 246, -86); u.quadraticCurveTo(210, -64, 170, -62); u.closePath(); };
    shape(q, leib, s.col, null);
    inside(q, leib, () => {
      q.fillStyle = CREME; for (const x of [-34, 74]) q.fillRect(x, -100, 54, 200);
      q.fillStyle = "rgba(20,10,60,.3)"; q.beginPath(); q.moveTo(-160, 34); q.lineTo(260, 24); q.lineTo(260, 110); q.lineTo(-160, 110); q.fill();
      q.beginPath(); q.moveTo(-108, -48); q.lineTo(206, -40); strich(q, 13, "rgba(255,255,255,.6)");
    });
    shape(q, leib, null, INK, L + 2);
    for (const [x, h] of [[-86, 84], [168, 68]]) { shape(q, box(x - 12, -h, 24, h * 2, 9), COL.gold, INK, L); q.fillStyle = "#d9971c"; q.fillRect(x - 9, h * 0.4, 18, h * 0.5); }
    q.beginPath(); q.moveTo(246, -86); q.bezierCurveTo(222, -60, 222, 60, 246, 86); strich(q, 25, INK); strich(q, 14, COL.gold);
    shape(q, star(48, 0, 17, 38), COL.gold, INK, L);
  }));
}
export function rad(c, x, y, r, w) {
  at(c, x, y, w, r / 80, () => blit(c, layer("kan-rad", -90, -90, 90, 90, q => {
    rohr(q, u => { for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; u.moveTo(Math.cos(a) * 64, Math.sin(a) * 64); u.lineTo(-Math.cos(a) * 64, -Math.sin(a) * 64); } }, 11, CREME);
    q.beginPath(); q.arc(0, 0, 68, 0, TAU); strich(q, 28, INK); strich(q, 17, ROT); q.beginPath(); q.arc(0, 0, 72, 3.4, 5.2); strich(q, 5, "#ff9aa0");
    shape(q, ell(0, 0, 21), COL.gold, INK, L); shape(q, ell(0, 0, 7), INK, null);
  })));
}
/** Lunte als Kurve P0..P2, k: 0 ganz, 1 abgebrannt (Ende an P0) */
export function lunte(c, P, k, t, gr = 1) {
  if (k >= 1) return;
  const [a, b, d] = P, e = 1 - k, o = q => [0, 1].map(i => (1 - q) ** 2 * a[i] + 2 * q * (1 - q) * b[i] + q * q * d[i]), [x, y] = o(e);
  rohr(c, q => { q.moveTo(...a); for (let i = 1; i <= 8; i++) q.lineTo(...o(e * i / 8)); }, 8, CREME);
  const g = gr * (1 + 0.1 * Math.sin(t * 16));
  shape(c, star(x, y, 15 * g, 38 * g, 8, t * 5), COL.gold, INK, 4); shape(c, star(x, y, 8 * g, 20 * g, 8, t * 5), "#fff", null);
}
/** Gezeichneter Rauchballen */
export function wolke(c, x, y, r, k = 1, farbe = "#ffffff") {
  if (k <= 0.03) return;
  const m = [[0, 0, 0.62], [-0.55, 0.12, 0.42], [0.55, 0.1, 0.45], [-0.25, -0.42, 0.42], [0.3, -0.38, 0.46], [0.05, 0.4, 0.4]];
  at(c, x, y, 0, r * k / 100, () => blit(c, layer("kan-wolke" + farbe, -115, -100, 115, 95, q => {
    const p = (d, dx = 0, dy = 0) => { q.beginPath(); for (const [a, b, e] of m) { q.moveTo(a * 100 + dx + e * 100 + d, b * 100 + dy); q.arc(a * 100 + dx, b * 100 + dy, e * 100 + d, 0, TAU); } };
    p(6); q.fillStyle = INK; q.fill(); p(0); q.fillStyle = shade(farbe, -0.16); q.fill();
    p(-7, -4, -8); q.fillStyle = farbe; q.fill();
  })));
}
/** Knallstern: k 0..1 wächst schnell und verschwindet dann einmalig */
export function knall(c, x, y, r, e, dreh = 0.2) {
  if (e < 0 || e > 0.3) return;
  const g = Math.min(1, 0.45 + e / 0.09) * (1 - clamp((e - 0.17) / 0.13, 0, 1) ** 2); if (g < 0.03) return;
  [[1, "#ff7a1f", INK], [0.72, COL.gold, null], [0.42, "#fff", null]].forEach(([q, f, l]) => shape(c, star(x, y, r * 0.55 * g * q, r * g * q, 11, dreh), f, l, 8));
}
/** Konfetti als feste Wurfbahnen aus der Zeit */
export function konfetti(c, s, a, x, y, e, n, vx0, vy0, r) {
  if (a.calm || e <= 0) return;
  const f = [COL.gold, "#fff", s.col, ROT, "#7ee08a"], g = clamp((1.05 - e) / 0.2, 0, 1);
  for (let i = 0; i < a.n(n); i++) { const vx = r(-vx0, vx0), vy = r(-vy0, -vy0 * 0.25), w = r(0, 6), px = x + vx * e, py = Math.min(-4, y + vy * e + 700 * e * e); at(c, px, py, w + e * 5, g, () => { c.fillStyle = INK; c.fillRect(-10, -7, 20, 14); c.fillStyle = f[i % 5]; c.fillRect(-7, -4, 14, 8); }, g * (0.35 + 0.65 * Math.abs(Math.cos(w + e * 8)))); }
}
export { poly };
