// Domino: Der Ball stößt eine wachsende Reihe an, der haushohe letzte Stein kippt nach vorn und klatscht über den Gegner. Der
// steht heil im Loch, dahinter schnellt die goldene Tafel mit dem Torschützen hoch, und der köpft den Ball obendrauf.
import {
  COL, ENDE, GOAL_W, INK, TAU, W, back, bei, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, lin, mix, poly,
  rand, shade, shape, smooth, star, strich, welt,
} from "../../zeichnen.js";

// Zeitplan: die Reihe erreicht den Riesen, er zögert, kippt, schlägt auf; Kopfball, Ball auf dem Gold, Abgang
const STOSS = 0.54, HALT = 0.65, FALL = 0.665, AUF = 0.895, NICK = 1.04, LIEGT = 1.2, AB = 1.34;
const L = 5, ELFENBEIN = "#fff6dc", STAUB = "#fff8e6", WEISS = "#ffffff", SCHATTEN = "rgba(8,16,50,.34)";
const ABSTAND = 236;    // vom größten Stein der Reihe zum Riesen
const BALL = 21, SPRUNG = 46;   // Radius des Balls, Sprunghöhe des Torschützen
/** 0 -> 1 zwischen zwei Zeiten */
const lauf = (t, von, bis) => clamp((t - von) / (bis - von), 0, 1);

// ---------- Steine der Reihe ----------
const AUGEN = {
  1: [[0.5, 0.5]], 2: [[0.26, 0.25], [0.74, 0.75]], 3: [[0.22, 0.2], [0.5, 0.5], [0.78, 0.8]],
  4: [[0.26, 0.25], [0.74, 0.25], [0.26, 0.75], [0.74, 0.75]],
};
const DICKE = 0.19, TIEFE = [0.24, -0.13];   // im Verhältnis zur Höhe
/** Stein der Höhe h, um w um seine untere vordere Kante gekippt; zahlen: Augen unten und oben, matt 0..1: tritt zurück */
function stein(c, h, w, zahlen, col, matt) {
  const dick = h * DICKE, [dx, dy] = TIEFE.map(v => v * h), co = Math.cos(w), si = Math.sin(w), lw = Math.min(L + 1, h * 0.05);
  const P = (a, b) => [a * co - b * si, a * si + b * co], A = P(-dick, 0), B = P(0, 0), C = P(0, -h), D = P(-dick, -h);
  const seite = (p, q, farbe) => shape(c, poly([p, q, [q[0] + dx, q[1] + dy], [p[0] + dx, p[1] + dy]]), farbe, INK, lw);
  const ton = (farbe, k = 0) => shade(farbe, k - 0.2 * matt), vorn = co * dx + si * dy > 0, [fuss, kopf] = vorn ? [B, C] : [A, D];
  seite(fuss, kopf, vorn ? ton(ELFENBEIN) : ton(col));
  const offen = vorn ? 1 - lauf(w, 0, 0.35) : lauf(w, 1.15, 1.3);   // im Fallen bleibt die Fläche ruhig
  if (offen > 0) {
    c.save(); c.transform(dx, dy, C[0], C[1], ...fuss); c.fillStyle = vorn ? INK : ton(ELFENBEIN); c.beginPath(); c.rect(0.12, 0.5 - 0.012 * offen, 0.76, 0.024 * offen);
    zahlen.forEach((zahl, k) => { for (const [v, u] of AUGEN[zahl]) { c.moveTo(v, (u + k) / 2); c.ellipse(v, (u + k) / 2, 0.14 * offen, 0.062 * offen, 0, 0, TAU); } });
    c.fill(); c.restore();
  }
  if (si * dx - co * dy > 0) seite(D, C, ton(col, 0.3));
  shape(c, poly([A, B, C, D]), ton("#f3e6c8"), null);
  shape(c, poly([A, P(-dick * 0.52, 0), P(-dick * 0.52, -h), D]), ton(col), INK, lw * 0.6);
  shape(c, poly([A, B, C, D]), null, INK, lw);
}
/** Kippwinkel: fällt beschleunigt gegen den nächsten, prallt kurz nach und liegt flach, sobald der Riese als Stütze fehlt */
function kippwinkel(r, t) {
  const k = (t - r.t0) / r.d, w = k <= 0 ? 0 : k < 1 ? r.ende * k * k : r.ende - Math.max(0, Math.sin((k - 1) * 4) * (2 - k)) * 0.09;
  return mix(w, r.flach, lauf(t, AUF - 0.075 + r.nr * 0.01, AUF - 0.015 + r.nr * 0.01) ** 1.2);
}
/** Gemeinsamer Schlagschatten: stellt die Reihe auf den Rasen */
function reihenschatten(c, steine) {
  c.beginPath();
  for (const { x, h, w, da } of steine) {
    const l = x - h * (DICKE + 0.05) * da, r = x + h * (Math.sin(w) + 0.05) * da, [dx, dy] = TIEFE.map(v => v * h * da);
    poly([[l, 7], [r, 7], [r + dx, dy + 2], [l + dx, dy + 2]])(c);
  }
  c.fillStyle = SCHATTEN; c.fill();
}
function reihe(c, s) {
  const t = s.t, erster = s.reihe[0], matt = lauf(t, AUF, AUF + 0.12);
  const steine = s.reihe.map((r, i) => ({ ...r, w: kippwinkel(r, t), da: t < AB ? back((t + 0.04 - i * 0.03) / 0.12) : 1 - lauf(t, r.ab, r.ab + 0.09) })).filter(r => r.da > 0.03);
  reihenschatten(c, steine);
  // jeder gefallene liegt auf dem nächsten, die stehenden kommen davor
  for (const r of [...steine.filter(q => q.w > 0.75).reverse(), ...steine.filter(q => q.w <= 0.75)]) {
    bei(c, r.x, 0, 0, t < AB ? 2 - r.da : r.da, () => stein(c, r.h, r.w, r.zahlen, s.col, matt), r.da);   // ploppt gestreckt aus dem Rasen
  }
  aufprall(c, erster.x - 8, -erster.h * 0.6, 74, (t - erster.t0 + 0.02) / 0.24);
  s.reihe.forEach((r, i) => {
    staubwolke(c, r.x + r.h * 0.8, 0, r.h * 0.12 + 12, (t - r.t0 - r.d * 0.8) / 0.24, STAUB);
    if (r.nr < 3) ballenwolke(c, r.x - r.h * 0.2, 4, (10 + r.h * 0.06) * back((t - AUF) / 0.15) * (1 - lauf(t, AB, AB + 0.12)), STAUB);   // bleibt an den Füßen liegen
    const k = (t - r.ab) / 0.13; staubwolke(c, r.x + r.h * 0.4, -r.h * (0.05 + 0.3 * eo(k)), (r.h * 0.34 + 10) * [1, 0.6, 0.85][i % 3], k, WEISS, -130);
  });
}

// ---------- Riesenstein: Quader mit Loch in Perspektive, kippt um seine Unterkante zum Betrachter ----------
const DICK = 30, FERN = 106, AUGE_H = 132, WEIT = 900;   // Dicke, Abstand hinter dem Gegner; Augenhöhe und Abstand des Betrachters
/** Umriss und Loch. Am Handy sind die Köpfe im Verhältnis größer: Solange er steht (k = 1), ist das Loch dort größer und höher */
const form = k => ({ hoch: 298 + 30 * k, halb: 106 + 16 * k, loch: 76 + 25 * k, mitte: FERN + 51 * k });
const masse = s => form(clamp((1 / s.gr - 1) / 0.28, 0, 1) * (1 - smooth(lauf(s.t, FALL, FALL + 0.14))));
/** Punkt des Steins im Feld: v quer, u hoch, n Tiefe (0 vorn, 1 hinten), w Kippwinkel, um: Seite der Reihe. Mitten im Sturz rückt
    der Betrachter heran, die Unterkante bleibt dabei gleich groß: Die Oberkante wächst ihm entgegen. Kurz vor dem
    Aufschlag schaut er höher von oben: So sieht man das Loch über den Gegner gleiten */
const lage = (w, um) => {
  const co = Math.cos(w), si = Math.sin(w), weit = WEIT - 625 * Math.max(0, Math.sin(2 * w)), nah = WEIT / (WEIT + FERN) * (weit + FERN), dick = DICK * (1 + 0.9 * co);
  const auge = AUGE_H + 120 * Math.sin(lauf(w, 0.95, Math.PI / 2) * Math.PI);
  return (v, u, n = 0) => {
    const d = n * dick, y = u * co + d * si, k = nah / (weit + FERN - u * si + d * co);
    return [(v - um * d * co * 0.5) * k, -auge - (y - auge) * k - d * co * 0.4 - um * v * co * 0.05];
  };
};
/** Kippwinkel: Der Stoß lässt ihn wackeln, er zögert nach hinten gelehnt, dann fällt er immer schneller */
const neigung = t => (t < FALL ? 0.13 * Math.sin(lauf(t, STOSS, HALT) * Math.PI * 1.5) : mix(-0.13, Math.PI / 2, lauf(t, FALL, AUF) ** 1.65));
const kreis = (P, u, r, n, v = 0) => poly(Array.from({ length: 26 }, (_, k) => P(v + Math.cos(k / 26 * TAU) * r, u + Math.sin(k / 26 * TAU) * r, n)));
/** Seitenflächen als Ecken (quer, hoch, Tiefe): rechts, links, oben */
const SEITEN = [[[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], [[-1, 0, 1], [-1, 0, 0], [-1, 1, 0], [-1, 1, 1]], [[-1, 1, 0], [1, 1, 0], [1, 1, 1], [-1, 1, 1]]];
const sichtbar = ([a, b, d]) => (b[0] - a[0]) * (d[1] - a[1]) < (b[1] - a[1]) * (d[0] - a[0]);
function riese(c, w, um, col, m) {
  const { hoch, halb, loch, mitte } = m, P = lage(w, um), flaeche = (q, tief = 1) => q.map(([v, u, n]) => P(v * halb, u * hoch, n * tief));
  for (const q of SEITEN) if (sichtbar(flaeche(q))) { shape(c, poly(flaeche(q)), shade(col, -0.18), INK, L + 1); shape(c, poly(flaeche(q, 0.45)), "#efe2c4", INK, 3); }
  const vorn = sichtbar([P(-halb, 0), P(halb, 0), P(halb, hoch)]), n = vorn ? 0 : 1, lochrand = kreis(P, mitte, loch, n);
  // Wand des Lochs: zwischen seinem vorderen und hinteren Rand
  inside(c, lochrand, () => { c.beginPath(); lochrand(c); kreis(P, mitte, loch, 1 - n)(c); c.fillStyle = shade(col, vorn ? -0.5 : -0.35); c.fill("evenodd"); strich(c, 4, INK); });
  c.beginPath(); poly([P(-halb, 0, n), P(halb, 0, n), P(halb, hoch, n), P(-halb, hoch, n)])(c); lochrand(c); c.fillStyle = vorn ? ELFENBEIN : col; c.fill("evenodd");
  (vorn ? vorderseite : rueckseite)(c, P, w, col, m);
  // heller Kragen: Das Loch bleibt auch hinter dem Kopf des Gegners lesbar
  c.beginPath(); kreis(P, mitte, loch + (vorn ? 12 : 20), n)(c); lochrand(c); c.fillStyle = vorn ? col : ELFENBEIN; c.fill("evenodd"); strich(c, vorn ? 4 : 2.5, INK);
}
/** Schatten beim Fallen, Augen und Trennstrich; gefüllt wird noch der Umriss mit Loch */
function vorderseite(c, P, w, col, { hoch, halb, loch, mitte }) {
  if (w > 0.1) { c.fillStyle = lin(c, P(0, 0)[1], P(0, hoch)[1], [[0, `rgba(120,62,24,${0.8 * Math.sin(w)})`], [0.85, "rgba(120,62,24,0)"]]); c.fill("evenodd"); }
  strich(c, L + 1, INK);
  const u = mitte + loch + 17, frei = hoch - u;
  c.fillStyle = INK; c.beginPath(); for (const v of [-0.57, 0.57]) for (const h of [0.27, 0.71]) kreis(P, u + h * frei, frei * 0.19, 0, v * halb)(c); c.fill();
  c.beginPath(); c.moveTo(...P(-halb * 0.83, u)); c.lineTo(...P(halb * 0.83, u)); strich(c, 6, INK);
}
/** Zierrand und Risse vom Aufschlag */
function rueckseite(c, P, w, col, { hoch }) {
  strich(c, L + 1, INK);
  shape(c, poly([P(-92, 12, 1), P(92, 12, 1), P(92, hoch - 14, 1), P(-92, hoch - 14, 1)]), null, shade(col, 0.45), 4);
  c.beginPath();
  for (const riss of [[[50, 188], [64, 214], [54, 242], [78, 282]], [[-58, 182], [-70, 206], [-58, 226], [-74, 254]]]) riss.forEach(([v, u], i) => c[i ? "lineTo" : "moveTo"](...P(v, u, 1)));
  strich(c, 4, INK);
}
/** Tempostriche: die Bahn, auf der seine Kanten gerade gefallen sind, hinten spitz */
function tempostriche(c, w, um, m) {
  const lang = 0.45 * smooth((w - 0.8) / 0.2) * (1 - smooth((w - 1.15) / 0.3)); if (lang < 0.03) return;
  for (const f of [-1, 1]) for (const [d, u] of [[22, 1], [40, 0.84], [22, 0.7]]) {
    const bahn = b => Array.from({ length: 13 }, (_, k) => lage(w - lang * (1 - k / 12), um)(f * (m.halb + d + b * k), m.hoch * u));
    shape(c, poly([...bahn(-0.35), ...bahn(0.35).reverse()]), "#fff", INK, 3);
  }
}
/** Zeichnet den Riesen; nurVorn: nur den Teil, der vor dem Gegner liegt */
function riesenstein(c, s, nurVorn) {
  const t = s.t, w = neigung(t), P = lage(w, s.um);
  if (t >= AB + 0.1) return;
  if (t >= AUF) {
    const nach = lauf(t, AUF, AUF + 0.22), huepf = s.calm ? 0 : Math.abs(Math.sin(nach * TAU)) * 18 * (1 - nach), oben = nurVorn ? P(0, FERN, 1)[1] : -80;
    blit(c, layer(`domino-liegt${nurVorn ? "-vorn" : ""}${s.i}`, -260, -80, 260, 90, q => inside(q, box(-260, oben, 520, 200, 0), () => riese(q, w, 1, s.col, form(0)))), 0, -huepf);
  } else if (!nurVorn) {
    const wackeln = s.um * 0.05 * Math.sin(lauf(t, STOSS, HALT) * TAU), m = masse(s);
    bei(c, 0, 0, wackeln, 1, () => { tempostriche(c, w, s.um, m); riese(c, w, s.um, s.col, m); }, Math.max(0.02, back(t / 0.2)));
  } else if (w > 0.35) inside(c, box(-600, -500, 1200, 500 + P(0, FERN / Math.sin(w))[1], 0), () => riese(c, w, s.um, s.col, masse(s)));
}

// ---------- Goldene Tafel mit dem Bildnis des Torschützen ----------
// entfärben, Kontraste hochziehen, vergolden, Kontur zurück auf Dunkelblau
const PRAEGUNG = [["color", "#877f71"], ["color-burn", "#e0e0e0"], ["color-dodge", "#b0b0b0"], ["multiply", "#ffc928"], ["lighten", INK]];
const SOCKEL = -17, KOPF = [-3, 59, 53];   // Mitte (von der Oberkante) und Radius des Bildnisses
/** Bildnis als Prägung: der Kopf ganz in Goldtönen, nur die Kontur bleibt dunkelblau */
const bildnis = (q, ch, mood) => {
  const kopf = layer(`domino-kopf${ch}${mood}`, -100, -40, 100, 140, k => drawHead(k, ch, ...KOPF, { dir: 1, mood, look: Math.PI / 2, t: 0 }));
  q.save(); blit(q, kopf);
  for (const [art, farbe] of PRAEGUNG) { q.globalCompositeOperation = art; q.fillStyle = farbe; q.fillRect(-100, -40, 200, 180); }
  q.globalCompositeOperation = "destination-in"; blit(q, kopf); q.restore();
};
/** Tafel der Höhe h, Oberkante bei 0; am Handy ohne Sterne, dort drängt sich das Bruchstück davor */
function goldbild(q, ch, h, sterne) {
  shape(q, poly([[90, h], [122, h - 18], [122, -14], [-68, -14], [-100, 0]]), "#c98a00", INK, L + 1);
  shape(q, poly([[-100, 0], [-68, -14], [122, -14], [92, 0]]), "#fff3a8", INK, L);
  const front = box(-100, 0, 192, h, 10);
  inside(q, front, () => {
    q.fillStyle = COL.gold; q.fillRect(-100, 0, 192, h); q.fillStyle = "#ffb91a"; q.fillRect(74, 0, 20, h); q.fillRect(-100, h - 30, 192, 30);
    for (const [x, b] of [[-70, 34], [-24, 12]]) shape(q, poly([[x - 90, h], [x - 90 + b, h], [x + 40 + b, 0], [x + 40, 0]]), "#fff3a8", null);
  });
  shape(q, front, null, INK, L + 1); shape(q, ell(KOPF[0], KOPF[1], 64), "#b87400", INK, 5);
  q.beginPath(); q.arc(KOPF[0], KOPF[1], 58, 2.5, 4.1); strich(q, 5, "#fff3a8");
  if (sterne) { shape(q, box(-86, h - 106, 164, 7, 4), INK, null); for (const x of [-79, 71]) shape(q, star(x, h - 74, 9, 20), "#fff", INK, 4); }
  blit(q, layer(`domino-bildnis${ch}`, -120, -40, 120, 140, k => bildnis(k, ch, "happy")));
}
/** Klappt fn um die Bodenkante, w = Winkel nach hinten; in Streifen, weil die Oberkante weiter weg ist: je flacher, desto mehr */
function klappe(c, w, hoch, fn) {
  if (Math.abs(w) < 0.02) return fn();
  const h = hoch / Math.ceil(4 + 12 * Math.abs(Math.sin(w))), ort = u => { const k = WEIT / (WEIT + u * Math.sin(w)); return [k, -AUGE_H - (u * Math.cos(w) - AUGE_H) * k]; };
  for (let u = hoch - h; u > -1; u -= h) {
    const [k0, y0] = ort(u), [k1, y1] = ort(u + h), sy = (y0 - y1) / h; if (sy < 0.01) continue;
    bei(c, 0, y0, 0, (k0 + k1) / 2, () => inside(c, box(-200, -h, 400, h + 1 / sy, 0), () => { c.translate(0, u); fn(); }), sy);
  }
}
/** Schnellt an der Bodenkante des Riesen hoch, federt nach, zwinkert und sackt beim Abgang in sich zusammen */
function goldtafel(c, s) {
  const t = s.t, weg = lauf(t, AB + 0.02, AB + 0.16) ** 1.6, x = lauf(t, AUF, AUF + 0.42); if (t < AUF || weg >= 1) return;
  const winkel = Math.PI / 2 * Math.max(-0.3, (1 - x) ** 3 * Math.cos(x * 2.2 * Math.PI)), [kx, ky, r] = KOPF, mitte = kx + r * 0.14, h = s.gold;
  const bildnisAuge = (seite, x0) => blit(c, layer(`domino-auge${seite}${s.ch}`, x0, ky - r * 0.3, x0 + r * 0.54, ky + r * 0.27, q => bildnis(q, s.ch, "")));
  inside(c, box(-400, -700, 800, 700 + SOCKEL + 8, 0), () => bei(c, 0, SOCKEL + weg * 60, -0.22 * weg, 1 + 0.12 * weg, () => klappe(c, winkel, h + 50, () => {
    c.translate(0, -h);
    blit(c, layer(`domino-gold${h}${s.ch}`, -120, -40, 145, h + 10, q => goldbild(q, s.ch, h, s.eng < 0.5)));
    bildnisAuge("l", mitte - r * 0.54); if (t < LIEGT + 0.02) bildnisAuge("r", mitte);   // sonst zugekniffen wie im Bild darunter
    const f = Math.sin(lauf(t, LIEGT, LIEGT + 0.22) * Math.PI); if (f > 0.45) funkeln(c, s.um > 0 ? 104 : -92, 4, 46 * f);
    c.translate(0, h);
  }), 1 - 0.8 * weg));
}
const funkeln = (c, x, y, r) => shape(c, star(x, y, r * 0.2, r, 4), "#fffbd6", "#ffe05a", 5);
function strahlen(c, s) {
  const t = s.t, k = eo((t - AUF - 0.06) / 0.2) * (1 - smooth((t - AB) / 0.08)), r = 350; if (k < 0.02) return;
  bei(c, 0, -160, 0, k, () => bei(c, 0, 0, s.calm ? 0 : t * 0.35, 1, () => blit(c, layer("domino-strahlen", -r, -r, r, r, q => {
    for (const [breit, lang, farbe] of [[1, r, "255,214,64"], [0.5, r * 0.88, "255,246,186"]]) {
      const g = q.createRadialGradient(0, 0, 0, 0, 0, lang); for (const [o, d] of [[0, 1], [0.65, 0.95], [1, 0]]) g.addColorStop(o, `rgba(${farbe},${d})`);
      q.fillStyle = g; q.beginPath();
      for (let i = 0; i < 12; i++) {
        const w = i / 12 * TAU, b = breit * (i % 2 ? 0.11 : 0.18);
        poly([[0, 0], ...[w - b, w + b].map(v => [Math.cos(v) * lang, Math.sin(v) * lang])])(q);
      }
      q.fill();
    }
  }, 0.5))), k * 0.84);
}

// ---------- Wolken und Aufprallstern: k 0..1 = Leben ----------
const BALLEN = [[-0.78, 0.02, 0.36], [0.8, 0.04, 0.34], [-0.38, -0.34, 0.46], [0.3, -0.42, 0.52], [0, 0.02, 0.5], [-0.45, 0.08, 0.34], [0.5, 0.08, 0.36]];
const FETZEN = [[-0.95, -0.3, 0.42], [0.15, -0.9, 0.5], [1, -0.15, 0.3]];   // so zerreißt sie: quer, hoch, Größe
function ballenwolke(c, x, y, r, col) {
  if (r < 7) return;
  bei(c, x, y, 0, r / 60, () => blit(c, layer("domino-wolke" + col, -84, -68, 84, 44, q => {
    const ballen = (kleiner, dy) => {
      q.beginPath(); for (const [bx, by, br] of BALLEN) { q.moveTo((bx + br) * 60 - kleiner, by * 60 + dy); q.arc(bx * 60, by * 60 + dy, br * 60 - kleiner, 0, TAU); }
    };
    ballen(0, 0); strich(q, 9, INK); q.fillStyle = shade(col, -0.18); q.fill(); ballen(4, -5); q.fillStyle = col; q.fill();
    q.beginPath(); q.arc(-20, -16, 15, 0.5, 2.2); q.moveTo(33, -8); q.arc(20, -20, 18, 0.7, 2); strich(q, 4, shade(col, -0.18));
  })));
}
/** Quillt auf und zerreißt in kleine Wölkchen, die schrumpfend davonziehen; raus = so weit treibt es sie quer */
function staubwolke(c, x, y, r, k, col, raus = 0) {
  if (k <= 0 || k >= 1) return;
  if (k < 0.55) return ballenwolke(c, x, y, r * (0.35 + 0.75 * back(k / 0.4)), col);
  const z = (k - 0.55) / 0.45; for (const [fx, fy, g] of FETZEN) ballenwolke(c, x + fx * r * (0.45 + 0.7 * eo(z)) + raus * eo(z), y + fy * r * 0.5, r * g * 1.6 * (1 - z) ** 1.2, col);
}
/** sy < 1 legt den Stern auf den Rasen */
function aufprall(c, x, y, r, k, sy = 1) {
  const g = r * (k < 0.4 ? 0.4 + 0.6 * eo(k / 0.4) : 1 - ((k - 0.4) / 0.6) ** 2); if (k <= 0 || k >= 1 || g < r * 0.45) return;
  shape(c, star(x, y, g * 0.62, g, 11, 0.2, sy), "#fff", INK, L); shape(c, star(x, y, g * 0.4, g * 0.68, 11, 0.2, sy), COL.gold, null);
}
/** Staub des Aufschlags, schießt zur Seite f davon */
function aufschlagstaub(c, f, t, g) {
  const k = (t - AUF) / 0.36; for (const [x, y, r, spaet] of [[95, 26, 56, 0], [165, -4, 74, 0], [130, 44, 44, 0.12]]) staubwolke(c, f * (x + 120 * eo(k)), y, r * g, k - spaet, STAUB);
}
/** Wolken des Abgangs [x, y, Radius, Verspätung]: steigen auf und ziehen nach außen ab */
function abgangswolken(c, t, liste, hub) {
  for (const [x, y, r, spaet] of liste) { const k = (t - AB - spaet) / 0.2; staubwolke(c, x, y + hub * (1 - eo(k)), r, k, WEISS, Math.sign(x) * 150); }
}

// ---------- Ball ----------
const KOEPFT = [165, 380], NEBEN = 190;   // in diesem Abstand erreicht der Torschütze den Ball; sonst fällt der Ball so weit daneben
/** Ort des Balls: über die Reihe auf den Riesen, der wirft ihn ab, vom Torschützen aufs Gold geköpft, am Ende neben ihm */
function ballOrt(s) {
  const t = s.t, r = s.reihe, oben = lage(0, s.um)(0, masse(s).hoch)[1] - BALL, gold = SOCKEL - s.gold - BALL - 8;
  // steht der Torschütze zu nah oder zu weit weg, springt der Ball auf der freien Seite vom Rasen ab
  const weit = Math.abs(s.pos[0] - s.pos[1]) / s.gr, koepft = weit > KOEPFT[0] && weit < KOEPFT[1];
  const wx = s.seite * (koepft ? weit : -NEBEN), wy = koepft ? -(128 + SPRUNG) / s.gr - 14 : -BALL;
  if (t < r[0].t0) return [s.um * (r[0].x - 90 * (1 - t / r[0].t0)), s.hinten - r[0].h * 0.5 - 20];
  if (t < STOSS) {
    const j = r.findLastIndex(p => t >= p.t0), p = r[j], q = r[j + 1] || { x: 0, h: s.hinten - oben - 20, t0: STOSS }, k = lauf(t, p.t0, q.t0);
    return [s.um * mix(p.x, q.x, k), s.hinten - mix(p.h, q.h, k) - 20 - (r[j + 1] ? 16 * Math.sin(k * Math.PI) : 0)];
  }
  if (t < NICK) { const k = lauf(t, FALL, NICK); return [wx * (1 - (1 - k) ** 3.4), mix(oben, wy, k ** 2.6) - 46 * Math.sin(Math.min(1, k / 0.7) * Math.PI)]; }
  if (t < AB) {
    // erst steil hoch, dann von oben herein: nie vor dem Gesicht
    const k = lauf(t, NICK, LIEGT), nach = s.calm ? 0 : Math.sin(lauf(t, LIEGT, LIEGT + 0.09) * Math.PI) * 7;
    return [wx * (1 - k ** 2.2), mix(wy, gold, 1 - (1 - k) ** 2.4) - Math.sin(k * Math.PI) * 14 - nach];
  }
  const k = (t - AB) / 0.14, ziel = s.seite * (koepft ? weit + 100 : 200);
  return [ziel * Math.min(1, k * 0.85 + 0.15 * k * k), k < 1 ? mix(gold, -BALL, k * k) : -BALL - 34 * Math.max(0, Math.sin((k - 1) * Math.PI))];
}

// ---------- Reaktionen am Kopf ----------
const kopfball = (p, r, k, e, s) => ({ mood: "happy", feet: true, dy: s.calm ? 0 : -Math.sin(lauf(s.t, NICK - 0.13, NICK + 0.13) * Math.PI) * SPRUNG });
const BROCKEN = [[-0.74, -0.72], [-0.84, -1.16], [-0.42, -1.42], [-0.08, -1.3], [0.34, -1.5], [0.78, -1.12], [0.68, -0.7], [0.3, -0.84], [0, -0.7], [-0.36, -0.86]];
const KRUEMEL = [[-0.95, 0, 0.15], [1.02, 0.5, 0.16]];   // Seite, Vorsprung, Größe
/** Große runde Augen, zugekniffen beim Blinzeln, und offener Mund */
function verdutzt(c, x, y, r, zu, hoch) {
  for (const f of [-1, 1]) {
    shape(c, ell(x + f * r * 0.31, y, r * 0.29, r * (zu ? 0.1 : 0.33)), "#fff", INK, 3.5);
    if (!zu) shape(c, ell(x + f * r * 0.31, y - r * (hoch ? 0.13 : 0), r * 0.11), INK, null);
  }
  shape(c, ell(x, y + r * 0.5, r * 0.13, r * 0.15), "#7a1f2b", INK, 3.5);
}
/** Bruchstück als Mütze, daneben rieseln Krümel; P: Kopfradien -> Feld */
function bruchstueck(c, P, r, t, calm) {
  shape(c, poly(BROCKEN.map(([u, v]) => P([u + 0.12, v - 0.12]))), "#c9b58c", INK, 4);
  shape(c, poly(BROCKEN.map(P)), ELFENBEIN, INK, 4.5);
  shape(c, ell(...P([-0.32, -1.08]), r * 0.2), INK, null); shape(c, poly([[0.24, -1.42], [0.34, -1.46], [0.36, -0.86], [0.26, -0.88]].map(P)), INK, null);
  for (const [seite, vor, g] of KRUEMEL) {
    const f = calm ? vor : ((t - AUF) * 2.2 + vor) % 1, [x, y] = P([seite * (0.85 + 0.25 * f), -0.75 + 1.35 * f * f]), q = g * r * (1 - 0.5 * f);
    shape(c, poly([[x - q, y], [x - q * 0.2, y - q], [x + q, y - q * 0.3], [x + q * 0.4, y + q]]), "#efe3c4", INK, 2.5);
  }
}
/** Sieht den Stein kommen, steht dann verdutzt mit einem Bruchstück auf dem Kopf im Loch, blinzelt und schaut zum Gold hoch */
function imLoch(p, r, k, e, s) {
  const { t, calm } = s, drin = t >= AUF; if (t < HALT) return null;
  const zu = !calm && t > NICK + 0.08 && t < NICK + 0.14, hoch = !drin || calm || t > NICK + 0.08, P = ([a, b]) => [p.x + a * r, p.y + b * r];
  const ruck = calm ? 0 : Math.sin(lauf(t, AUF, AUF + 0.145) * Math.PI) * 18, dy = drin ? -ruck - 14 * (1 - smooth((t - AB - 0.05) / 0.07)) : 5 * smooth((t - FALL) / 0.1);
  return {
    mood: "sad", feet: true, dy,
    face: c => { c.globalAlpha = e; verdutzt(c, p.x + p.dir * r * 0.14, p.y - r * 0.02, r, zu, hoch); c.globalAlpha = 1; },
    front: c => { if (drin) { c.globalAlpha = e; bruchstueck(c, P, r, t, calm); c.globalAlpha = 1; } },
  };
}

/** Reihe vom Riesen rückwärts bis zum Tor: Der letzte lehnt sich an ihn an, davor wird jeder gleichmäßig kleiner */
function reiheBauen(s, X) {
  const platz = (s.um > 0 ? X - 150 : 480) - ABSTAND, n = Math.round(clamp(platz / 60, 4, 7)), hoehe = nr => mix(204 - 22 * s.eng, 88, nr / (n - 1));
  let summe = 0; for (let nr = 0; nr < n - 1; nr++) summe += hoehe(nr);
  const luecke = clamp(platz / summe, 0.47 + 0.1 * s.eng, 0.6 + 0.08 * s.eng);
  s.reihe = []; for (let nr = 0, x = -ABSTAND; nr < n; x -= hoehe(nr++) * luecke) s.reihe.unshift({ nr, x, h: hoehe(nr) });
  // jeder fällt schneller als der vorige und stößt den nächsten bei 0,6 seiner Fallzeit an
  const tempo = i => 1 - 0.5 * i / n, takt = (STOSS - 0.1) / (0.6 * s.reihe.reduce((m, _, i) => m + tempo(i), 0));
  let t0 = 0.1;
  s.reihe.forEach((r, i) => {
    Object.assign(r, { t0, d: takt * tempo(i), ende: [0.86, 0.95, 1.02, 1.08][r.nr] || 1.14, flach: r.nr ? 1.34 : 1.5, zahlen: [1 + (i * 3) % 4, 1 + (i + 2) % 4], ab: AB + 0.02 + 0.03 * i / n });
    t0 += 0.6 * r.d;
  });
}

export default {
  dur: ENDE, still: 1.33, hoch: 402, ball: true, react: { opp: imLoch, me: kopfball },
  start(s, a) {
    s.calm = a.calm; s.gx = Math.abs(s.pos[1 - s.i] - (s.dir > 0 ? GOAL_W : W - GOAL_W));
    const X = s.gx / s.ende;
    // am Handy (1) sind die Spieler im Verhältnis größer: Reihe weiter hinten, Loch und goldene Tafel höher
    s.eng = clamp((1.25 - s.ende) / 0.15, 0, 1); s.hinten = -92 - 22 * s.eng; s.gold = Math.round(260 + 32 * s.eng);
    s.um = X < 430 ? -1 : 1;   // steht der Gegner nah am Tor, kommt die Reihe von der Feldseite
    s.seite = Math.sign((s.pos[s.i] - s.pos[1 - s.i]) * s.dir) || 1;   // auf welcher Seite des Gegners der Torschütze steht
    reiheBauen(s, X);
  },
  back(c, s, a) {
    const t = s.t, X = s.gx / s.gr;
    s.reihe.forEach((r, i) => einmal(s, "klack" + i, r.t0 + r.d, () => a.shake(3 + i)));
    einmal(s, "rums", AUF, () => {
      a.shake(34);
      for (let i = 0, f = 1; i < a.n(54); i++, f = -f) {
        a.P({ type: "conf", ...welt(s, X + f * rand(80, 130), rand(-280, -60)), vx: f * s.dir * rand(60, 620), vy: rand(-760, -160), life: rand(0.6, 1), size: rand(15, 25),
          col: [COL.gold, s.col, "#fff"][i % 3], g: 1300, rot: rand(0, TAU), vr: rand(-12, 12), drag: 1.2 });
      }
    });
    feld(c, s, () => {
      c.translate(X, 0);
      strahlen(c, s);
      c.save(); c.scale(s.um, 1); c.translate(0, s.hinten); reihe(c, s); c.restore();
      goldtafel(c, s);
      aufprall(c, 0, -6, 370, (t - AUF + 0.012) / 0.14, 0.17);
      const nah = lauf(t, FALL, AUF); if (nah > 0 && nah < 1) shape(c, ell(0, 16 + 14 * nah, 100 + 130 * nah, 14 + 52 * nah), `rgba(8,16,50,${0.3 + 0.35 * nah})`, null);
      riesenstein(c, s, false);
      abgangswolken(c, t, [[-78, -20, 62, 0], [84, -44, 84, 0.01], [-14, -120, 58, 0.03]], 60);
      [[-70, -60], [48, -120], [-12, -190]].forEach(([x, y], i) => {   // letztes Goldglitzern
        const f = Math.sin(lauf(t, 1.41 + i * 0.03, 1.51 + i * 0.03) * Math.PI); if (f > 0.2) funkeln(c, x, y, 34 * f);
      });
      aufschlagstaub(c, s.seite, t, 0.68);   // auf seiner Seite kleiner und hinter dem Torschützen
    });
  },
  front(c, s) {
    const t = s.t;
    feld(c, s, () => {
      c.translate(s.gx / s.gr, 0);
      riesenstein(c, s, true);
      drawBall(c, s.skin, ...ballOrt(s), BALL, (Math.min(t, LIEGT) * s.um + Math.max(0, t - AB) * s.seite) * 11);
      aufschlagstaub(c, -s.seite, t, 1);
      abgangswolken(c, t, [[-104, 26, 46, 0], [92, 30, 58, 0], [-12, 50, 36, 0]], 16);
    });
  },
};
