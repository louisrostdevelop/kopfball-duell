// Das hungrige Tor, von vorn (vorn) und von der Seite (profil). Ursprung: Boden, Mitte zwischen den Schuhen
import { COL, INK, TAU, at, box, clamp, drawBall, ell, inside, mix, poly, rng, rohr, shade, shape, strich } from "/skizzen/h.js";
const NETZ = "#dfe9fb", FADEN = "#8ea3cf", SCHLUND = "#5a1233", ZUNGE = "#ff6f91";
export { ZUNGE };

export function schuh(c, x, y, rot, col) {
  at(c, x, y, rot, 1, () => {
    rohr(c, q => { q.moveTo(0, -46); q.lineTo(0, -24); }, 15, "#fff"); c.beginPath(); c.moveTo(-7, -38); c.lineTo(7, -38); strich(c, 5, col);
    shape(c, q => { q.moveTo(-22, -8); q.quadraticCurveTo(-26, -34, -6, -34); q.quadraticCurveTo(8, -34, 16, -26); q.quadraticCurveTo(44, -24, 44, -8); q.closePath(); }, col, INK, 5);
    shape(c, box(-26, -12, 74, 13, 6), "#fff", INK, 4.5);
    c.beginPath(); c.moveTo(8, -25); c.lineTo(3, -17); c.moveTo(18, -23); c.lineTo(13, -15); strich(c, 4, "#fff");
  });
}
/** Glubschauge: bx, by Blick -1..1, lid 0 offen .. 1 zu (von oben), froh: geschlossen lachend */
export function glubsch(c, x, y, r, bx, by, lid = 0, froh = false) {
  shape(c, ell(x, y, r), "#fff", INK, 5);
  if (froh) { shape(c, ell(x, y, r), "#fff", INK, 5); c.beginPath(); c.arc(x, y + r * 0.35, r * 0.55, Math.PI + 0.25, TAU - 0.25); strich(c, 7, INK); return; }
  inside(c, ell(x, y, r - 2), () => {
    c.fillStyle = INK; c.beginPath(); c.arc(x + bx * r * 0.48, y + by * r * 0.48, r * 0.5, 0, TAU); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x + bx * r * 0.48 + r * 0.17, y + by * r * 0.48 - r * 0.2, r * 0.17, 0, TAU); c.fill();
    if (lid > 0.02) { c.fillStyle = "#b9c7e6"; c.fillRect(x - r, y - r, r * 2, r * 2 * lid); c.fillStyle = INK; c.fillRect(x - r, y - r + r * 2 * lid - 2, r * 2, 5); }
  });
}
const W2 = 118, OBEN = -236, UNTEN = -52;
/** o: bl, br Backen links/rechts (Einheiten nach außen), mund(c) Mund, ball {x,y,r} hinter den Maschen, blick [x,y], lid, froh, brauen, schritt [links, rechts] Schuhhub, col, rosa */
export function vorn(c, o) {
  const { bl = 0, br = 0, sag = 0 } = o, seite = f => (f < 0 ? -2 * bl : 2 * br), M = (OBEN + UNTEN) / 2;
  const [hl, hr] = o.schritt || [0, 0]; schuh(c, -72, -hl, -hl * 0.008, o.col); schuh(c, 66, -hr, -hr * 0.008, o.col);
  const leib = q => { q.moveTo(-W2, UNTEN); q.quadraticCurveTo(-W2 + seite(-1), M, -W2, OBEN); q.lineTo(W2, OBEN); q.quadraticCurveTo(W2 + seite(1), M, W2, UNTEN); q.quadraticCurveTo(0, UNTEN + 14 + sag, -W2, UNTEN); };
  shape(c, leib, NETZ, INK, 8);
  inside(c, leib, () => {
    c.fillStyle = "#b9cbee"; c.beginPath(); c.ellipse(0, UNTEN + 20 + sag, 170, 34, 0, 0, TAU); c.fill();
    if (o.ball) drawBall(c, o.skin, o.ball.x, o.ball.y, o.ball.r, o.ball.a || 0);
    c.beginPath();
    for (let k = -5; k <= 5; k++) { const u = k / 5.5; c.moveTo(u * W2, OBEN); c.quadraticCurveTo(u * W2 + Math.abs(u) * seite(u), M, u * W2, UNTEN + 22 + sag); }
    for (let k = 1; k < 9; k++) { const q = k / 9, y = mix(OBEN, UNTEN, q); c.moveTo(-W2 - bl - 10, y); c.quadraticCurveTo(0, y + 12 + sag * q, W2 + br + 10, y); }
    strich(c, 3.5, FADEN);
    if (o.rosa !== 0) for (const f of [-1, 1]) { c.fillStyle = "rgba(255,110,140,.5)"; c.beginPath(); c.ellipse(f * (86 + (f < 0 ? bl : br) * 0.7), -140, 25, 17, 0, 0, TAU); c.fill(); }
  });
  o.mund?.(c);
  // Pfosten und Latte aus Gummi
  const rahmen = q => { q.moveTo(-W2, UNTEN + 4); q.quadraticCurveTo(-W2 + seite(-1), M, -W2, OBEN); q.lineTo(W2, OBEN); q.quadraticCurveTo(W2 + seite(1), M, W2, UNTEN + 4); };
  rohr(c, rahmen, 19, "#fff"); c.save(); c.translate(4, 5); c.beginPath(); rahmen(c); strich(c, 5, "#c3cde0"); c.restore();
  const [bx, by] = o.blick || [0, 0], s = o.schiel || 0;
  for (const f of [-1, 1]) {
    const g = 1 + (o.gross || 0); glubsch(c, f * 41, OBEN - 14 - (o.hoch || 0), 35 * g, bx - f * s, by, o.lid || 0, o.froh);
    if (o.brauen != null) { const b = o.brauen; c.beginPath(); c.moveTo(f * 20, OBEN - 56 - 8 * (g - 1) * 5 + b * 9); c.lineTo(f * 62, OBEN - 56 - b * 6); strich(c, 10, INK); }
  }
}
/** Großer offener Mund: h Höhe */
export function maul(c, h, b = 168, zunge = 1) {
  if (h < 8) { c.beginPath(); c.moveTo(-b / 2 + 20, -118); c.quadraticCurveTo(0, -106, b / 2 - 20, -118); strich(c, 8, INK); return; }
  const y = -132, p = box(-b / 2, y - h / 2, b, h, Math.min(h / 2, 52));
  shape(c, p, SCHLUND, INK, 6);
  inside(c, p, () => {
    if (zunge) { shape(c, ell(6, y + h / 2 + 6, b * 0.33, h * 0.36), ZUNGE, INK, 4); }
    for (const f of [-1, 1]) shape(c, box(f * 25 - 23, y - h / 2 - 10, 46, 12 + Math.min(34, h * 0.28), 8), "#fff", INK, 4.5);
  });
  c.beginPath(); p(c); strich(c, 6, INK);
}
/** Kauender Mund: schiefe Schnute, k = Kauphase */
export function schnute(c, k, x = 0) {
  const s = Math.sin(k), y = -112 + Math.abs(s) * 8;
  shape(c, q => { q.moveTo(x - 46, y + s * 8); q.quadraticCurveTo(x - 20, y - 20, x, y - 9); q.quadraticCurveTo(x + 20, y - 20, x + 46, y - s * 8); q.quadraticCurveTo(x, y + 28, x - 46, y + s * 8); }, "#ff8fa8", INK, 5);
  c.beginPath(); c.moveTo(x - 34, y + s * 6); c.quadraticCurveTo(x, y + 5 + s * 7, x + 34, y - s * 6); strich(c, 5, INK);
}

/** Seitenansicht, schaut nach +x. Wie eine Handpuppe: das Netz klappt am hinteren Gelenk auf, der vordere Pfosten teilt sich.
 *  o: auf (Winkel), voll 0..1 Bauch, ball {x,y,r}, blick, lid, froh, schritt, col, zunge, rosa */
export function profil(c, o) {
  const auf = o.auf || 0, v = o.voll || 0, G0 = [-112, -122];
  const [h1, h2] = o.schritt || [0, 0]; schuh(c, -74, -h1, -h1 * 0.01, o.col); schuh(c, 60, -h2, -h2 * 0.01, o.col);
  const vx = 124, cs = Math.cos(auf), sn = Math.sin(auf), dreh = (x, y) => [G0[0] + (x - G0[0]) * cs + (y - G0[1]) * sn, G0[1] - (x - G0[0]) * sn + (y - G0[1]) * cs];
  const og = dreh(vx, -122);
  if (auf > 0.03) {
    const p = poly([[G0[0] + 18, -122], og, [vx + 6, (og[1] - 122) / 2], [vx, -122], [vx, -90], [G0[0], -80]]);
    shape(c, p, SCHLUND, INK, 6);
    const z = o.zunge || 0, w = Math.sin((o.t || 0) * 38) * 9 * z;
    shape(c, q => { q.moveTo(-50, -100); q.quadraticCurveTo(20, -170 * Math.min(1, 0.72 + auf * 0.4), 96 + z * 46, -138 + w); q.quadraticCurveTo(128 + z * 60, -122 + w, 100 + z * 30, -104 + w * 0.5); q.lineTo(-40, -86); q.closePath(); }, ZUNGE, INK, 5);
  }
  const masche = (x0, x1, y0, y1) => { c.beginPath(); for (let x = x0; x <= x1; x += 23) { c.moveTo(x, y0); c.quadraticCurveTo(x - v * 12, (y0 + y1) / 2, x, y1); } for (let y = y0; y <= y1; y += 21) { c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + v * 14, x1, y); } strich(c, 3.5, FADEN); };
  const unten = q => { q.moveTo(vx, -122); q.lineTo(vx, -46); q.quadraticCurveTo(0, -46 + v * 34, -140, -46); q.quadraticCurveTo(-140 - v * 78, -96, G0[0], -124); q.closePath(); };
  shape(c, unten, NETZ, INK, 8);
  inside(c, unten, () => { c.fillStyle = "#b9cbee"; c.beginPath(); c.ellipse(0, -36 + v * 10, 210, 24, 0, 0, TAU); c.fill(); if (o.ball) drawBall(c, o.skin, o.ball.x, o.ball.y, o.ball.r, 0); masche(-205, vx, -140, -20); });
  rohr(c, q => { q.moveTo(vx, -114); q.lineTo(vx, -46); q.quadraticCurveTo(0, -46 + v * 34, -140, -46); q.quadraticCurveTo(-140 - v * 78, -96, G0[0], -124); }, 17, "#fff");
  // Oberkiefer
  c.save(); c.translate(...G0); c.rotate(-auf); c.translate(-G0[0], -G0[1]);
  const oben = q => { q.moveTo(G0[0], -122); q.quadraticCurveTo(-116 - v * 50, -180, -88, -212); q.lineTo(vx, -212); q.lineTo(vx, -122); q.closePath(); };
  shape(c, oben, NETZ, INK, 8);
  inside(c, oben, () => { c.fillStyle = "#fff"; c.fillRect(-150, -208, 300, 18); if (o.ball) drawBall(c, o.skin, o.ball.x, o.ball.y, o.ball.r, 0); masche(-180, vx, -224, -118); if (o.rosa !== 0) { c.fillStyle = `rgba(255,110,140,${o.rosa || 0.5})`; c.beginPath(); c.ellipse(28, -146, 30, 18, 0, 0, TAU); c.fill(); } });
  if (auf > 0.03) shape(c, q => { for (const x of [60, 92]) { q.moveTo(x - 15, -122); q.lineTo(x - 13, -100); q.quadraticCurveTo(x, -94, x + 13, -100); q.lineTo(x + 15, -122); } }, "#fff", INK, 4.5);
  c.beginPath(); c.moveTo(G0[0] + 14, -122); c.lineTo(vx, -122); strich(c, 7, INK);
  rohr(c, q => { q.moveTo(G0[0], -124); q.quadraticCurveTo(-116 - v * 50, -180, -88, -212); q.lineTo(vx, -212); q.lineTo(vx, -130); }, 17, "#fff");
  c.beginPath(); c.moveTo(-80, -207); c.lineTo(vx - 3, -207); strich(c, 4, "#c3cde0");
  const [bx, by] = o.blick || [0.5, 0];
  for (const x of [-2, 58]) { glubsch(c, x, -226, 33 * (1 + (o.gross || 0)), bx, by, o.lid || 0, o.froh); if (o.brauen != null) { c.beginPath(); c.moveTo(x - 22, -268 + o.brauen * 6); c.lineTo(x + 20, -268 - o.brauen * 6); strich(c, 9, INK); } }
  c.restore();
}
/** Torwarthandschuh am Gummiarm */
export function hand(c, x0, y0, x, y, rot, col) {
  rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x) / 2 + 26, Math.max(y0, y) + 26, x, y); }, 12, "#fff");
  at(c, x, y, rot, 1, () => { shape(c, q => { q.moveTo(-20, 14); q.lineTo(-26, -18); q.quadraticCurveTo(-24, -34, -14, -28); q.quadraticCurveTo(-10, -48, 0, -40); q.quadraticCurveTo(10, -48, 14, -32); q.quadraticCurveTo(26, -34, 26, -16); q.lineTo(20, 14); q.closePath(); }, col, INK, 5); shape(c, box(-22, 8, 44, 14, 5), "#fff", INK, 4); c.beginPath(); c.moveTo(-9, -24); c.lineTo(-8, -10); c.moveTo(6, -26); c.lineTo(6, -10); strich(c, 4, shade(col, -0.35)); });
}
