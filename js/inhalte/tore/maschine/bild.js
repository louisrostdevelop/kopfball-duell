// Legehenne: Ein mechanisches Riesenhuhn plumpst vors Tor, schnappt den Ball und schluckt ihn hinunter. Zwischen den Zahnrädern wird er
// zum goldenen Ei mit Fußballmuster. Der Hammer zerspringt an der Schale, dann platzt der Torschütze als Riesenküken heraus und der
// Gegner bekommt das Spiegelei auf den Kopf.
import {
  ENDE, G, GOAL_W, HR, INK, TAU, W, back, bei, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rohr, shape, smooth, star, staub, strich,
} from "../../zeichnen.js";

// Endung H: hell, D: dunkel
const CREME = "#fff5de", FALTE = "#d5c2ee", NAHT = "#b79fd8", LILA = "#8d6bff", LILAH = "#b9a3ff", ROSA = "#ff9fb4", MESSING = "#ffc233";
const MESSINGD = "#d98d1a", MESSINGH = "#ffe9a3";
const ROT = "#ee3b45", ROTH = "#ff8a86", ROTD = "#b81f35", ORANGE = "#ff9a1f", ORANGED = "#e8790f";
const GOLD = "#ffd02e", GOLDD = "#e8991a", GOLDH = "#fffbe0", MUSTER = "#b9690c", FLAUM = "#fff08a", FLAUMD = "#f2c43a";

// Zeitplan in Sekunden
const LANDE = 0.1, PICK = 0.19, SCHLUCK = 0.365, KLAPP = 0.44, BAUCH = 0.465, LEGEN = 0.55, FALL = 0.7;   // KLAPP: Hammer klappt hoch
const HAU = 0.795, KNACKS = 0.84, AUF = 0.925, HUT = 1.08, KLATSCH = 1.12;
const LOS = 1.25, KIPP = 1.27, ABFLUG = 1.32, WEG = 1.42, RUTSCH = 1.45;   // Abgang: Huhn rennt, Hammer kippt, Küken fliegt, Hammer verpufft, Spiegelei rutscht

const L = 5, WEISS = 18;                     // Kontur, weißer Rand (beide Seiten zusammen)
const HX = 172, HUEFTE = 44;                 // Huhn: Mitte, Höhe des Rumpfs über den Beinen
const LUKE = [14, -124];                     // Mitte des Bullauges
const EI = 1.3;                              // Ei: Größe
const KG = 1.13, KR = 82, KY = -186;         // Küken: Größe, Radius und Höhe des Kopfs
const HAMMER = 205, HAMMERG = 0.8;           // Hammer: Abstand vom Ei, Größe
const LIEGT = 425, BILD = 1490;              // So weit neben dem Ei liegt der umgekippte Hammer; Feldbreite, die im Bild ist (Welt)

/** Weltort x als Abstand von der Torlinie */
const abTor = (s, x) => (x - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir;
/** 0 vor a, 1 nach b, dazwischen weich */
const weich = (t, a, b) => smooth((t - a) / (b - a));
/** Ein Bogen 0, 1, 0 zwischen a und b */
const bogen = (t, a, b) => Math.sin(clamp((t - a) / (b - a), 0, 1) * Math.PI);
/** Folge [Anfang, Stück, …]; ein Stück mit 2 Zahlen ist eine Gerade, mit 4 oder 6 eine Kurve */
const zug = (c, [anfang, ...stuecke]) => { c.moveTo(...anfang); for (const p of stuecke) c[p.length === 2 ? "lineTo" : p.length === 4 ? "quadraticCurveTo" : "bezierCurveTo"](...p); };
const flaeche = folge => c => { zug(c, folge); c.closePath(); };
const offen = folge => c => zug(c, folge);
const linien = (c, w, col, ...folgen) => { c.beginPath(); for (const f of folgen) zug(c, f); strich(c, w, col); };
const kreisbogen = (c, w, col, ...bahn) => { c.beginPath(); c.arc(...bahn); strich(c, w, col); };
const kreis = (c, x, y, r, col) => shape(c, ell(x, y, r), col, null);

// ---------- Zwei Stifte: große Figuren zeichnet erst der Rand als weißen Umriss, dann die Farbe darüber ----------
const FARBE = { name: "maschine-", form: (c, pfad, col, lw = L) => shape(c, pfad, col, INK, lw), rohr, nur: malen => malen() };
const RAND = { name: "maschine-rand-", form: (c, pfad, _col, lw = L) => shape(c, pfad, "#fff", "#fff", lw + WEISS), rohr: (c, pfad, w) => shape(c, pfad, null, "#fff", w + 8 + WEISS), nur() {} };
const STIFTE = [RAND, FARBE];

// ---------- Huhn ----------
// Haltung je Zeitpunkt, dazwischen weich. y: tiefer, sq: gestaucht, kx ky kr: Kopf, auf: Schnabel, fl: Flügel, blick: 1 Tor, 0 nach vorn, -1 Feld
const TEILE = ["y", "sq", "kx", "ky", "kr", "auf", "fl", "blick"];
const HALTUNG = [
  [0, 0, -0.1, -112, -244, 0.15, 0.7, 1.1, 1],
  [LANDE, 0, 0, -108, -226, 0, 0.9, 0.7, 1],
  [PICK, 6, 0.03, -196, -62, -0.45, 0.95, 0.5, 1],
  [0.24, 4, 0.02, -190, -84, -0.3, 0.95, 0.6, 1],
  [0.31, -4, -0.04, -112, -236, 0.1, 1.15, 0.7, 1],           // zieht den Ball hoch
  [SCHLUCK, 0, 0, -100, -236, 0.3, 1.3, 0.9, 1],
  [0.405, 0, -0.03, -108, -246, 0.36, 0.06, 0.2, 1],          // schluckt
  [0.5, 0, 0.02, -98, -238, 0, 0.04, 0.1, 1],
  [0.54, 16, 0.13, -96, -206, -0.16, 0.02, 0.45, 1],          // presst
  [0.595, -10, -0.05, -88, -242, 0.08, 0.9, 1.15, 0],         // schaut verdutzt nach vorn
  [0.68, 0, 0.02, -86, -236, -0.04, 0.4, 0.3, 0],
  [HAU, 0, 0, -80, -238, -0.05, 0.12, 0, -1],
  [KNACKS, 0, -0.04, -100, -244, 0.12, 0.75, 0.9, -1],        // schreckt zusammen
  [1, 0, 0, -84, -238, 0.05, 0.55, 0.6, -1],
  [1.19, 0, 0, -84, -238, 0.05, 0.55, 0.6, -1],
  [LOS, 14, 0.09, -84, -248, 0.12, 0.3, 0.3, 1],              // holt Schwung
  [LOS + 0.05, -4, -0.05, -118, -252, 0.16, 0.9, 1.1, 1],     // rennt mit langem Hals los
  [ENDE, -6, -0.03, -124, -250, 0.16, 0.8, 1, 1],
];
function haltung(t) {
  const n = Math.max(1, HALTUNG.findIndex(([z]) => z >= t)), a = HALTUNG[n - 1], b = HALTUNG[n], q = weich(t, a[0], b[0]);
  const h = Object.fromEntries(TEILE.map((k, i) => [k, mix(a[i + 1], b[i + 1], q)]));
  // stolzes Gackern: Schnabel, Flügel und Kopf im selben Takt
  const g = weich(t, 0.96, 1.02) * (1 - weich(t, 1.18, 1.23)), schlag = g * Math.sin((t - 0.96) * 30);
  h.auf += schlag * 0.55; h.fl += schlag * 0.8; h.ky -= schlag * 7; h.kr += schlag * 0.1; h.y -= Math.max(0, schlag) * 10;
  // landet mit Abstand, damit Hals und Ball vor dem Pfosten zu sehen sind, und hüpft beim Schlucken ans Tor; am Ende ein Schritt zurück und davon
  h.x = 122 * (1 - weich(t, 0.27, BAUCH)) + 52 * weich(t, 1.19, LOS) - 660 * Math.max(0, (t - LOS) / 0.23) ** 1.9;
  h.luft = t < LANDE ? -330 * (1 - (t / LANDE) ** 2) : -26 * bogen(t, 0.29, 0.45);
  h.lauf = t > LOS ? (t - LOS) * 44 : 0;
  if (h.lauf) { h.y -= Math.abs(Math.sin(h.lauf)) * 14; h.fl += Math.sin(h.lauf * 1.3) * 0.5; }
  return h;
}
const RUMPF = flaeche([
  [-150, -150], [-146, -70, -84, -40, 8, -40], [112, -40, 170, -92, 178, -176], [182, -212, 150, -222, 118, -204], [70, -186, 10, -196, -30, -214], [-100, -240, -152, -214, -150, -150],
]);
const rumpf = m => layer(m.name + "rumpf", -165, -240, 195, -24, q => {
  if (m === RAND) { m.form(q, RUMPF); return; }
  shape(q, RUMPF, CREME, null);
  inside(q, RUMPF, () => {
    shape(q, flaeche([[-170, -128], [-30, -24, 190, -128], [190, 0], [-170, 0]]), FALTE, null);
    shape(q, ell(-40, -204, 74, 9, 0.18), "#fff", null);
  });
  shape(q, RUMPF, null, INK, L + 2);
  shape(q, ell(...LUKE, 82), MESSING, INK, L + 1); kreisbogen(q, 6, MESSINGH, ...LUKE, 75, 3.3, 5); shape(q, ell(...LUKE, 66), "#27407c", INK, L);
  for (let i = 0; i < 8; i++) { const w = (i + 0.5) / 8 * TAU; shape(q, ell(LUKE[0] + Math.cos(w) * 74, LUKE[1] + Math.sin(w) * 74, 4.5), MESSINGD, INK, 3); }
});
function zahnrad(c, x, y, r, rot, col, dunkel) {
  bei(c, x, y, rot, 1, () => blit(c, layer("maschine-rad" + r + col, -r - 14, -r - 14, r + 14, r + 14, q => {
    const n = Math.round(r / 5), zaehne = Array.from({ length: n * 4 }, (_, i) => {
      const w = ((i >> 2) + [-0.3, -0.18, 0.18, 0.3][i % 4]) / n * TAU, d = r + (i % 4 % 3 ? 10 : 0); return [Math.cos(w) * d, Math.sin(w) * d];
    });
    shape(q, poly(zaehne), col, INK, 4); kreis(q, 0, 0, r * 0.62, dunkel);
    linien(q, r * 0.22, col, [[-r * 0.66, 0], [r * 0.66, 0]], [[0, -r * 0.66], [0, r * 0.66]]); kreis(q, 0, 0, r * 0.2, INK);
  })));
}
/** Bullauge: zwei Zahnräder, davor der Ball, der mitten im Bauch mit einem Funken zum goldenen Ei wird */
function bauch(c, s) {
  const t = s.t, q = clamp((t - BAUCH) / (LEGEN - 0.01 - BAUCH), 0, 1), dreh = t * 3 + weich(t, BAUCH, LEGEN) * 5, funke = bogen(q, 0.3, 0.95);
  inside(c, ell(...LUKE, 63), () => {
    zahnrad(c, -12, -101, 40, dreh, "#ffcf4d", "#c27a1c"); zahnrad(c, 52, -160, 30, 0.3 - dreh * 1.33, "#35d3cb", "#168f97");
    if (q <= 0 || q >= 1) return;
    const x = mix(-74, 104, q), y = -126 - Math.abs(Math.sin(q * 8)) * 12;
    if (funke > 0.05) shape(c, star(x, y, 50 * funke, 84 * funke, 9, q * 2), "#fff6c2", null);
    if (q < 0.36) { kreis(c, x, y, 43, INK); drawBall(c, s.skin, x, y, 38, t * 14); } else bei(c, x, y, t * 9, 0.52 + 0.06 * funke, () => blit(c, eischale()));
  });
  kreisbogen(c, 7, "rgba(255,255,255,.7)", ...LUKE, 52, 3.5, 4.4);
}
function beine(c, s, h, m) {
  const zieh = 1 - weich(s.t, 0.07, LANDE);   // im Sprung angezogen, beim Rennen wirbeln sie
  [-40, 54].forEach((x, f) => {
    const w = h.lauf + f * Math.PI, sx = h.lauf ? Math.sin(w) * 62 : zieh * (f ? 34 : -22), sy = h.lauf ? Math.max(0, Math.cos(w)) * 50 : zieh * 46;
    const fuss = h.lauf ? x : mix(x, s.fuss[f], weich(s.t, 0.06, LANDE)), knie = [(x + fuss) / 2 + 20 + sx * 0.4 + zieh * 16, -58 - sy * 0.6 + h.y * 0.5];
    m.rohr(c, offen([[x, -112 + h.y], knie, [fuss + sx, -10 - sy]]), 13, ORANGE);
    m.nur(() => shape(c, ell(...knie, 10), MESSING, INK, 4));
    bei(c, fuss + sx, -sy, zieh * (f ? -0.7 : 0.5), 1, () => m.form(c, flaeche([[24, 0], [-40, 0], [-36, -16, -6, -18], [20, -16, 24, 0]]), ORANGE));
  });
}
/** Schwanz: drei Auspuffrohre, im Sprung und beim Legen gespreizt */
function schwanz(c, t, h, m) {
  const breit = 1.3 - 0.3 * weich(t, 0.07, LANDE) + 0.25 * bogen(t, LEGEN - 0.02, FALL);
  const auspuff = layer(m.name + "auspuff", -36, -132, 36, 22, q => {
    m.form(q, box(-17, -100, 34, 110, 8), LILA); m.nur(() => shape(q, box(-10, -90, 7, 82, 3), LILAH, null)); m.form(q, box(-23, -112, 46, 24, 7), MESSING);
  });
  for (const [w, l] of [[0.4, 0.92], [0, 1.06], [-0.42, 1]]) bei(c, 128, -176, 0.84 + h.fl * 0.05 + w * breit, 1, () => blit(c, auspuff), l);
}
/** Hals: gerippter Schlauch vom Kragen zum Kopf; beim Picken ein Bogen nach vorn und hinunter */
function hals(c, h, m) {
  const x = h.kx + 6, y = h.ky + 14, tief = weich(h.ky, -200, -90);
  const folge = [[-84, -160], [mix(mix(-84, x, 0.45) - 14, x - 6, tief), mix(mix(-160, y, 0.6), -290, tief), x, y]];
  m.rohr(c, offen(folge), 74, CREME);
  m.nur(() => { c.save(); c.lineCap = "butt"; c.setLineDash([4, 14]); linien(c, 60, NAHT, folge); c.restore(); });
}
/** Der verschluckte Ball: dicke Beule mit durchgedrücktem Ballmuster, rutscht vom Kinn über die Brust ins Bullauge */
function beule(c, h, t, m) {
  const q = (t - SCHLUCK - 0.025) / (BAUCH - SCHLUCK - 0.025), u = 1 - q; if (q <= 0 || q >= 1) return;
  bei(c, u * u * h.kx - 256 * u * q - 62 * q * q, u * u * (h.ky + 40) - 300 * u * q - 124 * q * q, -q * 4, 1.12 + 0.12 * Math.sin(q * 9), () => {
    m.form(c, ell(0, 0, 38), CREME);
    m.nur(() => { linien(c, 5, NAHT, [[0, -31], [0, 0]], [[29, -10], [0, 0]], [[18, 25], [0, 0]], [[-18, 25], [0, 0]], [[-29, -10], [0, 0]]); shape(c, fuenfeck(0, 0, 16), "#7f6bb0", null); });
  });
}
const fluegel = m => layer(m.name + "fluegel", -40, -50, 156, 76, q => {
  for (const [w, l] of [[0.42, 104], [0.18, 126], [-0.06, 134]]) bei(q, 0, 0, w, 1, () => {
    m.form(q, box(-6, -19, l, 38, 18), LILA); m.nur(() => { shape(q, box(34, -12, l - 62, 7, 3), LILAH, null); shape(q, ell(l - 24, 1, 5), MESSING, INK, 2.5); });
  });
  m.form(q, ell(0, 4, 27), MESSING); m.nur(() => shape(q, ell(0, 4, 10), MESSINGD, INK, 3));
});
function brille(q, x, r) { shape(q, ell(x, -8, r), MESSING, INK, L); kreisbogen(q, 4, MESSINGH, x, -8, r - 4.5, 3.4, 5.2); }
/** Kopf von vorn, beim Umdrehen: zwei große Brillenaugen, die dem Ei nachschielen */
function kopfVorn(c, h, m) {
  const auf = 30 + h.auf * 22;
  blit(c, layer(m.name + "kopfvorn", -84, -104, 84, 96, q => {
    m.form(q, poly([[-24, -34], [-27, -66], [-12, -68], [-10, -84], [10, -84], [12, -68], [27, -66], [24, -34]]), ROT);
    for (const f of [-1, 1]) m.form(q, ell(f * 13, 58, 12, 22, f * -0.15), ROT);
    m.form(q, ell(0, 0, 56, 50), CREME, L + 1);
    m.nur(() => { for (const f of [-1, 1]) { shape(q, ell(f * 38, 24, 9, 7), ROSA, null); brille(q, f * 25, 28); shape(q, ell(f * 25, -8, 19), "#fff", INK, 4); } });
  }));
  m.form(c, flaeche([[-17, 20], [17, 20], [12, auf, 0, auf + 2], [-12, auf, -17, 20]]), ORANGED);
  m.form(c, flaeche([[0, 2], [22, 12, 22, 24], [0, 36, -22, 24], [-22, 12, 0, 2]]), ORANGE);
  m.nur(() => { for (const f of [-1, 1]) { const x = f * 25 + 5 - h.blick * 14; kreis(c, x, -9, 8, INK); kreis(c, x + 3, -13, 3, "#fff"); } });
}
const schaedel = m => layer(m.name + "kopf", -84, -104, 84, 96, q => {
  // Kamm: Zahnrad, das hinter dem Schädel steckt
  const zacken = [0, 1, 2, 3, 4, 5].flatMap(k => [[-0.2, 40], [-0.13, 58], [0.13, 58], [0.2, 40]].map(([o, d]) => {
    const w = 3.33 + k * 0.553 + o; return [6 + Math.cos(w) * d, -28 + Math.sin(w) * d];
  }));
  m.form(q, poly([...zacken, [44, 0], [-34, 0]]), ROT);
  m.nur(() => kreisbogen(q, 6, ROTH, 6, -28, 36, 3.5, 5.9));
  m.form(q, flaeche([[-30, 26], [-60, 44, -44, 84, -26, 74], [-8, 66, -10, 38, -14, 26]]), ROT);
  m.form(q, ell(0, 0, 54, 50), CREME, L + 1);
  m.nur(() => {
    inside(q, ell(0, 0, 51, 47), () => { shape(q, flaeche([[-60, 40], [20, 40, 52, -20], [70, 70], [-60, 70]]), FALTE, null); shape(q, ell(26, 20, 13, 9), ROSA, null); });
    brille(q, -10, 32);
  });
});
/** Schnabel mit Ball: Er liegt vor der unteren Hälfte im offenen Schnabel und rutscht hinter dem Kopf in den Schlund */
function schnabel(c, s, h, m) {
  const oben = h.auf * 0.5, unten = -h.auf * 0.72, q = Math.max(0, (s.t - SCHLUCK) / 0.04);
  bei(c, -40, 14, unten, 1, () => m.form(c, flaeche([[6, -8], [-72, -5], [-46, 24, 8, 20]]), ORANGED));
  if (h.auf > 0.25) m.nur(() => shape(c, poly([[-30, -8], [-36 - 46 * Math.cos(oben), 4 - 46 * Math.sin(oben)], [-40 - 40 * Math.cos(unten), 12 - 40 * Math.sin(unten)], [-30, 22]]), "#8c1d35", null));
  if (s.t >= PICK && q < 1) { const x = mix(-84, -30, q), y = mix(17, 12, q); m.form(c, ell(x, y, 29), INK); m.nur(() => drawBall(c, s.skin, x, y, 28, 0.5 + q * 3)); }
  blit(c, schaedel(m));
  bei(c, -34, 4, oben, 1, () => blit(c, layer(m.name + "schnabel", -96, -44, 22, 32, u => {
    m.form(u, flaeche([[0, -24], [-44, -30, -78, 2], [-42, 10, -2, 12]]), ORANGE);
    m.nur(() => { linien(u, 5, "#ffc977", [[-14, -16], [-38, -18, -54, -8]]); shape(u, ell(-32, -3, 4, 3), INK, null); });
  })));
}
function augeSeitlich(c, t) {
  const presst = t > 0.49 && t < 0.57, stolz = t > 0.98 && t < 1.22, schreck = t > HAU && !stolz;
  const y = t < SCHLUCK ? -2 : -8;   // bis zum Schlucken schielt es gierig nach unten
  shape(c, ell(-10, -8, schreck ? 27 : 22), presst || stolz ? CREME : "#fff", INK, 4);
  if (presst) linien(c, 6, INK, [[-20, -18], [-2, -8], [-20, 2]]);
  else if (stolz) kreisbogen(c, 7, INK, -10, -2, 12, 3.5, 5.9);
  else { const r = schreck ? 6 : 12; kreis(c, schreck ? -14 : -17, y, r, INK); kreis(c, schreck ? -12 : -13, y - 5, r * 0.35, "#fff"); }
}
function huhnkopf(c, s, h, m) {
  const seite = Math.abs(h.blick), vorn = seite < 0.6;
  bei(c, h.kx, h.ky, h.kr, vorn ? 1 : Math.sign(h.blick) * mix(0.85, 1, (seite - 0.6) / 0.4), () => {
    if (vorn) kopfVorn(c, h, m); else { schnabel(c, s, h, m); m.nur(() => augeSeitlich(c, s.t)); }
  }, 1);
}
function henne(c, s, h) {
  const t = s.t, sq = h.sq + 0.16 * bogen(t, LANDE, LANDE + 0.12);
  schatten(c, HX + h.x - 4, 165 * (1 + h.luft / 700));
  for (const m of STIFTE) bei(c, HX + h.x, h.luft, 0, 1, () => {
    beine(c, s, h, m);
    bei(c, 0, h.y - HUEFTE, -0.12 * weich(t, LOS, LOS + 0.05), 1 + sq * 0.8, () => {
      schwanz(c, t, h, m);
      blit(c, rumpf(m)); m.nur(() => bauch(c, s));
      hals(c, h, m);
      // Halstuch in Teamfarbe
      m.form(c, flaeche([[-136, -160], [-96, -152, -40, -204], [-26, -184], [-46, -160, -66, -148], [-84, -112], [-104, -134], [-126, -132, -142, -138]]), s.col);
      m.nur(() => linien(c, 5, "rgba(255,255,255,.5)", [[-128, -149], [-90, -144, -44, -186]]));
      beule(c, h, t, m);
      bei(c, 98, -182, 0.55 - h.fl * 1.25, 1, () => blit(c, fluegel(m)));
      huhnkopf(c, s, h, m);
    }, 1 - sq);
  });
  if (t < PICK) drawBall(c, s.skin, mix(-50, 26, weich(t, 0.03, PICK)), mix(s.y - G, -46, weich(t, 0.03, PICK)), 31, t * 5);
}

// ---------- Ei ----------
const EIFORM = flaeche([[0, -96], [50, -96, 74, -34, 74, 4], [74, 50, 42, 78, 0, 78], [-42, 78, -74, 50, -74, 4], [-74, -34, -50, -96, 0, -96]]);
const ZACKEN = [[-92, 6], [-62, -10], [-42, 12], [-18, -8], [6, 14], [30, -10], [54, 10], [92, -8]];
const RISSE = [[[48, -66], [24, -44], [30, -24], [2, -8], [8, 12]], [[48, -66], [14, -72], [-2, -52], [-30, -60], [-42, -36]], [[48, -66], [58, -36], [46, -14], [66, 6]]];
const fuenfeck = (x, y, r, w0 = -Math.PI / 2, sx = 1) => poly([0, 1, 2, 3, 4].map(k => [x + Math.cos(w0 + k / 5 * TAU) * r * sx, y + Math.sin(w0 + k / 5 * TAU) * r]));
/** Goldene Schale mit Fußballmuster */
function schale(q) {
  shape(q, EIFORM, GOLD, null);
  inside(q, EIFORM, () => {
    shape(q, flaeche([[-90, 34], [20, 66, 80, -50], [90, 90], [-90, 90]]), GOLDD, null);
    linien(q, 6, MUSTER, [[0, -30], [0, -62]], [[25, -11], [52, -24]], [[15, 18], [34, 46]], [[-15, 18], [-34, 46]], [[-25, -11], [-52, -24]]);
    for (const p of [[0, -4, 27], [0, -84, 24, Math.PI / 2, 1.2], [72, -30, 26, 2.8, 0.8], [46, 64, 26, 0.6], [-46, 64, 26, 2.5], [-72, -30, 26, 0.3, 0.8]]) {
      shape(q, fuenfeck(...p), MUSTER, null);
    }
    shape(q, ell(-36, -46, 9, 24, 0.5), GOLDH, null);
  });
  shape(q, EIFORM, null, INK, L + 2);
}
const eischale = () => layer("maschine-ei", -84, -106, 84, 88, schale, EI);
/** Halbe Schale mit gezackter, heller Bruchkante: rand 100 unten, -110 oben (der Hut, mit weißem Rand) */
const halbeSchale = rand => layer("maschine-schale" + rand, -96, -114, 96, 88, q => {
  if (rand < 0) RAND.form(q, flaeche([[-74, 0], ...ZACKEN.slice(1, -1), [74, 0], [74, -34, 50, -96, 0, -96], [-50, -96, -74, -34, -74, 0]]), null, 12);
  inside(q, poly([...ZACKEN, [92, rand], [-92, rand]]), () => schale(q));
  inside(q, EIFORM, () => { linien(q, 20, INK, ZACKEN); linien(q, 9, "#fff3c4", ZACKEN); });
}, EI);
/** Spitz auslaufende Tempostriche hinter etwas, das in Richtung w fliegt; b: halbe Breite */
const tempo = (c, x, y, w, b, lang) => bei(c, x, y, w, 1, () => {
  for (const [v, l] of [[-b, 0.6], [0, 1], [b, 0.75]]) shape(c, flaeche([[-lang * l, v], [0, v - 9], [9, v, 0, v + 9]]), "#fff6c2", INK, 4);
});
/** Springt aus dem Huhn, plumpst auf den Rasen, wird vom Hammer gestaucht und reißt */
function ei(c, s) {
  const t = s.t; if (t < LEGEN || t >= AUF) return;
  const q = clamp((t - LEGEN) / (FALL - LEGEN), 0, 1), liegt = t - FALL, k = t - HAU, x0 = HX + 130, voll = EI * s.platz, mitte = -78 * voll - 8;
  const x = mix(x0, s.X, q) + (k > 0.06 ? Math.sin(t * 90) * 4 : 0), y = mix(-235, mitte, q) - 168 * q * (1 - q);
  const richtung = Math.atan2(mitte + 235 - 168 * (1 - 2 * q), s.X - x0), gr = voll * mix(0.55, 1, eo(q / 0.28)), lang = 0.12 * bogen(q, 0, 1);
  const platt = (liegt > 0 ? 0.17 * Math.exp(-liegt * 20) * Math.cos(liegt * 42) : 0) + (k > -0.01 ? 0.17 * eo((k + 0.01) / 0.02) * (1 - 0.35 * weich(k, 0.07, 0.11)) : 0);
  if (q > 0.12 && q < 1) tempo(c, x - Math.cos(richtung) * 125, y - Math.sin(richtung) * 125, richtung, 46, 120 * bogen(q, 0.05, 1));
  schatten(c, x, 95 * q);
  bei(c, x, y + 78 * gr, 0, 1 + platt, () => bei(c, 0, -78 * gr, richtung, gr * (1 + lang), () => {
    c.rotate((q - 1) * 1.8 - richtung);
    shape(c, EIFORM, null, "#fff", L + 2 + WEISS / EI); blit(c, eischale());
    const glanz = bogen(t, FALL, HAU); if (glanz > 0.05) shape(c, star(-40, -58, 7 * glanz, 34 * glanz, 4), "#fff", INK, 3);
    if (k <= 0) return;
    const bis = (l, a) => l.slice(0, Math.max(2, Math.ceil(l.length * clamp(a, 0, 1)))), risse = RISSE.map(l => bis(l, eo(k / 0.07)));   // vom Einschlag aus, dann rundum
    if (k > 0.03) risse.push(bis([...ZACKEN].reverse(), (k - 0.03) / 0.06));
    inside(c, EIFORM, () => { linien(c, 13, INK, ...risse); linien(c, 5, GOLDH, ...risse); });
  }, gr * (1 - lang)), 1 - platt);
}

// ---------- Hammer ----------
const hammerkopf = kaputt => layer("maschine-hammer" + kaputt, -104, -262, 96, -140, q => {
  const klotz = box(-66, -244, 132, 84, 13);
  shape(q, klotz, ROT, null); inside(q, klotz, () => { shape(q, box(-70, -240, 140, 15, 0), ROTH, null); shape(q, box(-70, -184, 140, 26, 0), ROTD, null); }); shape(q, klotz, null, INK, L + 1);
  shape(q, box(60, -252, 25, 100, 9), MESSING, INK, L);
  if (kaputt) {   // Schlagfläche mit Scharte, dazu ein Riss bis zum Stern
    shape(q, poly([[-80, -252], [-62, -252], [-60, -152], [-82, -152], [-86, -174], [-62, -188], [-76, -202], [-60, -214], [-88, -232]]), MESSING, INK, L);
    linien(q, 6, INK, [[-60, -204], [-46, -218], [-40, -194], [-22, -206]], [[-46, -218], [-40, -234]]);
  } else shape(q, box(-85, -252, 25, 100, 9), MESSING, INK, L);
  shape(q, star(4, -202, 12, 27), "#fff", INK, 4);
});
/** Klappt aus dem Rasen hoch, holt weit aus, zerspringt an der Schale, federt nach außen zurück, kippt am Ende um und verpufft */
function hammer(c, s) {
  const t = s.t, da = HAMMERG * eo((t - KLAPP) / 0.07) * (1 - weich(t, WEG, WEG + 0.06)); if (da < 0.03) return;
  const hau = clamp((t - HAU) / 0.05 + 1, 0, 1) ** 2, f = t - KNACKS, prall = eo(f / 0.11), um = clamp((t - KIPP) / 0.1, 0, 1) ** 2;
  const rot = mix(mix(mix(-1.4, 0.35, back((t - KLAPP) / 0.17)) + 0.2 * weich(t, 0.62, 0.74), -0.5, hau), 0.62, prall) + 0.76 * um;
  bei(c, s.X + HAMMER + 34 * prall, 0, 0, da, () => {
    for (const m of STIFTE) {
      m.form(c, box(-42, -14, 84, 16, 6), "#5a6aa0");
      bei(c, 0, -30, rot, 1, () => {
        m.rohr(c, offen([[0, 0], [0, -170]]), 16, "#e2a35a");
        if (m === RAND) m.form(c, box(-85, -252, 170, 100, 9)); else blit(c, hammerkopf(f >= 0));
        m.nur(() => shape(c, ell(0, 0, 15), MESSING, INK, L));
      });
    }
  });
}
/** Knallstern in Gold und Weiß */
const zackenstern = (c, x, y, r) => { shape(c, star(x, y, r * 0.62, r, 13, 0.1), GOLD, INK, L + 1); shape(c, star(x, y, r * 0.49, r * 0.78, 13, 0.1), "#fff", null); };
function einschlag(c, s) {
  const g = (0.86 + 0.14 * eo((s.t - KNACKS) / 0.03)) * eo((s.t - HAU) / 0.03) * (1 - weich(s.t, AUF - 0.02, AUF + 0.02)), x = s.X + 50; if (g < 0.05) return;
  zackenstern(c, x, -178 * s.platz, 180 * s.platz * g);
}
/** Heller Stern vor dem Ei, genau wo der Hammer trifft */
const treffer = (c, s) => { const g = eo((s.t - HAU + 0.012) / 0.02) * (1 - weich(s.t, KNACKS - 0.015, KNACKS + 0.01)); if (g > 0.05) zackenstern(c, s.X + 66 * s.platz, -160 * s.platz, 70 * g); };

// ---------- Küken ----------
const kuekenFluegel = m => layer(m.name + "kuekenfluegel", -36, -90, 158, 50, q => {
  m.form(q, flaeche([[-20, -26], [30, -74, 92, -74, 138, -52], [134, -30, 114, -27], [116, -6, 90, -5], [88, 16, 60, 14], [30, 36, -20, 24]]), FLAUM);
  m.nur(() => { linien(q, 6, FLAUMD, [[104, -40], [84, -32, 66, -32]], [[82, -15], [62, -8, 46, -10]]); linien(q, 6, "#fffbd0", [[14, -40], [50, -62, 84, -58]]); });
}, 1.25);
const EIK = 1.18;                             // Schale des Kükens im eigenen Maß
const KRAGEN = [[-88, -118], ...[0, 1, 2, 3, 4, 5].map(i => { const x = -58.7 + i * 29.3, y = -119 - Math.abs(i - 2.5) * 3; return [x - 14.3, y - 32, x, y]; }), [70, -84], [-70, -84]];
/** Flaumkragen vor dem Kinn, darunter die Schale als Hose */
const hose = m => layer(m.name + "hose", -125, -165, 125, 14, q => {
  m.form(q, flaeche(KRAGEN), FLAUM);
  bei(q, 0, -78 * EIK, 0, EIK, () => { if (m === RAND) inside(q, box(-100, -20, 200, 120), () => m.form(q, EIFORM)); else blit(q, halbeSchale(100)); });
}, KG);
const FUSS = flaeche([[-9, 4], [-24, -20], [-15, -28, -9, -17], [0, -36, 9, -17], [15, -28, 24, -20], [9, 4]]);
function kueken(c, s) {
  const t = s.t, k = t - AUF, flug = Math.max(0, t - ABFLUG) / 0.2; if (k < 0 || flug > 1.1) return;
  const platt = 0.1 * bogen(t, ABFLUG - 0.08, ABFLUG + 0.02) + 0.14 * Math.cos(k * 24) * Math.exp(-k * 9) - 0.14 * weich(flug, 0, 0.3);
  const gr = KG * s.platz * (0.74 + 0.26 * back(k / 0.13)) * mix(1, 0.8, weich(flug, 0, 0.4));
  const takt = k * 25, hops = weich(k, 0.18, 0.26) * Math.max(0, Math.sin(takt)) * 6;
  const x = s.X + 820 * flug ** 1.5, y = -8 - hops - 70 * weich(flug, 0, 0.4) - 460 * Math.max(0, flug - 0.3) ** 1.4;
  if (flug > 0) tempo(c, x - 50, y - 50, -0.5, 60, 210 * eo(flug / 0.4)); else schatten(c, s.X, 110);
  bei(c, x, y, Math.sin(k * 12.5) * 0.045 * weich(k, 0.15, 0.3) + 0.85 * eo(flug / 0.5), gr * (1 + platt), () => {
    for (const m of STIFTE) {
      for (const f of [-1, 1]) bei(c, f * 54, -112, f * (-0.12 - 0.42 * Math.sin(takt + 0.6)), f * 1.16, () => blit(c, kuekenFluegel(m)), 1.16);
      if (m === RAND) blit(c, hose(m));
    }
    blit(c, layer("maschine-torschuetze-" + s.ch, -190, KY - 190, 190, KY + 130, q => drawHead(q, s.ch, 0, KY, KR, { dir: 1, mood: "happy", look: 0, t: 1 }), KG));
    blit(c, hose(FARBE));
    for (const f of [-1, 1]) bei(c, f * 34, -12, f * 0.25 + Math.sin(takt + f) * 0.2 * weich(t, HUT, HUT + 0.05), 1, () => shape(c, FUSS, "#ff7f1f", INK, 4));
    schalenhut(c, t);
    const glanz = bogen(t, HUT + 0.02, HUT + 0.21); if (glanz > 0.05) for (const [gx, gy] of [[-66, -306], [54, -42]]) shape(c, star(gx, gy, 6 * glanz, 25 * glanz, 4), "#fff", INK, 3.5);
  }, gr * (1 - platt));
}
/** Schalenhut: wirbelt zur Seite weg und landet klein und schräg hinten auf der Frisur, damit Haare, Stirnband und Co. zu sehen bleiben */
function schalenhut(c, t) {
  const q = clamp((t - AUF) / (HUT - AUF), 0, 1), weg = Math.sin(q * Math.PI) ** 0.6, n = t - HUT, klapp = n > 0 ? 0.2 * Math.exp(-n * 14) * Math.sin(n * 34) : 0;
  bei(c, mix(0, -34, q) + weg * 170, mix(-200, KY - KR * 0.84, q), q * TAU - 0.3 * q + klapp, mix(EIK, 0.68, eo(q * 1.5)), () => {
    if (n > 0) shape(c, ell(4, 16, 60, 17), "rgba(20,12,40,.4)", null);
    blit(c, halbeSchale(-110));
  });
}
/** Aufbruch: Knallstern und warme, nach außen auslaufende Strahlen hinter dem Küken */
function knall(c, s, a) {
  const k = s.t - AUF, deck = 0.85 * (1 - weich(s.t, 1.24, 1.34)), g = eo(k / 0.05) * (1 - weich(k, 0.06, 0.17)); if (k < 0) return;
  if (a.hi && deck > 0) {
    c.save(); c.globalAlpha *= deck;
    bei(c, s.X, -165, 0.16 + k * 0.4, eo(k / 0.16), () => blit(c, layer("maschine-strahlen", -350, -350, 350, 350, q => {
      const licht = q.createRadialGradient(0, 0, 60, 0, 0, 345); for (const [o, d] of [[0, 0.95], [0.45, 0.6], [1, 0]]) licht.addColorStop(o, `rgba(255,196,60,${d})`);
      for (let i = 0; i < 10; i++) { const w = i / 10 * TAU, b = i % 2 ? 0.13 : 0.2; shape(q, poly([[0, 0], ...[-b, b].map(v => [Math.cos(w + v) * 350, Math.sin(w + v) * 350])]), licht, null); }
    }, 0.5)));
    c.restore();
  }
  if (g > 0.05) zackenstern(c, s.X, -165, 268 * g);
}

// ---------- Kleinteile, Staub und Spiegelei ----------
const schatten = (c, x, r) => shape(c, ell(x, 4, r, r * 0.115), "rgba(8,16,40,.45)", null);
// Splitter: Beginn, Ort neben dem Ei, Tempo, Größe, Farben
const SPLITTER = [
  [KNACKS, 40, -190, -420, -560, 1, ROT, ROTD], [KNACKS, 60, -190, 260, -760, 1.1, MESSING, MESSINGD], [KNACKS, 60, -170, 620, -480, 1.2, ROT, ROTD],
  [AUF, 90, -120, 760, -620, 1.2, GOLD, GOLDD], [AUF, -90, -120, -700, -480, 1, GOLD, GOLDD],
  [ABFLUG + 0.02, 20, -90, 180, -420, 1.1, GOLD, GOLDD], [ABFLUG + 0.04, 90, -130, 420, -380, 0.9, GOLD, GOLDD], [ABFLUG + 0.05, 190, -170, 520, -300, 1.1, GOLD, GOLDD],
];
/** Brocken von Hammer und Schale stieben weg und vergehen in der Luft */
function splitter(c, s) {
  SPLITTER.forEach(([t0, x, y, vx, vy, gr, col, dunkel], i) => {
    const k = s.t - t0, g = gr * (1 - weich(k, 0.14, 0.24)); if (k <= 0 || g < 0.05) return;
    bei(c, s.X + x + vx * k, y + vy * k + 2400 * k * k, i - k * 11, g, () => {
      shape(c, poly([[-18, 9], [-5, -17], [14, -11], [20, 9], [2, 15]]), col, INK, 4); shape(c, poly([[-12, 7], [16, 1], [17, 7], [2, 12]]), dunkel, null);
    });
  });
}
/** Puffwolke: Bällchen stieben auseinander und schrumpfen weg; k läuft von 0 bis 1 */
function puff(c, x, y, gr, k) {
  if (k <= 0 || k >= 1) return;
  const baelle = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const w = i / 6 * TAU + 0.4, d = i < 6 ? gr * (0.4 + 0.8 * eo(k)) : 0;
    return [x + d * Math.cos(w), y + d * Math.sin(w) * 0.65, gr * (0.5 + 0.12 * (i % 3)) * eo(k / 0.2) * (1 - weich(k, 0.25 + i * 0.04, 0.75 + i * 0.04))];
  }).filter(b => b[2] > 2);
  for (const [mehr, col, hell] of [[L, INK, 0], [0, "#e3d8f5", 0], [0, "#fff", 0.2]]) for (const [px, py, r] of baelle) kreis(c, px, py - r * hell, r * (1 - hell) + mehr, col);
}
/** Flucht: Staubballen in der Spur des Huhns, dazu drei Schwanzfedern, die hinter ihm zu Boden segeln */
function flucht(c, t) {
  for (let i = 0; i < 5; i++) { const t0 = LOS + 0.012 + i * 0.026; if (t > t0) puff(c, HX + haltung(t0).x + 46, -22 - (i % 2) * 12, 34 + i * 5, (t - t0) / 0.15); }
  const k = t - LOS - 0.03; if (k <= 0 || k > 0.24) return;
  const feder = layer("maschine-feder", -14, -34, 14, 34, q => {
    shape(q, flaeche([[0, 30], [-18, 6, -10, -22, 2, -30], [14, -14, 12, 12, 0, 30]]), CREME, INK, 3.5); linien(q, 2.5, INK, [[0, 28], [-1, 4], [2, -16]]);
  }, 2), gr = 1.7 * eo(k / 0.03) * (1 - weich(k, 0.13, 0.24));
  for (let i = 0; i < 3; i++) bei(c, HX + 216 + i * 52 - 60 * eo(k / 0.2), -290 + i * 62 + k * (260 + i * 83), 0.5 + i * 0.8 + Math.sin(k * 16 + i * 2) * 0.5, gr, () => blit(c, feder));
}
/** Spiegelei um die Kopfmitte, r = 50: Eiweiß mit knusprigem Rand, lauf: wie weit es herunterläuft, wabbel: Dotter schwappt */
function spiegelei(c, lauf, wabbel) {
  const l = 12 * lauf, form = flaeche([
    [-62, -34], [-60, -62, -34, -66, -20, -74], [4, -88, 26, -66, 44, -66], [66, -64, 62, -44, 72, -36], [88, -22, 76, -6, 62, -10], [60, 14 + l, 46, 16 + l, 42, 8],
    [36, 19, 16, 19, 10, 9], [6, 16, -8, 18, -14, 10], [-18, 7, -24, 7, -26, 10], [-26, 14 + l * 3.3, -52, 14 + l * 3.3, -48, 0], [-50, -10, -58, -8, -60, -14], [-74, -14, -74, -32, -62, -34],
  ]);
  shape(c, form, "#fffdf6", null); inside(c, form, () => { shape(c, form, null, "#e9a94f", 17); shape(c, form, null, "#ffe2a8", 11); }); shape(c, form, null, INK, L);
  bei(c, 6 + wabbel * 7, -40, wabbel * 0.2, 1, () => {
    shape(c, ell(0, 0, 32, 26), "#ffab14", INK, 4.5); shape(c, ell(-4, -4, 24, 18), "#ffc93a", null); kreisbogen(c, 6, "#fff6cf", 0, 2, 19, 3.6, 4.7);
  });
}
/** Hoch über Flügel und Schwanz hinweg, dann von oben auf den Kopf des Gegners */
function eiflug(c, s) {
  const q = (s.t - AUF - 0.01) / (KLATSCH - AUF - 0.01); if (q <= 0 || q >= 1) return;
  const ziel = abTor(s, s.pos[1 - s.i]) / s.gr, seite = Math.sign(ziel - s.X), x = mix(s.X + seite * 130, ziel, 1 - (1 - q) ** 2.4);
  bei(c, x, mix(-200 * s.platz, -HR / s.gr, q) - s.wurf * q * (1 - q), seite * mix(-0.9, 0, q), mix(0.75, HR / 50 / s.gr, eo(q * 2)), () => spiegelei(c, 0, Math.sin(q * 14)));
}
/** Gegner: Das Spiegelei klatscht auf den Kopf und läuft über die Augen, die er zukneift; zum Schluss rutscht es ab */
function mitSpiegelei(p, r, t, _e, s) {
  const k = s.calm ? 1 : t - KLATSCH, ab = s.calm ? 0 : clamp((t - RUTSCH) / 0.12, 0, 1); if (k < 0) return {};
  const platsch = Math.exp(-k * 9) * Math.cos(k * 30), m = r / 50 * (1 - 0.75 * ab ** 3);
  const front = c => ab < 1 && bei(c, p.x - p.dir * r * 1.5 * ab ** 1.4, p.y + r * (1.3 * ab * ab - 0.5 * bogen(ab, 0, 0.7)), -p.dir * ab * 1.5, p.dir * m * (1 + 0.2 * platsch), () => {
    c.globalAlpha *= s.deck; c.lineJoin = c.lineCap = "round"; spiegelei(c, eo(k / 0.35), Math.exp(-k * 5) * Math.sin(k * 26));
    if (!ab) linien(c, 5.5, INK, [[-14, -9], [1, -2], [-14, 5]], [[32, -9], [17, -2], [32, 5]]);
  }, m * (1 - 0.25 * platsch));
  return { mood: "sad", dx: Math.sin(ab * 11) * 7 * (1 - ab), front };
}

export default {
  vorschau: [140, 1390],
  dur: ENDE, still: 1.2, hoch: 386, ball: true, react: { opp: mitSpiegelei },
  start(s, a) {
    s.calm = a.calm;
    // Das Huhn stellt seine Füße so weit wie möglich neben die Spieler
    const orte = s.pos.map(p => abTor(s, p) / s.ende - HX), luft = x => Math.min(70, ...orte.map(o => Math.abs(o - x)));
    s.fuss = [[-40, -58, -76, -92], [54, 74, 94, 112, 14]].map(l => l.reduce((m, x) => (luft(x) > luft(m) ? x : m)));
    // Im flachen Handyformat ist unterm Band weniger Platz: Ei und Küken kleiner, das Spiegelei fliegt flacher
    [s.platz, s.wurf] = s.ende < 1.2 ? [0.87, 480] : [1, 710];
    // Platz fürs Ei: weg von beiden Spielern, aber so, dass der Hammer im Bild bleibt
    s.X = frei(s, [690, 720, 750, 640, 600, 560, 790, 830, 870].filter(x => (x + LIEGT) * s.ende < BILD), 260);
  },
  back(c, s, a) {
    const t = s.t;
    einmal(s, "plumps", LANDE, () => { a.shake(20); staub(s, a, HX, 190, 16); });
    einmal(s, "dong", FALL, () => a.shake(10));
    einmal(s, "schlag", HAU, () => a.shake(14));
    einmal(s, "bruch", AUF, () => a.shake(24));
    einmal(s, "rums", KIPP + 0.1, () => a.shake(8));
    feld(c, s, () => {
      knall(c, s, a); einschlag(c, s);
      puff(c, HX + 218, -292, 30, (t - LEGEN) / 0.16);
      for (const teil of t < HAU ? [hammer, ei] : [ei, hammer]) teil(c, s);   // im Treffer liegt der Hammerkopf vor dem Ei
      treffer(c, s);
      henne(c, s, haltung(t));
      flucht(c, t);
      puff(c, s.X + HAMMER + 130, -40, 48, (t - WEG + 0.01) / 0.11);
      splitter(c, s); kueken(c, s);
    });
  },
  front(c, s) { feld(c, s, () => eiflug(c, s)); },
};
