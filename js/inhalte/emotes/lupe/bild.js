// Lupe: Das Riesenauge sucht einen Marienkäfer, der landet riesig im Glas und krabbelt ihm am Ende auf die Nase.
// Maße in Kopfradien um die Kopfmitte, +x = Blickrichtung
import { HR, INK, aufkleber, back, bei, blit, box, circ, clamp, ell, fuellen, huegel, inside, layer, linienLagen, mix, smooth, zeitkurve } from "../../zeichnen.js";

// Käfer landet, hebt ab, sitzt auf der Nase; Radius des Glases, Neigung des Griffs
const FUND = 0.92, AB = 1.42, NASE = 1.64, GLAS = 0.5, GRIFF = 1.35;
const punkt = (c, x, y, radius, farbe, lw = 0) => { circ(c, x, y, radius); fuellen(c, farbe, lw); };

/** Riesenauge, füllt das Glas: Blick bx, by je -1..1, weite = Größe der Pupille */
function riesenauge(c, bx, by, weite) {
  const x = bx * 0.22, y = by * 0.22;
  punkt(c, 0, 0, GLAS, "#cfe6f7"); punkt(c, -0.035, -0.045, 0.47, "#fff");
  punkt(c, x, y, 0.28, "#1487e6"); punkt(c, x + 0.02, y + 0.035, 0.21, "#4cc4ff"); linienLagen(c, ell(x, y, 0.28), [0.06, INK]);
  punkt(c, x, y, weite, INK); punkt(c, x - 0.085, y - 0.1, 0.075, "#fff"); punkt(c, x + 0.08, y + 0.09, 0.035, "#fff");
}
/** Ring, Griff und Hand, Mitte des Glases bei 0/0 */
function fassung(c) {
  c.rotate(GRIFF);
  aufkleber(c, [[box(0.56, -0.09, 0.26, 0.18, 0.03), "#d98a12"], [box(0.74, -0.14, 0.92, 0.28, 0.14), "#e8443a"], [ell(0, 0, 0.66), "#ffc62e"]], 0.075, 3.4);
  linienLagen(c, q => { q.moveTo(0.88, 0.06); q.lineTo(1.0, 0.06); q.moveTo(1.48, 0.06); q.lineTo(1.54, 0.06); }, [0.05, "#ff9a86"]);
  aufkleber(c, [[box(1.0, -0.22, 0.4, 0.44, 0.17), "#fff"]], 0.065, 0);
  linienLagen(c, q => { for (const x of [1.13, 1.26]) { q.moveTo(x, -0.2); q.lineTo(x, 0.02); } }, [0.05, INK]);
}
/** Lupe; inhalt zeichnet ins Glas */
function lupe(c, r, inhalt) {
  blit(c, layer("lupe-fassung", -0.85, -0.85, 0.85, 1.85, fassung, HR * 1.5));   // scharf bis zum Riesenkopf
  inside(c, ell(0, 0, GLAS), () => { punkt(c, 0, 0, GLAS, "#9ddaf8"); punkt(c, 0.05, 0.06, 0.4, "#c6ecfe"); inhalt(); });
  linienLagen(c, q => q.arc(0, 0, 0.39, 3.25, 4.35), [0.11, "#fff"]);
  linienLagen(c, ell(0, 0, GLAS), [0.06, INK]); linienLagen(c, q => q.arc(0, 0, 0.58, 3.3, 4.7), [0.055, "#fff2b8"]);
}
/** Käfer von oben, Kopf nach -y, halbe Länge 1; flug 0..1 öffnet die Flügel und zieht die Beine ein, rand = weißer Rand */
function kaefer(c, flug, k, rand) {
  const zappel = Math.sin(k * 16) * 0.08, beine = q => {
    for (const v of [-1, 1]) {
      if (flug < 0.5) for (const y of [-0.15, 0.25, 0.62]) { q.moveTo(v * 0.5, y); q.lineTo(v, y + (y - 0.2) * 0.45 + zappel * v); }
      q.moveTo(v * 0.2, -0.8); q.lineTo(v * 0.4, -1.22 + zappel * 0.4);
    }
  };
  const fluegel = flug < 0.05 ? [] : [-1, 1].map(v => { const a = v * (1.15 + 0.3 * Math.sin(k * 40)) * flug;
    return [ell(Math.sin(a) * 1.05, -0.05 + Math.cos(a) * 0.6, 0.48, 0.9, -a), "#d6f3ff"]; });
  const teile = [...fluegel, [ell(0, -0.58, 0.48), "#2a3566"], [ell(0, 0.2, 0.8, 0.76), "#ff3b3b"]];
  if (rand) for (const [pfad] of [[beine], ...teile]) linienLagen(c, pfad, [0.46, "#fff"]);
  linienLagen(c, beine, [0.2, INK]); aufkleber(c, teile, 0.13, 0);
  c.beginPath(); ell(-0.42, -0.16, 0.2, 0.1, -0.7)(c); fuellen(c, "#ff9d8c", 0);
  linienLagen(c, q => { q.moveTo(0, -0.5); q.lineTo(0, 0.92); }, [0.11, INK]);
  for (const v of [-1, 1]) {
    punkt(c, v * 0.36, 0.08, 0.17, INK); punkt(c, v * 0.34, 0.56, 0.15, INK);
    punkt(c, v * 0.27, -0.72, 0.28, "#fff", 0.08); punkt(c, v * 0.21, -0.72, 0.13, INK);
  }
}
/** Gesicht ab dem Fund: Staunen mit offenem Mund, dann (nase 0..1) Schielen auf die Nase mit breitem Grinsen; gross = Aufploppen */
function gesicht(c, nase, gross) {
  const mitte = mix(-0.12, 0.14, nase), y = mix(-0.08, -0.27, nase);
  for (const v of [-1, 1]) {
    const x = mitte + v * mix(0.28, 0.42, nase), px = x + mix(0.09, -v * 0.1, nase), py = y + mix(-0.05, 0.11, nase);
    c.beginPath(); ell(x, y, 0.25, 0.3 * gross)(c); fuellen(c, "#fff", 0.06);
    punkt(c, px, py, mix(0.09, 0.11, nase), INK); punkt(c, px - 0.035, py - 0.04, 0.035, "#fff");
    linienLagen(c, q => { q.moveTo(x - 0.17, y - 0.43 + v * 0.03); q.quadraticCurveTo(x, y - 0.52, x + 0.17, y - 0.43 - v * 0.03); }, [0.1, INK]);
  }
  const mundX = mix(-0.08, 0.14, nase), breit = mix(0.25, 0.42, nase), oben = mix(0.32, 0.5, nase), tief = mix(0.44, 0.3, nase) * gross;
  const rund = nase > 0.5 ? 0 : 0.14, unten = oben + tief * 1.2;
  const mund = q => {
    q.moveTo(mundX - breit, oben + rund); q.bezierCurveTo(mundX - breit, oben - rund * 0.6, mundX + breit, oben - rund * 0.6, mundX + breit, oben + rund);
    q.bezierCurveTo(mundX + breit * 0.95, unten, mundX - breit * 0.95, unten, mundX - breit, oben + rund); q.closePath();
  };
  inside(c, mund, () => {
    c.fillStyle = "#7a1f2b"; c.fillRect(-1, 0, 2, 1); c.beginPath(); ell(mundX, oben + tief, breit * 0.7, 0.13)(c); fuellen(c, "#ff6b7d", 0);
    if (nase > 0.5) { c.fillStyle = "#fff"; c.fillRect(-1, oben - 0.05, 2, 0.11); }
  });
  linienLagen(c, mund, [0.065, INK]);
}
/** Kurze Schreckstriche über dem Glas; u 0..1 */
function schreck(c, u) {
  if (u <= 0 || u >= 0.85) return;
  const innen = 0.92 + u * 0.1, aussen = innen + 0.22 * (1 - u);
  const striche = q => {
    for (const w of [-1.95, -1.4, -0.85]) { q.moveTo(Math.cos(w) * innen, Math.sin(w) * innen); q.lineTo(Math.cos(w) * aussen, Math.sin(w) * aussen); }
  };
  linienLagen(c, striche, [0.24 - u * 0.1, "#fff"], [0.1 - u * 0.04, INK]);
}

export default (_c, p, r, k, e) => {
  const da = k >= FUND, stoss = da ? Math.exp(-(k - FUND) * 7) : 0, nase = smooth((k - AB) / (NASE - AB)), aus = clamp((2.2 - k) * 8, 0, 1);
  const dreh = zeitkurve(k, [[0.18, 0], [0.3, 0.1], [0.45, 0.1], [0.58, -0.12], [0.7, -0.1], [0.88, 0.04], [1.1, 0]]) * e - stoss * 0.16;
  // Die Lupe hebt sich vors Auge, rückt beim Fund nach oben (das zweite Auge schaut hervor) und senkt sich zum Schluss klein vor die Figur
  const heben = smooth(k / 0.24), fund = smooth((k - FUND + 0.05) / 0.12), weg = smooth((k - AB) / 0.2);
  const glasX = mix(mix(1.05, 0.78, heben), 1.12, weg), glasY = mix(mix(0.1, -0.12, heben) - 0.24 * fund, 0.36, weg);
  const glasS = back(k / 0.26) * (1 + 0.06 * fund - 0.5 * weg) * aus;
  // Der Käfer kommt im Bogen frei über den Haaren ins Glas und hüpft von dort auf die Nase
  const ort = z => {
    const w = Math.PI * (0.84 - 0.8 * smooth((z - 0.24) / 0.6)), n = smooth((z - FUND + 0.16) / 0.16);
    return [mix(0.05 + Math.cos(w) * 0.92, glasX, n), mix(-0.68 - Math.sin(w) * 0.92 + Math.sin(z * 17) * 0.05, glasY, n)];
  };
  const [ox, oy] = ort(Math.min(k, FUND)), [nx, ny] = ort(k + 0.03), x = mix(ox, 0.14, nase), y = mix(oy, 0.13, nase) - huegel(nase) * 0.45;
  const folgt = smooth((k - 0.5) / 0.14), weit = Math.hypot(x - glasX, y - glasY) || 1;
  const suche = zeitkurve(k, [[0.18, 0], [0.3, 1], [0.42, 1], [0.54, -1]]);
  const inhalt = c => {
    if (!da) riesenauge(c, mix(suche, (x - glasX) / weit, folgt), (y - glasY) / weit * folgt, mix(0.16, 0.08, smooth((k - 0.72) / 0.1)));
    else if (k < AB) bei(c, 0, 0.09, Math.sin(k * 11) * 0.1, mix(0.26, 0.4, back((k - FUND) / 0.16)), () => kaefer(c, 0, k, false));
  };
  return {
    dy: -0.16 * r * e, rot: p.dir * dreh, dx: Math.sin(k * 48) * stoss * r * 0.07, sy: 1 + stoss * 0.1, blink: k > 0.12 && k < 2.14, leer: da && k < 2.14,
    face: c => { if (da && k < 2.14) bei(c, p.x, p.y, 0, p.dir * r, () => gesicht(c, nase, back((k - FUND) / 0.12)), r); },
    front: c => {
      c.translate(p.x, p.y + r); c.scale(p.dir * r, r); c.rotate(dreh); c.translate(0, -1); c.lineJoin = c.lineCap = "round";
      bei(c, glasX, glasY, 0, glasS, () => { lupe(c, r, () => inhalt(c)); schreck(c, (k - FUND) / 0.4); });
      if (!da) for (let z = 0.27; z < k - 0.09; z += 0.05) if (z > k - 0.34) punkt(c, ...ort(z), 0.05, "#fff", 0.045);   // gepunktete Flugspur
      if (k > 0.24 && (!da || k >= AB)) {
        const kurs = da ? Math.sin(k * 11) * 0.1 : Math.atan2(nx - x, y - ny) * (1 - smooth((k - FUND + 0.14) / 0.12));
        bei(c, x, y, kurs, mix(0.4, 0.27, nase) * back((k - 0.24) / 0.16) * aus, () => kaefer(c, da ? huegel(nase) : 1, k, nase < 0.9));
      }
    },
  };
};
