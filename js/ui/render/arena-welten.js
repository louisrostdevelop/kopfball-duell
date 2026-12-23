// Güterzug, Frühstückstisch und Dschungeltempel: Kulisse, eigene Hindernisse und die Antwort auf Tore. Reine Zeichnung.
//   bg, mid, lite   wie in arena-plus.js. Was die Spielregel zeigt (Windsäcke) oder sich beim Tor ändert (Katze, Toaster),
//                   fehlt im ruhenden Hintergrund (s.still ohne Spielstand) und kommt je Bild dazu
//   obs(c, o, q, t, el)  Hindernis der Arena; false = render.js zeichnet es
//   air(c, s)       Teilchen vor den Spielern, nur bei hoher Grafikstufe
import { W, W0, G } from "../../content/config.js";
import { pendSwing, windAt, windWarn } from "../../content/layouts.js";
import { INK, TAU, shade } from "./paint.js";
import { blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, tile } from "./layers.js";

const FT = 330, VY = G - (G - FT) / 0.18;           // hintere Feldkante, Fluchtpunkt (wie render.js)
const JUBEL = 3.4;                                  // so lange feiert die Kulisse (wie arena-plus.js)
let M = W / 2;                                      // Feldmitte; folgt der Feldgröße (frisch)
const frisch = () => { M = W / 2; };
const wx = x => x * W / W0;                         // Ort bei normaler Feldbreite → Ort jetzt
const px = x => M + (x - M) * 0.82;                 // x an der hinteren Feldkante
const kAt = y => 1 - 0.18 * (G - y) / (G - FT);
const at = (x, y) => M + (x - M) * kAt(y);          // x in der Bodenebene auf Bildhöhe y
/** Rundes Rechteck an den Pfad (ältere Browser: eckig) */
const rr = (c, x, y, w, h, r) => box(x, y, w, h, r)(c);

// ---------- 1. Güterzug: Fahrtwind ----------
// Windsäcke, Rauch, Landschaft und Luftstreifen zeigen dieselbe Richtung wie der Wind im Spiel (layouts.js), das Signal
// kündigt den Wechsel an. Ohne Wind (Hindernisse aus) fährt der Zug gemächlich in eine Richtung.
const BRISE = 0.3;
/** Wind jetzt (w > 0 nach rechts), gefahrene Strecke (die Landschaft zieht mit dem Wind) und ob er gleich dreht */
export function fahrt(s) {
  const o = s.st && s.st.obs && s.st.obs.find(x => x.t === "wind"), t = s.el;
  if (!o) return { o, w: s.still && s.st ? -1 : BRISE, weg: s.calm ? 0 : -s.t * BRISE, warn: false };
  const n = Math.floor(t / o.per), p = t - n * o.per, voll = o.per - 0.8, q = p < 0.8 ? p * p / 1.6 : p > voll ? voll - (o.per - p) ** 2 / 1.6 : p - 0.4;
  return { o, w: windAt(o, t), weg: s.calm ? 0 : -o.dir * (n % 2 ? voll - q : q), warn: windWarn(o, t) };
}
/** Himmel am Nachmittag; bg nimmt auch einen anderen (stimmung.js) */
function wuestenhimmel(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#1693b8"], [0.42, "#4cc6cf"], [0.72, "#bfe9cf"], [1, "#ffe9b0"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  glow(b, W * 0.74, 70, 420, "255,244,190", 0.75); b.fillStyle = "#fffbe0"; b.beginPath(); b.arc(W * 0.74, 70, 54, 0, TAU); b.fill();
}
const zug = ({ pitch, fieldLines, front }) => ({
  bg(b, R, himmel = wuestenhimmel) {
    frisch();
    himmel(b, R);
    b.fillStyle = "#e8b26a"; b.fillRect(R.x0, 236, R.x1 - R.x0, FT - 236);
    // Wagendach: genietete Platten in Perspektive
    b.fillStyle = "#30808a"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); pitch(b, R, "#338791", "#2e7b85", null);
    b.strokeStyle = "rgba(8,34,44,.55)"; b.lineWidth = 4;
    for (let i = -4; i <= 20; i += 2) { const x = i * W / 16; b.beginPath(); b.moveTo(px(x), FT); b.lineTo(M + (x - M) * 1.05, R.y1); b.stroke(); }
    b.fillStyle = "rgba(190,240,235,.30)";
    for (let i = -4; i <= 20; i += 2) for (let k = 0; k < 9; k++) { const y = FT + 14 + k * k * 4.1 + k * 6, s = kAt(y); for (const dx of [-11, 11]) { b.beginPath(); b.ellipse(at(i * W / 16 + dx, y), y, 3.4 * s, 2 * s, 0, 0, TAU); b.fill(); } }
    const r = rng(7); // Schrammen und Rost, gebündelt an den Plattenrändern
    for (let i = 0; i < 9; i++) { const x = Math.round(r(-2, 9)) * W / 8 + r(-26, 26), y = r(FT + 20, G + 50); b.fillStyle = "rgba(196,104,54,.28)"; b.beginPath(); b.ellipse(at(x, y), y, r(10, 34), r(2, 6), 0, 0, TAU); b.fill(); }
    fieldLines(b, "rgba(255,240,196,.72)", R);
    // Warnkante hinten: gelb-schwarz, trennt Spielfläche und Fahrt
    b.save(); b.beginPath(); b.rect(R.x0, FT - 10, R.x1 - R.x0, 16); b.clip(); b.fillStyle = "#f2b21c"; b.fillRect(R.x0, FT - 10, R.x1 - R.x0, 16);
    b.fillStyle = "#1c2a35"; for (let x = R.x0; x < R.x1; x += 44) { b.beginPath(); b.moveTo(x, FT + 6); b.lineTo(x + 18, FT - 10); b.lineTo(x + 38, FT - 10); b.lineTo(x + 20, FT + 6); b.fill(); }
    b.restore(); b.strokeStyle = INK; b.lineWidth = 3; b.beginPath(); b.moveTo(R.x0, FT + 7); b.lineTo(R.x1, FT + 7); b.moveTo(R.x0, FT - 11); b.lineTo(R.x1, FT - 11); b.stroke();
    front(b, R, "", "#0c2f3a", "", true);
  },
  mid(c, s) {
    frisch();
    const { x0, x1, calm } = s, t = calm ? 2 : s.t, { w, weg } = fahrt(s), v = -w;  // v > 0: Zug fährt nach rechts, die Landschaft zieht nach links
    // Wolken, ferne Tafelberge, Felsnadeln, Büsche: je näher, desto schneller
    if (!s.ohne.includes("wolken")) tile(c, layer("zug-wolken", 0, -230, 1500, -20, b => { for (const [x, y, k] of [[210, -120, 1.2], [760, -60, 0.9], [1190, -150, 1.4]]) wolke(b, x, y, k); }), t * 9 + weg * 14, x0, x1);
    tile(c, layer("zug-fern", 0, 20, 1600, 262, b => { tafel(b, 260, 250, 300, 130, "#d98b6a", "#c97459"); tafel(b, 720, 250, 190, 80, "#dd9673", "#cd7e60"); tafel(b, 1210, 250, 380, 158, "#d58463", "#c46d53"); }), weg * 46, x0, x1);
    tile(c, layer("zug-mitte", 0, -20, 1900, 302, b => {
      tafel(b, 330, 296, 240, 214, "#c2553a", "#9c3d2d", true); bogen(b, 940, 296); tafel(b, 1480, 296, 330, 168, "#bd5038", "#97392b", true);
      b.fillStyle = "#cf8546"; b.beginPath(); b.moveTo(0, 304); b.lineTo(0, 280); for (let x = 0; x <= 1900; x += 20) b.lineTo(x, 280 - Math.sin(x / 1900 * TAU * 3) * 8); b.lineTo(1900, 304); b.fill();
    }), weg * 190, x0, x1);
    eigenerZug(c, t, w, s.goalT); s.zwischen.wagen?.(c, s);
    tile(c, layer("zug-nah", 0, 110, 1300, FT, b => {
      b.fillStyle = "#b8662f"; b.beginPath(); b.moveTo(0, FT); b.lineTo(0, 300); for (let x = 0; x <= 1300; x += 20) b.lineTo(x, 300 - Math.sin(x / 1300 * TAU * 4) * 6); b.lineTo(1300, FT); b.fill();
      kaktus(b, 220, 306, 1); kaktus(b, 860, 306, 0.72); busch(b, 480, 312, 1); busch(b, 1080, 310, 1.3); busch(b, 660, 312, 0.8);
      // Nachbargleis: Schotter, Schwellen, Schiene
      b.fillStyle = "#7a5148"; b.fillRect(0, 309, 1300, 21); b.fillStyle = "#4a2c2c"; for (let x = 0; x < 1300; x += 50) b.fillRect(x, 312, 26, 9); b.fillStyle = "#d7dfe4"; b.fillRect(0, 309, 1300, 4);
    }), weg * 560, x0, x1);
    // Telegrafenmasten mit Draht
    tile(c, layer("zug-mast", 0, 40, 760, FT, b => {
      b.strokeStyle = "rgba(48,24,30,.75)"; b.lineWidth = 3; for (const y of [92, 112]) { b.beginPath(); b.moveTo(-380, y); b.quadraticCurveTo(0, y + 64, 380, y); b.quadraticCurveTo(760, y + 64, 1140, y); b.stroke(); }
      shape(b, box(371, 58, 18, 290, 3), "#5b3026", "#301820", 4); shape(b, box(322, 84, 116, 12, 3), "#6d3b2c", "#301820", 4);
      b.fillStyle = "#e7f2ef"; for (const x of [334, 356, 404, 426]) b.fillRect(x - 4, 72, 8, 12);
    }), weg * 900, x0, x1);
    // Fahrtstreifen am Boden
    if (Math.abs(v) > 0.3 && !calm) { c.strokeStyle = `rgba(255,226,170,${0.5 * Math.abs(v)})`; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 9; i++) { const x = x0 - 200 + ((((i * 263 - weg * 1500) % (x1 - x0 + 400)) + (x1 - x0 + 400)) % (x1 - x0 + 400)), y = 306 + (i * 7) % 13; c.moveTo(x, y); c.lineTo(x + 110, y); } c.stroke(); }
    if (!s.still || s.st) saecke(c, s);
  },
  lite(c, s) { frisch(); saecke(c, s); if (s.goalT < JUBEL && !s.calm) pfiff(c, s.t, fahrt(s).w, s.goalT); },
  obs(c, o, q) {
    if (o.t !== "plat") return false;
    const x = q.x - o.w / 2, y = q.y, w = o.w;
    if (o.block) { // Frachtkiste
      const h = G - y;
      shape(c, box(x, y, w, h + 4, 5), "#d99a4e", INK, 4);
      c.fillStyle = "rgba(90,45,20,.35)"; for (let k = 1; k < 4; k++) c.fillRect(x + 4, y + h * k / 4, w - 8, 3);
      c.strokeStyle = "#a86a30"; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 12, y + h - 4); c.lineTo(x + w - 12, y + 10); c.stroke();
      shape(c, box(x, y, w, 10, 4), "#f0b765", INK, 3.5);
    } else { // Verladebalken an Seilen, gelb-schwarz
      c.strokeStyle = "#2a1f35"; c.lineWidth = 3; c.beginPath(); for (const d of [14, w - 14]) { c.moveTo(x + d, y); c.lineTo(q.x + (x + d - q.x) * 0.55, -300); } c.stroke();
      shape(c, box(x, y, w, o.h, 5), "#f2b21c", INK, 4);
      inside(c, box(x + 2, y + 2, w - 4, o.h - 4, 4), () => { c.fillStyle = "#1c2a35"; for (let k = x - 10; k < x + w; k += 30) { c.beginPath(); c.moveTo(k, y + o.h); c.lineTo(k + 12, y); c.lineTo(k + 25, y); c.lineTo(k + 13, y + o.h); c.fill(); } });
    }
    return true;
  },
  air(c, s) { // Windzone: Luftstreifen nur über Kopfhöhe
    const { x0, x1, t } = s, { o, w } = fahrt(s); if (!o || s.calm || Math.abs(w) < 0.15) return;
    c.lineCap = "round"; c.lineWidth = 4;
    const L = x1 - x0 + 500;
    for (let i = 0; i < 11; i++) {
      const u = (((i * 0.618 + t * (0.42 + (i % 4) * 0.09) * w) % 1) + 1) % 1, x = x0 - 250 + u * L, y = -30 + ((i * 97) % 440), l = 90 + (i % 3) * 50;
      c.strokeStyle = `rgba(255,255,255,${0.6 * Math.abs(w)})`; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * l * 0.5, y - 5, x + w * l, y);
      if (i % 3 === 0) c.bezierCurveTo(x + w * (l + 34), y + 1, x + w * (l + 32), y - 28, x + w * (l + 8), y - 20);
      c.stroke();
    }
  },
});
/** Windsäcke an beiden Wagenenden, Signal kündigt den Richtungswechsel an */
function saecke(c, s) { const { w, warn } = fahrt(s); for (const x of [W * 0.2, W * 0.8]) windsack(c, x, FT - 4, w, s.calm ? 0 : s.t, warn, s.calm); }
/** Beim Tor pfeift die Lok: Dampfstoß aus dem Kessel */
function pfiff(c, t, w, g) {
  const x = M - 271, k = clamp(g / 0.25, 0, 1) * clamp((2.2 - g) / 0.6, 0, 1); if (k <= 0) return;
  for (let n = 0; n < 7; n++) { const ph = (g * 1.7 + n / 7) % 1; c.fillStyle = `rgba(255,255,255,${0.95 * k * (1 - ph)})`; c.beginPath(); c.arc(x + 505 + w * ph * 60 + Math.sin(n * 2.2) * 16 * ph, 224 - ph * 120, 8 + ph * 26, 0, TAU); c.fill(); }
}
function wolke(b, x, y, k) {
  const p = c => { for (const [dx, dy, r] of [[-70, 6, 30], [-30, -14, 42], [24, -22, 50], [74, 2, 34]]) { c.moveTo(x + dx * k + r * k, y + dy * k); c.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } c.rect(x - 70 * k, y, 144 * k, 36 * k); };
  b.fillStyle = "#fffdf2"; b.beginPath(); p(b); b.fill(); inside(b, p, () => { b.fillStyle = "rgba(120,196,205,.5)"; b.fillRect(x - 130 * k, y + 16 * k, 260 * k, 30 * k); });
}
/** Der eigene Zug in der Kurve voraus: macht auf einen Blick klar, dass man auf einem Wagen steht */
function eigenerZug(c, t, w, g) {
  const x = M - 271, y = 300, wk = Math.abs(w);
  for (let k = 0; k < 9; k++) { const ph = (t * 0.55 + k / 9) % 1, r = 11 + ph * 30; c.fillStyle = `rgba(255,250,236,${0.9 * (1 - ph)})`; c.beginPath(); c.arc(x + 505 + w * ph * 330, y - 92 - ph * 46 * (1.4 - wk) - Math.sin(k * 2) * 6, r, 0, TAU); c.fill(); }
  const l = layer("zug-lok", x - 10, y - 100, x + 570, y + 12, b => {
    const L4 = "#2a1f35"; b.fillStyle = "#5d342c"; b.fillRect(x - 6, y + 2, 570, 9);
    for (let k = 0; k < 4; k++) { const gx = x + k * 98; b.fillStyle = L4; b.fillRect(gx + 84, y - 14, 18, 5); shape(b, box(gx, y - 58, 86, 48, 4), ["#338791", "#e0a72e", "#338791", "#c8472f"][k], L4, 4); b.fillStyle = "rgba(255,255,255,.35)"; b.fillRect(gx + 5, y - 54, 76, 7); b.fillStyle = "rgba(20,16,40,.3)"; for (let j = 1; j < 5; j++) b.fillRect(gx + j * 17, y - 46, 3, 32); for (const dx of [18, 68]) { shape(b, ell(gx + dx, y - 5, 9), "#8f9aa8", L4, 4); } }
    shape(b, box(x + 394, y - 82, 48, 72, 5), "#c8472f", L4, 4); shape(b, box(x + 386, y - 90, 64, 12, 4), "#2f3b57", L4, 4); shape(b, box(x + 404, y - 70, 27, 24, 4), "#ffe9a0", L4, 4);
    shape(b, box(x + 440, y - 56, 92, 42, 16), "#2f3b57", L4, 4); b.fillStyle = "rgba(255,255,255,.3)"; b.fillRect(x + 448, y - 51, 72, 6); shape(b, poly([[x + 494, y - 54], [x + 490, y - 88], [x + 520, y - 88], [x + 516, y - 54]]), "#2f3b57", L4, 4); shape(b, box(x + 462, y - 66, 18, 12, 5), "#f2b21c", L4, 4);
    shape(b, poly([[x + 528, y - 18], [x + 560, y + 6], [x + 528, y + 6]]), "#f2b21c", L4, 4); for (const [dx, r] of [[412, 13], [456, 13], [494, 13], [524, 9]]) shape(b, ell(x + dx, y - 8 + (13 - r), r), "#c8472f", L4, 4);
  });
  blit(c, l, 0, Math.sin(t * 15) * 0.9 * wk);
  if (g < JUBEL) pfiff(c, t, w, g);
}
/** Tafelberg mit Schichten; Licht von rechts (Sonne) */
function tafel(b, x, y, w, h, col, dark, rim) {
  const p = c => { c.moveTo(x - w * 0.72, y); c.lineTo(x - w * 0.5, y - h * 0.42); c.lineTo(x - w * 0.42, y - h * 0.46); c.lineTo(x - w * 0.36, y - h); c.lineTo(x + w * 0.34, y - h); c.lineTo(x + w * 0.42, y - h * 0.5); c.lineTo(x + w * 0.52, y - h * 0.44); c.lineTo(x + w * 0.74, y); c.closePath(); };
  b.fillStyle = col; b.beginPath(); p(b); b.fill();
  inside(b, p, () => {
    b.fillStyle = dark; b.beginPath(); b.moveTo(x - w, y); b.lineTo(x - w, y - h); b.lineTo(x - w * 0.12, y - h); b.lineTo(x - w * 0.2, y - h * 0.5); b.lineTo(x - w * 0.34, y); b.fill();
    b.fillStyle = "rgba(255,222,170,.28)"; b.fillRect(x - w, y - h, w * 2, h * 0.08); b.fillStyle = "rgba(90,20,24,.16)"; for (const k of [0.28, 0.56, 0.72]) b.fillRect(x - w, y - h * (1 - k), w * 2, h * 0.055);
    for (const k of [-0.05, 0.12, 0.26]) { b.fillRect(x + w * k, y - h, w * 0.022, h * 0.42); }
  });
  if (rim) { b.lineWidth = 4; b.strokeStyle = "#6e2525"; b.beginPath(); p(b); b.stroke(); }
}
function bogen(b, x, y) {
  const p = c => { c.moveTo(x - 210, y); c.lineTo(x - 176, y - 150); c.quadraticCurveTo(x - 150, y - 236, x - 20, y - 232); c.quadraticCurveTo(x + 140, y - 230, x + 160, y - 140); c.lineTo(x + 200, y); c.lineTo(x + 92, y); c.quadraticCurveTo(x + 96, y - 140, x - 4, y - 146); c.quadraticCurveTo(x - 100, y - 140, x - 96, y); c.closePath(); };
  b.fillStyle = "#c95a3c"; b.beginPath(); p(b); b.fill();
  inside(b, p, () => { b.fillStyle = "#9c3d2d"; b.fillRect(x - 220, y - 240, 88, 240); b.fillStyle = "rgba(255,222,170,.28)"; b.fillRect(x - 220, y - 240, 440, 22); b.fillStyle = "rgba(90,20,24,.18)"; for (const k of [60, 104, 168]) b.fillRect(x - 220, y - k, 440, 9); });
  b.lineWidth = 4; b.strokeStyle = "#6e2525"; b.beginPath(); p(b); b.stroke();
}
function kaktus(b, x, y, k) {
  const arm = () => { b.beginPath(); b.moveTo(x, y); b.lineTo(x, y - 118 * k); b.moveTo(x, y - 44 * k); b.lineTo(x - 34 * k, y - 44 * k); b.lineTo(x - 34 * k, y - 86 * k); b.moveTo(x, y - 60 * k); b.lineTo(x + 32 * k, y - 60 * k); b.lineTo(x + 32 * k, y - 98 * k); };
  arm(); b.lineWidth = 30 * k; b.strokeStyle = "#1d3b33"; b.stroke(); arm(); b.lineWidth = 22 * k; b.strokeStyle = "#3f8f58"; b.stroke();
  b.beginPath(); b.moveTo(x + 4 * k, y - 8); b.lineTo(x + 4 * k, y - 116 * k); b.lineWidth = 5 * k; b.strokeStyle = "#7cc47c"; b.stroke();
}
function busch(b, x, y, k) { for (const [dx, dy, r, col] of [[-26, 0, 20, "#7d7a34"], [22, 0, 22, "#6d6d30"], [0, -12, 24, "#94903f"]]) shape(b, ell(x + dx * k, y + dy * k, r * k), col, "#3e3a22", 3); }
function windsack(c, x, y, w, t, warn, calm) {
  const top = y - 214;
  shape(c, box(x - 5, top, 10, 214, 4), "#d9e2ea", INK, 4); shape(c, box(x - 26, y - 14, 52, 16, 4), "#8a97a6", INK, 4);
  // Signal
  shape(c, box(x - 18, y - 96, 36, 58, 9), "#1c2a3e", INK, 4);
  for (const [dy, on, col] of [[-82, warn && (calm || Math.sin(t * 16) > 0), "#ff4a3d"], [-54, !warn, "#4be07f"]]) { if (on) glow(c, x, y + dy, 40, col === "#ff4a3d" ? "255,74,61" : "75,224,127", 0.7); shape(c, ell(x, y + dy, 9), on ? col : "#3a4a60", null); }
  // Sack aus fünf Ringen, flattert
  const a = Math.abs(w), d = w >= 0 ? 1 : -1, pts = [];
  for (let i = 0; i <= 5; i++) { const k = i / 5, fl = Math.sin(t * 13 - i * 1.1) * 6 * k * a; pts.push([x + d * (8 + i * 27 * (0.25 + 0.75 * a)), top + 14 + (1 - a) * i * 24 + fl + i * 2, 21 - i * 2.6]); }
  for (let i = 0; i < 5; i++) { const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1]; shape(c, poly([[x0, y0 - r0], [x1, y1 - r1], [x1, y1 + r1], [x0, y0 + r0]]), i % 2 ? "#fff6e6" : "#ff5a3c", INK, 3.5); }
  shape(c, ell(pts[0][0], pts[0][1], 6, 21), "#a92f22", INK, 3.5);
}

// ---------- 2. Frühstückstisch: Wackelpudding ----------
// Winzige Köpfe auf einem riesigen Tisch. Zwei Puddings federn: Der Ball sinkt ein und kommt schneller zurück, wer
// draufspringt, springt höher. Die Katze schaut dem Ball nach und erschrickt bei Toren, der Toaster wirft Toast.
/** Blick aus dem Fenster, F: seine Fläche; bg nimmt auch einen anderen (stimmung.js) */
function garten(b, F) {
  const fx = F.x0, fy = F.y0, fw = F.x1 - F.x0, fh = F.y1 - F.y0;
  b.fillStyle = lin(b, fy, fy + fh, [[0, "#6cc7f2"], [0.7, "#d6f3ff"], [1, "#fff3cf"]]); b.fillRect(fx, fy, fw, fh);
  glow(b, fx + 410, fy + 150, 210, "255,238,150", 0.95); b.fillStyle = "#fff3a8"; b.beginPath(); b.arc(fx + 410, fy + 150, 46, 0, TAU); b.fill();
  for (const [x, y, r, col] of [[60, 420, 150, "#8fd37b"], [300, 460, 190, "#7cc76d"], [540, 440, 150, "#6cba62"]]) { b.fillStyle = col; b.beginPath(); b.arc(fx + x, fy + y, r, 0, TAU); b.fill(); }
  wolke(b, fx + 150, fy + 120, 0.9);
}
const tisch = ({ pitch, fieldLines, front }) => ({
  bg(b, R, himmel = garten) {
    frisch();
    const w = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, FT, [[0, "#7fc9b4"], [1, "#b9ead2"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    b.fillStyle = "rgba(255,255,255,.13)"; for (let x = Math.floor(R.x0 / 96) * 96; x < R.x1; x += 96) b.fillRect(x, R.y0, 48, FT - R.y0);
    // Fenster mit Morgenlicht
    const fx = M - 90, fy = -232, fw = 560, fh = 424;
    glow(b, fx + fw / 2, fy + 230, 560, "255,244,196", 0.75);
    shape(b, box(fx - 22, fy - 22, fw + 44, fh + 44, 12), "#fff8e8", "#3f7f74", 5);
    inside(b, box(fx, fy, fw, fh, 6), () => himmel(b, { ...R, x0: fx, x1: fx + fw, y0: fy, y1: fy + fh }));
    b.fillStyle = "#fff8e8"; b.fillRect(fx + fw / 2 - 9, fy, 18, fh); b.fillRect(fx, fy + 196, fw, 16); b.strokeStyle = "rgba(63,127,116,.55)"; b.lineWidth = 3; b.strokeRect(fx, fy, fw / 2 - 9, 196); b.strokeRect(fx + fw / 2 + 9, fy, fw / 2 - 9, 196);
    // Vorhänge
    for (const d of [-1, 1]) { const x = d < 0 ? fx - 66 : fx + fw + 66; const p = c => { c.moveTo(x - d * 74, fy - 50); c.lineTo(x + d * 96, fy - 50); c.quadraticCurveTo(x + d * 74, fy + 190, x + d * 18, fy + 300); c.quadraticCurveTo(x + d * 74, fy + 420, x + d * 66, fy + 468); c.lineTo(x - d * 34, fy + 468); c.quadraticCurveTo(x - d * 6, fy + 330, x - d * 6, fy + 296); c.quadraticCurveTo(x - d * 70, fy + 160, x - d * 74, fy - 50); c.closePath(); }; shape(b, p, "#ff8f7a", "#a8443f", 5); inside(b, p, () => { b.fillStyle = "rgba(160,50,60,.2)"; for (let k = 0; k < 6; k++) b.fillRect(x - 90 + k * 36, fy - 60, 13, 600); }); }
    // Regal links mit Geschirr
    shape(b, box(R.x0 - 20, -8, 470 - R.x0 - 60, 24, 5), "#d58d52", "#6b3a24", 5);
    for (const [x, col] of [[70, "#ff8f7a"], [170, "#ffd45e"], [270, "#7cb8ff"]]) { shape(b, box(x - 34, -82, 68, 72, 14), col, "#3b3a5c", 5); shape(b, ell(x + 44, -46, 16, 20), null, "#3b3a5c", 9); shape(b, ell(x + 44, -46, 16, 20), null, col, 4); b.fillStyle = "rgba(255,255,255,.45)"; b.beginPath(); rr(b, x - 24, -72, 10, 48, 5); b.fill(); }
    // Rückwand unten im Schatten der Tischkante
    b.fillStyle = lin(b, 180, FT, [[0, "rgba(40,100,110,0)"], [1, "rgba(40,100,110,.42)"]]); b.fillRect(R.x0, 180, w, FT - 180);
    tischdecke(b, R, { pitch, fieldLines, front }, himmel === garten);
  },
  mid(c, s) {
    frisch();
    // Katze und Toaster bewegen sich auch in der sparsamen Fassung: dort fehlen sie im ruhenden Hintergrund
    const t = s.calm ? 2 : s.t, leben = !s.still || !!s.st, dampft = !s.lite;
    if (leben) katze(c, wx(470), FT + 6, s.view && s.view.b, t, s.goalT, s.calm, s.zwischen.katze);
    // Müslischale, Milch, Marmelade, Becher und Toaster stehen hinten auf dem Tisch
    blit(c, layer("tisch-schale", -180, 140, 180, FT + 34, b => schale(b, 0)), wx(170));
    if (dampft) {
      blit(c, layer("tisch-milch", -90, 0, 90, FT + 34, b => milch(b, 0)), wx(1010)); blit(c, layer("tisch-glas", -80, 180, 80, FT + 34, b => glas(b, 0)), wx(1160));
      dampf(c, wx(760), 128, t);
      blit(c, layer("tisch-becher", -100, 100, 130, FT + 34, b => becher(b, 0)), wx(760)); if (s.zwischen.becher) { c.save(); c.translate(wx(760), FT + 16); s.zwischen.becher(c); c.restore(); }
    }
    if (leben) toaster(c, wx(1450), t, s.goalT, s.calm);
  },
  lite(c, s) { this.mid(c, { ...s, lite: true }); },
  obs(c, o, q, t) {
    if (o.t === "plat" && !o.block) { // Butterkeks an zwei Fäden
      const x = q.x - o.w / 2, n = Math.round(o.w / 15);
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.beginPath(); for (const d of [18, o.w - 18]) { c.moveTo(x + d, q.y); c.lineTo(x + d, -300); } c.stroke();
      const p = b => { for (let k = 0; k < n; k++) { const a = x + (k + 0.5) * o.w / n; for (const y of [q.y + 5, q.y + o.h - 5]) { b.moveTo(a + 8, y); b.arc(a, y, 8, 0, TAU); } } b.rect(x, q.y + 3, o.w, o.h - 6); };
      c.beginPath(); p(c); c.lineWidth = 7; c.strokeStyle = L3; c.stroke(); c.fillStyle = "#f2c078"; c.fill();
      c.fillStyle = "#b97a3a"; for (let k = 1; k < n - 1; k += 2) { c.beginPath(); c.arc(x + (k + 0.5) * o.w / n, q.y + o.h / 2, 2.6, 0, TAU); c.fill(); }
      return true;
    }
    if (o.t !== "jelly") return false;
    pudding(c, q.x, o.w, o.h, t, o.hitT ?? -9, GELEE); return true;
  },
  air(c, s) { // Staub im Morgenlicht
    const t = s.calm ? 2 : s.t; c.save(); c.globalCompositeOperation = "lighter";
    c.fillStyle = "rgba(255,246,200,.8)"; for (let i = 0; i < 22; i++) { const u = (i * 0.618) % 1, y = 60 + ((i * 0.377 + t * 0.018) % 1) * 520, x = wx(1220) - u * 380 - (y - 40) * 0.75 + Math.sin(t * 0.7 + i) * 16; c.beginPath(); c.arc(x, y, 1.6 + (i % 3) * 0.8, 0, TAU); c.fill(); }
    c.restore();
  },
});
const GELEE = ["#d6ff7a", "#86dd3c", "#3fa52c"];
function tischdecke(b, R, L, sonnig) {
  b.fillStyle = "#8f7fdb"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); L.pitch(b, R, "#8f7fdb", "#8f7fdb", null);
  // Karo: Längsstreifen in Perspektive, Querstreifen werden nach hinten schmaler
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  const kb = (R.y1 - VY) / (G - VY); b.fillStyle = "rgba(255,255,255,.17)";
  for (let i = -20; i < 40; i += 2) { const a = i * W / 20, e = (i + 1) * W / 20; b.beginPath(); b.moveTo(px(a), FT); b.lineTo(px(e), FT); b.lineTo(M + (e - M) * kb, R.y1); b.lineTo(M + (a - M) * kb, R.y1); b.fill(); }
  const ys = [330, 349, 370, 394, 421, 452, 487, 527, 573, 625, 684, 752]; for (let i = 0; i < ys.length - 1; i += 2) b.fillRect(R.x0, ys[i], R.x1 - R.x0, ys[i + 1] - ys[i]);
  b.restore();
  b.fillStyle = lin(b, FT, FT + 130, [[0, "rgba(40,24,110,.42)"], [1, "rgba(40,24,110,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 130);
  // Fensterlicht: vier warme Felder auf dem Tisch
  if (sonnig) { b.fillStyle = "rgba(255,240,170,.24)"; for (const [y0, y1, s0, s1] of [[362, 452, 0, 0.42], [468, 640, 0.5, 1.28]]) for (const k of [0, 1]) { const xa = wx(720) + k * 250, q = s => -s * 250; b.beginPath(); b.moveTo(xa + q(s0), y0); b.lineTo(xa + 225 + q(s0), y0); b.lineTo(xa + 225 + q(s1), y1); b.lineTo(xa + q(s1), y1); b.fill(); } }
  L.fieldLines(b, "rgba(255,255,255,.88)", R);
  const r = rng(31); // Krümel
  for (let i = 0; i < 46; i++) { const x = r(R.x0, R.x1), y = r(FT + 30, R.y1), k = r(1.6, 4); b.fillStyle = "rgba(40,24,100,.3)"; b.beginPath(); b.ellipse(x + 1, y + 2, k * 1.3, k * 0.7, 0, 0, TAU); b.fill(); b.fillStyle = "#f0c27a"; b.beginPath(); b.ellipse(x, y, k * 1.2, k * 0.8, 0, 0, TAU); b.fill(); }
  // Tischkante hinten
  b.fillStyle = "#6e5fc0"; b.fillRect(R.x0, FT - 8, R.x1 - R.x0, 10); b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(R.x0, FT - 9, R.x1 - R.x0, 3);
  L.front(b, R, "", "#2f2370", "", true);
}
const standSchatten = (b, x, w) => { b.fillStyle = "rgba(30,16,90,.35)"; b.beginPath(); b.ellipse(x - 14, FT + 16, w, 13, 0, 0, TAU); b.fill(); };
const L3 = "#3b2f63";
function milch(b, x) {
  const y = FT + 16; standSchatten(b, x, 84);
  shape(b, box(x - 62, y - 236, 124, 236, 5), linX(b, x - 62, x + 62, [[0, "#d7e6fb"], [0.35, "#ffffff"], [1, "#e6effc"]]), L3, 6);
  shape(b, poly([[x - 62, y - 232], [x - 36, y - 300], [x + 36, y - 300], [x + 62, y - 232]]), "#4f9df2", L3, 6); shape(b, box(x - 42, y - 326, 84, 28, 4), "#7fbcff", L3, 6);
  inside(b, box(x - 59, y - 130, 118, 127, 3), () => { b.fillStyle = "#4f9df2"; b.beginPath(); b.moveTo(x - 60, y - 88); b.quadraticCurveTo(x - 30, y - 122, x, y - 92); b.quadraticCurveTo(x + 30, y - 62, x + 60, y - 94); b.lineTo(x + 60, y); b.lineTo(x - 60, y); b.fill(); });
  // Kuhflecken statt Schrift
  b.fillStyle = "#3b2f63"; for (const [dx, dy, r1, r2, a] of [[-26, -190, 22, 15, 0.5], [28, -160, 17, 23, 0.2], [30, -214, 13, 8, 0]]) { b.beginPath(); b.ellipse(x + dx, y + dy, r1, r2, a, 0, TAU); b.fill(); }
}
function glas(b, x) {
  const y = FT + 18; standSchatten(b, x, 62);
  shape(b, box(x - 52, y - 124, 104, 124, 18), "#d92f56", L3, 6); inside(b, box(x - 52, y - 124, 104, 124, 18), () => { b.fillStyle = "rgba(255,150,170,.5)"; b.fillRect(x - 52, y - 124, 104, 26); b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); rr(b, x - 40, y - 108, 12, 82, 6); b.fill(); b.fillStyle = "#a81c41"; for (const [dx, dy] of [[10, -40], [30, -70], [-10, -76], [28, -22]]) { b.beginPath(); b.arc(x + dx, y + dy, 8, 0, TAU); b.fill(); } });
  shape(b, box(x - 58, y - 150, 116, 30, 7), "#fff3d6", L3, 6); b.fillStyle = "#ff8f7a"; for (let k = 0; k < 6; k++) b.fillRect(x - 52 + k * 19, y - 147, 9, 24);
}
function schale(b, x) {
  const y = FT + 18; standSchatten(b, x, 150);
  shape(b, ell(x, y - 128, 168, 34), "#fffdf4", L3, 6);
  const r = rng(5); inside(b, c => { c.rect(x - 200, y - 220, 400, 92); c.ellipse(x, y - 128, 164, 30, 0, 0, TAU); }, () => { for (let i = 0; i < 26; i++) { const a = r(0, TAU), d = Math.sqrt(r()); const cx = x + Math.cos(a) * d * 136, cy = y - 142 + Math.sin(a) * d * 20 - (1 - d) * 26, col = ["#ff8f3d", "#ff5f86", "#ffd23f", "#8fd35a"][i % 4]; shape(b, ell(cx, cy, 20, 15, r(-0.6, 0.6)), col, L3, 4); shape(b, ell(cx, cy, 6, 4), "#fff8e4", L3, 3); } });
  const p = c => { c.moveTo(x - 168, y - 128); c.quadraticCurveTo(x - 150, y - 10, x - 62, y); c.lineTo(x + 62, y); c.quadraticCurveTo(x + 150, y - 10, x + 168, y - 128); c.quadraticCurveTo(x, y - 74, x - 168, y - 128); c.closePath(); };
  shape(b, p, linX(b, x - 168, x + 168, [[0, "#1f9fa8"], [0.35, "#3fc9cc"], [1, "#168791"]]), L3, 6); inside(b, p, () => { b.fillStyle = "#fff8e4"; for (let k = -4; k < 5; k++) { b.beginPath(); b.arc(x + k * 40, y - 60 - Math.abs(k) * 5, 9, 0, TAU); b.fill(); } b.fillStyle = "rgba(255,255,255,.28)"; b.beginPath(); b.ellipse(x - 104, y - 74, 12, 36, 0.4, 0, TAU); b.fill(); });
}
function becher(b, x) {
  const y = FT + 16; standSchatten(b, x, 78);
  shape(b, ell(x + 76, y - 72, 30, 36), null, L3, 25); shape(b, ell(x + 76, y - 72, 30, 36), null, "#ffcf4a", 13);
  shape(b, box(x - 70, y - 146, 140, 146, 20), linX(b, x - 70, x + 70, [[0, "#f2a92a"], [0.3, "#ffd65c"], [1, "#f5b433"]]), L3, 6); shape(b, ell(x, y - 146, 70, 17), "#fff0c2", L3, 6); shape(b, ell(x, y - 143, 56, 11), "#6b3a24", null);
  b.fillStyle = "#fff8e4"; b.beginPath(); b.moveTo(x, y - 40); b.bezierCurveTo(x - 60, y - 82, x - 26, y - 116, x, y - 88); b.bezierCurveTo(x + 26, y - 116, x + 60, y - 82, x, y - 40); b.fill();
}
function dampf(c, x, y, t) { c.lineCap = "round"; for (const k of [-1, 0, 1]) { const ph = (t * 0.32 + k * 0.33 + 1) % 1; c.globalAlpha = 0.75 * Math.sin(ph * Math.PI); c.strokeStyle = "#fff"; c.lineWidth = 11 - ph * 5; const yy = y + 56 - ph * 110; c.beginPath(); c.moveTo(x + k * 26, yy + 44); c.bezierCurveTo(x + k * 26 + 20, yy + 26, x + k * 26 - 20, yy + 12, x + k * 26 + 4, yy - 8); c.stroke(); } c.globalAlpha = 1; }
function toaster(c, x, t, g, calm) {
  const y = FT + 18, fliegt = g < 2.8 && !calm, pop = fliegt ? Math.sin(clamp(g / 2.8, 0, 1) * Math.PI) : 0, rot = fliegt ? g / 2.8 * TAU : 0, idle = calm ? 0 : Math.max(0, Math.sin(t * 0.9)) ** 8 * 16;
  for (const d of [-1, 1]) { c.save(); c.translate(x + d * (44 + pop * 60), y - 158 - pop * 250 - idle); c.rotate(d * rot); blit(c, layer("tisch-toast", -50, -56, 50, 60, b => { const p = q => { q.moveTo(-36, 48); q.lineTo(-36, -8); q.bezierCurveTo(-58, -48, -20, -50, 0, -46); q.bezierCurveTo(20, -50, 58, -48, 36, -8); q.lineTo(36, 48); q.closePath(); }; shape(b, p, "#c97a35", L3, 6); b.save(); b.scale(0.78, 0.78); shape(b, p, "#ffd894", null); b.restore(); })); c.restore(); }
  blit(c, layer("tisch-toaster", -190, y - 190, 190, y + 20, b => toasterBild(b, 0, y)), x);
}
function toasterBild(b, x, y) {
  standSchatten(b, x, 160);
  shape(b, box(x - 176, y - 88, 26, 34, 6), "#3b2f63", L3, 5);
  shape(b, box(x - 152, y - 158, 304, 150, 46), lin(b, y - 158, y, [[0, "#ff8b78"], [0.4, "#f0523f"], [1, "#b92c2f"]]), L3, 6);
  b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); rr(b, x - 118, y - 144, 190, 13, 6); b.fill();
  b.fillStyle = "rgba(40,10,40,.75)"; for (const d of [-1, 1]) { b.beginPath(); rr(b, x + d * 62 - 50, y - 164, 100, 13, 6); b.fill(); }
  // freundliches Gesicht aus zwei Reglern und einer Leiste
  for (const d of [-1, 1]) { shape(b, ell(x + d * 58, y - 86, 19), "#fff6e2", L3, 5); shape(b, ell(x + d * 58 - 5, y - 84, 7), L3, null); }
  b.beginPath(); b.arc(x, y - 78, 26, 0.35, Math.PI - 0.35); b.lineWidth = 6; b.strokeStyle = L3; b.stroke();
  shape(b, box(x - 120, y - 14, 44, 16, 4), "#3b2f63", L3, 4); shape(b, box(x + 76, y - 14, 44, 16, 4), "#3b2f63", L3, 4);
}
/** Katze: Kopf und Pfoten über der Tischkante, Pupillen folgen dem Ball, bei Toren springt sie hoch */
function katze(c, x, y, ball, t, g, calm, zier) {
  const bx = ball ? ball.x : M, by = ball ? ball.y : 400, schreck = g < 3, up = schreck && !calm ? Math.sin(clamp(g / 3, 0, 1) * Math.PI) ** 0.4 : 0, hy = y - 98 - up * 66 + Math.sin(t * 1.6) * 3, look = clamp((bx - x) / 700, -1, 1), tilt = look * 0.07;
  const ks = layer("tisch-katze", -170, -190, 170, 150, b => {
    for (const d of [-1, 1]) { shape(b, poly([[d * 128, -40], [d * 122, -168], [d * 34, -104]]), "#f0913c", "#5b2c22", 7); shape(b, poly([[d * 108, -72], [d * 106, -136], [d * 58, -102]]), "#ffb7a6", null); }
    const head = q => { q.ellipse(0, 0, 146, 116, 0, 0, TAU); }; shape(b, head, "#f7a24a", "#5b2c22", 7);
    inside(b, head, () => { b.fillStyle = "#d9722c"; for (const [dx, w] of [[-34, 14], [0, 18], [34, 14]]) { b.beginPath(); rr(b, dx - w / 2, -124, w, 66, 8); b.fill(); } for (const d of [-1, 1]) for (const dy of [-4, 26]) { b.beginPath(); rr(b, d > 0 ? 108 : -160, dy, 52, 13, 6); b.fill(); } b.fillStyle = "#fff1dc"; b.beginPath(); b.ellipse(-30, 58, 46, 36, 0, 0, TAU); b.ellipse(30, 58, 46, 36, 0, 0, TAU); b.fill(); });
    shape(b, poly([[-15, 24], [15, 24], [0, 42]]), "#ff7f8f", "#5b2c22", 5);
    b.strokeStyle = "#5b2c22"; b.lineWidth = 4; for (const d of [-1, 1]) for (const k of [-1, 0, 1]) { b.beginPath(); b.moveTo(d * 74, 48 + k * 13); b.lineTo(d * 160, 42 + k * 24); b.stroke(); }
  });
  c.save(); c.beginPath(); c.rect(x - 260, -400, 520, y + 392); c.clip();
  // Schwanz
  c.lineCap = "round"; const sw = Math.sin(t * 2.2) * 22; for (const [w, col] of [[42, "#5b2c22"], [30, "#f0913c"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - 176, y + 30); c.bezierCurveTo(x - 210, y - 110, x - 150 + sw, y - 150, x - 196 + sw, y - 214); c.stroke(); }
  shape(c, ell(x, y + 40 - up * 40, 128, 118), "#f0913c", "#5b2c22", 7);
  c.translate(x, hy); c.rotate(tilt); blit(c, ks);
  // Augen
  const wide = schreck, blink = !calm && !wide && Math.sin(t * 0.8) > 0.992;
  for (const d of [-1, 1]) {
    if (blink) { c.beginPath(); c.moveTo(d * 58 - 26, -10); c.lineTo(d * 58 + 26, -10); c.lineWidth = 7; c.strokeStyle = "#5b2c22"; c.stroke(); continue; }
    shape(c, ell(d * 58, -12, 34, wide ? 40 : 33), "#e9ff9e", "#5b2c22", 6);
    const pxx = d * 58 + look * 15, pyy = -12 + clamp((by - 250) / 300, -1, 1) * 9; shape(c, ell(pxx, pyy, wide ? 21 : 11, wide ? 26 : 25), "#1d1430", null); shape(c, ell(pxx - 5, pyy - 9, 5), "#fff", null);
  }
  c.lineWidth = 5; c.strokeStyle = "#5b2c22"; if (wide) shape(c, ell(0, 64, 15, 20), "#8c2f3f", "#5b2c22", 5); else { c.beginPath(); c.moveTo(0, 42); c.quadraticCurveTo(-4, 62, -26, 58); c.moveTo(0, 42); c.quadraticCurveTo(4, 62, 26, 58); c.stroke(); }
  zier?.(c); c.restore();
  // Pfoten auf dem Tisch
  for (const d of [-1, 1]) { const lift = up * 44 + (d > 0 ? Math.max(0, Math.sin(t * 1.1)) ** 12 * 16 : 0); shape(c, box(x + d * 104 - 38, y - 26 - lift, 76, 48, 23), "#fff1dc", "#5b2c22", 6); c.lineWidth = 4; c.strokeStyle = "#5b2c22"; for (const k of [-11, 11]) { c.beginPath(); c.moveTo(x + d * 104 + k, y + 18 - lift); c.lineTo(x + d * 104 + k, y + 3 - lift); c.stroke(); } }
}
/** Wackelpudding: gestufte Gelatine, wackelt nach einem Treffer aus */
function pudding(c, x, w, h, t, hitT, [hell, mitte, tief]) {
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

// ---------- 3. Dschungeltempel: Pendelstein ----------
// Ein Steingesicht schwingt an einer Kette über das Feld und räumt ab, was in seiner Bahn liegt: erst schauen, dann
// springen. Beim Anstoß hängt es ganz außen. Bei Toren glühen die Runen, und Papageien fliegen auf.
/** Himmel im Morgendunst; bg nimmt auch einen anderen (stimmung.js) */
function dschungelhimmel(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#0e5a5c"], [0.45, "#2f9a83"], [0.8, "#a9dfa6"], [1, "#e4f4b8"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  glow(b, M, 60, 620, "244,255,196", 0.8);
}
const tempel = ({ pitch, fieldLines, front }) => ({
  bg(b, R, himmel = dschungelhimmel) {
    frisch();
    himmel(b, R);
    // Ferne Baumkronen und Berge
    for (const [base, col, a, f, h0] of [[270, "#7cc7a0", 26, 0.012, 180], [300, "#55ab8c", 30, 0.017, 130]]) { b.fillStyle = col; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 8) b.lineTo(x, base - h0 + Math.abs(Math.sin(x * f)) * -a + Math.abs(x - M) * -0.06 + Math.sin(x * 0.05) * 5); b.lineTo(R.x1, FT); b.fill(); }
    pyramide(b);
    // Felswände links und rechts, aus denen die Wasserfälle kommen
    for (const d of [-1, 1]) fels(b, d);
    boden(b, R, { pitch, fieldLines, front });
    // Blätterrahmen vorn, nur in den Ecken
    for (const d of [-1, 1]) for (const [dx, dy, l, a, col] of [[840, 100, 150, -1.0, "#0c3b32"], [900, 74, 170, -1.4, "#114d3d"], [790, 116, 120, -0.72, "#0f4537"]]) blatt(b, M + d * wx(dx), G + dy, l, d > 0 ? Math.PI - a : a, col, "#06251f");
  },
  mid(c, s) {
    frisch();
    const { x0, x1, y0, calm, goalT: g } = s, t = calm ? 2 : s.t;
    for (const d of [-1, 1]) wasserfall(c, M + d * 560, 26, FT - 8, 92, t);
    runen(c, t, g, s.goalI);
    papageien(c, t, calm ? 9 : g, x0, x1);
    // Baumstämme und Blätter vor den Felsen, Ranken wiegen sich
    for (const d of [-1, 1]) blit(c, layer("tempel-baum" + d, M + d * 780 - 262, -340, M + d * 780 + 262, FT + 26, b => stamm(b, d)));
    for (const [x, len, ph] of [[250, 190, 0], [335, 120, 1.3], [W - 262, 170, 2.1], [W - 350, 130, 0.6]]) ranke(c, x, y0 - 20, len + 200, Math.sin(t * 0.9 + ph) * 16);
  },
  lite(c, s) { if (s.goalT < JUBEL) { frisch(); runen(c, s.t, s.goalT, s.goalI); if (!s.calm) papageien(c, s.t, s.goalT, s.x0, s.x1); } },
  obs(c, o, q, t, el, s) {
    if (o.t === "plat" && o.block) { // Steinblock mit Moos und Rune
      const x = q.x - o.w / 2, y = q.y, h = G - y;
      shape(c, box(x, y, o.w, h + 4, 7), lin(c, y, G, [[0, "#c3c79a"], [1, "#7d8a68"]]), INK, 4);
      c.fillStyle = "rgba(255,255,220,.4)"; c.fillRect(x + 6, y + 5, o.w - 12, 5);
      c.fillStyle = "#5fa562"; for (const [u, w] of [[0.2, 15], [0.52, 20], [0.85, 12]]) { c.beginPath(); c.ellipse(x + o.w * u, y + 2, w, 5, 0, 0, TAU); c.fill(); }
      c.strokeStyle = "rgba(50,66,48,.75)"; c.lineWidth = 5; c.strokeRect(q.x - 10, y + h * 0.36, 20, 20);
      return true;
    }
    if (o.t !== "pend") return false;
    // Lage aus dem Bild (auch in der Wiederholung), Schwung aus der Spielzeit
    const L = o.len, py = o.low - L, a = Math.atan2(q.x - o.cx, q.y - py), v = o.hold || s.calm ? 0 : clamp(pendSwing(o, el).da / 0.6, -1, 1), k = o.r / 58, A = o.amp;
    c.strokeStyle = "rgba(255,248,200,.42)"; c.lineWidth = 4; c.setLineDash([4, 18]); c.beginPath(); c.arc(o.cx, py, L, Math.PI / 2 - A, Math.PI / 2 + A); c.stroke(); c.setLineDash([]);
    c.fillStyle = "rgba(10,24,20,.3)"; c.beginPath(); c.ellipse(q.x, G + 2, o.r * 0.86, 9, 0, 0, TAU); c.fill();
    c.save(); c.translate(o.cx, py); c.rotate(-a);
    blit(c, layer("tempel-kette" + L, -16, 0, 16, L, b => { for (let y = L - 82; y > -30; y -= 27) { shape(b, box(-7, y, 14, 32, 7), null, INK, 10); shape(b, box(-7, y, 14, 32, 7), null, Math.round((L - y) / 27) % 2 ? "#c79a4b" : "#e6c374", 4.5); } }));
    c.restore();
    // Bewegungsbögen hinter dem Stein
    if (Math.abs(v) > 0.35) { const d = Math.sign(v), a0 = Math.PI / 2 - a + d * o.r * 1.05 / L; for (const [r, l] of [[-0.6, 0.7], [0, 1], [0.6, 0.7]]) { const e = a0 + d * l * o.r / L; c.strokeStyle = `rgba(255,255,255,${0.6 * Math.abs(v)})`; c.lineWidth = 6 * k; c.beginPath(); c.arc(o.cx, py, L + r * o.r, Math.min(a0, e), Math.max(a0, e)); c.stroke(); } }
    c.save(); c.translate(q.x, q.y); c.rotate(-a); c.scale(k, k);
    blit(c, layer("tempel-stein", -70, -78, 70, 70, steingesicht));
    const hit = clamp(1 - (t - (o.hitT ?? -9)) / 0.3, 0, 1), gl = Math.max(s.goalT < 2 ? 1 - s.goalT / 2 : 0, hit); if (gl > 0) { c.globalCompositeOperation = "lighter"; glow(c, 0, -4, 74, "255,214,90", 0.7 * gl); } c.restore();
    return true;
  },
  air(c, s) { // Glühwürmchen, Pollen
    const t = s.calm ? 2 : s.t; for (let i = 0; i < 26; i++) { const x = ((i * 0.618) % 1) * W + Math.sin(t * 0.5 + i * 1.7) * 44, y = -120 + ((i * 0.377) % 1) * 430 + Math.sin(t * 0.8 + i) * 24, a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2.3)); c.fillStyle = `rgba(236,255,140,${a * 0.25})`; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.fillStyle = `rgba(252,255,206,${a})`; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
  },
});
function pyramide(b) {
  const y0 = FT - 6, steps = 6, line = "#3f6b58";
  for (let i = 0; i < steps; i++) { const w = 660 - i * 96, h = 47, y = y0 - i * h; shape(b, poly([[M - w / 2, y], [M - w / 2 + 14, y - h], [M + w / 2 - 14, y - h], [M + w / 2, y]]), linX(b, M - w / 2, M + w / 2, [[0, "#6d9a78"], [0.5, "#b9c78f"], [1, "#7fa77c"]]), line, 4); b.fillStyle = "rgba(255,255,220,.3)"; b.fillRect(M - w / 2 + 16, y - h + 2, w - 32, 6); b.fillStyle = "rgba(40,90,72,.24)"; for (let x = M - w / 2 + 30 + (i % 2) * 26; x < M + w / 2 - 20; x += 58) b.fillRect(x, y - h + 10, 3, h - 12); }
  // Treppe und Tempelhaus
  shape(b, poly([[M - 62, y0], [M - 34, y0 - 6 * 47], [M + 34, y0 - 6 * 47], [M + 62, y0]]), "#cdd6a0", line, 4); b.fillStyle = "rgba(50,96,76,.4)"; for (let k = 1; k < 22; k++) { const y = y0 - k * 12.8, ww = 60 - k * 1.25; b.fillRect(M - ww, y, ww * 2, 4); }
  const ty = y0 - 6 * 47; shape(b, box(M - 84, ty - 84, 168, 84, 4), "#a9bd88", line, 4); shape(b, box(M - 102, ty - 108, 204, 28, 6), "#c4d09a", line, 4); shape(b, box(M - 25, ty - 58, 50, 58, 6), "#24483f", line, 4);
  // Moos
  const r = rng(9); b.fillStyle = "#5fa562"; for (let i = 0; i < 24; i++) { const k = Math.floor(r(0, 6)), w = 640 - k * 96; b.beginPath(); b.ellipse(M + r(-w / 2, w / 2), y0 - k * 47 - 45, r(12, 32), r(4, 9), 0, 0, TAU); b.fill(); }
}
function fels(b, d) {
  const x = M + d * 560, p = c => { c.moveTo(x - 190, FT); c.lineTo(x - 168, 120); c.lineTo(x - 118, 40); c.lineTo(x - 54, 18); c.lineTo(x + 62, 20); c.lineTo(x + 128, 52); c.lineTo(x + 176, 132); c.lineTo(x + 200, FT); c.closePath(); };
  shape(b, p, lin(b, 20, FT, [[0, "#5a8a74"], [1, "#2f5e55"]]), "#1f463f", 5);
  inside(b, p, () => { b.fillStyle = "rgba(210,240,190,.22)"; b.beginPath(); b.moveTo(x - d * 60, 10); b.lineTo(x - d * 190, 140); b.lineTo(x - d * 160, FT); b.lineTo(x - d * 90, FT); b.fill(); b.strokeStyle = "rgba(20,56,50,.4)"; b.lineWidth = 5; for (const [dx, dy] of [[-120, 130], [-96, 214], [92, 116], [112, 226]]) { b.beginPath(); b.moveTo(x + dx - 34, dy); b.lineTo(x + dx, dy + 12); b.lineTo(x + dx + 28, dy - 4); b.stroke(); } });
  b.fillStyle = "#58ab5c"; b.strokeStyle = "#1f463f"; b.lineWidth = 4; b.beginPath(); b.moveTo(x - 178, 134); for (const [dx, dy] of [[-150, 60], [-90, 14], [-20, 2], [50, 4], [120, 30], [182, 134]]) b.quadraticCurveTo(x + dx - 22, dy - 22, x + dx, dy + 14); b.quadraticCurveTo(x + 120, 70, x + 64, 36); b.lineTo(x - 56, 34); b.quadraticCurveTo(x - 130, 70, x - 178, 134); b.fill(); b.stroke();
}
function wasserfall(c, x, y0, y1, w, t) {
  // Wasser als senkrecht laufende, vorgezeichnete Bahn
  const H2 = 340, l = layer("tempel-wasser", -w / 2, -2, w / 2, H2 + 2, b => { b.fillStyle = linX(b, -w / 2, w / 2, [[0, "#6fd0dc"], [0.5, "#c7f6f4"], [1, "#6fd0dc"]]); b.fillRect(-w / 2, -5, w, H2 + 10); const r = rng(3); for (let i = 0; i < 26; i++) { const xx = r(-w / 2 + 5, w / 2 - 5), yy = r(0, H2), h = r(40, 120); b.fillStyle = i % 3 ? "rgba(255,255,255,.75)" : "rgba(58,160,184,.6)"; for (const o of [0, -H2, H2]) { b.beginPath(); rr(b, xx - 2.5, yy + o, 5, h, 3); b.fill(); } } });
  c.save(); c.beginPath(); c.rect(x - w / 2, y0, w, y1 - y0); c.clip(); const off = (t * 420) % H2; blit(c, l, x, y0 + off - H2); blit(c, l, x, y0 + off); c.restore();
  c.strokeStyle = "#1f463f"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - w / 2, y0 + 4); c.lineTo(x - w / 2, y1); c.moveTo(x + w / 2, y0 + 4); c.lineTo(x + w / 2, y1); c.stroke();
  for (let k = 0; k < 7; k++) { const ph = (t * 1.1 + k / 7) % 1; c.fillStyle = `rgba(255,255,255,${0.85 * (1 - ph)})`; c.beginPath(); c.arc(x + Math.sin(k * 2.4) * w * 0.62, y1 + 4 - ph * 34, 14 + ph * 20, 0, TAU); c.fill(); }
}
function runen(c, t, g, i) {
  const on = g < 3 ? 1 - g / 3 : 0, a = Math.max(on, 0.7 + 0.3 * Math.sin(t * 1.6)), col = on ? (i ? "34,211,238" : "255,107,26") : "255,226,110";
  glow(c, M, FT - 6 - 6 * 47 - 24, 60 + on * 190, col, a);
  c.fillStyle = `rgba(${col},${a})`; for (const [dx, k] of [[-190, 0], [190, 0], [-146, 2], [146, 2], [-100, 4], [100, 4]]) { const y = FT - 6 - k * 47 - 22; c.beginPath(); rr(c, M + dx - 13, y - 13, 26, 26, 5); c.rect(M + dx + 5, y - 5, -10, 10); c.fill("evenodd"); }
}
function papageien(c, t, g, x0, x1) {
  const fly = g < 3.2; for (let i = 0; i < (fly ? 6 : 2); i++) {
    const sp = fly ? 210 : 120, x = fly ? M - 300 + i * 120 + (i % 2 ? 1 : -1) * g * sp : x0 - 100 + ((t * sp + i * 1100) % (x1 - x0 + 200)), y = (fly ? 190 - g * 95 : -20) + i * 26 + Math.sin(t * 2 + i) * 14, d = fly && !(i % 2) ? -1 : 1, f = Math.sin(t * 14 + i) * 26, col = ["#ff4f4a", "#ffc531", "#2f9bff"][i % 3];
    c.save(); c.translate(x, y); c.scale(d, 1); shape(c, poly([[-16, 0], [-52, 8], [-18, 12]]), shade(col, -0.2), INK, 3); shape(c, ell(0, 2, 20, 12, -0.15), col, INK, 3); shape(c, ell(17, -7, 10), col, INK, 3); shape(c, poly([[25, -11], [37, -4], [25, -2]]), "#ffe9a8", INK, 3); shape(c, poly([[-12, -2], [2, -4 - f], [12, -2]]), shade(col, 0.28), INK, 3); c.restore();
  }
}
function stamm(b, d) {
  const x = M + d * 820, p = c => { c.moveTo(x - 58, FT + 14); c.quadraticCurveTo(x - 34, 180, x - 44, -340); c.lineTo(x + 60, -340); c.quadraticCurveTo(x + 36, 160, x + 76, FT + 14); c.closePath(); };
  shape(b, p, linX(b, x - 60, x + 70, d < 0 ? [[0, "#3a2c2a"], [1, "#7a5a41"]] : [[0, "#7a5a41"], [1, "#3a2c2a"]]), "#231a20", 6);
  b.strokeStyle = "rgba(35,26,32,.45)"; b.lineWidth = 5; for (const dx of [-18, 14]) { b.beginPath(); b.moveTo(x + dx, FT); b.quadraticCurveTo(x + dx + 12, 100, x + dx, -330); b.stroke(); }
  inside(b, p, () => { b.fillStyle = "#4f9d55"; for (const [dx, dy, r] of [[-34, 260, 28], [44, 170, 24], [-30, 60, 26]]) { b.beginPath(); b.ellipse(x + dx, dy, r, r * 0.5, 0, 0, TAU); b.fill(); } });
  // Laubdach
  for (const [dx, dy, l, a, col] of [[0, -250, 210, 0.5, "#1c6b4c"], [0, -262, 240, 0.12, "#237a55"], [0, -230, 200, 0.95, "#175c43"], [0, -260, 210, 2.6, "#1c6b4c"], [0, -240, 180, 2.1, "#237a55"]]) blatt(b, x + dx, dy, l, d > 0 ? Math.PI - a : a, col, "#0c3b32");
  // Farne am Fuß
  for (const [dx, l, a, col] of [[-70, 110, -2.2, "#2c8a57"], [-50, 124, -1.75, "#37a064"], [40, 118, -1.3, "#37a064"], [64, 104, -0.85, "#2c8a57"]]) blatt(b, x + dx, FT + 18, l, a, col, "#0f4537");
}
function blatt(b, x, y, l, a, col, line) {
  b.save(); b.translate(x, y); b.rotate(a); shape(b, c => { c.moveTo(0, 0); c.quadraticCurveTo(l * 0.34, -l * 0.3, l, 0); c.quadraticCurveTo(l * 0.34, l * 0.3, 0, 0); c.closePath(); }, col, line, 4);
  b.strokeStyle = "rgba(220,255,190,.3)"; b.lineWidth = 3; b.beginPath(); b.moveTo(l * 0.06, 0); b.lineTo(l * 0.9, 0); for (const k of [0.25, 0.42, 0.6]) { b.moveTo(l * k, 0); b.lineTo(l * (k + 0.12), -l * 0.1); b.moveTo(l * k, 0); b.lineTo(l * (k + 0.12), l * 0.1); } b.stroke(); b.restore();
}
function ranke(c, x, y, l, sw) {
  c.lineCap = "round"; const p = () => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sw * 0.2, y + l * 0.6, x + sw, y + l); }; p(); c.lineWidth = 9; c.strokeStyle = "#0f4537"; c.stroke(); p(); c.lineWidth = 4; c.strokeStyle = "#4bb069"; c.stroke();
  for (let k = 1; k < 8; k++) { const u = k / 7.5, xx = x + sw * u * u, yy = y + l * u, d = k % 2 ? 1 : -1; shape(c, ell(xx + d * 11, yy, 12, 6.5, d * 0.5), "#37a064", "#0f4537", 3); }
}
function steingesicht(b) {
  shape(b, ell(0, 0, 58), lin(b, -58, 58, [[0, "#d9cfa6"], [1, "#8b8a6c"]]), INK, 6); shape(b, ell(0, 0, 46), null, "rgba(60,60,50,.55)", 4);
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; b.fillStyle = "#6d6c55"; b.beginPath(); b.arc(Math.cos(a) * 52, Math.sin(a) * 52, 3.4, 0, TAU); b.fill(); }
  shape(b, box(-13, -76, 26, 24, 8), "#c79a4b", INK, 5);
  for (const d of [-1, 1]) { shape(b, poly([[d * 8, -10], [d * 35, -20], [d * 33, -1], [d * 12, 2]]), "#2b2a24", INK, 3); b.fillStyle = "#ffcf3a"; b.beginPath(); b.arc(d * 22, -7, 5, 0, TAU); b.fill(); }
  shape(b, poly([[-7, 2], [7, 2], [11, 16], [-11, 16]]), "#a7a283", INK, 3); shape(b, box(-27, 21, 54, 16, 5), "#2b2a24", INK, 3); b.fillStyle = "#f3ecc9"; for (const x of [-21, -8, 5, 17]) b.fillRect(x - 3, 23, 8, 6);
  b.fillStyle = "rgba(255,255,255,.4)"; b.beginPath(); b.ellipse(-26, -34, 14, 6, -0.7, 0, TAU); b.fill(); b.fillStyle = "#5fa562"; b.beginPath(); b.ellipse(26, 46, 18, 6, -0.7, 0, TAU); b.fill();
}
function boden(b, R, L) {
  b.fillStyle = "#7d9268"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); L.pitch(b, R, "#7d9268", "#7d9268", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Platten im Verband, Fugen mit Moos
  const ys = [330, 352, 380, 415, 459, 514, 583, 668, 770], r = rng(77);
  for (let i = 0; i < ys.length - 1; i++) for (let k = -4; k < 15; k++) {
    const u = (k + (i % 2) * 0.5) * W / 10, v = u + W / 10, a = ys[i], e = ys[i + 1]; b.beginPath(); b.moveTo(at(u, a), a); b.lineTo(at(v, a), a); b.lineTo(at(v, e), e); b.lineTo(at(u, e), e); b.closePath();
    const q = r(); b.fillStyle = q < 0.28 ? "rgba(255,255,220,.13)" : q < 0.55 ? "rgba(40,70,50,.13)" : "rgba(0,0,0,0)"; b.fill(); b.strokeStyle = "rgba(40,66,48,.6)"; b.lineWidth = 2 + i * 0.4; b.stroke();
    if (q > 0.8) { b.fillStyle = "rgba(88,160,84,.6)"; b.beginPath(); b.ellipse(at(u, e), e, r(16, 46), r(3, 7), 0, 0, TAU); b.fill(); }
  }
  b.restore();
  b.fillStyle = lin(b, FT, FT + 110, [[0, "rgba(10,50,44,.5)"], [1, "rgba(10,50,44,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 110);
  b.save(); b.globalCompositeOperation = "lighter"; glow(b, M, 520, 620, "255,246,170", 0.2, 0.3); b.restore();
  L.fieldLines(b, "rgba(255,252,226,.92)", R);
  b.fillStyle = "#3f7a4c"; b.fillRect(R.x0, FT - 8, R.x1 - R.x0, 10); for (let x = R.x0; x < R.x1; x += 13) { b.beginPath(); b.moveTo(x, FT + 1); b.lineTo(x + 5, FT - 18 - (x * 7 % 11)); b.lineTo(x + 11, FT + 1); b.fill(); }
  L.front(b, R, "", "#123a2f", "", true);
}

/** Zeichenhilfen aus render.js hinein, Arenen heraus */
export const makeArenaWelten = kit => ({ zug: zug(kit), tisch: tisch(kit), tempel: tempel(kit) });
/** Farben für Plattformen und Blöcke (render.js zeichnet sie) */
export const WELTEN_STYLE = {
  zug: { plat: "#c8472f", edge: "#f2b21c", block: "#338791", bump: "#f2b21c" },
  tisch: { plat: "#d58d52", edge: "#fff3d6", block: "#ff8f7a", bump: "#86dd3c" },
  tempel: { plat: "#8b8a6c", edge: "#5fa562", block: "#9aa07a", bump: "#d9cfa6" },
};
