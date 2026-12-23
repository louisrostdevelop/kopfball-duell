// Holzeisenbahn: Zwei Züge rollen unten übers Gleis in den Tunnel aus Bauklötzen; wo sie oben fahren, hüpfen die Klötze
import { INK, TAU, box, ell, inside, lin, poly, rahmenPunkt, rahmenRand, rahmenRaum, rahmenSchattiert, shade, shape, strich } from "../../zeichnen.js";

const { PI, abs, cos } = Math;
const ROT = "#f5423d", GELB = "#ffc928", BLAU = "#2f8bff", GRUEN = "#35c25e", HOLZ = "#ffdf9e", HOLZBRETT = "#f59a3c", SCHIENE = 1.66;
const TEMPO = 0.75, ABSTAND = 0.82, GROSS = 1.4;   // Winkel je Sekunde, Winkel zwischen Lok und Wagen, Maßstab der Züge
const sektor = (r0, r1, a, b) => c => { c.arc(0, 0, r1, a, b); c.arc(0, 0, r0, b, a, true); c.closePath(); };

/** Klotz mit dunkler Seitenkante unten rechts */
const klotz = (c, form, farbe, lw) => { rahmenSchattiert(c, form, shade(farbe, -0.32), farbe, -0.03, -0.035); shape(c, form, null, INK, lw); };

// ---------- Hinten: Holzbrett mit Gleis, darüber der Tunnel aus einzelnen Klötzen ----------
/** Tunnelklötze von links nach rechts: Farbe und Außenkante */
const KLOETZE = [[ROT, 1.5], [GELB, 1.6], [GRUEN, 1.51], [BLAU, 1.61], [ROT, 1.52], [GELB, 1.6], [GRUEN, 1.5]];
const BREITE = PI / KLOETZE.length;
const BRETT = sektor(0.88, 1.75, 0, PI), INNEN = 1.32;   // INNEN: Radius der inneren Schiene
/** Alle zehn Schwellen in einem Pfad: ein Füllen, ein Strich */
const SCHWELLEN = c => {
  for (let a = PI / 20; a < PI; a += PI / 10) { c.moveTo(...rahmenPunkt(a - 0.055, SCHIENE)); sektor(INNEN, SCHIENE, a - 0.055, a + 0.055)(c); }
};
/** Sattes Holz, Schwellen und zwei Schienen; auf der äußeren rollen die Räder */
function brett(c, lw) {
  shape(c, BRETT, HOLZBRETT, null); c.beginPath(); c.arc(0, 0, 1.725, 0.02, PI - 0.02); strich(c, 0.05, "#c9651f");
  shape(c, SCHWELLEN, "#9a4a1e", INK, lw * 0.5);
  for (const [breite, farbe] of [[0.095, INK], [0.045, "#fff0c4"]]) for (const R of [INNEN, SCHIENE + 0.012]) {
    c.beginPath(); c.arc(0, 0, R, 0, PI); strich(c, breite, farbe);
  }
}
/** zuege = Winkel der Zugmitten: Klötze darüber hüpfen nach außen */
function hinten(c, zuege, lw) {
  const formen = KLOETZE.map(([, R], i) => {
    const a = PI + i * BREITE, abstand = z => { const d = abs(z - a - BREITE / 2); return Math.min(d, TAU - d); };
    const nah = Math.max(...zuege.map(z => Math.max(0, 1 - abstand(z) / 0.4)));
    return sektor(0.9, R + nah * 0.09, a + 0.018, a + BREITE - 0.018);
  });
  rahmenRand(c, lw, [BRETT, ...formen]); brett(c, lw);
  formen.forEach((form, i) => {
    const [farbe, R] = KLOETZE[i], von = PI + i * BREITE, a = von + 0.2 * BREITE;
    shape(c, form, shade(farbe, -0.32), null); shape(c, sektor(0.94, R - 0.02, von + 0.018, von + BREITE - 0.045), farbe, null);
    shape(c, form, null, INK, lw * 0.9);
    c.beginPath(); for (const maser of [1.2, 1.38]) { c.moveTo(...rahmenPunkt(a, maser)); c.arc(0, 0, maser, a, a + BREITE * 0.6); }
    strich(c, 0.03, shade(farbe, -0.16));
    c.beginPath(); c.arc(0, 0, R - 0.08, a, a + BREITE * 0.35); strich(c, 0.045, "#ffffffb0");
  });
}

// ---------- Vorn: Züge (Räder bei y = 0 auf der Schiene, Fahrt nach +x) und der Bahnhof rechts, links das Tunneltor ----------
const lok = farbe => ({ raeder: [-0.2, 0.17], teile: [[poly([[0.12, -0.3], [0.08, -0.48], [0.31, -0.48], [0.27, -0.3]]), GELB],
  [box(-0.12, -0.33, 0.48, 0.24, 0.1), farbe], [box(-0.36, -0.42, 0.29, 0.33, 0.03), farbe], [box(-0.4, -0.48, 0.37, 0.09, 0.03), GELB]] });
const wagen = farbe => ({ raeder: [-0.13, 0.13], teile: [[box(-0.25, -0.33, 0.5, 0.24, 0.04), farbe]] });
/** Der Wagen kommt zuerst, damit die Lok das Ende der Kupplung verdeckt */
const ZUEGE = [[wagen(BLAU), lok(ROT)], [wagen(GRUEN), lok(BLAU)]], RAD = 0.115;
const kupplung = c => { c.moveTo(0.22, -0.15); c.lineTo(0.5, -0.2); };
/** Ein Wagen des Zugs beim Winkel a: Rand, Kupplung nach vorn, Klötze, Räder mit drehendem Speichenkreuz */
function fahrzeug(c, { raeder, teile }, a, istLok, t, lw) {
  c.save(); c.rotate(a - PI / 2); c.translate(0, SCHIENE); c.scale(GROSS, GROSS);
  const rad = raeder.map(x => k => k.arc(x, -RAD, RAD, 0, TAU));
  rahmenRand(c, lw, [...teile.map(([form]) => form), ...rad, ...(istLok ? [] : [kupplung])], 3.2);
  if (!istLok) { c.beginPath(); kupplung(c); strich(c, 0.1, INK); strich(c, 0.045, GELB); }
  for (const [form, farbe] of teile) klotz(c, form, farbe, lw * 0.75);
  rad.forEach((form, i) => {
    shape(c, form, HOLZ, INK, lw * 0.9); c.beginPath();
    for (const w of [t * 4, t * 4 + PI / 2]) {
      const [dx, dy] = rahmenPunkt(w, RAD * 0.55); c.moveTo(raeder[i] - dx, -RAD - dy); c.lineTo(raeder[i] + dx, -RAD + dy);
    }
    strich(c, 0.035, "#b4622a");
  });
  if (istLok) shape(c, box(-0.28, -0.33, 0.14, 0.13, 0.025), "#dff6ff", INK, lw * 0.7);
  c.restore();
}
/** Rechts der Bahnhof mit Dach, links (gespiegelt) ein schlichter Torbogen: Das Tor ist so breit wie der Zug und zeigt nach unten zum Gleis */
const TOR = c => { c.moveTo(0.98, 0.12); c.lineTo(0.98, 0.04); c.arc(1.31, 0.04, 0.33, PI, 0); c.lineTo(1.64, 0.12); };
const BAHNHOF = box(0.91, -0.4, 0.8, 0.52, 0.03), DACH = poly([[0.88, -0.37], [1.31, -0.76], [1.74, -0.37]]), FENSTER = ell(1.31, -0.52, 0.085, 0.085);
const BOGEN = c => { c.moveTo(0.88, 0.12); c.lineTo(0.88, 0.04); c.arc(1.31, 0.04, 0.43, PI, 0); c.lineTo(1.74, 0.12); c.closePath(); };
const gespiegelt = (c, fn) => { for (const seite of [1, -1]) { c.save(); c.scale(seite, 1); fn(seite > 0); c.restore(); } };
/** Haus um das offene Tor: Der Zug dahinter wird zur Tiefe hin dunkel, das Dachfenster leuchtet bei Durchfahrt */
function haus(c, bahnhof, durchfahrt, lw) {
  const wand = bahnhof ? BAHNHOF : BOGEN;
  shape(c, TOR, lin(c, -0.03, 0.13, [[0, "#1d1030"], [1, "#1d103000"]]), null);
  c.save(); c.beginPath(); c.rect(0, -2, 2, 4); TOR(c); c.lineTo(1.64, 0.3); c.lineTo(0.98, 0.3); c.closePath(); c.clip("evenodd");
  rahmenRand(c, lw, bahnhof ? [wand, DACH] : [wand]); klotz(c, wand, bahnhof ? "#f0a850" : BLAU, lw * 0.9); c.restore();
  c.beginPath(); TOR(c); strich(c, 0.105, INK); strich(c, 0.055, "#ffedbd");
  if (bahnhof) { klotz(c, DACH, ROT, lw * 0.9); shape(c, FENSTER, durchfahrt ? "#fff2a0" : "#27407c", INK, lw * 0.7); }
}

export default (ctx, f, x, y, r, t, lw, ebene) => rahmenRaum(ctx, x, y, r, lw, w => {
  const winkel = ZUEGE.map((_, i) => (((1.25 - (t ?? 0) * TEMPO + i * PI) % TAU) + TAU) % TAU);   // Lok: 0 = rechts, PI / 2 = unten
  if (ebene === "back") { hinten(ctx, winkel.map(a => (a + ABSTAND / 2) % TAU), w); return; }
  gespiegelt(ctx, () => shape(ctx, TOR, "#1d1030", null));
  const sichtbar = c => { c.rect(-2, 0.12, 4, 2); gespiegelt(c, () => TOR(c)); };   // unter den Häusern und in den Toren
  inside(ctx, sichtbar, () => ZUEGE.forEach((zug, i) => zug.forEach((teil, k) => {
    const a = (winkel[i] + (1 - k) * ABSTAND + 1) % TAU - 1;   // −1 bis TAU − 1: am rechten Tor ohne Sprung
    if (a < PI + 0.5 && a > -0.5) fahrzeug(ctx, teil, a, k === 1, t ?? 0, w);
  })));
  gespiegelt(ctx, bahnhof => haus(ctx, bahnhof, winkel.some(a => cos(a + ABSTAND / 2) > 0.8), w));
}, 0.065);
