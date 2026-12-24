// Tortenkatapult: Die Torte klatscht auf den Gegner, er lacht sofort aus der Sahne heraus und schleckt sich den Mund,
// stopft sich alles auf einmal hinein, kaut, schluckt und hickst ein Sahnewölkchen. Ein angebissenes Stück und Krümel bleiben liegen.
import {
  ENDE, G, GOAL_W, INK, TAU, W, abstand, back, bei, blit, bogen, box, clamp, drawHead, einmal, ell, eo, feder, feld, form, inside, layer, lin, linX, linie, mix,
  poly, rand, rng, rohr, schatten, shape, smooth, staub, strich, welt,
} from "../../zeichnen.js";

// Abschuss, Torte fliegt, steht über ihm, stürzt; Platsch (Tortenbild bis HAPPS); Maul auf, volle Backen, Schluck, Hicks
const AB = 0.2, LOS = 0.24, OBEN = 0.33, FALL = 0.36, PLATSCH = 0.43, HAPPS = 0.88, SATT = 1.05, SCHLUCK = 1.28, HICKS = 1.38;
const ROSA = "#ff86bd", CREME = "#fff0cc", MINT = "#aef0db", SCHOKO = "#7a3d22", TEIG = "#ffcf6b", GELB = "#ffe14d", HOLZ = "#d08a48";
const MUND = "#8c1f3a", ZUNGE = "#ff6f91", LEER = "rgba(0,0,0,0)";
const BUNT = [GELB, "#35d6ff", ROSA, "#5fd6b4", "#fff"], L = 5, KOPF = 82;   // L Kontur, KOPF Radius in der Torte

// --- Backstube ---
const kreise = l => c => { for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
/** Sahne: Kreise mit gemeinsamer Kontur */
function sahne(c, l, lw = L) {
  shape(c, kreise(l), null, INK, lw * 2); c.fillStyle = "#aab8ea"; c.fill();
  inside(c, kreise(l), () => shape(c, kreise(l.map(([x, y, r]) => [x - r * 0.14, y - r * 0.27, r])), "#fff", null));
}
/** Stockwerk: Oberkante y, halbe Breite w; Guss mit Nasen, unten Sahnetupfen */
function stock(c, y, w, h, teig, guss) {
  const e = w * 0.13, r = rng(w), n = Math.round(w / 15), b = 2 * w / n;
  const leib = q => { q.moveTo(-w, y); q.lineTo(-w, y + h); q.ellipse(0, y + h, w, e, 0, Math.PI, 0, true); q.lineTo(w, y); q.closePath(); };
  const decke = q => {
    q.moveTo(-w - 3, y);
    for (let i = 0; i < n; i++) {
      const x = i * b - w, u = y + e * 0.9 * bogen((i + 0.5) / n) + (i % 2 ? 4 : h * 0.26);
      q.lineTo(x, u); q.quadraticCurveTo(x + b / 2, u + 20, x + b, u);
    }
    q.lineTo(w + 3, y); q.ellipse(0, y, w + 3, e, 0, 0, Math.PI, true); q.closePath();
  };
  shape(c, leib, teig, INK, L + 1); shape(c, decke, guss, INK, L);
  inside(c, q => { leib(q); decke(q); }, () => {
    c.fillStyle = linX(c, -w, w, [[0, "rgba(255,255,255,.4)"], [0.3, "rgba(130,30,100,0)"], [1, "rgba(130,30,100,.4)"]]);
    c.fillRect(-w, y - e, 2 * w, h + 2 * e);
  });
  for (let i = 0; i < w / 7; i++) bei(c, r(-w * 0.86, w * 0.86), y + e * 0.4 + r(0, 12), r(0, 3), 1, () => shape(c, box(-7, -3, 14, 6, 3), BUNT[i % 5], null));
  for (let i = 0, z = Math.round(w / 13.5); i < z; i++) {
    const u = (i + 0.5) / z * 2 - 1, v = y + h + e * Math.sqrt(1 - u * u);
    sahne(c, [[u * w, v, 13], [u * w, v - 10, 8]], 4);
  }
}
const stueck = (c, x, y, w, col, g = 1.2) => bei(c, x, y, w, g, () => {
  shape(c, poly([[-23, 14], [24, 13], [18, -16], [-19, -14]]), TEIG, INK, L);
  shape(c, poly([[-22, -4], [21, -6], [18, -18], [-19, -16]]), col, INK, 4);
});
const kirsche = (c, x, y) => bei(c, x, y, 0, 1, () => blit(c, layer("torte-kirsche", -36, -64, 40, 34, k => {
  rohr(k, linie([2, -18], [6, -44, 22, -50]), 5, "#4fae3a");
  shape(k, ell(0, 0, 27, 25), "#ff3048", INK, L); k.beginPath(); k.arc(-2, 0, 16, 3.4, 4.5); strich(k, 6, "#ffc3cb");
})));
/** Boden bei 0, weißer Rand gegen den Torblitz */
const torte = c => blit(c, layer("torte-ganz", -190, -345, 190, 40, k => {
  shape(k, q => { for (const [w, y] of [[152, -96], [106, -172], [64, -236], [22, -296]]) q.rect(-w, y, 2 * w, 6 - y); }, null, "#fff", 34);
  stock(k, -92, 150, 82, CREME, ROSA); stock(k, -168, 104, 74, MINT, SCHOKO); stock(k, -232, 62, 62, CREME, ROSA);
  sahne(k, [[-14, -242, 15], [14, -242, 15], [0, -252, 15]], 4); kirsche(k, 0, -276);
}));
/** Nach dem Platsch: gestaucht, mit Sahnekragen */
const rest = c => blit(c, layer("torte-rest", -250, -160, 250, 34, k => {
  stueck(k, -172, -4, -0.2, SCHOKO); stueck(k, 174, -2, 0.3, BUNT[3]);
  bei(k, 0, 4, 0, 1.05, () => stock(k, -92, 150, 82, CREME, ROSA), 0.74); bei(k, 0, -62, 0, 1.08, () => stock(k, -76, 104, 74, MINT, SCHOKO), 0.72);
  sahne(k, Array.from({ length: 9 }, (_, i) => [28 * i - 112, -95 - (i - 4) ** 2, 16 + i % 2 * 4]));
  stueck(k, -128, -72, -0.3, ROSA); stueck(k, 131, -74, 0.4, SCHOKO);
}));
/** Standbild: vorn ist ein Stück herausgebissen */
const biss = c => blit(c, layer("torte-biss", -250, -160, 250, 34, k => {
  const zahn = [[20, -170], [4, -100, 52, -92], [44, -44, 92, -56], [112, -22, 175, -60]];
  inside(k, form(...zahn, [250, -60], [250, 34], [-250, 34], [-250, -160]), () => rest(k));
  k.globalCompositeOperation = "source-atop"; shape(k, linie(...zahn), null, TEIG, 36); shape(k, linie(...zahn), null, INK, 12);
}));
/** Was übrig bleibt: angebissenes Stück, Klecks und Krümel zu beiden Seiten */
const uebrig = c => blit(c, layer("torte-uebrig", -190, -110, 200, 34, k => {
  const zahn = [[-74, -120], [-84, -60, -62, -50], [-88, -34, -70, -18], [-86, 4, -66, 40]];
  inside(k, form(...zahn, [-200, 40], [-200, -120]), () => bei(k, -122, 0, 0, 1, () => { stock(k, -62, 58, 56, CREME, ROSA); sahne(k, [[-22, -70, 15], [6, -72, 16]], 4); }));
  k.globalCompositeOperation = "source-atop"; shape(k, linie(...zahn), null, TEIG, 26); shape(k, linie(...zahn), null, INK, 10); k.globalCompositeOperation = "source-over";
  sahne(k, [[96, 8, 16], [122, 2, 20], [148, 9, 15]], 4); stueck(k, 128, -22, 0.25, SCHOKO, 1.35);
  for (const [x, y, g, w, col] of [[-52, 18, 9, 0.3, TEIG], [-30, 8, 6, 1, ROSA], [36, 18, 8, 0.7, SCHOKO], [62, 6, 10, 0.2, TEIG], [84, 22, 7, 1.2, ROSA], [172, 20, 8, 0.5, TEIG]])
    shape(k, poly([[x - g, y + g * w * 0.5], [x - g * 0.2, y - g], [x + g, y - g * 0.3], [x + g * 0.4, y + g * 0.8]]), col, INK, 3.5);
}));
/** Platsch: Fächer aus sieben Spritzern, vor jedem fliegt ein Tropfen */
const berg = c => blit(c, layer("torte-berg", -330, -380, 330, 40, k => sahne(k, Array.from({ length: 7 }, (_, i) => {
  const w = -Math.PI * (0.06 + i * 0.147), lang = [250, 215, 262, 225, 268, 205, 255][i];
  return [46, 41, 35, 28, 21, 14, 0, 17].map((r, n) => [Math.cos(w) * lang * (0.3 + n * 0.12), Math.sin(w) * lang * (0.3 + n * 0.12) - 50, r]);
}).flat().filter(q => q[2]), 6)));

// --- Gesicht: Radius 100 um 0,0; d = Blickrichtung ---
const kopfRaum = (c, p, r, fn) => bei(c, p.x, p.y, 0, r / 100, fn);
const glubsch = (c, x0, wx, wy, g) => {
  for (const x of [x0 - 27, x0 + 27]) { shape(c, ell(x, -4, 25 * g, 29 * g), "#fff", INK, 8); shape(c, ell(x + wx * 11, -4 + wy * 14, 12), INK, null); }
};
const tuff = c => blit(c, layer("torte-tuff", -90, -70, 90, 40, k =>
  sahne(k, [[-46, 4, 21], [-16, 9, 23], [18, 9, 23], [48, 4, 20], [-26, -14, 22], [22, -14, 22], [0, -26, 23]])));
/** Haut vom echten Kopf, 20-fach: die Stelle 62 vor und 4 über der Mitte. Annahme: Dort hat kein Kopf Brille, Bart oder Haar */
const haut = (k, id) => inside(k, ell(0, 0, 51), () =>
  bei(k, 1240, -80, 0, 20, () => drawHead(k, id, 0, 0, 100, { dir: 1, mood: "happy", t: 0 })));
const maske = (k, verlauf) => {
  verlauf.addColorStop(0, LEER); verlauf.addColorStop(1, INK);
  k.globalCompositeOperation = "destination-in"; k.fillStyle = verlauf; k.fillRect(-66, -66, 132, 132);
};
/** Weicher Fleck über dem gezeichneten Mund */
const mundWeg = id => layer("torte-mund" + id, -66, -66, 66, 66, k => { haut(k, id); maske(k, k.createRadialGradient(0, 0, 51, 0, 0, 36)); });
/** Rechte Backe */
const backe = id => layer("torte-backe" + id, -66, -66, 66, 66, k => {
  haut(k, id); maske(k, k.createLinearGradient(-48, 0, -20, 0));
  k.globalCompositeOperation = "source-over";
  shape(k, ell(0, 0, 50), lin(k, -10, 50, [[0, "rgba(110,30,50,0)"], [1, "rgba(110,30,50,.3)"]]), null);
  shape(k, q => q.arc(0, 0, 47, -1.9, 1.8), null, linX(k, -20, 0, [[0, LEER], [1, INK]]), 7); shape(k, ell(10, 8, 22, 14), "rgba(255,90,115,.3)", null);
  k.globalCompositeOperation = "destination-over"; shape(k, q => q.arc(0, 0, 50, -0.9, 1.8), null, "#fff", 24);
});
/** Volle Backen: der Bissen wandert mit kau (-1 bis 1) von einer zur anderen; voll = wie voll */
function backen(c, id, d, voll, kau) {
  const x = d * 8 + 14 * kau;
  bei(c, d * 12, 54, 0, 1.1, () => blit(c, mundWeg(id)), 0.76);
  for (const f of [-1, 1]) {
    const dick = (0.46 + 0.5 * voll) * (1 + 0.27 * f * kau);
    bei(c, d * 8 + f * (24 + 38 * voll), 46 - 12 * f * kau, 0, f * dick, () => blit(c, backe(id)), dick);
  }
  shape(c, linie([x - 19, 62 + 7 * kau], [x, 76, x + 19, 62 - 7 * kau]), null, INK, 9);
  sahne(c, [[d * 50, 32, 9], [d * 61, 27, 12]], 4);
}
function maul(c, x, y, b, h) { shape(c, ell(x, y, b, h), MUND, INK, 7); shape(c, ell(x, y + h * 0.6, b * 0.6, h * 0.25), ZUNGE, null); }
/** Zunge schleckt hin und her */
function schleck(c, d, t) {
  const h = 30 * smooth((t - 0.56) / 0.07) * (1 - smooth((t - 0.8) / 0.06)), x = d * 14 + 26 * Math.sin((t - 0.56) * 24);
  if (h > 2) inside(c, box(-90, 56, 180, 60, 0), () => shape(c, ell(x, 56, 16, h), ZUNGE, INK, 7));
}

// --- Gegner und Schütze ---
// Felder der Szene: erX, ichX Gegner und Schütze, torteX Torte, wagenX Wagen (null: kein Platz), alles als Abstand zur Torlinie in
// Weltmaßen; wurf = Richtung des Wurfs im Feld, ruht = „Weniger Bewegung“.
// erX, ichX, torteX folgen je Bild den rutschenden Spielern (opfer, lacher); back sieht sie ein Bild später
/** Platz der Torte: über den Schuhen des Gegners, etwas weg vom Schützen und in die nahe Kamera hinein */
function torteOrt(s) {
  const zuNah = Math.max(0, 215 * s.ende + 55 - Math.abs(s.erX - s.ichX)), ziel = clamp(s.erX + (s.erX < s.ichX ? -zuNah : zuNah), 120, 1060);
  return s.erX + clamp(ziel - s.erX, -120 * s.ende, 120 * s.ende);
}
/** Kopfmitte: beim Happs rutscht er auf seinen Platz zurück */
const kopfX = s => (s.ruht ? s.torteX : mix(s.torteX, s.erX, smooth((s.t - HAPPS) / 0.13)));
/** Wie hoch der Kopf aus der Torte ragt; nach dem Happs plumpst er herunter */
const ragt = s => (s.ruht ? 1 : back((s.t - PLATSCH) / 0.13) * (1 - smooth((s.t - HAPPS - 0.09) / 0.08)));
/** Standbild erst halb eingeblendet: noch die echten Spieler */
const blass = s => s.ruht && s.deck < 0.5;

/** Er sieht die Torte kommen und ist vor dem Platsch am Boden */
function schreck(p, r, s, d) {
  const w = smooth((s.t - 0.12) / 0.1);
  return {
    dir: d, mood: "sad", rot: -d * 0.14 * w, feet: true, dy: Math.max(0, G - p.y - r * 1.16) * smooth((s.t - 0.1) / 0.24),
    face: c => w > 0.02 && kopfRaum(c, p, r, () => {
      glubsch(c, d * 14, d * 0.6 * (1 - smooth((s.t - LOS) / 0.1)), -0.9, 0.8 + 0.35 * w); maul(c, d * 14, 58, 20 * w, 26 * w);
    }),
  };
}
function opfer(p, r, k, e, s) {
  const t = s.t, d = -s.wurf * s.dir;
  s.erX = abstand(s, p.x); s.torteX = torteOrt(s);
  if (blass(s)) return null;
  if (t < PLATSCH) return schreck(p, r, s, d);
  const offen = back((t - HAPPS + 0.07) / 0.09) * (1 - smooth((t - SATT + 0.02) / 0.03)), voll = back((t - SATT + 0.01) / 0.08) * (1 - smooth((t - SCHLUCK) / 0.05));
  const kau = Math.sin((t - SATT) * 27), hicks = bogen((t - HICKS) / 0.13), klein = smooth((t - HICKS - 0.07) / 0.1);
  // Beim Schluck wird er schmal, beim Hicks hüpft er und schrumpft auf seine Größe
  const sc = mix(KOPF * s.gr / r, 1, klein) * (1 + 0.07 * voll + 0.03 * voll * Math.abs(kau) - 0.12 * bogen((t - SCHLUCK) / 0.1));
  const hoch = 98 * ragt(s) + 14 * (1 - klein) + 46 * hicks + voll * 9 * Math.abs(kau);
  return {
    dir: d, mood: "happy", feet: true, sc, rot: Math.sin(t * 13) * 0.05 + voll * 0.09 * kau - d * 0.22 * hicks,
    dx: (kopfX(s) - s.erX) * s.dir, dy: (G - p.y - r) * (1 - klein) - hoch * s.gr,
    face: c => kopfRaum(c, p, r, () => {
      schleck(c, d, t);
      if (offen > 0.05) maul(c, d * 14, 50, 26 + 46 * offen, 6 + 46 * offen);
      if (voll > 0.3) backen(c, s.gegner, d, voll, kau);
      if (hicks > 0.1) { glubsch(c, d * 14, d * 0.3, -0.3, 0.75 + 0.35 * hicks); maul(c, d * 14, 56, 19 * hicks, 22 * hicks); }
      const u = (t - HICKS - 0.02) / 0.15;   // Sahnewölkchen
      if (u > 0 && u < 1) bei(c, d * (60 + 130 * eo(u)), 50 - 55 * u, d * u, 0.35 + 0.5 * bogen(u), () => tuff(c));
      bei(c, 0, -88, 0, 1, () => { tuff(c); bei(c, 0, -30 - 85 * hicks, voll * 0.4 * kau + 0.3 * feder(t - PLATSCH, 5, 26), 1, () => kirsche(c, 0, -22)); });
    }),
  };
}
/** Der Schütze stampft den Abschuss ein, hopst, hinter der Torte höher, und springt beim Hicks mit */
function lacher(p, r, k, e, s) {
  s.ichX = abstand(s, p.x); if (blass(s)) return null;
  const hinten = smooth((s.t - LOS) / 0.08) * smooth((SATT - s.t) / 0.08) * clamp(3.5 - Math.abs(s.torteX - s.ichX) / 65 / s.ende, 0, 1);
  return { mood: "happy", feet: true, dy: -70 * bogen(s.t / AB) - 60 * hinten - (10 + 70 * hinten) * Math.abs(Math.sin(s.t * 17)) - 40 * bogen((s.t - HICKS - 0.02) / 0.14) };
}

// --- Katapult ---
const winkel = t => (t < AB ? 3.48 - 0.42 * smooth((t - 0.07) / 0.12) : mix(3.06, 5.13, back((t - AB) / 0.14)));
const ROLL = 260;   // so weit rollt der Wagen im Torblitz herein
const wagenOrt = (s, t) => s.wagenX / s.gr - s.wurf * ROLL * (1 - eo(t / 0.12));
function katapult(c, s) {
  const da = s.ruht ? 1 : 1 - smooth((s.t - PLATSCH) / 0.07); if (da < 0.02) return;
  bei(c, wagenOrt(s, s.t), 0, 0, s.wurf * 0.8 * da, () => {
    schatten(c, 0, 105);
    bei(c, 0, -96, winkel(s.t), 1, () => blit(c, layer("torte-loeffel" + s.col, -84, -50, 226, 50, q => {
      rohr(q, linie([-46, 0], [120, 0]), 17, HOLZ);
      shape(q, ell(158, 0, 50, 27), HOLZ, INK, L + 1); shape(q, ell(160, 3, 36, 16), "#fff", null);
      shape(q, box(-64, -20, 34, 40, 8), s.col, INK, L);
    })));
    blit(c, layer("torte-wagen" + s.col, -125, -125, 125, 14, q => {
      rohr(q, linie([-74, -26], [0, -96], [74, -26]), 15, HOLZ);
      shape(q, box(-100, -44, 200, 24, 8), s.col, INK, L); shape(q, ell(0, -96, 13), GELB, INK, L);
      for (const r of [-66, 66]) { shape(q, ell(r, -24, 25), HOLZ, INK, L); shape(q, ell(r, -24, 8), GELB, INK, 4); }
    }));
  }, 0.8 * da);
}
/** Torte im Löffel, im Bogen über den Gegner, Sturz */
function flug(c, s) {
  const t = s.t, ab = Math.min(t, LOS), w = winkel(ab), x0 = wagenOrt(s, ab) + s.wurf * Math.cos(w) * 126, y0 = Math.sin(w) * 126 - 91;
  const q = clamp((t - LOS) / (OBEN - LOS), 0, 1), f = clamp((t - FALL) / (PLATSCH - FALL), 0, 1) ** 1.6, g = 0.62 + 0.18 * f;
  const dehn = 0.24 * bogen(q) + 0.3 * Math.min(1, f * 2.5), mitte = 140 * Math.min(1, q * 4);
  const x = mix(x0, mix(s.erX, s.torteX, f) / s.gr, q), y = mix(mix(y0, -238, eo(q)), -128, f);
  bei(c, x, y, s.wurf * (mix(w - Math.PI, 2.64, eo(q)) + 0.5 * back((t - OBEN) / 0.08)), g * (1 - dehn), () => { c.translate(0, mitte); torte(c); }, g * (1 + dehn));
}

/** Krümel nach beiden Seiten */
function kruemel(s, a, n, wucht) {
  for (let i = 0; i < a.n(n); i++) {
    const f = i % 2 * 2 - 1;
    a.P({ type: "conf", ...welt(s, kopfX(s) / s.gr + s.dir * f * 130 * wucht, -130 * wucht), vx: f * rand(100, 700) * wucht, vy: rand(-800, -200) * wucht, life: 0.8,
      size: rand(18, 30) * wucht, col: [TEIG, ROSA, SCHOKO][i % 3], g: 1900, vr: rand(-9, 9) });
  }
}
/** Die Torte steht vor dem Kopf und saust dann schrumpfend ins Maul */
function verputzen(c, s) {
  const u = clamp((s.t - HAPPS) / (SATT - 0.07 - HAPPS), 0, 1); if (u === 1) return;
  const g = 1 - 0.68 * smooth(u), wab = 0.2 * feder(s.t - PLATSCH, 7, 34), x = kopfX(s) / s.gr - s.wurf * 11 * u;
  bei(c, x, (50 * g - 60 - 98 * ragt(s)) * smooth(u * 1.5), s.wurf * 0.5 * bogen(u), 1.06 * g * (1 + wab), () => rest(c), 1.15 * g * (1 - wab));
}

export default {
  vorschau: [340, 1250],
  dur: ENDE, still: 1.12, hoch: 392, react: { opp: opfer, me: lacher },
  start(s, a) {
    [s.erX, s.ichX] = s.pos.length ? [abstand(s, s.pos[1 - s.i]), abstand(s, s.pos[s.i])] : [650, 300];
    s.ruht = a.calm; s.torteX = torteOrt(s);
    // Der Wagen kommt von der Seite ohne Schützen, ohne Platz dort hinter ihm hervor (im Standbild gar nicht)
    const seite = s.ichX > s.torteX ? -1 : 1, weit = 340 * s.ende, platz = s.torteX + seite * weit;
    const passt = platz > 60 && platz < (s.ruht ? W - 2 * GOAL_W - 60 : 1100);
    s.wurf = passt ? -seite : seite;
    s.wagenX = passt ? platz : s.ruht ? null : s.torteX - seite * Math.max(weit, Math.abs(s.ichX - s.torteX) + 150 * s.ende);
  },
  back(c, s, a) {
    const k = s.t - PLATSCH;
    einmal(s, "ab", AB, () => { a.shake(8); staub(s, a, s.wagenX / s.gr, 100, 10); });
    feld(c, s, () => {
      if (s.wagenX !== null) katapult(c, s);
      if (s.t < LOS) flug(c, s);
      if (s.t > HAPPS + 0.02 && !s.ruht) bei(c, s.erX / s.gr, 0, 0, s.ichX < s.erX ? -1.1 : 1.1, () => uebrig(c), 1.1);   // Stück auf der Seite ohne Schützen, erst noch verdeckt
      // Sahne spritzt hinter dem Gesicht auf und sackt zusammen
      const da = 1 - smooth((k - 0.14) / 0.16);
      if (k > 0 && da > 0.02 && !s.ruht) bei(c, s.torteX / s.gr, 0, 0, (0.7 + 0.4 * back(k / 0.1)) * (0.6 + 0.4 * da), () => berg(c), (0.5 + 0.62 * back(k / 0.1)) * da);
    });
  },
  front(c, s, a) {
    const t = s.t;
    einmal(s, "platsch", PLATSCH, () => { a.shake(24); staub(s, a, s.torteX / s.gr, 220, 14); kruemel(s, a, 34, 1); });
    einmal(s, "maulZu", SATT - 0.03, () => { a.shake(9); kruemel(s, a, 14, 0.6); });
    feld(c, s, () => {
      if (s.ruht) bei(c, s.torteX / s.gr, 0, 0, 1.08, () => biss(c));
      else if (t >= PLATSCH) verputzen(c, s);
      else if (t >= LOS) flug(c, s);
    });
  },
};
