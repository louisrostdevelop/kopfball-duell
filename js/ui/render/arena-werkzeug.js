// Werkzeug für Arenen: Maße des Felds, gemeinsame Farben und Formen und die Standardzeichnung aller Bauteile (BAUTEIL_BILD).
// Eine Arena (js/inhalte/arenen/<id>/bild.js) zeichnet in obs nur, was bei ihr anders aussehen soll; für den Rest liefert sie
// false, dann nimmt render.js die Zeichnung von hier.
import { COL, G, W, W0 } from "../../content/config.js";
import { geyserState, pendSwing } from "../../content/layouts.js";
import { INK, TAU, shade } from "./paint.js";
import { endPulse } from "./powerup-art.js";
import { blit, box, clamp, ell, glow, inside, layer, lin, poly, shape } from "./layers.js";

// ---------- Maße ----------
export const FT = 330;                              // obere (hintere) Kante des Spielfelds
export const FLUCHT_Y = G - (G - FT) / 0.18;        // Fluchtpunkt von Boden, Feldlinien und Toren
export const JUBEL = 3.4;                           // so lange feiert die Kulisse nach einem Tor (Sekunden)
/** Nachlassen des Jubels: 1, in der letzten Sekunde auf 0; g = Sekunden seit dem Tor */
export const jubelRest = g => clamp(JUBEL - g, 0, 1);
/** Ort bei normaler Feldbreite → Ort jetzt */
export const feldX = x => x * W / W0;
/** x an der hinteren Feldkante */
export const hintenX = x => W / 2 + (x - W / 2) * 0.82;
/** Verkleinerung in der Bodenebene auf Bildhöhe y (vorne 1, hinten 0,82) */
export const tiefe = y => 1 - 0.18 * (G - y) / (G - FT);
/** x in der Bodenebene auf Bildhöhe y; m = Feldmitte (W0 / 2 nach mittig) */
export const bodenX = (x, y, m = W / 2) => m + (x - m) * tiefe(y);
/** Rückt eine Kulisse, die um m gebaut ist (normale Feldbreite), in die Mitte des Felds von jetzt; Ergebnis = Verschiebung in x */
export const mittig = (c, m = W0 / 2) => { const dx = W / 2 - m; c.translate(dx, 0); return dx; };

// ---------- Farben ----------
export const TEAMFARBE = [COL.p1, COL.p2], TEAM_RGB = ["255,107,26", "34,211,238"];
export const HAUT = ["#e9b98f", "#c98b5e", "#8d5a3b", "#f3d2b3", "#a86f4a"], HAARE = ["#2b1d1a", "#5a3a22", "#15141c", "#c98d3a", "#7a3e1d"];

// ---------- Formen für Hintergründe ----------
/** Weicher Lichtfleck (glow aus layers.js fällt steiler ab); col als rgba(): läuft in dieselbe Farbe aus, sonst entsteht ein dunkler Hof */
export function lichtfleck(b, x, y, r, col, a = 1) { const g = b.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, "0)")); b.globalAlpha = a; b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2); b.globalAlpha = 1; }
/** Bergkette als Silhouette: h(x) gibt die Höhe über der Grundlinie */
export function bergkette(b, R, base, h, fill, rim) {
  b.beginPath(); b.moveTo(R.x0 - 10, base + 40);
  for (let x = R.x0 - 10; x <= R.x1 + 10; x += 12) b.lineTo(x, base - h(x));
  b.lineTo(R.x1 + 10, base + 40); b.closePath(); b.fillStyle = fill; b.fill();
  if (rim) { b.beginPath(); for (let x = R.x0 - 10; x <= R.x1 + 10; x += 12) b.lineTo(x, base - h(x)); b.strokeStyle = rim; b.lineWidth = 3; b.stroke(); }
}
/** Helle Haufenwolke mit Schatten unten; k: Größe */
export function bauschwolke(b, x, y, k) {
  const p = c => { for (const [dx, dy, r] of [[-70, 6, 30], [-30, -14, 42], [24, -22, 50], [74, 2, 34]]) { c.moveTo(x + dx * k + r * k, y + dy * k); c.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } c.rect(x - 70 * k, y, 144 * k, 36 * k); };
  b.fillStyle = "#fffdf2"; b.beginPath(); p(b); b.fill(); inside(b, p, () => { b.fillStyle = "rgba(120,196,205,.5)"; b.fillRect(x - 130 * k, y + 16 * k, 260 * k, 30 * k); });
}

// ---------- Figuren ----------
/** Blickrichtung [x, y] (Länge 1) von x, y zu einem Ziel { x, y } */
export const blickVon = (x, y, ziel) => { const dx = ziel.x - x, dy = ziel.y - y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
/** Neigung (rad) einer Figur, die sich um ihre Füße dreht: beim Laufen, Springen und Grätschen */
export const figurNeigung = p => (p.slide > 0 ? -p.slideDir * 0.34 : !p.onG ? clamp(p.vx / 700, -1, 1) * 0.06 : clamp(p.vx / 600, -1, 1) * 0.09);

// ---------- Bauteile ----------
/** Bauteile des gezeigten Bilds, alle oder die eines Namens: in der Wiederholung mit dem Zustand z von damals (Lage o.x, o.y: die von jetzt) */
export const bauteile = (s, name) => (s.st?.obs || []).map((o, i) => { const z = s.view?.obsP?.[i]?.z; return z ? { ...o, z } : o; }).filter(o => !name || o.t === name);

// Alle wie obs einer Arena: (c, o, q, t, el, s) mit o = Hindernis, q = gezeigte Lage, t = Bildzeit, el = Spielzeit,
// s = { farben (daten.js), goalT, calm, hi }
/** Aufleuchten nach einem Treffer: 1, nach 0,25 s 0 */
export const treffer = (o, t) => clamp(1 - (t - (o.hitT || -9)) / 0.25, 0, 1);
/** Heller Ring um einen getroffenen Bumper; flash aus treffer() */
export function trefferRing(c, o, { x, y }, flash) {
  if (flash > 0) { c.globalAlpha = flash * 0.6; c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, o.r + 10 + 14 * (1 - flash), 0, TAU); c.stroke(); c.globalAlpha = 1; }
}
/** Fester Block bis zum Boden; s.oben: Farbe der Oberkante, s.kante: Deckkraft des hellen Streifens */
export function bauBlock(c, o, { x, y }, t, el, s) {
  const x0 = x - o.w / 2, w = o.w, h = G - y;
  const g = c.createLinearGradient(0, y, 0, G); g.addColorStop(0, s.oben || shade(s.farben.block, 0.25)); g.addColorStop(1, s.farben.block);
  c.fillStyle = g; c.beginPath(); box(x0, y, w, h + 6, 10)(c); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.fillStyle = s.farben.edge; c.globalAlpha = s.kante ?? 0.75; c.beginPath(); box(x0 + 4, y + 3, w - 8, 6, 3)(c); c.fill(); c.globalAlpha = 1;
}
/** Schwebende Plattform mit heller Unterkante */
function platte(c, o, { x, y }, t, el, { farben }) {
  const x0 = x - o.w / 2, w = o.w, h = o.h;
  c.fillStyle = farben.plat; c.beginPath(); box(x0, y, w, h, 5)(c); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.fillStyle = farben.edge; c.globalAlpha = 0.85; c.beginPath(); box(x0 + 4, y + h - 5, w - 8, 3, 2)(c); c.fill(); c.globalAlpha = 1;
}
/** Runder Bumper */
function bumper(c, o, q, t, el, { farben }) {
  const { x, y } = q, flash = treffer(o, t), rr = o.r * (1 + 0.12 * flash);
  c.fillStyle = farben.bump; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, rr * 0.5, 0, TAU); c.fill(); c.fillStyle = farben.bump; c.beginPath(); c.arc(x, y, rr * 0.25, 0, TAU); c.fill();
  trefferRing(c, o, q, flash);
}
/** Holzrampe mit Stahlkante */
function rampe(c, o, { x }) {
  const a = x - o.top / 2, b2 = x + o.top / 2, x0 = a - o.L, x1 = b2 + o.R, yt = G - o.h;
  const outline = () => { c.beginPath(); c.moveTo(x0 - 3, G + 2); c.lineTo(a, yt); c.lineTo(b2, yt); c.lineTo(x1 + 3, G + 2); c.closePath(); };
  // Seitenwand aus Holz mit Maserung
  outline(); c.fillStyle = lin(c, yt, G, [[0, "#e2bd84"], [1, "#b98a52"]]); c.fill();
  c.save(); outline(); c.clip(); c.strokeStyle = "rgba(120,80,30,.28)"; c.lineWidth = 2;
  for (let k = 1; k < 5; k++) { const yy = yt + (G - yt) * k / 5; c.beginPath(); c.moveTo(x0 - 4, yy); c.quadraticCurveTo(x, yy + 3, x1 + 4, yy - 2); c.stroke(); }
  c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(x0 - 4, G - 8, x1 - x0 + 8, 10);
  c.restore();
  outline(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  // Fahrbelag: dunkles Band auf Schrägen und Oberseite
  c.lineJoin = "round"; c.lineCap = "round";
  c.beginPath(); c.moveTo(x0, G - 1); c.lineTo(a, yt + 4); c.lineTo(b2, yt + 4); c.lineTo(x1, G - 1);
  c.strokeStyle = "#4b525c"; c.lineWidth = 8; c.stroke();
  c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 2; c.stroke();
  // Stahlkante (Coping) an den oberen Ecken
  c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(a - 1, yt + 1); c.lineTo(b2 + 1, yt + 1); c.stroke();
  c.strokeStyle = "#e9edf3"; c.lineWidth = 5; c.stroke();
  c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(a, yt - 0.5); c.lineTo(b2, yt - 0.5); c.stroke();
}
/** Geysir: Krater, Dampf und Umriss als Ankündigung, Fontäne */
function geysir(c, o, { x }, t, el) {
  const s = geyserState(o, el), w = o.w;
  // Krater: Steinring im Boden, innen glühend
  c.fillStyle = lin(c, G - 18, G + 4, [[0, "#5a3426"], [1, "#2a1410"]]);
  c.beginPath(); c.moveTo(x - w * 0.75, G + 2); c.quadraticCurveTo(x - w * 0.62, G - 18, x - w * 0.3, G - 14); c.lineTo(x + w * 0.3, G - 14); c.quadraticCurveTo(x + w * 0.62, G - 18, x + w * 0.75, G + 2); c.closePath(); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.fillStyle = "#1a0b08"; c.beginPath(); c.ellipse(x, G - 13, w * 0.36, 5, 0, 0, TAU); c.fill();
  const pulse = s.warn ? endPulse(t) : 0;
  c.fillStyle = `rgba(255,${120 + pulse * 80},40,${0.5 + pulse * 0.5})`; c.beginPath(); c.ellipse(x, G - 13, w * 0.28, 3.5, 0, 0, TAU); c.fill();
  if (s.warn) { // Ankündigung: Dampf und Steinchen
    for (let k = 0; k < 6; k++) { const ph = (t * 1.6 + k / 6) % 1; c.fillStyle = `rgba(255,220,200,${0.35 * (1 - ph)})`; c.beginPath(); c.arc(x + Math.sin(k * 2.3 + t * 3) * w * 0.3, G - 8 - ph * 70, 8 + ph * 14, 0, TAU); c.fill(); }
    const k2 = Math.min(1, (s.ph - (o.per - 1.2)) / 1.2);
    c.strokeStyle = `rgba(255,170,60,${0.35 + 0.4 * k2})`; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(x - w / 2, o.top); c.lineTo(x - w / 2, G - 10); c.moveTo(x + w / 2, o.top); c.lineTo(x + w / 2, G - 10); c.stroke(); c.setLineDash([]);
  }
  if (s.active) { // Fontäne
    const up = Math.min(1, s.k * 6), fade = s.k > 0.75 ? 1 - (s.k - 0.75) / 0.25 : 1, yt = G - (G - o.top) * up;
    c.globalAlpha = fade;
    const g = c.createLinearGradient(0, yt, 0, G); g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(0.35, "rgba(255,200,120,.85)"); g.addColorStop(1, "rgba(255,90,20,.95)");
    c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.42, G); c.quadraticCurveTo(x - w * 0.6, (yt + G) / 2, x - w * 0.35, yt + 20); c.quadraticCurveTo(x, yt - 26, x + w * 0.35, yt + 20); c.quadraticCurveTo(x + w * 0.6, (yt + G) / 2, x + w * 0.42, G); c.closePath(); c.fill();
    c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = "rgba(255,255,255,.7)"; for (let k = 0; k < 7; k++) { const yy = yt + 10 + ((t * 700 + k * 53) % (G - yt)); c.beginPath(); c.arc(x + Math.sin(k * 1.7 + t * 9) * w * 0.25, yy, 5 + (k % 3) * 2, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
}
/** Blasensäule über einer Muschel */
function blasen(c, o, { x }, t, el, { hi }) {
  const w = o.w, hgt = G - o.top;
  const on = geyserState(o, el).active;
  c.fillStyle = lin(c, o.top, G, [[0, "rgba(160,230,255,0)"], [1, `rgba(160,230,255,${on ? 0.35 : 0.12})`]]); c.fillRect(x - w / 2, o.top, w, hgt);
  c.strokeStyle = "rgba(235,252,255,.95)"; c.lineWidth = 2.5;
  const n = (hi ? 18 : 9) * (on ? 1 : 0.35);
  for (let k = 0; k < n; k++) {
    const ph = ((t * (on ? 0.5 + (k % 4) * 0.1 : 0.2) + k / n) % 1), yy = G - 10 - ph * hgt, xx = x + Math.sin(k * 2.1 + t * 2.4) * w * 0.32, r = 4 + (k % 4) * 2.5 + ph * 4;
    c.globalAlpha = Math.min(1, (1 - ph) * 2); c.fillStyle = "rgba(200,245,255,.25)"; c.beginPath(); c.arc(xx, yy, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(xx - r * 0.35, yy - r * 0.35, r * 0.25, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  // Quelle: Muschel
  c.fillStyle = "#f1b9c8"; c.beginPath(); c.ellipse(x, G - 4, w * 0.45, 12, 0, Math.PI, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.strokeStyle = "rgba(160,80,100,.5)"; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x, G - 4); c.lineTo(x + k * w * 0.15, G - 14); c.stroke(); }
}
/** Noclip-Tür: dunkler Durchgang mit Rauschen, flimmert nach einem Durchflug */
function tuer(c, o, { x, y }, t) {
  const x0 = x - o.w / 2, glitch = Math.max(0, 1 - (t - (o.hitT ?? -9)) / 0.5);
  c.fillStyle = lin(c, y, y + o.h, [[0, "#14110a"], [1, "#3a3216"]]); c.fillRect(x0, y, o.w, o.h);
  // Rauschen im Durchgang
  c.fillStyle = `rgba(255,250,210,${0.08 + glitch * 0.4})`;
  for (let k = 0; k < 10; k++) { const yy = y + ((k * 37 + t * 24) % o.h); c.fillRect(x0 + 4, yy, o.w - 8, 2); }
  c.strokeStyle = "#a8964a"; c.lineWidth = 7; c.strokeRect(x0, y, o.w, o.h);
  c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(x0 - 3.5, y - 3.5, o.w + 7, o.h + 7);
  if (glitch > 0) { c.fillStyle = `rgba(80,255,240,${glitch * 0.6})`; for (let k = 0; k < 6; k++) c.fillRect(x0 + ((k * 13) % o.w) - 6, y + ((k * 29) % o.h), 10 + (k % 3) * 6, 4); }
}
const GELEE = ["#d6ff7a", "#86dd3c", "#3fa52c"];
/** Wackelpudding: gestufte Gelatine, wackelt nach einem Treffer aus; s.gelee: Farben hell, mittel, tief */
function pudding(c, o, { x }, t, el, s) {
  const { w, h } = o, hitT = o.hitT ?? -9, [hell, mitte, tief] = s.gelee || GELEE;
  const e = t - hitT, k = e >= 0 && e < 1.6 ? Math.sin(e * 21) * Math.exp(-e * 2.6) : Math.sin(t * 2.4 + x) * 0.035, sx = 1 + k * 0.2, sy = 1 - k * 0.3, lean = e >= 0 && e < 1.6 ? Math.cos(e * 17) * Math.exp(-e * 3) * 12 : Math.sin(t * 1.9 + x) * 2;
  const hw = w / 2 * sx, hh = h * sy, top = G - hh;
  c.fillStyle = "rgba(30,16,90,.35)"; c.beginPath(); c.ellipse(x, G + 4, hw * 1.18, 10, 0, 0, TAU); c.fill();
  shape(c, ell(x, G + 2, hw * 1.16, 9), "#fffdf4", INK, 4);
  const p = q => { q.moveTo(x - hw, G); q.bezierCurveTo(x - hw * 1.12, G - hh * 0.4, x - hw * 0.86 + lean, top + hh * 0.18, x - hw * 0.74 + lean, top + 8); q.quadraticCurveTo(x - hw * 0.68 + lean, top, x - hw * 0.5 + lean, top); q.lineTo(x + hw * 0.5 + lean, top); q.quadraticCurveTo(x + hw * 0.68 + lean, top, x + hw * 0.74 + lean, top + 8); q.bezierCurveTo(x + hw * 0.86 + lean, top + hh * 0.18, x + hw * 1.12, G - hh * 0.4, x + hw, G); q.closePath(); };
  c.globalAlpha = 0.93; shape(c, p, lin(c, top, G, [[0, hell], [0.45, mitte], [1, tief]]), null); c.globalAlpha = 1;
  inside(c, p, () => { c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 7; for (const u of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x + u * hw * 0.9 + lean, top); c.quadraticCurveTo(x + u * hw * 1.3, G - hh * 0.4, x + u * hw * 1.3, G); c.stroke(); } c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(x + lean, top + 5, hw * 0.62, 7, 0, 0, TAU); c.fill(); });
  c.lineWidth = 4.5; c.strokeStyle = INK; c.beginPath(); p(c); c.stroke();
  c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(x - hw * 0.62 + lean * 0.7, top + hh * 0.36, 6, hh * 0.17, 0.16, 0, TAU); c.fill();
  // Sahnehaube mit Kirsche
  const cx = x + lean * 1.25, cy = top; shape(c, q => { q.moveTo(cx - 25, cy + 3); q.quadraticCurveTo(cx - 31, cy - 12, cx - 12, cy - 13); q.quadraticCurveTo(cx - 8, cy - 25, cx + 4, cy - 21); q.quadraticCurveTo(cx + 12, cy - 21, cx + 13, cy - 12); q.quadraticCurveTo(cx + 31, cy - 11, cx + 25, cy + 3); q.closePath(); }, "#fffdf4", INK, 3.5);
  shape(c, ell(cx + 1, cy - 28, 10), "#ff2f55", INK, 3.5); c.fillStyle = "#fff"; c.beginPath(); c.arc(cx - 2, cy - 31, 2.6, 0, TAU); c.fill();
}
function steingesicht(b) {
  shape(b, ell(0, 0, 58), lin(b, -58, 58, [[0, "#d9cfa6"], [1, "#8b8a6c"]]), INK, 6); shape(b, ell(0, 0, 46), null, "rgba(60,60,50,.55)", 4);
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; b.fillStyle = "#6d6c55"; b.beginPath(); b.arc(Math.cos(a) * 52, Math.sin(a) * 52, 3.4, 0, TAU); b.fill(); }
  shape(b, box(-13, -76, 26, 24, 8), "#c79a4b", INK, 5);
  for (const d of [-1, 1]) { shape(b, poly([[d * 8, -10], [d * 35, -20], [d * 33, -1], [d * 12, 2]]), "#2b2a24", INK, 3); b.fillStyle = "#ffcf3a"; b.beginPath(); b.arc(d * 22, -7, 5, 0, TAU); b.fill(); }
  shape(b, poly([[-7, 2], [7, 2], [11, 16], [-11, 16]]), "#a7a283", INK, 3); shape(b, box(-27, 21, 54, 16, 5), "#2b2a24", INK, 3); b.fillStyle = "#f3ecc9"; for (const x of [-21, -8, 5, 17]) b.fillRect(x - 3, 23, 8, 6);
  b.fillStyle = "rgba(255,255,255,.4)"; b.beginPath(); b.ellipse(-26, -34, 14, 6, -0.7, 0, TAU); b.fill(); b.fillStyle = "#5fa562"; b.beginPath(); b.ellipse(26, 46, 18, 6, -0.7, 0, TAU); b.fill();
}
/** Steingesicht an der Kette. Lage aus dem Bild (auch in der Wiederholung), Schwung aus der Spielzeit */
function pendel(c, o, q, t, el, s) {
  const L = o.len, py = o.low - L, a = Math.atan2(q.x - o.cx, q.y - py), v = o.hold || s.calm ? 0 : clamp(pendSwing(o, el).da / 0.6, -1, 1), k = o.r / 58, A = o.amp;
  c.strokeStyle = "rgba(255,248,200,.42)"; c.lineWidth = 4; c.setLineDash([4, 18]); c.beginPath(); c.arc(o.cx, py, L, Math.PI / 2 - A, Math.PI / 2 + A); c.stroke(); c.setLineDash([]);
  c.fillStyle = "rgba(10,24,20,.3)"; c.beginPath(); c.ellipse(q.x, G + 2, o.r * 0.86, 9, 0, 0, TAU); c.fill();
  c.save(); c.translate(o.cx, py); c.rotate(-a);
  blit(c, layer("pendel-kette" + L, -16, 0, 16, L, b => { for (let y = L - 82; y > -30; y -= 27) { shape(b, box(-7, y, 14, 32, 7), null, INK, 10); shape(b, box(-7, y, 14, 32, 7), null, Math.round((L - y) / 27) % 2 ? "#c79a4b" : "#e6c374", 4.5); } }));
  c.restore();
  // Bewegungsbögen hinter dem Stein
  if (Math.abs(v) > 0.35) { const d = Math.sign(v), a0 = Math.PI / 2 - a + d * o.r * 1.05 / L; for (const [r, l] of [[-0.6, 0.7], [0, 1], [0.6, 0.7]]) { const e = a0 + d * l * o.r / L; c.strokeStyle = `rgba(255,255,255,${0.6 * Math.abs(v)})`; c.lineWidth = 6 * k; c.beginPath(); c.arc(o.cx, py, L + r * o.r, Math.min(a0, e), Math.max(a0, e)); c.stroke(); } }
  c.save(); c.translate(q.x, q.y); c.rotate(-a); c.scale(k, k);
  blit(c, layer("pendel-stein", -70, -78, 70, 70, steingesicht));
  const hit = clamp(1 - (t - (o.hitT ?? -9)) / 0.3, 0, 1), gl = Math.max(s.goalT < 2 ? 1 - s.goalT / 2 : 0, hit); if (gl > 0) { c.globalCompositeOperation = "lighter"; glow(c, 0, -4, 74, "255,214,90", 0.7 * gl); } c.restore();
}
/** Standardzeichnung je Bauteil (t in den Layouts). „wind“ fehlt: Ihn zeigt die Kulisse der Arena (air, mid) */
export const BAUTEIL_BILD = {
  plat: (c, o, ...a) => (o.block ? bauBlock : platte)(c, o, ...a),
  bump: bumper, ramp: rampe, geyser: geysir, bubbles: blasen, portal: tuer, jelly: pudding, pend: pendel,
};
