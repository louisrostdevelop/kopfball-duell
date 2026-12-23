// Crypto Bro: Föhnwelle, lila Verlaufsbrille, Goldkette mit Pfeil. Sein Gesicht ist der Börsenkurs: Die Linie in den Gläsern und der
// Anhänger zeigen nach oben oder unten, die Föhnwelle steigt und fällt mit. Erschrickt er, rutscht die Brille und die Augen schauen
// darüber; beim Super glühen die Gläser.
import { augenpaar, ballScheibe, box, brauen, clamp, flaeche, gedreht, INK, kern, linie, oval, poly, shape, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const FORM = "M0 -.95 Q.93 -.95 .93 -.1 Q.94 .4 .66 .7 Q.4 .97 .08 .97 Q-.3 .97 -.62 .74 Q-.96 .42 -.93 -.1 Q-.93 -.95 0 -.95 Z";
const HAAR = "M-.95 -.02 Q-1.16 -.62 -.8 -.94 Q-.5 -1.18 -.06 -1.12 Q.5 -1.16 .84 -.9 Q1.02 -.72 .94 -.46 Q.78 -.66 .5 -.62 Q.1 -.48 -.34 -.58 Q-.74 -.52 -.95 -.02 Z";
const WELLE = "M-.62 .12 Q-.5 -.3 -.08 -.36 Q.36 -.44 .66 -.2 Q.8 -.06 .98 -.12 Q.94 .14 .62 .16 Q.5 .16 .44 .1 Q.3 .3 0 .28 Q-.4 .34 -.62 .12 Z", WURZEL = [0.1, -1.08];
const KETTE = "M-.7 .74 Q0 1.34 .74 .74", GOLD = "#ffd43b", E = { x: 0.29, y: -0.12, rx: 0.2, ry: 0.23 };
const GLAS = s => svgPfad(s < 0 ? "M-.6 -.2 L-.05 -.2 Q-.02 .22 -.3 .23 Q-.62 .22 -.6 -.2 Z" : "M.05 -.2 L.56 -.2 Q.58 .22 .3 .23 Q.02 .22 .05 -.2 Z");
const TIEF = "#2a2350", LILA = "#8b4cf0", RAUF = "#4dff9e", RUNTER = "#ff5a7a", GLUT = "#ff3b4e", BRAUE = { x: 0.31, y: -0.36, l: 0.26, h: 0.11, col: "#b8892b" };

/** Eigene Lage aus der Miene: kurs −1 (Absturz) bis 1, rutsch: Brille hängt tiefer, kipp: sie hängt schräg, glut: Laserblick, welle: Drehung der Föhnwelle */
function lage(M) {
  const traurig = clamp(-M.lidT / 0.6, 0, 1), kampf = clamp((M.lidT - 0.1) / 0.6, 0, 1), pfosten = clamp(-M.s * M.o * 1.2 - 0.2, 0, 1), gespannt = clamp((M.pup - 1) * 7, 0, 1);
  return {
    kurs: clamp(0.25 + M.bogen + gespannt * 0.4 + M.atem * 0.25 + kampf * 0.35 + M.kneif * 0.65 - M.tropfen * 0.95 - M.striche * 0.75 - M.wirbel * 0.25 - traurig * 1.45 - pfosten * 1.25, -1.2, 1.25),
    rutsch: clamp(M.tropfen * 0.5 + M.striche * 1.05 + pfosten + traurig * 0.15 + M.wirbel * 0.9, 0, 1.1), kipp: pfosten - M.wirbel, glut: Math.max(kampf, M.kneif * 0.75),
    welle: M.tropfen * 0.12 + traurig * 0.36 + pfosten * 0.16 + M.atem * 0.06 + M.wirbel * 0.22 - gespannt * 0.1 - M.bogen * 0.26 - kampf * 0.16 - M.striche * 0.34 - M.kneif * 0.08,
  };
}
/** Kurslinie im Glas: läuft langsam durch, beim Blinzeln liegt sie flach */
function kurslinie(K, kurs, s) {
  const p = new Path2D(), lauf = K.ruhig ? 0 : K.t * 0.9, zack = 0.07 * (1 - K.M.oben) * (1 - Math.min(1, Math.abs(kurs)) * 0.4);
  for (let i = 0; i <= 5; i++) {
    const u = i / 2.5 - 1, h = Math.sin((i + Math.floor(lauf * 2.5) + s) * 2.4) * zack;
    p.lineTo(s * 0.31 + u * 0.19, -kurs * u * 0.12 + h);
  }
  return p;
}

export default {
  kopf: {
    form: FORM,
    mienen: {
      ruhe: { oben: 0, s: 0.5, schief: 0.7, w: 0.95 },
      gespannt: { schief: 0.4 },
      jubel: { z: 1, w: 1.55, o: 0.85, hoch: 0.4 },
      traurig: { traene: 0, w: 1.1, oben: 0 },
      pfosten: { hoch: 0.2 },
      kampf: { w: 1.5, o: 0.72, schief: 0.3 },
      schreck: { hoch: 0.6 },
    },
    augen: E, mund: { y: 0.52, b: 0.28, h: 0.42, unten: 0.84 }, braue: BRAUE,
    umriss: () => [svgPfad(HAAR), [svgPfad(KETTE), 0.11]],
    vorn(K) {
      const { c, w } = K, k = svgPfad(KETTE);
      linie(c, k, 0.11 + w * 1.5); linie(c, k, 0.11, "#f2b01e"); if (!K.klein) linie(c, svgPfad(K.li < 0 ? "M-.62 .79 Q-.4 .95 -.18 1" : "M.66 .79 Q.44 .95 .22 1"), 0.05, "#fff3a8");
      teil(K, svgPfad(HAAR), K.C.hair, 1, 0.13);
      if (!K.klein) for (const d of ["M-.78 -.66 Q-.58 -.84 -.3 -.84", "M-.7 -.5 Q-.5 -.7 -.16 -.7"]) linie(c, svgPfad(d), 0.05, "#fff0b4");
    },
    bewegt(K) {
      const { c } = K, L = lage(K.M), zeit = K.ruhig ? 0 : K.t, wo = new DOMMatrix().translate(...WURZEL).rotate((L.welle + Math.sin(zeit * 2.6) * 0.025) * 57.3), an = new DOMMatrix().translate(0.05 + Math.sin(zeit * 2.2) * 0.02, 1.08);
      const welle = new Path2D(), muenze = new Path2D(); welle.addPath(svgPfad(WELLE), wo); muenze.addPath(oval(0, 0, 0.18), an);
      return { rand: [welle, muenze], malen() {
        teil(K, welle, K.C.hair, 1, 0.12);
        if (!K.klein) { c.save(); c.transform(wo.a, wo.b, wo.c, wo.d, wo.e, wo.f); linie(c, svgPfad("M-.42 0 Q-.1 -.24 .3 -.2 Q.48 -.18 .62 -.06"), 0.055, "#fff0b4"); c.restore(); }
        // Anhänger: der Pfeil dreht sich mit dem Kurs
        teil(K, muenze, GOLD, 0.9, 0.05); c.save(); c.translate(an.e, an.f); c.rotate(Math.min(1, Math.max(0, 0.4 - L.kurs)) * Math.PI);
        linie(c, svgPfad("M0 .09 L0 -.08 M-.08 0 L0 -.09 L.08 0"), K.w * 0.8, "#9a5200"); c.restore();
      } };
    },
    gesicht: {
      augen(K) {
        const { c, M, w, gx } = K, L = lage(M), frei = L.rutsch > 0.25, farbe = L.kurs > 0.55 ? RAUF : L.kurs < -0.4 ? RUNTER : K.C.acc;
        if (frei) augenpaar(K, E, K.C);
        c.save(); c.translate(gx, -0.05 + L.rutsch * 0.24 - M.hoch * 0.02); c.rotate(L.kipp * 0.13);
        for (const s of [-1, 1]) {
          const p = GLAS(s), g = c.createLinearGradient(0, -0.2, 0, 0.23); g.addColorStop(0, L.glut > 0.5 ? "#a3123a" : TIEF); g.addColorStop(1, L.glut > 0.5 ? "#ff7a4a" : LILA);
          flaeche(c, p, g);
          if (L.glut > 0.5) { flaeche(c, oval(s * 0.31, 0, 0.13, 0.1), "#ffd0a0"); flaeche(c, oval(s * 0.31, 0, 0.075, 0.055), "#fff"); }
          else linie(c, kurslinie(K, L.kurs, s), K.klein ? 0.085 : 0.06, farbe);
          if (!K.klein) linie(c, svgPfad(`M${s * 0.31 + K.li * 0.17} -.1 L${s * 0.31 + K.li * 0.1} -.13`), 0.05, "rgba(255,255,255,.75)");
          linie(c, p, w);
        }
        linie(c, svgPfad("M-.66 -.2 L.62 -.2 M-.66 -.2 L-1 -.14"), w * 1.5);
        if (L.glut > 0.85) { // Laserblick: läuft vor dem Kopf aus
          const l = 0.75 + (K.ruhig ? 0 : Math.sin(K.t * 9) * 0.05), strahl = svgPfad("M.4 -.08 L1 -.045 L1 .045 L.4 .08 Z"); c.translate(0.02, 0); c.scale(l * 2, 1);
          flaeche(c, strahl, GLUT); flaeche(c, svgPfad("M.4 -.035 L.96 -.018 L.96 .018 L.4 .035 Z"), "#fff");
        }
        c.restore();
      },
      brauen(K) { const { c, M } = K; c.save(); c.translate(0, M.oben * 0.05 - (lage(M).rutsch > 0.25 ? 0.05 : 0)); brauen(K, BRAUE); c.restore(); },
    },
    nase({ c, w, gx, M }) { if (lage(M).rutsch < 0.4) linie(c, svgPfad(`M${(gx - 0.03).toFixed(2)} .27 Q${(gx + 0.1).toFixed(2)} .33 ${gx.toFixed(2)} .37`), w * 0.75); },
  },
  // Kryptoball: Kerzen steigen grün, stürzen rot
  spur(c, o) {
    stuecke(c, o.B, 3, (p, k, z) => { const h = 16 + z * 20; c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(p.x, p.y - h - 11); c.lineTo(p.x, p.y + h + 11); c.stroke(); shape(c, box(p.x - 10, p.y - h, 20, h * 2, 3), p.auf ? "#2fd17c" : "#ff3d6e", INK, 4); });
    if (o.an) { const auf = o.b.fxP !== 1; gedreht(c, o.x + (auf ? 44 : -44) * o.dir, o.y + (auf ? -38 : -44), auf ? 0 : Math.PI, () => shape(c, poly([[0, -22], [19, 2], [8, 2], [8, 20], [-8, 20], [-8, 2], [-19, 2]]), auf ? "#2fd17c" : "#ff3d6e", INK, 5)); }
    kern(c, o, "#ffe3bd");
  },
  // Der Ball ist eine Münze mit Pfeil nach oben
  kleid(c, r, b) {
    c.rotate(b.a || 0); ballScheibe(c, r, "#fff3a0", "#f7931a");
    c.strokeStyle = "#a35a00"; c.beginPath(); c.arc(0, 0, r * 0.68, 0, TAU); c.moveTo(0, r * 0.4); c.lineTo(0, -r * 0.42); c.moveTo(-r * 0.25, -r * 0.12); c.lineTo(0, -r * 0.42); c.lineTo(r * 0.25, -r * 0.12); c.stroke();
  },
};
