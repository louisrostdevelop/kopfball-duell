// Sternengitarre: rockt im Takt, springt ab und landet mit einem Blitz als Schlussakkord.
// Maße in Kopfradien um die Kopfmitte im Stand, +x = Blickrichtung; Gitarre: Hals nach +x
import { HR, INK, TAU, aufkleber, back, bei, blit, box, clamp, ell, fuellen, huegel, inside, layer, linienLagen, mix, poly, smooth, star } from "../../zeichnen.js";

const TAKT = 9.6, SPRUNG = 1.32, LANDUNG = 1.7, STERN = 0.92;   // TAKT: ein Schlag je halbe Welle, also etwa drei je Sekunde
const PINK = "#ff2f7d", GELB = "#ffd23e", CYAN = "#4fe3ff", HALS = "#8a63ff";
/** Stern mit runden Zacken um (-0.3, 0), eine Zacke zeigt zum Hals */
const stern = radius => c => {
  const ecke = j => { const w = j / 10 * TAU, m = j % 2 ? radius * 0.56 : radius; return [Math.cos(w) * m - 0.3, Math.sin(w) * m]; };
  c.moveTo(...ecke(-0.999)); for (let j = 0; j < 10; j++) c.arcTo(...ecke(j), ...ecke(j + 1), radius * (j % 2 ? 0.1 : 0.13)); c.closePath();
};
const korpus = stern(STERN), hals = box(0.1, -0.18, 1.42, 0.36, 0.02);
const kopfstueck = poly([[1.44, -0.17], [1.62, -0.38], [2.06, -0.24], [1.86, 0], [2.06, 0.24], [1.62, 0.38], [1.44, 0.17]]);
const form = (c, pfad, farbe, lw = 0) => { c.beginPath(); pfad(c); fuellen(c, farbe, lw); };

const HAND = [-0.3, -0.3, 0.3, 0.3];
/** Teil einmal malen und aufkopieren; g = größter Maßstab beim Zeichnen, scharf bis zum Riesenkopf */
const vorgezeichnet = (c, name, ort, malen, g = 1) => blit(c, layer("gitarre-" + name, ...ort, malen, HR * 1.5 * g));
/** Hand mit drei Fingern nach oben zu den Saiten */
function hand(c) {
  aufkleber(c, [[box(-0.21, -0.2, 0.42, 0.4, 0.16), "#fff"]], 0.065, 0);
  linienLagen(c, q => { for (const x of [-0.07, 0.07]) { q.moveTo(x, -0.17); q.lineTo(x, 0.03); } }, [0.05, INK]);
}
/** Gitarre ohne Saiten und Hände */
function instrument(c) {
  aufkleber(c, [[hals, HALS], [kopfstueck, GELB], [korpus, PINK]], 0.075, 3);
  inside(c, korpus, () => {   // Schattenkante unten rechts, gelber Stern, Glanz
    c.fillStyle = "#c4145f"; c.beginPath(); c.rect(-2, -2, 4, 4); c.save(); c.translate(-0.05, -0.12); korpus(c); c.restore(); c.fill("evenodd");
    form(c, stern(0.56), GELB); form(c, ell(-0.08, -0.6, 0.05, 0.13, 0.3), "#ffb3d0");
  });
  linienLagen(c, korpus, [0.075, INK]); form(c, hals, HALS, 0.075);
  c.fillStyle = "#c9b5ff"; c.fillRect(0.14, -0.14, 1.3, 0.06);
  c.fillStyle = GELB; for (const x of [0.52, 0.82, 1.12]) c.fillRect(x, -0.14, 0.07, 0.28);
  form(c, box(-0.36, -0.21, 0.15, 0.42, 0.05), "#2a3566", 0.05); form(c, box(-0.8, -0.2, 0.15, 0.4, 0.05), "#fff", 0.05);
}
/** schwung = Schwingen der Saiten 0..1, schlag = Lage der Schlaghand -1..1, griff = Ort der Greifhand am Hals */
function gitarre(c, k, schwung, schlag, griff) {
  vorgezeichnet(c, "instrument", [-1.45, -1.1, 2.3, 1.1], instrument);
  linienLagen(c, q => {   // zwei Saiten als stehende Welle
    for (const v of [-1, 1]) for (let i = 0; i <= 8; i++) {
      const u = i / 8, y = v * 0.075 + Math.sin(u * Math.PI) * Math.sin(k * 52 + v * 1.2) * 0.07 * schwung;
      if (i) q.lineTo(mix(-0.72, 1.5, u), y); else q.moveTo(-0.72, y);
    }
  }, [0.08, INK], [0.045, "#fff"]);
  bei(c, griff, 0.04, 0, 1.25, () => vorgezeichnet(c, "hand", HAND, hand));
  bei(c, -0.12 - schlag * 0.05, 0.2 + schlag * 0.24, -0.35 + schlag * 0.3, 0.8, () => vorgezeichnet(c, "hand", HAND, hand));
}
const ACHTEL = [poly([[0.06, 0.5], [0.06, -0.95], [0.34, -0.95], [0.82, -0.45], [0.72, -0.05], [0.34, -0.42], [0.34, 0.5]]),
  ell(-0.02, 0.55, 0.42, 0.32, -0.3)];
const DOPPEL = [poly([[-0.42, 0.55], [-0.42, -0.72], [0.75, -0.95], [0.75, 0.35], [0.51, 0.35], [0.51, -0.42], [-0.18, -0.29], [-0.18, 0.55]]),
  ell(-0.46, 0.58, 0.36, 0.28, -0.3), ell(0.47, 0.4, 0.36, 0.28, -0.3)];
const NOTEN = [[DOPPEL, GELB, 1.12, -1.32], [ACHTEL, CYAN, 0.75, -1.5], [DOPPEL, "#ff7fb0", 1.12, -1.15]];
/** Auf jeden Schlag steigt eine Note vom Kopfstück auf, jede in ihre Richtung */
function noten(c, k) {
  for (const [j, [teile, farbe, x, y]] of NOTEN.entries()) {
    const u = (k - 0.14 - j * Math.PI / TAKT) / 0.6, v = 1 - (1 - u) ** 2; if (u <= 0 || u >= 1) continue;
    bei(c, mix(1.05, x, v), mix(-0.65, y, v), Math.sin(u * 9 + j) * 0.25, 0.37 * back(u * 5) * smooth((1 - u) * 5),
      () => vorgezeichnet(c, "note" + j, [-1.2, -1.3, 1.2, 1.3], q => aufkleber(q, teile.map(pfad => [pfad, farbe]), 0.17, 3), 0.4));
  }
}
/** Singender Mund über dem gezeichneten, auf = Höhe */
function mund(c, auf) {
  const lippen = q => { q.moveTo(-0.33, 0); q.quadraticCurveTo(0, -0.09, 0.33, 0); q.bezierCurveTo(0.34, auf * 1.3, -0.34, auf * 1.3, -0.33, 0); };
  inside(c, lippen, () => {
    c.fillStyle = "#7a1f2b"; c.fillRect(-1, -1, 2, 2); form(c, ell(0, auf * 1.02, 0.22, 0.17), "#ff6b7d");
    c.fillStyle = "#fff"; c.fillRect(-0.4, -0.1, 0.8, 0.17);
  });
  linienLagen(c, lippen, [0.065, INK]);
}
const BLITZ = poly([[0.1, -1.05], [-0.56, 0.16], [-0.1, 0.16], [-0.3, 1.02], [0.6, -0.32], [0.14, -0.32], [0.44, -1.05]]);
/** Blitz links und rechts über der Figur, davor kurz ein Sternkranz hinter ihr; s = Sekunden nach der Landung */
function blitze(c, s, da) {
  for (const v of [-1, 1]) {
    bei(c, 0.08 + v * 0.93, -1.2, v * 0.1 + Math.sin(s * 13) * 0.05, 0.74 * back(s / 0.1) * da, () => {
      aufkleber(c, [[BLITZ, GELB]], 0.13); c.scale(0.45, 0.5); form(c, BLITZ, "#fff8c4");
    });
  }
}
function kranz(c, s) {
  const u = s / 0.2; if (u <= 0 || u >= 1) return;
  c.globalAlpha *= 1 - u ** 6; aufkleber(c, [[star(0, 0, mix(0.9, 1.05, u), mix(1.1, 1.5, u), 11), "#fff3a8"]], 0.07, 0);
}
/** Staub der Landung, zieht nach außen; u 0..1 */
function staub(c, u) {
  for (const v of [-1, 1]) {
    aufkleber(c, [[0.92, 1.3, 0.2], [1.14, 1.38, 0.13]].map(([x, y, g]) => [ell(v * (x + u * 0.2), y - u * 0.12, g * (1 - u)), "#f3e6cf"]), 0.05);
  }
}

export default (_c, p, r, k, e) => {
  const spielt = smooth(k / 0.15) * (1 - smooth((k - 1.12) / 0.12)), welle = Math.sin(k * TAKT) * spielt, nick = Math.abs(welle);
  const s = k - LANDUNG, gelandet = s >= 0, stoss = gelandet ? Math.exp(-s * 9) : 0, da = clamp((2.2 - k) * 7, 0, 1);
  const flug = clamp((k - SPRUNG) / (LANDUNG - SPRUNG), 0, 1), luft = flug > 0 && flug < 1, hoch = 4 * flug * (1 - flug);
  const hocke = smooth((k - 1.12) / 0.2) * (1 - smooth(s / 0.2)), duckt = huegel(k, 1.14, 1.4), sprung = -0.95 * hoch;
  // Spielpose: Korpus unter dem Kinn; im Sprung (riss) schräg über den Kopf gerissen; zur Landung (schluss) steil vor die Brust
  const riss = smooth((k - 1.26) / 0.16), schluss = smooth((s + 0.12) / 0.12), pose = (spiel, oben, ende) => mix(mix(spiel, oben, riss), ende, schluss);
  const dx = -pose(0.17, -0.1, 0.12) * e + welle * 0.06, dy = luft ? sprung : (-0.7 + nick * 0.16) * e * (1 - hocke);
  const x = pose(-0.4, -0.2, 0.2), y = pose(0.62 - nick * 0.06 + 0.5 * (1 - smooth(k / 0.2)), -0.68, 0.42) + sprung + stoss * 0.1;
  const schlag = gelandet ? 0.8 : luft ? mix(-1.2, 0.8, smooth((s + 0.1) / 0.1)) : Math.sin(k * TAKT * 2) * e;
  const schwung = gelandet ? 1.2 * Math.exp(-s * 3) : 0.35 + 0.65 * nick;
  return {
    dx: p.dir * dx * r, dy: dy * r, rot: p.dir * (welle * 0.17 - pose(0.06, 0.32, 0.1) * e), feet: luft, sc: 1 - 0.18 * e, mood: k > 0.1 ? "happy" : "",
    sx: 1 + duckt * 0.1 + stoss * 0.17 - nick * 0.03, sy: 1 - duckt * 0.18 - stoss * 0.3 + hoch * 0.06 + nick * 0.05,
    back: c => {
      if (luft) form(c, ell(p.x, p.y + r * 1.5, r * (0.8 - hoch * 0.35), r * 0.1), "rgba(10,18,48,.35)");
      bei(c, p.x + p.dir * 0.1 * r, p.y, 0, r, () => kranz(c, s));
    },
    face: c => { if (e > 0.6) bei(c, p.x + p.dir * 0.14 * r, p.y + 0.24 * r, 0, r, () => mund(c, 0.34 + 0.14 * nick + 0.12 * riss)); },
    front: c => {
      c.translate(p.x - p.dir * dx * r, p.y - dy * r); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round";
      if (gelandet && s < 0.3) staub(c, s / 0.34);
      if (gelandet) blitze(c, s, da);
      bei(c, x, y, pose(-0.55 + welle * 0.13, -0.45, -1.02 + stoss * 0.2), mix(0.82, 0.86, riss) * back(k / 0.26) * da,
        () => gitarre(c, k, schwung, schlag, 1 + 0.14 * welle));
      noten(c, k);
    },
  };
};
