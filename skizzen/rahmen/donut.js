// Rahmen „Donut“: Maße in Einheiten von r (Avatar-Radius), Nullpunkt = Gesichtsmitte
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const ROSA = "#ff86c6", TIEF = "#ec4f9f", BEERE = "#a81e68", TEIG = "#f5b25c", KRUME = "#fff0c4", INNEN = 0.91, AUSSEN = 1.42;
const auf = (w, R) => [Math.cos(w) * R, Math.sin(w) * R];
const linie = (c, b, farbe) => { c.lineWidth = b; c.strokeStyle = farbe; c.stroke(); };
const fuellen = (c, form, farbe) => { form(c); c.fillStyle = farbe; c.fill(); };
/** weißer Sticker-Rand und Kontur unter einer Gruppe von Formen */
const rand = (c, l, formen) => { for (const [b, farbe] of [[l * 4.4, "#fff"], [l * 2, INK]]) for (const f of formen) { f(c); linie(c, b, farbe); } };
const weich = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

// ---------- Teig mit Biss unten rechts: drei runde Zahnbögen (Kreise auf Radius MITTE), b = Größe des Bisses 0..1 ----------
const BISS = 0.6, MITTE = 1.37, WEIT = 0.43, ZAHN = 0.335;
/** halber Öffnungswinkel des Bisses am Außenrand */
const halb = b => WEIT * b + Math.acos((AUSSEN ** 2 + MITTE ** 2 - (ZAHN * b) ** 2) / (2 * AUSSEN * MITTE));
const zaehne = (c, b) => {
  const cusp = v => { const h = MITTE * Math.sin(WEIT * b / 2), R = MITTE * Math.cos(WEIT * b / 2) - Math.sqrt((ZAHN * b) ** 2 - h * h); return auf(BISS + v * WEIT * b / 2, R); };
  const ecken = [auf(BISS - halb(b), AUSSEN), cusp(-1), cusp(1), auf(BISS + halb(b), AUSSEN)];
  for (let i = 0; i < 3; i++) { const [X, Y] = auf(BISS + (i - 1) * WEIT * b, MITTE), w = ([p, q]) => Math.atan2(q - Y, p - X); c.arc(X, Y, ZAHN * b, w(ecken[i]), w(ecken[i + 1]), true); }
};
const teig = b => c => { c.beginPath(); if (b) { c.arc(0, 0, AUSSEN, BISS + halb(b), BISS - halb(b) + TAU); zaehne(c, b); } else c.arc(0, 0, AUSSEN, 0, TAU); c.closePath(); c.moveTo(INNEN, 0); c.arc(0, 0, INNEN, 0, TAU, true); };
/** Zeichenfläche ohne die Bissstelle, lässt Nasen über den Teigrand hängen */
const ohneBiss = (c, b) => { c.beginPath(); c.rect(-2, -2, 4, 4); c.moveTo(...auf(BISS - halb(b), 1.9)); zaehne(c, b); c.lineTo(...auf(BISS + halb(b), 1.9)); c.closePath(); c.clip("evenodd"); };

// ---------- Glasur: rundum ungleiche, dicke Wellen und drei Nasen, alles ein Pfad ----------
const nase = (c, w, lang, b) => { // von der Glasur (R 1.15) radial nach außen, unten rund
  const p = (R, q) => { const [a, d] = auf(w, R); return [a - Math.sin(w) * q, d + Math.cos(w) * q]; };
  c.moveTo(...p(1.15, -b * 2)); c.quadraticCurveTo(...p(1.26, -b), ...p(lang - b, -b)); c.arc(...p(lang - b, 0), b, w - Math.PI / 2, w + Math.PI / 2); c.quadraticCurveTo(...p(1.26, b), ...p(1.15, b * 2)); c.closePath();
};
const saum = (w, z) => { const v = Math.sin(w * 8 + 0.7 * Math.sin(w * 3 + 1) + 0.25 * Math.sin(z * 1.4)); return 1.205 + 0.03 * Math.sin(w * 3 + 2.2) + (v > 0 ? 0.085 : 0.055) * v; };
const glasur = (nasen, z) => c => {
  c.beginPath(); for (let i = 0; i <= 120; i++) c.lineTo(...auf(i * TAU / 120, saum(i * TAU / 120, z))); c.closePath();
  c.moveTo(0.96, 0); c.arc(0, 0, 0.96, 0, TAU, true); c.closePath(); for (const n of nasen) nase(c, ...n);
};

const BUNT = ["#ffe14d", "#16cfc4", "#ffffff", "#7a55ff"];
const STREUSEL = [-0.12, -0.62, -1.15, -1.75, -2.35, 3.42, 2.92, 2.46, 1.98, 1.52, 1.12, 0.45].map((w, i) => ({ w, p: auf(w, i % 2 ? 1.12 : 1.07), dreh: w + [0.4, 1.9, 1.1][i % 3], farbe: BUNT[i % 4] }));
const stab = (c, l, farbe) => { for (const [b, col] of [[0.1 + l * 1.3, BEERE], [0.1, farbe]]) { c.beginPath(); c.moveTo(-0.06, 0); c.lineTo(0.06, 0); linie(c, b, col); } };
function streusel(c, l, { p, dreh, farbe }, h) { c.save(); c.translate(...p); c.rotate(dreh + h * 0.9); c.scale(1 + 0.25 * h, 1 + 0.25 * h); stab(c, l, farbe); c.restore(); }
const tropfen = (x, y, s) => c => { c.beginPath(); c.moveTo(x, y - s * 1.9); c.quadraticCurveTo(x + s, y - s * 0.8, x + s, y); c.arc(x, y, s, 0, Math.PI); c.quadraticCurveTo(x - s, y - s * 0.8, x, y - s * 1.9); c.closePath(); };

// ---------- Krümel: weiche, knubbelige Teigbrocken; [Winkel zum Biss, Weite, Größe, Glasur] ----------
const KRUEMEL = [[-0.42, 0.15, 0.09], [-0.04, 0.2, 0.17, 1], [0.42, 0.18, 0.115]];
const klumpen = (s, von = 0, bis = TAU) => c => { c.beginPath(); for (let w = von; w <= bis + 0.01; w += TAU / 24) c.lineTo(...auf(w, s * (1 + 0.13 * Math.sin(w * 3 + 1) + 0.08 * Math.sin(w * 5)))); c.closePath(); };
function kruemel(c, l, v) {
  KRUEMEL.forEach(([w, weit, g, guss], i) => {
    const [X, Y] = auf(BISS + w * (0.8 + 0.4 * v), 1.19 + weit * Math.sqrt(v)), s = g * Math.min(1, (1 - v) * 3.5), form = klumpen(s); if (s < 0.02) return;
    c.save(); c.translate(X, Y + 0.12 * v * v); c.rotate((i % 2 ? 1 : -1) * v * 1.6 + i); rand(c, l * 0.75, [form]); fuellen(c, form, i % 2 ? KRUME : "#ffdc94");
    c.save(); c.clip(); if (guss) { c.beginPath(); c.moveTo(-1, 0); for (let k = -4; k <= 4; k++) c.quadraticCurveTo((k - 0.5) * s * 0.5, s * (k % 2 ? 0.35 : -0.15), k * s * 0.5, 0); c.lineTo(1, -1); c.lineTo(-1, -1); c.fillStyle = ROSA; c.fill(); linie(c, l * 0.7, BEERE); }
    else fuellen(c, c => circ(c, s * 0.25, s * 0.3, s * 0.26), "#e2a04e"); c.restore();
    if (guss) { c.translate(-s * 0.05, -s * 0.5); c.scale(s * 4.5, s * 4.5); stab(c, 0, "#16cfc4"); } c.restore();
  });
}

export const varianten = [
  { idee: "Rosa Riesen-Donut: happs, happs, Krümel fliegen, dann wächst er nach",
    draw(ctx, f, x, y, r, t, lw, layer) {
      if (layer !== "back") return;
      // Ablauf 4,6 s: Biss bei 0,5 und 1,1, ab 3,3 wächst der Teig nach
      const z = t ?? 1.3, l = Math.min(lw / r, 0.055), c = ctx, s = z % 4.6, b0 = (0.62 * weich((s - 0.45) / 0.1) + 0.38 * weich((s - 1.05) / 0.1)) * (1 - weich((s - 3.3) / 0.6)), b = b0 < 0.05 ? 0 : b0;
      const ruck = s < 0.5 ? 0 : s < 1.1 ? s - 0.5 : s - 1.1, stoss = s < 0.5 ? 0 : Math.exp(-ruck * 6) * Math.cos(ruck * 20), plopp = 1 + 0.03 * Math.sin(Math.PI * Math.min(1, Math.max(0, (s - 3.6) / 0.5)));
      const u = z * 0.45 % 1, fall = Math.max(0, (u - 0.6) / 0.4), lang = u < 0.6 ? 1.38 + 0.12 * Math.sin(u / 0.6 * Math.PI / 2) : 1.38; // Nase wächst, dann fällt der Tropfen
      const nasen = [[1.66, lang, 0.1], [2.2, 1.49 + 0.02 * Math.sin(z * 1.7), 0.125], [3.02, 1.42 + 0.03 * Math.sin(z * 1.3 + 2), 0.095]], guss = glasur(nasen, z), rund = teig(b);
      c.save(); c.translate(x - 0.06 * stoss * r, y - 0.04 * stoss * r); c.rotate(BISS); c.scale(r * plopp * (1 - 0.085 * stoss), r * plopp * (1 + 0.035 * stoss)); c.rotate(-BISS - 0.05 * stoss); c.lineJoin = c.lineCap = "round"; // zuckt in Bissrichtung zusammen
      rand(c, l, [rund, c => { c.beginPath(); for (const n of nasen) nase(c, ...n); }]); fuellen(c, rund, TEIG);
      // praller Teigrand: dunkel außen, helle Mittellinie, Licht oben links
      c.save(); c.clip(); circ(c, 0, 0, AUSSEN); linie(c, 0.13, "#d98638"); circ(c, 0, 0, 1.295); linie(c, 0.05, "#ffd796"); c.beginPath(); c.arc(0, 0, 1.33, 2.9, 5.5); linie(c, 0.07, "#fff0c9"); c.restore();
      // Glasur mit Schatten, Streusel und Teigquerschnitt nur dort, wo noch Donut ist
      c.save(); if (b) ohneBiss(c, b);
      c.save(); rund(c); c.clip(); c.translate(0.03, 0.055); guss(c); linie(c, l * 1.6, "#b8672a"); fuellen(c, guss, "#b8672a"); c.restore();
      guss(c); linie(c, l * 1.7, BEERE); fuellen(c, guss, TIEF); c.save(); c.clip(); c.translate(-0.03, -0.05); fuellen(c, guss, ROSA); c.restore();
      for (const p of STREUSEL) streusel(c, l, p, Math.max(0, Math.cos(p.w - z * 1.4)) ** 6); // eine kleine Welle lässt die Streusel hüpfen
      c.restore();
      if (b) {
        const schnitt = c => { c.beginPath(); zaehne(c, b); }; c.save(); rund(c); c.clip(); for (const [q, farbe] of [[0.3, BEERE], [0.23, KRUME], [0.07, "#ffd68a"]]) { schnitt(c); linie(c, q * b, farbe); }
        for (let i = 0; i < 8; i++) { const [X, Y] = auf(BISS + ((i >> 1) - 1.5) * WEIT * b + (i % 2 ? 0.07 : -0.08) * b, (i >> 1) % 3 ? 1.08 : 1.2); fuellen(c, c => circ(c, X, Y, 0.022 * b), "#e0a75a"); }
        c.restore(); schnitt(c); linie(c, l, INK);
      }
      // kräftiger Glanzbogen oben links und Glanz auf der dicken Nase
      c.beginPath(); c.arc(0, 0, 1.17, 3.28, 4.0); c.moveTo(...auf(4.2, 1.17)); c.arc(0, 0, 1.17, 4.2, 4.26); linie(c, 0.085, "#fff");
      c.beginPath(); c.moveTo(...auf(2.25, 1.31)); c.lineTo(...auf(2.25, 1.39)); linie(c, 0.055, "#fff");
      if (fall) { const g = 0.105 * Math.min(1, (1 - fall) * 4), Y = 1.41 + 0.08 * fall * fall, X = -0.13, form = tropfen(X, Y, g); rand(c, l * 0.75, [form]); fuellen(c, form, ROSA); fuellen(c, c => circ(c, X - g * 0.35, Y - g * 0.1, g * 0.28), "#fff"); }
      if (s > 0.5 && ruck < 0.8) kruemel(c, l, ruck / 0.8);
      c.restore();
    } },
];
