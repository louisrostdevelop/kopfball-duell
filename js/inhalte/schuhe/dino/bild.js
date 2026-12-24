// Dino-Pfote, frisch geschlüpft: Stampfbein in einer Eierschale, drei Krallenzehen trommeln, die Zacken schlagen nacheinander aus
import { INK, bei, blit, ell, hash, ovalPfad, poly, schuhBallen, schuhEbene, schuhForm, schuhRand, schuhStrich, shape } from "../../zeichnen.js";

const RIST = [[1.24, -0.14, 0.79, -0.13], [0.34, -0.12, 0.32, -0.31], [0.3, -0.5, 0.45, -0.65]];
const BEIN = schuhForm([-0.93, -0.8], [-1.0, -0.62, -0.76, -0.46], [-0.52, -0.3, -0.57, -0.15], [-0.62, 0, -0.89, 0.15], [-1.16, 0.3, -1.11, 0.57],
  [-1.06, 0.8, -0.43, 0.8], [0.9, 0.8], [1.6, 0.8, 1.62, 0.5], [1.7, 0.3, 1.47, 0.08], ...RIST, [0.5, -0.8]);
// Flächen ohne Beschneiden (teuer): ihre Außenkanten liegen unter der Kontur
const BAUCH = schuhForm([0.1, -0.8], [0.1, -0.5, -0.02, -0.3], [0, 0.06, 0.5, 0.08], [1.0, 0, 1.44, 0.08], ...RIST, [0.5, -0.8]);
const BEIN_SCHATTEN = schuhForm([-1.06, 0.3], [-0.6, 0.56, 0.4, 0.46], [0.4, 0.8], [-0.43, 0.8], [-1.06, 0.8, -1.11, 0.57]);
const SOHLE = schuhForm([-1.1, 0.62], [1.4, 0.62], [1.72, 0.54, 1.66, 0.7], [1.56, 0.9, 1.26, 0.9], [-0.92, 0.9], [-1.16, 0.88, -1.1, 0.62]);
// Schaft: untere Hälfte der Eierschale, aus der das Bein geschlüpft ist; hinter den Bruchzacken liegt die dunkle Öffnung
const SCHALE_UNTEN = [[0.84, -0.7, 0.3, -0.52], [-0.2, -0.4, -0.7, -0.52], [-1.22, -0.72, -1.06, -1.3]];
const SCHALE = schuhForm([-1.06, -1.3], [-0.8, -1.02], [-0.54, -1.36], [-0.24, -1.0], [0.06, -1.36], [0.3, -1.04], [0.62, -1.3], ...SCHALE_UNTEN);
const SCHALE_SCHATTEN = schuhForm([0.62, -1.3], ...SCHALE_UNTEN.slice(0, 2), [-0.94, -0.58, -1.04, -0.84], [-0.2, -0.46, 0.3, -0.84], [0.5, -1.0, 0.62, -1.3]);
const SPRENKEL = [[-0.76, -0.76, 0.1, 0.08], [-0.02, -0.72, 0.12, 0.09], [0.06, -1.06, 0.07, 0.07], [0.42, -0.92, 0.08, 0.1], [-0.56, -1.08, 0.06, 0.07]];
const RISS = [[-0.24, -1.0], [-0.3, -0.86], [-0.2, -0.8], [-0.3, -0.66]];
const HELL = "#effffb", TUPFEN = "#22b8a6";
// Zacken [x, y, Winkel, Größe] und Zehen [x, y, Größe], Formen in Einheiten der Größe
const ZACKEN = [[-0.72, -0.62, 0.16, 0.86], [-0.6, -0.02, 0.06, 0.74], [-0.96, 0.46, 0.1, 0.52]];
/** Pfadteil: Start [x, y], dann Bögen [cx, cy, x, y]; anders als schuhForm lassen sich mehrere zu einem Pfad sammeln */
const teil = (start, ...boegen) => c => { c.moveTo(...start); for (const b of boegen) c.quadraticCurveTo(...b); };
const ZACKE = teil([0.25, -0.46], [-0.4, -0.12, -1, -0.42], [-0.72, 0.42, 0.25, 0.46]);
const ZACKE_SCHATTEN = teil([-0.86, -0.32], [-0.3, 0.1, 0.3, 0.02], [0.3, 0.26, 0.3, 0.5], [-0.6, 0.3, -0.86, -0.32]);
/** Alle Zacken als ein Pfad (ein Strich statt drei); sie schlagen nacheinander aus */
const zacken = (t, form) => c => ZACKEN.forEach(([x, y, w, g], i) => bei(c, x, y, w + Math.sin(t * 5 - i * 1.3) * 0.2, g, () => form(c)));
const ZEHEN = [[0.1, 0.41, 0.3], [0.76, 0.38, 0.33], [1.38, 0.33, 0.37]];
const ZEH = teil([-0.9, 0.42], [-1.2, -0.95, 0, -1], [1.15, -0.95, 0.92, 0.42], [0.9, 1.1, 0, 1.1], [-0.95, 1.1, -0.9, 0.42]);
const KRALLE = teil([-0.24, 0.6], [-0.24, -0.34, 0.46, -0.28], [1.22, -0.16, 1.44, 0.78], [1.48, 1.12, 1.1, 1.1], [0.1, 1.12, -0.24, 0.6]);
const FLECKEN = [[-0.46, -0.46, 0.15, 0.11], [-0.62, 0.32, 0.2, 0.15], [-0.22, 0.08, 0.11, 0.09]];
/** Zeh i: hebt sich, tritt auf und spreizt dabei kurz die Kralle */
function zehLage(t, i) {
  const u = (t + 1.6 - i * 0.12) % 1.6;
  return { hub: u < 0.36 ? Math.sin(u / 0.36 * Math.PI) : 0, druck: u >= 0.36 && u < 0.8 ? Math.sin((u - 0.36) / 0.44 * Math.PI) : 0 };
}
/** form um ihre Mitte vergrößert: gefüllt ist das bei runden Teilen eine Kontur, viel billiger als ein Strich */
const groesser = (form, x, y, f) => c => bei(c, x * (1 - f), y * (1 - f), 0, f, () => form(c));
const ZEH_KONTUR = groesser(ZEH, 0, 0.05, 1.26), KRALLE_KONTUR = groesser(KRALLE, 0.6, 0.42, 1.31);
/** Zehen in ihrer Lage als ein Pfad, ebenso die Krallen (ab der Nummer ab) */
const zehen = (lagen, form) => c => ZEHEN.forEach(([x, y, g], i) => bei(c, x, y - lagen[i].hub * 0.13, 0, g * (1 + lagen[i].druck * 0.08), () => form(c), g));
const krallen = (lagen, form, ab = 0) => c => ZEHEN.forEach(([x, y, g], i) => {
  const { hub, druck } = lagen[i];
  if (i >= ab) bei(c, x + druck * g * 0.12, y - hub * 0.2, -hub * 0.42, g * (1 + druck * 0.2), () => form(c), g * (1 - druck * 0.06));
});

// Unbewegte Teile, vorgezeichnet: das Bein mit Sohle und die Eierschale
function bein(c, lw) {
  shape(c, BEIN, "#a05cf5", null); shape(c, BEIN_SCHATTEN, "#7a3ad6", null); shape(c, BAUCH, "#ecc9ff", null);
  shape(c, () => FLECKEN.forEach(f => ovalPfad(c, ...f, -0.3)), "#5b22b0", null);
  schuhStrich(c, INK, lw, BEIN); shape(c, SOHLE, "#f07818", INK, lw * 0.8);
}
function eierschale(c, lw) {
  shape(c, ell(-0.22, -1.12, 0.84, 0.28), INK, null); schuhStrich(c, INK, lw * 1.25, SCHALE);
  shape(c, SCHALE, HELL, null); shape(c, SCHALE_SCHATTEN, "#a9e6dc", null);
  shape(c, () => SPRENKEL.forEach(f => ovalPfad(c, ...f)), TUPFEN, null); schuhStrich(c, INK, 0.07, RISS);
}

// ---------- Spur ----------
const STAUB = [[0.6, 3, 0.28], [0.86, 5, 0.24], [1.12, 1, 0.16]];
const ABDRUCK = [teil([-0.2, -0.2], [0, -0.47, 0.2, -0.74]), teil([0, 0], [0.33, 0, 0.66, 0]), teil([-0.2, 0.2], [0, 0.47, 0.2, 0.74])];
/** Erdiger Abdruck mit hellem Rand: drei Zehen und Ballen, flach am Boden */
const abdruck = (c, x, y, g, dir, a) => bei(c, x, y, 0, dir * g, () => {
  c.globalAlpha *= a;
  for (const [farbe, rand] of [["#f0cf94", 0.28], ["#8a5630", 0]]) {
    schuhStrich(c, farbe, 0.4 + rand, () => ABDRUCK.forEach(zeh => zeh(c)));
    shape(c, ell(-0.44, 0, 0.48 + rand / 2, 0.54 + rand / 2), farbe, null);
  }
}, g * 0.6);
/** Splitter der Eierschale mit Sprenkel */
const SPLITTER = poly([[-1, 0.35], [-0.6, -0.7], [0.35, -0.9], [0.3, -0.25], [0.95, 0.1], [0.2, 0.3], [-0.1, 0.85], [-0.4, 0.3]]);
const splitter = (c, x, y, w, g) => bei(c, x, y, w, g, () => { shape(c, SPLITTER, HELL, INK, 2 / g); shape(c, ell(-0.3, -0.25, 0.26), TUPFEN, null); });

export default {
  umfang: [-1.9, -1.65, 2.27, 1.09],
  // Vom Bein ragt nur der Rist über Schale, Sohle und Zacken hinaus
  outline: ({ c }) => [() => { c.beginPath(); teil([1.47, 0.08], ...RIST)(c); }, () => SCHALE(c), () => SOHLE(c)],
  draw({ c }, zeit, lw) {
    const t = zeit ?? 1.2, lagen = ZEHEN.map((_, i) => zehLage(t, i));
    const zack = zacken(t, ZACKE), vorn = krallen(lagen, KRALLE, 2);
    schuhRand(c, lw, () => { zack(c); vorn(c); });   // Weißer Rand für alles, was sich über den Umriss hinaus bewegt
    schuhStrich(c, INK, lw * 1.2, zack); shape(c, zack, "#ffad33", null); shape(c, zacken(t, ZACKE_SCHATTEN), "#f07818", null);
    blit(c, schuhEbene(c, "dino-bein", lw, [-1.35, -1, 1.95, 1.1], e => bein(e, lw)));
    shape(c, zehen(lagen, ZEH_KONTUR), INK, null); shape(c, zehen(lagen, ZEH), "#b67aff", null);
    shape(c, zehen(lagen, () => ovalPfad(c, -0.3, -0.55, 0.32, 0.16, -0.4)), "#e6d0ff", null);
    shape(c, krallen(lagen, KRALLE_KONTUR), INK, null); shape(c, krallen(lagen, KRALLE), "#fff3d2", null);
    blit(c, schuhEbene(c, "dino-schale", lw, [-1.35, -1.6, 0.95, -0.25], e => eierschale(e, lw)));
  },
  spur(c, pts, r) {
    for (const { id, x, y, age, k, dir } of [...pts].reverse()) {
      const u = age / 0.5; if (u >= 1 || (id % 11 && id % 11 !== 5)) continue;
      const rest = Math.min(1, (1 - u) * 3);
      c.save(); c.globalAlpha *= k;
      if (id % 11) for (const seite of [-1, 1]) {   // Schalen hüpfen zwischen den Schritten
        const z = hash(id + seite), f = Math.min(1, u * 1.5);
        splitter(c, x + seite * (3 + f * (5 + z * 5)), y - 2 - Math.sin(f * Math.PI) * (10 + z * 8), (z * 6 + f * 4) * seite, r * 0.34 * rest);
      } else {   // Abdruck, dazu rollt Staub nach beiden Seiten
        abdruck(c, x, y + 5, r * 1.1 * Math.min(1, 0.7 + u * 2.5), dir, rest);
        const rollt = u * (1.1 - u * 0.5), klein = (1 - u) ** 0.7;
        const kreise = [-1, 1].flatMap(d => STAUB.map(([sx, sy, g]) => [x + d * r * (sx + rollt), y - 1 - sy * (0.6 + u), r * g * klein]));
        shape(c, schuhBallen(kreise, 1.5), "#4d3a2c", null); shape(c, schuhBallen(kreise), "#f8e8c2", null);
      }
      c.restore();
    }
  },
};
