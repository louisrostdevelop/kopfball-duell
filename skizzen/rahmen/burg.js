// Rahmen „Drachenburg“: zwei Türme, Zinnenmauer, der grüne Drache liegt oben drauf. Einheit r (Avatar = 1).
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const { sin, PI, min, max } = Math, GRUEN = "#35c759", GELB = "#ffc93c", FUGE = "rgba(52,62,110,.5)";
/** Pfad aus SVG-Text, erst beim ersten Zeichnen gebaut */
const form = d => { let p; return () => (p ??= new Path2D(d)); };
const linie = (c, w, farbe = INK, p) => { c.lineWidth = w; c.strokeStyle = farbe; p ? c.stroke(p) : c.stroke(); };
const fuell = (c, farbe, p) => { c.fillStyle = farbe; p ? c.fill(p) : c.fill(); };
/** Gruppe mit gemeinsamem weißen Rand, jedes Teil mit Kontur: [[Path2D, Farbe], …] */
function sticker(c, w, teile) { for (const [p] of teile) linie(c, w * 3.6, "#fff", p); for (const [p, f] of teile) { linie(c, w * 1.9, INK, p); fuell(c, f, p); } }
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
const bei = (c, x, y, rot, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); fn(); c.restore(); };
const beide = fn => { fn(-1); fn(1); };

// ---------- Burg ----------
const oben = x => 0.99 - 0.16 * x * x; // Mauerkrone, leicht geschwungen
const MAUER = form(`M-1.3.66L-.86.66L-.86${oben(0.86)}${[-0.66, -0.33, 0, 0.33, 0.66].map(q => { const y = oben(q); return `L${q - 0.1} ${y}L${q - 0.1} ${y - 0.15}L${q + 0.1} ${y - 0.15}L${q + 0.1} ${y}`; }).join("")}L.86${oben(0.86)}L.86.66L1.3.66A1.48 1.48 0 0 1-1.3.66Z`);
const STEINE = form("M-1.3.95H1.3M-1.2 1.13H1.2M-1 1.31H1M-.72.95V1.13M-.36.95V1.13M.36.95V1.13M.72.95V1.13M-.9 1.13V1.31M-.52 1.13V1.31M.52 1.13V1.31M.9 1.13V1.31M-.34 1.31V1.5M.34 1.31V1.5");
const TOR = form("M-.17 1.5V1.26A.17.17 0 0 1 .17 1.26V1.5Z"), TURM = form("M-.21-.2H.21L.235.8H-.235Z"), DACH = form("M0-.62Q.1-.32.33-.14Q0-.04-.33-.14Q-.1-.32 0-.62Z");
const FENSTER = form("M-.085.2V.05A.085.085 0 0 1 .085.05V.2Z"), TURMSTEINE = form("M-.2.02H-.12M.12.14H.2M-.21.36H-.05M.04.48H.22M-.22.62H-.06");
const EFEU = form("M0 0Q.12.12.06.27Q.2.36.12.52");
function turm(c, s, w, z, klein) {
  sticker(c, w, [[TURM(), verlauf(c, -0.22, 0, 0.22, 0, "#f6f8ff", "#c3cbe4", "#8d98be")], [DACH(), verlauf(c, -0.3, 0, 0.3, 0, "#ab8cff", "#7a55f0", "#5333c4")]]);
  c.beginPath(); c.moveTo(-0.13, -0.24); c.quadraticCurveTo(-0.06, -0.34, -0.03, -0.45); linie(c, 0.045, "rgba(255,255,255,.75)");
  if (!klein) linie(c, 0.034, FUGE, TURMSTEINE());
  const an = 0.5 + 0.5 * sin(z * 2.4 + s); fuell(c, `rgb(255,${185 + an * 40 | 0},${50 + an * 60 | 0})`, FENSTER()); linie(c, w, INK, FENSTER());
}
/** Fähnchen auf der Dachspitze, weht nach +x */
function fahne(c, w, z, farbe) {
  const v = u => sin(z * 5 - u * 3) * 0.045 * u, stab = new Path2D("M0 .02V-.36"), tuch = new Path2D(`M0-.37Q.15${-0.4 + v(0.6)} .3${-0.26 + v(1)}Q.15${-0.12 + v(0.7)} 0-.11Z`);
  linie(c, w * 3.8, "#fff", stab); sticker(c, w, [[tuch, farbe]]); linie(c, 0.045 + w * 1.5, INK, stab); linie(c, 0.04, GELB, stab);
}
function mauer(c, w, klein) {
  sticker(c, w, [[MAUER(), verlauf(c, -1, 0.7, 1, 1.4, "#f3f5ff", "#bcc5e0", "#7f8ab2")]]);
  if (!klein) { c.save(); c.clip(MAUER()); linie(c, 0.034, FUGE, STEINE()); c.restore(); }
  c.save(); c.clip(MAUER()); fuell(c, "#96552b", TOR()); linie(c, w * 1.2, INK, TOR()); c.restore(); linie(c, w, INK, MAUER());
  if (!klein) { c.beginPath(); c.moveTo(0, 1.12); c.lineTo(0, 1.46); linie(c, 0.036); circ(c, 0.07, 1.3, 0.03); fuell(c, GELB); }
}
/** Efeu wächst vom Turmfuß über die Mauer */
function efeu(c, w) {
  beide(s => bei(c, s * 1.0, 0.74, 0, -s, 1, () => { linie(c, 0.09, "#1f8a45", EFEU()); for (const [x, y, r] of [[-0.02, 0.02, 0.085], [0.12, 0.14, 0.075], [0.03, 0.27, 0.08], [0.17, 0.38, 0.07], [0.1, 0.52, 0.055]]) { circ(c, x, y, r); linie(c, w * 1.2); fuell(c, "#2fae5a"); circ(c, x - 0.02, y - 0.025, r * 0.4); fuell(c, "#8be88f"); } }));
}

// ---------- Drache ----------
const FLUEGEL = form("M0 .1C.04-.16.26-.32.62-.32Q.6-.14.74.04Q.57 0 .5.15Q.38.06.26.19Q.14.12 0 .1Z"), RIPPEN = form("M.08 0Q.3-.2.56-.25M.1.03Q.32-.06.48.07");
const KOPF = form("M0-.36C.28-.36.37-.19.36-.03C.35.17.2.21 0 .21C-.2.21-.35.17-.36-.03C-.37-.19-.28-.36 0-.36Z"), HORN = form("M.1-.28Q.13-.45.3-.5Q.34-.32.27-.18Z"), OHR = form("M.3-.17Q.42-.25.53-.18Q.47-.03.31-.01Z"), KAMM = form("M-.09-.32L0-.5L.09-.32Z");
const WINDUNG = form("M.8.2Q1.1.47 1.42.36"), NASE = [[-0.07, 0.03], [0.07, 0.03]];
/** Schwanz: zwei Windungen um den rechten Turm, die Spitze wedelt */
function schwanz(c, w, z) {
  const d = 0.12 * sin(z * 3.2), ex = 1.42 + d * 0.4, ey = 0.44 - Math.abs(d) * 0.3, lang = new Path2D(`M.8.52Q1.08.8 1.31.68Q1.45.6 ${ex} ${ey}`), pfeil = new Path2D("M-.12.05Q-.08-.1 0-.21Q.08-.1.12.05Q0-.03-.12.05Z");
  const spitze = fn => bei(c, ex, ey, d * 2.4 + 0.1, 1, 1, () => fn(pfeil)), dick = 0.13;
  const huelle = new Path2D(); huelle.rect(0.875, -1, 0.46, 3); huelle.rect(1.33, 0.4, 1, 1);
  c.save(); c.beginPath(); c.rect(1.34, -1, 2, 3); c.clip(); // weißer Rand nur außerhalb des Turms
  linie(c, dick + w * 3.6, "#fff", lang); spitze(p => linie(c, 0.07 + w * 3.6, "#fff", p)); c.restore();
  c.save(); c.clip(huelle); // die Windungen verschwinden an den Turmkanten nach hinten
  for (const p of [lang, WINDUNG()]) { linie(c, dick + w * 1.9, INK, p); linie(c, dick, "#1f9a48", p); bei(c, -0.012, -0.022, 0, 1, 1, () => linie(c, dick * 0.55, "#5fe07a", p)); } c.restore();
  spitze(p => { linie(c, 0.07 + w * 1.9, INK, p); linie(c, 0.07, GELB, p); fuell(c, GELB, p); });
}
function drache(c, w, z) {
  const schlag = sin(z * 4.2) * 0.2, zu = z % 3 > 2.78, blick = 0.03 * sin(z * 0.9);
  beide(s => bei(c, s * 0.24, -1.0, -s * (0.04 + schlag), s, 1, () => { sticker(c, w, [[FLUEGEL(), s < 0 ? "#ffd95c" : "#ffb52e"]]); linie(c, 0.04, "#d9780f", RIPPEN()); }));
  bei(c, 0, -1.03 + 0.012 * sin(z * 2), sin(z * 1.1) * 0.07, 1, 1, () => {
    const paar = p => [1, -1].map(s => { const q = new Path2D(); q.addPath(p, { a: s, d: 1 }); return q; });
    sticker(c, w, [[KAMM(), GELB], ...paar(HORN()).map(p => [p, "#fff3cf"]), ...paar(OHR()).map(p => [p, "#25a94c"]), [KOPF(), verlauf(c, -0.2, -0.35, 0.2, 0.2, "#7df08a", GRUEN, "#1f9a48")]]);
    c.beginPath(); c.ellipse(0, 0.09, 0.235, 0.105, 0, 0, TAU); fuell(c, "#ffeaa0"); c.beginPath(); c.ellipse(-0.2, -0.26, 0.075, 0.03, -0.6, 0, TAU); fuell(c, "rgba(255,255,255,.85)");
    for (const [a, b] of NASE) { circ(c, a, b, 0.024); fuell(c, INK); }
    beide(s => { if (zu) { c.beginPath(); c.arc(s * 0.155, -0.14, 0.09, 0.1 * PI, 0.9 * PI); return linie(c, max(0.04, w)); }
      circ(c, s * 0.155, -0.12, 0.115); linie(c, w * 1.5); fuell(c, "#fff"); circ(c, s * 0.145 + blick, -0.1, 0.07); fuell(c, INK); circ(c, s * 0.145 + blick - 0.025, -0.13, 0.026); fuell(c, "#fff"); });
    c.beginPath(); c.arc(0, 0.07, 0.085, 0.15 * PI, 0.85 * PI); linie(c, max(0.034, w * 0.7));
  });
  beide(s => { c.beginPath(); c.ellipse(s * 0.3, -0.85, 0.115, 0.08, 0, 0, TAU); linie(c, w * 1.9); fuell(c, GRUEN); });
}
/** zwei Rauchwölkchen steigen aus der Nase nach außen */
function rauch(c, w, z) {
  const u = (z * 0.5 + 0.1) % 1; if (u > 0.6) return;
  const k = u / 0.6, g = 0.13 * min(1, k * 3, (1 - k) * 4), p = new Path2D();
  for (const [a, b, r] of [[0, 0, 1], [0.9, 0.25, 0.75], [-0.85, 0.3, 0.65]]) { p.moveTo(a * g + r * g, b * g); p.arc(a * g, b * g, r * g, 0, TAU); }
  bei(c, 0.46 + 0.22 * k, -1.0 - 0.32 * k, 0, 1, 1, () => { linie(c, w * 1.9, INK, p); fuell(c, "#fff", p); });
}

export const varianten = [
  { idee: "Burg mit zwei Türmen, der kleine Drache liegt oben und wickelt den Schwanz um den Turm",
    draw(ctx, f, x, y, r, t, lw, layer) {
      const c = ctx, z = t ?? 0.4, w = min(0.085, lw / r), klein = r < 26;
      c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      if (layer === "back") { const p = new Path2D(); p.arc(0, 0, 1.12, 0, TAU); sticker(c, w, [[p, verlauf(c, -1, -1, 1, 1, "#c9d1ea", "#7d88b0")]]); }
      else {
        beide(s => bei(c, s * 1.1, -0.58, 0, s, 1, () => fahne(c, w, z + s, s < 0 ? "#ff3d5e" : "#2f8cff")));
        mauer(c, w, klein); beide(s => bei(c, s * 1.1, 0, 0, 1, 1, () => turm(c, s, w, z, klein)));
        efeu(c, w); schwanz(c, w, z); drache(c, w, z); rauch(c, w, z);
      }
      c.restore();
    } },
];
