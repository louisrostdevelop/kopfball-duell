// Rahmen „Orbit“: Maße in Einheiten von r (Avatar-Radius), Nullpunkt = Gesichtsmitte
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const BAHN = 1.17, ROT = "#ff3d5e", CYAN = "#3fe3ff";
const auf = (w, R) => [Math.cos(w) * R, Math.sin(w) * R];
const linie = (c, b, farbe) => { c.lineWidth = b; c.strokeStyle = farbe; c.stroke(); };
const fuellen = (c, form, farbe) => { form(c); c.fillStyle = farbe; c.fill(); };
/** weißer Sticker-Rand und Kontur unter einer Gruppe von Formen */
const rand = (c, l, formen) => { for (const [b, farbe] of [[l * 4.4, "#fff"], [l * 2, INK]]) for (const f of formen) { f(c); linie(c, b, farbe); } };

// ---------- Umlaufbahn: geschlossener dunkler Ring, trägt immer die Silhouette ----------
const ring = c => { circ(c, 0, 0, 1.33); c.moveTo(0.92, 0); c.arc(0, 0, 0.92, 0, TAU, true); };
function bahn(c) {
  const g = c.createLinearGradient(-1, -1, 1, 1); g.addColorStop(0, "#6a4be8"); g.addColorStop(0.5, "#3d2ba8"); g.addColorStop(1, "#251a78"); fuellen(c, ring, g);
  circ(c, 0, 0, BAHN); linie(c, 0.045, "#7f6bff"); c.beginPath(); c.arc(0, 0, 1.28, Math.PI * 0.95, Math.PI * 1.7); linie(c, 0.045, "#a998ff");
}
/** großer Stern, funkelt durch Wippen und Wachsen */
function stern(c, l, w, s, z) {
  const form = c => { c.beginPath(); for (let i = 0; i < 10; i++) c.lineTo(...auf(i * TAU / 10 - Math.PI / 2, i % 2 ? s * 0.52 : s)); c.closePath(); };
  c.save(); c.translate(...auf(w, BAHN)); c.rotate(0.25 * Math.sin(z * 2 + w * 0.1 + s * 40)); const g = 1 + 0.1 * Math.sin(z * 4 + s * 50); c.scale(g, g);
  form(c); linie(c, l * 2, INK); fuellen(c, form, "#ffe14d"); circ(c, -s * 0.2, -s * 0.2, s * 0.17); c.fillStyle = "#fff"; c.fill(); c.restore();
}

// ---------- Rauch: Ballen bleiben stehen, wo sie entstanden; nah an der Rakete groß, hinten einzelne kleine Wölkchen ----------
const LANG = 3.35, SCHRITT = 0.2, FARBEN = [[255, 226, 92], [255, 158, 61], [255, 84, 140], [186, 98, 255], [98, 150, 255], [120, 235, 255]];
const mischen = u => { const q = Math.min(0.999, u) * (FARBEN.length - 1), i = q | 0; return `rgb(${FARBEN[i].map((v, k) => Math.round(v + (FARBEN[i + 1][k] - v) * (q - i)))})`; };
function rauch(w) {
  const los = w - 0.4, ballen = [];
  for (let k = Math.ceil((los - LANG) / SCHRITT); k * SCHRITT < los; k++) { // alt zuerst, neue liegen oben
    const a = los - k * SCHRITT, u = a / LANG, d = 0.24 * (1 - u) ** 0.7 * Math.min(1, 0.45 + a * 1.8) * [1, 0.72, 0.9, 0.66][(k % 4 + 4) % 4];
    if (d > 0.03) ballen.push({ u, d, p: auf(k * SCHRITT, BAHN + (k % 2 ? 0.1 : -0.03) * (1 - u)) });
  }
  return ballen;
}
const kreis = ({ p, d }) => c => circ(c, ...p, d);
function ballenMalen(c, l, ballen) {
  for (const b of ballen) { kreis(b)(c); linie(c, l * 2, INK); }
  for (const b of ballen) {
    const { u, d, p: [X, Y] } = b; fuellen(c, kreis(b), mischen(u)); if (d < 0.12) continue;
    c.beginPath(); c.arc(X, Y, d * 0.8, 0.15, 1.45); linie(c, d * 0.24, "rgba(110,20,110,.22)");
    c.beginPath(); c.ellipse(X - d * 0.36, Y - d * 0.4, d * 0.32, d * 0.21, -0.7, 0, TAU); c.fillStyle = "rgba(255,255,255,.75)"; c.fill();
  }
}

// ---------- Rakete (Nase nach +x) und Saturn ----------
const flosse = v => c => { c.beginPath(); c.moveTo(0.02, v * 0.16); c.quadraticCurveTo(-0.12, v * 0.34, -0.35, v * 0.31); c.quadraticCurveTo(-0.27, v * 0.2, -0.25, v * 0.08); c.closePath(); };
const rumpf = c => { c.beginPath(); c.moveTo(0.42, 0); c.bezierCurveTo(0.29, -0.21, 0, -0.25, -0.26, -0.15); c.lineTo(-0.26, 0.15); c.bezierCurveTo(0, 0.25, 0.29, 0.21, 0.42, 0); c.closePath(); };
const flamme = (lang, b) => c => { c.beginPath(); c.moveTo(-0.2, -b); c.quadraticCurveTo(-0.24 - lang * 0.6, -b * 1.3, -0.24 - lang, 0); c.quadraticCurveTo(-0.24 - lang * 0.6, b * 1.3, -0.2, b); c.closePath(); };
function rakete(c, l, z) {
  const f = 0.3 + 0.035 * Math.sin(z * 11) + 0.02 * Math.sin(z * 17);
  flamme(f, 0.14)(c); linie(c, l * 2, INK); fuellen(c, flamme(f, 0.14), "#ff5a1f"); fuellen(c, flamme(f * 0.75, 0.095), "#ffd02e"); fuellen(c, flamme(f * 0.45, 0.05), "#fffbe0");
  const teile = [flosse(-1), flosse(1), rumpf]; rand(c, l, teile);
  for (const v of teile.slice(0, 2)) { fuellen(c, v, ROT); linie(c, l, INK); }
  fuellen(c, rumpf, "#fff"); c.save(); c.clip(); c.fillStyle = "#c5d3f5"; c.fillRect(-0.3, 0.07, 0.7, 0.2); fuellen(c, c => circ(c, 0.47, 0, 0.27), ROT); c.restore(); rumpf(c); linie(c, l, INK);
  fuellen(c, c => circ(c, -0.01, 0, 0.105), CYAN); linie(c, l, INK); fuellen(c, c => circ(c, -0.04, -0.035, 0.034), "#fff");
}
function saturn(c, l, z) {
  const s = 0.25, kugel = c => circ(c, 0, 0, s), reif = (b, farbe, von = 0, bis = TAU) => { c.beginPath(); c.ellipse(0, 0, s * 1.55, s * 0.52, 0, von, bis); linie(c, b, farbe); };
  c.rotate(-0.38 + 0.1 * Math.sin(z * 1.6)); reif(0.1 + l * 4.4, "#fff"); rand(c, l, [kugel]); reif(0.1 + l * 2, INK); reif(0.1, "#ffe48a");
  fuellen(c, kugel, "#ff9a35"); c.save(); c.clip(); c.beginPath(); for (const Y of [-0.15, 0.17]) { c.moveTo(-0.3, Y); c.quadraticCurveTo(0, Y + 0.07, 0.3, Y); } linie(c, 0.07, "#e8622a"); c.restore(); kugel(c); linie(c, l, INK);
  c.lineCap = "butt"; reif(0.1 + l * 2, INK, 0.02, Math.PI - 0.02); reif(0.1, "#ffe48a", -0.06, Math.PI + 0.06); c.lineCap = "round"; fuellen(c, c => circ(c, -0.09, -0.15, 0.04), "#fff");
}

export const varianten = [
  { idee: "Rakete jagt den Saturn um die Umlaufbahn, ihr bunter Rauch löst sich in Wölkchen und Sterne auf",
    draw(ctx, f, x, y, r, t, lw, layer) {
      if (layer !== "back") return; // alles zieht hinter Kopf und Haaren vorbei
      const z = t ?? 1.3, w = z * 0.95 + 0.4, wp = w + 1 + 0.09 * Math.sin(z * 2.3), l = Math.min(lw / r, 0.055);
      ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.lineJoin = ctx.lineCap = "round";
      const ballen = rauch(w); rand(ctx, l, [ring, ...ballen.map(kreis)]); bahn(ctx); stern(ctx, l, w - 3.95, 0.14, z); stern(ctx, l, w - 4.42, 0.18, z); ballenMalen(ctx, l, ballen);
      const ding = (a, dreh, gross, malen) => { ctx.save(); ctx.translate(...auf(a, BAHN + 0.03)); ctx.rotate(dreh); ctx.scale(gross, gross); malen(ctx, l / gross, z); ctx.restore(); };
      ding(wp, 0, 1.08, saturn); ding(w, w + Math.PI / 2 + 0.09 * Math.sin(z * 3.1), 1.18, rakete);
      ctx.restore();
    } },
];
