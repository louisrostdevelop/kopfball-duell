// Güterzug: Man spielt auf einem Wagendach in voller Fahrt durch die Wüste. Windsäcke, Rauch, Landschaft und Luftstreifen
// zeigen dieselbe Richtung wie der Wind im Spiel (layouts.js), das Signal kündigt den Wechsel an. Ohne Wind (Hindernisse
// aus) fährt der Zug gemächlich in eine Richtung. Beim Tor pfeift die Lok. Die Windsäcke zeigen die Spielregel: Sie fehlen
// im ruhenden Hintergrund (s.still ohne Spielstand) und kommen je Bild dazu.
import { bauschwolke, blit, bodenX, box, clamp, ell, FT, G, glow, hintenX, INK, inside, JUBEL, layer, lin, poly, rng, shape, TAU, tiefe, tile, W, windAt, windWarn } from "../../zeichnen.js";

let M = W / 2;                                      // Feldmitte; folgt der Feldgröße (frisch)
const frisch = () => { M = W / 2; };

const BRISE = 0.3;
/** Wind jetzt (w > 0 nach rechts), gefahrene Strecke (die Landschaft zieht mit dem Wind) und ob er gleich dreht */
function fahrt(s) {
  const o = s.st && s.st.obs && s.st.obs.find(x => x.t === "wind"), t = s.el;
  if (!o) return { o, w: s.still && s.st ? -1 : BRISE, weg: s.calm ? 0 : -s.t * BRISE, warn: false };
  const n = Math.floor(t / o.per), p = t - n * o.per, voll = o.per - 0.8, q = p < 0.8 ? p * p / 1.6 : p > voll ? voll - (o.per - p) ** 2 / 1.6 : p - 0.4;
  return { o, w: windAt(o, t), weg: s.calm ? 0 : -o.dir * (n % 2 ? voll - q : q), warn: windWarn(o, t) };
}
/** Windsäcke an beiden Wagenenden, Signal kündigt den Richtungswechsel an */
function saecke(c, s) { const { w, warn } = fahrt(s); for (const x of [W * 0.2, W * 0.8]) windsack(c, x, FT - 4, w, s.calm ? 0 : s.t, warn, s.calm); }
/** Beim Tor pfeift die Lok: Dampfstoß aus dem Kessel */
function pfiff(c, t, w, g) {
  const x = M - 271, k = clamp(g / 0.25, 0, 1) * clamp((2.2 - g) / 0.6, 0, 1); if (k <= 0) return;
  for (let n = 0; n < 7; n++) { const ph = (g * 1.7 + n / 7) % 1; c.fillStyle = `rgba(255,255,255,${0.95 * k * (1 - ph)})`; c.beginPath(); c.arc(x + 505 + w * ph * 60 + Math.sin(n * 2.2) * 16 * ph, 224 - ph * 120, 8 + ph * 26, 0, TAU); c.fill(); }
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

export default ({ pitch, fieldLines, front }) => ({
  fahrt,   // für wetter.js: was dort weht, folgt demselben Wind
  bg(b, R) {
    frisch();
    if (R.himmel) R.himmel(b, R); else {
      b.fillStyle = lin(b, R.y0, FT, [[0, "#1693b8"], [0.42, "#4cc6cf"], [0.72, "#bfe9cf"], [1, "#ffe9b0"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
      glow(b, W * 0.74, 70, 420, "255,244,190", 0.75); b.fillStyle = "#fffbe0"; b.beginPath(); b.arc(W * 0.74, 70, 54, 0, TAU); b.fill();
    }
    b.fillStyle = "#e8b26a"; b.fillRect(R.x0, 236, R.x1 - R.x0, FT - 236);
    // Wagendach: genietete Platten in Perspektive
    b.fillStyle = "#30808a"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); pitch(b, R, "#338791", "#2e7b85", null);
    b.strokeStyle = "rgba(8,34,44,.55)"; b.lineWidth = 4;
    for (let i = -4; i <= 20; i += 2) { const x = i * W / 16; b.beginPath(); b.moveTo(hintenX(x), FT); b.lineTo(M + (x - M) * 1.05, R.y1); b.stroke(); }
    b.fillStyle = "rgba(190,240,235,.30)";
    for (let i = -4; i <= 20; i += 2) for (let k = 0; k < 9; k++) { const y = FT + 14 + k * k * 4.1 + k * 6, s = tiefe(y); for (const dx of [-11, 11]) { b.beginPath(); b.ellipse(bodenX(i * W / 16 + dx, y), y, 3.4 * s, 2 * s, 0, 0, TAU); b.fill(); } }
    const r = rng(7); // Schrammen und Rost, gebündelt an den Plattenrändern
    for (let i = 0; i < 9; i++) { const x = Math.round(r(-2, 9)) * W / 8 + r(-26, 26), y = r(FT + 20, G + 50); b.fillStyle = "rgba(196,104,54,.28)"; b.beginPath(); b.ellipse(bodenX(x, y), y, r(10, 34), r(2, 6), 0, 0, TAU); b.fill(); }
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
    if (!s.ohne?.includes("wolken")) tile(c, layer("zug-wolken", 0, -230, 1500, -20, b => { for (const [x, y, k] of [[210, -120, 1.2], [760, -60, 0.9], [1190, -150, 1.4]]) bauschwolke(b, x, y, k); }), t * 9 + weg * 14, x0, x1);
    tile(c, layer("zug-fern", 0, 20, 1600, 262, b => { tafel(b, 260, 250, 300, 130, "#d98b6a", "#c97459"); tafel(b, 720, 250, 190, 80, "#dd9673", "#cd7e60"); tafel(b, 1210, 250, 380, 158, "#d58463", "#c46d53"); }), weg * 46, x0, x1);
    tile(c, layer("zug-mitte", 0, -20, 1900, 302, b => {
      tafel(b, 330, 296, 240, 214, "#c2553a", "#9c3d2d", true); bogen(b, 940, 296); tafel(b, 1480, 296, 330, 168, "#bd5038", "#97392b", true);
      b.fillStyle = "#cf8546"; b.beginPath(); b.moveTo(0, 304); b.lineTo(0, 280); for (let x = 0; x <= 1900; x += 20) b.lineTo(x, 280 - Math.sin(x / 1900 * TAU * 3) * 8); b.lineTo(1900, 304); b.fill();
    }), weg * 190, x0, x1);
    eigenerZug(c, t, w, s.goalT); s.zwischen?.wagen?.(c, s);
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
