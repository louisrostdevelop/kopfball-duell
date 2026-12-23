// Eisberg: Im Eis steckt ein Schatten, zwei Augen gehen auf. Ein Mammut bricht heraus, der Torschütze reitet darauf. Es pustet
// den Gegner zum Eisblock ein und lässt den Ball auf der Rüsselfontäne tanzen. Zum Abschied fliegt der Ball auf den Block.
import {
  COL, ENDE, INK, TAU, back, bei, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rand, rng, rohr, shape, smooth, star, strich, welt,
} from "../../zeichnen.js";

// Zeitplan in Sekunden
const AUGEN = 0.22, BLINZELN = 0.29, BLICK = 0.34, RISSE = [0.38, 0.46], KNALL = 0.52, PUSTEN = 0.67, FROST = 0.8, ABRISS = 0.84, STAMPF = 0.93, TAKT = 0.18;
const ABGANG = 1.26, WURF = 1.29, WOLKE = 1.33, TREFFER = 1.42, SAUBER = 1.57;
const KONTUR = 6;   // Kontur des Mammuts und des Bergs
const FELL = "#a8592f", TIEF = "#4a2114", DUNKEL = "#6b331e", MITTE = "#86432a", HELL = "#d58a4c", GESICHT = "#c0703d";
const EIS = ["#f4fdff", "#c3eefb", "#86d3f2", "#4aa6dd", "#2877bd"], WASSER = "#8fdcfa";
const SOCKEL = 30;                    // Höhe der Scholle, auf der das Mammut steht
const IM_EIS = { x: -34, gr: 0.8 };   // Lage des Mammuts, solange es im Berg steckt

// ---------- Pfade aus Punktlisten: [x, y] gerade, [Stützpunkt, Ziel] und [Stützpunkt, Stützpunkt, Ziel] gebogen ----------
const linie = (...punkte) => c => punkte.forEach((p, i) => (p.length > 4 ? c.bezierCurveTo(...p) : p.length > 2 ? c.quadraticCurveTo(...p) : i ? c.lineTo(...p) : c.moveTo(...p)));
const flaeche = (...punkte) => c => { linie(...punkte)(c); c.closePath(); };
const zug = (c, w, col, ...linien) => { c.beginPath(); for (const l of linien) linie(...l)(c); strich(c, w, col); };
/** Fläche mit Zeichnung darin (Licht, Schatten), Kontur zuletzt */
const gefuellt = (c, form, col, lw, innen) => { shape(c, form, col, null); inside(c, form, innen); shape(c, form, null, INK, lw); };

// ---------- Eisberg: Punkte (die ersten 14 sind der Umriss), Flächen [Ton, Punkte…], Schneekappen ----------
const ECKPUNKTE = [[-262, 30], [-284, -62], [-232, -128], [-208, -214], [-150, -304], [-100, -246], [-14, -396], [48, -290], [108, -330], [158, -236], [212, -206],
  [238, -128], [288, -70], [264, 30], [-166, -120], [-60, -210], [40, -196], [130, -150], [-20, -80], [80, 30], [-90, 30], [196, -60]];
const FLAECHEN = [[1, 0, 1, 2, 14], [0, 2, 3, 14], [0, 3, 4, 5], [1, 3, 5, 15, 14], [0, 5, 6, 15], [2, 6, 16, 15], [3, 6, 7, 16], [1, 7, 8, 16], [3, 8, 9, 17, 16], [2, 9, 10, 17], [3, 10, 11, 17],
  [2, 11, 12, 21, 17], [4, 12, 13, 21], [3, 21, 13, 19], [4, 17, 21, 19], [3, 17, 19, 18], [2, 16, 17, 18], [1, 15, 16, 18], [2, 14, 15, 18], [3, 14, 18, 20], [2, 0, 14, 20], [4, 18, 19, 20]];
const UMRISS = poly(ECKPUNKTE.slice(0, 14));
const KAPPEN = [[[-90, -410], [70, -410], [44, -272], [26, -304], [6, -262], [-14, -300], [-36, -258], [-56, -292], [-86, -256]],
  [[-230, -320], [-104, -320], [-104, -232], [-124, -254], [-146, -216], [-168, -246], [-190, -204], [-220, -200]],
  [[74, -340], [150, -340], [170, -214], [148, -240], [126, -212], [108, -250], [88, -232], [62, -270]]];
/** Kanten im Berg: jede, die nicht auf dem Umriss liegt, einmal */
const KANTEN = [...new Set(FLAECHEN.flatMap(([, ...n]) => n.map((a, i) => [a, n[(i + 1) % n.length]].sort((u, v) => u - v).join())))]
  .map(k => k.split(",").map(Number)).filter(([a, b]) => b > 13 || (b - a > 1 && b - a < 13)).map(k => k.map(i => ECKPUNKTE[i]));

/** Blauer Schatten im Eis mit heller Kante, damit Kopf, Rüssel und Zahn sich abheben */
function schatten(q, name, malen) {
  const bild = (art, modus, col) => layer("eisberg-schatten-" + name + art, -250, -340, 350, 20, u => { malen(u); u.globalCompositeOperation = modus; u.fillStyle = col; u.fillRect(-260, -350, 620, 380); }, 0.7);
  const kante = bild("hell", "source-in", "#8bd6f6");
  for (let w = 0; w < TAU; w += TAU / 12) blit(q, kante, Math.cos(w) * 5, Math.sin(w) * 5);
  blit(q, bild("dunkel", "source-atop", "rgba(16,52,120,.84)"));
}
const berg = c => blit(c, layer("eisberg-berg", -296, -408, 300, 36, q => {
  for (const [ton, ...n] of FLAECHEN) shape(q, poly(n.map(i => ECKPUNKTE[i])), EIS[ton], null);
  inside(q, UMRISS, () => {
    for (const [dx, dy, col] of [[5, 13, "#9bdcf5"], [0, 0, "#fff"]]) for (const k of KAPPEN) shape(q, poly(k.map(([x, y]) => [x + dx, y + dy])), col, null);
    bei(q, IM_EIS.x, 0, 0, IM_EIS.gr, () => {
      schatten(q, "ganz", u => mammut(u, IM_BERG)); schatten(q, "kopf", u => bei(u, ...KOPF, 0, 1, () => kopf(u, IM_BERG)));
    });
  });
  zug(q, 3, "rgba(255,255,255,.34)", ...KANTEN);
  zug(q, 8, "#fff", [[-196, -226], [-160, -276]], [[-250, -70], [-222, -104]], [[-60, -304], [-28, -352]]);
  shape(q, UMRISS, null, INK, KONTUR + 2);
}));
/** Risse laufen aus der Mitte an den Kanten entlang, k 0..1 */
function risse(c, k) {
  const l = KANTEN.flatMap(kante => {
    const [[a, weit], [b]] = kante.map(p => [p, Math.hypot(p[0] + 20, p[1] + 80)]).sort((u, v) => u[1] - v[1]), u = Math.min(1, (k * 420 - weit) / 90); if (u <= 0) return [];
    const dx = b[0] - a[0], dy = b[1] - a[1], g = 8 / Math.hypot(dx, dy);
    return [[a, ...(u > 0.4 ? [[a[0] + dx * 0.4 - dy * g, a[1] + dy * 0.4 + dx * g]] : []), [a[0] + dx * u, a[1] + dy * u]]];
  });
  zug(c, 12, "#fff", ...l); zug(c, 6, "#0d2f66", ...l);
}
/** Vom Berg bleiben eine Scholle und ein paar Zacken stehen: zwischen den Beinen und vor der Brust, am Tor keine [links, rechts, Spitze x, y] */
const ZACKEN = [[-60, 4, -26, -120], [150, 236, 186, -128]];
const scholle = c => blit(c, layer("eisberg-scholle", -200, -140, 284, 40, q => {
  for (const [x0, x1, x, y] of ZACKEN) {
    const m = mix(x0, x1, 0.56);
    gefuellt(q, poly([[x0, 0], [mix(x0, x, 0.45), y * 0.62], [x, y], [mix(x1, x, 0.5), y * 0.5], [x1, 0]]), EIS[1], KONTUR, () => {
      shape(q, poly([[x, y], [x1, y], [x1, 10], [m, 10], [m - 6, y * 0.42]]), EIS[4], null);
      shape(q, poly([[x - 60, y - 9], [x + 60, y - 9], [x + 30, y * 0.72], [x + 6, y * 0.82], [x - 12, y * 0.68], [x - 40, y * 0.8]]), "#fff", null);
    });
  }
  gefuellt(q, poly([[-190, 5], [-168, -22], [-120, -28], [-40, -36], [70, -30], [160, -38], [232, -24], [272, 5]]), "#fff", KONTUR, () => {
    shape(q, poly([[-200, -6], [-130, 0], [-60, -10], [20, 0], [110, -8], [180, 0], [280, -10], [280, 40], [-200, 40]]), EIS[2], null);
    for (const x of [-130, 20, 180]) shape(q, poly([[x, 0], [x + 80, -9], [x + 95, 40], [x, 40]]), EIS[3], null);
  });
}));
/** Kantige Bruchstücke fliegen hinter dem Mammut nach außen weg, das Gesicht bleibt frei [Form, x, y, vx, vy, Größe, Drehung] */
const BROCKEN = [[0, -190, -110, -900, -1250, 1.3, -5], [1, 250, -110, 1000, -1500, 1.45, 5], [1, -60, -260, -500, -1500, 0.9, -4], [0, 230, -40, 1250, -700, 0.85, 6],
  [0, 180, -200, 700, -1300, 0.5, -8], [1, 270, -60, 1500, -1050, 0.55, 9]];
/** Formen: Ecken und dazu der Punkt, an dem die Flächen zusammenstoßen */
const FORMEN = [[[[-60, 24], [-44, -20], [6, -56], [24, -22], [58, -4], [16, 38]], [-8, 2]], [[[-30, 52], [-46, 4], [-14, -62], [36, -30], [22, 20]], [4, -14]]];
function brocken(c, k) {
  if (k > 0.28) return;
  const bilder = FORMEN.map(([ecken, mitte], n) => layer("eisberg-brocken" + n, -66, -68, 66, 60, q => {
    ecken.forEach((p, i) => { const col = EIS[[1, 0, 2, 4, 3, 2][i]]; shape(q, poly([p, ecken[(i + 1) % ecken.length], mitte]), col, col, 1); });
    shape(q, poly(ecken), null, INK, KONTUR);
  }));
  for (const [form, x, y, vx, vy, gr, w] of BROCKEN) bei(c, x + vx * k, y + vy * k + 4200 * k * k, w * k, gr * (0.7 + 0.9 * k) * (1 - smooth((k - 0.18) / 0.1)), () => blit(c, bilder[form]));
}
function splitter(s, a, x, y, n, kraft) {
  for (let i = 0; i < a.n(n); i++) {
    const w = rand(-Math.PI, 0), v = rand(260, 900) * kraft;
    a.P({
      type: "shard", ...welt(s, x + rand(-60, 60), y + rand(-60, 60)), vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 1300,
      life: rand(0.35, 0.6), size: rand(5, 13), col: EIS[i % 3], rot: rand(0, TAU), vr: rand(-12, 12),
    });
  }
}

// ---------- Mammut: 0,0 = Boden zwischen den Füßen, schaut nach +x ----------
const HUEFTE = [-112, 0], KOPF = [120, -192], AUGE = [4, 54];
/** Fellzotteln von x0 nach x1 an der Kante y, unregelmäßig [Breite, Länge, Neigung] */
const ZOTTEL = [[1.15, 1, 0.7], [0.75, 0.6, 0.45], [1.25, 1.2, 0.35], [0.85, 0.78, 0.75], [0.7, 0.5, 0.5], [1.3, 1.08, 0.62]];
function zotteln(x0, x1, y, h, n) {
  const l = Array.from({ length: n }, (_, i) => ZOTTEL[i % 6]), w = (x1 - x0) / l.reduce((m, z) => m + z[0], 0); let x = x0;
  return l.flatMap(([breit, lang, neig]) => { const a = x, e = x += w * breit, u = h * lang; return [[a, y + u * 0.6, mix(a, e, neig), y + u], [mix(a, e, 0.88), y + u * 0.5, e, y]]; });
}
const straehnen = (q, l, col, w) => zug(q, w, col, ...l.map(([x, y, h]) => [[x, y], [x - 2, y + h * 0.6, x + h * 0.4, y + h]]));
/** Rüssel: Stützpunkte ab dem Gesicht */
const RUESSEL = {
  haengt: [[58, 0], [112, 40], [84, 110], [146, 128]], holt: [[58, 6], [150, 60], [204, -10], [158, -66]], pustet: [[60, 16], [112, 44], [170, -40], [192, 34]],
  schale: [[56, 6], [108, 68], [188, 86], [177, 14]], gruesst: [[56, 0], [140, 44], [142, -40], [112, -114]],
};
const misch = (a, b, k) => a.map((p, i) => p.map((v, j) => mix(v, b[i][j], k)));
const IM_BERG = { ruessel: RUESSEL.haengt, wulst: -1, kopf: 0, ohr: 0, fell: 0, schweif: 0, bein: [0, 0, 0, 0], tritt: 0, hals: KOPF, blick: [1, 0.5], offen: false };

const bein = (c, x, hub, rot, hinten) => bei(c, x, -108 - hub, rot, 1, () => blit(c, layer("eisberg-bein" + hinten, -48, -10, 52, 114, q => {
  shape(q, linie([-34, 0], [-31, 92], [-34, 108, -18, 108], [26, 108], [42, 108, 38, 92], [34, 0]), hinten ? TIEF : FELL, INK, KONTUR);
  if (!hinten) shape(q, poly([[-28, 0], [-26, 92], [-8, 104], [-12, 0]]), MITTE, null);
  for (const o of [-14, 8, 28]) shape(q, u => { u.arc(o, 106, 10, Math.PI, TAU); u.closePath(); }, hinten ? "#b8946b" : "#ffe9c9", INK, 3.5);
})));
function rumpf(c, p) {
  bei(c, -158, -182, p.schweif, 1, () => {
    rohr(c, linie([6, 0], [-26, 4, -28, 46]), 13, MITTE);
    shape(c, linie([-38, 40], [-18, 40], [-10, 70, -22, 94], [-30, 82, -38, 90], [-50, 66, -38, 40]), DUNKEL, INK, 5);
  });
  bein(c, -56, p.bein[2], 0, 1); bein(c, 98, p.bein[3], -p.tritt * 0.8, 1); bein(c, -112, p.bein[0], 0, 0); bein(c, 30, p.bein[1], -p.tritt, 0);
  c.save(); c.transform(1, 0, p.fell, 1, p.fell * 120, 0);
  blit(c, layer("eisberg-bauchfell", -186, -130, 146, -10, q => {
    shape(q, flaeche([-162, -124], [-162, -88], ...zotteln(-162, 130, -88, 50, 7), [130, -124]), DUNKEL, INK, KONTUR);
  }));
  c.restore();
  blit(c, layer("eisberg-leib", -196, -274, 146, -50, q => {
    gefuellt(q, flaeche([-158, -104], [-188, -160, -170, -216, -114, -224], [-66, -230, -44, -262, 22, -260], [100, -254, 130, -210, 128, -104], ...zotteln(128, -158, -108, 38, 7)), FELL, KONTUR, () => {
      shape(q, flaeche([140, -50], [140, -134], ...zotteln(140, -176, -140, 30, 6), [-176, -50]), MITTE, null);
      zug(q, 20, HELL, [[-160, -176], [-148, -214, -90, -210, -52, -234], [-16, -248, 40, -246, 80, -232]]);
    });
    straehnen(q, [[-140, -178, 26], [-118, -158, 20], [40, -168, 26], [62, -190, 20]], MITTE, 7);
  }));
}
/** Auge mit Lid (0 zu, 1 offen), blick = Richtung der Pupille */
function lidauge(c, x, y, r, lid, [bx, by]) {
  const px = x + bx * r * 0.4, py = y + by * r * 0.4;
  gefuellt(c, ell(x, y, r, r * 1.15 * Math.max(lid, 0.08)), "#fff", 5, () => { shape(c, ell(px, py, r * 0.56, r * 0.64), INK, null); shape(c, ell(px + r * 0.2, py - r * 0.26, r * 0.2), "#fff", null); });
}
/** Kopf mit Gesicht und beiden Zähnen in einem Bild (gedreht aufkopieren ist teuer); Schopf, Ohr und Rüssel schwingen eigen */
function kopf(c, p) {
  blit(c, layer("eisberg-kopf" + p.blick + p.offen, -106, -130, 250, 134, q => {
    stosszahn(q, 1);
    gefuellt(q, flaeche([-72, 40], [-98, -34, -72, -114, 2, -118], [66, -118, 98, -62, 90, -10], [88, 26, 70, 48, 44, 52], ...zotteln(44, -72, 48, 40, 4)), FELL, KONTUR, () => {
      zug(q, 26, MITTE, [[-80, 10], [-60, 44, 6, 58]]); shape(q, ell(26, 2, 58, 44), GESICHT, null);
    });
    shape(q, ell(-22, 14, 15, 9), "#ec9474", null); straehnen(q, [[-54, 36, 24], [-26, 42, 24]], DUNKEL, 5);
    if (p.offen) bei(q, 14, 34, 0.1, 1, () => {
      gefuellt(q, flaeche([-28, -4], [4, 8, 30, 2], [30, 48, -20, 48, -28, -4]), "#5a1420", 5, () => shape(q, ell(6, 34, 20, 14), "#ff7f8f", null));
      zug(q, 5, INK, [[-36, -2], [-29, -2, -25, -10]]);
    });
    for (const x of AUGE) lidauge(q, x, -27, 19, 1, p.blick);
    zug(q, 9, DUNKEL, ...AUGE.map(x => [[x - 15, -57], [x, -67, x + 15, -58]]));
    stosszahn(q, 0);
  }));
  bei(c, 0, -96, p.fell * 0.7, 1, () => blit(c, layer("eisberg-schopf", -66, -58, 82, 44, q => {
    shape(q, flaeche([-56, 8], [-60, -34, -18, -34], [-10, -58, 22, -46], [52, -48, 54, -20], [82, -8, 74, 28], [66, 10, 50, 10], [50, 28, 34, 34], [34, 12, 18, 10],
      [14, 30, -4, 34], [0, 12, -14, 10], [-24, 30, -48, 30], [-38, 18, -56, 8]), HELL, INK, 5);
    zug(q, 7, "#f2b577", [[-34, -8], [-24, -20, -8, -18]], [[14, -30], [28, -32, 36, -18]]);
  })));
  bei(c, -44, -44, p.ohr, 1, () => blit(c, layer("eisberg-ohr", -62, -20, 24, 84, q => {
    shape(q, flaeche([10, -10], [-46, -18, -54, 26], [-56, 52, -34, 72], [-28, 58, -16, 60], [12, 44, 14, 6]), MITTE, INK, 5);
    shape(q, linie([-2, 4], [-36, 2, -38, 30], [-34, 48, -24, 48], [-2, 36, -2, 4]), "#d98a6a", null);
  })));
  ruessel(c, p);
}
/** Stoßzahn: wächst neben dem Maul aus einem Wulst, schwingt unter dem Rüssel durch und ragt vorn frei nach oben */
function stosszahn(q, hinten) {
  q.save(); q.translate(hinten ? 32 : 6, hinten ? -18 : 6);
  gefuellt(q, flaeche([56, 34], [64, 118, 166, 148, 204, 48], [206, 36, 195, 40], [160, 98, 104, 92, 88, 30]), hinten ? "#cfae7c" : "#fff4d8", KONTUR,
    () => zug(q, 13, hinten ? "#a5855a" : "#e3c78f", [[54, 40], [64, 120, 164, 148, 206, 48]]));
  if (!hinten) shape(q, ell(71, 34, 23, 13, -0.12), GESICHT, INK, 5);
  q.restore();
}
/** Schlauch entlang der Kurve, vorn dünner, mit offener Spitze; wulst: Ort der Luftblase, die hindurchläuft */
function ruessel(c, p) {
  const N = 14, li = [], re = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, m = 1 - u, b = [m * m * m, 3 * m * m * u, 3 * m * u * u, u * u * u], d = [-m * m, m * m - 2 * m * u, 2 * m * u - u * u, u * u];
    const w = mix(35, 18, Math.sqrt(u)) + 9 * Math.exp(-(((u - p.wulst) / 0.13) ** 2)) + 7 * smooth((u - 0.86) / 0.14);
    const [x, y, dx, dy] = [[0, b], [1, b], [0, d], [1, d]].map(([i, f]) => p.ruessel.reduce((n, v, j) => n + v[i] * f[j], 0)), l = Math.hypot(dx, dy) || 1;
    li.push([x + dy / l * w, y - dx / l * w]); re.push([x - dy / l * w, y + dx / l * w]);
  }
  const quer = (k, u) => li[k].map((v, i) => mix(v, re[k][i], u));
  shape(c, poly([...li, ...[...re].reverse()]), GESICHT, null); zug(c, 10, "#e8a565", li.map((_, k) => quer(k, 0.26)).slice(1));
  zug(c, 5, DUNKEL, ...[3, 5, 7, 9, 11, 13].map(k => [quer(k, 0.5), quer(k, 1)])); zug(c, KONTUR, INK, li, re);
  const [a, b] = [li[N], re[N]];
  bei(c, ...quer(N, 0.5), Math.atan2(b[1] - a[1], b[0] - a[0]), 1, () => { shape(c, ell(0, 0, 27, 12), "#f3b092", INK, 5); for (const x of [-10, 10]) shape(c, ell(x, 0, 6.5, 5), INK, null); });
}
function mammut(c, p, aufsitzen) { rumpf(c, p); aufsitzen?.(); bei(c, ...p.hals, p.kopf, 1, () => kopf(c, p)); }

/** Satteldecke und jubelnder Torschütze */
function reiter(c, s, p) {
  blit(c, layer("eisberg-decke" + s.col, -120, -270, 40, -100, q => {
    for (const [w, col] of [[13, INK], [6, COL.gold]]) zug(q, w, col, ...Array.from({ length: 9 }, (_, i) => [[i * 15 - 102, -134], [i * 15 - 102, -114]]));
    shape(q, flaeche([-102, -227], [-50, -250, 16, -260], [24, -140], [-110, -132]), s.col, INK, KONTUR);
    zug(q, 9, "#fff", [[-98, -148], [13, -155]]); shape(q, star(-76, -186, 10, 23), "#fff", INK, 4);
  }));
  const arm = layer("eisberg-arm" + s.col, -20, -100, 84, 20, q => { rohr(q, linie([0, 0], [56, 4, 60, -68]), 17, s.col); shape(q, ell(60, -78, 14), "#fff", INK, 4); });
  bei(c, -44, -236 - p.hopp, p.wipp, 1, () => {
    for (const d of [-1, 1]) bei(c, d * 22, -28, d * (0.08 + p.wink), d, () => blit(c, arm), 1);
    // Unterschenkel federt beim Hüpfen nach; der Oberschenkel liegt breit über der Decke
    bei(c, 54, 28, p.hopp * 0.01, 1, () => blit(c, layer("eisberg-fuss" + s.col, -34, -16, 44, 86, q => {
      rohr(q, linie([0, 0], [-10, 56]), 19, "#fff"); zug(q, 7, s.col, [[-15, 35], [3, 36]]);
      bei(q, -10, 64, 0.12, 1, () => {
        shape(q, flaeche([-16, -15], [11, -15], [18, -2, 40, 1], [45, 15, 33, 16], [-16, 16]), s.col, INK, 5); zug(q, 5, "#fff", [[-13, 12], [35, 12]]);
      });
    })));
    blit(c, layer("eisberg-reiter" + s.ch + s.col, -110, -190, 110, 56, q => {
      rohr(q, linie([-14, 10], [26, 4, 54, 28]), 38, "#33457c"); zug(q, 7, "#5a70b4", [[4, 1], [34, -1, 54, 17]]);
      gefuellt(q, flaeche([-26, -44], [26, -44], [32, -20, 34, 4], [4, 20, -38, 20], [-36, -20, -26, -44]), s.col, 5, () => {
        q.fillStyle = "#fff"; q.fillRect(-40, -18, 80, 11); q.fillStyle = "rgba(10,18,50,.22)"; q.fillRect(-40, -50, 20, 80);
      });
      drawHead(q, s.ch, 0, -76, 45, { dir: 1, mood: "happy", look: 0, t: 0 });
    }));
  });
}

// ---------- Schnee und Wasser ----------
/** Schneeballen [x, y, r] mit gemeinsamer Kontur, unten bläulich; ab Radius bogen mit Strich für die Rundung */
function ballen(c, alle, bogen = 99) {
  const l = alle.filter(b => b[2] > 5);
  for (const [col, dick, hoch] of [[INK, 5, 0], ["#b5e4f8", 0, 0], ["#fff", -2, 0.24]]) {
    c.fillStyle = col; c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y - r * hoch, r + dick, 0, TAU); } c.fill();
  }
  c.beginPath(); for (const [x, y, r] of l) if (r > bogen) { c.moveTo(x + r * 0.61, y + r * 0.09); c.arc(x, y - r * 0.1, r * 0.64, 0.3, 1.5); } strich(c, 6, "#b5e4f8");
}
/** Schneewall vor dem Loch im Rasen */
function wall(c, g) {
  if (g < 0.12) return;
  bei(c, 0, 10, 0, 1, () => blit(c, layer("eisberg-wall", -322, -46, 384, 40, q => { const r = rng(7); ballen(q, Array.from({ length: 19 }, (_, i) => [mix(-284, 346, i / 18), 0, r(17, 30)])); })), g);
}
/** Loch im Rasen: alles darunter ist verdeckt; g = 0: kein Loch, dann ohne das teure Beschneiden */
function loch(c, g, malen) {
  if (g <= 0) { malen(); return; }
  shape(c, ell(0, 4, 290 * g, 20 * g), "#0c3d2c", INK, 4); inside(c, q => q.rect(-700, -900, 1400, 908), malen);
}
/** Schneebälle spritzen vom Boden hoch: k Sekunden seit dem Aufschlag, w halbe Breite, v Wucht */
function spritzer(c, k, w, v) {
  if (k < 0 || k > 0.2) return; const r = rng(9), klein = 1 - smooth((k - 0.06) / 0.14);
  ballen(c, Array.from({ length: 10 }, (_, i) => {
    const u = i / 4.5 - 1 + r(-0.09, 0.09), h = v * r(0.4, 1) * (1.1 - 0.5 * u * u);
    return [u * (w + 700 * k), 8 - h * k + 4200 * k * k, (i % 3 ? 19 : 31) * r(0.7, 1.1) * klein];
  }).filter(b => b[1] < 14));
}
/** Schneestoß aus der Rüsselspitze (x0, y0) im Bogen zum Ziel (x1, y1), wird immer dicker und läuft am Ende aus */
function schneestoss(c, t, [x0, y0], x1, y1) {
  const vorn = eo((t - PUSTEN) / 0.09), hinten = smooth((t - ABRISS) / 0.08); if (vorn < 0.04 || hinten > 0.96) return;
  const xm = mix(x0, x1, 0.5), ym = mix(y0, y1, 0.22), l = [];
  for (let i = 0; i < 18; i++) {
    const u = (i / 18 + t * 2.4) % 1, m = 1 - u, d = mix(17, 46, u), seite = d * 0.2 * (i % 3 - 1);
    if (u <= vorn && u >= hinten) l.push([m * m * x0 + 2 * m * u * xm + u * u * x1 + seite, m * m * y0 + 2 * m * u * ym + u * u * y1 - seite, d * 0.86]);
  }
  ballen(c, l); if (vorn < 1 || hinten > 0) return;
  c.save(); c.setLineDash([50, 60]); c.lineDashOffset = -t * 900;
  zug(c, 8, "#8fd3f3", [[x0, y0], [xm - 10, ym + 10, x1 - 16, y1]], [[mix(x0, xm, 0.5), y0 + 12], [xm + 24, ym - 8, x1 + 14, y1]]); c.restore();
}
/** Schneewolke hinter dem Gegner, vom Strahl nach hinten geblasen (+x): 0,0 = Boden, in Welteinheiten */
const GESTOEBER = [[-36, -26, 28], [0, -118, 34], [64, -80, 48], [70, -28, 40], [120, -112, 34], [134, -50, 42], [184, -84, 22], [212, -40, 15]];
function schneewolke(c, t) {
  const g = back((t - PUSTEN - 0.07) / 0.1), k = clamp((t - ABRISS - 0.05) / 0.14, 0, 1); if (t < PUSTEN + 0.07 || k >= 1) return;
  ballen(c, GESTOEBER.map(([x, y, r]) => [x * g + 90 * k, y * g - 30 * k, r * g * (1 - k * k)]), 24);
}
/** Schneewolke, unter der das Mammut verschwindet; Rüssel und Schopf schauen zuletzt heraus */
const DECKE = [[-250, -20, 36], [-196, -52, 48], [-128, -92, 56], [-46, -126, 60], [44, -132, 62], [124, -98, 56], [190, -60, 48], [240, -24, 38], [-90, -40, 62], [10, -60, 70],
  [106, -40, 62], [-170, -14, 44], [170, -14, 44], [0, -10, 50], [286, -30, 42], [318, -12, 34]];
function schneedecke(c, t) {
  if (t < WOLKE) return;
  const g = smooth((t - WOLKE) / 0.1), k = clamp((t - SAUBER + 0.07) / 0.07, 0, 1), rest = smooth((ENDE - t) / 0.02);
  ballen(c, DECKE.map(([x, y, r], i) => [x * mix(0.85, 1, g) * (1 + 0.15 * k), y * g * (1 - k) + 10 * k, r * back((t - WOLKE - i % 3 * 0.012) / 0.09) * (1 - k ** 1.5)]), 30);
  // ein paar Bälle kullern noch aus der Wolke
  if (k > 0) ballen(c, [[-190, 24], [-70, 17], [100, 21], [170, 16], [300, 24]].map(([x, r]) => [x * (1 + 0.25 * k), 4 - r / 2, r * rest]));
}
/** Wasserstrahl aus der Rüsselspitze (0,0), h 0..1: trägt den Ball und fällt darunter in Bögen nach beiden Seiten */
const strahlHoehe = (h, takt) => -58 * h - 3 * Math.sin(takt * Math.PI) ** 2;
function fontaene(c, h, t) {
  if (h < 0.05) return;
  const takt = Math.max(0, t - STAMPF) / TAKT, y = strahlHoehe(h, takt), w = Math.min(1.1, h);
  // Säule und zwei Bögen, die spitz auslaufen
  const wasser = [-1, 1].map(d => flaeche([0, 4], [d * 11, 2], [d * 9, y * 0.5, d * 13, y + 18], [d * 24 * w, y + 8, d * 46 * w, y + 40 * w], [d * 52 * w, y - 14 * w, d * 13, y - 8], [0, y - 4]));
  for (const f of wasser) shape(c, f, INK, INK, 10);
  for (const f of wasser) shape(c, f, WASSER, WASSER, 1);
  // Lichter laufen mit dem Wasser nach oben und über die Bögen hinaus, dort löst sich je ein Tropfen
  c.save(); c.setLineDash([26, 10]); c.lineDashOffset = -t * 420; zug(c, 9, "#fff", [[0, 2], [0, y]], ...[-1, 1].map(d => [[d * 7, y + 2], [d * 34 * w, y - 4, d * 40 * w, y + 18 * w]])); c.restore();
  for (const d of [-1, 1]) {
    const u = (takt * 0.6 + d * 0.25 + 0.4) % 1, g = 1 - u * u; shape(c, ell(d * (49 + 8 * u) * w, y + (52 + 36 * u * u) * w, 7 * g, 9 * g), WASSER, INK, 4 * (1 - u));
  }
}

// ---------- Ablauf ----------
const dreh = ([x, y], [px, py], w) => [px + (x - px) * Math.cos(w) - (y - py) * Math.sin(w), py + (x - px) * Math.sin(w) + (y - py) * Math.cos(w)];
/** Haltung zur Zeit t: aufbäumen, Luft holen und pusten, mit Stampfer landen, im Takt marschieren, grüßend versinken */
function haltung(t) {
  const k = t - KNALL, seit = Math.max(0, t - STAMPF), takt = seit / TAKT, hub = Math.sin(takt % 1 * Math.PI), wiegen = Math.sin(takt * Math.PI), links = Math.floor(takt) % 2 === 0;
  const baeum = k < 0.12 ? eo(k / 0.12) : 1 - clamp((t - ABRISS - 0.02) / (STAMPF - ABRISS - 0.02), 0, 1) ** 2;
  const holt = eo(k / 0.08), pust = smooth((t - PUSTEN + 0.03) / 0.05), hoch = back((t - ABRISS - 0.06) / 0.13), nach = Math.sin(seit * 26) * Math.exp(-seit * 5);
  const duck = Math.sin(clamp((t - ABGANG) / 0.07, 0, 1) * Math.PI), gruss = back((t - ABGANG - 0.03) / 0.1), sinkt = clamp((t - ABGANG - 0.02) / 0.29, 0, 1);
  const p = {
    baeum: -0.17 * baeum + 0.05 * Math.sin(sinkt * 9), x: -10 * baeum - 34 * smooth(sinkt * 2), tiefe: 500 * sinkt ** 1.9,
    stauch: 1 - 0.08 * duck - (seit < 0.14 ? 0.09 * Math.sin(seit / 0.14 * Math.PI) : 0),
    ruessel: Object.entries({ holt, pustet: pust, schale: hoch, gruesst: gruss }).reduce((r, [name, anteil]) => misch(r, RUESSEL[name], anteil), RUESSEL.haengt),
    wulst: t < ABRISS ? (t - PUSTEN + 0.06) / 0.08 : (takt % 1) * 1.5 - 0.2,
    kopf: baeum * (0.25 * pust - 0.08) - 0.1 * hoch - 0.12 * gruss + 0.04 * wiegen, hals: [KOPF[0], KOPF[1] - 14 * hoch - 24 * gruss], tritt: 0.75 * baeum,
    bein: links ? [0, 26 * hub, 14 * hub, 0] : [14 * hub, 0, 0, 26 * hub],
    ohr: 0.5 * baeum + 0.4 * nach + 0.5 * hub, fell: 0.22 * baeum - 0.2 * nach + 0.07 * wiegen,
    schweif: 2.3 * hoch + 0.3 * Math.sin(t * 14), blick: hoch > 0.5 ? [0.7, -0.8] : [1, 0.5], offen: true,
    hopp: 14 * hub, wipp: -0.1 * baeum + 0.12 * wiegen, wink: 0.16 * Math.sin(takt * TAU),
  };
  const [x, y] = dreh(dreh(p.ruessel[3].map((v, i) => v + p.hals[i]), p.hals, p.kopf), HUEFTE, p.baeum);
  return { ...p, spitze: [x + p.x, y * p.stauch - SOCKEL + p.tiefe] };
}
/** Lage des Gegners vor dem Mammut (in dessen Blickrichtung), k Welteinheit in Feldmaß */
const ziel = s => ({ x: (s.weit / s.gr - s.X) * s.blick, k: 1 / s.gr });
/** Ball: hüpft im Takt auf dem Wasser, fliegt in hohem Bogen auf den Eisblock und springt flach von dort weg (unter dem Band) */
function ballOrt(s, t) {
  const z = Math.min(t, WURF), { spitze: [sx, sy] } = haltung(z), takt = Math.max(0, z - STAMPF) / TAKT;
  const x0 = sx + 5 * Math.sin(takt * Math.PI), y0 = sy + strahlHoehe(back((z - STAMPF) / 0.12), takt) - 28 - 3 * Math.sin(takt % 1 * Math.PI); if (t < WURF) return [x0, y0];
  const { x, k } = ziel(s), y1 = -BLOCK_HOCH * k - 30, u = (t - WURF) / (TREFFER - WURF), v = (t - TREFFER) / 0.13;
  return u < 1 ? [mix(x0, x + 24 * k, u) + 150 * u * (1 - u), mix(y0, y1, u * u) - 90 * u * (1 - u)] : [x + 24 * k + 190 * v, y1 - 80 * v + 90 * v * v];
}
/** Der Berg schießt gestreckt aus dem Rasen, schwingt über und setzt sich; dann gehen Augen auf und das Eis reißt */
function bergSzene(c, t) {
  const zittern = t > RISSE[0] ? Math.sin(t * 70) * 4 : 0, schwung = t > 0.1 ? Math.exp(-(t - 0.1) * 13) * Math.sin((t - 0.1) * 30) * 0.17 : 0;
  const lid = smooth((t - AUGEN) / 0.05) * (1 - Math.sin(clamp((t - BLINZELN) / 0.07, 0, 1) * Math.PI)), rueber = smooth((t - BLICK) / 0.04);
  loch(c, eo(t / 0.08), () => bei(c, zittern, (1 - smooth(t / 0.13)) * 400, 0, 1 - schwung * 0.6, () => {
    berg(c); if (t > RISSE[0]) risse(c, t < RISSE[1] ? 0.5 : 1);
    if (t > AUGEN) for (const [i, x] of AUGE.entries()) lidauge(c, IM_EIS.x + (KOPF[0] + x + (i ? 9 : -9)) * IM_EIS.gr, (KOPF[1] - 27) * IM_EIS.gr, 26, lid, [mix(-0.5, 1, rueber), mix(0, 0.5, rueber)]);
  }, 1 + schwung));
  wall(c, back((t - 0.02) / 0.16)); spritzer(c, t - 0.03, 270, 1300);
}
function mammutSzene(c, s, t) {
  const k = t - KNALL, p = haltung(t), raus = back(k / 0.12), gr = mix(IM_EIS.gr, 1, raus), z = ziel(s);
  if (t < SAUBER) loch(c, smooth((t - ABGANG + 0.04) / 0.06) * smooth((SAUBER - t) / 0.05), () => {
    brocken(c, k); bei(c, 0, p.tiefe, 0, 1, () => scholle(c));
    bei(c, mix(IM_EIS.x, 0, raus) + p.x, p.tiefe - SOCKEL * raus, 0, gr, () => {
      c.translate(...HUEFTE); c.rotate(p.baeum); c.translate(-HUEFTE[0], -HUEFTE[1]); mammut(c, p, () => reiter(c, s, p));
    }, gr * p.stauch);
    bei(c, ...p.spitze, 0, 1, () => fontaene(c, back((t - STAMPF) / 0.12) * (1 - smooth((t - WURF) / 0.06)), t));
  });
  bei(c, z.x, 0, 0, z.k, () => schneewolke(c, t)); schneestoss(c, t, p.spitze, z.x + 24 * z.k, -52 * z.k);
  wall(c, Math.max(1 - smooth(k / 0.1), back((t - ABGANG) / 0.08) * smooth((SAUBER - t) / 0.06)));
  spritzer(c, k, 240, 1300); spritzer(c, t - STAMPF, 240, 800); schneedecke(c, t);
  if (t > STAMPF) drawBall(c, s.skin, ...ballOrt(s, t), 34 * eo((t - STAMPF) / 0.05), t * 13, c.globalAlpha);
}

// ---------- Eisblock um den Gegner: 0,0 = Kopfmitte, 100 = Kopfradius ----------
const OBEN = -146, UNTEN = 156, BLOCK_HOCH = 166;   // BLOCK_HOCH: Oberkante der Haube über dem Rasen in Welteinheiten
const HAUBE = flaeche([-142, -128], [-146, -174, -84, -176], [-20, -206, 50, -184], [156, -196, 170, -136], ...zotteln(170, -142, -132, 40, 5));
const haube = c => gefuellt(c, HAUBE, "#fff", 9, () => zug(c, 20, EIS[1], [[-140, -122], [20, -138, 176, -128]]));
const eisblock = c => blit(c, layer("eisberg-block", -200, -216, 230, 210, q => {
  shape(q, poly([[128, OBEN], [166, OBEN - 26], [166, UNTEN - 34], [128, UNTEN]]), EIS[4], INK, 8);
  gefuellt(q, box(-128, OBEN, 256, UNTEN - OBEN, 12), "rgba(190,236,255,.2)", 9, () => {
    // klar über dem Gesicht, zum Rand hin gefroren
    for (const [r, col] of [[130, "rgba(56,168,232,.5)"], [152, "rgba(120,212,248,.7)"]]) { q.fillStyle = col; q.beginPath(); q.rect(-140, -160, 280, 330); ell(0, 0, r * 0.88, r)(q); q.fill("evenodd"); }
    shape(q, poly([[-128, 20], [-128, -40], [-40, -146], [10, -146]]), "rgba(255,255,255,.55)", null);
    zug(q, 12, "#fff", [[-112, 124], [-112, 66]], [[82, 138], [112, 104]]);
  });
  // der Schneesaum am Fuß verbindet Block und Scholle
  const r = rng(5); ballen(q, Array.from({ length: 11 }, (_, i) => [mix(-160, 190, i / 10), 168, r(18, 32)])); haube(q);
}, 0.7));
/** Bruchstücke der Scheibe: Fächer um eine Stelle neben der Mitte [Ton, Wucht] */
const BRUCH = [-14, -30], RAND = [[-128, OBEN], [-52, OBEN], [70, OBEN], [128, -84], [128, 40], [128, UNTEN], [24, UNTEN], [-74, UNTEN], [-128, 66], [-128, -40]];
const STUECKE = [[1, 15], [0, 24], [2, 18], [3, 26], [1, 16], [3, 22], [2, 14], [4, 25], [0, 17], [2, 23]];
function bruchstuecke(c, k) {
  const g = 1 - smooth((k - 0.05) / 0.1); if (g < 0.05) return;
  for (const [i, [ton, v]] of STUECKE.entries()) {
    const form = [BRUCH, RAND[i], RAND[(i + 1) % 10]], [x, y] = [0, 1].map(j => form.reduce((n, e) => n + e[j] / 3, 0));
    bei(c, x * (1 + v * k), y * (1 + v * 0.6 * k) - 260 * k + 3200 * k * k, (i % 2 ? 0.8 : -0.7) * v * k, g, () => shape(c, poly(form.map(([u, w]) => [u - x, w - y])), EIS[ton], INK, 8));
  }
}
/** Der Gegner sitzt zitternd im Eisblock; der Ball knackt ihn, danach schüttelt er sich mit der Schneehaube auf dem Kopf */
function eingefroren(p, r, k, e, s) {
  const nach = s.calm ? -1 : k - (TREFFER - FROST) - 0.02, frei = nach > 0, m = r / 100, g = back((s.t - FROST - 0.03) / 0.08) * (k < 1 ? 1 : e);
  const zittern = nach > -0.5 && !frei ? Math.sin(k * 75) * 3.5 : 0, schuetteln = frei ? Math.sin(nach * 70) : 0;
  const amBlock = (c, malen) => bei(c, p.x + zittern, p.y + UNTEN * m, zittern * 0.006, g * m, () => { c.lineJoin = c.lineCap = "round"; c.translate(0, -UNTEN); malen(); });
  return {
    mood: "sad", dx: zittern + schuetteln * 6, rot: schuetteln * 0.16,
    back: c => !frei && amBlock(c, () => shape(c, ell(14, UNTEN + 2, 178, 20), "rgba(6,40,30,.42)", null)),
    front: c => amBlock(c, () => {
      if (frei) { bruchstuecke(c, nach); bei(c, 0, Math.min(24, 9000 * nach * nach - 70 * eo(nach / 0.04)), 1.2 * nach, 1, () => blit(c, layer("eisberg-haube", -160, -216, 184, -70, haube, 0.7))); return; }
      eisblock(c);
    }),
  };
}

export default {
  dur: ENDE, still: 1.12, hoch: 438, ball: true, react: { opp: [eingefroren, FROST] },
  start(s, a) {
    // Das Mammut schaut ins Feld zum Gegner und hält Abstand, damit Zahn und Eisblock nicht aneinanderstoßen;
    // steht der Gegner nah am Tor, kommt es weiter vorn heraus und schaut zurück
    s.calm = a.calm; s.weit = (s.pos[1 - s.i] - welt(s, 0, 0).x) * s.dir;
    const x = s.weit / s.ende, platz = 262 + 45 / s.ende;
    s.blick = x < 320 ? -1 : 1; s.X = s.blick < 0 ? clamp(x + platz, 380, 580) : clamp(x - platz, 150, 262);
    a.shake(12);
  },
  back(c, s, a) {
    RISSE.forEach((z, i) => einmal(s, "riss" + i, z, () => { a.shake(9 + i * 4); splitter(s, a, s.X, -60, 6, 0.5); }));
    einmal(s, "knall", KNALL, () => { a.shake(26); for (const d of [-1, 1]) splitter(s, a, s.X + d * 200, -150, 7, 0.8); });
    for (const [name, z, k] of [["stampf", STAMPF, 18], ["weg", WOLKE, 14], ["treffer", TREFFER, 10]]) einmal(s, name, z, () => a.shake(k));
    feld(c, s, () => { c.translate(s.X, 0); c.scale(s.blick, 1); if (s.t < KNALL) bergSzene(c, s.t); else mammutSzene(c, s, s.t); });
  },
};
