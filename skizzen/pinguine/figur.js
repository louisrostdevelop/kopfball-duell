// Gemeinsame Pinguine der drei Skizzen: Rennfahrer auf dem Bauch und das Küken im Schwimmring
import { INK, TAU, at, blit, ell, inside, layer, rohr, shape, strich, star } from "/skizzen/h.js";
export const BLAU = "#2f4a8f", BLAU2 = "#4a69b8", GELB = "#ffa21f", KUEKEN = "#9db4dc";
export const TUCH = ["#ff4f5e", "#ffd23c", "#3fd58a"];
const fuss = (c, x, y, rot, g = 1) => at(c, x, y, rot, g, () => shape(c, q => { q.moveTo(8, -9); q.lineTo(-20, -17); q.quadraticCurveTo(-32, -13, -27, -7); q.quadraticCurveTo(-38, 0, -27, 6); q.quadraticCurveTo(-31, 15, -19, 15); q.lineTo(8, 9); q.closePath(); }, GELB, INK, 4));
export { fuss };

/** Schal-Ende, das im Fahrtwind flattert */
const schal = (c, t, col, w) => { const f = Math.sin(t * 19) * 9 * w; rohr(c, q => { q.moveTo(34, -78); q.quadraticCurveTo(4, -100 + f, -22 - 20 * w, -90 - f); }, 13, col); };

/** Auf dem Bauch, Blick nach +x; 0,0 = Mitte unten. o: n Farbe, t, wind 0..1, benommen, stramp */
export function bauch(c, o) {
  const col = TUCH[o.n % 3], w = o.wind ?? 1, st = Math.sin(o.t * 24) * 0.3 * (o.stramp || 0);
  fuss(c, -84, -44, 0.15 + st); fuss(c, -86, -26, -0.1 - st);
  blit(c, layer("pg-leib", -110, -100, 90, 8, k => {
    const leib = q => { q.moveTo(-96, -40); q.bezierCurveTo(-70, -88, 0, -94, 66, -74); q.lineTo(74, -8); q.bezierCurveTo(30, 6, -50, 4, -74, -10); q.quadraticCurveTo(-90, -20, -96, -40); q.closePath(); };
    shape(k, leib, BLAU, null);
    inside(k, leib, () => { k.fillStyle = "#fff"; k.beginPath(); k.ellipse(6, 0, 92, 34, -0.04, 0, TAU); k.fill(); k.fillStyle = "#cfdcf2"; k.beginPath(); k.ellipse(0, 6, 90, 15, 0, 0, TAU); k.fill(); k.beginPath(); k.moveTo(-58, -70); k.quadraticCurveTo(-20, -84, 24, -78); strich(k, 7, BLAU2); });
    shape(k, leib, null, INK, 6);
  }));
  schal(c, o.t, col, w);
  // Flügel: im Wind angelegt, sonst platt zur Seite
  at(c, 14, -48, 0.12 + (o.arm || 0) + Math.sin(o.t * 21) * 0.07 * w, 1, () => shape(c, q => { q.moveTo(8, -10); q.bezierCurveTo(-20, -20, -56, -12, -72, 6); q.quadraticCurveTo(-34, 18, 6, 10); q.closePath(); }, BLAU2, INK, 5));
  blit(c, layer("pg-kopf" + col + !!o.benommen, 10, -120, 130, 6, k => {
    shape(k, ell(38, -48, 15, 38, 0.1), col, INK, 5);
    const kopf = ell(68, -58, 40, 41);
    shape(k, kopf, BLAU, null); inside(k, kopf, () => { k.fillStyle = "#fff"; k.beginPath(); k.ellipse(90, -46, 34, 30, 0, 0, TAU); k.fill(); k.fillStyle = BLAU2; k.beginPath(); k.ellipse(60, -92, 24, 9, -0.1, 0, TAU); k.fill(); }); shape(k, kopf, null, INK, 6);
    shape(k, q => { q.moveTo(94, -52); q.quadraticCurveTo(122, -52, 126, -39); q.quadraticCurveTo(112, -28, 92, -32); q.closePath(); }, GELB, INK, 5);
    if (o.benommen) k.beginPath(), k.moveTo(97, -41), k.lineTo(120, -40), strich(k, 3.5, INK);
    // Rennbrille: Band, Gläser; nach dem Aufprall schauen verdrehte Augen darunter hervor
    const by = o.benommen ? -88 : -66, r = o.benommen ? -0.18 : 0;
    if (o.benommen) for (const x of [72, 96]) { shape(k, ell(x, -60, 12, 13), "#fff", INK, 4); shape(k, ell(x + (x < 80 ? 4 : -4), -58, 4.5), INK, null); }
    at(k, 68, by, r, 1, () => { k.beginPath(); k.moveTo(-36, 0); k.lineTo(10, 0); strich(k, 15, INK); strich(k, 7, col); for (const x of [30, 6]) { shape(k, ell(x, 0, 16, 15), "#ffe58a", INK, 5); shape(k, ell(x + 4, -5, 4, 5, 0.5), "#fff", null); } });
  }));
}

/** Küken im Schwimmring, stehend; 0,0 = Füße. o: col Ringfarbe, t, dreh (0 = von vorn), arm 0..1 (hoch), rf Ring-Neigung */
export function kueken(c, o) {
  const d = o.dreh || 0, vorn = Math.cos(d), seit = Math.sin(d), arm = o.arm || 0;
  const ring = (von, bis) => {
    c.beginPath(); c.ellipse(0, -30, 52, 15, 0, von, bis); c.lineCap = "round"; strich(c, 35, INK); strich(c, 25, "#fff"); c.lineCap = "butt";
    for (let k = 0; k < 6; k++) { const w = ((k / 6 * TAU - d) % TAU + TAU) % TAU, a = Math.max(von, w), b = Math.min(bis, w + 0.52); if (b > a) { c.beginPath(); c.ellipse(0, -30, 52, 15, 0, a, b); strich(c, 25, o.col); } }
    c.lineCap = "round";
  };
  ring(Math.PI, TAU);
  for (const f of [-1, 1]) shape(c, ell(f * 17 + seit * 8, -4, 18, 8), GELB, INK, 4);
  const fl = f => at(c, f * 28, -64, -f * (0.3 + arm * 2.05 + Math.sin(o.t * 15) * 0.14 * arm), 1, () => shape(c, q => { q.moveTo(-10, -4); q.bezierCurveTo(-16, 24, -8, 48, f * 5, 50); q.bezierCurveTo(14, 42, 14, 16, 10, -4); q.closePath(); }, "#7f98c6", INK, 5));
  fl(-1); fl(1);
  const leib = q => { q.moveTo(-32, -6); q.bezierCurveTo(-48, -46, -42, -122, 0, -122); q.bezierCurveTo(42, -122, 48, -46, 32, -6); q.closePath(); };
  shape(c, leib, KUEKEN, null);
  inside(c, leib, () => {
    if (vorn > -0.35) { const x = seit * 32; c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x, -34, 30, 34, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x - 14, -86, 18, 20, 0, 0, TAU); c.ellipse(x + 14, -86, 18, 20, 0, 0, TAU); c.fill(); }
    c.fillStyle = "rgba(20,30,80,.16)"; c.beginPath(); c.ellipse(-44, -50, 16, 70, 0, 0, TAU); c.fill();
  });
  shape(c, leib, null, INK, 6);
  c.beginPath(); for (const x of [-9, 0, 9]) { c.moveTo(x * 0.5, -120); c.quadraticCurveTo(x * 0.6, -130, x * 1.5, -136); } strich(c, 4, INK);
  if (vorn > -0.35) {
    const x = seit * 30, z = Math.max(0.4, 0.5 + vorn * 0.5);
    // stolz: Augen zufrieden zu, sonst groß und rund
    if (o.stolz) { c.beginPath(); for (const f of [-1, 1]) { c.moveTo(x + (f * 15 - 8) * z, -84); c.quadraticCurveTo(x + f * 15 * z, -97, x + (f * 15 + 8) * z, -84); } strich(c, 5.5, INK); }
    else for (const f of [-1, 1]) { shape(c, ell(x + f * 15 * z, -88, 7 * z, 9), INK, null); shape(c, ell(x + f * 15 * z + 2, -91, 2.6), "#fff", null); }
    c.fillStyle = "rgba(255,110,130,.6)"; c.beginPath(); for (const f of [-1, 1]) { c.moveTo(x + f * 25 * z, -74); c.arc(x + f * 24 * z, -74, 6, 0, TAU); } c.fill();
    shape(c, q => { q.moveTo(x - 11 * z, -78); q.quadraticCurveTo(x, -88, x + 11 * z, -78); q.quadraticCurveTo(x + seit * 12, -62, x - 11 * z, -78); q.closePath(); }, GELB, INK, 4);
  } else shape(c, q => { q.moveTo(-12, -46); q.quadraticCurveTo(0, -64, 12, -46); q.lineTo(0, -30); q.closePath(); }, "#7f98c6", INK, 4);
  ring(0, Math.PI);
}

/** Eisbahn auf dem Rasen von x0 bis x1 */
export function eis(c, x0, x1, al = 1) {
  if (x1 - x0 < 30) return; c.save(); c.globalAlpha *= al;
  shape(c, q => { q.moveTo(x0, -7); q.lineTo(x1 - 14, -7); q.quadraticCurveTo(x1 + 22, 4, x1 - 18, 17); q.lineTo(x0, 17); q.closePath(); }, "#a9e6ff", INK, 5);
  c.beginPath(); for (let x = x0 + 40; x < x1 - 70; x += 130) { c.moveTo(x, 0); c.lineTo(x + 54, 0); c.moveTo(x + 40, 9); c.lineTo(x + 70, 9); } strich(c, 4, "#fff"); c.restore();
}
export const tempo = (c, x, y, l, n = 3) => { c.save(); c.globalAlpha *= 0.8; c.beginPath(); for (let k = 0; k < n; k++) { c.moveTo(x - k * 16, y - k * 22); c.lineTo(x - k * 16 - l, y - k * 22); } strich(c, 6, "#fff"); c.restore(); };
export const sterne = (c, x, y, r, t, n = 3) => { for (let k = 0; k < n; k++) { const w = t * 5 + k / n * TAU; shape(c, star(x + Math.cos(w) * r, y + Math.sin(w) * r * 0.25, 5, 11), "#ffd23c", INK, 3); } };
