// Zauberlehrling, Fassung C: Der Kaninchen-Zauber ging nach hinten los. Er wollte ein Kaninchen aus dem Hut zaubern,
// jetzt wachsen ihm selbst die Ohren durch die Krempe. Super: Der Ball bekommt auch Ohren und hoppelt kopfüber.
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead, mouthStd } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const HUT = "#7a3df0", HUT_D = "#4b1fb0", HUT_H = "#a77bff", FELL = "#ff8f2e", FELL_D = "#d9621a", ROSA = "#ffc2c9", GOLD = "#ffd84a";
const FARBE = { skin: "#e8ae7f", hair: FELL };
const { sin, cos, PI, min, max, abs, hypot } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const glatt = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a, b, k) => a + (b - a) * k;

/** Mittellinie: Start, Winkel (0 = nach oben, + = Blickrichtung), Länge, Biegung ab Stelle u0 */
function linie(x, y, a, L, bieg, u0 = 0.4, n = 44) {
  const P = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, w = a + bieg * glatt((u - u0) / 0.34) * 0.75 + bieg * 0.25 * u;
    P.push({ x, y, nx: cos(w), ny: sin(w), u, w }); x += sin(w) * L / n; y -= cos(w) * L / n;
  }
  return P;
}
/** Fläche um die Mittellinie, breit(u) = halbe Breite */
function flaeche(c, P, breit, von = 0, bis = 1) {
  const Q = P.filter(p => p.u >= von && p.u <= bis);
  c.beginPath();
  Q.forEach(p => { const b = breit(p.u); c.lineTo(p.x - p.nx * b, p.y - p.ny * b); });
  for (let i = Q.length - 1; i >= 0; i--) { const p = Q[i], b = breit(p.u); c.lineTo(p.x + p.nx * b, p.y + p.ny * b); }
  c.closePath();
}
const ohrB = u => 0.215 * (0.5 + 0.5 * sin(clamp(u / 0.6) * PI / 2)) * Math.sqrt(max(0, 1 - max(0, (u - 0.6) / 0.4) ** 2.1));
const kegelB = u => 0.05 + 0.5 * (1 - u) ** 1.25;
function sternPfad(c, x, y, r, a = 0) { c.beginPath(); for (let k = 0; k < 10; k++) { const w = a - PI / 2 + k * PI / 5, q = k % 2 ? r * 0.48 : r; c.lineTo(x + cos(w) * q, y + sin(w) * q); } c.closePath(); }
function stern(c, x, y, r, a = 0, col = GOLD, lw = r * 0.28) { sternPfad(c, x, y, r, a); c.lineJoin = "round"; c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = col; c.fill(); }

/** Haltung von Ohren und Hutspitze je Stimmung: [Winkel, Biegung] */
function haltung(m, t) {
  const w = sin(t * 2.3) * 0.05, zuck = max(0, sin(t * 1.7) - 0.93) * 3;
  if (m === "happy") return { v: [0.36 + sin(t * 9) * 0.06, 0.1], h: [-0.36 + sin(t * 9 + 1) * 0.06, -0.1], s: [sin(t * 9) * 0.05, -0.35 + sin(t * 9 - 1) * 0.3], L: 1.36 };
  if (m === "sad") return { v: [1.3 + w * 0.6, 1.95], h: [-1.3 + w * 0.6, -1.95], s: [0.1, -2.6 + w], L: 1.3 };
  if (m === "angry") return { v: [0.98 + sin(t * 11) * 0.02, -0.28], h: [-1.2 + sin(t * 11) * 0.02, 0.3], s: [-0.04, -0.12], L: 1.22 };
  return { v: [0.34 + w + zuck * 0.4, 0.14], h: [-0.4 + w, -2.15 + w], s: [0.06 + w * 0.5, -1.75 + w * 2], L: 1.36 };
}
function krempe(c, t, m) {
  const f = sin(t * 2.6) * 0.03, d = m === "sad" ? 0.13 : m === "angry" ? -0.05 : m === "happy" ? -0.08 : 0;
  c.beginPath(); c.moveTo(-1.42, -0.36 + d + f);
  c.bezierCurveTo(-1.0, -0.2, -0.45, -0.17, 0.05, -0.23);
  c.bezierCurveTo(0.5, -0.28, 0.95, -0.27, 1.4, -0.52 + d - f);
  c.bezierCurveTo(1.5, -0.62 + d - f, 1.36, -0.72 + d, 1.2, -0.74 + d * 0.5);
  c.bezierCurveTo(0.6, -0.95, -0.7, -0.92, -1.25, -0.62 + d * 0.5);
  c.bezierCurveTo(-1.42, -0.56 + d, -1.52, -0.46 + d, -1.42, -0.36 + d + f); c.closePath();
}
const rein = (c, x, y, r, dir, fn) => { c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };

/** Ohren und Hut. weiss: nur der Sticker-Rand (kommt hinter den Kopf) */
function hutUndOhren(c, x, y, r, dir, o, weiss, ohren = 1, hut = 1) {
  const m = o.mood || "", t = o.t || 0, H = haltung(m, t), lw = max(2, r * 0.085) / r;
  rein(c, x, y, r, dir, () => {
    c.scale(0.95, 1);
    const by = hut ? -0.58 : -0.72, bx = hut ? 0.8 : 0.46;
    const sp = hut ? 0 : 0.2, O = ohren > 0 ? [linie(-bx, by, H.h[0] - sp, H.L * ohren, H.h[1]), linie(bx, by - (hut ? 0.08 : 0), H.v[0] + sp, H.L * ohren, H.v[1])] : [];
    const K = linie(0, -0.6, H.s[0], m === "angry" || m === "happy" ? 1.22 : 1.5, H.s[1], 0.42, 26);
    if (weiss) {
      c.strokeStyle = "#fff"; c.lineWidth = lw * 3.5;
      for (const P of O) { flaeche(c, P, ohrB); c.stroke(); }
      if (hut) { flaeche(c, K, kegelB); c.stroke(); krempe(c, t, m); c.stroke(); const e = K.at(-1); sternPfad(c, e.x, e.y, 0.2); c.lineWidth = lw * 4; c.stroke(); }
      return;
    }
    const ohr = P => {
      flaeche(c, P, ohrB); c.fillStyle = FELL; c.fill(); stroke(c, lw * 2);
      c.save(); flaeche(c, P, ohrB); c.fill(); c.clip();
      flaeche(c, P, u => ohrB(u) * 0.56, 0.1, 0.9); c.fillStyle = ROSA; c.fill();
      flaeche(c, P.map(p => ({ ...p, x: p.x + p.nx * ohrB(p.u) * 0.78, y: p.y + p.ny * ohrB(p.u) * 0.78 })), u => ohrB(u) * 0.22, 0.05, 0.95); c.fillStyle = FELL_D; c.globalAlpha = 0.6; c.fill(); c.globalAlpha = 1;
      const e = P.at(-1), q = P[34]; c.beginPath(); c.ellipse(mix(q.x, e.x, 0.95), mix(q.y, e.y, 0.95), 0.2, 0.1, e.w, 0, TAU); c.fillStyle = "#fff3df"; c.fill();
      c.restore();
    };
    if (hut) {
      krempe(c, t, m); stroke(c, lw * 2); c.fillStyle = HUT; c.fill();
      c.save(); krempe(c, t, m); c.clip();
      c.beginPath(); c.ellipse(0, -0.66, 1.12, 0.3, -0.03, 0, TAU); c.fillStyle = HUT_D; c.fill();
      c.beginPath(); c.moveTo(-1.32, -0.42); c.bezierCurveTo(-0.95, -0.28, -0.45, -0.25, 0.05, -0.31); c.bezierCurveTo(0.5, -0.36, 0.9, -0.35, 1.3, -0.56); c.lineWidth = 0.055; c.strokeStyle = HUT_H; c.stroke();
      c.restore();
      // aufgerissene Löcher, durch die die Ohren gewachsen sind
      for (const P of O) { c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = i % 2 ? 1 : 0.68; c.lineTo(P[0].x + cos(a) * 0.25 * q, P[0].y + 0.02 + sin(a) * 0.12 * q); } c.closePath(); c.fillStyle = INK; c.fill(); }
    }
    O.forEach(ohr);
    if (!hut) return;
    flaeche(c, K, kegelB); stroke(c, lw * 2); c.fillStyle = HUT; c.fill();
    c.save(); flaeche(c, K, kegelB); c.clip();
    const s = dir;   // Licht immer von links oben, auch gespiegelt
    flaeche(c, K.map(p => ({ ...p, x: p.x + s * p.nx * kegelB(p.u) * 0.72, y: p.y + s * p.ny * kegelB(p.u) * 0.72 })), u => kegelB(u) * 0.34); c.fillStyle = HUT_D; c.fill();
    flaeche(c, K.map(p => ({ ...p, x: p.x - s * p.nx * kegelB(p.u) * 0.7, y: p.y - s * p.ny * kegelB(p.u) * 0.7 })), u => kegelB(u) * 0.12, 0.2, 0.75); c.fillStyle = HUT_H; c.fill();
    // Knautschfalten am Knick
    for (const i of [11, 14]) { const p = K[i], b = kegelB(p.u); c.beginPath(); c.moveTo(p.x + p.nx * b, p.y + p.ny * b); c.quadraticCurveTo(p.x + p.nx * b * 0.3 - p.ny * -0.05, p.y + 0.07, p.x - p.nx * b * 0.25, p.y - p.ny * b * 0.25); stroke(c, lw * 0.6); }
    c.restore();
    // Band und aufgenähter Mond
    const b0 = K[1], b1 = K[4]; c.beginPath(); c.moveTo(b0.x - 0.53, b0.y + 0.04); c.quadraticCurveTo(b0.x, b0.y + 0.24, b0.x + 0.53, b0.y + 0.04); c.lineTo(b1.x + kegelB(b1.u) + 0.01, b1.y + 0.02); c.quadraticCurveTo(b1.x, b1.y + 0.2, b1.x - kegelB(b1.u) - 0.01, b1.y + 0.04); c.closePath(); c.fillStyle = GOLD; c.fill(); stroke(c, lw * 0.85);
    const e = K.at(-1); stern(c, e.x, e.y, 0.185, e.w * 0.6 + sin(t * 2.6) * 0.15, GOLD, lw * 0.95);
  });
}

const STIL = {
  back(c, F, x, y, r, dir, lw, o) {
    hutUndOhren(c, x, y, r, dir, o, true, o.ohren ?? 1, o.hut ?? 1);
    // Haarbüschel seitlich, vom Hut plattgedrückt
    for (const w of [1, 0]) rein(c, x, y, r, dir, () => {
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.8, -0.5); c.lineTo(s * 1.24, -0.4); c.lineTo(s * 1.38, 0.0); c.lineTo(s * 1.17, -0.03); c.lineTo(s * 1.33, 0.32); c.lineTo(s * 1.08, 0.24); c.lineTo(s * 1.1, 0.5); c.lineTo(s * 0.7, 0.3); c.closePath(); if (w) { c.lineWidth = lw / r * 3.4; c.strokeStyle = "#fff"; c.stroke(); } else { stroke(c, lw / r * 2); c.fillStyle = FELL; c.fill(); } }
    });
  },
  face: {
    eyeS: 1.18, eyeY: 0.12, eyeGap: 1.1, brow: "none", blushCol: "#ff6f7f",
    under(c, F, x, y, r, dir, lw, o, P) {
      c.save(); circ(c, x, y, r - lw); c.clip();
      if (o.hut ?? 1) { rein(c, x, y + r * 0.13, r, dir, () => { krempe(c, o.t || 0, o.mood || ""); c.fillStyle = "rgba(74,20,70,.38)"; c.fill(); }); }
      rein(c, x, y, r, dir, () => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 1.1, -0.5); c.lineTo(s * 0.62, -0.5); c.lineTo(s * 0.8, -0.14); c.lineTo(s * 0.83, -0.2); c.lineTo(s * 0.86, 0.14); c.lineTo(s * 1.1, 0.2); c.closePath(); c.fillStyle = FELL; c.fill(); stroke(c, lw / r * 0.8); } });
      c.restore();
      c.fillStyle = "#b8643a"; for (const s of [-1, 1]) for (const [a, b] of [[0.36, 0.33], [0.46, 0.42], [0.28, 0.42]]) { circ(c, P.fx + s * r * a, y + r * b, r * 0.026); c.fill(); }
    },
    mouth(c, F, x, y, r, dir, lw, o, P) {
      const t = o.t || 0, m = P.mood, mx = P.fx, ny = y + r * 0.36 + sin(t * 7) * r * 0.012, my = y + r * (m === "happy" ? 0.56 : 0.58);
      const zaehne = (yy, h) => { for (const s of [-1, 1]) { c.beginPath(); c.roundRect(mx + (s < 0 ? -r * 0.105 : 0), yy, r * 0.105, h, r * 0.025); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * 0.5); } };
      if (m === "happy") { c.beginPath(); c.moveTo(mx - r * 0.33, my - r * 0.06); c.quadraticCurveTo(mx, my + r * 0.5, mx + r * 0.33, my - r * 0.06); c.quadraticCurveTo(mx, my + r * 0.02, mx - r * 0.33, my - r * 0.06); c.closePath(); c.fillStyle = "#7a1f2b"; c.fill(); stroke(c, lw * 0.85); zaehne(my - r * 0.02, r * 0.15); }
      else if (m === "angry") { c.beginPath(); c.roundRect(mx - r * 0.25, my - r * 0.03, r * 0.5, r * 0.2, r * 0.05); c.fillStyle = "#7a1f2b"; c.fill(); stroke(c, lw * 0.8); zaehne(my - r * 0.03, r * 0.17); }
      else if (m === "sad") { zaehne(my + r * 0.05, r * 0.1); c.beginPath(); c.moveTo(mx - r * 0.24, my + r * 0.16); c.quadraticCurveTo(mx - r * 0.1, my - r * 0.02, mx, my + r * 0.05); c.quadraticCurveTo(mx + r * 0.1, my - r * 0.02, mx + r * 0.24, my + r * 0.16); stroke(c, lw * 0.9); }
      else { zaehne(my + r * 0.05, r * 0.14); c.beginPath(); c.moveTo(mx - r * 0.24, my - r * 0.03); c.quadraticCurveTo(mx - r * 0.1, my + r * 0.12, mx, my + r * 0.04); c.quadraticCurveTo(mx + r * 0.12, my + r * 0.12, mx + dir * 0 + r * 0.24, my - r * 0.03); stroke(c, lw * 0.95); }
      // Lider statt Brauen (die Brauen stecken unter dem Hut)
      if ((m === "angry" || m === "sad") && !o.blink) for (const s of [-1, 1]) {
        const ex = P.fx + s * P.gap, e = P.es, innen = m === "angry" ? 0.12 : -0.85, aussen = m === "angry" ? -0.95 : 0.0;
        c.save(); c.beginPath(); c.ellipse(ex, P.ey, e * 0.86, e * 1.04, 0, 0, TAU); c.clip();
        c.beginPath(); c.moveTo(ex - s * e, P.ey + e * innen); c.lineTo(ex + s * e, P.ey + e * aussen); c.lineTo(ex + s * e, P.ey - e * 1.3); c.lineTo(ex - s * e, P.ey - e * 1.3); c.closePath(); c.fillStyle = "#d99c70"; c.fill(); c.restore(); c.beginPath(); c.ellipse(ex, P.ey, e * 0.82, e, 0, 0, TAU); stroke(c, lw * 0.6);
        c.beginPath(); c.moveTo(ex - s * e * 0.95, P.ey + e * innen); c.lineTo(ex + s * e * 0.95, P.ey + e * aussen); c.strokeStyle = INK; c.lineWidth = lw * 1.35; c.stroke();
      }
      c.beginPath(); c.moveTo(mx - r * 0.1, ny - r * 0.05); c.quadraticCurveTo(mx, ny - r * 0.1, mx + r * 0.1, ny - r * 0.05); c.quadraticCurveTo(mx + r * 0.09, ny + r * 0.05, mx, ny + r * 0.075); c.quadraticCurveTo(mx - r * 0.09, ny + r * 0.05, mx - r * 0.1, ny - r * 0.05); c.closePath(); c.fillStyle = "#ff6f91"; c.fill(); stroke(c, lw * 0.6);
    },
  },
  front(c, F, x, y, r, dir, lw, o) {
    if (!(o.hut ?? 1) && !o.glatt) rein(c, x, y, r, dir, () => {   // ohne Hut: Wuschelschopf
      c.beginPath(); c.moveTo(-0.98, -0.05); c.lineTo(-1.02, -0.5); c.lineTo(-0.86, -0.52); c.lineTo(-0.8, -0.88); c.lineTo(-0.52, -0.84); c.lineTo(-0.28, -1.16); c.lineTo(-0.02, -0.98); c.lineTo(0.24, -1.2); c.lineTo(0.44, -0.9); c.lineTo(0.78, -0.92); c.lineTo(0.8, -0.58); c.lineTo(1.0, -0.42); c.lineTo(0.94, -0.12);
      c.lineTo(0.7, -0.42); c.lineTo(0.5, -0.3); c.lineTo(0.3, -0.5); c.lineTo(0.02, -0.32); c.lineTo(-0.2, -0.5); c.lineTo(-0.5, -0.28); c.lineTo(-0.72, -0.4); c.closePath(); c.fillStyle = FELL; c.fill(); stroke(c, lw / r);
    });
    hutUndOhren(c, x, y, r, dir, o, false, o.ohren ?? 1, o.hut ?? 1);
  },
};
const kopf = (c, x, y, r, o) => drawStyledHead(c, FARBE, STIL, x, y, r, { t: 0, ...o });

// ---------- Super ----------
const DAUER = { hoch: 0.35, hop: 0.42, fall: 0.4 }, TIEF = 130;
/** Bahn aus Startpunkt und Zeit (nach rechts gerechnet, links spiegelt der Aufrufer) */
function plan(x0, y0, F) {
  const linieX = F.W - F.GOAL_W, ab = linieX - 170, start = x0 + 60, n = clamp(Math.round((ab - start) / 340), 1, 4);
  return { x0, y0, start, ab, n, decke: F.latte - 114, yD: F.latte - 90, ende: DAUER.hoch + n * DAUER.hop + DAUER.fall, zx: linieX + 62, zy: F.G - 24 };
}
function ort(B, s) {
  if (s <= 0) return { x: B.x0, y: B.y0, p: 0, dreh: 0 };
  if (s < DAUER.hoch) { const u = s / DAUER.hoch; return { x: mix(B.x0, B.start, u), y: mix(B.y0, B.yD, u * u), p: 0, dreh: glatt(u) }; }
  s -= DAUER.hoch;
  if (s < B.n * DAUER.hop) { const u = s / DAUER.hop, q = u % 1; return { x: mix(B.start, B.ab, u / B.n), y: B.yD + TIEF * 4 * q * (1 - q), p: 1, dreh: 1 }; }
  s = min(DAUER.fall, s - B.n * DAUER.hop); const u = s / DAUER.fall;
  return { x: mix(B.ab, B.zx, u), y: mix(B.yD, B.zy, u * u), p: 2, dreh: 1 - glatt(u * 1.6) };
}
function hase(c, x, y, r, a, t, col = "ball", weht = 0) {   // Ball mit Ohren (Ohren zeigen in Richtung a, 0 = oben)
  c.save(); c.translate(x, y); c.rotate(a);
  c.save(); c.scale(r, r); c.lineJoin = "round";
  const P = [linie(-0.42, -0.75, -0.3 + weht, 1.75, -0.5 + weht * 1.6 + sin(t * 14) * 0.15), linie(0.42, -0.75, 0.3 + weht, 1.75, 0.3 + weht * 1.6 + sin(t * 14 + 1) * 0.15)], b = u => ohrB(u) * 1.45;
  for (const p of P) { flaeche(c, p, b); c.lineWidth = 0.62; c.strokeStyle = "#fff"; c.stroke(); }
  for (const p of P) { flaeche(c, p, b); c.lineWidth = 0.36; c.strokeStyle = INK; c.stroke(); c.fillStyle = FELL; c.fill(); flaeche(c, p, u => b(u) * 0.5, 0.15, 0.85); c.fillStyle = ROSA; c.fill(); }
  c.restore(); circ(c, 0, 0, r + 5); c.fillStyle = "#fff"; c.fill(); c.restore();
  drawBall(c, "klassik", x, y, r, col === "ball" ? t * 5 : 0);
}
/** Wiese, die kopfüber in der Luft hängt: zeigt den ganzen Weg und wo er aufhört */
function kopfWiese(c, B, auf, zu, t) {
  const l = B.start - 60, R = B.ab + 26, a = mix(l, R, zu), b = mix(l, R, auf), y = B.decke; if (b - a < 24) return;
  const h = 40, pfad = () => {
    c.beginPath(); c.moveTo(a, y); c.lineTo(a + 8, y - h * 0.7);
    for (let x = Math.ceil((a + 30) / 60) * 60; x < b - 20; x += 60) c.quadraticCurveTo(x - 30, y - h - 16 - 8 * sin(x * 0.05), x, y - h);
    c.lineTo(b - 8, y - h * 0.7); c.lineTo(b, y);
    for (let x = Math.floor(b / 17) * 17; x > a + 10; x -= 17) { const L = 11 + 7 * abs(sin(x * 1.7)); c.lineTo(x + 5 + sin(t * 3 + x * 0.02) * 3, y + L); c.lineTo(x - 3, y + 1); }
    c.closePath();
  };
  c.lineJoin = "round";
  pfad(); c.lineWidth = 30; c.strokeStyle = "rgba(167,123,255,.45)"; c.stroke(); c.lineWidth = 16; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#8a4f2c"; c.fill();
  c.save(); pfad(); c.clip(); c.fillStyle = "#39c75d"; c.fillRect(a, y - 17, b - a, 60); c.fillStyle = "#8af07a"; c.fillRect(a, y - 17, b - a, 6);
  c.fillStyle = "#6b3a1e"; for (let x = Math.ceil(a / 74) * 74; x < b; x += 74) { c.beginPath(); c.ellipse(x, y - 30, 9, 5, 0.3, 0, TAU); c.fill(); }
  c.restore();
  // Blumen wachsen nach unten
  for (let x = Math.ceil((a + 40) / 190) * 190; x < b - 30; x += 190) { const w = sin(t * 2 + x) * 5; c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x, y + 18, x + w, y + 28); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); for (let k = 0; k < 5; k++) { circ(c, x + w + cos(k * TAU / 5) * 8, y + 32 + sin(k * TAU / 5) * 8, 7); c.fillStyle = "#fff"; c.fill(); stroke(c, 2.5); } circ(c, x + w, y + 32, 6); c.fillStyle = GOLD; c.fill(); }
}
function band(c, P, lagen) {
  if (P.length < 2) return; c.lineJoin = c.lineCap = "round";
  for (const [w, col] of lagen) { c.beginPath(); const n = P.length; for (const s of [1, -1]) for (let j = 0; j < n; j++) { const i = s > 0 ? j : n - 1 - j, p = P[i], q = P[max(0, i - 1)], z = P[min(n - 1, i + 1)], d = hypot(z.x - q.x, z.y - q.y) || 1, b = w * (1 - i / (n - 1)) ** 0.8 * s; c.lineTo(p.x - (z.y - q.y) / d * b, p.y + (z.x - q.x) / d * b); } c.closePath(); c.fillStyle = col; c.fill(); }
}
function gegner(c, x, y, r, look, mood) {
  drawStyledHead(c, { skin: "#aab4c8", hair: "#5b6680" }, { face: { blush: false } }, x, y, r, { dir: -1, look, mood });
}
function super_(c, k, F) {
  const t = k * 2.63, s = t - 0.13;
  c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); }
  const B = plan(505, 575, F), O = ort(B, s), da = s < B.ende, ys = F.G - 54;
  kopfWiese(c, B, glatt((s + 0.1) / 0.55), glatt((s - B.ende + 0.1) / 0.5), t);
  // Schatten am Boden: wo der Ball gerade ist
  for (const x of [420, 1350]) { c.beginPath(); c.ellipse(x, F.G + 2, 54, 10, 0, 0, TAU); c.fillStyle = "rgba(6,30,20,.35)"; c.fill(); }
  if (da) { c.beginPath(); c.ellipse(O.x, F.G + 3, 34, 8, 0, 0, TAU); c.fillStyle = "rgba(60,20,120,.45)"; c.fill(); }
  // Spur
  const T = []; for (let i = 0; i < 26; i++) { const q = s - i * 0.017; if (q < 0) break; T.push(ort(B, min(q, B.ende))); }
  if (s < B.ende + 0.1) {
    band(c, T, [[29, INK], [23, HUT], [14, "#c9a6ff"], [6, "#fff"]]);
    T.forEach((p, i) => { if (i % 7 === 4) stern(c, p.x + sin(i * 9) * 24, p.y + cos(i * 5) * 24, 13 * (1 - i / 34), i, GOLD, 3.5); });
  }
  // Tapser: Pfotenabdrücke an jeder Stelle, wo er die Decke berührt
  for (let i = 0; i <= B.n; i++) { const a = s - DAUER.hoch - i * DAUER.hop; if (a < 0 || a > 0.5) continue; const x = mix(B.start, B.ab, i / B.n), u = a / 0.5; c.globalAlpha = clamp((1 - u) * 2); for (let j = 0; j < 5; j++) { const w = 0.35 + j * 0.61; stern(c, x + cos(w) * (26 + 70 * u), B.decke + 8 + sin(w) * (18 + 52 * u), 13, w + u * 2, j % 2 ? "#fff" : GOLD, 3.5); } c.globalAlpha = 1; }
  const dy = s < 0.25 ? -10 * sin(clamp(s / 0.25) * PI) : 0, look = Math.atan2(O.y - ys, O.x - 420);
  kopf(c, 420, ys + dy, 54, { dir: 1, look, mood: s < 0.1 ? "angry" : s > B.ende - 0.05 ? "happy" : "", t });
  gegner(c, 1350, ys, 54, Math.atan2(O.y - ys, O.x - 1350), s > B.ende ? "sad" : "");
  if (s < 0.12) { const u = clamp((s + 0.13) / 0.25); for (let i = 0; i < 7; i++) { const w = i * TAU / 7; stern(c, B.x0 + cos(w) * (34 + 44 * u), B.y0 + sin(w) * (34 + 44 * u), 13, w, i % 2 ? "#c9a6ff" : GOLD, 3.5); } }
  if (da) hase(c, O.x, O.y, 24, O.dreh * PI, s, "ball", O.p === 1 ? 0.3 : O.p === 2 ? -0.35 : 0);
  else { // im Tor: der Ball guckt als Hase aus dem Zaubernebel
    const u = clamp((s - B.ende) / 0.35), x = B.zx, y = B.zy;
    for (let i = 0; i < 9; i++) { const w = PI + i / 8 * PI, d = 26 + 62 * u; stern(c, x + cos(w) * d * 0.8, y - 14 + sin(w) * d * 1.6, 15, w + u, i % 2 ? "#c9a6ff" : GOLD, 4); }
    hase(c, x, y - 34 * sin(u * PI), 24, 0, 0.2, "still");
    for (const [a, q] of [[-38, 19], [38, 19], [-16, 15], [18, 16]]) { circ(c, x + a * (0.6 + 0.4 * u), F.G - q * 0.7, q); stroke(c, 8); }
    for (const [a, q] of [[-38, 19], [38, 19], [-16, 15], [18, 16]]) { circ(c, x + a * (0.6 + 0.4 * u), F.G - q * 0.7, q); c.fillStyle = "#e9dcff"; c.fill(); }
  }
  c.restore();
}

// ---------- Jubel ----------
function haeschen(c, x, y, s, dir, t) {   // kleines Kaninchen für die Meisterfeier
  c.save(); c.translate(x, y); c.scale(s * dir, s); c.lineJoin = "round";
  const teile = [() => flaeche(c, linie(0.25, -0.75, -0.25, 1.1, -0.4 + sin(t * 9) * 0.2), u => ohrB(u) * 0.75), () => flaeche(c, linie(0.52, -0.75, 0.15, 1.1, 0.1), u => ohrB(u) * 0.75), () => circ(c, -0.92, -0.05, 0.24), () => { c.beginPath(); c.ellipse(-0.25, 0.05, 0.72, 0.52, 0, 0, TAU); }, () => circ(c, 0.38, -0.42, 0.46)];
  for (const [w, col] of [[0.62, "#fff"], [0.36, INK]]) for (const f of teile) { f(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  teile.forEach((f, i) => { f(); c.fillStyle = i === 2 ? "#fff" : "#fff3df"; c.fill(); });
  circ(c, 0.5, -0.48, 0.09); c.fillStyle = INK; c.fill(); circ(c, 0.82, -0.36, 0.09); c.fillStyle = "#ff6f91"; c.fill(); c.restore();
}
function pokal(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = "round";
  const teile = [() => { c.beginPath(); c.ellipse(-0.62, -0.95, 0.3, 0.32, 0, 0, TAU); c.moveTo(0.92, -0.95); c.ellipse(0.62, -0.95, 0.3, 0.32, 0, 0, TAU); }, () => { c.beginPath(); c.moveTo(-0.68, -1.4); c.lineTo(0.68, -1.4); c.quadraticCurveTo(0.62, -0.5, 0.14, -0.42); c.lineTo(0.14, -0.2); c.lineTo(0.42, 0); c.lineTo(-0.42, 0); c.lineTo(-0.14, -0.2); c.lineTo(-0.14, -0.42); c.quadraticCurveTo(-0.62, -0.5, -0.68, -1.4); c.closePath(); }];
  teile[1](); c.lineWidth = 0.62; c.strokeStyle = "#fff"; c.stroke();
  teile[0](); c.lineWidth = 0.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.14; c.strokeStyle = GOLD; c.stroke();
  teile[1](); c.lineWidth = 0.3; c.strokeStyle = INK; c.stroke(); c.fillStyle = GOLD; c.fill();
  c.fillStyle = "#fff6c2"; c.fillRect(-0.46, -1.24, 0.14, 0.5); c.restore();
}
/** Zauberhut verkehrt herum (Öffnung oben), hinten = Rückwand mit dunkler Öffnung, sonst Vorderseite */
function hutKopfueber(c, x, y, r, hinten, t) {
  rein(c, x, y, r, 1, () => {
    const K = linie(0, 0.1, PI, 1.35, 1.9 + sin(t * 4) * 0.15, 0.4, 24), b = u => 0.05 + 0.85 * (1 - u) ** 1.05, e = K.at(-1);
    if (hinten) { c.strokeStyle = "#fff"; c.lineWidth = 0.32; flaeche(c, K, b); c.stroke(); c.beginPath(); c.ellipse(0, 0, 1.45, 0.36, 0, 0, TAU); c.stroke(); sternPfad(c, e.x, e.y, 0.2); c.lineWidth = 0.42; c.stroke(); c.beginPath(); c.ellipse(0, 0, 1.45, 0.36, 0, 0, TAU); c.fillStyle = HUT; c.fill(); stroke(c, 0.09); c.beginPath(); c.ellipse(0, 0, 0.95, 0.22, 0, 0, TAU); c.fillStyle = "#220b57"; c.fill(); stroke(c, 0.07); return; }
    flaeche(c, K, b); stroke(c, 0.17); c.fillStyle = HUT; c.fill();
    c.save(); flaeche(c, K, b); c.clip(); flaeche(c, K.map(p => ({ ...p, x: p.x - p.nx * b(p.u) * 0.7, y: p.y - p.ny * b(p.u) * 0.7 })), u => b(u) * 0.34); c.fillStyle = HUT_D; c.fill(); c.restore();
    c.beginPath(); c.ellipse(0, 0, 1.45, 0.36, 0, 0, PI); c.ellipse(0, 0, 0.95, 0.22, 0, PI, 0, true); c.closePath(); c.fillStyle = HUT; c.fill(); stroke(c, 0.09);
    c.beginPath(); c.ellipse(0, -0.02, 1.25, 0.29, 0, 0.15, PI - 0.15); c.strokeStyle = HUT_H; c.lineWidth = 0.05; c.stroke();
    c.beginPath(); c.moveTo(-0.8, 0.29); c.quadraticCurveTo(0, 0.52, 0.8, 0.29); c.lineTo(0.68, 0.46); c.quadraticCurveTo(0, 0.68, -0.68, 0.46); c.closePath(); c.fillStyle = GOLD; c.fill(); stroke(c, 0.07);
    stern(c, e.x, e.y, 0.19, t, GOLD, 0.075);
  });
}
function funkeln(c, r, u, n, w0 = 0) { for (let i = 0; i < n; i++) { const w = w0 + i * TAU / n; c.globalAlpha = clamp((1 - u) * 3); stern(c, cos(w) * r * (0.9 + 0.9 * u), sin(w) * r * (0.9 + 0.9 * u), r * 0.17, w + u * 3, i % 2 ? "#c9a6ff" : GOLD, r * 0.05); } c.globalAlpha = 1; }

// Der Hut verschluckt ihn, nur die Ohren gucken heraus, dann springt er wieder heraus
function torreaktion(c, r, k, dir) {
  const t = k * 2.2, boden = r;
  c.beginPath(); c.ellipse(0, boden + 3, r * 0.95, r * 0.15, 0, 0, TAU); c.fillStyle = "rgba(6,16,50,.35)"; c.fill();
  if (k < 0.5) {
    const w = clamp(k / 0.28) ** 2, y = w * r * 1.25, q = 1 - 0.0 * w, wack = k > 0.28 ? sin(k * 60) * 0.07 : 0;
    if (k < 0.28) { c.save(); c.beginPath(); c.rect(-3 * r, -3 * r, 6 * r, 4.1 * r); c.clip(); const o = { dir, look: -PI / 2, mood: "happy", t }; hutUndOhren(c, 0, y, r, dir, o, true); c.save(); c.beginPath(); c.rect(-2 * r, y - r * 0.6, 4 * r, 4 * r); c.clip(); kopf(c, 0, r * 0.1 * w, r, { ...o, mood: "", hut: 0, ohren: 0, glatt: 1 }); c.restore(); hutUndOhren(c, 0, y, r, dir, o, false); c.restore(); }
    else { c.save(); c.translate(0, boden); c.rotate(wack); c.translate(0, -boden); const o = { mood: k < 0.36 ? "" : "happy", t: k * 9 }; hutUndOhren(c, 0, y, r * q, dir, o, true); hutUndOhren(c, 0, y, r * q, dir, o, false);
      // Augen blinzeln aus dem Spalt unter der Krempe
      c.restore(); }
  } else {
    const u = clamp((k - 0.5) / 0.42), y = -r * 1.15 * 4 * u * (1 - u);
    if (u < 1) { c.save(); c.translate(0, -r * 0.1); funkeln(c, r, u, 10, 0.3); c.restore(); }
    c.save(); c.translate(0, y); c.rotate(dir * (u < 1 ? glatt(u) * TAU : 0)); c.translate(0, r * 0.25 * (u < 1 ? 1 : 0)); kopf(c, 0, 0, r * (u < 1 ? 0.88 : 1), { dir, look: dir > 0 ? 0 : PI, mood: "happy", t }); c.restore();
  }
}
// Der Riesenhut schwebt kopfüber, Kaninchen springen heraus, zuletzt er selbst mit dem Pokal zwischen den Ohren
function meister(c, r, k, dir) {
  c.save(); c.scale(dir, 1);
  const t = k * 3, hy = r * 0.78 + sin(t * 3) * r * 0.05, auf = glatt((k - 0.42) / 0.28), R = r * 1.2;
  for (let i = 0; i < 9; i++) { const w = -PI / 2 + (i - 4) * 0.36 + sin(t) * 0.05; c.beginPath(); c.moveTo(cos(w - 0.07) * r * 0.4, hy + sin(w - 0.07) * r * 0.2); c.lineTo(cos(w - 0.08) * r * 5, hy + sin(w - 0.08) * r * 5); c.lineTo(cos(w + 0.08) * r * 5, hy + sin(w + 0.08) * r * 5); c.closePath(); c.fillStyle = i % 2 ? "rgba(255,216,74,.22)" : "rgba(201,166,255,.25)"; c.globalAlpha = clamp(k * 5); c.fill(); } c.globalAlpha = 1;
  if (k > 0.6) for (let i = 0; i < 8; i++) { const q = (i * 0.37 + t * 0.35) % 1, x = (i / 7 - 0.5) * r * 4.2; c.globalAlpha = clamp(q * 4) * clamp((1 - q) * 4); stern(c, x, r * 2.1 - q * r * 5, r * 0.11, t * 2 + i, i % 2 ? "#fff" : GOLD, r * 0.04); } c.globalAlpha = 1;
  hutKopfueber(c, 0, hy, R, true, t);
  c.save(); c.beginPath(); c.rect(-r * 3, -r * 5, r * 6, r * 5 + hy + r * 0.1); c.clip();
  if (k < 0.42) { const u = glatt((k - 0.02) / 0.2); c.save(); c.translate(0, hy + r * (1.35 - 0.55 * u)); hutUndOhren(c, 0, 0, r, 1, { mood: "happy", t }, true, 1, 0); hutUndOhren(c, 0, 0, r, 1, { mood: "happy", t }, false, 1, 0); c.restore(); }
  else { const y = mix(hy + r, -r * 0.42, auf); kopf(c, 0, y, r * 0.94, { dir: 1, look: -PI / 2 + 0.6, mood: "happy", t, hut: 0 }); pokal(c, 0, y - r * 0.86, r * 0.74 * glatt(auf * 1.5)); }
  c.restore();
  hutKopfueber(c, 0, hy, R, false, t);
  // Kaninchen hüpfen im Bogen heraus und bleiben neben dem Hut in der Luft (Schwerkraft spinnt)
  [[-1, 0.2], [1, 0.27], [-1, 0.5], [1, 0.57]].forEach(([s, ab], i) => { const u = clamp((k - ab) / 0.24); if (u <= 0) return; const zx = s * r * (i < 2 ? 1.72 : 1.8), zy = i < 2 ? r * 1.65 : -r * 1.15 - r * 0.1; const x = mix(s * r * 0.5, zx, u), y = mix(hy - r * 0.3, zy, u) - sin(u * PI) * r * 1.2 + (u === 1 ? sin(t * 5 + i) * r * 0.06 : 0); haeschen(c, x, y, r * 0.42, s * (i < 2 ? -1 : -1), t + i); });
  c.restore();
}

export default {
  id: "zauber", name: "Hoppla", superName: "Hoppel-Kopfüber",
  idee: "Er wollte ein Kaninchen aus dem Hut zaubern, jetzt hat er selbst die Ohren: Sie sind durch den viel zu großen Hut gewachsen und zeigen seine Laune.",
  regel: "Der Ball bekommt Hasenohren und fällt in 0,35 s nach oben an eine Wiese, die verkehrt herum in der Luft hängt (Ball bei y 324). Dort hoppelt er kopfüber zum Tor: je Hopser 0,42 s und etwa 340 weit, dabei taucht er 130 tief ab. 170 vor dem Tor endet die Wiese, er fällt in 0,4 s unter der Latte hinein. Zusammen etwa 2 s.",
  abwehr: "Im tiefsten Punkt eines Hopsers hochspringen oder am Ende der Wiese warten. Preis: 1,2 s lang Hasenohren, man kann nur noch hoppeln statt laufen (Tempo 70 %).",
  kopf, super: super_, torreaktion, meister,
};
