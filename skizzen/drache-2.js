// Happs, das Drachenküken mit der Eierschale auf dem Kopf (Entwurf 2). Reine Canvas-2D-Zeichnung, ohne Zufall, ohne Importe.
// drawKopf(ctx, x, y, r, o)  o = { dir, mood: "" | happy | sad | angry, blink, t }
// Freiwillig dazu:  meister 0..1 (Meister-Animation), tor 0..1 (Tor-Reaktion),
//   voll 0..1 (Ball in den Backen), hol 0..1 (holt aus), spuck 0..1 (1 = gerade gerülpst), schnapp 0..1 (Maul weit auf)
// Gezeichnet in Einheiten des Kopfradius, Blick nach rechts; dir = -1 spiegelt.
export const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBE = { haut: "#f4475f", hell: "#ff8a86", tief: "#b81f4d", bauch: "#ffe2a8", bauchS: "#f5b96c", schale: "#c9f7ea", schaleS: "#83d9cd", fleck: "#2fb3b5", flosse: "#ffb52e", flosseS: "#f07f1f", horn: "#fff3cf", hornS: "#eab765", maul: "#6d0f33", zunge: "#ff86a6" };
const F = FARBE, { sin, cos, PI, min, max } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, weich = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const P = d => new Path2D(d);
const kreis = (x, y, a, b = a, w = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, w, 0, TAU); return p; };
const um = (p, x, y, a, sx = 1, sy = sx) => { const q = new Path2D(); q.addPath(p, new DOMMatrix().translate(x, y).rotate(a * 180 / PI).scale(sx, sy).translate(-x, -y)); return q; };
const weg = (p, x, y) => { const q = new Path2D(); q.addPath(p, new DOMMatrix().translate(x, y)); return q; };

// ---------- Formen ----------
const KOPF = kreis(0, 0, 0.955);
const K = .86, kurz = d => um(P(d), .2, 0, 0, K, 1), kx = x => .2 + (x - .2) * K;   // Schnauze kurz halten: Küken, kein Krokodil
const NASE = kurz("M.2 -.42 C.62 -.46 .84 -.34 1.02 -.33 C1.4 -.42 1.66 -.02 1.46 .22 C1.34 .38 .9 .4 .4 .4 C.16 .36 .1 .1 .2 -.42 Z");
const KIEFER = kurz("M-.05 .42 L1.2 .3 C1.42 .34 1.36 .66 1.08 .74 C.8 .9 .42 1 0 .955 C-.2 .9 -.2 .5 -.05 .42 Z");
// Flügelchen: rote Knochen wie Finger, Kralle am Knick, gelbe Haut dazwischen
const OHR = P("M-.6 .5 C-.86 .3 -1.02 .02 -1.12 -.4 L-1.1 -.66 L-1.3 -.46 C-1.6 -.6 -1.86 -.6 -2.12 -.5 C-1.92 -.36 -1.82 -.2 -1.82 .02 C-1.94 .06 -2 .14 -2.04 .28 C-1.8 .26 -1.62 .32 -1.5 .5 C-1.56 .56 -1.6 .64 -1.6 .76 C-1.3 .62 -.96 .62 -.64 .74 Z");
// Geschlossenes Maul: die Oberkante des Unterkiefers ist die Mundlinie
const UNTEN = " C1.44 .5 1.3 .68 1.08 .74 C.8 .9 .42 1 0 .955 C-.2 .9 -.2 .5 -.05 .42 Z";
const ZU = { frech: kurz("M-.05 .42 L.2 .4 C.66 .5 1.2 .46 1.42 .26" + UNTEN), traurig: kurz("M-.05 .44 L.5 .46 C.8 .26 1.2 .18 1.4 .3" + UNTEN), ups: kurz("M-.05 .42 L.46 .4 Q.62 .52 .8 .4 Q.95 .28 1.1 .34 Q1.26 .43 1.4 .28" + UNTEN) };
ZU.troete = ZU.frech;
const OHR_RIPPEN = P("M-.6 .56 C-.94 .36 -1.1 .04 -1.2 -.44 M-1.2 -.44 C-1.6 -.56 -1.84 -.54 -2.06 -.5 M-1.2 -.42 C-1.5 -.2 -1.8 0 -1.96 .24 M-1.18 -.38 C-1.3 .02 -1.44 .4 -1.56 .7");
const HORN = P("M-.17 .08 C-.17 -.22 -.26 -.42 -.44 -.56 C-.1 -.6 .16 -.34 .17 .08 Z");
const HAUBE = P("M-1.09 -.18 L-.88 -.4 L-.68 -.18 L-.46 -.52 L-.2 -.4 L.02 -.72 L.22 -.58 L.4 -.8 L.68 -.68 C.62 -1.14 .24 -1.58 -.3 -1.62 C-.88 -1.62 -1.24 -.92 -1.09 -.18 Z");
const HAUBE_SCHATTEN = P("M-1.09 -.18 L-.88 -.4 L-.68 -.18 L-.46 -.52 L-.2 -.4 L.02 -.72 L.22 -.58 L.4 -.8 L.68 -.68 L.66 -.84 L.4 -.97 L.22 -.76 L0 -.9 L-.21 -.58 L-.48 -.71 L-.68 -.38 L-.86 -.6 L-1.12 -.42 Z");
const FLECKEN = [[-.74, -.74, .15, .19, .3], [-.24, -1.22, .17, .12, .1], [.42, -1.08, .08, .1, -.4], [-.3, -.82, .085, .07, 0]];
const EI = P("M0 -1.5 C.62 -1.5 1.16 -.62 1.16 .06 C1.16 .72 .66 1.1 0 1.1 C-.66 1.1 -1.16 .72 -1.16 .06 C-1.16 -.62 -.62 -1.5 0 -1.5 Z");
const ZACK = [[-1.3, .02], [-.86, -.16], [-.56, .12], [-.24, -.14], [.08, .14], [.4, -.12], [.7, .12], [.94, -.12], [1.3, .04]];
const EI_OBEN = P("M0 -1.5 C.62 -1.5 1.14 -.66 1.16 .02 L.94 -.12 L.7 .12 L.4 -.12 L.08 .14 L-.24 -.14 L-.56 .12 L-.86 -.16 L-1.16 .02 C-1.14 -.66 -.62 -1.5 0 -1.5 Z");
const EI_UNTEN = P("M1.16 .02 L.94 -.12 L.7 .12 L.4 -.12 L.08 .14 L-.24 -.14 L-.56 .12 L-.86 -.16 L-1.16 .02 C-1.16 .72 -.66 1.1 0 1.1 C.66 1.1 1.16 .72 1.16 .02 Z");
const FLAMME = P("M0 0 C-.2 0 -.2 -.2 -.07 -.29 C-.03 -.34 0 -.4 .02 -.5 C.12 -.38 .22 -.28 .19 -.12 C.17 -.02 .1 0 0 0 Z");
const TROPFEN = P("M0 -.17 C.1 -.03 .12 .1 0 .11 C-.12 .1 -.1 -.03 0 -.17 Z");

// ---------- Haltung: alles, was sich bewegt, als Zahlen ----------
// maul (Öffnung in rad), mund, augen, ohr (+ = hoch), haube [dx, dy, Winkel], rot (+ = Nase hoch), voll, sx/sy, y
function haltung(o) {
  const t = o.t || 0, m = o.mood || "", a = sin(t * 2.4);
  let p = { maul: 0, mund: "frech", augen: "auf", brau: 0, blick: [0.3, 0.1], ohr: 0.05 * a, haube: [0, 0.012 * a, 0], rot: 0.04, voll: 0, sx: 1, sy: 1, y: 0, dampf: 0, rauch: 1, traene: 0, rot2: 0.55, ei: 0, zutat: "" };
  if (m === "happy") p = { ...p, maul: 0.5 + 0.05 * sin(t * 9), mund: "lachen", augen: "froh", ohr: 0.34 + 0.07 * sin(t * 8), haube: [-0.03, -0.1 - 0.03 * sin(t * 9), -0.09], rot: 0.13, rauch: 0, rot2: 0.8 };
  if (m === "sad") p = { ...p, mund: "traurig", augen: "traurig", brau: -1, blick: [0.12, 0.42], ohr: -0.75, haube: [0.07, 0.08, 0.12], rot: -0.12, rauch: 0, traene: 1, rot2: 0.2 };
  if (m === "angry") p = { ...p, mund: "zaehne", maul: 0.16, augen: "boese", brau: 1, blick: [0.42, 0.1], ohr: 0.42 + 0.03 * sin(t * 17), haube: [-0.05, -0.17 - 0.02 * sin(t * 17), -0.1], rot: -0.03, rauch: 0, dampf: 1, rot2: 1 };
  if (o.schnapp > 0) { const k = clamp(o.schnapp); p = { ...p, maul: 0.85 * k, mund: "gross", augen: "gier", blick: [0.6, -0.1], ohr: 0.4 * k, haube: [-0.06 * k, -0.08 * k, -0.16 * k], rot: 0.2 * k, rauch: 0 }; }
  if (o.voll > 0) { const w = sin(t * 12); p = { ...p, maul: 0, mund: "", augen: "schiel", brau: 0, blick: [0.55, 0.42], ohr: 0.18 + 0.06 * w, haube: [-0.05, -0.07 + 0.015 * w, -0.07], rot: 0.05, voll: o.voll * (1 + 0.025 * w), rauch: 0, rot2: 0 }; }
  if (o.hol > 0) { const k = weich(o.hol); p = { ...p, augen: "zu", rot: 0.05 + 0.42 * k, voll: 1.12, sx: 1 + 0.04 * k, sy: 1 - 0.05 * k, ohr: 0.6 * k, haube: [-0.09, -0.02, -0.2 * k], dampf: k }; }
  if (o.spuck > 0) { const k = clamp(o.spuck); p = { ...p, maul: 0.3 + 0.62 * k, mund: "gross", augen: "zu", blick: [0.3, 0], ohr: 0.2 - 0.75 * k, haube: [-0.12 * k, -0.3 * k, -0.3 * k], rot: 0.05 - 0.16 * k, sx: 1 + 0.06 * k, sy: 1 - 0.05 * k, voll: 0, rauch: 0, rot2: 0.9 }; }
  if (o.meister != null) { // Kuckuck: im Ei versteckt, lugt heraus, platzt heraus, will Feuer spucken: eine Papiertröte
    const k = o.meister % 1;
    if (k < 0.25) p = { ...p, ei: 1, eiAuf: 0, wackel: sin(k * 90) * 0.09, zutat: "wackel" };
    else if (k < 0.5) p = { ...p, ei: 1, eiAuf: 0.62 * weich((k - 0.25) / 0.12), wackel: 0, augen: "auf", blick: [0.5 * sin((k - 0.25) * 25 + 1), 0] };
    else if (k < 0.74) { const q = (k - 0.5) / 0.24; p = { ...p, maul: 0.62, mund: "lachen", augen: "froh", ohr: 0.5 + 0.1 * sin(k * 60), rot: 0.16, y: -0.34 * sin(clamp(q * 0.85 + 0.12) * PI), haube: [-0.22, -0.42 - 0.6 * sin(q * PI), -0.45 * sin(q * PI) - 0.1], rauch: 0, schalen: q, rot2: 0.8 }; }
    else { const q = (k - 0.74) / 0.26; p = { ...p, maul: 0.1, mund: "troete", troete: weich(q / 0.35), augen: "stolz", ohr: 0.34, rot: 0.1, haube: [-0.03, -0.03, -0.05], rauch: 0, rot2: 0.95, zutat: "glanz", q }; }
  }
  if (o.tor != null) { // der Ball wird vor Freude verschluckt: Happs, volle Backen, Börps, Ups
    const k = o.tor % 1;
    if (k < 0.25) { const q = k / 0.25; p = { ...haltung({ t, schnapp: 0.55 + q }), ball: [lerp(2.1, 1.3, q), lerp(-1.1, 0.12, q)] }; }
    else if (k < 0.5) p = { ...haltung({ t, voll: 1 }), sx: 1.05, sy: 0.96 };
    else if (k < 0.75) p = { ...haltung({ t, spuck: 1 }), boerps: (k - 0.5) / 0.25 };
    else p = { ...p, maul: 0, mund: "ups", augen: "gross", brau: -0.6, blick: [0.05, -0.35], ohr: -0.25, haube: [0.05, 0.06, 0.1], rot: -0.02, rauch: 1.3, rot2: 1.5, zutat: "schweiss" };
  }
  return p;
}

// ---------- Kleinteile (auch für Spur und Bogen) ----------
/** Runde Rauchwolke mit Kontur; b: [x, y, r] je Bausch */
export function wolke(c, x, y, s, hell = "#fff", tief = "#c9cdea", lw = 0.09, rand = false) {
  const B = [[-.55, .12, .5], [.5, .16, .46], [0, -.2, .62], [.05, .3, .5]];
  const lage = (plus, col, dx = 0, dy = 0, f = 1) => { c.fillStyle = col; c.beginPath(); for (const [a, b, q] of B) { const R = s * q * f + plus; c.moveTo(x + a * s + dx + R, y + b * s + dy); c.arc(x + a * s + dx, y + b * s + dy, R, 0, TAU); } c.fill(); };
  if (rand) lage(lw * 2, "#fff"); lage(lw, INK); lage(0, tief); lage(0, hell, -s * .06, -s * .12, .84);
}
export function fussball(c, x, y, r, w = 0) {
  c.save(); c.translate(x, y); c.rotate(w); c.lineJoin = "round";
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip(); c.fillStyle = "#1a2145";
  const eck = (px, py, s, a) => { c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(px + cos(a + i * TAU / 5) * s, py + sin(a + i * TAU / 5) * s); c.fill(); };
  eck(0, 0, r * .4, -PI / 2); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; eck(cos(a) * r * .98, sin(a) * r * .98, r * .36, a + PI); c.beginPath(); c.moveTo(cos(a) * r * .38, sin(a) * r * .38); c.lineTo(cos(a) * r * .7, sin(a) * r * .7); c.lineWidth = r * .09; c.strokeStyle = "#1a2145"; c.stroke(); }
  c.restore(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = r * .17; c.strokeStyle = INK; c.stroke(); c.restore();
}
const linie = (c, p, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(p); };
const flaeche = (c, p, col) => { c.fillStyle = col; c.fill(p); };

function schaleMuster(c, form, klein) {
  c.save(); c.clip(form);
  if (!klein) flaeche(c, HAUBE_SCHATTEN, F.schaleS);
  for (const [x, y, a, b, w] of FLECKEN) flaeche(c, kreis(x, y, a, b, w), F.fleck);
  c.globalAlpha = .85; flaeche(c, kreis(-.02, -1.36, .22, .05, .22), "#fff"); c.restore();
}
function ei(c, p, lw, weiss) {
  c.save(); c.rotate(p.wackel || 0);
  const h = p.eiAuf || 0, oben = um(weg(EI_OBEN, 0, -h), 0, -h, -h * .28);
  const g = c.createLinearGradient(-.7, -1.3, .8, 1.1); g.addColorStop(0, "#e9fff8"); g.addColorStop(.5, F.schale); g.addColorStop(1, F.schaleS);
  for (const q of h ? [oben, EI_UNTEN] : [EI]) linie(c, q, weiss, "#fff");
  if (h) { const dunkel = P(`M-1.05 .2 L-1.02 ${-h - .1} L1.02 ${-h - .1} L1.05 .2 Z`); linie(c, dunkel, weiss, "#fff"); flaeche(c, dunkel, "#4a0f35"); linie(c, dunkel, lw * 2);
    c.save(); c.clip(dunkel); flaeche(c, kreis(0, .5, .98, .98), F.haut); for (const ex of [-.3, .34]) { const e = kreis(ex, -.32, .27, .3); linie(c, e, lw * 1.7); flaeche(c, e, "#fff"); const px = ex + p.blick[0] * .2; flaeche(c, kreis(px, -.3, .17, .2), INK); flaeche(c, kreis(px - .06, -.38, .07, .08), "#fff"); } c.restore(); }
  const flecken = [[-.55, -.62, .2, .26, .4], [.3, -1.02, .2, .15, .2], [.72, -.42, .13, .18, -.3], [-.62, .5, .2, .15, .4], [.22, .72, .24, .15, -.1], [.8, .38, .12, .17, .2], [-.1, -.5, .1, .1, 0]];
  for (const [q, dy, w] of h ? [[EI_UNTEN, 0, 0], [oben, -h, -h * .28]] : [[EI, 0, 0]]) {
    linie(c, q, lw * 2); flaeche(c, q, g); c.save(); c.clip(q); c.translate(0, dy); c.rotate(w); for (const [x, y, a, b, v] of flecken) flaeche(c, kreis(x, y, a, b, v), F.fleck);
    c.globalAlpha = .9; flaeche(c, kreis(-.42, -1.02, .1, .26, .62), "#fff"); c.restore();
  }
  if (!h) { c.save(); c.clip(EI); const z = new Path2D(); ZACK.slice(0, 6).forEach(([a, b], i) => i ? z.lineTo(a, b) : z.moveTo(a, b)); linie(c, z, lw * .8); c.restore(); }
  c.restore();
}
function augen(c, p, lw, r, o = {}) {
  const kl = r < 17 ? 1.2 : 1;
  for (const [ex, ey, a, b, nah] of [[.72, -.27, .22, .33, 0], [.13, -.15, .335, .41, 1]]) {
    c.save(); c.translate(ex, ey); c.scale(kl, kl); const A = p.augen, S = min(lw, .1) * .95;
    if (o.blink && A !== "froh") { linie(c, P(`M${-a * .85} .04 Q0 ${b * .5} ${a * .85} .04`), S * 1.1); c.restore(); continue; }
    if (A === "froh") { linie(c, P(`M${-a * .9} ${b * .35} Q0 ${-b * 1.05} ${a * .9} ${b * .35}`), S * 1.3); c.restore(); continue; }
    if (A === "zu") { linie(c, nah ? P(`M${-a * .8} ${-b * .5} L${a * .6} 0 L${-a * .8} ${b * .5}`) : P(`M${a * .8} ${-b * .5} L${-a * .6} 0 L${a * .8} ${b * .5}`), S * 1.25); c.restore(); continue; }
    const w = A === "gross" || A === "gier" || A === "schiel" ? 1.1 : 1, e = kreis(0, 0, a * w, b * w);
    linie(c, e, S * (r < 17 ? 1.2 : 1.7)); flaeche(c, e, "#fff"); c.save(); c.clip(e);
    let [bx, by] = p.blick; if (A === "schiel") bx = nah ? .6 : -.5;
    const gr = A === "gross" ? .6 : r < 17 ? .8 : 1, px = bx * a * .75, py = by * b * .8, pu = kreis(px, py, a * .66 * gr, b * .66 * gr);
    flaeche(c, pu, INK); if (r >= 17) { flaeche(c, kreis(px + a * .04, py + b * .3 * gr, a * .36 * gr, b * .24 * gr), "#c2662a");
    flaeche(c, kreis(px - a * .2, py - b * .26, a * .24, b * .22), "#fff"); flaeche(c, kreis(px + a * .24, py + b * .2, a * .1, a * .1), "#fff"); }
    // Lid: dieselbe Haut, schräg je nach Laune
    const lid = A === "traurig" ? [nah ? -.12 : -.85, nah ? -.85 : -.12] : A === "boese" ? [nah ? -.75 : -.02, nah ? -.02 : -.7] : A === "stolz" ? [-.1, -.1] : null;
    if (lid) { const l = P(`M-.5 -.6 L-.5 ${lid[0] * b} L${-a} ${lid[0] * b} L${a} ${lid[1] * b} L.5 ${lid[1] * b} L.5 -.6 Z`); flaeche(c, l, "#de3557"); linie(c, l, S * 1.2); }
    c.restore(); c.restore();
  }
}
function troete(c, k, t, lw, weiss) { // statt Feuer: Papiertröte in Flammenfarben
  const L = .3 + 1.15 * k, dick = .2, n = 6, rolle = lerp(.34, .24, k), x0 = 1.08, y0 = .3, d = sin(t * 20) * .02;
  c.save(); c.translate(x0, y0); c.rotate(-.12 + d);
  const rohr = P(`M0 ${-dick * .6} L${L} ${-dick} L${L} ${dick} L0 ${dick * .6} Z`), kr = kreis(L, -rolle + dick, rolle);
  for (const q of [rohr, kr]) linie(c, q, weiss, "#fff"); for (const q of [rohr, kr]) linie(c, q, lw * 2); flaeche(c, rohr, "#ffd23f");
  c.save(); c.clip(rohr); for (let i = 0; i < n; i += 2) flaeche(c, P(`M${L * i / n} -1 h${L / n} l.08 2 h${-L / n} Z`), "#ff6a2a"); c.restore();
  flaeche(c, kr, "#ff6a2a"); c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .42 + PI / 2, q = rolle * (1 - i / 28); c.lineTo(L + cos(a) * q, -rolle + dick + sin(a) * q); } c.lineWidth = lw * .6; c.strokeStyle = "#ffd23f"; c.stroke();
  c.restore();
}

// ---------- Kopf ----------
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, p = haltung(o), t = o.t || 0, lw = max(2 / r, .085), weiss = lw * 4.7, klein = r < 17, v = p.voll;
  c.save(); c.translate(x, y + p.y * r); c.scale((o.dir || 1) * r, r); c.lineJoin = c.lineCap = "round";
  if (p.ei) { ei(c, p, lw, weiss); if (p.zutat === "wackel") for (const s of [-1, 1]) for (const d of [0, .22]) linie(c, P(`M${s * (1.4 + d)} ${-.75 + d} q${s * .2} .3 0 .62`), lw, "#fff"); c.restore(); return; }
  c.scale(p.sx, p.sy); c.rotate(-p.rot);
  const dreh = (q, w) => um(q, .02, .42, w);
  const nase = v ? um(NASE, .4, .1, -.1, 1.04) : um(NASE, .2, .3, -p.maul * .3), kiefer = dreh(KIEFER, p.maul * .72);
  const backe = v ? kreis(.62, .36, .5 + .27 * v, .47 + .24 * v) : null;
  const ohr = um(OHR, -.55, .5, p.ohr, .86), H = q => um(weg(q, p.haube[0], p.haube[1]), -.2 + p.haube[0], -.5 + p.haube[1], p.haube[2]);
  const haube = H(HAUBE), horn1 = H(um(weg(HORN, .26, -1.22), .26, -1.22, .5)), horn2 = H(um(weg(HORN, -.56, -1.42), -.56, -1.42, -.18, .92));
  // Rachen: zwischen Oberkiefer und Unterkiefer
  const a = p.maul, k1 = -a * .3, k2 = a * .72, pt = (px, py, X, Y, w) => [X + (px - X) * cos(w) - (py - Y) * sin(w), Y + (px - X) * sin(w) + (py - Y) * cos(w)];
  const [ux, uy] = pt(kx(1.34), .28, .2, .3, k1), [vx, vy] = pt(kx(1.22), .36, .02, .42, k2);
  const rachen = a > .02 ? P(`M.14 .39 L${ux} ${uy} Q${(ux + vx) / 2 - .1} ${(uy + vy) / 2} ${vx} ${vy} L.14 .46 Q.06 .42 .14 .39 Z`) : null;
  const aussen = [ohr, horn2, horn1, KOPF, nase, kiefer, haube]; if (backe) aussen.push(backe); if (rachen) aussen.push(rachen);

  if (p.mund === "troete") { c.save(); troete(c, p.troete, t, lw, weiss); c.restore(); }
  if (p.rauch && !klein) { const z = (t * .7) % 1; for (const d of [0, .5]) { const q = (z + d) % 1, s = (.09 + q * .1) * p.rauch; c.globalAlpha = q > .75 ? (1 - q) * 4 : 1; wolke(c, 1.28 + q * .16, -.44 - q * .44, s, "#fff", "#c9cdea", lw * .7, true); } c.globalAlpha = 1; }
  if (p.dampf) for (const s of [0, 1]) { const q = (t * 2.2 + s * .5) % 1; wolke(c, s ? .92 + q * .16 : -1.2 - q * .16, s ? -.95 - q * .2 : -.55 - q * .22, .13 + .05 * q, "#fff", "#ffc3b0", lw * .8, true); }
  for (const q of aussen) linie(c, q, weiss, "#fff");

  // Hörner hinter der Schale, Ohrflosse
  for (const q of [ohr]) { linie(c, q, lw * 2); flaeche(c, q, F.flosse); }
  c.save(); c.clip(ohr); const K2 = um(OHR_RIPPEN, -.55, .5, p.ohr, .86); linie(c, K2, .2, INK); linie(c, K2, .11, F.haut); c.restore(); linie(c, ohr, lw * 1.1);

  // Körper: erst alle Konturen, dann alle Flächen, so wächst die Schnauze nahtlos aus dem Kopf
  const g = c.createRadialGradient(.1, -.5, .1, .15, .05, 1.5); g.addColorStop(0, F.hell); g.addColorStop(.42, F.haut); g.addColorStop(.72, F.haut); g.addColorStop(1, F.tief);
  const koerper = [KOPF, nase, kiefer]; if (backe) koerper.push(backe); if (rachen) koerper.push(rachen);
  for (const q of koerper) linie(c, q, lw * 2);
  flaeche(c, KOPF, g);
  c.save(); c.clip(KOPF); const sch = new Path2D(); sch.arc(0, 0, 1.2, 0, TAU); sch.arc(.16, -.16, 1.02, 0, TAU, true); c.globalAlpha = .55; flaeche(c, sch, F.tief); c.globalAlpha = 1;
  if (!klein) for (const [px, py] of [[-.62, .62], [-.36, .74], [-.45, .5]]) linie(c, P(`M${px - .09} ${py} q.09 .11 .18 0`), lw * .55, F.tief);
  c.restore();
  if (rachen) {
    linie(c, rachen, lw * 2); flaeche(c, rachen, F.maul);
    c.save(); c.clip(rachen); flaeche(c, dreh(kreis(.66, .46, .42, .17 + a * .1), k2), F.zunge); linie(c, dreh(P("M.5 .42 Q.75 .36 1 .42"), k2), lw * .5, "#d9507b"); c.restore();
  }
  // Kiefer und Bauchfarbe
  let bauch;
  if (!v) {
    const gk = c.createLinearGradient(.4, .3, .5, 1.05); gk.addColorStop(0, F.bauch); gk.addColorStop(.6, F.bauch); gk.addColorStop(1, F.bauchS); bauch = gk;
    if (rachen) { linie(c, kiefer, lw * 1.2); flaeche(c, kiefer, gk); }
  }
  flaeche(c, nase, g);
  c.save(); c.clip(nase); c.globalAlpha = .5; flaeche(c, kreis(1.0, -.27, .2, .07, .12), "#fff"); c.restore();
  // Mundlinie auf der Unterkante der Schnauze
  const M = um(kurz("M1.38 .28 C1.2 .4 .7 .4 .16 .4"), .2, .3, -a * .3);
  if (!v) {
    const zu = ZU[p.mund];
    if (zu) {
      flaeche(c, zu, bauch); linie(c, zu, lw * 1.1);
      if (p.mund === "traurig") { linie(c, kurz("M.5 .46 Q.36 .55 .28 .68"), lw * 1.1); zahn(c, kx(1.06), .285, .14, -1, lw); }
      else if (p.mund === "ups") zahn(c, kx(1.1), .37, .14, -1, lw);
      else { linie(c, kurz("M.12 .28 Q.12 .38 .22 .42"), lw * 1.1); if (p.mund === "frech") zahn(c, kx(1.04), .43, .16, -1, lw); }
    }
    else if (rachen) {
      linie(c, M, lw * 1.15); linie(c, dreh(kurz("M1.2 .3 L.2 .42"), k2), lw * 1.05);
      if (p.mund === "zaehne") { c.save(); c.clip(rachen); flaeche(c, rachen, "#fff"); for (let i = 1; i < 6; i++) linie(c, P(`M${.16 + i * .2} .1 l-.02 .7`), lw * .6); c.restore(); linie(c, rachen, lw); }
      else { const [zx, zy] = pt(kx(1.02), .33, .02, .42, k2); zahn(c, zx, zy + .03, .17, -1, lw, k2); const [qx, qy] = pt(kx(1.1), .35, .2, .3, k1); if (!klein) zahn(c, qx, qy - .02, .13, 1, lw, k1); }
    }
  } else backen(c, backe, v, p, lw, o, klein);
  // Nasenloch
  linie(c, um(v ? P("M1.12 -.17 q.09 -.08 .12 .03") : P("M1.1 -.1 q.09 -.09 .13 .03"), .2, .3, -a * .3), lw * 1.1);
  if (p.rot2 && !v) { c.globalAlpha = min(.8, .5 * p.rot2); flaeche(c, kreis(-.33, .3, .2, .13), "#ffc2a8"); c.globalAlpha = 1; }
  augen(c, p, lw, r, o);
  if (p.brau) for (const [bx, by, s] of [[.16, -.6, 1], [.7, -.6, -1]]) { const n = p.brau * s * .1; linie(c, P(`M${bx - .2 * (s > 0 ? 1.2 : .7)} ${by - n} L${bx + .2 * (s > 0 ? 1.2 : .7)} ${by + n}`), lw * 1.5); }
  if (p.traene) { const q = (t * .6) % 1, z = weg(TROPFEN, -.06, .26 + q * .34); linie(c, z, lw * 1.2); flaeche(c, z, "#8fe6ff"); }

  // Schale mit durchgebohrten Hörnern
  linie(c, haube, lw * 2);
  c.save(); const hg = c.createLinearGradient(-.8, -1.4, .3, -.2); hg.addColorStop(0, "#f2fffb"); hg.addColorStop(.45, F.schale); hg.addColorStop(1, "#a8ebdd"); flaeche(c, haube, hg);
  c.translate(p.haube[0], p.haube[1]); c.translate(-.2, -.5); c.rotate(p.haube[2]); c.translate(.2, .5); schaleMuster(c, HAUBE, klein); c.restore();
  for (const [q, hx, hy, w] of [[horn2, -.56, -1.42, -.18], [horn1, .26, -1.22, .5]]) {
    linie(c, q, lw * 2); const gh = c.createLinearGradient(hx - .1, hy - .5, hx + .1, hy + .1); gh.addColorStop(0, "#fff"); gh.addColorStop(.4, F.horn); gh.addColorStop(1, F.hornS); flaeche(c, q, gh);
    if (!klein) { const riss = H(um(weg(P("M-.25 .03 L-.15 .11 L-.05 .05 L.06 .12 L.15 .05 L.27 .09"), hx, hy), hx, hy, w)); linie(c, riss, lw * .75); }
  }
  if (p.ball) fussball(c, p.ball[0], p.ball[1], .4, t * 3);
  if (p.schalen != null) for (let i = 0; i < 6; i++) { const w = -PI * (.02 + i * .19), d = 1.5 + p.schalen * .75, s = um(P("M-.16 .1 L-.02 -.17 L.17 .02 L.04 .14 Z"), 0, 0, i * 1.7 + p.schalen * 4), z = weg(s, cos(w) * d, sin(w) * d + p.schalen * p.schalen * .5); linie(c, z, lw * 3.6, "#fff"); linie(c, z, lw * 1.4); flaeche(c, z, i % 2 ? F.schale : F.fleck); }
  if (p.boerps != null) { const q = p.boerps; for (let i = 0; i < 3; i++) welle(c, 1.55 + i * .34 + q * .2, .34, .3 + i * .17, 0, i % 2 ? "#ffd23f" : "#ff9a3d", .1, lw); }
  if (p.zutat === "glanz") for (const [sx, sy, s, d] of [[1.7, -.72, .2, 0], [2.3, -.42, .13, 2], [-1.35, -.95, .17, 4]]) stern(c, sx, sy, s * (.8 + .25 * sin(t * 6 + d)), lw);
  if (p.zutat === "schweiss") { const z = um(weg(TROPFEN, 1.0, -.72), 1, -.72, .5, 1.25); linie(c, z, lw * 3.4, "#fff"); linie(c, z, lw * 1.3); flaeche(c, z, "#8fe6ff"); }
  c.restore();
}
function zahn(c, x, y, h, s, lw, w = 0) { const z = um(P(`M${x - h * .5} ${y} L${x} ${y + s * h * 1.15} L${x + h * .5} ${y} Z`), x, y, w); linie(c, z, lw * 1.2); flaeche(c, z, "#fff"); }
function stern(c, x, y, s, lw) { const z = P(`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`); linie(c, z, lw * 1.6); flaeche(c, z, "#ffe14d"); }
/** Backen mit dem Ball darin: der Fußball drückt sich glühend durch */
function backen(c, backe, v, p, lw, o, klein) {
  const bx = .62, by = .36, R = .5 + .24 * v, g = c.createRadialGradient(bx, by, .1, bx, by, R * 1.05);
  g.addColorStop(0, "#fff2a6"); g.addColorStop(.45, "#ffc04a"); g.addColorStop(.8, "#ff7a4a"); g.addColorStop(1, F.haut);
  flaeche(c, backe, g);
  c.save(); c.clip(backe); c.globalAlpha = .5; c.fillStyle = "#b0361f";
  const fe = (px, py, s, a) => { c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(px + cos(a + i * TAU / 5) * s, py + sin(a + i * TAU / 5) * s); c.fill(); };
  fe(bx, by, .17, -PI / 2); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; fe(bx + cos(a) * .47, by + sin(a) * .47, .14, a + PI); }
  c.globalAlpha = .9; flaeche(c, kreis(bx - .32, by - .34, .2, .09, -.7), "#fff"); c.restore();
  linie(c, P(`M.02 ${by - .28} Q-.16 ${by + .1} .06 ${by + .44}`), lw);                       // Backenfalte
  linie(c, P(`M${bx + R - .1} ${by - .02} q-.12 .06 -.02 .13 q-.11 .06 0 .13`), lw * 1.15);    // zugekniffenes Maul
}
/** Schallwelle „Börps“: gebogenes Band mit Kontur, Öffnung nach hinten (w = Flugrichtung) */
export function welle(c, x, y, R, w, col, dick, lw, rand = true) {
  c.save(); c.translate(x, y); c.rotate(w); c.lineCap = "round"; c.beginPath(); c.arc(-R * .75, 0, R * 1.15, -.85, .85);
  for (const [b, f] of [...(rand ? [[dick + lw * 3.6, "#fff"]] : []), [dick + lw * 1.8, INK], [dick, col]]) { c.lineWidth = b; c.strokeStyle = f; c.stroke(); }
  c.restore();
}
