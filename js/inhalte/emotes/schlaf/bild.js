// Nickerchen: Die Schnarchblase wird mit jedem Atemzug größer, bis ein Vogel hineinpickt und auf der Mütze landet.
// Maße in Kopfradien: Boden = 0, +x = Blickrichtung
import { INK, TAU, amBoden, back, bei, ell, eo, figurKopf, huegel, inside, linienLagen, mix, poly, shape, smooth, star, zeitkurve } from "../../zeichnen.js";

const KNALL = 1.32, GR = 0.9, X = -0.2, NASE = [0.46, 0.27], GELB = "#ffd23f", WEISS = "#f4f7ff", HAUT = "#6fc9ff";
const PUMPEN = [[0.28, 0], [0.5, 0.36], [0.64, 0.25], [0.86, 0.45], [1, 0.36], [1.26, 0.52]];   // Radius der Blase über die Zeit
const PLATZ = [0.85, -0.92], ZETTS = [[0.26, 0.24], [0.56, 0.29], [0.88, 0.34]];   // Ort des Knalls; je Z Beginn und Größe

/** Schlafmütze (Bund bei y = -0.5), langer Zipfel mit Bommel bei (zx, zy) */
function muetze(c, zx, zy) {
  const w = Math.atan2(zy + 1, zx + 0.6), nx = -Math.sin(w) * 0.15, ny = Math.cos(w) * 0.15;
  const haube = () => {
    c.moveTo(0.88, -0.52); c.bezierCurveTo(0.88, -1.05, 0.3, -1.42, -0.3, -1.36); c.quadraticCurveTo(-1.05, -1.3, zx - nx, zy - ny); c.lineTo(zx + nx, zy + ny);
    c.quadraticCurveTo(-0.98, -0.95, -0.82, -0.9); c.quadraticCurveTo(-0.9, -0.7, -0.88, -0.5); c.closePath();
  };
  const bund = () => { c.moveTo(-0.88, -0.48); c.quadraticCurveTo(0, -0.74, 0.88, -0.48); };
  linienLagen(c, haube, [0.22, "#fff"]); linienLagen(c, bund, [0.42, "#fff"]); shape(c, ell(zx, zy, 0.36), "#fff", null);
  shape(c, haube, "#3f6bff", null);
  inside(c, haube, () => { for (const [x, y, s] of [[0.42, -0.9, 0.2], [-0.18, -1.08, 0.19], [-0.5, -0.78, 0.13]]) shape(c, star(x, y, s * 0.5, s), GELB, null); });
  shape(c, haube, null, INK, 0.075);
  linienLagen(c, bund, [0.31, INK], [0.17, WEISS]); shape(c, ell(zx, zy, 0.28), WEISS, INK, 0.075); shape(c, ell(zx + 0.06, zy + 0.09, 0.13), "#c9d6ff", null);
}
/** Schnarchblase bei (x, y) mit Radius s: ein Tropfen, der spitz am Nasenloch (nx, ny) sitzt */
function blase(c, x, y, s, nx, ny, dir) {
  const w = Math.atan2(ny - y, nx - x), am = q => [x + Math.cos(w + q) * s, y + Math.sin(w + q) * s], [ax, ay] = am(0.6), knick = [mix(x, nx, 0.72), mix(y, ny, 0.72) + 0.03];
  const tropfen = () => { c.arc(x, y, s, w + 0.6, w - 0.6 + TAU); c.quadraticCurveTo(...knick, nx, ny); c.quadraticCurveTo(...knick, ax, ay); c.closePath(); };
  linienLagen(c, tropfen, [0.24, "#fff"]); inside(c, tropfen, () => { shape(c, ell(x, y, s * 1.6), HAUT, null); shape(c, ell(x - dir * s * 0.1, y - s * 0.14, s * 0.8), "#b9e8ff", null); });
  linienLagen(c, tropfen, [0.085, INK]);
  linienLagen(c, () => c.arc(x, y, s * 0.72, dir > 0 ? 0.2 : TAU / 2 - 1.3, dir > 0 ? 1.3 : TAU / 2 - 0.2), [s * 0.13, "#ff9ed2"]);
  shape(c, ell(x - dir * s * 0.32, y - s * 0.38, s * 0.32, s * 0.2, -dir * 0.75), "#fff", null);
}
/** Großes Z, steigt beim Ausatmen über der Stirn auf; u = 0..1 */
function zett(c, u, s) {
  if (u <= 0 || u >= 1) return;
  bei(c, mix(0.42, -0.2, u) + 0.07 * Math.sin(u * 7), mix(-1.5, -2.3, u), 0.2 * Math.sin(u * 6), s * smooth(u * 6) * smooth((1 - u) * 6), () => linienLagen(c,
    () => { c.moveTo(-0.5, -0.6); c.lineTo(0.5, -0.6); c.lineTo(-0.5, 0.6); c.lineTo(0.5, 0.6); }, [1.05, "#fff"], [0.78, INK], [0.36, GELB]));
}
/** Zackenstern und davonfliegende Tropfen, s = Sekunden seit dem Knall */
function platzen(c, x, y, s) {
  const u = s / 0.36, z = Math.min(1, 0.55 + s * 7) * smooth((0.19 - s) / 0.07); if (u <= 0 || u >= 0.9) return;
  if (z > 0.2) {
    const zacken = star(x, y, 0.36 * z, 0.6 * z, 9);
    linienLagen(c, zacken, [0.24, "#fff"], [0.14, INK]); shape(c, zacken, GELB, null); shape(c, star(x, y, 0.2 * z, 0.35 * z, 9), "#fff", null);
  }
  for (let i = 0; i < 8; i++) {
    const w = i * TAU / 8 + 0.2, q = 0.36 + 0.24 * eo(u);
    bei(c, x + Math.cos(w) * q, y + Math.sin(w) * q + 0.45 * u * u, w, 1 - u ** 3,
      () => linienLagen(c, () => { c.moveTo(i % 2 ? -0.02 : -0.12, 0); c.lineTo(0.05, 0); }, [0.27, "#fff"], [0.18, INK], [0.1, HAUT]));
  }
}
/** Vogel von der Seite, schaut nach +x (dreh -1..1 wendet ihn), schlag = Stellung der Flügel -1..1 */
function vogel(c, x, y, s, dreh, neig, schlag) {
  bei(c, x, y, neig, dreh * s, () => {
    const schwanz = poly([[-0.7, 0], [-1.75, -0.35], [-1.6, 0.05], [-1.75, 0.38], [-0.7, 0.4]]), rumpf = ell(-0.1, 0.12, 0.95, 0.68),
      kopf = ell(0.62, -0.42, 0.66), schnabel = poly([[1.12, -0.78], [2.15, -0.28], [1.1, 0]]);
    linienLagen(c, () => { for (const teil of [schwanz, rumpf, kopf, schnabel]) { teil(c); c.closePath(); c.moveTo(0, 0); } }, [0.7, "#fff"], [0.4, INK]);
    shape(c, schwanz, "#ff9a26", null); shape(c, schnabel, "#ff6a1f", INK, 0.16); shape(c, rumpf, GELB, null); shape(c, kopf, GELB, null); shape(c, ell(0.1, 0.4, 0.55, 0.3), "#fff0b0", null);
    shape(c, ell(0.78, -0.52, 0.27, 0.3), "#fff", INK, 0.1); shape(c, ell(0.87, -0.5, 0.15, 0.18), INK, null);
    const fluegel = () => { c.moveTo(0.25, 0.1); c.quadraticCurveTo(-0.1, -0.75, -1.45, -0.72); c.quadraticCurveTo(-1.05, 0.35, 0.05, 0.4); c.closePath(); };
    bei(c, -0.15, -0.05, 0.35 - schlag * 0.85, 1, () => shape(c, fluegel, "#ff9a26", INK, 0.2));
  }, s);
}
/** Schlafendes Gesicht (zu) oder Riesenaugen mit Schreckmund (wach), über dem gezeichneten Kopf; blick = Pupillen nach oben */
function gesicht(c, zu, wach, atem, blick) {
  for (const x of [-0.15, 0.43]) {
    if (wach > 0.05) {
      shape(c, ell(x, -0.06, 0.24 + 0.05 * wach, 0.24 + 0.1 * wach), "#fff", INK, 0.075);
      shape(c, ell(x + 0.02, -0.06 - blick, 0.11), INK, null); shape(c, ell(x - 0.02, -0.1 - blick, 0.04), "#fff", null);
    } else if (zu > 0.3) linienLagen(c, () => { c.moveTo(x - 0.2, -0.07); c.quadraticCurveTo(x, 0.12, x + 0.2, -0.07); }, [0.13, INK]);
  }
  if (zu < 0.6 && wach < 0.05) return;
  const mund = wach > 0.05 ? ell(0.14, 0.42, 0.2, 0.1 + 0.16 * wach) : ell(0.1, 0.42, 0.17 + 0.03 * atem, 0.13 + 0.04 * atem);
  shape(c, mund, "#7a1f2b", null); inside(c, mund, () => shape(c, ell(0.12, 0.6, 0.16, 0.13), "#ff7a8a", null)); shape(c, mund, null, INK, 0.075);
}

export default (_c, p, r, k, _e, t, schuh) => {
  const s = k - KNALL, auf = smooth(k / 0.2) * smooth((2.2 - k) / 0.16), da = back(k / 0.22) * smooth((2.2 - k) / 0.09), abflug = smooth((k - 2) / 0.18);
  const zu = s < 0 ? smooth((k - 0.14) / 0.16) : 0, wach = s > 0 ? smooth(s / 0.04) * smooth((2.06 - k) / 0.08) : 0;
  const g = zeitkurve(k, PUMPEN), atem = g / 0.52 * (s < 0), schreck = huegel(s, 0, 0.34), land = huegel(s, 0.32, 0.46), last = huegel(s, 0.46, 0.6);
  // Er nickt nach vorn und atmet: beim Ausatmen wächst die Blase und er sinkt ein wenig ein
  const gr = mix(1, GR, auf), x = X * auf, breit = 1 + 0.03 * atem + 0.12 * land + 0.05 * last - 0.05 * schreck, lang = 2 - breit,
    rot = 0.1 * zu * (1 - 0.5 * atem), mitte = -0.17 * schreck - gr * lang;
  const [nx, ny] = [x + gr * (NASE[0] * Math.cos(rot) - NASE[1] * Math.sin(rot)), mitte + gr * (NASE[0] * Math.sin(rot) + NASE[1] * Math.cos(rot))];
  // Vogel: kommt von vorn oben, pickt in die Blase, flattert auf die Mütze und nimmt sie am Ende mit
  const an = smooth((k - 0.9) / 0.38), pick = smooth((s + 0.08) / 0.08), heim = smooth((s - 0.16) / 0.32), sitzt = heim > 0.97 && !abflug,
    vogelGr = 0.25 * smooth((k - 0.88) / 0.1) * smooth((2.12 - k) / 0.1);
  const vx = mix(mix(1.2, 1.12, an) - 0.06 * pick, x + 0.05, heim), vy = mix(mix(-2.2, -1.96, an) + 0.12 * pick, mitte - gr * lang * 1.32 - 0.14 - 0.2 * abflug, heim);
  // Der Zipfel hängt weit nach hinten heraus, beim Schreck fliegt er hoch
  const zx = -1.05 + 0.03 * Math.sin(k * 6), zy = -0.3 - 0.9 * schreck + 0.06 * atem;
  const kopf = c => {
    // Unter der Mütze verschwinden Kronen und Schleifen: frei bleibt das Gesicht und alles, was seitlich absteht oder herabhängt
    const frei = poly([[-1.7, 4], [-1.7, -1.6], [-1.02, -1.6], [-0.55, -1.05], [0.55, -1.05], [1.02, -1.6], [1.7, -1.6], [1.7, 4]]),
      zeig = () => figurKopf(c, p, 0, 0, 1, 0, p.dir, 1, { mood: k > 2.04 ? "happy" : "", blink: zu > 0.3, leer: zu > 0.3 || wach > 0.05, t });
    if (da > 0.8 && abflug < 0.1) inside(c, frei, zeig); else zeig();
    gesicht(c, zu, wach, atem, 0.13 * smooth((s - 0.36) / 0.1));
    if (da > 0.02) bei(c, 0, -0.5 * (1 - da) - 0.12 * schreck - 0.2 * abflug / gr, -0.1 * schreck, da, () => muetze(c, zx, zy));
  };
  const zeichne = c => {
    c.scale(p.dir, 1);
    shape(c, ell(x, 0.02, 0.9 - 0.2 * schreck, 0.09), "rgba(0,0,20,.28)", null);
    bei(c, x, mitte, rot, gr * breit, () => kopf(c), gr * lang);
    bei(c, x + mix(0.3, 0.32, auf), -0.17 * gr - 0.2 * schreck, -0.3 * schreck, p.dir * gr / r, () => schuh(c, 0, 0, r * 16 / 54, p.dir, 0), gr / r);
    if (s < 0) { for (const [ab, groesse] of ZETTS) zett(c, (k - ab) / 0.68, groesse); }
    if (s < 0 && g > 0.05) blase(c, mix(nx, PLATZ[0], g / 0.52), mix(ny, PLATZ[1], g / 0.52), g, nx, ny, p.dir);
    platzen(c, ...PLATZ, s);
    if (vogelGr > 0.01) vogel(c, vx, vy, vogelGr, mix(-1, 1, smooth((s - 0.2) / 0.12)), -0.95 * (1 - smooth(s / 0.15)), sitzt ? -0.45 : Math.sin(k * 34));
  };
  return { weg: true, back: c => amBoden(c, p, r, zeichne) };
};
