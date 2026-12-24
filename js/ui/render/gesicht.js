// Gemeinsames Gesicht der Köpfe: Bausteine (Fläche mit hartem Schatten, Auge mit Lidern, Brauen, Mund, Comic-Zeichen, Handschuhe)
// und drawKopf, das einen Kopf nach seiner Beschreibung (js/inhalte/koepfe/<id>/bild.js, angeboten über js/inhalte/zeichnen.js) zeichnet.
// Kopf-Einheiten: Ursprung Kopfmitte, 1 = Radius, +x = Blickrichtung. K = { c Leinwand, C Farben des Kopfes (daten.js), M Mienenwerte
// (mienen.js), w Konturstärke, li Lichtseite (−1/+1, bleibt beim Spiegeln oben links), px Radius in Bildpunkten, t Zeit, klein (Menü und Anzeige), fein (groß genug für Zahnlinien), blick {x, y}, gx Mitte des Gesichts,
// orte Plätze der Zugaben, spiel (auf dem Feld, dort ist rundum Platz; Symbole sind bei etwa 1,6 abgeschnitten),
// schlicht (niedrige Grafik: bewegte Teile ohne Schatten) }
import { INK, TAU, shade } from "./paint.js";
import { mischeRgb } from "./ball-werkzeug.js";
import { werte } from "./mienen.js";

const cache = new Map();
/** SVG-Pfad in Kopf-Einheiten, einmal gebaut */
export const svgPfad = d => { let p = cache.get(d); if (!p) cache.set(d, p = new Path2D(d)); return p; };
export const oval = (x, y, a, b = a, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, rot, 0, TAU); return p; };
export const linie = (c, p, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(p); };
export const flaeche = (c, p, col) => { c.fillStyle = col; c.fill(p); };
export const drin = (c, p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
/** Runder Kopf, die Form der meisten */
export const KOPFRUND = "M0 -.957 A.957 .957 0 1 1 0 .957 A.957 .957 0 1 1 0 -.957 Z";
/** Lage der Augen in Kopf-Einheiten für alles, was darüber liegt (Brillen, Herzen, Ruß): Mitte, Abstand, Höhe */
export const AUGEN = { m: 0.15, x: 0.3, y: 0 };
const KANTE = "#8fb4e8", WEISS = "#fffdf6";
const farben = new Map();
function farbe(col, d) {
  let f = farben.get(col + d); if (!f) { const schatten = shade(col, -d); farben.set(col + d, f = { schatten, kante: misch(schatten, KANTE, 0.42) }); }
  return f;
}
/** Fläche mit hartem Schatten auf der Schattenseite und schmalem kühlen Kantenlicht; o: Breite, d: Tiefe des Schattens */
export function plastisch(K, p, col, o = 0.2, d = 0.24, kante = 0.075) {
  const { c, li } = K;
  if (K.klein || K.schlicht) { flaeche(c, p, col); return; }
  const dunkel = farbe(col, d);
  drin(c, p, () => {
    const schieb = (f, voll) => { c.save(); c.translate(li * f, -f * 0.75); flaeche(c, p, voll); c.restore(); };
    if (kante) { flaeche(c, p, dunkel.kante); schieb(kante, dunkel.schatten); } else flaeche(c, p, dunkel.schatten);
    schieb(o, col);
  });
}
/** Farbe a zu b hin (0..1), beide #rrggbb oder rgb() */
export function misch(a, b, f) {
  const z = s => (s[0] === "#" ? [1, 3, 5].map(i => parseInt(s.length < 7 ? s[(i + 1) / 2].repeat(2) : s.slice(i, i + 2), 16)) : s.match(/\d+/g).map(Number));
  return mischeRgb(z(a), z(b), f);
}
/** Teil mit Kontur in einem Zug; klein dünner, sonst laufen die Teile zu einer dunklen Masse zusammen */
export const teil = (K, p, col, k = 1, ...schatten) => { plastisch(K, p, col, ...schatten); linie(K.c, p, K.w * k * (K.klein ? 0.62 : 1)); };
/** Hartes Glanzlicht */
export const glanz = (c, x, y, a, b, rot = 0, f = 0.7) => flaeche(c, oval(x, y, a, b, rot), `rgba(255,255,255,${f})`);

/** Ein Auge. e: { x, y, rx, ry, s (−1 hinten, +1 vorn), weiss, lid, strich (Farbe von Bogen und Kniff, sonst INK), kante (heller Saum darum auf dunkler Haut) } */
export function auge(K, e) {
  const { c, M, w, li } = K, { x, s } = e, y = e.y - M.hoch * 0.07, g = M.auge * (K.klein ? 1.1 : 1), rx = e.rx * g, ry = e.ry * g, lw = w * 1.35;
  if (M.bogen > 0.52 || M.kneif > 0.52) {
    const p = new Path2D();
    if (M.bogen > 0.52) { p.moveTo(x - rx * 0.84, y + ry * 0.3); p.quadraticCurveTo(x, y - ry * 1.05, x + rx * 0.84, y + ry * 0.3); }
    else { p.moveTo(x + s * rx * 0.75, y - ry * 0.45); p.lineTo(x - s * rx * 0.5, y + ry * 0.02); p.lineTo(x + s * rx * 0.75, y + ry * 0.45); }
    if (e.kante) linie(c, p, lw * 2, e.kante);
    linie(c, p, lw, e.strich); return;
  }
  // das Lid fällt bis knapp unter die Mitte, den Rest schließt das untere
  const E = oval(x, y, rx, ry), zu = M.oben >= 0.84, tief = M.oben < 0.5 ? M.oben : 0.5 + (M.oben - 0.5) * 0.36, Y = u => y + ry * (-1 + 2 * tief - (zu ? 0 : s * u * M.lidT * 0.5));
  const lid = () => { const p = new Path2D(); p.moveTo(x - rx * 1.1, Y(-1.1)); p.quadraticCurveTo(x, Y(0) + ry * (0.2 + 0.24 * M.oben), x + rx * 1.1, Y(1.1)); return p; };
  drin(c, E, () => {
    if (zu) { flaeche(c, E, e.lid); return; }
    if (K.klein) flaeche(c, E, e.weiss || WEISS); else { flaeche(c, E, misch(e.weiss || WEISS, "#5b74b8", 0.32)); flaeche(c, oval(x + li * rx * 0.08, y + ry * 0.13, rx, ry), e.weiss || WEISS); }
    // die Pupille bleibt in jeder Lage ganz im Augapfel
    const q = Math.min(1.3, M.pup), a = rx * 0.52 * q, b = ry * 0.56 * q, px = x + K.blick.x * (rx * 0.9 - a), py = y + K.blick.y * (ry * 0.84 - b);
    if (M.wirbel > 0.5) wirbel(K, x, y, rx, ry, s);
    else {
      flaeche(c, oval(px, py, a, b), INK);
      flaeche(c, oval(px + li * a * 0.34, py - b * 0.38, a * 0.36, b * 0.34), "#fff");
      if (K.fein) flaeche(c, oval(px - li * a * 0.34, py + b * 0.42, a * 0.17, b * 0.16), "#a9c4ff");
    }
    if (M.oben > 0.02 || M.lidT) { const p = lid(); p.lineTo(x + rx * 1.1, y - ry * 1.4); p.lineTo(x - rx * 1.1, y - ry * 1.4); p.closePath(); flaeche(c, p, e.lid); linie(c, lid(), w * 1.15); }
  });
  linie(c, E, w * 0.85);
  if (zu) drin(c, E, () => linie(c, lid(), lw));
}
function wirbel(K, x, y, rx, ry, s) {
  const p = new Path2D(), dreh = K.ruhig ? 0 : K.t * 4;
  for (let i = 0; i <= 24; i++) { const a = i * 0.52 * s + dreh * s, q = i / 24 * 0.74; p.lineTo(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); }
  linie(K.c, p, Math.min(K.w * 0.8, rx * 0.24));
}
/** Mund um (x, y), stetig vom Lächeln bis zum Schrei. m: { b halbe Breite, h Höhe, unten Kinn, zahn, innen } */
export function mund(K, x, y, m = {}) {
  const { c, M, w } = K, g = K.klein ? 1.15 : 1, b = (m.b || 0.28) * M.w * g, n = 16;
  y -= M.hoch * 0.1;   // der Kiefer bleibt im Kopf
  const h = Math.min((m.h || 0.5) * g, Math.max(0.1, (m.unten || 0.84) - y - b * M.s * 0.3) / Math.max(0.3, M.o));
  const T = u => y + b * M.s * (0.3 * (1 - u * u) - 0.22 * u * u) - u * b * M.schief * 0.42 + (M.v ? Math.sin(u * 6) * 0.055 * M.v : 0);
  const B = u => T(u) + M.o * h * Math.pow(Math.max(0, 1 - u * u), M.z > 0.5 ? 0.34 : 0.55);
  const kurve = (f, p = new Path2D(), von = 0) => { for (let i = 0; i <= n; i++) { const u = (von ? n - i : i) / n * 2 - 1; p.lineTo(x + u * b, f(u)); } return p; };
  const oben = kurve(T);
  // die Zunge hängt seitlich aus dem Mund
  const zunge = () => { if (M.zunge > 0.4) { const z = svgPfad("M-.14 0 L-.14 .19 Q0 .4 .14 .19 L.14 0 Z"); c.save(); c.translate(x + b * 0.46, B(0.46)); c.scale(1, M.zunge); flaeche(c, z, "#ff7d8a"); linie(c, z, w * 0.8); linie(c, svgPfad("M0 .06 L0 .17"), w * 0.5, "#c9415c"); c.restore(); } };
  if (M.o * h < 0.03) { zunge(); linie(c, oben, w * 1.15); return; }
  const P = kurve(B, new Path2D(oben), 1); P.closePath();
  flaeche(c, P, m.innen || "#7d1730");
  drin(c, P, () => {
    if (M.o > 0.3 && M.z < 0.5) flaeche(c, oval(x + 0.03, B(0) + 0.02, b * 0.62, M.o * h * 0.42), "#ff7d8a");
    if (M.z > 0.05) {
      const Z = kurve(u => T(u) + (B(u) - T(u)) * Math.min(1, M.z), new Path2D(oben), 1); Z.closePath(); flaeche(c, Z, m.zahn || WEISS);
      if (K.fein && M.z > 0.6) { const f = kurve(u => (T(u) + B(u)) / 2); for (const u of [-0.36, 0.36]) { f.moveTo(x + u * b, T(u)); f.lineTo(x + u * b, B(u)); } linie(c, f, w * 0.42); }
    } else if (M.o > 0.24) linie(c, oben, Math.min(0.24, M.o * h * 0.52), m.zahn || WEISS);
  });
  linie(c, P, w * 0.95);
  zunge();
}
/** Brauen über den Augen. br: { x Abstand, y Höhe, l halbe Länge, h Dicke, col, kante (heller Saum auf dunkler Haut) } */
export function brauen(K, br) {
  const { c, M, w } = K, g = K.klein ? 1.12 : 1, { l = 0.28, h = 0.12 } = br;
  for (const s of [-1, 1]) {
    c.save(); c.translate(K.gx + s * br.x, br.y - M.bh * 0.12 - M.hoch * 0.02 - (s > 0 ? M.ba * 0.13 : 0)); c.scale(-s * g, g); c.rotate(M.bt * 0.42);
    const b = svgPfad(`M${-l} ${h * 0.35} Q${-l * 0.2} ${-h * 1.15} ${l * 0.86} ${-h * 0.62} Q${l * 1.12} ${h * 0.05} ${l * 0.84} ${h * 0.62} Q0 ${h * 0.05} ${-l} ${h * 0.35} Z`);
    if (br.kante && !K.klein) linie(c, b, w * 1.9, br.kante);
    linie(c, b, w * (K.klein ? 0.5 : 1.1)); flaeche(c, b, br.col); c.restore();
  }
}
const an = (c, k, fn) => { if (k < 0.05) return; c.save(); c.globalAlpha *= Math.min(1, k * 1.4); fn(Math.min(1.15, k)); c.restore(); };
const WOLKE = "M-.3 .14 Q-.44 .1 -.38 -.02 Q-.36 -.14 -.22 -.12 Q-.14 -.3 .04 -.24 Q.2 -.26 .24 -.1 Q.4 -.1 .38 .04 Q.38 .16 .24 .15 Q.14 .24 .02 .18 Q-.14 .26 -.3 .14 Z";
const TROPFEN = "M0 -.21 Q.18 .06 .14 .15 Q0 .32 -.14 .15 Q-.18 .06 0 -.21 Z";
function tropfen(K, x, y, g) { const { c } = K; c.save(); c.translate(x, y); c.scale(g, g); const p = svgPfad(TROPFEN); linie(c, p, 0.3, "#fff"); linie(c, p, K.w * 1.5); flaeche(c, p, "#6fd6ff"); flaeche(c, oval(K.li * 0.05, 0.09, 0.04, 0.07), "#fff"); c.restore(); }
/** Plätze der Zugaben: Hände (Ziel x, y, Drehung), Schweißtropfen und Atemwolke (x, y), Abstand der Schreckstriche (unten, oben). Köpfe mit breiter Silhouette setzen eigene (H.orte) */
const ORTE = { kopf: [0.88, -0.9, -0.6], hoch: [1.14, -0.72, 0.15], tropfen: [-0.78, -0.3], atem: [0.98, 0.56], striche: [1.24, 1.24] };
/** Comic-Zeichen: Schweißtropfen, Träne, Schreckstriche, Atemwölkchen */
function zeichen(K, auge0) {
  const { c, M, w } = K, lauf = K.ruhig ? 0.4 : (K.t * 0.7) % 1;
  an(c, M.tropfen, k => tropfen(K, K.orte.tropfen[0], K.orte.tropfen[1] + lauf * 0.16, k * (K.klein ? 1.3 : 0.95)));
  an(c, M.traene * (K.klein ? 1 : Math.min(1, (1 - lauf) * 4)), k => tropfen(K, K.gx - auge0.x - auge0.rx * 0.8, auge0.y + auge0.ry * 0.8 + lauf * 0.2, k * (0.45 + 0.2 * Math.min(1, lauf * 4))));
  an(c, M.atem * (K.ruhig ? 1 : Math.min(1, (1 - lauf) * 6)), k => { c.translate(K.orte.atem[0] + lauf * 0.26, K.orte.atem[1] - lauf * 0.12); const g = k * (0.75 + lauf * 0.45); c.scale(g, g); const p = svgPfad(WOLKE); linie(c, p, w * 1.7); flaeche(c, p, "#fff"); linie(c, svgPfad("M-.12 .06 Q-.02 .12 .08 .05"), w * 0.6, "#a9bfe0"); });
  an(c, M.striche, k => { const p = new Path2D(), [unten, oben] = K.orte.striche; for (const s of [-1, 1]) for (const a of [-0.62, -0.32, -0.02]) { const u = s * Math.cos(a), v = Math.sin(a), r0 = unten + (oben - unten) * (-0.02 - a) / 0.6, r1 = r0 + (a === -0.32 ? 0.34 : 0.24) * k; p.moveTo(u * r0, v * r0); p.lineTo(u * r1, v * r1); } linie(c, p, w * 2.1); linie(c, p, w * 1.05, "#ffe14d"); });
}
const HAND = "M-.2 .16 Q-.3 -.02 -.24 -.14 Q-.22 -.3 -.1 -.26 Q-.06 -.36 .04 -.29 Q.14 -.34 .18 -.2 Q.26 -.16 .22 -.02 Q.4 -.08 .4 .04 Q.38 .14 .22 .16 Q.14 .28 -.02 .27 Q-.14 .27 -.2 .16 Z";
const RAUS = 0.6;
/**
 * Weiße Handschuhe als kurze Geste: kopf = auf dem Schädel (Pfosten), hoch = Jubel; Augen und Brauen bleiben frei. Sie kommen hinter
 * dem Kopf hervor und verschwinden dort wieder: hinten = true vor dem Kopf aufrufen (Weg nach außen), false danach (Zugriff).
 */
export function haende(K, h, hinten) {
  const { c, w } = K;
  if (K.klein) return;
  for (const n in h) {
    const k = h[n], [zx, zy, zrot] = K.orte[n]; if (k < 0.03 || k < RAUS !== hinten) continue;
    const a = Math.min(1, k / RAUS), b = Math.max(0, (k - RAUS) / (1 - RAUS)), x = 0.45 + 0.9 * a + (zx - 1.35) * b, y = -0.3 - 0.45 * a + (zy + 0.75) * b;
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * x, y + (n === "hoch" && !K.ruhig ? Math.sin(K.t * 11 + s) * 0.06 * b : 0)); c.rotate(s * (0.4 + (zrot - 0.4) * b)); c.scale(-s, 1);
      const p = svgPfad(HAND); linie(c, p, w * 3.4, "#fff"); linie(c, p, w * 1.9); flaeche(c, p, "#dbe5f6"); drin(c, p, () => { c.translate(-s * K.li * 0.05, -0.06); flaeche(c, p, "#fff"); });
      linie(c, svgPfad("M-.08 -.22 L-.06 -.08 M.06 -.24 L.06 -.1"), w * 0.7); c.restore();
    }
  }
}

/** Zeichnen in Kopf-Einheiten: fn(K) */
export function inKopf(ctx, C, x, y, r, o, eigene, fn) {
  const dir = o.dir || 1, a = o.look ?? (dir > 0 ? 0 : Math.PI), B = o.mimik?.blick || { x: Math.cos(a) * 0.85, y: Math.sin(a) * 0.85 }, M = werte(o, eigene, -B.y);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * r, r); ctx.lineJoin = ctx.lineCap = "round";
  const m = ctx.getTransform(), px = Math.hypot(m.a, m.b);   // Radius in Bildpunkten
  fn({ c: ctx, C, M, w: Math.max(2 / r, 0.085), li: -dir, px, t: o.t || 0, uhr: o.t !== undefined, ruhig: !!o.ruhig, klein: px < 25, fein: px > 40, blick: { x: B.x * dir, y: B.y }, gx: 0.15 + 0.03 * B.x * dir, orte: ORTE, spiel: !!o.mimik, schlicht: !!o.schlicht });
  ctx.restore();
}
/** Alles, was über den fertigen Kopf kommt: Zeichen und Hände */
export function zugabe(K, o, auge0) { zeichen(K, auge0); if (o.mimik) haende(K, o.mimik.haende, false); }

// Der starre Teil eines Kopfes (Umriss, Haut, Haare) als Bild: im Spiel wird er sonst je Bild neu gerechnet. Größen in Stufen,
// die am längsten ungenutzten Bilder fallen weg.
const bilder = new Map(), WEIT = 1.75, STUFE = 12, VORRAT = 16;
function starrBild(K, H) {
  const R = Math.ceil(K.px * 1.1 / STUFE) * STUFE, key = K.C.id + K.li + "|" + R + "|" + K.w.toFixed(3);
  let b = bilder.get(key); if (b) bilder.delete(key);
  else {
    b = document.createElement("canvas"); b.width = b.height = Math.ceil(R * WEIT * 2);
    const c = b.getContext("2d"); c.translate(b.width / 2, b.height / 2); c.scale(R, R); c.lineJoin = c.lineCap = "round"; starr({ ...K, c, schlicht: false }, H);
  }
  bilder.set(key, b);
  if (bilder.size > VORRAT) { const [k, alt] = bilder.entries().next().value; bilder.delete(k); alt.width = alt.height = 0; }
  return b;
}
const stickerRand = (c, w, teile) => { for (const [f, col] of [[3.5, "#fff"], [1, INK]]) for (const p of teile) linie(c, p[0] || p, (p[1] || 0) + w * f, col); };
let eisBild;
/** Eis über der ganzen Silhouette samt Haaren und Hut: erst deckend auf ein Zwischenbild, sonst wären Überlappungen doppelt vereist */
function eis(K, teile) {
  const { c, w, px } = K, weit = 2.1, b = eisBild ||= document.createElement("canvas"); b.width = b.height = Math.ceil(px * weit * 2);
  const x = b.getContext("2d"); x.scale(b.width / 2 / weit, b.width / 2 / weit); x.translate(weit, weit); x.lineJoin = x.lineCap = "round";
  for (const p of teile) { if (!p[1]) flaeche(x, p[0] || p, "#afebff"); linie(x, p[0] || p, (p[1] || 0) + w, "#afebff"); }
  c.save(); c.globalAlpha *= 0.55; c.drawImage(b, -weit, -weit, weit * 2, weit * 2); c.restore();
  linie(c, svgPfad("M-.62 -.5 L-.3 -.78 M-.5 -.3 L-.02 -.72"), w, "rgba(255,255,255,.9)");
}
function starr(K, H) {
  const { c, w, C } = K, F = svgPfad(H.form), e = H.augen, wange = H.wangen ?? misch(C.skin, "#ff4f6a", 0.42);
  stickerRand(c, w, [F, ...(H.umriss?.() || [])]);
  H.hinten?.(K);
  plastisch(K, F, C.skin, ...(H.schatten || []));
  if (wange) for (const s of [-1, 1]) flaeche(c, oval(0.15 + s * (e.x + e.rx * 0.95) - (s > 0 ? 0.04 : 0), e.y + e.ry + 0.06, 0.13, 0.085), wange);
  linie(c, F, w);
  H.vorn?.(K);
}
/**
 * Kopf nach Beschreibung H zeichnen (kopf in bild.js):
 *   form            Umriss des Gesichts (Pfad)
 *   umriss()        weitere starre Außenteile für den gemeinsamen Sticker-Rand: Pfad oder [Pfad, Strichbreite]
 *   hinten, vorn (K)   starr: hinter dem Kopf; auf dem Kopf unter dem Gesicht (Haare, Band). Im Spiel nur einmal je Größe gezeichnet,
 *                   dürfen also weder von der Zeit noch von der Miene abhängen
 *   bewegt(K)       wehende oder leuchtende Teile: { rand: wie umriss, malen() } , liegen auf dem starren Teil
 *   nase, ueber (K)    unter und über dem Mund, mit der Miene beweglich (Bart, Knollennase)
 *   augen, mund, braue        Maße; je Kopf überschreibbar: { x, y, rx, ry, … }, { x, y, b, h, … }, { x, y, l, h, col, kante }
 *   gesicht: { augen, brauen, mund } (K)   eigene Zeichnung statt der gemeinsamen
 *   schatten        Breite, Tiefe und Kantenlicht der Haut (plastisch)
 *   orte            eigene Plätze für Hände, Tropfen, Atemwolke und Schreckstriche (ORTE)
 *   symbol          Größe in Menü und Anzeige (1 = wie alle), kleiner für ausladende Köpfe
 *   mienen          eigene Werte je Miene (mienen.js), wangen: Farbe oder false
 */
export function drawKopf(ctx, C, H, x, y, r, o = {}) {
  inKopf(ctx, C, x, y, r, o, H.mienen, K => {
    const { c, M } = K, G = H.gesicht || {}, B = H.bewegt?.(K);
    if (H.orte) K.orte = { ...ORTE, ...H.orte };
    if (o.mimik) haende(K, o.mimik.haende, true);
    if (B?.rand) stickerRand(c, K.w, B.rand);
    if (o.mimik && !K.klein && K.px < 120) c.drawImage(starrBild(K, H), -WEIT, -WEIT, WEIT * 2, WEIT * 2); else starr(K, H);
    B?.malen();
    if (K.klein) K.w *= 0.72;   // feinere Linien im Gesicht, sonst läuft es zu
    if (!o.leer) { if (G.augen) G.augen(K); else augenpaar(K, H.augen, C); }
    if (H.nase) { c.save(); c.translate(0, -M.hoch * 0.1); H.nase(K); c.restore(); }
    if (!o.leer) { if (G.mund) G.mund(K); else mund(K, K.gx + (H.mund.x || 0), H.mund.y, H.mund); H.ueber?.(K); }
    if (G.brauen) G.brauen(K); else brauen(K, H.braue);
    if (o.frozen) eis(K, [svgPfad(H.form), ...(H.umriss?.() || []), ...(B?.rand || [])]);
    zugabe(K, o, H.augen);
  });
}
/** Lid und heller Saum nach der Haut: auf dunkler Haut hebt sich beides hell ab, sonst gingen geschlossene Augen unter */
export function lidfarben(skin) {
  let f = farben.get(skin); if (!f) { const n = parseInt(skin.slice(1), 16), dunkel = (n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11 < 140; farben.set(skin, f = dunkel ? { lid: misch(skin, "#fff0d8", 0.24), kante: misch(skin, "#fff0d8", 0.42) } : { lid: shade(skin, -0.16) }); }
  return f;
}
/** Augenpaar nach den Maßen e; das vordere etwas schmaler, damit der Kopf nach vorn schaut */
export function augenpaar(K, e, C) {
  for (const s of [-1, 1]) auge(K, { ...lidfarben(C.skin), ...e, x: K.gx + s * e.x, rx: e.rx * (s > 0 ? 0.95 : 1), s });
}
