// Schleudergang: Die Waschmaschine wäscht Ball und Socken, pustet den Gegner zur Flauschkugel auf und kriegt den Flausch als Bart
import {
  ENDE, G, HR, INK, TAU, W, abstand, back, bei, blit, bogen, box, clamp, drawBall, drawHead, einmal, ell, eo, feder, feld, form, gefuellt, inside, layer,
  linie, mix, rng, schatten, shape, smooth,
} from "../../zeichnen.js";

const R = 86, CY = -122, D = 300, KY = -152, KOPF = 74;   // Trommel: Radius, Höhe; Flauschkugel: Abstand, Höhe, Kopf
// Ablauf: Landung, Ball hinein, Tür zu, Druck, Tür auf, Treffer, Luftholen, Niesen, Bart sitzt, Zwinkern, Ducken
const RUMS = 0.12, SCHLUCK = 0.13, ZU = 0.28, DRUCK = 0.42, AUF = 0.54, TREFF = 0.59, LUFT = 0.76, NIES = 0.9, KLATSCH = 1.07, ZWINKER = 1.29, DUCK = 1.44;
const LILA = "#8e6bff", ROSA = "#ff4f7d", GELB = "#ffb400", WEISS = ["#8fa8d0", "#cfdef5", "#fff"];
/** Flausch in der Teamfarbe des Gegners: dunkel, mittel, hell */
const farbe = s => (s.i ? ["#e8701c", "#ffa04c", "#ffcf88"] : ["#0c9fc4", "#35d6f0", "#a4f4ff"]);
/** 0 bis 1 von a bis b */
const zeit = (s, a, b) => clamp((s.t - a) / (b - a), 0, 1);
/** Punkt im Kreis: Winkel, Radius */
const rund = (u, r) => [Math.cos(u) * r, Math.sin(u) * r];
/** Das Standbild erscheint als Ganzes, sonst schiene das Feld durch die Figuren */
const da = s => s.deck >= 0.5;
/** Um die Maschine, der Gegner steht rechts; s.f spiegelt */
const buehne = (c, s, fn) => { if (da(s)) feld(c, s, () => { c.globalAlpha = 1; c.translate(s.X, 0); c.scale(s.f, 1); fn(); }); };
/** Ort in der Welt -> auf der Bühne */
const ort = (s, x, y) => [(abstand(s, x) / s.gr - s.X) * s.f, (y - G) / s.gr];
const ebene = (c, name, x0, y0, x1, y1, malen) => blit(c, layer("waschmaschine-" + name, x0, y0, x1, y1, malen));

// --- Flausch ---
/** Rand aus n Wülsten */
const bausch = (n, r0, r1, seed) => c => {
  const z = rng(seed), l = Array.from({ length: n }, (_, i) => (i + z(-0.22, 0.22)) / n * TAU);
  form(rund(l[0], r0), ...l.map((u, i) => {
    const v = l[i + 1] ?? l[0] + TAU, h = mix(r0, r1, z(0.93, 1.53));
    return [...rund(mix(u, v, -0.12), h), ...rund(mix(u, v, 1.12), h), ...rund(v, r0)];
  }))(c);
};
/** Wolke aus Kreisen [x, y, r]: Kontur, Fläche, helle Oberseite */
const flauschwolke = (c, l, f) => {
  const kreise = d => q => { for (const [x, y, r] of l) if (r > 5) { const g = r - d, v = y - d * 0.6; q.moveTo(x + g, v); q.arc(x, v, g, 0, TAU); } };
  shape(c, kreise(0), null, INK, 7); shape(c, kreise(0), f[1], null); shape(c, kreise(5), f[2], null);
};
const flocke = (c, f, x, y, r, rot) => r > 5 && bei(c, x, y, rot, r / 24, () => ebene(c, "flocke" + f[1], -34, -34, 34, 34, k => {
  flauschwolke(k, [[-11, -7, 12], [7, -11, 13], [13, 6, 11], [-3, 11, 13], [-14, 6, 9]], f);
}));
/** n Flocken fliegen im Kranz auseinander, k 0 bis 1 */
const kranz = (c, f, x, y, n, r0, weit, gr, k) => {
  if (k < 1) for (let i = 0; i < n; i++) {
    const v = i / n * TAU + 0.3, r = r0 + eo(k) * weit;
    flocke(c, f, x + Math.cos(v) * r, Math.min(-12, y + Math.sin(v) * r * 0.75), (gr + i % 3 * 6) * bogen(k ** 0.5), v + k * 2);
  }
};
/** Flauschkugel oder der Ring, den er davonniest */
const flausch = (c, f, ring) => ebene(c, "flausch" + f[1] + ring, -176, -166, 176, 166, k => {
  shape(k, bausch(17, 118, 146, 21), f[0], INK, 7); k.translate(-4, -7);
  shape(k, bausch(16, 108, 136, 8), f[1], null); shape(k, bausch(14, 88, 116, 14), f[2], null);
  for (let i = 0; i < 17; i++) shape(k, q => q.arc(...rund(i * 0.37, 102 + i % 3 * 8), 9 + i % 2 * 3, i * 2.4, i * 2.4 + 3.6), null, f[0], 4.5);
  if (!ring) return;
  const innen = bausch(12, 79, 68, 5);
  k.globalCompositeOperation = "destination-out"; shape(k, innen, INK, null); k.globalCompositeOperation = "source-over"; shape(k, innen, null, INK, 6);
});
/** Vollbart und Zwirbelbart; die Trommel bleibt als Mund offen */
function bart(c, f, zwirbel) {
  ebene(c, "bart" + f[1], -150, -90, 150, 140, k => {
    const spitzen = [[-136, 22], [-118, 66], [-82, 98], [-42, 112], [0, 132], [42, 112], [82, 98], [118, 66], [136, 22]];
    const zotteln = spitzen.flatMap(([x, y], i) => {
      const [a, b] = spitzen[i - 1] || [-140, -20]; return [[mix(a, x, 0.4), mix(b, y, 0.8), x, y], [x * 0.96 + 4, y * 0.92, x * 0.84 + 13, y * 0.84 - 2]];
    });
    const p = form([-112, -70], [-118, -20], ...zotteln, [118, -20], [112, -70], [70, -40], [88, 70, -88, 70, -70, -40]);
    gefuellt(k, p, f[1], () => bei(k, 0, -13, 0, 1, () => shape(k, p, f[2], null)));
    for (const [x, y] of spitzen) shape(k, linie([x * 0.74, y * 0.62 + 4], [x * 0.86, y * 0.82 + 2]), null, f[0], 4.5);
  });
  for (const v of [-1, 1]) bei(c, 0, -54, v * zwirbel, v * 1.12, () => ebene(c, "zwirbel" + f[1], -12, -60, 150, 44, k => {
    shape(k, form([-4, -20], [22, -50, 64, -44, 84, -16], [98, 2, 118, -10, 112, -46], [150, -6, 124, 38, 78, 32], [42, 30, 14, 20, -4, 8]), f[2], INK, 6);
    shape(k, linie([24, -6], [56, -12, 74, 12]), null, f[0], 5);
  }), 1.12);
}

// --- Socke, Ball und Schuhe ---
const socke = (c, col) => ebene(c, "socke" + col, -40, -52, 60, 48, k => {
  const p = form([-26, -40], [14, -40], [12, 2], [48, 2, 48, 24], [46, 40, 18, 40], [-8, 40], [-30, 38, -27, 12]);
  gefuellt(k, p, col, () => { for (const q of [box(-40, -24, 80, 11), box(-40, -3, 80, 11), ell(48, 26, 16, 20), ell(-24, 36, 16)]) shape(k, q, "#fff", null); }, 5);
  shape(k, box(-32, -48, 52, 15), "#fff", INK, 4.5);
});
const schuh = (c, col) => ebene(c, "schuh" + col, -36, -36, 46, 8, k => {
  shape(k, form([-24, -28], [2, -30], [10, -18, 26, -16], [42, -12, 40, 0], [-26, 0]), col, INK, 4.5); shape(k, box(-28, -6, 70, 9, 4), "#fff", INK, 3.5);
});
const BALL = 32;
/** Der Ball fliegt aus dem Tor in die Trommel; nach dem Plopp hopst er mit Sockenmütze hinter die Maschine */
function ball(c, s) {
  const [x, y] = ort(s, s.x, s.y), k = zeit(s, SCHLUCK, ZU), n = (s.t - AUF) / 0.24;
  if (k < 1) return drawBall(c, s.skin, mix(x, 0, k), mix(y, CY, k * k) - bogen(k) * 60, BALL, k * 9);
  if (n < 0) return;
  const hoch = n < 1 ? mix(-CY - BALL, 0, n * n) + bogen(n) * 60 : Math.abs(Math.sin((n - 1) * 2.6)) * 34 * Math.exp(1 - n), bx = -186 * eo(n);
  schatten(c, bx, 30, 7);
  bei(c, bx, -hoch, 0, 1, () => { drawBall(c, s.skin, 0, -BALL, BALL, -n * 1.2); bei(c, 5, -BALL * 2 - 10, 0.12 * Math.sin(n * 5) - 0.1, 0.72, () => socke(c, GELB)); });
}

// --- Maschine ---
const gehaeuse = c => ebene(c, "gehaeuse", -136, -266, 136, 8, k => {
  for (const x of [-108, 60]) shape(k, box(x, -20, 48, 24, 8), "#3a2f63", INK, 5);
  const p = box(-124, -254, 248, 240, 34);
  gefuellt(k, p, "#6a47d8", () => { k.fillStyle = "#bba6ff"; k.fillRect(-124, -254, 248, 12); k.fillStyle = LILA; k.fillRect(-124, -242, 222, 202); }, 7);
  shape(k, box(-112, -238, 44, 22, 7), "#fff", INK, 4); shape(k, ell(92, -227, 15), "#ffe14d", INK, 4.5);
  shape(k, ell(0, CY, R + 5), null, INK, 16);
});
/** Waschgang, w Drehung; offen leer und dunkel, mit Bart eine Zunge */
const trommel = (c, s, w) => bei(c, 0, CY, 0, 1, () => inside(c, ell(0, 0, R), () => {
  const waescht = s.t > ZU && s.t < AUF; shape(c, ell(0, 0, R), waescht ? "#38b6ff" : "#1d4d7b", null);
  if (s.t > KLATSCH) shape(c, ell(0, 46, 40, 36), "#ff7d8e", INK, 5);
  if (!waescht) return;
  [ROSA, GELB, "#3ecf6a"].forEach((col, i) => { const u = w + 1.4 + i * 1.5; bei(c, ...rund(u, 54), u + 1.6, 0.86, () => socke(c, col)); });
  drawBall(c, s.skin, ...rund(w, 44), BALL + 4, w * 2);
}));
/** Der Ball boxt Beulen ins Blech: Zeit, Stelle */
const beulen = (c, s) => { for (const [t, x, y] of [[0.3, 116, -190], [0.38, -116, -90], [0.46, 116, -170]]) {
  const k = bogen((s.t - t) / 0.1); if (k > 0.01) shape(c, ell(x + Math.sign(x) * 16 * k, y, 34, 44), x > 0 ? "#6a47d8" : LILA, INK, 7);
} };
/** Tür mit Scharnier links: auf 0 zu, 1 offen */
function tuer(c, auf) {
  const k = Math.cos(auf * 1.95), r = R + 9, b = Math.max(4, Math.abs(k) * r), x = (k - 1) * r - 5 * auf, rahmen = ell(x, CY, b, r);
  shape(c, rahmen, k > 0 ? "rgba(200,240,255,.14)" : "#9fd6f2", INK, 31); shape(c, rahmen, null, "#fff", 20);
  shape(c, box(x + k * r - 8, CY - 17, 16, 34), "#ffe14d", INK, 4);
}
/** Blick dx, dy; ohne Pupille zugekniffen; lid hängt herab, eines zwinkert */
const augen = (c, s, dx, dy, pup, lid = 0) => { for (const f of [-1, 1]) bei(c, f * 31, -256, 0, 1, () => {
  const apfel = ell(0, 0, 29, 31), zu = f > 0 ? mix(lid, 1, smooth(zeit(s, ZWINKER, ZWINKER + 0.05))) : lid;
  if (!pup) { shape(c, apfel, LILA, INK, 5); shape(c, linie([-f * 13, -12], [f * 11, 0], [-f * 13, 12]), null, INK, 6); return; }
  gefuellt(c, apfel, "#fff", () => {
    shape(c, ell(dx * 13, dy * 14, pup), INK, null); shape(c, ell(dx * 13 + 4, dy * 14 - 5, pup / 3), "#fff", null);
    if (zu) shape(c, box(-40, -60, 80, 29 + 64 * zu, 0), LILA, INK, 5);
  }, 5);
  if (zu > 0.9) shape(c, linie([-17, 8], [0, -14, 17, 8]), null, INK, 7);
}); };
function maschine(c, s) {
  const t = s.t, w = 5 + 13 * zeit(s, ZU, AUF) ** 1.3, fall = zeit(s, 0, RUMS) ** 2, druck = t < AUF ? smooth(zeit(s, DRUCK, AUF - 0.03)) : 0;
  // Zwei Hüpfer mit Kippen, ducken, spucken; am Ende verbeugt sie sich
  const dreh = Math.sin(zeit(s, ZU, DRUCK) * TAU), hop = Math.abs(dreh) * 13;
  const kipp = 0.12 * dreh - 0.13 * druck + 0.16 * feder(t - AUF, 8, 24) - 0.2 * feder(t - KLATSCH, 9, 26);
  const st = 0.17 * feder(t - RUMS, 16, 34) + 0.12 * druck + 0.2 * (smooth(zeit(s, DUCK, DUCK + 0.04)) - smooth(zeit(s, ENDE - 0.07, ENDE - 0.02)));
  schatten(c, 0, 128 * (0.4 + 0.6 * fall) - hop); kranz(c, WEISS, 0, -4, 8, 125, 90, 26, zeit(s, RUMS, RUMS + 0.3));
  bei(c, 4 * druck * Math.sin(t * 70), -hop - 600 * (1 - fall), kipp, 1 + st, () => {
    if (t > KLATSCH) kranz(c, farbe(s), 0, CY, 8, 140, 70, 28, zeit(s, KLATSCH, ENDE));
    beulen(c, s); gehaeuse(c); trommel(c, s, w);
    if (t < KLATSCH) tuer(c, t < AUF ? 1 - smooth(zeit(s, ZU, ZU + 0.05)) : back(zeit(s, AUF, AUF + 0.13)));
    // Zum Ball, rollen, zukneifen, staunen; dann blasiert über dem Bart
    const blicke = [[ZU, Math.sign(ort(s, s.x, 0)[0]) * 0.9, 0.4, 13], [DRUCK, ...rund(w * 1.5, 1), 12], [AUF + 0.04, 0, 0, 0],
      [KLATSCH, 0.9, 0.1, 9], [KLATSCH + 0.06, 0, 0, 0], [9, 0.45, 0.35, 13, 0.42]];
    augen(c, s, ...blicke.find(b => t < b[0]).slice(1));
    if (t > KLATSCH) bei(c, 0, CY, 0, 1 + 0.3 * feder(t - KLATSCH, 16, 40), () => bart(c, farbe(s), 0.09 * Math.sin((t - KLATSCH) * 20)));
  }, 1 - st);
}

// --- Gegner ---
/** Schielt auf die Flocke, dann Augen zu; der Mund b breit, h hoch */
function miene(c, zu, b, h) {
  if (!zu) for (const f of [-1, 1]) { shape(c, ell(f * 21 - 10, -10, 20, 24), "#fff", INK, 4); shape(c, ell(f * 12 - 10, -1, 7.5), INK, null); }
  gefuellt(c, ell(-10, 34, b, h), "#7a1f2b", () => shape(c, ell(-10, 36 + h, 18, 12), "#ff7d8e", null), 5);
}
/** Mitte des Gegners: Die Wolke pustet ihn aus seinem Platz in den Abstand D */
const mitte = s => { const [x, y] = ort(s, s.figurEr.x, s.figurEr.y), k = eo(zeit(s, TREFF, TREFF + 0.14)); return [mix(x, D, k), mix(y, KY, k)]; };
/** Die Wolke macht ihn zur Flauschkugel mit Einheitsschuhen; er lacht, holt Luft, niest sich frei */
function flauschkugel(c, s) {
  const t = s.t, n = t - NIES, f = farbe(s), kugel = n < 0, luft = kugel ? smooth(zeit(s, LUFT, NIES - 0.02)) : 0;
  const stoss = kugel ? 0 : 1 - smooth((n - 0.15) / 0.07), lacht = !luft && !stoss, zu = luft > 0.4 || stoss, sock = zeit(s, NIES, NIES + 0.22);
  const [mx, my] = mitte(s), klein = HR * s.figurEr.sc / s.gr / KOPF;
  const kichern = lacht ? Math.abs(Math.sin((n - 0.22) * 17)) * 12 : 0;
  const x = mx + luft * 22, y = mix(my, -84, zeit(s, NIES, NIES + 0.09)) - kichern;
  const gr = mix(klein, 1, back(zeit(s, TREFF, TREFF + 0.14))) * (1 + luft * 0.13), wab = 0.13 * feder(t - TREFF, 7, 30) + 0.14 * stoss;
  schatten(c, x, kugel ? 128 * gr : 84);
  for (const v of [-1, 1]) bei(c, x + v * (kugel ? 40 : 26) - 7, -kichern, 0, 1.25 * Math.min(1, gr), () => schuh(c, f[1]));
  bei(c, x, y, luft * 0.32 - 0.42 * stoss, gr * (1 + wab), () => {
    if (kugel) flausch(c, f, false);
    drawHead(c, s.gegner, 0, 0, KOPF, { dir: -1, mood: lacht ? "happy" : "sad", blink: zu, t });
    if (!lacht) miene(c, zu, ...(kugel ? [15 + 10 * luft, 12 + 12 * luft] : [21, 14]));
    if (kugel) inside(c, box(-180, 34, 360, 140, 0), () => flausch(c, f, true));   // vor dem Kinn: Er steckt mittendrin
    if (kugel) flocke(c, f, -12, 6, 23, 0); else if (lacht) flocke(c, f, 62, 34, 24, 1);   // an der Nase; ein Rest bleibt hängen
    // Die Socke hängt erst am Flausch, dann landet sie auf dem Kopf
    bei(c, mix(118, 6, sock), mix(-44, -75, sock) - bogen(sock) * 70, 0.75 - sock * (TAU + 1), 1.1, () => socke(c, ROSA));
  }, gr * (1 - wab));
}
/** Dampfstoß von a nach b, k 0 bis 1 */
const dampf = (c, k, a, b, dick) => flauschwolke(c, Array.from({ length: 6 }, (_, i) => {
  const u = i / 5, v = u * smooth(k * 3), r = dick * (0.3 + 0.7 * u) * smooth(k * 5) * (1 - smooth(k * 2.5 - 1.5 - u));
  return [mix(a[0], b[0], v), mix(a[1], b[1], v) + (i % 2 - 0.5) * dick * 0.7, r];
}), WEISS);
/** Hatschi: Die Nieswolke pustet den Flauschring vor sich her an die Maschine */
function nieser(c, s) {
  const k = zeit(s, NIES, KLATSCH), weg = 1 - (1 - k) ** 1.5; if (!k || k === 1) return;
  dampf(c, k, [D - 72, -60], [110, -100], 34);
  bei(c, mix(D - 20, 0, weg), mix(KY, -112, weg), -0.5 * weg, mix(1, 0.8, smooth(k * 4)), () => flausch(c, farbe(s), true), mix(1, 0.88, weg));
}

// --- Schütze ---
/** Hüpfer ab dem Niesen; bei still steht er am Boden */
const huepf = t => (t > NIES + 0.04 ? Math.abs(Math.sin((t - NIES - 0.04) * 15)) * 40 : 0);
/** Steht er im Weg, hüpft er zur Seite; der echte ist versteckt, sein Schuh bliebe da */
const beiseite = (c, s) => feld(c, s, () => {
  const p = s.figurIch, k = smooth(zeit(s, 0, 0.42)), hoch = huepf(s.t) + bogen(k) * 30, sc = p.sc / s.gr; c.globalAlpha = 1;
  bei(c, mix(abstand(s, p.x) / s.gr, s.platz, k), (p.y - G - hoch) / s.gr, 0, Math.sign(s.X - s.platz) * sc, () => {
    drawHead(c, s.ch, 0, 0, HR, { dir: 1, mood: "happy", t: s.t }); bei(c, 2, 70, 0, 0.9, () => schuh(c, s.col));
  }, sc);
});
const WEG = { dy: 4000, feet: true };   // aus dem Bild

export default {
  vorschau: [340, 1400],
  dur: ENDE, still: 1.41, hoch: 358, ball: true,
  react: {   // merkt sich die echten Figuren für front, das später zeichnet
    /** Hopst bei der Landung und beugt sich vor, bis ihn die Wolke trifft */
    opp: (p, r, k, e, s) => {
      s.figurEr = p; if (k > ENDE || !da(s)) return {};
      const dir = -s.f * s.dir;
      return s.t > TREFF ? WEG : { dy: -bogen((s.t - RUMS) / 0.18) * 46, feet: true, rot: dir * 0.3 * smooth(zeit(s, ZU, DRUCK)), dir, mood: "happy" };
    },
    me: (p, r, k, e, s) => {
      s.figurIch = p; if (k > ENDE || !da(s)) return {};
      return s.geht ? WEG : { dy: -huepf(s.t), feet: true, dir: Math.sign(s.X - s.platz) * s.dir, mood: "happy" };
    },
  },
  start(s) {
    // Neben den Gegner, alles im Bild; der Schütze weicht aus, wenn er im Weg steht. Kleinster Umweg k der beiden gewinnt
    const [m, o] = [s.i, 1 - s.i].map(k => (s.pos.length ? abstand(s, s.pos[k]) / s.gr : k === s.i ? 300 : 650));
    const ende = Math.max(1110, W * 0.63) / s.gr, kopf = 72 / s.gr; let best = 1e9;
    for (const f of [1, -1]) {
      const [links, rechts] = f > 0 ? [210, 440] : [440, 210], X = clamp(o - f * D, 70 + links, ende + 165 / s.gr - rechts);
      for (const platz of [Math.min(m, X - links - kopf), Math.max(m, X + rechts + kopf)]) {
        const k = Math.abs(platz - m) + 3 * Math.abs(X + f * D - o) + (platz < Math.min(m, 50) || platz > Math.max(m, ende) ? 1e4 : 0);
        if (k < best) { best = k; Object.assign(s, { X, f, platz, geht: platz !== m }); }
      }
    }
  },
  back(c, s, a) {
    for (const [t, k] of [[RUMS, 16], [AUF, 20], [KLATSCH, 16]]) einmal(s, "stoss" + t, t, () => a.shake(k));
    buehne(c, s, () => maschine(c, s));
  },
  front(c, s) {
    if (s.geht && s.figurIch && da(s)) beiseite(c, s);
    buehne(c, s, () => {
      ball(c, s); if (s.t < AUF || !s.figurEr) return;
      const ziel = mitte(s), k = zeit(s, AUF, AUF + 0.22);
      if (k < 1) dampf(c, k, [10, CY], ziel, 70);
      if (s.t > TREFF) flauschkugel(c, s);
      kranz(c, WEISS, ...ziel, 9, 30, 130, 52, zeit(s, TREFF - 0.02, TREFF + 0.18)); kranz(c, farbe(s), ...ziel, 6, 60, 150, 30, zeit(s, TREFF, TREFF + 0.24)); nieser(c, s);
    });
  },
};
