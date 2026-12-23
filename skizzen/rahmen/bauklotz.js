// Rahmen "Bauklotz": Holzgleis unten, bunter Klotzbogen oben als Tunnel. Zwei Züge fahren im Kreis, einer ist immer zu sehen. Einheit = Avatar-Radius, Mitte 0/0.
import { INK, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, cos = Math.cos, sin = Math.sin;
const ROT = "#f5423d", GELB = "#ffc928", BLAU = "#2f8bff", GRUEN = "#35c25e", HELL = "#ffe3b3";
const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };
/** Weißer Rand und Kontur um eine Gruppe von Pfaden */
function sticker(c, lw, pfade) { for (const [w, col] of [[3.6, "#fff"], [1.7, INK]]) for (const p of pfade) { p(c); strich(c, lw * w, col); } }
const box = (x, y, w, h, r = 0.03) => c => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const eck = (...p) => c => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); };
const kreis = (x, y, s) => c => circ(c, x, y, s);
const band = (r0, r1, a, b) => c => { c.beginPath(); c.arc(0, 0, r1, a, b); c.arc(0, 0, r0, b, a, true); c.closePath(); };
/** Klotz: helle Kante oben links, dunkle Seitenkante unten rechts */
function klotz(c, p, col, lw) {
  p(c); fuell(c, shade(col, -0.28)); c.save(); c.clip(); c.translate(-0.035, -0.035); p(c); fuell(c, shade(col, 0.5)); c.clip(); c.translate(0.03, 0.03); p(c); fuell(c, col); c.restore();
  p(c); strich(c, lw, INK);
}

// ---------- Ring: unten Holzgleis mit Schwellen und zwei gefrästen Rillen, oben fünf große Bogenklötze ----------
const SCHIENE = 1.37, BOGEN = [GRUEN, GELB, ROT, BLAU, GRUEN], unten = band(0.88, 1.47, 0, PI), oben = band(0.88, 1.5, PI, PI * 2);
function ring(c, lw, klein) {
  sticker(c, lw, [unten, oben]); unten(c); fuell(c, "#eba052");
  c.beginPath(); for (let i = 1, n = klein ? 8 : 12; i < n; i++) { const a = i * PI / n; c.moveTo(cos(a) * 0.9, sin(a) * 0.9); c.lineTo(cos(a) * 1.46, sin(a) * 1.46); } c.lineCap = "butt"; strich(c, klein ? 0.12 : 0.1, "#b4622a"); c.lineCap = "round";
  for (const q of [1.1, SCHIENE]) { c.beginPath(); c.arc(0, 0, q, 0, PI); strich(c, 0.075, "#5a2c17"); if (!klein) { c.beginPath(); c.arc(0, 0, q + 0.045, 0, PI); strich(c, 0.02, "#ffd08f"); } }
  BOGEN.forEach((col, i) => klotz(c, band(0.88, 1.5, PI * (1 + i / 5), PI * (1.2 + i / 5)), col, lw * 0.9));
}

// ---------- Tor: Klotz mit Torbogen quer über dem Gleis, darauf ein Dach; hopp = Dach hüpft bei Durchfahrt ----------
const TX = 1.17, OBENAN = -0.2, FUSS = 0.2;
const loch = c => { c.moveTo(TX - 0.24, FUSS); c.lineTo(TX - 0.24, 0.02); c.bezierCurveTo(TX - 0.24, -0.2, TX + 0.24, -0.2, TX + 0.24, 0.02); c.lineTo(TX + 0.24, FUSS); c.closePath(); };
const mauer = box(TX - 0.35, OBENAN, 0.7, FUSS - OBENAN, 0.04), dach = h => eck([TX - 0.3, OBENAN - h], [TX, OBENAN - 0.27 - h], [TX + 0.3, OBENAN - h]);
function torHinten(c, d, hopp, lw) { c.save(); c.scale(d, 1); sticker(c, lw, [mauer, dach(hopp)]); c.beginPath(); loch(c); fuell(c, "#2a1630"); c.restore(); }
function torVorn(c, d, hopp, lw) {
  const col = d < 0 ? BLAU : ROT, bogen = k => { k.beginPath(); k.roundRect(TX - 0.35, OBENAN, 0.7, FUSS - OBENAN, 0.04); loch(k); };
  c.save(); c.scale(d, 1); c.beginPath(); loch(c); const g = c.createLinearGradient(0, FUSS, 0, -0.1); g.addColorStop(0, "#2a163000"); g.addColorStop(0.6, "#2a1630"); fuell(c, g);
  bogen(c); c.fillStyle = HELL; c.fill("evenodd"); strich(c, lw * 0.9, INK); klotz(c, dach(hopp), col, lw * 0.9); c.restore();
}

// ---------- Eisenbahn: Räder stehen bei y = 0 auf der Schiene, fährt nach +x ----------
const lok = (a, b) => ({ xs: [-0.16, 0.15], s: 0.095, teile: [[eck([0.11, -0.3], [0.06, -0.46], [0.27, -0.46], [0.22, -0.3]), GELB], [box(-0.08, -0.31, 0.38, 0.23, 0.09), a], [box(-0.27, -0.4, 0.25, 0.32), a], [box(-0.31, -0.47, 0.33, 0.09, 0.03), b]] });
const wagen = (a, b) => ({ xs: [-0.11, 0.11], s: 0.085, teile: [[kreis(0, -0.29, 0.14), b], [box(-0.2, -0.27, 0.4, 0.18), a]] });
const ZUEGE = [[lok(ROT, BLAU), wagen(BLAU, GELB)], [lok(GRUEN, ROT), wagen(ROT, GELB)]];
/** kopf = Winkel der Lok (0 rechts, PI/2 unten); Lok und Wagen teilen einen weißen Rand */
function zug(c, teile, kopf, t, lw, m) {
  const dreh = -t * 6, l = lw * 0.8 / m;
  const je = fn => teile.forEach((w, i) => { const a = kopf + i * 0.43 * m; if (a < -0.4 || a > PI + 0.4) return; c.save(); c.rotate(a - PI / 2); c.translate(0, SCHIENE); c.scale(m, m); fn(w, i); c.restore(); });
  const kupplung = k => { k.beginPath(); k.moveTo(0.18, -0.13); k.lineTo(0.32, -0.15); };
  for (const [b, col] of [[3.4, "#fff"], [1.7, INK]]) je((w, i) => { for (const p of [...w.teile.map(q => q[0]), ...w.xs.map(x => kreis(x, -w.s, w.s))]) { p(c); strich(c, lw / m * b, col); } if (i) { kupplung(c); strich(c, 0.05 + lw / m * b, col); } });
  je((w, i) => {
    if (i) { kupplung(c); strich(c, 0.06, GELB); }
    for (const [p, col] of w.teile) klotz(c, p, col, l);
    for (const x of w.xs) { circ(c, x, -w.s, w.s); fuell(c, HELL); strich(c, l, INK); circ(c, x + cos(dreh) * w.s * 0.4, -w.s + sin(dreh) * w.s * 0.4, w.s * 0.3); fuell(c, INK); }
    if (!i) { box(-0.21, -0.33, 0.13, 0.13, 0.025)(c); fuell(c, "#dff6ff"); strich(c, l * 0.8, INK); }
  });
}

function draw(ctx, f, x, y, r, t = 0, lw, layer) {
  const c = ctx, klein = r < 24, m = klein ? 1.22 : 1.12, U = PI * 2, winkel = i => ((1.33 - t * 0.6 + i * PI) % U + U) % U; // t = 0: Zug mitten im Bild
  c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; lw = Math.min(lw / r, 0.07);
  if (layer === "back") ring(c, lw, klein);
  else {
    const nah = (a, b) => Math.max(0, 1 - Math.abs(((a - b + PI * 3) % U) - PI) / 0.5), hopp = b => Math.max(...[0, 1].map(i => nah(winkel(i) + 0.2, b))) * Math.abs(sin(t * 6)) * 0.05, tore = [[1, hopp(0)], [-1, hopp(PI)]];
    for (const [d, h] of tore) torHinten(c, d, h, lw);
    c.save(); c.beginPath(); c.rect(-2, FUSS, 4, 2); for (const d of [-1, 1]) c.rect(d * TX - 0.24, -0.12, 0.48, 0.4); c.clip();
    ZUEGE.forEach((z, i) => { const a = winkel(i); zug(c, z, a > 5 ? a - U : a, t, Math.min(lw, 0.06), m); }); c.restore();
    for (const [d, h] of tore) torVorn(c, d, h, lw);
  }
  c.restore();
}
export const varianten = [{ idee: "Zwei Holzeisenbahnen rollen im Kreis: unten übers Holzgleis, durch das Tor und hinter dem bunten Klotzbogen zurück", draw }];
