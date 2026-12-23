// Rahmen „Orbit“: Maße in Einheiten von r (Avatar-Radius), Nullpunkt = Gesichtsmitte
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const BAHN = 1.18, ROT = "#ff3d5e", CYAN = "#3fe3ff";
const SCHWEIF = [[0, "#fff6b8"], [0.07, "#ffd84a"], [0.24, "#ff8a3d"], [0.45, "#ff4f9a"], [0.68, "#a566ff"], [0.88, "#5f8dff"], [1, CYAN]];
const auf = (w, R) => [Math.cos(w) * R, Math.sin(w) * R];
const linie = (c, b, farbe) => { c.lineWidth = b; c.strokeStyle = farbe; c.stroke(); };
const fuellen = (c, form, farbe) => { form(c); c.fillStyle = farbe; c.fill(); };
/** weißer Sticker-Rand und Kontur unter einer Gruppe von Formen */
const rand = (c, l, formen) => { for (const [b, farbe] of [[l * 4.6, "#fff"], [l * 2, INK]]) for (const f of formen) { f(c); linie(c, b, farbe); } };
const stern = (c, x, y, s, farbe) => { c.beginPath(); c.moveTo(x, y - s); for (const [a, b] of [[s, 0], [0, s], [-s, 0], [0, -s]]) c.quadraticCurveTo(x, y, x + a, y + b); c.fillStyle = farbe; c.fill(); };

// ---------- Schweif: Wolken von der Flamme (u = 0) bis zum ruhigen Ende (u = 1) ----------
const LANG = 4.45, WOLKEN = [];
for (let a = 0, k = 0; a < LANG; k++) {
  const u = a / LANG, dick = Math.min(1, 0.5 + u * 5) * (0.21 - 0.15 * u ** 1.3), wild = Math.max(0, 1 - u * 1.15), d = dick * (1 + wild * [0.1, -0.28, 0.2, -0.12, -0.34][k % 5]);
  WOLKEN.push({ a, u, d, R: BAHN + wild * [0.02, 0.09, -0.02, -0.05, 0.1][k % 5] }); a += d * (0.62 + 0.42 * wild);
}
function schweif(c, l, w, z) {
  const los = w - 0.42, orte = WOLKEN.map((b, k) => ({ ...b, p: auf(los - b.a, b.R), d: b.d * (1 + 0.05 * Math.sin(z * 2.4 + k * 1.7)) }));
  const form = c => { c.beginPath(); for (const { p: [X, Y], d } of orte) { c.moveTo(X + d, Y); c.arc(X, Y, d, 0, TAU); } };
  rand(c, l, [form]);
  // Farbverlauf entlang der Bahn; ohne Kegelverlauf (alte Browser) schräg
  const g = c.createConicGradient ? c.createConicGradient(los + 0.2, 0, 0) : c.createLinearGradient(-1.3, 0, 1.3, 0), q = c.createConicGradient ? (LANG + 0.3) / TAU : 1;
  for (const [u, farbe] of SCHWEIF) g.addColorStop(1 - u * q, farbe); fuellen(c, form, g);
  // Licht oben links auf den großen Wolken, Schattenbogen unten rechts
  for (const { p: [X, Y], d, u } of orte) if (d > 0.17 && u > 0.05) { c.beginPath(); c.arc(X, Y, d * 0.66, -2.8, -1.7); linie(c, 0.05, "rgba(255,255,255,.6)"); c.beginPath(); c.arc(X, Y, d * 0.8, 0.2, 1.3); linie(c, 0.04, "rgba(70,20,120,.22)"); }
  orte.forEach(({ p: [X, Y], u }, k) => { if (k % 5 === 4 && u > 0.2) stern(c, X, Y, 0.075 + 0.035 * Math.sin(z * 2.2 + k), k % 2 ? "#fff" : "#fff3a0"); });
}

// ---------- Rakete (Nase nach +x) und Saturn ----------
const flosse = v => c => { c.beginPath(); c.moveTo(0.02, v * 0.16); c.quadraticCurveTo(-0.12, v * 0.38, -0.36, v * 0.35); c.quadraticCurveTo(-0.27, v * 0.22, -0.25, v * 0.08); c.closePath(); };
const rumpf = c => { c.beginPath(); c.moveTo(0.42, 0); c.bezierCurveTo(0.29, -0.21, 0, -0.25, -0.26, -0.15); c.lineTo(-0.26, 0.15); c.bezierCurveTo(0, 0.25, 0.29, 0.21, 0.42, 0); c.closePath(); };
const flamme = (lang, b) => c => { c.beginPath(); c.moveTo(-0.2, -b); c.quadraticCurveTo(-0.24 - lang * 0.6, -b * 1.3, -0.24 - lang, 0); c.quadraticCurveTo(-0.24 - lang * 0.6, b * 1.3, -0.2, b); c.closePath(); };
function rakete(c, l, z) {
  const f = 0.4 + 0.035 * Math.sin(z * 11) + 0.02 * Math.sin(z * 17);
  fuellen(c, flamme(f, 0.15), "#ff7a1f"); fuellen(c, flamme(f * 0.8, 0.105), "#ffd02e"); fuellen(c, flamme(f * 0.55, 0.06), "#fffbe0");
  const teile = [flosse(-1), flosse(1), rumpf]; rand(c, l, teile);
  for (const v of teile.slice(0, 2)) { fuellen(c, v, ROT); linie(c, l, INK); }
  fuellen(c, rumpf, "#fff"); c.save(); c.clip(); c.fillStyle = "#c5d3f5"; c.fillRect(-0.3, 0.07, 0.7, 0.2); fuellen(c, c => circ(c, 0.47, 0, 0.27), ROT); c.restore(); rumpf(c); linie(c, l, INK);
  fuellen(c, c => circ(c, 0, 0, 0.1), CYAN); linie(c, l, INK); fuellen(c, c => circ(c, -0.03, -0.035, 0.032), "#fff");
}
function saturn(c, l, z) {
  const s = 0.205, kugel = c => circ(c, 0, 0, s), reif = (b, farbe, von = 0, bis = TAU) => { c.beginPath(); c.ellipse(0, 0, s * 1.62, s * 0.55, 0, von, bis); linie(c, b, farbe); };
  c.rotate(-0.38 + 0.1 * Math.sin(z * 1.6)); reif(0.07 + l * 4.4, "#fff"); rand(c, l, [kugel]); reif(0.07 + l * 2, INK); reif(0.07, "#ffe48a");
  fuellen(c, kugel, "#ff9a35"); c.save(); c.clip(); fuellen(c, c => { circ(c, 0, 0, 0.4); c.moveTo(0.16, -0.06); c.arc(-0.05, -0.06, 0.21, 0, TAU, true); }, "#e8622a"); c.restore(); kugel(c); linie(c, l, INK);
  c.lineCap = "butt"; reif(0.07 + l * 2, INK, 0.02, Math.PI - 0.02); reif(0.07, "#ffe48a", -0.06, Math.PI + 0.06); c.lineCap = "round"; fuellen(c, c => circ(c, -0.06, -0.115, 0.036), "#fff");
}

export const varianten = [
  { idee: "Rakete jagt den Saturn und malt den Ring mit ihrem Sternenschweif",
    draw(ctx, f, x, y, r, t, lw, layer) {
      const z = t ?? 1.3, q = z * 0.75 + 1.4, w = q + 0.3 * Math.cos(q), wp = w + 0.98 + 0.05 * Math.sin(z * 1.9), l = Math.min(lw / r, 0.062); // oben etwas schneller, unten gemächlich
      ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.lineJoin = ctx.lineCap = "round";
      if (layer === "back") { const bahn = c => circ(c, 0, 0, BAHN); for (const [b, farbe] of [[0.05 + l * 4.4, "#fff"], [0.05 + l * 2, INK], [0.05, CYAN]]) { bahn(ctx); linie(ctx, b, farbe); } schweif(ctx, l, w, z); }
      // unten fliegen beide vor dem Kopf vorbei, oben dahinter
      const ding = (a, dreh, malen) => { if ((Math.sin(a) > 0) !== (layer === "front")) return; ctx.save(); ctx.translate(...auf(a, BAHN)); ctx.rotate(dreh); malen(ctx, l, z); ctx.restore(); };
      ding(wp, 0, saturn); ding(w, w + Math.PI / 2 + 0.05 * Math.sin(z * 2.6), rakete);
      ctx.restore();
    } },
];
