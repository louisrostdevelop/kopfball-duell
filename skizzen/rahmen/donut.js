// Rahmen „Donut“: Maße in Einheiten von r (Avatar-Radius), Nullpunkt = Gesichtsmitte
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const ROSA = "#ff8cc8", TIEF = "#ec4f9f", BEERE = "#a81e68", TEIG = "#f7bd6e", KRUME = "#fff0c4", INNEN = 0.93, AUSSEN = 1.4;
const auf = (w, R) => [Math.cos(w) * R, Math.sin(w) * R];
const linie = (c, b, farbe) => { c.lineWidth = b; c.strokeStyle = farbe; c.stroke(); };
const fuellen = (c, form, farbe) => { form(c); c.fillStyle = farbe; c.fill(); };
/** weißer Sticker-Rand und Kontur unter einer Gruppe von Formen */
const rand = (c, l, formen) => { for (const [b, farbe] of [[l * 4.6, "#fff"], [l * 2, INK]]) for (const f of formen) { f(c); linie(c, b, farbe); } };

// ---------- Teig mit Biss unten rechts: drei runde Zahnbögen ----------
const BISS = 0.62, ZAHN = [[-0.42, AUSSEN], [-0.17, 1.27], [0.17, 1.27], [0.42, AUSSEN]].map(([w, R]) => auf(BISS + w, R));
const zaehne = c => { for (let i = 0; i < 3; i++) { const [ax, ay] = ZAHN[i], [bx, by] = ZAHN[i + 1], w = Math.atan2(ay - by, ax - bx); c.arc((ax + bx) / 2, (ay + by) / 2, Math.hypot(ax - bx, ay - by) / 2, w, w + Math.PI, true); } };
const teig = c => { c.beginPath(); c.arc(0, 0, AUSSEN, BISS + 0.42, BISS - 0.42 + TAU); zaehne(c); c.closePath(); c.moveTo(INNEN, 0); c.arc(0, 0, INNEN, 0, TAU, true); };
const ohneBiss = c => { c.beginPath(); c.rect(-2, -2, 4, 4); c.moveTo(...ZAHN[0]); zaehne(c); c.lineTo(...auf(BISS + 0.42, 1.9)); c.lineTo(...auf(BISS - 0.42, 1.9)); c.closePath(); c.clip("evenodd"); };

// ---------- Glasur: welliger Ring und drei Nasen, alles ein Pfad ----------
const nase = (c, w, lang, b) => { // von der Glasur (R 1.2) radial nach außen, unten rund
  const p = (R, q) => { const [a, d] = auf(w, R); return [a - Math.sin(w) * q, d + Math.cos(w) * q]; }, m = p(lang - b, 0);
  c.moveTo(...p(1.2, -b * 2)); c.quadraticCurveTo(...p(1.29, -b), ...p(lang - b, -b)); c.arc(...m, b, w - Math.PI / 2, w + Math.PI / 2); c.quadraticCurveTo(...p(1.29, b), ...p(1.2, b * 2)); c.closePath();
};
const glasur = nasen => c => {
  c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i * TAU / 14, m = a - TAU / 28; if (i) c.quadraticCurveTo(...auf(m, 1.27 + 0.03 * Math.sin(i * 2.6)), ...auf(a, 1.245)); else c.moveTo(1.245, 0); } c.closePath();
  c.moveTo(0.99, 0); c.arc(0, 0, 0.99, 0, TAU, true); c.closePath(); for (const n of nasen) nase(c, ...n);
};

const BUNT = ["#ffe14d", "#25d3c8", "#ffffff", "#25d3c8", "#8f6bff"];
const STREUSEL = [-0.25, -0.72, -1.2, -1.75, 3.2, 2.78, 2.42, 2.08, 1.72, 1.36, -2.45].map((w, i) => ({ w, p: auf(w, i % 2 ? 1.17 : 1.09), dreh: i * 2.4 + 0.5, farbe: BUNT[i % 5] }));
function streusel(c, l, { p, dreh, farbe }, h) {
  c.save(); c.translate(...p); c.rotate(dreh + h * 0.9); c.scale(1 + 0.3 * h, 1 + 0.3 * h);
  for (const [b, col] of [[0.085 + l * 1.1, BEERE], [0.085, farbe]]) { c.beginPath(); c.moveTo(-0.055, 0); c.lineTo(0.055, 0); linie(c, b, col); } c.restore();
}
/** freies Stück (Krümel, Tropfen) mit durchgehendem Sticker-Rand */
const stueck = (c, l, form, farbe) => { rand(c, l * 0.8, [form]); fuellen(c, form, farbe); };
const tropfen = (x, y, s) => c => { c.beginPath(); c.moveTo(x, y - s * 1.9); c.quadraticCurveTo(x + s, y - s * 0.8, x + s, y); c.arc(x, y, s, 0, Math.PI); c.quadraticCurveTo(x - s, y - s * 0.8, x, y - s * 1.9); c.closePath(); };

export const varianten = [
  { idee: "Rosa Riesen-Donut, Glasur tropft, ein Biss fehlt",
    draw(ctx, f, x, y, r, t, lw, layer) {
      if (layer !== "back") return;
      const z = t ?? 1.3, l = Math.min(lw / r, 0.062), c = ctx, u = z * 0.4 % 1, fall = Math.max(0, (u - 0.6) / 0.4); // Nase wächst, dann fällt der Tropfen
      const lang = u < 0.6 ? 1.36 + 0.14 * Math.sin(u / 0.6 * Math.PI / 2) : 1.36, nasen = [[1.52, lang, 0.09], [2.12, 1.52 + 0.015 * Math.sin(z * 1.7), 0.115], [2.72, 1.43 + 0.02 * Math.sin(z * 1.3 + 2), 0.085]], guss = glasur(nasen);
      c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      rand(c, l, [teig, c => { c.beginPath(); for (const n of nasen) nase(c, ...n); }]);
      fuellen(c, teig, TEIG); c.save(); c.clip();
      c.beginPath(); c.arc(0, 0, 1.38, -0.4, 2.9); linie(c, 0.055, "#e09a4e"); c.beginPath(); c.arc(0, 0, 1.355, 3.3, 5.6); linie(c, 0.04, "#ffe3ab"); c.restore();
      teig(c); linie(c, l, INK);
      // Glasur samt Krume, außerhalb der Bissstelle
      c.save(); ohneBiss(c); guss(c); linie(c, l * 1.7, BEERE); fuellen(c, guss, TIEF);
      c.save(); c.clip(); c.translate(-0.03, -0.045); fuellen(c, guss, ROSA); c.restore();
      c.beginPath(); zaehne(c); linie(c, 0.24, KRUME); c.restore();
      c.beginPath(); zaehne(c); linie(c, l, INK);
      // langes Glanzlicht oben links, kleines auf der dicken Nase
      c.beginPath(); c.arc(0, 0, 1.195, 3.35, 4.2); c.moveTo(...auf(4.36, 1.195)); c.arc(0, 0, 1.195, 4.36, 4.42); linie(c, 0.075, "#fff");
      c.beginPath(); c.moveTo(...auf(2.17, 1.36)); c.lineTo(...auf(2.17, 1.43)); linie(c, 0.045, "#fff");
      if (fall) stueck(c, l, tropfen(0.07, 1.42 + 0.1 * fall * fall, 0.075 * Math.min(1, (1 - fall) * 4)), TIEF);
      // eine kleine Welle lässt die Streusel hüpfen
      for (const s of STREUSEL) streusel(c, l, s, Math.max(0, Math.cos(s.w - z * 1.4)) ** 6);
      // zwei Krümel purzeln aus dem Biss
      for (const i of [0, 1]) { const v = (z * 0.4 + i / 2) % 1, s = (0.075 - 0.015 * i) * Math.min(1, v * 14, (1 - v) * 10), X = 1.27 - i * 0.2, Y = 0.58 + i * 0.3 + v * v * 0.16; stueck(c, l, c => { c.beginPath(); c.ellipse(X, Y, s, s * 0.8, v * 4 + i, 0, TAU); }, TEIG); }
      c.restore();
    } },
];
