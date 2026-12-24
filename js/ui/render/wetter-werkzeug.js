// Werkzeug für das Wetter der Arenen (js/inhalte/arenen/<id>/wetter.js): Orte, Lichtflecke, Himmel, Niederschlag, Bodenglanz, Requisiten und kleine Figuren.
// Lichtorte sind grobe Bereiche (Himmel, Rand links/rechts, Horizont, Feldkante), keine Einzelheiten einer Kulisse.
import { W } from "../../content/config.js";
import { INK, TAU, shade } from "./paint.js";
import { FT, JUBEL, feldX } from "./arena-werkzeug.js";
import { blit, box, clamp, ell, glow, inside, layer, lin, rng, shape, star, streu } from "./layers.js";

export const WETTER_HORIZONT = 196;                  // Horizont am Strand
export const wetterMitte = () => W / 2;
/** Ort ab Feldmitte */
export const wetterOrt = x => W / 2 + feldX(x);
/** 0..1: wie stark die Kulisse gerade feiert (weich an und aus) */
export const wetterJubel = s => clamp(s.goalT * 4, 0, 1) * clamp(JUBEL - s.goalT, 0, 1);
/** Hüpfen beim Tor; ruhig: 0 */
export const wetterHopser = (s, ph, h) => (s.calm || s.goalT >= JUBEL ? 0 : Math.abs(Math.sin(s.goalT * 8 + ph)) * h * wetterJubel(s));
/** u läuft 0..1 im Kreis */
export const wetterLauf = u => ((u % 1) + 1) % 1;
/** Sichtbares Band von x0 bis x1, a 0..1 */
export const wetterQuer = (s, a) => s.x0 + a * (s.x1 - s.x0);

/** Höhe eines Himmelsmotivs mit Radius r: auf flachen Bildschirmen so weit herab, dass es ganz im Bild steht. R: Fläche oder s.
 *  Unter der Anzeige (etwa 310 beidseits der Mitte) gilt ihre Unterkante */
export const wetterImBild = (R, y, r, mittig = false) => Math.max(y, (mittig ? R.tafel : R.oben) + r + 26);

// ---------- Licht ----------
/** Vorgezeichneter Lichtfleck; der Aufrufer setzt „lighter“ (hell) */
export function wetterSchein(c, x, y, r, rgb, a, sy = 1) {
  if (a <= 0) return;
  const l = layer("wetter-schein" + rgb, -100, -100, 100, 100, b => glow(b, 0, 0, 100, rgb, 1), 0.5);
  if (!l.cv) { glow(c, x, y, r, rgb, Math.min(1, a), sy); return; }   // im ruhenden Hintergrund (paintDirect)
  c.globalAlpha = Math.min(1, a); c.drawImage(l.cv, x - r, y - r * sy, r * 2, r * 2 * sy); c.globalAlpha = 1;
}
export function wetterHell(c, fn) { c.save(); c.globalCompositeOperation = "lighter"; fn(); c.restore(); }
/** Bodenglanz: weiche senkrechte Lichtstreifen [x ab Mitte, halbe Breite, rgb, Stärke] */
export const wetterGlanz = (b, R, streifen) => wetterHell(b, () => { for (const [x, w, rgb, a] of streifen) glow(b, wetterOrt(x), FT + 110, w * 1.7, rgb, a, 250 / (w * 1.7)); });
/** Sanftes Wetterleuchten 0..1: alle 7 s zwei weiche Wellen von je 0,9 s, also gut 1 je s; ruhig: keines */
export function wetterleuchten(t, calm) {
  if (calm) return 0;
  const u = t % 7, w = (a, h) => (u > a && u < a + 0.9 ? h * Math.sin((u - a) / 0.9 * Math.PI) ** 2 : 0);
  return Math.max(w(2, 0.7), w(2.95, 1));
}

/** Spiegelung eines Lichts auf nassem Boden: Stapel kurzer, versetzter Lichtstriche, nach vorn breiter und schwächer */
export function wetterSpiegelung(b, x, y0, y1, w, rgb, a, seed) {
  const r = rng(seed); wetterHell(b, () => { for (let y = y0; y < y1;) { const u = (y - y0) / (y1 - y0), h = 2.5 + u * 5; b.fillStyle = `rgba(${rgb},${a * (1 - u) ** 0.8 * r(0.6, 1)})`; b.beginPath(); b.ellipse(x + r(-0.16, 0.16) * w * (1 + u), y, w * (0.5 + u * 0.55) * r(0.45, 1), h, 0, 0, TAU); b.fill(); y += h * 1.75; } });
}
/** Unregelmäßiger runder Fleck auf dem Boden, w und h: halbe Maße; liefert (Größe, Versatz nach unten) → Pfad */
function fleck(x, y, w, h, r) {
  const ph = [r(0, TAU), r(0, TAU), r(0, TAU)], n = 18;
  return (k, dy = 0) => c => {
    const pt = i => { const a = i / n * TAU, q = k * (1 + 0.1 * Math.sin(2 * a + ph[0]) + 0.08 * Math.sin(3 * a + ph[1]) + 0.045 * Math.sin(5 * a + ph[2])); return [x + Math.cos(a) * w * q, y + dy + Math.sin(a) * h * q]; };
    for (let i = 0; i <= n; i++) { const [u, v] = pt(i), [u2, v2] = pt(i + 1); if (i) c.quadraticCurveTo(u, v, (u + u2) / 2, (v + v2) / 2); else c.moveTo((u + u2) / 2, (v + v2) / 2); } c.closePath();
  };
}
/** Pfütze: runder, unregelmäßiger Rand, der Boden schimmert durch. farben (oben, unten) des gespiegelten Himmels, lichter
 *  [Versatz, rgb] als Lichtstriche, bild(b, h) malt um (0, 0), was sich sonst spiegelt */
export function wetterPfuetze(b, x, y, w, farben, lichter, seed, bild = null) {
  const r = rng(seed * 131 + 7), h = Math.min(w * 0.27, 26 + w * 0.06), rand = fleck(x, y, w, h, r);
  shape(b, rand(1.12), "rgba(10,24,54,.16)", null); b.save(); b.globalAlpha = 0.66; shape(b, rand(1), lin(b, y - h, y + h, [[0, farben[0]], [1, farben[1]]]), null); b.restore();
  inside(b, rand(1), () => {
    if (bild) { b.save(); b.translate(x, y); b.globalAlpha = 0.72; bild(b, h); b.restore(); }
    for (const [u, rgb] of lichter) wetterSpiegelung(b, x + u * w, y - h, y + h * 1.5, w * 0.16, rgb, 0.6, seed + 3);
    // Kleine Wellen brechen das Spiegelbild; hinten liegt der Rand im Schatten, vorn fängt er Licht
    b.strokeStyle = "rgba(255,255,255,.34)"; b.lineWidth = 2.4; b.beginPath(); for (let i = 0; i < 9; i++) { const u = r(-0.8, 0.5) * w, v = r(-0.6, 0.7) * h; b.moveTo(x + u, y + v); b.lineTo(x + u + r(0.12, 0.3) * w, y + v); } b.stroke();
    b.lineWidth = 7; b.strokeStyle = "rgba(8,22,52,.36)"; b.save(); b.beginPath(); b.rect(x - w * 1.3, y - h * 1.4, w * 2.6, h * 1.4); b.clip(); b.beginPath(); rand(1, 2)(b); b.stroke(); b.restore();
    b.lineWidth = 4; b.strokeStyle = "rgba(255,255,255,.5)"; b.save(); b.beginPath(); b.rect(x - w * 1.3, y + h * 0.15, w * 2.6, h * 1.4); b.clip(); b.beginPath(); rand(1)(b); b.stroke(); b.restore();
  });
}

// ---------- Himmel ----------
export function wetterVerlauf(b, R, y1, stufen) { b.fillStyle = lin(b, R.y0, y1, stufen); b.fillRect(R.x0, R.y0, R.x1 - R.x0, y1 - R.y0); }
export function wetterSterne(b, R, y1, n, seed) {
  const r = rng(seed), farben = ["255,255,255", "190,215,255", "255,230,190"];
  for (let i = 0; i < n; i++) { const gross = r() < 0.05; b.fillStyle = `rgba(${farben[i % 3]},${r(0.4, 1)})`; b.beginPath(); const x = r(R.x0, R.x1), y = r(R.y0, y1), q = r(0.8, 2.1); if (gross) star(x, y, 1.4, r(6, 10), 4)(b); else b.arc(x, y, q, 0, TAU); b.fill(); }
}
export function wetterMilchstrasse(b, R, seed) {
  const r = rng(seed), w = R.x1 - R.x0, band = u => [R.x0 + u * w, 70 - u * 330 + Math.sin(u * 5) * 26];
  wetterHell(b, () => { for (let i = 0; i < 46; i++) { const [x, y] = band(r()); glow(b, x + r(-40, 40), y + r(-40, 40), r(70, 170), ["120,110,255", "210,120,230", "90,170,255"][i % 3], 0.16, 0.7); } });
  for (let i = 0; i < 300; i++) { const [x, y] = band(r()); b.fillStyle = `rgba(255,250,240,${r(0.35, 0.95)})`; b.beginPath(); b.arc(x, y + (r() + r() + r() - 1.5) * 90, r(0.7, 1.8), 0, TAU); b.fill(); }
}
/** Freundlicher Vollmond */
export function wetterMond(b, x, y, r) {
  shape(b, ell(x, y, r), "#f4e2ae", "#fff6d8", r * 0.05);
  b.save(); b.beginPath(); b.arc(x, y, r * 0.97, 0, TAU); b.clip();
  b.fillStyle = "rgba(206,178,140,.45)"; for (const [u, w, q] of [[-0.37, -0.28, 0.23], [0.33, 0.24, 0.29], [-0.28, 0.43, 0.14], [0.41, -0.46, 0.13], [-0.67, 0.15, 0.11]]) { b.beginPath(); b.ellipse(x + u * r, y + w * r, q * r, q * r * 0.88, 0, 0, TAU); b.fill(); }
  b.fillStyle = "rgba(120,110,190,.25)"; b.beginPath(); b.arc(x, y, r, 0, TAU); b.arc(x - r * 0.24, y - r * 0.13, r, 0, TAU, true); b.fill("evenodd"); b.restore();
}
/** Sternschnuppe: ph 0..1 */
export function wetterSchnuppe(c, x, y, ph, q, rgb = "255,255,255") {
  const a = Math.sin(clamp(ph, 0, 1) * Math.PI), X = x - ph * 300 * q, Y = y + ph * 128 * q;
  const l = layer("wetter-schnuppe" + rgb, -12, -80, 190, 12, b => {
    const g = b.createLinearGradient(0, 0, 176, -75); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
    b.fillStyle = g; b.beginPath(); b.moveTo(-2, -5); b.lineTo(178, -76); b.lineTo(3, 5); b.fill(); b.fillStyle = "#fff"; b.beginPath(); star(0, 0, 3.5, 10, 5)(b); b.fill();
  });
  c.save(); c.globalAlpha = a; c.translate(X, Y); c.scale(q, q); blit(c, l); c.restore();
}
/** Wolkendecke aus einzelnen Haufen: verschieden breit, tief und dicht, dazwischen schaut die hellere Lage heraus. Unten bei
 *  etwa y; farben von vorn nach hinten, licht: Schimmer an den Unterseiten */
export function wetterWolkenbank(b, R, y, farben, seed, licht) {
  const r = rng(seed), n = farben.length;
  b.fillStyle = lin(b, R.y0, y - 20, [[0, farben[n - 1]], [0.6, farben[n - 1]], [1, farben[n - 1] + "00"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, y - 20 - R.y0);
  for (let k = n - 1; k >= 0; k--) for (let x = R.x0 - 60 + r(0, 200); x < R.x1 + 160;) {
    const w = r(130, 330), tief = y - k * 46 - r(0, 78), ball = [[0, -w * 0.3, w * 0.8, w * 0.32]];
    for (let i = 0; i < 7; i++) { const u = (i / 6) * 2 - 1, q = w * r(0.15, 0.34) * (1 - u * u * 0.45); ball.push([u * w * 0.8 + r(-0.05, 0.05) * w, -q * 0.7 - Math.abs(u) ** 1.6 * w * r(0.12, 0.34), q * 1.15, q * 0.74]); }
    const zug = dy => { b.beginPath(); for (const [u, v, a, h] of ball) { b.moveTo(x + u + a, tief + v + dy); b.ellipse(x + u, tief + v + dy, a, h, 0, 0, TAU); } b.fill(); };
    b.fillStyle = `rgba(${licht},${0.5 - k * 0.12})`; zug(4); b.fillStyle = lin(b, tief - w * 0.5, tief, [[0, shade(farben[k], 0.12)], [0.55, farben[k]], [1, shade(farben[k], -0.12)]]); zug(0);
    x += w * r(0.75, 1.5);
  }
}
export function wetterWolke(b, x, y, q, oben, unten) { b.save(); b.translate(x, y); b.scale(q, q); b.fillStyle = lin(b, -60, 20, [[0, oben], [1, unten]]); b.beginPath(); for (const [u, w, r] of [[-70, 0, 24], [-34, -16, 34], [10, -24, 40], [52, -10, 30], [82, 2, 20]]) { b.moveTo(u + r, w); b.arc(u, w, r, 0, TAU); } b.rect(-78, 0, 166, 20); b.fill(); b.restore(); }
export function wetterRegenbogen(b, x, y, r, dick, a) {
  ["255,92,92", "255,160,70", "255,226,90", "110,224,140", "90,180,255", "170,120,255"].forEach((q, i) => { b.strokeStyle = `rgba(${q},${a})`; b.lineWidth = dick + 1; b.beginPath(); b.arc(x, y, r - i * dick, Math.PI, TAU); b.stroke(); });
}
/** Dunstbahn, zieht mit tempo px/s; deck: Stärke */
export function wetterDunst(c, s, t, y, h, rgb, deck, tempo) {
  const l = layer("wetter-dunst" + rgb, -700, -60, 700, 60, b => { const r = rng(8); for (let i = 0; i < 22; i++) glow(b, r(-520, 520), r(-14, 14), r(110, 180), rgb, 0.42, 0.26); }, 0.3), p = 1000;
  c.globalAlpha = deck; for (let x = s.x0 - 700 - (((t * tempo) % p) + p) % p; x < s.x1 + 700; x += p) c.drawImage(l.cv, x, y, 1400, h); c.globalAlpha = 1;
}

// ---------- Niederschlag ----------
/** Regen hinter den Spielern: endet am Boden (bis); wind: waagerechter Anteil */
export function wetterRegen(c, s, t, { n = 100, rgb = "205,225,255", a = 0.5, wind = -0.14, bis = FT + 60, q = 1, tempo = 1 } = {}) {
  const oben = s.y0 - 40, h = bis - oben, w = s.x1 - s.x0 + 200, l = 40 * q;
  c.lineWidth = 2.4 * q; c.strokeStyle = `rgba(${rgb},${a})`; c.beginPath();
  for (let i = 0; i < (s.hi ? n : n * 0.5); i++) { const [u, d] = streu(i + 3), y = (d * h + t * tempo * (900 + (i % 5) * 90)) % h, x = s.x0 - 100 + wetterLauf(u + y * wind / w) * w; c.moveTo(x, oben + y); c.lineTo(x - l * wind, oben + y - l); }
  c.stroke();
}
/** Wenige Tropfenringe auf nassem Boden */
export function wetterRinge(c, s, t, n, rgb, a = 0.5) {
  c.lineWidth = 2; for (let i = 0; i < n; i++) { const u = t * 1.2 + i * 0.37, ph = u % 1, [x, d] = streu(Math.floor(u) * 7 + i + 1), y = FT + 24 + d * 320, k = 0.5 + (y - FT) / 420; c.strokeStyle = `rgba(${rgb},${a * (1 - ph)})`; c.beginPath(); c.ellipse(wetterQuer(s, x), y, 20 * k * ph + 2, 5 * k * ph + 1, 0, 0, TAU); c.stroke(); }
}
/** Flocken; weg(x, y) 0..1 blendet sie örtlich aus (Schmelzen) */
export function wetterFlocken(c, s, t, { n = 80, rgb = "255,255,255", a = 0.95, wind = 12, tempo = 46, bis = FT + 40, r = 3.4, weg = null } = {}) {
  const oben = s.y0 - 20, h = bis - oben, w = s.x1 - s.x0 + 80;
  for (const gross of [0, 1]) {
    c.fillStyle = `rgba(${rgb},${gross ? a : a * 0.6})`; c.beginPath();
    for (let i = gross; i < (s.hi ? n : n * 0.5); i += 2) { const [u, d] = streu(i + 5), y = (d * h + t * tempo * (0.7 + (i % 5) * 0.16) * (gross ? 1.3 : 0.9)) % h, x = s.x0 - 40 + wetterLauf(u + (t * wind + Math.sin(t * 0.8 + i) * 22) / w) * w, q = (gross ? r : r * 0.6) * (0.8 + (i % 3) * 0.2) * (weg ? 1 - weg(x, oben + y) : 1); if (q > 0.4) { c.moveTo(x + q, oben + y); c.arc(x, oben + y, q, 0, TAU); } }
    c.fill();
  }
}
/** Blätter, Blüten, Papier: bilder = [[Name, zeichne(b) in ±14], …]; weht mit wind px/s */
export function wetterWehen(c, s, t, { bilder, n = 26, wind = 60, tempo = 40, bis = FT + 20, q = 1 }) {
  const oben = s.y0 - 30, h = bis - oben, w = s.x1 - s.x0 + 120;
  for (let i = 0; i < (s.hi ? n : n * 0.5); i++) {
    const [u, d] = streu(i + 9), v = 0.7 + (i % 4) * 0.2, y = oben + (d * h + t * tempo * v) % h, x = s.x0 - 60 + wetterLauf(u + t * wind * v / w) * w + Math.sin(t * 1.3 + i) * 26, [name, bild] = bilder[i % bilder.length], k = q * (0.65 + (i % 3) * 0.25);
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.1 + i * 2) * 1.2 + i); c.scale(k, k * (0.45 + 0.55 * Math.abs(Math.cos(t * 1.7 + i)))); blit(c, layer("wetter-" + name, -16, -16, 16, 16, bild)); c.restore();
  }
}

// ---------- Requisiten: bringen Standplatz und Schatten selbst mit ----------
export const wetterSchatten = (c, x, y, w, a = 0.35) => { c.fillStyle = `rgba(8,14,40,${a})`; c.beginPath(); c.ellipse(x, y, w, w * 0.15, 0, 0, TAU); c.fill(); };
/** Regenschirm, Griff nach unten; zier: weiße Bahn in der Mitte */
export function wetterSchirm(b, x, y, q, col, neig = 0, zier = false) {
  b.save(); b.translate(x, y); b.rotate(neig); b.scale(q, q);
  b.strokeStyle = INK; b.lineWidth = 6; b.beginPath(); b.moveTo(0, 0); b.lineTo(0, 36); b.stroke();
  const p = c => { c.moveTo(-42, 4); c.quadraticCurveTo(-38, -36, 0, -38); c.quadraticCurveTo(38, -36, 42, 4); for (const u of [28, 14, 0, -14, -28]) c.quadraticCurveTo(u + 7, -6, u, 4); c.quadraticCurveTo(-35, -6, -42, 4); c.closePath(); };
  shape(b, p, col, null); b.save(); b.beginPath(); p(b); b.clip();
  b.fillStyle = "rgba(255,255,255,.3)"; b.beginPath(); b.ellipse(-16, -22, 13, 22, 0.5, 0, TAU); b.fill(); b.fillStyle = "rgba(10,16,50,.2)"; b.beginPath(); b.ellipse(34, -4, 18, 34, 0.3, 0, TAU); b.fill();
  if (zier) { b.fillStyle = "#fff"; b.beginPath(); b.moveTo(0, -38); b.quadraticCurveTo(-13, -20, -14, 6); b.lineTo(14, 6); b.quadraticCurveTo(13, -20, 0, -38); b.fill(); }
  b.restore(); shape(b, p, null, INK, 4.5); shape(b, ell(0, -40, 3.5), col, INK, 3); b.restore();
}
/** Schneewehe an der hinteren Feldkante, r0..r1 ab Mitte */
export function wetterSchneewehe(b, r0, r1, h, seed, oben = "#ffffff", unten = "#b9d2f2") {
  const r = rng(seed), a = wetterOrt(r0), e = wetterOrt(r1), y = FT + 12, n = 7;
  shape(b, c => { c.moveTo(a, y); for (let i = 0; i < n; i++) { const x0 = a + (e - a) * i / n, x1 = a + (e - a) * (i + 1) / n, k = Math.sin((i + 0.5) / n * Math.PI); c.quadraticCurveTo((x0 + x1) / 2, y - h * k * r(1.1, 1.9), x1, y - (i === n - 1 ? 0 : h * k * 0.5)); } c.quadraticCurveTo((a + e) / 2, y + 14, a, y); c.closePath(); }, lin(b, y - h * 1.3, y + 8, [[0, oben], [1, unten]]), "#4a6796", 3.5);
}
/** Liegengebliebener Schnee entlang der hinteren Kante, nach vorn flacher Rand mit Dicke; das Spielfeld bleibt frei */
export function wetterSchneeflecken(b, seed) {
  const r = rng(seed); for (const [u, y, w] of [[-700, 362, 130], [-470, 352, 70], [-345, 349, 34], [-690, 412, 58], [440, 351, 64], [335, 348, 28], [690, 364, 140], [715, 420, 54]]) {
    const p = fleck(wetterOrt(u), y, w, w * 0.12 + 5, r);
    shape(b, p(1.02, 9), "rgba(18,18,60,.4)", null); shape(b, p(1, 5), "#8d9fdc", null); shape(b, p(1), lin(b, y - 14, y + 14, [[0, "#ffffff"], [1, "#dde7ff"]]), null);
  }
}
/** Schneemann, Fuß bei (0, 0), etwa 120 hoch; hut: Höhe, um die der Hut gerade fliegt */
export function wetterSchneemann(c, x, y, q, { schal = "#ff5a4a", hut = 0, brille = false, schmilzt = 0, blick = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(q, q); wetterSchatten(c, 0, 2, 52);
  if (schmilzt) shape(c, ell(0, 1, 60 + schmilzt * 14, 9), "#bfe4ff", "#4a6796", 3);
  blit(c, layer(`wetter-schneemann${schal}${brille}`, -60, -110, 60, 8, b => {
    const L = "#3b4f78"; b.strokeStyle = "#6d4630"; b.lineWidth = 5; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(d * 28, -52); b.lineTo(d * 54, -72); b.lineTo(d * 56, -84); b.moveTo(d * 46, -66); b.lineTo(d * 58, -66); } b.stroke();
    shape(b, ell(0, -28, 40, 31), lin(b, -58, 2, [[0, "#fff"], [1, "#bcd3f4"]]), L, 4.5); shape(b, ell(0, -76, 27, 25), lin(b, -100, -52, [[0, "#fff"], [1, "#cfe0f8"]]), L, 4.5);
    shape(b, box(-25, -60, 50, 12, 6), schal, L, 4); shape(b, box(8, -54, 13, 27, 4), schal, L, 4);
    b.fillStyle = L; for (const v of [-34, -20]) { b.beginPath(); b.arc(-3, v, 3.4, 0, TAU); b.fill(); }
    if (brille) { shape(b, box(-21, -88, 18, 13, 4), L, L, 2); shape(b, box(3, -88, 18, 13, 4), L, L, 2); b.fillRect(-6, -86, 12, 3.5); b.fillStyle = "rgba(255,255,255,.7)"; b.fillRect(-17, -85, 5, 4); b.fillRect(7, -85, 5, 4); }
    b.lineWidth = 3; b.strokeStyle = L; b.beginPath(); b.arc(0, -72, 12, 0.4, Math.PI - 0.4); b.stroke();
    shape(b, z => { z.moveTo(-3, -80); z.lineTo(18, -73); z.lineTo(-3, -70); z.closePath(); }, "#ff9238", L, 3);
  }));
  if (!brille) { c.fillStyle = "#26365c"; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 9 + blick * 2 + 3.4, -84); c.arc(d * 9 + blick * 2, -84, 3.4, 0, TAU); } c.fill(); }
  c.translate(0, -hut); shape(c, box(-28, -102, 56, 8, 4), "#38406e", "#1b2447", 4); shape(c, box(-18, -132, 36, 32, 4), "#38406e", "#1b2447", 4); c.fillStyle = schal; c.fillRect(-16, -110, 32, 7); c.restore();
}
/** Quietscheente (gelb, rote Stiefel oder schwimmend); Blick nach dir */
export function wetterEnte(c, x, y, q, dir, { schwimmt = false, schrei = false, schritt = 0, hut = null } = {}) {
  c.save(); c.translate(x, y); if (!schwimmt) wetterSchatten(c, 0, 1, 30 * q); c.scale(q * dir, q); const L = "#6a3a12";
  if (!schwimmt) for (const d of [-1, 1]) shape(c, box(d * 9 - 8 + schritt * d * 3, -13 - Math.max(0, schritt * d) * 4, 17, 13, 5), "#ff5a4a", L, 3.5);
  blit(c, layer("wetter-ente", -46, -82, 46, 0, b => {
    shape(b, z => { z.moveTo(-40, -42); z.quadraticCurveTo(-28, -36, -16, -40); z.quadraticCurveTo(6, -46, 26, -34); z.quadraticCurveTo(34, -10, 4, -9); z.quadraticCurveTo(-30, -8, -40, -42); z.closePath(); }, "#ffd338", L, 4);
    shape(b, ell(14, -54, 19), "#ffd338", L, 4); b.fillStyle = "#ffd338"; b.beginPath(); b.ellipse(10, -36, 13, 9, 0, 0, TAU); b.fill();
    shape(b, z => { z.moveTo(-22, -32); z.quadraticCurveTo(-6, -38, 8, -30); z.quadraticCurveTo(-2, -14, -22, -32); z.closePath(); }, "#f4b51e", L, 3.5);
    b.fillStyle = "#2b1a10"; b.beginPath(); b.arc(18, -58, 3.4, 0, TAU); b.fill(); b.fillStyle = "#fff"; b.beginPath(); b.arc(19, -59.4, 1.2, 0, TAU); b.fill();
  }));
  shape(c, z => { z.moveTo(29, -55); z.quadraticCurveTo(44, -58, 45, -51); z.quadraticCurveTo(38, -47, 29, -48); z.closePath(); }, "#ff8a2a", L, 3); if (schrei) shape(c, z => { z.moveTo(29, -48); z.quadraticCurveTo(40, -45, 40, -40); z.quadraticCurveTo(32, -40, 28, -45); z.closePath(); }, "#ff8a2a", L, 3);
  if (hut) { shape(c, ell(12, -70, 25, 6), hut, L, 3.5); shape(c, z => { z.arc(12, -72, 14, Math.PI, TAU); z.closePath(); }, hut, L, 3.5); }
  c.restore();
}
/** Zwei Augen, die dem Ball nachschauen; r: Augenradius */
export function wetterAugen(c, x, y, d, r, ball, L = INK) {
  for (const e of [-1, 1]) { const ex = x + e * d; shape(c, ell(ex, y, r), "#fff", L, r * 0.36); const dx = ball ? ball.x - ex : 0, dy = ball ? ball.y - y : 60, k = r * 0.4 / Math.max(60, Math.hypot(dx, dy)); c.fillStyle = "#17142b"; c.beginPath(); c.arc(ex + dx * k, y + dy * k, r * 0.52, 0, TAU); c.fill(); }
}
