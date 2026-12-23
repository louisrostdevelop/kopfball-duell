// Tor hat Hunger: Das Tor selbst wird lebendig, verputzt den Ball, bläht sich kugelrund und rülpst übers Feld, was es je
// verschluckt hat; ein Trainingshütchen landet beim Gegner, ganz zum Schluss ploppt der Ball heraus. Ups!
import { COL, GOAL_H, GOAL_W } from "/js/content/config.js";
import { drawShoe } from "/js/ui/render/art.js";
import { INK, TAU, at, back, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, glow, inside, lin, mix, poly, rng, rohr, shade, shape, smooth, staub, strich, welt } from "/skizzen/h.js";

const HAPS = 0.26, SCHLUCK = 0.38, RUELPS = 0.72, ZU = 1.08, PLOPP = 1.17, UPS = 1.21, HEIM = 1.4, ZWINKER = 1.53;
const LEIB = "#7b5cf5", HELL = "#a48bff", DUNKEL = "#4a2fb4", SCHLUND = "#6b1440", ZUNGE = "#ff6f91";
const BUNT = ["#ff5d8f", "#36d1ff", "#fff"];
// Umriss des Tors: G Kiefergelenk hinten, V Pfosten vorn, O Latte, U Unterkante, T Tiefe zum hinteren Rahmen
const GX = -112, GY = -128, V = 124, O = -222, U = -42, TX = 25, TY = -40;
/** So steht es genau auf dem echten Tor und verdeckt es */
const platz = s => -(GOAL_W - 8) / s.gr + 114;
/** Kleine Schirme: höher gestreckt, damit das echte Tor nicht dahinter hervorschaut */
const streck = s => Math.max(1, (GOAL_H + 48) / s.gr / (-O - TY));
let ruhig = false, schub = [0, 0], vorn = [];   // für die Köpfe: „Weniger Bewegung“ zeigt gleich die Pointe; Ausweichen; Köpfe vor dem Tor

// ---------- Was alles im Bauch war ----------
const r = rng(41);
const SCHNIPSEL = Array.from({ length: 6 }, (_, k) => ({ d: 0.25 + k * 0.14, h: r(20, 90) * (k % 2 ? 1 : -1), a: r(0, 6), v: r(-8, 8), f: BUNT[k % 3] }));
const stiefel = c => {
  shape(c, q => { q.moveTo(-40, -34); q.lineTo(-6, -38); q.quadraticCurveTo(4, -12, 34, -8); q.quadraticCurveTo(52, -2, 48, 16); q.lineTo(-40, 16); q.closePath(); }, "#36d1ff", INK, 6);
  shape(c, q => { for (const x of [-32, -8, 16, 36]) q.rect(x - 6, 17, 12, 12); }, "#fff", INK, 5);
  c.beginPath(); for (const x of [0, 12, 24]) { c.moveTo(x - 4, -22 + x * 0.55); c.lineTo(x - 16, -12 + x * 0.55); } strich(c, 5, "#fff");
};
const fahne = c => { rohr(c, q => { q.moveTo(-20, 56); q.lineTo(-20, -52); }, 8, "#fff"); shape(c, poly([[-16, -54], [48, -30], [-16, -4]]), "#ff4f5e", INK, 6); };
const graete = c => {
  rohr(c, q => { q.moveTo(-44, 0); q.lineTo(30, 0); for (const [x, h] of [[-22, 14], [-2, 20], [18, 22]]) { q.moveTo(x - 6, -h); q.quadraticCurveTo(x + 6, 0, x - 6, h); } }, 7, "#fff");
  shape(c, poly([[-40, 0], [-64, -22], [-58, 0], [-64, 22]]), "#fff", INK, 6);
  shape(c, q => { q.moveTo(26, -24); q.quadraticCurveTo(66, -18, 72, 6); q.quadraticCurveTo(54, 26, 26, 24); q.closePath(); }, "#fff", INK, 6); shape(c, ell(46, -4, 7), INK, null);
};
// Bild, Höhe in der Wolke, Größe, Drehung im Flug; am Boden: Drehung, Größe, Höhe der Mitte, Abstand nach hinten
const KRAM = [[stiefel, -180, 1.4, -0.3, -0.1, 1.15, 30, 0], [fahne, -205, 1.25, 0.25, 0.16, 1.1, 56, 34], [graete, -170, 1.25, -0.2, 0.12, 0.95, 20, 12]];

/** Trainingshütchen, Fuß bei 0,0, etwa 80 hoch */
const huetchen = c => {
  const kegel = q => { q.moveTo(-29, -5); q.lineTo(-8, -76); q.quadraticCurveTo(0, -83, 8, -76); q.lineTo(29, -5); q.closePath(); };
  shape(c, kegel, "#ff7a1a", null);
  inside(c, kegel, () => { c.fillStyle = "#fff"; c.fillRect(-40, -58, 80, 14); c.fillRect(-40, -32, 80, 14); c.fillStyle = "rgba(120,30,0,.22)"; c.beginPath(); poly([[4, -90], [40, -90], [40, 0], [14, 0]])(c); c.fill(); });
  shape(c, kegel, null, INK, 5); shape(c, box(-42, -9, 84, 15, 6), "#ff7a1a", INK, 5);
};

/** Wer dicht am Tor steht, hüpft aus dem Bild der Figur: echte Figur aus dem Bild, die gleiche in `vorn`; am Ende hüpft er zurück */
function vortreten(p, R, zeit, e) {
  const weg = ruhig ? 1 : smooth(zeit / 0.22) * (1 - smooth((zeit - HEIM - 0.04) / 0.15)), hops = Math.sin(weg * Math.PI) * 50;
  if (!schub[p.i] || !weg) return e;
  const { front, dy = 0, rot = 0, mood = p.mood } = e, dx = schub[p.i] * weg + (e.dx || 0), y = dy - hops;
  vorn.push(c => {
    shape(c, ell(p.x + dx, p.y + R + 14, R * 0.9, 9), "rgba(0,0,20,.35)", null);
    at(c, p.x + dx, p.y + R + y, rot, 1, () => drawHead(c, p.ch, 0, -R, R, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, mood, t: zeit }));
    drawShoe(c, p.x + dx + p.dir * 10, p.y + R + 2 - hops, 25, p.dir, p.i ? COL.p2 : COL.p1, 0);
    c.save(); c.translate(dx, y); front?.(c); c.restore();
  });
  return { feet: true, dy: 3000 };
}
export const react = {
  // Hütchen auf dem Kopf, vom Wind geschubst, lacht mit
  huetchen: (p, R, zeit, e) => {
    const k = ruhig ? 1 : zeit - 0.84; if (k < 0) return vortreten(p, R, zeit, {});
    const wind = p.i ? -1 : 1, da = clamp(k / 0.13, 0, 1), n = Math.max(0, k - 0.13), fed = Math.exp(-n * 6) * Math.sin(n * 26);
    return vortreten(p, R, zeit, {
      dx: wind * 16 * e * Math.sin(Math.min(1, k / 0.4) * Math.PI), dy: n && n < 0.9 ? -Math.abs(Math.sin(n * 15)) * 6 : 0, rot: wind * (0.2 * Math.max(0, 1 - k * 2.4) + 0.05 * Math.sin(n * 15)) * e, mood: "happy",
      front: c => {
        c.globalAlpha = Math.min(1, e * 4); c.lineJoin = c.lineCap = "round";
        at(c, p.x - wind * (1 - da) * R * 1.8, p.y - R * (0.84 + 1.5 * (1 - da) * (0.4 + da)), wind * (0.16 - (1 - da) * 2.4) + fed * 0.3, R / 50, () => huetchen(c), R / 50 * (1 - fed * 0.28));
      },
    });
  },
  jubel: (p, R, zeit, e) => { const k = ruhig ? 1 : zeit - RUELPS; return vortreten(p, R, zeit, { feet: true, mood: "happy", dy: k > 0 && k < 0.75 ? -Math.abs(Math.sin(k / 0.375 * Math.PI)) * 26 * e : 0 }); },
};

// ---------- Das Tor ----------
function schuh(c, x, y, col) {
  at(c, x, -y, -y * 0.01, 1.1, () => {
    shape(c, q => { q.moveTo(-24, -8); q.quadraticCurveTo(-28, -40, -6, -40); q.quadraticCurveTo(8, -40, 17, -27); q.quadraticCurveTo(48, -25, 48, -8); q.closePath(); }, col, INK, 5);
    shape(c, box(-28, -12, 80, 13, 6), "#fff", INK, 5);
    c.beginPath(); c.moveTo(9, -26); c.lineTo(4, -17); c.moveTo(20, -24); c.lineTo(15, -15); strich(c, 4, "#fff");
  });
}
/** Glubschauge: bx, by Blick -1..1, pu Größe der Pupille, zu: vergnügt zugekniffen */
function glubsch(c, x, y, g, [bx, by], pu, zu) {
  shape(c, ell(x, y, g), zu ? shade(LEIB, 0.25) : "#fff", INK, 6);
  if (zu) { c.beginPath(); c.arc(x, y + g * 0.4, g * 0.58, Math.PI + 0.2, TAU - 0.2); strich(c, 8, INK); return; }
  const px = x + bx * g * 0.46, py = y + by * g * 0.46;
  shape(c, ell(px, py, g * pu), INK, null); shape(c, ell(px + g * pu * 0.35, py - g * pu * 0.4, g * pu * 0.34), "#fff", null);
}
/** Pfosten und Latte: rundes Metallrohr, Licht von oben hinten */
const gestaenge = (c, pfad) => { rohr(c, pfad, 21, "#aab5d3"); c.save(); c.translate(-1, -3); c.beginPath(); pfad(c); strich(c, 13, "#f4f7ff"); c.restore(); };
/** Tiefe des Netzkastens: hinterer Rahmen, Dach und Öffnung, dazu die Streben von den Ecken nach hinten */
function kasten(c, pfad, ecken, dach) {
  c.save(); c.translate(TX, TY); rohr(c, pfad, 15, "#8f9bc0"); c.restore();
  for (const k of [0.8, 0.55, 0.3]) { c.save(); c.translate(TX * k, TY * k); shape(c, pfad, dach, null); c.restore(); }
  for (const [x, y] of ecken) rohr(c, q => { q.moveTo(x, y); q.lineTo(x + TX, y + TY); }, 13, "#c3cce4");
}
/** Rautennetz wie am echten Tor; v beult die Maschen aus */
function netz(c, v) {
  c.beginPath();
  for (const f of [-1, 1]) for (let k = -11; k <= 11; k++) { const x = k * 27; c.moveTo(x - f * 105, O - 20); c.quadraticCurveTo(x * (1 + 0.45 * v), GY + 26, x + f * 105, U + 40); }
  strich(c, 3, "rgba(240,238,255,.75)");
}
/** Seitenansicht, schaut nach +x: das Netz klappt am Gelenk hinten auf wie eine Handpuppe.
 *  auf Winkel, v Bauch (1 kugelrund, unter 0 eingefallen), backe 0..1, zunge 0..1, gruen 0..1 (die Brühe steigt), ball [x, y], blick, pu, zu, brauen, rot, hub [hinten, vorn] */
function tor(c, s, { auf = 0, v = 0, backe = 0, zunge = 0, gruen = 0, ball, blick = [0, 0], pu = 0.5, zu, brauen, rot = 0.55, hub = [0, 0] }) {
  const t = s.t, offen = auf > 0.03, ab = auf * 0.36, rund = Math.max(0, v), ein = 1 - 0.1 * rund, hx = GX * ein, vx = V * ein, gx = GX - 40 * rund, lx = V + 40 * backe + 14 * rund;
  const kiefer = (w, fn) => { c.save(); c.translate(GX, GY); c.rotate(w); c.translate(-GX, -GY); fn(); c.restore(); };
  const fuelle = pfad => {
    shape(c, pfad, lin(c, O - 20 * rund, U + 20 * rund, [[0, HELL], [0.42, LEIB], [1, DUNKEL]]), null);
    inside(c, pfad, () => {
      if (gruen > 0) shape(c, q => { const y = U + 20 - gruen * 105; q.moveTo(-220, 0); for (let k = -11; k <= 11; k++) q.lineTo(k * 20, y + Math.sin(k * 0.9 + t * 30) * 7); q.lineTo(220, 0); }, "#a5d233", "#e4f77e", 6);
      if (ball) { shape(c, ell(...ball, 45), INK, null); drawBall(c, s.skin, ...ball, 40, t * 5); }
      netz(c, v);
      glow(c, gx, U, 130, "30,10,90", 0.55); glow(c, -50, O + 22, 80, "255,255,255", 0.4 + 0.3 * rund, 0.4);
      if (backe) glow(c, lx - 52, GY, 74, "190,170,255", backe);
    });
  };
  schuh(c, -70, hub[0], s.col); schuh(c, 62, hub[1], s.col);
  if (offen) {
    const l = V - GX, ox = GX + l * Math.cos(auf), oy = GY - l * Math.sin(auf), ux = GX + l * Math.cos(ab), uy = GY + l * Math.sin(ab);
    const rachen = q => { q.moveTo(GX, GY - 14); q.lineTo(ox, oy); q.quadraticCurveTo(V - 34, (oy + uy) / 2, ux, uy); q.lineTo(ux, uy + 24); q.lineTo(GX, GY + 24); q.closePath(); };
    shape(c, rachen, SCHLUND, INK, 6);
    inside(c, rachen, () => { glow(c, GX + 70, GY, 135, "20,0,20", 1.4, 0.8); at(c, 4, GY - 52, Math.sin(t * 46) * 0.4, 1, () => shape(c, q => { q.moveTo(-6, -30); q.lineTo(-9, 6); q.arc(0, 10, 11, Math.PI, 0, true); q.lineTo(6, -30); }, ZUNGE, INK, 4)); });
  }
  kiefer(ab, () => {
    const unten = q => { q.moveTo(lx, GY); q.quadraticCurveTo(lx + 6 * rund, mix(GY, U, 0.7), vx, U); q.quadraticCurveTo(0, U + 22 * v, hx - 16, U + 4 * v); q.bezierCurveTo(mix(hx - 22, hx - 46, v), mix(U - 18, U - 4, v), gx - 14 * (1 - v), mix(GY + 34, GY + 48, v), gx, GY); };
    kasten(c, unten, [[vx, U]], DUNKEL);
    if (offen) {
      const w = Math.sin(t * 34) * 11 * zunge, l = zunge * 58;
      shape(c, q => { q.moveTo(-40, GY + 16); q.quadraticCurveTo(20, GY - 42, 88 + l * 0.7, GY - 18 + w); q.quadraticCurveTo(134 + l, GY - 12 + w, 124 + l, GY + 12 + w); q.quadraticCurveTo(100 + l * 0.6, GY + 24 + w * 0.5, 60, GY + 18); q.closePath(); }, ZUNGE, INK, 5);
      c.beginPath(); c.moveTo(14, GY - 6); c.quadraticCurveTo(60, GY - 12, 98 + l * 0.8, GY - 1 + w); strich(c, 5, "#d63f6d");
    }
    fuelle(unten); if (offen) { c.beginPath(); c.moveTo(GX + 10, GY); c.lineTo(V, GY); strich(c, 8, INK); }
    gestaenge(c, unten);
  });
  kiefer(-auf, () => {
    const oben = q => { q.moveTo(gx, GY); q.bezierCurveTo(gx - 6 * (1 - v), mix(GY - 34, GY - 50, v), mix(hx + 2, hx - 40, v), mix(O + 28, O + 6, v), hx + 18, O - 8 * v); q.quadraticCurveTo(0, O - 20 * v, vx, O); q.quadraticCurveTo(lx + 6 * rund, mix(GY, O, 0.7), lx, GY); };
    if (offen) shape(c, q => { for (const x of [60, 95]) { q.moveTo(x - 16, GY); q.lineTo(x - 14, GY + 25); q.quadraticCurveTo(x, GY + 31, x + 14, GY + 25); q.lineTo(x + 16, GY); } }, "#fff", INK, 5);
    kasten(c, oben, [[hx + 18, O - 8 * v], [vx, O]], LEIB); fuelle(oben);
    if (offen) { c.beginPath(); c.moveTo(GX + 10, GY); c.lineTo(lx - 4, GY); strich(c, 8, INK); }
    gestaenge(c, oben);
    shape(c, ell(22 + 40 * backe, GY - 25 + 20 * backe, 30, 17 + 6 * backe), `rgba(255,86,130,${rot})`, null);
    const g = 37 * (1 + (0.5 - pu) * 0.5), y = O + 10 - 8 * v;
    for (const x of [-14, 56]) {
      glubsch(c, x, y, g, blick, pu, zu);
      if (brauen != null) { c.beginPath(); const f = x < 0 ? brauen : -brauen; c.moveTo(x - 23, y - g - 5 + f * 9); c.lineTo(x + 21, y - g - 5 - f * 9); strich(c, 10, INK); }
    }
  });
  // dicke, gewellte Lippen: halten dicht
  if (offen) return;
  const mund = q => { for (let k = 0; k <= 20; k++) q.lineTo(lx - 112 + k * 5.6, GY + Math.sin(k * 0.95 - t * 30 * backe) * (1 + 5 * backe) * Math.min(1, k / 5)); };
  rohr(c, mund, 17 + 9 * backe, "#e2447c"); c.beginPath(); mund(c); strich(c, 5, SCHLUND);
}
/** Biegsamer Arm aus dem vorderen Pfosten, Ellbogen nach außen, Torwarthandschuh; h 0 hängt, 1 flach vor dem Mund */
function arm(c, h, col) {
  const x = mix(150, 104, h), y = mix(-24, GY + 2, h), lauf = q => { q.moveTo(V, U - 24); q.bezierCurveTo(V + 74, U + 6, V + 104, y + 24, x + 52, y + 4); };
  rohr(c, lauf, 25, LEIB); c.save(); c.translate(-2, -5); c.beginPath(); lauf(c); strich(c, 7, HELL); c.restore();
  shape(c, ell(V, U - 24, 19), LEIB, INK, 5); shape(c, ell(V - 5, U - 30, 7), HELL, null);
  at(c, x, y, mix(-1.2, 0.06, h), 1.12, () => {
    shape(c, box(36, -25, 24, 50, 8), col, INK, 5);
    for (const [v, l, w] of [[-26, 40, -36], [30, 42, 35], [-8, 58, -13], [12, 56, 12]]) rohr(c, q => { q.moveTo(10, v); q.lineTo(-l, w); }, 17, "#fff");
    rohr(c, q => { q.moveTo(20, -26); q.quadraticCurveTo(16, -46, 2, -54); }, 16, "#fff");
    shape(c, q => { q.moveTo(2, -34); q.quadraticCurveTo(40, -40, 42, -22); q.lineTo(42, 24); q.quadraticCurveTo(36, 42, 2, 39); }, "#fff", INK, 5);
    shape(c, box(-8, -31, 16, 67, 4), "#fff", null); shape(c, ell(19, 1, 15, 21), col, null);
  });
}

// ---------- Der Rülpser ----------
// Weite 0..1, Höhe, Größe: schmaler Strahl am Maul, dann ein großer Pilz, zuletzt lose Wölkchen
const STRAHL = [[0.02, 0, 20], [0.08, 3, 25], [0.14, -4, 29], [0.2, 5, 34], [0.27, -2, 40], [0.34, 4, 50]];
const PILZ = [[0.43, 62, 46], [0.45, -62, 56], [0.46, 0, 76], [0.55, -86, 58], [0.6, 74, 62], [0.63, -10, 108], [0.69, -98, 60], [0.78, 66, 66], [0.8, -64, 74], [0.84, 6, 90], [0.96, -34, 58], [0.94, 48, 44]];
const LOSE = [[0.33, -84, 20], [0.36, -92, 13], [1.07, -84, 25], [1.1, -74, 17], [1.1, 22, 15]];
const WIRBEL = [[5, 50, 1], [8, 36, -1], [9, 38, 1], [2, 30, -1]];
/** Quillt aus dem Maul und wallt weiter; zum Schluss verpufft sie vom Maul nach außen */
function wolke(c, s, x0, y0) {
  const t = s.t - RUELPS; if (t < 0) return;
  const e = eo(t / 0.24), ballen = (liste, mitte) => liste.map(([u, h, g], i) => {
    const weg = smooth((t - 0.34 - u * 0.07) / 0.1), w = t * 13 + i * 1.9;
    return [x0 + s.weit * u * e * (0.97 + 0.08 * t) + 4 * Math.cos(w), mix(y0, mitte, e) + h * e * (1 + 0.4 * weg) + 4 * Math.sin(w), g * (1 - weg) * back((t - u * 0.06) / 0.2) * (1 + 0.035 * Math.sin(w * 1.7))];
  }).map(([x, y, g]) => [x, y, Math.max(0, g)]);
  const pilz = ballen(PILZ, -180), alle = [...ballen(STRAHL, y0), ...pilz, ...ballen(LOSE, -180)].filter(b => b[2] > 1);
  const kreise = (dx, dy, mehr) => q => { for (const [x, y, g] of alle) { const R = Math.max(0, g + Math.min(g * 0.3, mehr)); q.moveTo(x + dx + R, y + dy); q.arc(x + dx, y + dy, R, 0, TAU); } };
  shape(c, kreise(0, 0, 6), INK, null); shape(c, kreise(0, 0, 0), "#7fae2b", null);
  inside(c, kreise(0, 0, 0), () => {
    shape(c, kreise(-7, -20, 0), "#bfe046", null);
    for (const [x, y, g] of pilz) { c.beginPath(); c.arc(x, y, g * 0.93, 0.5, 2.1); strich(c, 7 * Math.min(1, g / 40), "#94c234"); }
    for (const [x, y, g] of alle) shape(c, ell(x - g * 0.3, y - g * 0.58, g * 0.4, g * 0.2, -0.45), "#ebfa9a", null);
    for (const [n, R, d] of WIRBEL) {
      const [x, y, g] = pilz[n], f = g / PILZ[n][2]; if (f < 0.3) continue;
      c.beginPath(); for (let k = 0; k <= 22; k++) { const w = d * (k * 0.42 + t * 5) + n, l = R * f * (0.12 + k / 25); c.lineTo(x + Math.cos(w) * l, y + 8 + Math.sin(w) * l * 0.85); } strich(c, 6, "#7fae2b");
    }
  });
}
/** Drei Fundstücke und etwas Konfetti reiten auf der Wolke, plumpsen neben die Spieler und bleiben liegen */
function auswurf(c, s, x0, y0) {
  const t = s.t - RUELPS; if (t < 0) return;
  const e = eo(t / 0.25), weg = 1 - smooth((t - 0.27) / 0.12);
  if (weg > 0.05) for (const p of SCHNIPSEL) at(c, x0 + p.d * s.weit * e, y0 + p.h * e, p.a + p.v * t, 1.5 * e * weg, () => shape(c, box(-18, -10, 36, 20, 4), p.f, INK, 4));
  KRAM.forEach(([bild, h, g, flug, lage, klein, mitte, tief], i) => {
    const k = Math.max(0, t - 0.36 - i * 0.02), ziel = -mitte * klein - tief, boden = (ziel - h) / 3800, f = clamp(k * k / boden, 0, 1), n = Math.max(0, k - Math.sqrt(boden)), hops = Math.exp(-n * 12) * Math.abs(Math.sin(n * 22)), gr = mix(g, klein, f) * e, x = mix(x0, s.orte[i], e);
    if (f) shape(c, ell(x, -tief, 62 * klein * f, 9), "rgba(0,0,20,.35)", null);
    at(c, x, mix(mix(y0, h + Math.sin(t * 16 + i * 2) * 5, e), ziel, f) - hops * 30, mix(flug + (1 - e) * 3, lage, f) + hops * 0.2, gr, () => bild(c), gr * (n ? 1 - 0.25 * Math.exp(-n * 20) : 1));
  });
}

const PUFF = [[82, -18, 44], [132, -16, 32], [176, -10, 19], [112, -58, 31], [160, -62, 13], [136, -122, 21], [158, -140, 12], [98, -178, 16], [50, -10, 30], [-70, -20, 38], [-96, -110, 30]];
/** Puff aus Staubwölkchen rund um das echte Tor */
function puff(c, s, k) {
  if (k <= 0 || k >= 1) return;
  const e = eo(k), kreise = (dx, dy, mehr) => q => { for (const [u, h, g] of PUFF) { const R = Math.max(0, g * back(k / 0.3) * (1 - k ** 3) + mehr), x = -56 / s.gr + u * (0.6 + 0.6 * e) + dx, y = h * (0.7 + 0.45 * e) + dy; q.moveTo(x + R, y); q.arc(x, y, R, 0, TAU); } };
  shape(c, kreise(0, 0, 5), INK, null); shape(c, kreise(0, 0, 0), "#c9c2ee", null); inside(c, kreise(0, 0, 0), () => shape(c, kreise(-4, -9, 0), "#fff", null));
}
/** Das echte Tor quillt zur Figur auf und ploppt am Ende wieder hinein; dann gucken nur noch die Augen über die Latte */
function figur(c, s, a) {
  const t = s.t, heim = smooth((t - HEIM) / 0.06), da = back(t / 0.2) * (1 - heim), hoch = GOAL_H / s.gr;
  if (heim === 1) {
    const k = t - HEIM - 0.06, y = -hoch - 20 - 16 * back(k / 0.07), zu = t > ZWINKER && t < ZWINKER + 0.035;
    puff(c, s, k / 0.115);
    inside(c, box(-260, -hoch - 160, 400, 152, 0), () => { for (const u of [-34, 34]) glubsch(c, -56 / s.gr + u, y, 35, [k < 0.06 ? -0.5 : 0.8, 0.1], 0.5, zu); });
    return;
  }
  let o, sx = 1, sy = 1, rot = 0, x = 0, h = 0;
  if (t < HAPS) { const l = Math.sin(t * 38) * 9; o = { auf: 0.3 * smooth((t - 0.04) / 0.1) * (1 - smooth((t - HAPS + 0.05) / 0.05)), blick: [0.7, 0.2], hub: [9 + l, 9 - l] }; }
  else if (t < SCHLUCK) { const k = Math.sin((t - HAPS) * 42); o = { backe: 0.55 + 0.3 * k, ball: [44 - 24 * k, GY + 2], zu: true }; sy = 1 - 0.07 * k; sx = 1 + 0.05 * k; }
  else if (t < RUELPS) {
    // Ball rutscht in den Bauch, der schwillt in drei Schüben, bebt immer stärker und läuft grün an; dann holt das Tor Schwung
    const k = t - SCHLUCK, q = smooth(k / 0.1), v = 0.5 * back((k - 0.03) / 0.09) + 0.35 * back((k - 0.14) / 0.07) + 0.4 * back((k - 0.23) / 0.06), hol = smooth((t - 0.685) / 0.035), beben = k / 0.3 * (1 - hol);
    o = { v: v * (1 - 0.5 * hol) + 0.05 * Math.sin(t * 62) * beben, backe: 0.35 + 0.5 * v, gruen: clamp((k - 0.08) / 0.22, 0, 1), ball: [mix(44, -46, q), mix(GY, -90, q) + Math.sin(t * 62) * 9 * beben], blick: [0.35, 0.1 - 0.5 * hol], pu: 0.5 - 0.24 * v, brauen: 0.4 + 0.7 * v };
    x = Math.sin(t * 95) * 8 * beben - hol * 14; sy = 1 + 0.09 * v + 0.03 * Math.sin(t * 62) * beben - hol * 0.16; sx = 1 + 0.07 * v; rot = Math.sin(t * 80) * 0.018 * beben - hol * 0.05;
  } else if (t < ZU) {
    const k = t - RUELPS, los = eo(k / 0.05), zu = smooth((t - ZU + 0.05) / 0.05), fl = a.calm ? 0 : Math.sin(t * 52), v = mix(1.05, 0, eo(k / 0.34));
    o = { auf: (0.29 + 0.03 * fl) * los * (1 - zu), v, zunge: los * (1 - zu), blick: [0.55, 0.15], pu: mix(0.24, 0.36, k / 0.36), brauen: 0.5, gruen: 1 - k / 0.3 };
    x = 24 * v + fl * 3; rot = 0.02 * los; sx = 1 + 0.05 * los * (1 - zu);
  } else if (t < PLOPP) {
    // Da kommt noch was: der Ball steckt in der Backe
    const k = smooth((t - ZU) / 0.06), b = Math.sin(t * 70) * k; o = { backe: 0.95 * k + 0.05 * b, ball: [mix(-46, 70, k), mix(-80, GY + 4, k)], blick: [0.7, 0.5 * k], pu: mix(0.36, 0.2, k), brauen: 0.9, rot: 0.8 }; x = b * 4 - 8 * k; sy = 1 - 0.05 * k;
  } else {
    // Rückstoß, dann ertappt, dann kichert es hinter der Hand
    const k = t - PLOPP, stoss = Math.exp(-k * 16), lacht = t > UPS + 0.04; h = back((t - UPS) / 0.08) + 0.05 * Math.sin(t * 62);
    o = { backe: 0.7 * stoss, v: -0.2 * stoss, blick: lacht ? [0, 0] : [0.7, -0.1], pu: 0.3, brauen: lacht ? null : 1, rot: 0.95, zu: lacht };
    x = -22 * stoss; rot = -0.09 * stoss; if (lacht) sy = 1 + 0.045 * Math.sin((t - UPS) * 62);
  }
  sx *= mix(GOAL_W / s.gr / 250, 1, da); sy *= mix(hoch / -O, streck(s), da) * (1 + 0.3 * Math.sin(heim * Math.PI));
  const X = x + platz(s) - 114 * (1 - sx);
  c.save(); c.globalAlpha *= Math.min(1, t / 0.04);
  c.fillStyle = "rgba(0,0,20,.4)"; c.beginPath(); c.ellipse(X, 0, 150 * sx, 13, 0, 0, TAU); c.fill();
  at(c, X, 0, rot, sx, () => { tor(c, s, o); if (h > 0) arm(c, h, s.col); }, sy);
  c.restore();
}
/** Der Ball schießt als Nachzügler ganz allein aus dem Maul und hüpft davon */
function nachzuegler(c, s, k) {
  const x0 = platz(s) + V + 40, y0 = GY * streck(s), fall = 0.34, n = k - fall, x = x0 + k * 2600, y = n < 0 ? y0 - 20 - 1300 * k + 4760 * k * k : -40 - Math.abs(Math.sin(n / 0.2 * Math.PI)) * 70, p = 1 - smooth((k - 0.05) / 0.12);
  if (p > 0.3) {
    for (const [u, l] of [[-26, 0.7], [0, 1], [26, 0.7]]) rohr(c, q => { q.moveTo(x - 58, y + u); q.lineTo(x - 58 - Math.min(150, x - x0 - 20) * l * p, y + u + 24 * p); }, 8 * p, "#fff");
    for (const w of [-1.1, -0.55, 0.55, 1.1]) rohr(c, q => { q.moveTo(x0 + Math.cos(w) * 34, y0 + Math.sin(w) * 34); q.lineTo(x0 + Math.cos(w) * (44 + 420 * k), y0 + Math.sin(w) * (44 + 420 * k)); }, 8 * p, "#ffe14d");
  }
  const lang = 1 + 0.25 * p; at(c, x, y, -0.2 * p, lang, () => { shape(c, ell(0, 0, 45), INK, null); drawBall(c, s.skin, 0, 0, 41, k * 13); }, 1 / lang);
}

export default {
  dur: 1.6, still: 0.98, hoch: 400, ball: true, react: { opp: "huetchen", me: "jubel" },
  start(s, a) {
    const x0 = platz(s); s.weit = Math.min(740, 1000 - x0); ruhig = a.calm; staub(s, a, 0, 130, 10);
    // Platz schaffen: erst wer näher steht, dann rückt der andere nach
    let rand = (x0 + 210) * s.gr + 62; schub = [0, 0]; vorn = [];
    const ab = i => (s.pos[i] - welt(s, 0, 0).x) * s.dir;
    for (const i of [0, 1].sort((m, n) => ab(m) - ab(n))) { const zu = Math.max(0, rand - ab(i)); schub[i] = s.dir * zu; rand = zu ? rand + 124 : 0; }
    // Fundstücke dorthin, wo zu den Köpfen und untereinander am meisten Luft ist; eine enge Lücke zwischen den Köpfen zählt als besetzt
    const koepfe = [0, 1].map(i => (ab(i) + schub[i] * s.dir) / s.gr), orte = Array.from({ length: 25 }, (_, k) => x0 + V + 180 + k * 34);
    if (Math.abs(koepfe[0] - koepfe[1]) < 440) koepfe.push((koepfe[0] + koepfe[1]) / 2);
    const luft = orte.map(x => Math.min(1, ...koepfe.map(k => Math.abs(k - x) / 180))); let best = -1;
    for (let i = 0; i < 25; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) {
      const g = Math.min(luft[i], luft[j], luft[k], (i - j) / 5, (j - k) / 5) - i * 1e-4; if (g > best) { best = g; s.orte = [orte[i], orte[j], orte[k]]; }
    }
  },
  back(c, s, a) {
    einmal(s, "schnapp", HAPS - 0.02, () => a.shake(9)); einmal(s, "bumm", RUELPS, () => { a.shake(28); staub(s, a, platz(s), 130, 10); });
    feld(c, s, () => { const x = platz(s) + V - 14, y = GY * streck(s) - 34; wolke(c, s, x, y); auswurf(c, s, x, y); });
  },
  // vor dem echten Tor, das dahinter verschwindet
  front(c, s, a) {
    const t = s.t;
    feld(c, s, () => {
      figur(c, s, a);
      if (t < HAPS - 0.03) { const u = smooth(t / (HAPS - 0.03)); drawBall(c, s.skin, platz(s) + mix(250, 60, u), GY * streck(s) - 24 - Math.sin(u * Math.PI) * 60, 38, t * 9); }
      else if (t >= PLOPP) nachzuegler(c, s, t - PLOPP);
    });
    for (const kopf of vorn.splice(0)) kopf(c);
  },
};

export const ton = ({ osc, noise }) => {
  osc("square", 210, 90, 0.06, 0.3, HAPS - 0.02);                                                       // Haps
  for (const t of [0.29, 0.35]) noise(0.05, 0.25, "bandpass", 900, 2, t);                                  // Mampf
  osc("sine", 420, 130, 0.12, 0.4, SCHLUCK); osc("triangle", 130, 430, 0.24, 0.2, 0.46);                 // Gluck, der Bauch wächst
  osc("sawtooth", 125, 62, 0.36, 0.4, RUELPS); osc("square", 88, 48, 0.36, 0.22, RUELPS); noise(0.34, 0.45, "bandpass", 340, 1.2, RUELPS, 170);   // Böörps
  noise(0.05, 0.3, "highpass", 1500, 1, PLOPP); osc("sine", 260, 1100, 0.08, 0.45, PLOPP);                // Plopp
  for (const [i, t] of [UPS + 0.04, UPS + 0.11].entries()) osc("triangle", 720 - i * 90, 560 - i * 90, 0.05, 0.2, t);  // Hihi
  noise(0.1, 0.2, "bandpass", 700, 1, HEIM + 0.05); osc("sine", 880, 1320, 0.05, 0.2, ZWINKER);          // Puff, Blinzeln
};
