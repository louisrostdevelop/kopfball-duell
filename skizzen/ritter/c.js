// Sir Schepper: von weitem ein Ritter mit rotem Helmbusch, von nah sitzt da sein adoptierter Drache.
// Kopf, Drache und Rüstung sind in Einheiten des Kopfradius gezeichnet (x nach vorn = Blickrichtung).
import { INK, TAU, circ, shade, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead, mouthStd, star } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const STAHL = "#b4c6e4", BLAU = "#5f7fc4", GOLD = "#ffc233", ROT = "#f0354b", BAUCH = "#ffb03b", HAAR = "#d9571e";
const FIGUR = { skin: "#f4c49c", hair: HAAR };
const { sin, cos, PI, min, max, abs, floor } = Math;
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, weich = k => { k = cl(k); return k * k * (3 - 2 * k); };
const oval = (x, y, a, b = a, w = 0) => c => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const vieleck = P => c => { c.beginPath(); P.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); };
const teil = (c, pfad, farbe, w) => { pfad(c); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const rand = (c, pfade, w) => { c.lineJoin = c.lineCap = "round"; c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = w * 3.8; pfade.forEach(p => { p(c); c.stroke(); c.fill(); }); };
/** Einheitsraum: Radius 1, Blick nach +x */
const raum = (c, x, y, r, dir, fn) => { c.save(); c.translate(x, y); c.scale(r * dir, r); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
const stahl = (c, dir, f = STAHL, R = 1) => { const g = c.createRadialGradient(-0.4 * dir * R, -0.5 * R, 0.1 * R, 0, 0, 1.15 * R); g.addColorStop(0, "#fff"); g.addColorStop(0.35, shade(f, 0.2)); g.addColorStop(0.72, f); g.addColorStop(1, shade(f, -0.35)); return g; };

// ---------- Drache ----------
// d: { t, mood, flap (Flügelschlag 0..1 oder undefined), hebe }
function drachenTeile(d) {
  const { t = 0, mood = "" } = d, sad = mood === "sad", wild = mood === "happy" || mood === "angry";
  const wag = sin(t * (wild ? 9 : 3)) * (sad ? 0.02 : 0.07), f = d.flap ?? (wild ? 0.75 + 0.35 * sin(t * 12) : sad ? 0.12 : 0.62 + 0.1 * sin(t * 3));
  // Schwanz: nach hinten geschwungen wie eine Helmfeder
  const A = [[-0.5, -1.02], [-1.35, -1.3], [sad ? -1.72 : -1.86, (sad ? -0.8 : -0.75) + wag], [sad ? -1.2 : -1.52 + wag, sad ? 0.25 : -0.3]], L = [], R = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14, v = 1 - u, b = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], e = [-v * v, v * v - 2 * v * u, 2 * v * u - u * u, u * u];
    const p = j => A.reduce((s, q, n) => s + q[j] * b[n], 0), q = j => A.reduce((s, z, n) => s + z[j] * e[n], 0), n = Math.hypot(q(0), q(1)), w = mix(0.27, 0.06, u);
    L.push([p(0) - q(1) / n * w, p(1) + q(0) / n * w]); R.unshift([p(0) + q(1) / n * w, p(1) - q(0) / n * w]);
  }
  const [ex, ey] = A[3];
  const spitze = c => { c.beginPath(); c.moveTo(ex - 0.02, ey - 0.08); c.quadraticCurveTo(ex - 0.32, ey + 0.02, ex - 0.22, ey + 0.13); c.quadraticCurveTo(ex - 0.08, ey + 0.16, ex + 0.1, ey + 0.4); c.quadraticCurveTo(ex + 0.17, ey + 0.16, ex + 0.26, ey + 0.08); c.quadraticCurveTo(ex + 0.25, ey - 0.06, ex - 0.02, ey - 0.08); c.closePath(); };
  // Flügel: Gelenk an der Schulter, Spannweite über f
  const fluegel = (sx, sy, g, s) => c => {
    const h = mix(0.1, -0.86, g) * s, b = mix(-0.75, -0.62, g) * s; c.beginPath(); c.moveTo(sx + 0.1, sy); c.quadraticCurveTo(sx - 0.05, sy + h * 0.75, sx + b, sy + h);
    c.quadraticCurveTo(sx + b * 0.98, sy + h * 0.72, sx + b * 1.32, sy + h * 0.45 + 0.02); c.quadraticCurveTo(sx + b * 0.95, sy + h * 0.42, sx + b * 0.92, sy + h * 0.12 + 0.08); c.quadraticCurveTo(sx + b * 0.55, sy + h * 0.2, sx - 0.15, sy + 0.2); c.closePath();
  };
  const kx = sad ? -0.1 : -0.2 + (mood === "angry" ? 0.1 : 0), ky = (sad ? -1.3 : -1.68) + sin(t * (wild ? 9 : 2.4)) * 0.025;
  const kopf = c => { c.beginPath(); c.moveTo(kx - 0.36, ky + 0.02); c.bezierCurveTo(kx - 0.36, ky - 0.42, kx + 0.14, ky - 0.42, kx + 0.2, ky - 0.13); c.bezierCurveTo(kx + 0.56, ky - 0.16, kx + 0.58, ky + 0.26, kx + 0.26, ky + 0.26); c.bezierCurveTo(kx + 0.02, ky + 0.34, kx - 0.36, ky + 0.32, kx - 0.36, ky + 0.02); c.closePath(); };
  const horn = (x, s) => { const z = sad ? -0.24 : -0.12; return vieleck([[kx + x - 0.09, ky - 0.2], [kx + x + z * s, ky - (sad ? 0.38 : 0.56) * s], [kx + x + 0.1, ky - 0.24]]); };
  const rumpf = c => { c.beginPath(); c.moveTo(-0.86, -0.72); c.bezierCurveTo(-0.95, -1.25, -0.6, -1.35, kx - 0.3, ky + 0.05); c.lineTo(kx + 0.18, ky + 0.12); c.bezierCurveTo(kx + 0.12, -1.2, -0.02, -1.1, -0.1, -0.86); c.quadraticCurveTo(-0.5, -0.94, -0.86, -0.72); c.closePath(); };
  return { schwanz: vieleck([...L, ...R]), spitze, hinten: fluegel(-0.35, -1.25, f * 0.94, 0.88), vorn: fluegel(-0.6, -1.12, f, 1), kopf, h1: horn(-0.2, 0.9), h2: horn(0.03, 1), rumpf, kx, ky };
}
const alle = D => [D.schwanz, D.spitze, D.hinten, D.vorn, D.h1, D.h2, D.kopf, D.rumpf];
function dracheHinten(c, D, w) {
  teil(c, D.hinten, "#c9760f", w); teil(c, D.schwanz, ROT, w); teil(c, D.spitze, BAUCH, w);
}
function dracheVorn(c, D, w, d) {
  const { kx, ky } = D, m = d.mood || "", zu = m === "happy" || d.blink;
  teil(c, D.vorn, BAUCH, w);
  c.save(); D.vorn(c); c.clip(); c.beginPath(); for (const e of [[-1.0, -1.9], [-1.35, -1.5], [-1.2, -1.15]]) { c.moveTo(-0.62, -1.06); c.lineTo(...e); } c.strokeStyle = "#d9750f"; c.lineWidth = w * 0.55; c.stroke(); c.restore();
  teil(c, D.h1, "#e8d7a8", w * 0.8); teil(c, D.rumpf, ROT, w);
  c.save(); D.rumpf(c); c.clip(); teil(c, oval(kx + 0.13, -1.08, 0.2, 0.42, 0.15), BAUCH); D.rumpf(c); stroke(c, w); c.restore();
  teil(c, D.h2, "#fff3cf", w * 0.8); teil(c, D.kopf, ROT, w);
  c.save(); D.kopf(c); c.clip(); teil(c, oval(kx + 0.3, ky + 0.25, 0.3, 0.13), BAUCH); teil(c, oval(kx - 0.16, ky - 0.2, 0.12, 0.05, -0.5), "rgba(255,255,255,.55)"); c.restore();
  teil(c, oval(kx + 0.4, ky - 0.01, 0.035), INK);
  const ex = kx + 0.06, ey = ky - 0.04;
  if (zu) { c.beginPath(); c.arc(ex, ey + 0.04, 0.09, PI * 1.05, PI * 1.95); stroke(c, w * 0.8); }
  else {
    teil(c, oval(ex, ey, 0.12, 0.145), "#fff", w * 0.5); teil(c, oval(ex + 0.035, ey + (m === "sad" ? 0.05 : 0.01), 0.07, 0.085), INK); teil(c, oval(ex + 0.01, ey - 0.025, 0.027), "#fff");
    if (m === "angry" || m === "sad") { const s = m === "angry" ? 1 : -1; c.beginPath(); c.moveTo(ex - 0.13, ey - 0.13 - 0.05 * s); c.lineTo(ex + 0.13, ey - 0.13 + 0.05 * s); stroke(c, w * 0.9); }
  }
  c.beginPath(); if (m === "sad") c.arc(kx + 0.3, ky + 0.24, 0.08, PI * 1.1, PI * 1.9); else { c.moveTo(kx + 0.16, ky + 0.12); c.quadraticCurveTo(kx + 0.3, ky + 0.23, kx + 0.44, ky + 0.12); } stroke(c, w * 0.6);
}
/** Der Drache ist kleiner als sein Zeichenraum; Ankerpunkt ist sein Sitzplatz oben auf dem Helm */
const KLEIN = 0.8, aufHelm = (c, hub, fn) => { c.save(); c.translate(-0.42, -0.9 - hub); c.scale(KLEIN, KLEIN); c.translate(0.44, 0.9); fn(); c.restore(); };
const pfoten = (c, w) => { for (const x of [-0.66, -0.3]) teil(c, oval(x, -Math.sqrt(1 - x * x) + 0.05, 0.11, 0.085, x * 0.9), ROT, w * 0.8); };

// ---------- Helm ----------
/** Visier dreht um die Ohrbolzen: a = Winkel der Unterkante über der Waagerechten (Grad): -48 zu, 26 offen, 50 ganz hoch */
function visierTeile(a) {
  const g = PI / 180, hy = -0.04, y = (q, R = 1.03) => hy - sin(min(q, 90) * g) * R, m = (a + 38) * g, hl = [-0.96, hy], hr = [0.97, hy];
  const T = [0.16, y(a + 78)], B = [0.2, y(a)], S = [0.3 + 1.02 * cos(m * 0.86), hy - sin(m) * 1.24 + 0.06];
  const bogen = (c, p, q, n) => n ? c.bezierCurveTo(p[0], mix(p[1], q[1], 0.6), mix(p[0], q[0], 0.4), q[1], q[0], q[1]) : c.bezierCurveTo(mix(q[0], p[0], 0.4), p[1], q[0], mix(q[1], p[1], 0.6), q[0], q[1]);
  const seite = h => c => { c.beginPath(); c.moveTo(...h); bogen(c, h, T, 1); c.lineTo(...S); c.lineTo(...B); bogen(c, B, h, 0); c.closePath(); };
  return { nah: seite(hl), fern: seite(hr), T, B, S, hl, hr, a, kante: c => { c.beginPath(); c.moveTo(...hl); bogen(c, hl, B, 1); c.lineTo(...S); } };
}
const bolzen = [oval(-0.98, -0.04, 0.17), oval(0.99, -0.04, 0.12)];
const FENSTER = c => { c.moveTo(-0.5, -0.12); c.bezierCurveTo(-0.5, -0.66, 0.78, -0.66, 0.8, -0.12); c.lineTo(0.74, 0.34); c.quadraticCurveTo(0.56, 0.78, 0.14, 0.8); c.quadraticCurveTo(-0.32, 0.76, -0.46, 0.34); c.closePath(); };
function schale(c, w, dir) {
  c.beginPath(); c.arc(0, 0, 1 - w, 0, TAU); FENSTER(c); c.fillStyle = stahl(c, dir); c.fill("evenodd");
  c.beginPath(); FENSTER(c); c.lineWidth = w * 2.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = w * 1.1; c.strokeStyle = GOLD; c.stroke();
  for (const [x, y] of [[-0.72, 0.36], [-0.5, 0.67], [-0.18, 0.86]]) teil(c, oval(x, y, 0.045), "#fff", w * 0.45);
}
function visier(c, V, w, dir, wut, look = 0, leer = false) {
  const zu = V.a < -20;
  teil(c, V.fern, shade(BLAU, -0.35), w);
  const g = c.createLinearGradient(-0.7, V.T[1], 0.5, V.B[1] + 0.2); g.addColorStop(0, "#c4d8ff"); g.addColorStop(0.4, "#86a4e4"); g.addColorStop(1, BLAU); teil(c, V.nah, g, w);
  c.save(); V.nah(c); c.clip(); V.kante(c); c.strokeStyle = GOLD; c.lineWidth = w * 3; c.stroke(); V.kante(c); stroke(c, w); c.beginPath(); c.moveTo(V.T[0], V.T[1]); c.lineTo(...V.S); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = w * 1.9; c.stroke(); c.restore(); V.nah(c); stroke(c, w);
  const loch = (h, t, s, b) => [0, 1].map(i => V.hl[i] * h + V.T[i] * t + V.S[i] * s + V.B[i] * b);
  for (const q of zu ? [[0.05, 0.02, 0.4, 0.53], [0.02, 0.08, 0.58, 0.32], [0.2, 0.04, 0.28, 0.48]] : [[0.12, 0.3, 0.3, 0.28], [0.04, 0.24, 0.48, 0.24]]) teil(c, oval(...loch(...q), 0.05, zu ? 0.065 : 0.04), INK);
  if (zu) for (const s of [-1, 1]) {   // Sehschlitze, dahinter die Augen
    const x = 0.1 + s * 0.3, k = wut ? 0.12 : 0;
    const sp = c => { c.beginPath(); c.moveTo(x - 0.27, -0.17 + s * k); c.lineTo(x + 0.27, -0.17 - s * k); c.lineTo(x + 0.24, 0.1); c.quadraticCurveTo(x, 0.4, x - 0.24, 0.1); c.closePath(); };
    teil(c, sp, INK, w * 1.1); if (leer) continue;
    const px = x + cos(look) * dir * 0.075, py = 0.03 + sin(look) * 0.06;
    c.save(); sp(c); c.clip(); teil(c, sp, "#fff"); teil(c, oval(px, py, 0.1, 0.11), INK); teil(c, oval(px - 0.035 * dir, py - 0.04, 0.035), "#fff"); c.restore();
    sp(c); stroke(c, w * 0.8); if (wut) { c.beginPath(); c.moveTo(x - 0.27, -0.17 + s * k); c.lineTo(x + 0.27, -0.17 - s * k); stroke(c, w * 1.7); }
  }
  bolzen.forEach((b, i) => { teil(c, b, GOLD, w); if (!i) teil(c, oval(-0.98, -0.04, 0.05), INK); });
}
const pony = (c, w) => { teil(c, vieleck([[-0.6, -0.8], [-0.52, -0.2], [-0.32, -0.42], [-0.18, -0.3], [0.02, -0.45], [0.2, -0.33], [0.4, -0.46], [0.6, -0.34], [0.8, -0.1], [0.9, -0.8]]), HAAR, w * 0.8); };

function winkel(o) {
  const t = o.t || 0, m = o.mood || ""; if (o.visier !== undefined) return o.visier;
  if (m === "angry") return -48 + max(0, sin(t * 11)) * 3;
  if (m === "happy") return 47 + abs(sin(t * 8)) * 8;
  if (m === "sad") return 4 + sin(t * 2) * 1.5;
  const p = t % 5; return p > 4.2 && p < 4.75 ? mix(-46, 27, cl((p - 4.45) / 0.3)) : 27 + sin(t * 5) * 1.5 + (p < 0.5 ? sin(p * 40) * 7 * (0.5 - p) : 0);   // fällt alle 5 s von selbst zu
}
const wolke = (c, x, y, s, a, w) => { c.globalAlpha = a; teil(c, c => { c.beginPath(); c.arc(x - s * 0.6, y, s * 0.55, PI * 0.5, PI * 1.5); c.arc(x, y - s * 0.35, s * 0.7, PI, TAU); c.arc(x + s * 0.65, y, s * 0.5, PI * 1.5, PI * 0.5); c.closePath(); }, "#fff", w); c.globalAlpha = 1; };

function ritter(c, x, y, r, o = {}) {
  const t = o.t || 0, m = o.mood || "", V = visierTeile(winkel(o)), d = { t, mood: m, blink: o.blink, flap: o.flap }, D = drachenTeile(d), hub = o.hub ?? (m === "happy" ? 0.05 + 0.04 * sin(t * 12) : 0), hoch = (c, fn) => aufHelm(c, hub, fn);
  
  drawStyledHead(c, FIGUR, {
    back(c, _, x, y, r, dir, lw) { raum(c, x, y, r, dir, () => { const w = lw / r; if (!o.ohneDrache) hoch(c, () => rand(c, alle(D), w / KLEIN)); rand(c, [V.nah, V.fern, ...bolzen], w); if (!o.ohneDrache) hoch(c, () => dracheHinten(c, D, w / KLEIN * 0.92)); }); },
    face: { eyeY: 0.02, browW: 1.15, browCol: () => shade(HAAR, -0.25), mouth(c, _, x, y, r, dir, lw, o, P) { mouthStd(c, P.fx, y + r * 0.44, r, dir, lw, P.mood, 0.95); } },
    front(c, _, x, y, r, dir, lw) {
      raum(c, x, y, r, dir, () => {
        const w = lw / r;
        c.save(); c.beginPath(); FENSTER(c); c.clip(); if (V.a > 35) { pony(c, w); } c.fillStyle = "rgba(10,18,48,.22)"; V.kante(c); c.save(); c.translate(0, 0.09); V.nah(c); c.fill(); c.restore(); c.restore();
        schale(c, w, dir); if (!o.ohneDrache) hoch(c, () => { dracheVorn(c, D, w / KLEIN * 0.92, d); }); if (!o.ohneDrache && hub < 0.2) pfoten(c, w);
        if (m === "sad") { const q = (t * 0.7) % 1, tx = -0.2, ty = 0.24 + q * 0.32; teil(c, c => { c.beginPath(); c.moveTo(tx, ty - 0.14); c.quadraticCurveTo(tx + 0.13, ty + 0.06, tx, ty + 0.1); c.quadraticCurveTo(tx - 0.13, ty + 0.06, tx, ty - 0.14); c.closePath(); }, "#5ecbff", w * 0.5); }
        visier(c, V, w, dir, m === "angry", o.look ?? (dir > 0 ? 0 : PI));
        if (m === "angry") for (const i of [0, 1]) { const q = (t * 0.9 + 0.2 + i * 0.5) % 1; wolke(c, 1.22 + q * 0.3, 0.6 - q * 0.75, 0.1 + q * 0.12, cl((1 - q) * 4), w * 0.7); }
      });
    },
  }, x, y, r, o);
}

// ---------- Rüstung des Balls ----------
// Teile: 0 Stiefel, 1 Brustpanzer, 2 Helm. Einheit: Ballradius 24 = 1
const RUEST = [
  (c, w, t) => { for (const s of [1, -1]) { const p = t * 15 + (s > 0 ? 0 : PI), x = s * 0.5 + sin(p) * 0.35, y = 1.75 + max(0, cos(p)) * -0.35; const f = c => { c.beginPath(); c.moveTo(x - 0.38, y - 0.75); c.lineTo(x + 0.22, y - 0.75); c.lineTo(x + 0.26, y - 0.25); c.quadraticCurveTo(x + 0.75, y - 0.2, x + 0.95, y + 0.24); c.lineTo(x - 0.4, y + 0.24); c.closePath(); }; teil(c, f, s > 0 ? BLAU : STAHL, w); c.beginPath(); c.moveTo(x - 0.38, y - 0.42); c.lineTo(x + 0.25, y - 0.42); c.strokeStyle = GOLD; c.lineWidth = w * 1.3; c.stroke(); } },
  (c, w) => { const f = c => { c.beginPath(); c.moveTo(-1.42, -0.1); c.lineTo(1.42, -0.1); c.bezierCurveTo(1.45, 1.1, 0.7, 1.55, 0, 1.6); c.bezierCurveTo(-0.7, 1.55, -1.45, 1.1, -1.42, -0.1); c.closePath(); }; teil(c, f, stahl(c, 1, STAHL, 1.5), w); c.save(); f(c); c.clip(); teil(c, c => { c.beginPath(); c.rect(-0.28, -0.2, 0.56, 2); }, ROT, w * 0.7); c.restore(); f(c); stroke(c, w); teil(c, oval(-1.4, 0, 0.42, 0.36, -0.3), GOLD, w); teil(c, oval(1.4, 0, 0.42, 0.36, 0.3), GOLD, w); },
  (c, w, t) => {
    teil(c, c => { const v = sin(t * 14) * 0.15; c.beginPath(); c.moveTo(0.1, -1.3); c.bezierCurveTo(-0.3, -2.6, -1.7, -2.5, -2.5, -1.5 + v); c.bezierCurveTo(-2, -1.55, -1.9, -1.2, -2.2, -0.75 + v); c.bezierCurveTo(-1.5, -1.3, -1, -1.2, -0.7, -0.9); c.closePath(); }, ROT, w);
    teil(c, c => { c.beginPath(); c.moveTo(-1.32, 0.35); c.bezierCurveTo(-1.5, -1.9, 1.3, -1.9, 1.3, -0.45); c.lineTo(2.05, 0.2); c.lineTo(1.1, 0.62); c.closePath(); }, stahl(c, 1, STAHL, 1.4), w);
    teil(c, c => { c.beginPath(); c.moveTo(-0.7, -0.5); c.lineTo(1.3, -0.45); c.lineTo(2.05, 0.2); c.lineTo(1.1, 0.62); c.lineTo(-0.6, 0.42); c.closePath(); }, BLAU, w * 0.9);
    for (const x of [0.12, 0.82]) { teil(c, oval(x, -0.2, 0.3, 0.27), "#fff", w * 0.9); teil(c, oval(x + 0.1, -0.17, 0.14), INK); }
    c.beginPath(); c.moveTo(-0.2, -0.62); c.lineTo(0.48, -0.36); c.lineTo(1.15, -0.62); stroke(c, w * 1.3); teil(c, oval(-0.75, 0, 0.26), GOLD, w * 0.9);
  },
];
// Stufen: je 0,4 s, dann fällt ein Teil ab; ohne Rüstung 1800
const STUFE = 0.4, TEMPO = [400, 700, 1100, 1800], SACK = [44, 30, 18, 0], X0 = 535, Y0 = 535, YZ = 538, XZ = 1700;
const weg = t => { let s = 0; for (let i = 0; i < 4; i++) { const u = i < 3 ? cl(t - i * STUFE, 0, STUFE) : max(0, t - 3 * STUFE); s += u * TEMPO[i]; } return s; };
const ENDE = 3 * STUFE + (XZ - X0 - weg(3 * STUFE)) / TEMPO[3];
const ort = t => { const i = min(3, floor(t / STUFE + 1e-6)), x = X0 + weg(t); return { i, x, y: mix(Y0, YZ, (x - X0) / (XZ - X0)) + SACK[i] * sin((t / STUFE - i) * PI) }; };
/** Abgefallenes Teil i zur Zeit t: fliegt hoch, prallt zweimal auf und bleibt liegen */
function gefallen(i, t, G) {
  const u = t - (i + 1) * STUFE; if (u < 0) return null; const p = ort((i + 1) * STUFE), g = 2600, b = G - [30, 34, 40][i];
  let x = p.x - 20 + min(u, 0.75) * [30, 10, 190][i], y = p.y - 420 * u + g * u * u / 2; const t1 = (420 + Math.sqrt(420 * 420 + 2 * g * (b - p.y))) / g;
  if (u > t1) { const q = u - t1, d = 0.26; y = q < d ? b - 4 * 38 * (q / d) * (1 - q / d) : b; }
  return { x, y, a: min(u, t1 + 0.2) * [9, -7, 6][i], u, boden: max(0, u - t1), t1 };
}

const knall = (c, x, y, k, s = 1) => { if (k < 0 || k > 1) return; c.save(); c.globalAlpha = cl((1 - k) * 2); c.lineCap = "round"; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, q = (46 + 50 * k) * s, e = q + (30 * (1 - k) + 8) * s; for (const [l, f] of [[14, INK], [7, i % 2 ? GOLD : "#fff"]]) { c.beginPath(); c.moveTo(x + cos(a) * q, y + sin(a) * q); c.lineTo(x + cos(a) * e, y + sin(a) * e); c.strokeStyle = f; c.lineWidth = l; c.stroke(); } } c.restore(); };
const schatten = (c, x, y, w, G) => { const q = cl(1 - (G - y) / 500, 0.3, 1); teil(c, oval(x, G + 2, w * q, 11 * q), "rgba(5,20,30,.3)"); };
/** Funken in Rautenform, n Stück, Fortschritt k */
const funken = (c, x, y, k, R, n, w) => { for (let i = 0; i < n; i++) { const a = -PI / 2 + ((i * 0.618) % 1 - 0.5) * 2.7, q = (0.45 + (i * 0.37) % 0.55) * R, X = x + cos(a) * q * k * 1.1, Y = y + sin(a) * q * k * 1.3 + R * 0.7 * k * k, s = R * 0.062 * (1.5 - k * 0.7); c.save(); c.globalAlpha = cl((1.15 - k) * 3); c.translate(X, Y); c.rotate(i + k * 5); teil(c, vieleck([[0, -s * 1.4], [s, 0], [0, s * 1.4], [-s, 0]]), [GOLD, ROT, "#fff", "#7fb2ff"][i % 4], w); c.restore(); } };

const GEGNER = { skin: "#aab4c6", hair: "#5c667a" };

export default {
  id: "ritter-c", name: "Sir Schepper", superName: "Schepperschuss",
  idee: "Ein Ritter, der den Drachen nicht besiegt, sondern adoptiert hat: Von weitem trägt er einen roten Helmbusch, von nah sitzt da sein kleiner Drache. Das Visier klappert je nach Laune auf und zu.",
  regel: "Der Ball trägt drei Rüstungsteile und trampelt schwer los. Alle 0,4 s fällt scheppernd eins ab (Stiefel, Panzer, Helm), und er wird schneller: 400, 700, 1100, dann nackt 1800 px/s. Trefferradius dabei 42, 36, 30, 24; in jeder Stufe sackt er kurz durch (44, 30, 18, 0 px). Etwa 1,4 s bis ins Tor.",
  abwehr: "Jede Berührung stoppt ihn, die Rüstung zerfällt. Früh entgegenlaufen ist leicht, aber jedes Teil, das noch dran war, scheppert dir auf den Kopf: 0,4 s halbes Lauf- und Sprungtempo je Teil (höchstens 1,2 s). Wer den schnellen nackten Ball hält, zahlt nichts.",
  kopf(c, x, y, r, o) { ritter(c, x, y, r, o); },
  super(c, k, F) {
    const { W, G, dir } = F, t = k / 0.8 * ENDE, tb = min(t, ENDE), p = ort(tb), im = k >= 0.8 - 1e-6;
    c.save(); if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); } c.lineJoin = c.lineCap = "round";
    // Schütze
    schatten(c, 420, G - 54, 60, G); ritter(c, 420, G - 54 - (im ? abs(sin((k - 0.8) * 20)) * 60 : 0), 54, { dir: 1, look: 0, t: t + 1, mood: im ? "happy" : k < 0.14 ? "angry" : "" });
    // Spur: Stahlband, das mit jeder Stufe länger und spitzer wird
    if (!im || k < 0.86) {
      const lang = [0, 0.17, 0.2, 0.2][p.i], P = []; if (lang) for (let i = 0; i <= 16; i++) { const u = tb - lang * i / 16; if (u < 0) break; P.push(ort(u)); }
      const band = (b, f, l, w) => { const n = max(2, P.length * l | 0), Q = P.slice(0, n); if (Q.length < 2) return; c.beginPath(); Q.forEach((q, i) => c.lineTo(q.x, q.y - b * (1 - i / (Q.length - 1)))); [...Q].reverse().forEach((q, i) => c.lineTo(q.x, q.y + b * (i / (Q.length - 1)))); c.closePath(); if (w) stroke(c, w); c.fillStyle = f; c.fill(); };
      const b = [30, 32, 32, 30][p.i]; band(b, "#8fb0ff", 1, 12); band(b * 0.7, "#fff", 0.85); band(b * 0.36, ROT, 0.7);
    }
    // liegende und fallende Teile mit Scheppern
    for (let i = 0; i < 3; i++) {
      const q = gefallen(i, t, G); if (!q) continue; const s = ort((i + 1) * STUFE); schatten(c, q.x, q.y, 44, G); knall(c, s.x, s.y, q.u / 0.3, 1);
      if (q.boden > 0 && q.boden < 0.3) { c.globalAlpha = 1 - q.boden / 0.3; for (const s of [-1, 1]) for (const n of [0, 1]) { c.beginPath(); c.arc(q.x, G - 20, 52 + n * 20 + q.boden * 60, s > 0 ? -0.75 : PI + 0.15, s > 0 ? -0.15 : PI + 0.75); c.strokeStyle = "#fff"; c.lineWidth = 7; c.stroke(); } c.globalAlpha = 1; }
      raum(c, q.x, q.y, 32, 1, () => { c.rotate(q.a); c.translate(0, [-1.1, -0.75, 0.4][i]); RUEST[i](c, 0.17, 0.4); });
    }
    // Verteidiger springt zu früh: der Ball wird schneller als gedacht und saust drunter durch
    const j = cl((k - 0.5) / 0.36), vy = G - 54 - sin(j * PI) * 205; schatten(c, 1350, vy, 60, G);
    drawStyledHead(c, GEGNER, { face: { brow: "heavy", blush: false } }, 1350, vy, 54, { dir: k > 0.7 ? 1 : -1, look: k > 0.7 ? 0.2 : PI - (j > 0 ? 0.6 : 0), mood: k > 0.78 ? "sad" : "", t });
    // Ball
    const bx = im ? min(1722, p.x + (k - 0.8) * 250) : p.x, by = im ? min(G - 26, p.y + ((k - 0.8) * 9) ** 2 * 60) : p.y; schatten(c, bx, by, 34, G);
    if (!im && p.i < 1) for (let i = 1; i < 5; i++) { const u = tb - i * 0.075; if (u > 0) { const q = ort(u); wolke(c, q.x - 34, G - 14 - i * 5, 12 + i * 4, 1 - i * 0.18, 5); } }
    drawBall(c, "klassik", bx, by, 24, bx / 40);
    if (!im) raum(c, bx, by, 29, 1, () => { c.rotate(sin(tb * 30) * 0.06); for (const i of [0, 1, 2]) if (i >= p.i) RUEST[i](c, 0.17, tb); });
    if (im) { const q = (k - 0.8) / 0.2; knall(c, 1690, 520, q / 0.9, 1.15); funken(c, 1690, 540, q, 130, 16, 4); }
    c.restore();
  },
  // Jubel: Ducken, Sprung mit Visier-Salut, Visier knallt beim Landen zu, grinst schief wieder hervor
  torreaktion(c, r, k, dir) {
    const s = sin(cl((k - 0.18) / 0.44) * PI), land = cl((k - 0.62) / 0.12), auf = weich((k - 0.8) / 0.12), t = k * 2, drueck = k < 0.18 ? sin(k / 0.18 * PI) * 0.12 : k > 0.62 ? sin(land * PI) * 0.14 : 0;
    c.save(); c.translate(dir * r * 0.16, -s * r * 0.8); c.translate(0, r); c.scale(1 + drueck, 1 - drueck); c.translate(0, -r); c.rotate(dir * (s * -0.16 + (k > 0.62 ? 0.12 * (1 - auf) : 0)));
    if (k > 0.25 && k < 0.62) funken(c, 0, -r * 0.7, 0.35 + (k - 0.25) / 0.37 * 0.65, r * 2, 16, 1.2);
    const zu = k >= 0.62 && auf < 0.5, a = k < 0.18 ? mix(27, 0, k / 0.18) : k < 0.62 ? mix(20, 56, cl(s * 2)) : mix(-48, 50, auf);
    ritter(c, 0, 0, r, { dir, look: dir > 0 ? 0 : PI, t, mood: k < 0.18 || zu ? "" : "happy", visier: a, hub: s * 0.42, flap: 0.6 + 0.4 * sin(k * 34) });
    c.restore();
    if (k > 0.62 && k < 0.86) { const q = (k - 0.62) / 0.24; c.save(); c.scale(r / 62, r / 62); knall(c, 0, 10, q, 1.35); c.restore(); }
  },
  // Meister: Der Drache zieht dem Ritter den Helm vom Kopf, dreht ihn um, und der Helm wird zum Pokal, aus dem er Funken speit
  meister(c, r, k, dir) {
    const h = weich(k / 0.36), dreh = weich((k - 0.36) / 0.26), sitz = weich((k - 0.6) / 0.16), t = k * 3, w = 0.085, ky = r * 1.05, R = r * 0.98;
    c.save(); c.lineJoin = c.lineCap = "round";
    if (k > 0.55) { const a = cl((k - 0.55) / 0.15); c.save(); c.translate(0, -r * 1.1); c.rotate(k * 0.6); c.globalAlpha = 0.28 * a; for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.75, -r * 5); c.lineTo(r * 0.75, -r * 5); c.fillStyle = GOLD; c.fill(); } c.restore(); }
    if (k > 0.62) { const q = (k - 0.62) / 0.38; for (const v of [0, 0.33, 0.66]) { const z = (q * 1.4 + v) % 1; if (z > 0.25) funken(c, 0, -r * 1.7, z, r * 2.7, 10, 1.2); } }
    // Ritter ohne Helm: plattgedrücktes Haar springt auf
    const auf = weich((k - 0.12) / 0.3), wipp = sin(k * 30) * 0.05 * (1 - k), zack = c => { c.beginPath(); c.moveTo(-1.02, 0.12); const n = 9; for (let i = 0; i <= n; i++) { const a = PI * (1.03 + 0.94 * i / n), q = 1 + (0.42 + 0.12 * (i % 2)) * auf; if (i) { const m = a - PI * 0.052; c.lineTo(cos(m) * 1.0, sin(m) * 1.02); } c.lineTo(cos(a) * q + wipp, sin(a) * q); } c.lineTo(1.0, 0.1); c.lineTo(0.8, -0.26); c.lineTo(0.62, -0.42); c.lineTo(0.42, -0.36); c.lineTo(0.22, -0.52); c.lineTo(-0.02, -0.36); c.lineTo(-0.25, -0.5); c.lineTo(-0.5, -0.2); c.lineTo(-0.72, -0.2); c.lineTo(-0.82, 0.16); c.closePath(); };
    drawStyledHead(c, FIGUR, {
      back(c, _, x, y, r, d) { raum(c, x, y, r, d, () => rand(c, [zack], w)); },
      face: { eyeY: 0.04, browW: 1.15, browCol: () => shade(HAAR, -0.25) },
      front(c, _, x, y, r, d) { raum(c, x, y, r, d, () => { teil(c, zack, HAAR, w); c.beginPath(); for (const x of [-0.5, -0.1, 0.3]) { c.moveTo(x, -0.68); c.lineTo(x * 1.25, -0.68 - 0.32 * auf - 0.08); } c.strokeStyle = "#ff9d55"; c.lineWidth = w * 0.9; c.stroke(); for (const [x, y] of [[-0.42, 0.2], [-0.3, 0.27], [0.58, 0.2], [0.7, 0.27]]) teil(c, oval(x, y, 0.028), "#c9743f"); }); },
    }, 0, ky, R, { dir, look: -PI / 2, t, mood: k > 0.3 ? "happy" : "" });
    // Helm: hebt ab, dreht sich um, landet als Pokal auf dem Haar
    const hr = R * mix(1, 0.74, dreh), hy = mix(mix(ky, -r * 1.0, h), -r * 0.62, sitz), V = visierTeile(mix(27, -48, min(1, dreh * 2))), D = drachenTeile({ t, mood: "happy", flap: 0.55 + 0.45 * sin(k * 40) });
    const drache = (y, s) => raum(c, 0, y, s, dir, () => { c.translate(0.32, 0); rand(c, alle(D), w); dracheHinten(c, D, w); dracheVorn(c, D, w, { mood: "happy" }); });
    if (k > 0.36) drache(mix(-r * 1.55, hy + hr * 0.12, sitz), R * 0.8);
    if (dreh < 0.5) raum(c, 0, hy, hr, dir, () => {
      if (k <= 0.36) aufHelm(c, 0, () => { rand(c, alle(D), w / KLEIN); dracheHinten(c, D, w / KLEIN); });
      c.rotate(dreh * PI); rand(c, [oval(0, 0, 1), V.nah, V.fern, ...bolzen], w); teil(c, oval(0, 0, 1 - w / 2), INK, w); schale(c, w, dir);
      if (k <= 0.36) { aufHelm(c, 0, () => dracheVorn(c, D, w / KLEIN, { mood: "happy" })); pfoten(c, w); }
      visier(c, V, w, dir, false, 0, true);
    });
    else raum(c, 0, hy, hr, dir, () => {   // auf dem Kopf stehender Helm = Pokal: Bolzen werden Henkel, Goldrand oben, Stern vorn
      c.rotate((dreh - 1) * PI * 0.6);
      const kelch = c => { c.beginPath(); c.moveTo(-1.02, -0.4); c.lineTo(1.02, -0.4); c.bezierCurveTo(1.08, 0.5, 0.5, 0.86, 0, 0.88); c.bezierCurveTo(-0.5, 0.86, -1.08, 0.5, -1.02, -0.4); c.closePath(); }, lippe = c => { c.beginPath(); c.roundRect(-1.16, -0.56, 2.32, 0.3, 0.14); };
      const henkel = (b, f) => { for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 1.02, 0.12, 0.34, 0, TAU); c.lineWidth = b; c.strokeStyle = f; c.stroke(); } };
      henkel(w * 7, "#fff"); rand(c, [kelch, lippe], w); henkel(w * 4, INK); henkel(w * 2, GOLD);
      teil(c, kelch, stahl(c, dir), w); teil(c, lippe, GOLD, w); star(c, 0, 0.2, 0.36, GOLD, w * 1.5);
      for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) teil(c, oval(x, -0.41, 0.045), "#fff6c9", w * 0.4);
    });
    c.restore();
  },
};
