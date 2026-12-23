// Ruhe da oben: Vom Torjubel geweckt reißt der Maulwurf den Boden hoch, legt sich drunter und schnarcht weiter, der Ball ist sein Kissen
import { COL, G, GOAL_W, INK, W, TAU, L, at, back, blit, clamp, drawBall, einmal, ell, eo, inside, layer, mix, poly, rand, rng, rohr, shape, smooth, star, strich } from "/skizzen/h.js";

const FELL = "#8472b4", FELLD = "#5f4f8c", HELL = "#d9cdf0", ROSA = "#ff9fae", ROSAD = "#ff7b91", NASE = "#ff6f8c", ERDE = "#9a6238", ERDED = "#5b321c", BLAU = "#3d8bff", BLAUD = "#1f5fd0", MUND = "#7a1f3a";
/** Zeiten: hinlegen, Blase platzt, Decke über den Kopf, Füße einziehen, Decke liegt wieder flach */
const LIEGT = 0.46, PLATZ = 0.88, ZU = 1.15, WEG = 1.42, FLACH = 1.53;

/** Schlüsselbilder [Zeit, Werte …]: dazwischen weich, mit "auf" am Ende mit Überschwingen */
const lage = (l, t) => {
  let i = 1; while (i < l.length - 1 && l[i][0] < t) i++;
  const [ta, a] = l[i - 1], [tb, b, art] = l[i], q = clamp((t - ta) / (tb - ta), 0, 1), k = art === "auf" ? back(q) : smooth(q);
  return a.map((v, n) => mix(v, b[n], k));
};
/** Kopf x, y, Drehung, Stauchung; Zipfel der Mütze x, y */
const KOPF = [
  [0.02, [-150, 90, 0, 0.8, -60, -120]], [0.1, [-150, -165, 0, 1, -100, -34], "auf"], [0.15, [-150, -165, 0, 1, -100, -34]], [0.23, [-178, -142, 0.16, 0.95, -84, -100]], [0.32, [-216, -176, -0.16, 1.05, -92, -10]],
  [0.39, [-226, -176, -0.6, 1.04, -30, -138]], [LIEGT, [-176, -122, -0.2, 0.94, -66, -112]], [0.53, [-176, -132, -0.2, 1, -64, -100], "auf"], [PLATZ, [-176, -132, -0.2, 1, -64, -100]],
  [PLATZ + 0.05, [-178, -156, -0.02, 1.07, -40, -128]], [PLATZ + 0.1, [-178, -154, -0.02, 1.05, -46, -126]], [PLATZ + 0.15, [-166, -126, 0.05, 0.97, -78, -84]], [PLATZ + 0.2, [-168, -132, 0.02, 1, -72, -96], "auf"], [ZU, [-168, -132, 0.02, 1, -72, -96]],
  [ZU + 0.09, [-172, -92, -0.62, 1, 54, -116], "auf"], [WEG, [-172, -92, -0.62, 1, 54, -116]], [WEG + 0.08, [-84, 26, 0.08, 1, -20, -150]], [WEG + 0.11, [-84, 30, -0.05, 1, 24, -150]], [WEG + 0.17, [-84, 240, 0, 1, 0, -165]],
];
/** Das böse Auge nach dem Platzen: Größe, Lidkante, Blick, Pupille. Erst Schreck, dann fällt das Lid */
const AUGE = [[0, [14, -20, 0, 0.3]], [0.05, [41, -46, 0, 0.17], "auf"], [0.1, [40, -46, 0, 0.17]], [0.14, [33, 6, 4, 0.42]], [0.18, [36, -5, 4, 0.42], "auf"], [0.21, [36, -5, 4, 0.42]], [0.25, [36, -2, 13, 0.42]]];
/** Oberkante der Decke: neun Punkte x, y von der Hand bis zum Fußende */
const flach = (x0, x1, y) => Array.from({ length: 9 }, (_, i) => [mix(x0, x1, i / 8), y]).flat();
const BETT = [-16, -66, 10, -104, 44, -134, 82, -134, 116, -108, 146, -92, 174, -96, 196, -76, 206, -24], HAUBE = [-256, -38, -208, -126, -146, -204, -66, -234, -4, -176, 34, -104, 104, -128, 168, -96, 186, -22];
const DECKE = [
  [0.14, flach(4, 290, -10)], [0.23, [12, -84, 46, -112, 92, -74, 130, -30, 160, -14, 190, -12, 224, -12, 256, -12, 290, -12], "auf"],
  [0.32, [-8, -236, 28, -266, 70, -248, 112, -196, 150, -134, 188, -80, 222, -42, 254, -18, 286, -12], "auf"],
  [0.39, [-10, -192, 26, -240, 68, -256, 114, -240, 156, -200, 194, -150, 228, -98, 250, -54, 268, -16]], [LIEGT + 0.01, BETT], [ZU, BETT],
  [ZU + 0.09, HAUBE, "auf"], [WEG, HAUBE], [WEG + 0.05, [-216, -24, -186, -70, -140, -104, -84, -104, -34, -92, 14, -76, 66, -60, 116, -44, 140, -14]], [FLACH, flach(-196, 40, 16)],
];
/** wie weit die Vorderkante unter der Oberkante hängt: Matte in der Luft, Decke am Boden */
const TIEFE = [[0.14, [40]], [0.32, [58]], [0.39, [150]], [LIEGT, [270]]];
/** Platz vom Anker des Betts bis zum Mützenstern und bis zu den Zehen */
const KOPFSEITE = 312, BREIT = 600;
const BODEN = 18, HUEGEL = -150;

/** Lage des Betts: die Kante beim Spieler steht in der Welt fest, die Fußseite wächst mit dem Bild, solange die Kamera noch nah ist */
const rahmen = (c, s) => {
  const m = c.getTransform(), tor = s.dir > 0 ? GOAL_W : W - GOAL_W, sicht = s.dir * (((s.dir > 0 ? c.canvas.width : 0) - m.e) / m.a - tor);
  s.K = Math.min(s.gr, s.ende * s.k, (sicht - s.x0 - 36) / BREIT); s.X = tor + s.dir * (s.x0 + KOPFSEITE * s.K);
};
const bett = (c, s, fn) => { c.save(); c.translate(s.X, G); c.scale(s.dir * s.K, s.K); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
/** Standbild: ganz oder gar nicht, halb durchsichtig schienen Ball und Rumpf durch die Decke */
const deckend = (c, s, a) => { if (a.calm) c.globalAlpha = s.deck > 0.5 ? 1 : 0; };
const punkt = (s, x) => ({ x: s.X + s.dir * x * s.K, y: G - 20 * s.K });

/** Schlafanzug: gestreifter Schlauch, die Streifen folgen der Biegung */
const stoff = (c, pfad, w) => { c.beginPath(); pfad(c); strich(c, w + 11, INK); strich(c, w, "#f2f7ff"); c.save(); c.lineCap = "butt"; c.setLineDash([13, 17]); strich(c, w, BLAU); c.restore(); };
const pfote = (c, x, y, rot, sc) => at(c, x, y, rot, sc, () => blit(c, layer("mw-pfote", -46, -66, 48, 24, q => {
  for (const [a, b, w] of [[-26, -26, -0.4], [-9, -38, -0.1], [11, -38, 0.12], [28, -24, 0.45]]) at(q, a, b, w, 1, () => shape(q, u => { u.moveTo(-9, 8); u.quadraticCurveTo(-6, -14, 0, -22); u.quadraticCurveTo(6, -14, 9, 8); }, "#fff", INK, 4));
  shape(q, u => { u.moveTo(-18, 14); u.bezierCurveTo(-46, 0, -38, -34, -22, -32); u.quadraticCurveTo(-10, -46, 0, -36); u.quadraticCurveTo(12, -46, 22, -30); u.bezierCurveTo(42, -28, 38, 4, 18, 14); u.closePath(); }, ROSA, INK, L);
  q.beginPath(); for (const a of [-10, 4, 17]) { q.moveTo(a, -28); q.lineTo(a, -15); } strich(q, 3.5, INK); shape(q, ell(-20, -18, 6, 4, -0.7), "#ffd3da", null);
})));

/** Auge mit Lid: lid Höhe der Lidkante, schief zur Nase hin gesenkt */
const augapfel = (c, x, r, lid, blick, pup, schief) => {
  const y = -6; shape(c, ell(x, y, r), "#fff", null);
  shape(c, ell(x + blick, y + 5, r * pup), INK, null); shape(c, ell(x + blick + r * pup * 0.3, y + 5 - r * pup * 0.3, r * pup * 0.35), "#fff", null);
  inside(c, ell(x, y, r), () => shape(c, poly([[x - 50, y - 60], [x + 50, y - 60], [x + 50, y + lid + schief], [x - 50, y + lid - schief]]), FELLD, INK, 6));
  shape(c, ell(x, y, r), null, INK, L); c.beginPath(); c.arc(x, y + 5, r + 3, 0.7, 2.4); strich(c, 4, FELLD);
};
/** Gesicht: wach (müde und sauer), zu (selig), boese (ein Auge zu, das andere zeichnet glotzauge) */
const gesicht = (c, art) => blit(c, layer("mw-kopf" + art, -84, -110, 116, 82, q => {
  const k = u => { u.moveTo(-68, 4); u.bezierCurveTo(-70, -72, 40, -84, 62, -32); u.quadraticCurveTo(78, -12, 90, -8); u.quadraticCurveTo(106, 12, 88, 34); u.quadraticCurveTo(66, 58, 34, 62); u.bezierCurveTo(-10, 78, -66, 58, -68, 4); u.closePath(); };
  shape(q, k, FELL, null);
  inside(q, k, () => { shape(q, ell(-50, 52, 66, 34, 0.5), FELLD, null); shape(q, ell(56, 36, 54, 31, -0.2), HELL, null); shape(q, ell(-34, 32, 15, 10), "rgba(255,120,160,.5)", null); });
  shape(q, k, null, INK, L + 1);
  q.beginPath();
  if (art === "zu") { q.moveTo(18, 36); q.quadraticCurveTo(44, 62, 74, 38); q.moveTo(12, 40); q.lineTo(22, 32); } else { q.moveTo(26, 50); q.quadraticCurveTo(48, 30, 72, 46); }
  strich(q, 6, INK);
  if (art === "wach") { augapfel(q, -8, 25, -10, 5, 0.42, 5); augapfel(q, 43, 22, -10, 5, 0.42, -5); }
  else for (const [x, r] of art === "zu" ? [[-8, 30], [43, 22]] : [[45, 20]]) { q.beginPath(); q.moveTo(x - r * 0.8, -8); q.quadraticCurveTo(x, 16, x + r * 0.8, -8); strich(q, 8, INK); }
  shape(q, ell(88, 10, 23, 20), NASE, INK, L); shape(q, ell(93, 2, 8, 5, -0.4), "#ffe0e6", null);
}));
const glotzauge = (c, q) => { const [r, lid, blick, pup] = lage(AUGE, q); augapfel(c, -10, r, lid + (q < 0.18 ? 0 : Math.sin(q * 60) * 1.6), blick + (q < 0.1 ? Math.sin(q * 90) * 2.5 : 0), pup, 10); };
/** Schlafmütze: Zipfel hinter dem Gesicht, Haube davor */
const zipfel = (c, zx, zy) => {
  shape(c, q => { q.moveTo(-50, -48); q.bezierCurveTo(-66, -100, mix(-40, zx, 0.6), zy - 34, zx, zy); q.bezierCurveTo(mix(-30, zx, 0.6), zy + 26, -40, -50, 10, -60); q.closePath(); }, BLAUD, INK, L);
  at(c, zx, zy + 6, zx * 0.012, 1, () => blit(c, layer("mw-stern", -34, -34, 34, 34, q => { shape(q, star(0, 0, 13, 27), COL.gold, INK, L); shape(q, ell(-4, -5, 5, 3, -0.6), "#fffbe0", null); })));
};
const haube = c => blit(c, layer("mw-muetze", -84, -122, 80, -16, q => {
  const k = u => { u.moveTo(-62, -28); u.bezierCurveTo(-74, -122, 40, -128, 58, -48); u.quadraticCurveTo(-4, -56, -62, -28); };
  shape(q, k, BLAU, null); inside(q, k, () => { shape(q, ell(-64, -60, 26, 60, 0.3), BLAUD, null); for (const [x, y] of [[-32, -66], [4, -82], [34, -68]]) shape(q, star(x, y, 5, 11), "#fff3a8", null); }); shape(q, k, null, INK, L + 1);
  rohr(q, u => { u.moveTo(-64, -28); u.quadraticCurveTo(0, -60, 60, -46); }, 13, "#fff");
}));
/** Fuß mit Sohle zum Betrachter, Ferse unten */
const fuss = (c, x, rot, sx) => at(c, x, -4, rot, sx, () => blit(c, layer("mw-fuss", -44, -112, 44, 8, q => {
  for (const [a, b, r] of [[-23, -80, 12], [-6, -88, 10], [9, -86, 9], [20, -79, 8], [28, -69, 7]]) shape(q, ell(a, b, r, r * 1.25, a * 0.012), ROSA, INK, L);
  shape(q, u => { u.moveTo(0, 0); u.bezierCurveTo(-26, 0, -20, -28, -24, -42); u.bezierCurveTo(-44, -84, -8, -86, 4, -82); u.bezierCurveTo(46, -80, 34, -48, 21, -34); u.bezierCurveTo(20, -20, 24, 0, 0, 0); u.closePath(); }, ROSA, INK, L);
  shape(q, u => { u.moveTo(-22, -58); u.bezierCurveTo(-26, -78, 28, -78, 25, -58); u.bezierCurveTo(16, -46, -12, -44, -22, -58); u.closePath(); }, ROSAD, null); shape(q, ell(0, -15, 11, 9), ROSAD, null);
})), Math.abs(sx));
const wurm = (c, x, y, h, neig, wach) => at(c, x, y, neig, h, () => {
  rohr(c, q => { q.moveTo(0, 16); q.bezierCurveTo(-18, -14, 16, -28, 0, -56); }, 30, "#ff8a5f");
  c.beginPath(); c.moveTo(-14, -14); c.lineTo(6, -18); c.moveTo(-8, -30); c.lineTo(16, -32); strich(c, 4, "#c9543a");
  if (wach) { for (const e of [-11, 11]) { shape(c, ell(e, -62, 13, 15), "#fff", INK, 4); shape(c, ell(e - 2, -60, 5), INK, null); } shape(c, ell(0, -40, 5, 6), MUND, INK, 3); }
  else { c.beginPath(); for (const e of [-9, 9]) { c.moveTo(e - 6, -58); c.quadraticCurveTo(e, -50, e + 6, -58); } c.moveTo(-4, -43); c.quadraticCurveTo(0, -39, 4, -43); strich(c, 4.5, INK); }
  shape(c, q => { q.moveTo(-19, -72); q.bezierCurveTo(-16, -104, 10, -110, 34, -92); q.quadraticCurveTo(20, -90, 19, -72); q.closePath(); }, COL.gold, INK, 4); shape(c, ell(35, -90, 7), "#fff", INK, 3.5);
});

/** Loch im Platz, wo der Rasen fehlt */
const grube = (c, x0, x1) => {
  if (x1 - x0 < 30) return;
  const n = Math.round((x1 - x0) / 26), r = rng(5), oben = [], unten = [];
  for (let i = 0; i <= n; i++) { const q = i / n, b = Math.max(0, Math.sin(Math.PI * q)) ** 0.4; oben.push([mix(x0, x1, q), 10 - 34 * b + r(-4, 4)]); unten.unshift([mix(x0, x1, q), 14 + 36 * b + r(-4, 4)]); }
  const p = poly([...oben, ...unten]); shape(c, p, ERDED, INK, L + 2);
  inside(c, p, () => { c.translate(0, 15); shape(c, p, "#b0764a", "#3c1f10", 4); c.fillStyle = "#c9925f"; c.beginPath(); for (let i = 0; i < 16; i++) { const x = r(-270, 310), y = r(-6, 26); c.moveTo(x + 9, y); c.ellipse(x, y, r(5, 10), r(3, 5), 0, 0, TAU); } c.fill(); });
};
const huegel = (c, teil) => blit(c, layer("mw-huegel" + teil, -132, -70, 132, 34, q => {
  if (!teil) { shape(q, ell(0, -46, 82, 17), "#3a2016", INK, L); return; }
  const h = u => { u.moveTo(-124, 24); u.quadraticCurveTo(-98, 0, -82, -46); u.quadraticCurveTo(0, -14, 82, -46); u.quadraticCurveTo(98, 0, 124, 24); u.quadraticCurveTo(0, 36, -124, 24); u.closePath(); };
  shape(q, h, ERDE, INK, L + 1); inside(q, h, () => { shape(q, ell(-40, 34, 130, 24), ERDED, null); const r = rng(8); for (let i = 0; i < 12; i++) shape(q, ell(r(-90, 90), r(-26, 12), r(6, 13), r(4, 8)), i % 2 ? "#c9925f" : ERDED, null); });
}));

/** Farbe des Bodens unter dem Bett, frisch vom Canvas auf einen Bildpunkt verkleinert: so ist die Decke in jeder Arena der Platz selbst */
const farbe = (c, s) => {
  const b = s.boden ||= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }), q = b.getContext("2d"), m = c.getTransform(), k = Math.abs(m.a), w = 200 * k;
  q.imageSmoothingQuality = "high"; q.drawImage(c.canvas, clamp(m.e - w / 2, 0, c.canvas.width - w), m.f - 50 * k, w, 60 * k, 0, 0, 1, 1);
};
/** Der Boden als Decke: P Oberkante, tief Höhe der Vorderseite, voll 0..1 wie viel Körper darunter liegt, kopf 0..1 ob auch der Kopf, dick 0..1 Dicke der Kante */
const decke = (c, P, tief, voll, kopf, boden, dick) => {
  const n = P.length, unten = ([x, y]) => [x + 8, Math.min(BODEN, y + tief)], U = P.map(unten).reverse(), ort = (i, v) => { const [x, y] = P[i], [x1, y1] = unten(P[i]); return [mix(x, x1, v), mix(y, y1, v)]; };
  const zug = (q, l) => { for (let i = 1; i < n - 1; i++) q.quadraticCurveTo(l[i][0], l[i][1], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); q.lineTo(l[n - 1][0], l[n - 1][1]); };
  const kante = l => { c.beginPath(); c.moveTo(l[0][0], l[0][1]); zug(c, l); }, d = q => { q.moveTo(P[0][0], P[0][1]); zug(q, P); q.lineTo(U[0][0], U[0][1]); zug(q, U); q.closePath(); };
  c.beginPath(); d(c); strich(c, 38 * dick, INK); strich(c, 24 * dick, "#b0764a");
  inside(c, d, () => {
    c.drawImage(boden, -400, -400, 800, 500);
    // Bahnen im Wechsel satter und heller als der Platz, damit sich die Decke auch vom hellen Sand abhebt
    c.globalCompositeOperation = "color-burn"; c.fillStyle = "#d0d0d0"; c.fillRect(-400, -400, 800, 500); c.globalCompositeOperation = "color-dodge"; c.fillStyle = "#404040"; c.beginPath();
    for (let i = 1; i < n - 1; i += 2) { const [x, y] = P[i], [x1, y1] = P[i + 1], u = unten(P[i]), v = unten(P[i + 1]); c.moveTo(x, y - 40); c.lineTo(x1, y1 - 40); c.lineTo(v[0], v[1] + 20); c.lineTo(u[0], u[1] + 20); c.closePath(); }
    c.fill(); c.globalCompositeOperation = "source-over";
    const [x, y] = ort(2, 0), [x1, y1] = ort(2, 1); c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x1, y1 + 20); strich(c, 16, "#fff");
    kante(U); strich(c, 44, "rgba(14,24,60,.2)");
    if (voll > 0) {
      const deckung = c.globalAlpha;
      c.globalAlpha *= voll * (1 - kopf * 0.7); c.beginPath(); c.moveTo(...ort(0, 0)); c.lineTo(...ort(0, 1)); strich(c, 62, "rgba(14,24,60,.28)");
      for (const [a, b, e, w] of [[ort(1, 0.25), ort(2, 0.5), ort(4, 0.34), 16], [ort(1, 0.6), ort(3, 0.9), ort(5, 0.62), 20], [ort(7, 0.12), ort(6, 0.42), ort(6, 0.9), 14]]) shape(c, q => { q.moveTo(...a); q.quadraticCurveTo(...b, ...e); q.quadraticCurveTo(b[0] - w * 0.4, b[1] + w, ...a); }, "rgba(14,24,60,.3)", null);
      // Kopf unter der Decke: Schatten in der Kuhle am Hals
      if (kopf > 0) { c.globalAlpha = deckung * voll * kopf; const [x, y] = P[5]; shape(c, q => { q.moveTo(x - 4, y - 30); q.quadraticCurveTo(x - 6, y + 50, x - 96, y + 92); q.quadraticCurveTo(x + 10, y + 86, x + 34, y - 20); q.closePath(); }, "rgba(14,24,60,.34)", null); }
      c.globalAlpha = deckung;
    }
    kante(P); strich(c, 46, "rgba(255,255,220,.22)"); kante(P); strich(c, 20, "rgba(255,255,235,.75)");
  });
  c.beginPath(); for (const [i, v] of [[3, 0.42], [5, 0.72], [6, 0.3]]) { const [x, y] = ort(i, v); for (const [u, h] of [[-9, 14], [0, 20], [9, 14]]) { c.moveTo(x + u, y); c.lineTo(x + u * 1.5, y - h * dick); } } strich(c, 5 * dick, "rgba(14,24,60,.5)");
};
/** Umgeschlagener Saum an der offenen Kante: die Erdseite */
const saum = (c, [x, y], [x1, y1]) => {
  const n = Math.hypot(x1 - x, y1 - y) || 1, u = (y1 - y) / n, v = (x - x1) / n;   // u, v zeigt in die Decke hinein
  rohr(c, q => { q.moveTo(x, y); q.bezierCurveTo(mix(x, x1, 0.3) - u * 20, mix(y, y1, 0.3) - v * 20, mix(x, x1, 0.65) + u * 2, mix(y, y1, 0.65) + v * 2, x1, y1); }, 22, "#b0764a");
  c.fillStyle = ERDED; c.beginPath(); for (const [k, q] of [[0.14, -4], [0.32, -12], [0.5, -4], [0.68, -8], [0.86, 0]]) { const a = mix(x, x1, k) + u * q, b = mix(y, y1, k) + v * q; c.moveTo(a + 4, b); c.arc(a, b, 4, 0, TAU); } c.fill();
};

/** Staub beim Abtauchen, k 0..1: rollt flach nach beiden Seiten weg. Gezeichnet, denn Teilchen sind so kurz vor Schluss fast durchsichtig */
const erdstaub = (c, k) => {
  const r = rng(21), weit = eo(k), wolken = [];
  for (let i = 0; i < 12; i++) { const q = (i >> 1) / 5; wolken.push([(i % 2 ? 1 : -1) * (40 + (70 + 130 * q) * weit), 14 - r(0, 10), r(34, 46) * (1 - q * 0.55) * (1 - k * k), 0.42]); }
  for (const [f, w, hell] of [[INK, 5 * (1 - k), 1], ["#d9b384", 0, 1], ["#f3dcb8", 0, 0.62]]) { c.fillStyle = f; c.beginPath(); for (const [x, y, g, h] of wolken) { c.moveTo(x + g * hell * 1.3 + w, y); c.ellipse(x, y - g * h * (1 - hell) * 0.7, g * hell * 1.3 + w, g * hell * h + w, 0, 0, TAU); } c.fill(); }
  for (let i = 0; i < 8; i++) { const g = r(8, 13) * (1 - k * 0.5); at(c, (i % 2 ? 1 : -1) * (30 + r(30, 150) * weit), -Math.sin(k * 2.8) * r(50, 120), r(0, 6) + k * 5, 1, () => shape(c, poly([[-g, -g * 0.6], [g * 0.7, -g], [g, g * 0.6], [-g * 0.5, g]]), ERDE, INK, 4)); }
};

export const react = {
  // Der Schütze macht „psst“: Handschuh mit Zeigefinger vor dem Mund
  psst: (p, r, k, e) => ({
    mood: "happy",
    front: c => at(c, p.x + p.dir * r * 0.3, p.y + r * (0.98 + 0.5 * (1 - back(k * 5))) + Math.sin(k * 9) * 2, p.dir * 0.08, r / 54 * e, () => {
      c.lineJoin = c.lineCap = "round"; rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -31); }, 11, "#fff"); shape(c, ell(0, 6, 17, 14), "#fff", INK, 4);
      c.beginPath(); for (const y of [0, 8]) { c.moveTo(-15, y); c.lineTo(-3, y + 1); } strich(c, 3, INK);
    }),
  }),
  grinst: (p, r, k, e) => ({ mood: "happy", rot: Math.sin(k * 11) * 0.06 * e }),
};
export default {
  dur: 1.6, still: 0.84, hoch: 345, ball: true, react: { opp: ["grinst", 0.94], me: ["psst", 0.68] },
  // Das Bett ist breit: es passt mit Abstand zwischen, vor oder hinter die Spieler, lieber etwas kleiner als weit weg vom Tor
  start(s) {
    const tor = s.dir > 0 ? GOAL_W : W - GOAL_W, best = { wert: -99 };
    for (let k = 1; k > 0.56; k -= 0.04) for (let x0 = 40; x0 < 1000; x0 += 10) {
      const b = BREIT * k * s.ende, eng = s.pos.reduce((n, p) => { const x = (p - tor) * s.dir; return Math.max(n, Math.min(x + 92 - x0, x0 + b + 94 - x)); }, 0), wert = k - Math.abs(x0 + b / 2 - 580) / 800 - Math.max(0, x0 + b - 1300) / 450 - eng / 8;
      if (wert > best.wert) Object.assign(best, { k, x0, wert });
    }
    s.k = best.k; s.x0 = best.x0;
  },
  back(c, s, a) {
    const t = s.t; rahmen(c, s); if (t < 0.14) return;
    deckend(c, s, a);
    bett(c, s, () => {
      if (t < 0.9 || !s.boden) farbe(c, s);   // danach ist das Blitzbild weg und der Boden ändert sich nicht mehr
      const zu = smooth((t - WEG) / 0.09), p = lage(DECKE, t), x0 = mix(mix(4, -290, smooth((t - 0.23) / 0.16)), -196, zu), x1 = mix(286, 28, zu);
      c.scale(1, 1 - smooth((t - 1.55) / 0.05));
      shape(c, ell((x0 + x1) / 2, 16, (x1 - x0) / 2 + 34, 44), "rgba(8,24,40,.3)", null); grube(c, x0, Math.max(x1, p[16] + 22));
    });
  },
  front(c, s, a) {
    const t = s.t, liegt = smooth((t - 0.32) / 0.13), unter = smooth((t - ZU) / 0.08), weg = smooth((t - WEG) / 0.07), platz = t - PLATZ, schlaf = t > LIEGT && platz < 0, da = t > 0.03;
    const stoss = (t0, d) => (t > t0 ? Math.sin(Math.min(1, (t - t0) / d) * Math.PI) : 0), plumps = stoss(LIEGT, 0.12), schreck = stoss(PLATZ, 0.13), kuschel = stoss(ZU + 0.09, 0.12), atem = schlaf ? Math.sin((t - 0.5) * 13) * smooth((t - 0.5) / 0.1) : 0;
    const brocken = (n, x, dx, vy, seed) => { const r = rng(seed); r(); for (let i = 0; i < a.n(n); i++) a.P({ type: "rock", ...punkt(s, x + r(-dx, dx)), vx: r(-420, 420), vy: r(-vy, -vy * 0.4), life: r(0.4, 0.8), size: r(7, 16), col: i % 3 ? ERDE : ERDED, g: 1900, rot: r(0, 6), vr: 8 }); };
    rahmen(c, s);
    einmal(s, "raus", 0.03, () => { a.shake(8); brocken(16, HUEGEL, 40, 820, 3); });
    einmal(s, "riss", 0.22, () => { a.shake(9); brocken(12, 120, 160, 650, 4); });
    einmal(s, "plumps", LIEGT, () => { a.shake(14); for (let i = 0; i < a.n(14); i++) { const u = rand(-1, 1); a.P({ type: "smoke", ...punkt(s, u * 280), vx: u * s.dir * 260, vy: rand(-120, -20), life: rand(0.4, 0.75), size: rand(12, 24), col: "rgba(255,255,255,.6)", drag: 3 }); } });
    einmal(s, "weg", WEG + 0.08, () => a.shake(8));
    deckend(c, s, a);
    const [kx, ky0, krot, ks, zx, zy] = lage(KOPF, t), ky = ky0 + atem * 4 + plumps * 12 + kuschel * 8, p = lage(DECKE, t), tief = lage(TIEFE, t)[0];
    const P = Array.from({ length: 9 }, (_, i) => [p[i * 2], p[i * 2 + 1] - (atem * 9 + schreck * 14 - plumps * 24 - kuschel * 12) * Math.sin(i / 8 * Math.PI)]), [hx, hy] = P[0], ho = Math.min(BODEN, hy + tief) - hy, greift = liegt * (1 - unter);
    bett(c, s, () => {
      // Der Ball fliegt mit aus dem Hügel, wird Kissen, gibt unter dem Kopf nach und ploppt beim Abtauchen heraus
      const flug = clamp((t - 0.03) / 0.24, 0, 1), plopp = clamp((t - WEG - 0.03) / 0.16, 0, 1), druck = liegt * (1 - smooth((t - WEG) / 0.04)) * (0.13 + plumps * 0.1 - schreck * 0.12);
      if (da) at(c, mix(HUEGEL, -232, flug) - plopp * 10, 8 - 62 * (1 - druck) - Math.sin(flug * Math.PI) * 90 - Math.sin(plopp * Math.PI) * 170, 0, 1 + druck * 0.7, () => drawBall(c, s.skin, 0, 0, 62, flug * -5 - plopp * 4), 1 - druck);
      const hk = back((t - 0.01) / 0.11), platt = 1 - liegt; if (t > 0.02 && platt > 0.05) at(c, HUEGEL, 0, 0, hk, () => huegel(c, 0), hk * platt);
      // Beine: beim Zudecken wird die Decke unten zu kurz, die Zehen spielen, dann mit einem Zug hinein
      const f = back((t - LIEGT + 0.03) / 0.12), wk = Math.sin(t * 21) * (unter > 0.5 ? 1.8 : 0.8) + schreck * 2;
      if (f > 0.02 && weg < 1) { const x = mix(90, 210, f) + unter * 6 - weg * 190; stoff(c, q => { q.moveTo(80, -34); q.lineTo(x + 6, -30); }, 56); fuss(c, x + 36, 0.2 + wk * 0.09, 1); fuss(c, x, -0.1 - wk * 0.09, -1); }
      if (da && unter < 0.3) {
        const rumpf = () => stoff(c, q => { q.moveTo(mix(HUEGEL, 70, liegt), mix(60, -52, smooth(liegt * 2.5))); q.quadraticCurveTo(mix(HUEGEL, -10, liegt), mix(-60, -58, liegt), kx + mix(-8, 74, liegt), mix(ky + 30, -54, liegt)); }, mix(104, 122, liegt));
        if (liegt < 1) inside(c, q => q.rect(-500, -600, 1000, mix(570, 626, smooth(liegt * 2.5))), rumpf); else rumpf();
        if (greift > 0.5) stoff(c, q => { q.moveTo(-70, -80); q.quadraticCurveTo(-30, -122, 18, P[2][1] + 4 - schreck * 26); }, 40);   // hinterer Arm, greift über die Deckenkante
      }
      if (t > 0.02 && platt > 0.05) at(c, HUEGEL, 0, 0, hk, () => huegel(c, 1), hk * platt);
      const griff = smooth((t - 0.14) / 0.06), arm = v => stoff(c, q => { q.moveTo(kx + 40 - v * 30, ky + 84); q.quadraticCurveTo(kx + 84 + v * 20, ky + 104, mix(kx + 60, hx - 6, griff), mix(ky + 100, hy + ho * v, griff)); }, 36);
      if (t > 0.14 && liegt < 0.9) { arm(0.2); arm(0.75); }
      if (da) inside(c, q => q.rect(-600, -700, 1300, liegt ? 712 : 670), () => at(c, kx, ky, krot, 1.4, () => {
        const w = t < 0.3 ? Math.sin((t - 0.05) * 15) * -16 : atem * 8 - plumps * 18 + (unter > 0.9 ? Math.sin(t * 19) * 6 : 0);
        zipfel(c, zx + w * 0.4, zy + w); gesicht(c, t < 0.42 ? "wach" : platz < 0 ? "zu" : "boese"); if (platz >= 0) glotzauge(c, platz); haube(c);
      }, 1.4 * ks));
      // Der Wurm liegt mit im Bett, duckt sich mit weg und lugt noch einmal heraus
      const w = back((t - 0.5) / 0.12) * (1 - weg), duck = unter * (1 - 0.62 * smooth((t - ZU - 0.12) / 0.05));
      if (w > 0.05) wurm(c, mix(158, 100, unter), mix(P[5][1], P[6][1], unter) + 8 + duck * 74, w * (1 + schreck * 0.25), schlaf && t > 0.62 ? 0.24 + atem * 0.05 : 0, t < 0.62 || platz > 0);
      if (t > 0.14 && t < FLACH) {
        decke(c, P, tief, liegt * (1 - weg), unter * (1 - weg), s.boden, 1 - smooth((t - FLACH + 0.04) / 0.04));
        const halt = 1 - weg, x1 = mix(hx - 4, P[2][0] - 4, liegt), y1 = mix(hy + ho * 0.2, P[2][1] + mix(4 - schreck * 26, 24, unter), liegt), x2 = mix(hx - 8, hx + mix(34, 24, unter), liegt), y2 = mix(hy + ho * 0.78, hy + mix(ho * 0.56, -34, unter), liegt);
        if (halt > 0.05) {
          saum(c, [mix(hx, P[2][0], unter), mix(hy, P[2][1], unter)], [hx, mix(hy + ho, hy + 10, unter)]);
          if (greift > 0.5) stoff(c, q => { q.moveTo(-96, -62); q.quadraticCurveTo(-60, 2, x2 - 20, y2 + 6); }, 48);
          pfote(c, x1, y1, mix(0.6, mix(1.95, 2.4, unter), liegt), halt); pfote(c, x2, y2, mix(0.8, mix(1.2, 2.2, unter), liegt), 1.08 * halt);
        }
      }
      const puff = (t - WEG - 0.04) / 0.14; if (puff > 0 && puff < 0.85) at(c, -84, 0, 0, 1, () => erdstaub(c, puff));
      // Nasenblase, bis sie platzt
      const bl = smooth((t - 0.48) / 0.2), nx = kx + 124, ny = ky - 24;
      if (bl > 0.05 && platz < 0) { const r = 10 + 50 * bl + atem * 7 * bl; shape(c, ell(nx + r * 0.5, ny - r * 0.95, r), "rgba(196,242,255,.82)", INK, L); c.beginPath(); c.arc(nx + r * 0.5, ny - r * 0.95, r - 7, 0, TAU); strich(c, 5, "#fff"); shape(c, ell(nx + r * 0.2, ny - r * 1.32, r * 0.24, r * 0.14, -0.7), "#fff", null); }
      if (platz >= 0 && platz < 0.12) { const r0 = mix(26, 62, eo(platz / 0.12)); c.beginPath(); for (let i = 0; i < 9; i++) { const v = i / 9 * TAU; c.moveTo(nx + 27 + Math.cos(v) * r0, ny - 51 + Math.sin(v) * r0); c.lineTo(nx + 27 + Math.cos(v) * (r0 + 24), ny - 51 + Math.sin(v) * (r0 + 24)); } strich(c, 16, INK); strich(c, 8, "#d6f6ff"); }
    });
  },
};
/** Bilder: Plopp 0,03 · Knurren 0,12 · Reißen 0,22 · Plumps 0,46 · Schnarchen 0,52 · Blase platzt 0,88 · Knurren 1,0 · Decke zu 1,15 · Wurm lugt 1,28 · Füße rein 1,42 · Ball ploppt 1,45 · Staub 1,48 */
export const ton = ({ osc, noise }) => {
  osc("sine", 160, 620, 0.09, 0.4, 0.03); osc("sawtooth", 105, 78, 0.1, 0.1, 0.12);
  noise(0.2, 0.45, "bandpass", 700, 0.8, 0.22, 2600); osc("sine", 120, 48, 0.24, 0.6, 0.46); noise(0.16, 0.4, "lowpass", 600, 0.8, 0.46, 180);
  osc("sawtooth", 62, 96, 0.28, 0.16, 0.52); noise(0.28, 0.25, "bandpass", 420, 3, 0.52, 760);
  osc("sine", 1300, 260, 0.06, 0.4, 0.88); osc("sawtooth", 130, 84, 0.14, 0.16, 1); noise(0.14, 0.35, "bandpass", 1500, 0.8, 1.15, 500);
  osc("sine", 640, 980, 0.05, 0.16, 1.28); osc("sine", 700, 180, 0.08, 0.3, 1.42); osc("sine", 220, 760, 0.08, 0.35, 1.45); noise(0.1, 0.35, "lowpass", 800, 0.8, 1.48, 200);
};
