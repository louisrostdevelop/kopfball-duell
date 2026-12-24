// Donut: happs, happs, Krümel fliegen, Glasur tropft, dann wächst er nach
import {
  bei, circ, clamp, ell, inside, INK, poly, rahmenAussen, rahmenPunkt, rahmenRand, rahmenRaum, rahmenSchattiert, shape, smooth, strich, TAU,
} from "../../zeichnen.js";

const ROSA = "#ff86c6", TIEF = "#ec4f9f", BEERE = "#a81e68", TEIG = "#f0a040", KRUME = "#ffc65c", INNEN = 0.91, AUSSEN = 1.46;

// ---------- Teig mit Biss unten rechts: drei runde Zahnbögen, b = Größe des Bisses 0..1 ----------
const BISS = 0.6, WEIT = 0.36, ZAHN = 0.31, MITTE = AUSSEN + 0.04;
/** Abstand der Bisskante im Winkel w neben der Bissmitte: Kreise mit Mitte knapp außerhalb des Rands */
const kante = (w, b) => Math.min(AUSSEN, ...[-1, 0, 1].map(i => {
  const d = w - i * WEIT * b, rest = (ZAHN * b) ** 2 - (MITTE * Math.sin(d)) ** 2;
  return rest > 0 ? MITTE * Math.cos(d) - Math.sqrt(rest) : AUSSEN;
}));
const halb = b => 0.58 * b, zaehne = b => Array.from({ length: 73 }, (_, i) => (i / 36 - 1) * halb(b)).map(w => rahmenPunkt(BISS + w, kante(w, b)));
const teig = (b, biss) => c => {
  c.arc(0, 0, AUSSEN, BISS + halb(b), BISS - halb(b) + TAU); for (const p of biss) c.lineTo(...p);
  c.closePath(); c.moveTo(INNEN, 0); c.arc(0, 0, INNEN, 0, TAU, true);
};
/** Die Bissstelle bis weit nach außen, damit auch überhängende Glasur abgebissen ist */
const bissFlaeche = (b, biss) => poly([...biss, rahmenPunkt(BISS + halb(b), 1.9), rahmenPunkt(BISS - halb(b), 1.9)]);

// ---------- Glasur: rundum ungleiche, dicke Wellen und drei Nasen, alles ein Pfad ----------
const nase = (c, w, lang, b) => { // radial nach außen, unten rund
  const p = (R, q) => { const [x, y] = rahmenPunkt(w, R); return [x - Math.sin(w) * q, y + Math.cos(w) * q]; };
  c.moveTo(...p(1.18, -b * 2)); c.quadraticCurveTo(...p(1.29, -b), ...p(lang - b, -b)); c.arc(...p(lang - b, 0), b, w - Math.PI / 2, w + Math.PI / 2);
  c.quadraticCurveTo(...p(1.29, b), ...p(1.18, b * 2)); c.closePath();
};
const glasur = (nasen, z) => {
  const saum = Array.from({ length: 72 }, (_, i) => {
    const w = i * TAU / 72, v = Math.sin(w * 8 + 0.7 * Math.sin(w * 3 + 1) + 0.25 * Math.sin(z * 1.4));
    return rahmenPunkt(w, 1.24 + 0.03 * Math.sin(w * 3 + 2.2) + (v > 0 ? 0.085 : 0.055) * v);
  });
  return c => { poly(saum)(c); c.moveTo(0.96, 0); c.arc(0, 0, 0.96, 0, TAU, true); c.closePath(); for (const n of nasen) nase(c, ...n); };
};
const BUNT = ["#ffe14d", "#16cfc4", "#ffffff", "#7a55ff"], ANZAHL = 15;
const STREUSEL = Array.from({ length: ANZAHL }, (_, i) => {
  const w = i * TAU / ANZAHL + 0.1 * Math.sin(i * 2.4);
  return { w, ort: rahmenPunkt(w, i % 2 ? 1.17 : 1.09), dreh: w + [0.4, 1.9, 1.1][i % 3], farbe: BUNT[i % 4] };
});
function streusel(c, l, z) {
  const staebe = STREUSEL.map(({ w, ort: [x, y], dreh, farbe }) => { // eine kleine Welle lässt die Streusel hüpfen
    const h = Math.max(0, Math.cos(w - z * 1.4)) ** 6, [dx, dy] = rahmenPunkt(dreh + h * 0.9, 0.065 + 0.035 * h);
    return { farbe, form: k => { k.moveTo(x - dx, y - dy); k.lineTo(x + dx, y + dy); } };
  });
  const ziehen = (liste, dick, farbe) => shape(c, k => liste.forEach(s => s.form(k)), null, farbe, dick);
  ziehen(staebe, 0.11 + l * 1.3, BEERE); for (const farbe of BUNT) ziehen(staebe.filter(s => s.farbe === farbe), 0.11, farbe);
}

// ---------- Fliegendes: ein großer Brocken mit Glasur, zwei kleine Krümel; [Winkel zum Biss, Flugweite, Größe, Glasur] ----------
const KRUEMEL = [[0.02, 0.3, 0.19, true], [-0.42, 0.4, 0.085], [0.46, 0.36, 0.07]];
const KLUMPEN = Array.from({ length: 24 }, (_, i) => i * TAU / 24).map(w => rahmenPunkt(w, 1 + 0.1 * Math.sin(w * 3 + 1) + 0.05 * Math.sin(w * 5)));
function kruemel(c, l, v) {
  KRUEMEL.forEach(([w, weit, g, glasiert], i) => {
    const [x, y] = rahmenPunkt(BISS + w * (0.8 + 0.4 * v), 1.36 + weit * Math.sqrt(v)), s = g * Math.min(1, (1 - v) * 3);
    if (s < 0.02) return;
    const form = poly(KLUMPEN.map(([p, q]) => [p * s, q * s]));
    bei(c, x, y + 0.12 * v * v, (i % 2 ? 1.6 : -0.7) * v, 1, () => {
      rahmenRand(c, l * (glasiert ? 0.8 : 0.55), [form], 4.4, 2); shape(c, form, glasiert ? KRUME : TEIG, null);
      if (glasiert) inside(c, form, () => { shape(c, ell(-s * 0.1, -s * 0.8, s * 1.2, s), ROSA, BEERE, l * 0.8); shape(c, ell(-s * 0.1, -s * 0.4, s * 0.4, s * 0.2, 0.4), BUNT[1], null); });
    });
  });
}
/** Glasurtropfen: fall = Anteil des Flugs; bleibt samt Rand über 2,0, darunter endet das Bild im Menü */
function tropfen(c, l, fall) {
  const g = 0.1 * Math.min(1, (1 - fall) * 3); if (!fall || g < 0.02) return;
  const form = k => { k.arc(0, 0, g, -0.5, Math.PI + 0.5); k.lineTo(0, -g * 1.8); k.closePath(); };
  bei(c, -0.13, 1.6 + 0.23 * fall ** 0.8, 0, 1, () => {
    rahmenRand(c, l * 0.75, [form], 4.4, 2); shape(c, form, ROSA, null); shape(c, ell(-g * 0.35, -g * 0.1, g * 0.28), "#fff", null);
  });
}

/** Angebissener Rand: Glasurkante, goldene Krume, dunkle Linie */
function bisskante(c, l, b, biss, rund) {
  const schnitt = k => { for (const p of biss) k.lineTo(...p); };
  inside(c, rund, () => {
    for (const [dick, farbe] of [[0.34, BEERE], [0.27, KRUME], [0.1, "#ffe09a"]]) shape(c, schnitt, null, farbe, dick * b);
  });
  shape(c, schnitt, null, INK, l);
}
function donut(c, l, z, b) {
  const lauf = z * 0.45 % 1, fall = Math.max(0, (lauf - 0.75) / 0.25); // Nase wächst, dann fällt der Tropfen
  const lang = 1.42 + (fall ? 0 : 0.12 * Math.sin(lauf / 0.75 * Math.PI / 2));
  const nasen = [[1.66, lang, 0.1], [2.2, 1.54 + 0.02 * Math.sin(z * 1.7), 0.125], [3.02, 1.46 + 0.03 * Math.sin(z * 1.3 + 2), 0.095]];
  const decke = glasur(nasen, z), biss = b ? zaehne(b) : [], rund = teig(b, biss);
  rahmenRand(c, l, [rund, k => { for (const n of nasen) nase(k, ...n); }], 4.4, 2); shape(c, rund, TEIG, null);
  inside(c, rund, () => { // praller Teigrand mit Licht oben links, dazu der Schatten der Glasur
    circ(c, 0, 0, AUSSEN); strich(c, 0.13, "#cf7a2a"); c.beginPath(); c.arc(0, 0, 1.36, 2.9, 5.5); strich(c, 0.08, "#ffe9b8");
    bei(c, 0.045, 0.085, 0, 1, () => shape(c, decke, "#b0601f", null));
  });
  const belag = () => { shape(c, decke, null, BEERE, l * 1.7); rahmenSchattiert(c, decke, TIEF, ROSA, -0.03, -0.05); streusel(c, l, z); };
  if (b) { rahmenAussen(c, bissFlaeche(b, biss), belag); bisskante(c, l, b, biss, rund); } else belag();
  c.beginPath(); c.arc(0, 0, 1.2, 3.28, 4.0); c.moveTo(...rahmenPunkt(4.2, 1.2)); c.arc(0, 0, 1.2, 4.2, 4.26); strich(c, 0.085, "#fff");
  tropfen(c, l, fall);
}

export default (ctx, f, x, y, r, t, lw, ebene) => {
  if (ebene !== "back") return;
  rahmenRaum(ctx, x, y, r, lw, l => {
    // Ablauf 4,6 s: Bisse bei 0,5 und 1,1, ab 3,3 wächst der Teig nach
    const z = t ?? 1.3, s = z % 4.6, biss = (0.62 * smooth((s - 0.45) / 0.1) + 0.38 * smooth((s - 1.05) / 0.1)) * (1 - smooth((s - 3.3) / 0.6));
    const seit = s < 1.1 ? s - 0.5 : s - 1.1, stoss = seit < 0 ? 0 : Math.exp(-seit * 6) * Math.cos(seit * 20);
    const plopp = 1 + 0.03 * Math.sin(Math.PI * clamp((s - 3.6) / 0.5, 0, 1));
    // zuckt bei jedem Biss in Bissrichtung zusammen; die Krümel sind vor dem nächsten Biss verflogen
    bei(ctx, -0.06 * stoss, -0.04 * stoss, BISS, plopp * (1 - 0.085 * stoss), () => {
      ctx.rotate(-BISS - 0.05 * stoss); donut(ctx, l, z, biss < 0.15 ? 0 : biss);
      if (seit > 0 && seit < 0.6) kruemel(ctx, l, seit / 0.6);
    }, plopp * (1 + 0.035 * stoss));
  }, 0.055);
};
