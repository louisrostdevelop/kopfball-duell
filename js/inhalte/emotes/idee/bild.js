// Idee: grübelt mit dem Finger am Kinn, um den Kopf ploppt eine Glühbirne auf, Licht an, der Zeigefinger schnellt hoch
import { INK, aufkleber, back, bei, blit, box, clamp, figurKopf, fuellen, huegel, inside, layer, linienLagen, poly, zeitkurve } from "../../zeichnen.js";

const PLOPP = 0.3, AN = 0.54, WEG = 2.04;       // Birne erscheint, Licht geht an, Birne schrumpft wieder
// Birne in Kopfradien, Boden bei y = 1: Glas um (0, GLAS_Y), darunter tailliert, ab SOCKEL_Y der Schraubsockel
const GLAS_Y = -0.1, GLAS_R = 0.84, SOCKEL_Y = 0.46, KOPF_R = 0.52;
const glas = c => {
  c.moveTo(-0.33, SOCKEL_Y + 0.05); c.bezierCurveTo(-0.33, 0.3, -GLAS_R, 0.3, -GLAS_R, GLAS_Y);
  c.ellipse(0, GLAS_Y, GLAS_R, GLAS_R, 0, Math.PI, 0);
  c.bezierCurveTo(GLAS_R, 0.3, 0.33, 0.3, 0.33, SOCKEL_Y + 0.05); c.closePath();
};
const SOCKEL = [[poly([[-0.24, 0.88], [0.24, 0.88], [0.13, 0.98], [-0.13, 0.98]]), "#4b5675"], [box(-0.43, SOCKEL_Y, 0.86, 0.45, 0.07), INK]];
const WINDUNGEN = [0, 1, 2].map(i => SOCKEL_Y + 0.02 + i * 0.15);
const FARBEN = { an: ["#fff6a8", "#ffd91f", "#ffb400"], aus: ["#f4f7fa", "#dfe6ee", "#b4c0d0"] };

const ebene = (name, malen) => layer(`idee-${name}`, -1.1, -1.2, 1.1, 1.2, malen, 80);
/** Hinter dem Kopf: weißer Rand, Sockel und gefülltes Glas; zustand = "an" oder "aus" */
const birneHinten = zustand => ebene(zustand, c => {
  linienLagen(c, q => { glas(q); SOCKEL.forEach(([teil]) => teil(q)); }, [0.28, "#fff"]);
  aufkleber(c, SOCKEL, 0.075, 0);
  for (const y of WINDUNGEN) {
    c.beginPath(); box(-0.42, y, 0.84, 0.11, 0.05)(c); fuellen(c, "#e6ebf5", 0); c.beginPath(); box(0.12, y, 0.3, 0.11, 0.05)(c); fuellen(c, "#a3b0ca", 0);
  }
  const verlauf = c.createRadialGradient(0, GLAS_Y, 0.4, 0, GLAS_Y, 0.95); FARBEN[zustand].forEach((farbe, i) => verlauf.addColorStop(i / 2, farbe));
  c.beginPath(); glas(c); fuellen(c, verlauf, 0);
});
/** Vor dem Kopf: Kontur und Glanz des Glases */
const birneVorn = () => ebene("vorn", c => {
  linienLagen(c, glas, [0.09, INK]);
  linienLagen(c, q => q.arc(0, GLAS_Y, GLAS_R * 0.8, Math.PI * 1.08, Math.PI * 1.32), [0.11, "#fff"]);
});

/** Kurze, dicke Strahlen um das Glas, unten auf der Seite d bleibt Platz für die Hand; auf = 0..1 herausgeschossen, u = Sekunden seit dem Licht */
function strahlen(c, d, auf, u) {
  if (auf < 0.1) return;
  linienLagen(c, q => {
    for (let i = -3; i <= 2; i++) {
      const winkel = d * (i * 0.46 - 0.04), innen = 0.7 + 0.33 * auf, aussen = innen + (0.13 + 0.03 * Math.sin(u * 9 + i * Math.PI)) * auf;
      q.moveTo(Math.sin(winkel) * innen, GLAS_Y - Math.cos(winkel) * innen); q.lineTo(Math.sin(winkel) * aussen, GLAS_Y - Math.cos(winkel) * aussen);
    }
  }, [0.36 * auf, "#fff"], [0.28 * auf, INK], [0.15 * auf, "#ffd91f"]);
}
/** Handschuh mit erhobenem Zeigefinger, Zeigefinger links, Mitte der Faust bei (0, 0) */
const zeigehand = () => layer("idee-hand", -0.5, -0.8, 0.5, 0.6, c => {
  const finger = [[-0.3, -0.68, 0.23, 0.7], [-0.09, -0.22, 0.16, 0.3], [0.05, -0.2, 0.16, 0.3], [0.19, -0.15, 0.16, 0.26]]
    .map(([x, y, breit, lang]) => [box(x, y, breit, lang, 0.08), "#fff"]);
  aufkleber(c, [[box(-0.2, 0.22, 0.44, 0.19, 0.06), "#ff4f4f"], [box(-0.3, -0.12, 0.64, 0.4, 0.15), "#fff"], ...finger], 0.06, 3.4);
  c.beginPath(); box(-0.265, -0.05, 0.57, 0.28, 0.1)(c); fuellen(c, "#fff", 0);
  aufkleber(c, [[box(-0.27, 0.0, 0.42, 0.16, 0.08), "#fff"]], 0.05, 0);
}, 100);
/** Plopp: kurze Striche fliegen vom Sockel weg, q = 0..1 */
function ploppStriche(c, q) {
  if (q <= 0 || q >= 1) return;
  linienLagen(c, z => {
    for (const [seite, y] of [[-1, 0.35], [-1, 0.8], [1, 0.35], [1, 0.8]]) {
      z.moveTo(seite * (0.72 + 0.3 * q), y); z.lineTo(seite * (0.95 + 0.2 * q), y + (y - 0.6) * 0.2);
    }
  }, [0.26, "#fff"], [0.18, INK], [0.08, "#ffe14a"]);
}

export default (_c, p, r, k, e, t, schuh) => {
  const d = p.dir, u = k - AN, licht = u > 0, weg = k > 0.03 && k < 2.17, schluss = clamp((WEG - k) * 9, 0, 1);
  const huepfer = licht ? Math.abs(Math.sin(u * 7)) * 0.05 * schluss : 0, wackeln = licht ? Math.sin(u * 7) * 0.05 * schluss : 0;
  const nachfedern = licht ? 0.15 * Math.exp(-u * 7) * Math.cos(u * 26) : -0.07 * huegel(k, AN - 0.12, AN + 0.02);
  const birne = back((k - PLOPP) / 0.14) * clamp((2.13 - k) * 11, 0, 1), inBirne = birne > 0.75;
  const kopfR = zeitkurve(k, [[0, 1], [0.12, 0.84], [PLOPP - 0.06, 0.84], [PLOPP + 0.06, KOPF_R], [WEG, KOPF_R], [2.16, 1]]);
  const kopfY = birne > 0.02 ? 1 + (GLAS_Y + 0.05 - 1) * clamp(birne, 0, 1) - kopfR * (1 - clamp(birne, 0, 1)) : 1 - kopfR;
  const mood = licht ? "happy" : "", blick = { mood, t, ...(!licht && { look: -Math.PI / 2 + d * 0.55 }) };
  const kopf = c => figurKopf(c, p, 0, kopfY, kopfR, licht ? 0 : d * (Math.sin(k * 9) * 0.05 - 0.08), 1, 1, blick);
  /** Alles, was im Takt der Birne federt */
  const zeichneBirne = c => {
    bei(c, 0, 0, 0, birne * (1 - nachfedern * 0.3), () => {
      c.translate(0, -1); if (licht) strahlen(c, d, back((u - 0.03) / 0.14) * schluss, u);
      blit(c, birneHinten(licht ? "an" : "aus"));
      if (inBirne) inside(c, glas, () => { kopf(c); if (licht && u < 0.05) { c.fillStyle = "#fff"; c.fillRect(-1, -1, 2, 2); } });
      blit(c, birneVorn());
    }, birne * (1 + nachfedern));
  };
  return {
    weg, mood, sc: kopfR,
    front: c => {
      if (!weg) return;
      c.translate(p.x, p.y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      if (birne > 0.02) bei(c, 0, 1 - huepfer, wackeln, 1, () => zeichneBirne(c));
      if (!inBirne) kopf(c);
      ploppStriche(c, (k - PLOPP - 0.05) / 0.16);
      const amKinn = back((k - 0.03) / 0.1) * clamp((PLOPP - k) * 14, 0, 1), hoch = back((u + 0.02) / 0.16) * schluss;
      if (amKinn > 0.05) bei(c, d * 0.5, 0.9 + Math.sin(k * 24) * 0.03, 0, d * amKinn * 0.95, () => blit(c, zeigehand()), amKinn * 0.95);
      if (hoch > 0.05) bei(c, d * 1.14, 1.1 - 0.56 * hoch - huepfer, d * 0.1, d * hoch * 1.18, () => blit(c, zeigehand()), hoch * 1.18);
      c.scale(1 / r, 1 / r); if (birne < 0.3) schuh(c, -d * 0.1 * r, 1.25 * r, r * 0.296, d, 0);
    },
  };
};
