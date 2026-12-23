// Rahmen „Zauberbuch“: schlafender Mond als Ring, Nachthimmel, aus dem Buch steigen Sterne. Einheit r (Avatar = 1).
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const { sin, cos, PI, min, max } = Math, GOLD = "#ffcb2b", SEITE = "#fff6dc";
/** Pfad aus SVG-Text, erst beim ersten Zeichnen gebaut */
const form = d => { let p; return () => (p ??= new Path2D(d)); };
const linie = (c, w, farbe = INK, p) => { c.lineWidth = w; c.strokeStyle = farbe; p ? c.stroke(p) : c.stroke(); };
const fuell = (c, farbe, p) => { c.fillStyle = farbe; p ? c.fill(p) : c.fill(); };
/** Gruppe mit gemeinsamem weißen Rand, jedes Teil mit Kontur: [[Path2D, Farbe], …] */
function sticker(c, w, teile) { for (const [p] of teile) linie(c, w * 3.6, "#fff", p); for (const [p, f] of teile) { linie(c, w * 1.9, INK, p); fuell(c, f, p); } }
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
const bei = (c, x, y, rot, s, fn) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); fn(); c.restore(); };

// ---------- Mond (dickste Stelle bei -x, Spitzen bei ±78° davon) ----------
let mondP;
const mondForm = () => { if (!mondP) { mondP = new Path2D(); mondP.arc(-0.28, 0, 1.22, 1.554, TAU - 1.554); mondP.arc(0.583, 0, 1.483, TAU - 2.175, 2.175, true); mondP.closePath(); } return mondP; };
const WIMPERN = form("M-.15 0Q0 .17 .15 0M-.13.03L-.2.1M0 .085V.18M.13.03L.2.1");
function mond(c, w, z) {
  const m = mondForm(), atem = 0.5 + 0.5 * sin(z * 2.2), wach = z % 5 > 4.2, l = max(0.05, w * 1.05);
  sticker(c, w, [[m, verlauf(c, -1.1, -0.9, -0.5, 1.1, "#fff6b0", GOLD, "#ffb21f")]]);
  c.save(); c.clip(m); c.beginPath(); c.arc(-0.28, 0, 1.11, PI * 1.15, PI * 1.42); linie(c, 0.075, "rgba(255,255,255,.8)");
  for (const [x, y, r] of [[-0.75, 0.85, 0.08], [-0.92, -0.7, 0.09], [-0.62, -0.95, 0.05]]) { circ(c, x, y, r); fuell(c, "rgba(224,120,10,.4)"); } c.restore();
  bei(c, -1.19, -0.17, PI / 2 + 0.14, 1, () => { // Gesicht mit dem Kinn nach außen
    for (const s of [-1, 1]) {
      circ(c, s * 0.42, 0.1, 0.075); fuell(c, "#ff8a5c");
      if (wach && s > 0) { circ(c, 0.25, -0.08, 0.13); fuell(c, "#fff"); linie(c, w); circ(c, 0.23, -0.09, 0.08); fuell(c, INK); circ(c, 0.2, -0.12, 0.03); fuell(c, "#fff"); }
      else bei(c, s * 0.25, -0.12, 0, 1, () => linie(c, l, INK, WIMPERN()));
    }
    c.beginPath(); c.ellipse(0, 0.13, 0.055 + atem * 0.015, 0.05 + atem * 0.035, 0, 0, TAU); fuell(c, "#b3262f"); linie(c, l * 0.8); // schnarcht
  });
}

// ---------- Buch (Buchrücken bei 0/0) ----------
const DECKEL = form("M-.65-.02L-.65.4Q-.3.32-.08.47L.08.47Q.3.32.65.4L.65-.02Z"), SCHNITT = form("M0 .06L-.57.0L-.57.33Q-.24.24 0 .4Q.24.24.57.33L.57 0Z");
const LINKS = form("M0 .03C-.12-.2-.42-.2-.57-.07L-.57.26C-.42.14-.14.14 0 .34Z"), RECHTS = form("M0 .03C.12-.2.42-.2.57-.07L.57.26C.42.14.14.14 0 .34Z");
const ZEILEN = form("M.13.02Q.28-.07.45-.01M.13.12Q.28.03.45.09"), MOENDCHEN = form("M-.25-.07A.1.1 0 1 0-.2.1A.115.115 0 0 1-.25-.07Z"), ECKEN = form("M-.65.27L-.65.4L-.52.375ZM.65.27L.65.4L.52.375Z");
function buch(c, w, z, klein) {
  sticker(c, w, [[DECKEL(), "#7b3ff2"]]); fuell(c, GOLD, ECKEN()); linie(c, w * 0.5, INK, ECKEN());
  fuell(c, "#e3c795", SCHNITT()); linie(c, w * 0.7, INK, SCHNITT());
  for (const [p, f] of [[LINKS(), verlauf(c, -0.57, 0, 0, 0.1, "#fff", SEITE, "#d9bff5")], [RECHTS(), verlauf(c, 0, 0, 0.57, 0, "#f0cf9a", SEITE, "#fff")]]) { fuell(c, f, p); linie(c, w * 0.9, INK, p); }
  if (!klein) { linie(c, 0.036, "#a98be0", ZEILEN()); fuell(c, "#9b5cff", MOENDCHEN()); }
  const u = (z * 0.42) % 1 / 0.6; // eine Seite blättert um, dann kurze Pause
  if (u < 1) {
    const a = PI * u * u * (3 - 2 * u), h = sin(a), x = 0.56 * cos(a), y = -0.07 - 0.03 * h, b = x * 0.45 + 0.42 * h; // breit gewölbt, bleibt unter dem Kinn
    c.beginPath(); c.moveTo(0, 0.03); c.quadraticCurveTo(b, y - 0.1, x, y); c.lineTo(x, y + 0.33); c.quadraticCurveTo(b, y + 0.22, 0, 0.34); c.closePath(); fuell(c, verlauf(c, 0, 0, b, 0, "#d9bff5", "#fffdf2")); linie(c, w * 0.9);
  }
}

// ---------- Sterne ----------
const STERN = form(Array.from({ length: 10 }, (_, k) => { const a = k * PI / 5 - PI / 2, q = k % 2 ? 0.54 : 1; return `${k ? "L" : "M"}${cos(a) * q} ${sin(a) * q}`; }).join("") + "Z");
const ARTEN = [[0.24, "#ffe066"], [0.12, "#ffffff"], [0.175, "#ff8fe0"], [0.115, "#ffe066"], [0.2, "#7fe9ff"]]; // Größe und Farbe im Wechsel
const stern = (c, x, y, s, rot, w, farbe) => s > 0.02 && bei(c, x, y, rot, s, () => { sticker(c, w / s, [[STERN(), farbe]]); c.beginPath(); c.moveTo(-0.32, -0.12); c.lineTo(-0.08, -0.42); linie(c, 0.15, "rgba(255,255,255,.85)"); });

/** Funkenschweif: steigt aus den Buchseiten auf und zieht rechts um den Kopf */
const BUCH_X = 0.42, BUCH_Y = 1.07;
const bahn = u => { const a = 1.12 - u * 2.9, R = 1.13 + 0.07 * sin(u * 9); return [cos(a) * R, sin(a) * R]; };
function schweif(c, z) {
  const l = [], r = [], n = 30;
  for (let i = 0; i <= n; i++) { const u = i / n * 0.86, [x, y] = bahn(u), [m, k] = bahn(u + 0.01), d = Math.hypot(m - x, k - y), b = 0.17 * (1 - i / n) ** 0.8 * (1 + 0.18 * sin(u * 16 - z * 4)); l.push([x + (k - y) / d * b, y - (m - x) / d * b]); r.unshift([x - (k - y) / d * b, y + (m - x) / d * b]); }
  c.beginPath(); for (const q of [...l, ...r]) c.lineTo(...q); c.closePath(); fuell(c, verlauf(c, 0.5, 1, 0.5, -1, "#ffd23d", "#ff8fe0", "#a77bff"));
}

export const varianten = [
  { idee: "Der Mond schläft als Ring, aus dem Zauberbuch steigt ein Funkenschweif voller Sterne",
    draw(ctx, f, x, y, r, t, lw, layer) {
      const c = ctx, z = t ?? 1.5, w = min(0.085, lw / r), klein = r < 26, wieg = sin(z * 1.1);
      c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      if (layer === "back") { 
        const p = new Path2D(); p.arc(0.07, -0.02, 1.3, 0, TAU);
        sticker(c, w, [[p, verlauf(c, 0.4, -1.2, 0.8, 1, "#4a1cb8", "#6a2be0", "#6a2be0")]]);
        schweif(c, z);
      } else {
        bei(c, 0, 0, -0.96 + wieg * 0.035, 1, () => mond(c, w, z));
        ARTEN.forEach(([s, farbe], k) => { const u = ((k + z * 0.6) % 5) / 5, [px, py] = bahn(u); stern(c, px, py, s * min(1, (u - 0.07) * 9, (1 - u) * 7), sin(z * 1.6 + k * 2) * 0.3, w * 0.6, farbe); });
        bei(c, BUCH_X, BUCH_Y + wieg * 0.015, -0.2 + 0.03 * sin(z * 1.1 - 0.6), 1, () => buch(c, w, z, klein));
      }
      c.restore();
    } },
];
