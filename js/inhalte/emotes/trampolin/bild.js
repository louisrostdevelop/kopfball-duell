// Drei Sprünge, klein, mittel, riesig mit Salto. Nach der Landung wippt das Tuch nach und aus den Wimpeln schießt Konfetti.
// Maße in Kopfradien: Boden = 0, +x = Blickrichtung
import { INK, TAU, amBoden, back, bei, box, clamp, ell, eo, figurKopf, huegel, inside, linienLagen, mix, shape, smooth, star } from "../../zeichnen.js";

const RAND = "#ff4f9a", TUCH = "#3a43a8", GELB = "#ffd23f", GRUEN = "#5ee08a", FEDER = "#fff0a8", NAHT = "#8f98f5";
const H = 0.56, W = 1.32, TIEFE = 0.26, MULDE = 0.42, GR = 0.78;   // Tuch: Höhe, halbe Breite, Tiefe, größte Mulde; Größe der Figur
const SPRUENGE = [[0.2, 0.44, 0.42], [0.56, 0.92, 1.1], [1.06, 1.72, 2.35]], LANDUNG = SPRUENGE[2][1];   // Absprung, Landung, Höhe (Salto: 1,5 Köpfe)
// Konfetti je Wimpel: Richtung nach innen, Steighöhe, Drehung
const KONFETTI = [[0.02, 1.1, 1], [0.2, 1.4, -2], [0.36, 0.95, 3], [0.55, 1.25, -1], [0.1, 0.8, 2], [0.28, 1.3, -3]];

/** Lage zur Zeit k: hoch = Höhe über dem Tuch, druck = Figur sitzt 0..1 tief im Tuch, tuch = Mulde (+) oder Nachschwingen, sprung = Nummer, u = Fortschritt */
function lage(k) {
  for (const [i, [ab, an, h]] of SPRUENGE.entries()) {
    const u = (k - ab) / (an - ab), n = k - ab, vorher = i ? SPRUENGE[i - 1][1] : 0.08;
    if (u >= 0 && u < 1) {
      const nachschwingen = -(0.4 + 0.15 * i) * Math.exp(-n * 7) * Math.sin(n * 26);
      return { hoch: h * (1 - Math.abs(2 * u - 1) ** (i === 2 ? 2.8 : 2)), druck: 0, tuch: nachschwingen, sprung: i, u };
    }
    if (k >= vorher && k < ab) { const q = huegel(k, vorher, ab) ** 0.8 * (0.6 + 0.2 * i); return { hoch: 0, druck: q, tuch: q, sprung: -1, u: 0 }; }
  }
  const l = k - LANDUNG, q = l > 0 ? 1.45 * Math.exp(-l * 6) * Math.sin(l * 24) : 0;
  return { hoch: Math.max(0, -q * 0.3), druck: Math.max(0, q), tuch: q, sprung: -1, u: 0 };
}
const ring = (w, h, a = 0, b = TAU, y = 0) => c => c.ellipse(0, y - H, w, h, 0, a, b);

/** Wimpel am Rand, weht zur Mitte hin; s = Seite, hoch = Zug nach unten, solange die Figur oben ist */
function wimpel(c, s, wehen, hoch) {
  linienLagen(c, () => { c.moveTo(0, 0); c.lineTo(0, -0.62); }, [0.24, "#fff"], [0.15, INK], [0.06, "#fff"]);
  const tuch = () => {
    c.moveTo(0, -0.66); c.quadraticCurveTo(-s * 0.2, -0.64 + 0.14 * wehen, -s * 0.42, -0.5 + 0.09 * hoch - 0.14 * wehen);
    c.quadraticCurveTo(-s * 0.2, -0.4 + 0.1 * wehen, 0, -0.33); c.closePath();
  };
  linienLagen(c, tuch, [0.2, "#fff"]); shape(c, tuch, s > 0 ? GELB : GRUEN, INK, 0.06);
}
function trampolinHinten(c, q, hoch, k) {
  shape(c, ell(0, 0.02, W, 0.1), "rgba(0,0,20,.28)", null);
  for (const [x, y] of [[-0.6, -0.1], [0.6, -0.1], [-1.06, 0], [1.06, 0]]) {
    linienLagen(c, () => { c.moveTo(x, 0.12 - H); c.lineTo(x * 1.08, y - 0.05); }, [0.34, "#fff"], [0.23, INK], [0.11, "#dbe4f7"]);
  }
  linienLagen(c, ring(W, TIEFE), [0.36, "#fff"]); shape(c, ring(W, TIEFE), INK, null);
  const innen = 0.72 - 0.08 * Math.max(0, q), tief = q * MULDE;
  linienLagen(c, () => { for (let i = 0; i < 14; i++) {
    const a = (i + 0.5) / 14 * TAU, x = Math.cos(a) * W, y = Math.sin(a) * TIEFE;
    c.moveTo(x, y - H); c.lineTo(x * innen, y * innen - H + tief * 0.4);
  } }, [0.08, FEDER]);
  shape(c, ring(W * innen, TIEFE * innen, 0, TAU, tief * 0.4), TUCH, INK, 0.05);
  if (q < 0.35) shape(c, star(0, tief * 0.8 - H, 0.2, 0.42, 5, -Math.PI / 2, 0.36), GELB, null);
  linienLagen(c, ring(W, TIEFE, Math.PI, TAU), [0.22, INK], [0.11, RAND]);
  const wehen = Math.sin(k * 19) * (0.35 + 0.65 * smooth((k - LANDUNG) / 0.08));
  for (const s of [-1, 1]) bei(c, s * (W - 0.06), -0.05 - H, -s * 0.14 * q, 1, () => wimpel(c, s, wehen * s, hoch));
}
/** Vordere Randhälfte, darunter das gespannte Tuch, wenn die Figur darin sitzt */
function trampolinVorn(c, q) {
  const kante = x => TIEFE * Math.sqrt(1 - (x / W) ** 2) - H, boden = TIEFE * 0.5 - H + q * MULDE + 0.05;
  if (q > 0.24) {
    const bauch = () => {
      c.moveTo(-1.17, 0.1 - H); c.lineTo(-0.45, boden - 0.1); c.quadraticCurveTo(0, boden + 0.1, 0.45, boden - 0.1); c.lineTo(1.17, 0.1 - H); c.closePath();
    };
    const unterRand = () => { c.moveTo(-W, -H); c.ellipse(0, -H, W, TIEFE, 0, Math.PI, 0, true); c.lineTo(3, 1); c.lineTo(-3, 1); c.closePath(); };
    inside(c, unterRand, () => shape(c, bauch, TUCH, INK, 0.075));
    linienLagen(c, () => { for (const x of [-0.84, -0.42, 0, 0.42, 0.84]) { c.moveTo(x, kante(x) + 0.1); c.lineTo(x * 0.42, boden - 0.08); } }, [0.05, NAHT]);
  }
  linienLagen(c, ring(W, TIEFE, 0, Math.PI), [0.22, INK], [0.11, RAND]); linienLagen(c, ring(W, TIEFE, 1.95, 2.6, -0.02), [0.04, "rgba(255,255,255,.9)"]);
}
function auge(c, x, offen) {
  shape(c, ell(x, -0.08, 0.24, 0.3 * offen), "#fff", INK, 0.075);
  shape(c, ell(x + 0.03, -0.08, 0.13, 0.13 * offen), INK, null); shape(c, ell(x - 0.02, -0.14, 0.05, 0.05 * offen), "#fff", null);
}
function lachen(c, h) {
  const mund = () => { c.moveTo(-0.28, 0.27); c.quadraticCurveTo(0.14, 0.35, 0.56, 0.27); c.bezierCurveTo(0.54, 0.27 + h, -0.26, 0.27 + h, -0.28, 0.27); };
  shape(c, mund, "#7a1f2b", null);
  inside(c, mund, () => { shape(c, ell(0.14, 0.3 + h * 0.75, 0.26, 0.2), "#ff7a8a", null); shape(c, box(-0.3, 0.2, 0.9, 0.2, 0), "#fff", null); });
  shape(c, mund, null, INK, 0.08);
}
/** Schweif auf der Drehbahn: beginnt beim Winkel a, läuft um laenge (Bogenmaß) nach hinten spitz aus */
function schweif(c, a, radius, laenge, farbe) {
  shape(c, () => { for (const s of [1, -1]) for (let i = 0; i <= 12; i++) {
    const u = s > 0 ? i / 12 : 1 - i / 12, q = radius + s * 0.13 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.2));
    c.lineTo(Math.cos(a - laenge * u) * q, Math.sin(a - laenge * u) * q);
  } }, farbe, null);
}
function konfetti(c, l) {
  const u = l / 0.44; if (u <= 0 || u >= 1) return;
  for (const s of [-1, 1]) KONFETTI.forEach(([innen, h, dreh], i) => {
    const farbe = [GELB, RAND, GRUEN, "#5ad1ff"][(i + (s > 0 ? 2 : 0)) % 4], x = s * (W - innen * eo(u)), y = -1.15 - h * eo(u * 1.6) + 1.5 * u ** 3;
    bei(c, x, y, dreh * (1 + 3 * u), smooth(u * 12) * smooth((1 - u) * 5), () => shape(c, box(-0.13, -0.08, 0.26, 0.16, 0.03), farbe, INK, 0.045));
  });
}

export default (_c, p, r, k, _e, t, schuh) => {
  const auf = smooth(k / 0.1) * smooth((2.2 - k) / 0.12), da = back(k / 0.16), versenkt = 1.4 * smooth((k - 2.05) / 0.13);
  const { hoch, druck, tuch, sprung, u } = lage(k), l = k - LANDUNG, salto = sprung === 2, luft = sprung < 0 ? 0 : huegel(u);
  const dreh = salto ? smooth((u - 0.2) / 0.62) : 0, schwung = salto ? huegel(u, 0.2, 0.82) : 0, stolz = smooth(l / 0.1) * auf;
  // Stauchen am Anfang und Ende verdeckt den Wechsel der Größe; im Absprung streckt sich der Kopf
  const stauch = Math.max(0.26 * druck, 0.15 * huegel(k, 0, 0.12), 0.15 * huegel(k, 2.05, 2.2));
  const streck = salto ? 0.22 * smooth(1 - u / 0.2) * smooth(u * 14) : 0.1 * luft, gr = mix(1, GR, auf);
  const breit = 1 + stauch - 0.6 * streck, lang = 1 - stauch + streck, mitte = -(H + 0.02) * auf - hoch + druck * MULDE * 0.9 - gr * (lang + 0.1 * auf);
  const mundweit = salto ? 0.5 : Math.max((0.35 + 0.2 * sprung) * smooth(luft * 1.5), 0.45 * stolz),
    augen = salto ? smooth((0.2 - u) * 9) : Math.max(smooth(luft * 1.5) * (sprung === 1), smooth((l - 0.1) / 0.08) * auf);
  const figur = c => bei(c, 0, mitte, TAU * dreh - 0.12 * stolz, gr * breit, () => {
    if (schwung > 0.1) for (const [i, a] of [0.9, 3, 5.1].entries()) {
      schweif(c, a, 1.45 + 0.1 * (i % 2), 1.5 * schwung, i ? "rgba(255,255,255,.75)" : "rgba(255,226,110,.9)");
    }
    figurKopf(c, p, 0, 0, 1, 0, p.dir, 1, { mood: "happy", t });
    if (augen > 0.5) for (const x of [-0.17, 0.45]) auge(c, x, augen);
    if (mundweit > 0.05) lachen(c, mundweit);
    bei(c, 0.3 + 0.4 * druck + 0.25 * stolz, 0.78 + 0.22 * auf * (1 - druck) + 0.2 * luft - 0.12 * stolz, -0.25 * schwung - 0.3 * stolz + 0.3 * luft * !salto,
      p.dir / r, () => schuh(c, 0, 0, r * 16 / 54, p.dir, 0), 1 / r);
  }, gr * lang);
  const zeichne = c => {
    c.scale(p.dir, 1);
    const geruest = fn => { if (da > 0.02) inside(c, box(-2, -3, 4, 3.14, 0), () => bei(c, 0, versenkt, 0, da, fn)); }, fliegt = hoch > 0.12 || versenkt > 0;
    geruest(() => trampolinHinten(c, tuch, clamp(hoch, 0, 1), k)); if (!fliegt) figur(c);
    geruest(() => trampolinVorn(c, tuch)); if (fliegt) figur(c);
    konfetti(c, l);
  };
  return { weg: true, back: c => amBoden(c, p, r, zeichne) };
};
