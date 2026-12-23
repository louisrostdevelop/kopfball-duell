// Domino „Durchs Loch“: Ab dem Tor werden die Steine immer größer, der Ball reitet auf der Welle. Der haushohe letzte Stein
// zögert, kippt nach vorn und klatscht über den Gegner: Der steht heil im Loch des Steins. An seiner Bodenkante klappt die
// goldene Tafel mit dem Torschützen hoch und schiebt die nachgesackte Reihe wieder an; der Torschütze köpft den Ball oben aufs
// Gold. Beim Abgang springt der Ball hinunter zum Torschützen, Tafel und Reihe klappen zusammen in die Wolken.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { COL, ENDE, GOAL_W, INK, L, TAU, W, at, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rand, shade, shape, smooth, star, strich, welt } from "../kit.js";

const STOSS = 0.54, HALT = 0.65, FALL = 0.665, AUF = 0.895;           // Welle am Riesenstein, er steht zurückgelehnt still, Kippen, Aufschlag
const NICK = 1.04, LIEGT = 1.2, AB = 1.34;                          // Torschütze köpft, Ball auf Gold, Abgang
const HINTEN = -92;                                                  // so weit steht die Reihe hinter den Spielern: Oberkanten bleiben über den Haaren
const ELFENBEIN = "#fff6dc", BALL = 21, SPRUNG = 46;                 // SPRUNG: so hoch hüpft der Torschütze zum Kopfball
const feder = x => (x <= 0 ? 1 : x >= 1 ? 0 : (1 - x) ** 3 * Math.cos(x * 2.2 * Math.PI));   // 1 -> 0 mit Überschwingen

// ---------- Steine der Reihe: vorn Elfenbein, hinten Teamfarbe; kippen um die untere rechte Kante ----------
const AUGEN = { 1: [[0.5, 0.5]], 2: [[0.26, 0.25], [0.74, 0.75]], 3: [[0.22, 0.2], [0.5, 0.5], [0.78, 0.8]], 4: [[0.26, 0.25], [0.74, 0.25], [0.26, 0.75], [0.74, 0.75]] };
/** r: { x, h Höhe, w Kippwinkel, n: [untere, obere] Augenzahl } */
function stein(c, { x, h, w, n }, col) {
  const dick = h * 0.19, dx = h * 0.24, dy = -h * 0.13, punkt = clamp(1 - w / 0.35, 0, 1), co = Math.cos(w), si = Math.sin(w), P = (a, b) => [x + a * co - b * si, a * si + b * co];
  const A = P(-dick, 0), B = P(0, 0), C = P(0, -h), D = P(-dick, -h), M = P(-dick * 0.52, 0), N = P(-dick * 0.52, -h), lw = Math.min(L + 1, h * 0.05);
  const tief = (p, q, fill) => shape(c, poly([p, q, [q[0] + dx, q[1] + dy], [p[0] + dx, p[1] + dy]]), fill, INK, lw);   // Fläche von der Kante p-q in die Tiefe
  if (co * dx + si * dy > 0) {
    tief(B, C, ELFENBEIN);
    // Augen nur am stehenden Stein, gekippt bleibt eine ruhige Fläche
    if (punkt > 0) {
      c.save(); c.transform(dx, dy, C[0] - B[0], C[1] - B[1], ...B); c.fillStyle = INK; c.beginPath(); c.rect(0.12, 0.5 - 0.012 * punkt, 0.76, 0.024 * punkt);
      n.forEach((zahl, k) => { for (const [v, u] of AUGEN[zahl]) { c.moveTo(v + 0.14 * punkt, (u + k) / 2); c.ellipse(v, (u + k) / 2, 0.14 * punkt, 0.062 * punkt, 0, 0, TAU); } }); c.fill(); c.restore();
    }
  } else tief(A, D, col);
  if (si * dx - co * dy > 0) tief(D, C, shade(col, 0.3));
  c.beginPath(); poly([A, B, C, D])(c); c.fillStyle = "#f3e6c8"; c.fill(); c.beginPath(); poly([A, M, N, D])(c); c.fillStyle = col; c.fill(); strich(c, lw * 0.6, INK);
  shape(c, poly([A, B, C, D]), null, INK, lw);
}
/** Kippwinkel eines Steins: fällt beschleunigt und prallt am Ende einmal kurz nach; k = Teil der Fallzeit */
const kipp = (k, ende) => (k <= 0 ? 0 : k < 1 ? ende * k * k : ende - Math.max(0, Math.sin((k - 1) * 4)) * 0.09 * Math.max(0, 1 - (k - 1)));
/** Ohne Riesenstein fehlt der Reihe die Stütze: 0 = angelehnt, 1 = flach. Danach lehnt sie an der Oberkante der Goldtafel und
    geht nur so weit hoch wie diese; stein = der letzte der Reihe */
const FLACH = 1.44;
function sack(t, stein) {
  if (t < AUF) return clamp((t - AUF + 0.075) / 0.06, 0, 1) ** 1.2;
  return (Math.acos(clamp((goldHoch(t) + HINTEN - 44) / stein.h, Math.cos(FLACH), Math.cos(stein.ende))) - stein.ende) / (FLACH - stein.ende);
}

// ---------- Riesenstein: Quader mit Loch in echter Perspektive, kippt um seine Unterkante zum Betrachter ----------
const DICK = 30, FERN = 106;                                       // so weit steht der Stein hinter dem Gegner
/** Maße des Steins: Am Handy sind die Köpfe im Verhältnis größer, dann rückt ein größeres Loch höher, damit über den Haaren Platz
    bleibt. hoch, halb: Umriss; loch: Halbmesser, mitte: Höhe des Lochs. Beim Aufschlag gilt überall die Grundform */
const masse = gr => { const k = clamp((1 / gr - 1) / 0.28, 0, 1); return { hoch: 298 + 30 * k, halb: 106 + 16 * k, loch: 76 + 25 * k, mitte: FERN + 51 * k }; };
const GRUND = masse(1);
const AUGE_H = 132, WEIT = 900;                                   // Augenhöhe und Abstand des Betrachters
/** Punkt des Steins im Feld: v quer, u hoch, n Tiefe (0 = Vorderseite), w Kippwinkel. Mitten im Sturz rückt der Betrachter heran,
    die Unterkante bleibt dabei gleich groß: Die Oberkante wächst ihm riesig entgegen */
const lage = w => {
  const co = Math.cos(w), si = Math.sin(w), weit = WEIT - 640 * Math.max(0, Math.sin(2 * w)), nah = WEIT / (WEIT + FERN) * (weit + FERN);
  return (v, u, n = 0) => { const y = u * co + n * si, k = nah / (weit + FERN - u * si + n * co); return [(v + n * co * 0.5) * k, -AUGE_H - (y - AUGE_H) * k - n * co * 0.4]; };
};
const kreis = (P, v, u, r, n = 0) => poly(Array.from({ length: 26 }, (_, k) => P(v + Math.cos(k / 26 * TAU) * r, u + Math.sin(k / 26 * TAU) * r, n)));
/** Seitenflächen als Ecken (quer, hoch, Tiefe 0..1); die untere sieht man nie */
const RAND = [[[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], [[-1, 0, 1], [-1, 0, 0], [-1, 1, 0], [-1, 1, 1]], [[-1, 1, 0], [1, 1, 0], [1, 1, 1], [-1, 1, 1]]];
const zumAuge = ([a, b, d]) => (b[0] - a[0]) * (d[1] - a[1]) < (b[1] - a[1]) * (d[0] - a[0]);
function riese(c, w, col, { hoch: HOCH, halb: HALB, loch: LOCH, mitte: MITTE } = GRUND) {
  const P = lage(w), flaeche = (q, n0 = 0, n1 = 1) => q.map(([v, u, n]) => P(v * HALB, u * HOCH, mix(n0, n1, n) * DICK));
  for (const q of RAND) {
    if (!zumAuge(flaeche(q))) continue;
    shape(c, poly(flaeche(q)), shade(col, -0.22), INK, L + 1); shape(c, poly(flaeche(q, 0, 0.45)), "#e9dcc0", INK, 3);
  }
  const vorn = zumAuge([P(-HALB, 0), P(HALB, 0), P(HALB, HOCH)]), n = vorn ? 0 : DICK, platte = poly([P(-HALB, 0, n), P(HALB, 0, n), P(HALB, HOCH, n), P(-HALB, HOCH, n)]);
  // Lochwand: was zwischen vorderem und hinterem Lochrand zu sehen ist
  inside(c, kreis(P, 0, MITTE, LOCH, n), () => { c.beginPath(); kreis(P, 0, MITTE, LOCH, n)(c); kreis(P, 0, MITTE, LOCH, DICK - n)(c); c.fillStyle = shade(col, -0.55); c.fill("evenodd"); strich(c, 4, INK); });
  c.beginPath(); platte(c); kreis(P, 0, MITTE, LOCH, n)(c); c.fillStyle = vorn ? ELFENBEIN : col; c.fill("evenodd");
  if (vorn) {
    // Schatten auf der Unterseite: je weiter er kippt, desto dunkler
    if (w > 0.1) { c.fillStyle = `rgba(62,26,92,${0.62 * Math.sin(w)})`; c.fill("evenodd"); }
    c.strokeStyle = INK; c.lineWidth = L + 1; c.stroke();
    const u0 = MITTE + LOCH + 17, frei = HOCH - u0;   // Feld über dem Loch: Trennstrich und vier Augen
    c.fillStyle = INK; c.beginPath(); for (const v of [-0.57, 0.57]) for (const u of [0.27, 0.71]) kreis(P, v * HALB, u0 + u * frei, frei * 0.18)(c); c.fill();
    c.beginPath(); c.moveTo(...P(-HALB * 0.83, u0)); c.lineTo(...P(HALB * 0.83, u0)); strich(c, 6, INK);
  } else {
    c.strokeStyle = INK; c.lineWidth = L + 1; c.stroke();
    shape(c, poly([P(-92, 12, n), P(92, 12, n), P(92, HOCH - 14, n), P(-92, HOCH - 14, n)]), null, shade(col, 0.45), 4);
    // zwei Sterne in den vorderen Ecken, in die Tiefe gestreckt, damit sie liegend nicht zum Strich werden
    for (const m of [-58, 58]) shape(c, poly(Array.from({ length: 10 }, (_, k) => { const g = k * Math.PI / 5, r = k % 2 ? 10 : 22; return P(m + Math.sin(g) * r, 240 - Math.cos(g) * r * 1.6, n); })), COL.gold, INK, 3);
  }
  // heller Kragen: Das Loch bleibt auch hinter und unter dem Kopf des Gegners lesbar
  c.beginPath(); kreis(P, 0, MITTE, LOCH + 12, n)(c); kreis(P, 0, MITTE, LOCH, n)(c); c.fillStyle = vorn ? shade(col, -0.5 * Math.sin(Math.max(0, w))) : "#fff6dc"; c.fill("evenodd"); strich(c, 4, INK);
  // Bruchstelle vorn am Lochrand mit Rissen: Von hier stammt der Brocken auf dem Kopf des Gegners
  if (!vorn) {
    const am = (g, r) => P(Math.cos(g) * r, MITTE + Math.sin(g) * r, n);
    shape(c, poly([am(0.5, LOCH - 2), am(0.62, LOCH + 17), am(0.76, LOCH + 11), am(0.86, LOCH + 24), am(1.02, LOCH - 2)]), shade(col, -0.55), INK, 3);
    for (const [g, l] of [[0.8, 40], [1.72, 60], [2.4, 44]]) { c.beginPath(); c.moveTo(...am(g, LOCH + 4)); c.lineTo(...am(g + 0.1, LOCH + 4 + l * 0.4)); c.lineTo(...am(g - 0.05, LOCH + 4 + l * 0.7)); c.lineTo(...am(g + 0.06, LOCH + 4 + l)); strich(c, 5, INK); }
  }
}
/** Kippwinkel: der Stoß lässt ihn wackeln, er zögert nach hinten gelehnt, dann fällt er immer schneller */
const neigung = t => (t < STOSS ? 0 : t < FALL ? 0.13 * Math.sin(clamp((t - STOSS) / (HALT - STOSS), 0, 1) * Math.PI * 1.5) : mix(-0.13, Math.PI / 2, clamp((t - FALL) / (AUF - FALL), 0, 1) ** 1.8));
/** Tempolinien neben den Seitenkanten: zeigen vom Drehpunkt weg, vorn dick, hinten spitz */
function tempolinien(c, w, m) {
  const k = smooth((w - 0.2) / 0.25) * (1 - smooth((w - 1.1) / 0.25)), P = lage(w); if (k < 0.05) return;
  for (const f of [-1, 1]) for (const [d, von, bis] of [[26, 0.5, 0.98], [52, 0.68, 1.04], [78, 0.8, 0.98]]) {
    const v = f * (m.halb + d), u = m.hoch * bis; shape(c, poly([P(v, mix(u, m.hoch * von, k)), P(v - 4.5, u), P(v + 4.5, u)]), "#fff", INK, 3);
  }
}
/** Zeichnet den Riesenstein; nurVorn: nur den Teil, der vor dem Gegner liegt */
function riesenstein(c, s, a, nurVorn) {
  const t = s.t, w = neigung(t), nach = clamp((t - AUF) / 0.22, 0, 1), m = masse(s.gr);
  if (t >= AUF) {
    const huepf = a.calm ? 0 : Math.abs(Math.sin(nach * TAU)) * 18 * (1 - nach);
    const kante = lage(Math.PI / 2)(0, FERN, DICK)[1];
    blit(c, layer(`domino-liegt${nurVorn ? "-vorn" : ""}${s.i}`, -260, -80, 260, 90, q => inside(q, box(-260, nurVorn ? kante : -80, 520, 200, 0), () => riese(q, Math.PI / 2, s.col))), 0, -huepf);
  } else if (nurVorn) {
    const y = lage(w)(0, FERN / Math.sin(w))[1];   // ab hier ragt er über den Gegner nach vorn
    inside(c, box(-600, -500, 1200, 500 + y, 0), () => riese(c, w, s.col, m));
  } else {
    const wackeln = t < STOSS || t > HALT ? 0 : s.um * 0.05 * Math.sin((t - STOSS) / (HALT - STOSS) * TAU);
    at(c, 0, 0, wackeln, 1, () => { tempolinien(c, w, m); riese(c, w, s.col, m); }, Math.max(0.02, back(t / 0.2)));
  }
}

// ---------- Goldene Tafel mit dem Torschützen ----------
const GOLD_H = 260, KOPF = [-3, -201, 53];
const zuklapp = t => smooth((t - AB - 0.02) / 0.11);
/** Winkel der Tafel nach hinten: schnellt aus der Bodenkante hoch, federt nach und klappt beim Abgang wieder um */
const goldWinkel = t => Math.PI / 2 * Math.max(feder((t - AUF) / 0.42), -0.3) + zuklapp(t) * 1.5;
/** Punkt in Höhe u auf der um w nach hinten geklappten Tafel: [Größe, y] */
const klappOrt = (w, u) => { const k = WEIT / (WEIT + u * Math.sin(w)); return [k, -AUGE_H - (u * Math.cos(w) - AUGE_H) * k]; };
/** So hoch steht die Oberkante der Tafel gerade über dem Rasen */
const goldHoch = t => 17 - klappOrt(goldWinkel(t), GOLD_H)[1];
/** Kopf mit Lachmund; die Augen liegen als eigene Ebene darüber, damit er zwinkern kann */
const kopf = (q, ch, mood) => drawHead(q, ch, ...KOPF, { dir: 1, mood, look: Math.PI / 2, t: 0 });
/** Strahlenkranz: volle helle Flächen in zwei Goldtönen, nur die Spitzen laufen aus; so bleibt er auch auf dem Rasen leuchtend */
function strahlen(c, s, a) {
  const t = s.t, k = eo((t - AUF - 0.06) / 0.2) * (1 - smooth((t - AB) / 0.08)), r = 330; if (k < 0.02) return;
  at(c, 0, -170, a.calm ? 0 : t * 0.35, k, () => blit(c, layer("domino-strahlen", -r, -r, r, r, q => {
    for (const [breit, lang, farbe] of [[1, 1, "255,214,64"], [0.5, 0.88, "255,246,186"]]) {
      const g = q.createRadialGradient(0, 0, 0, 0, 0, r * lang); for (const [o, d] of [[0, 1], [0.6, 0.95], [1, 0]]) g.addColorStop(o, `rgba(${farbe},${d})`);
      q.fillStyle = g; q.beginPath();
      for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, b = breit * (i % 2 ? 0.11 : 0.18), l = r * lang; q.moveTo(0, 0); q.lineTo(Math.cos(w - b) * l, Math.sin(w - b) * l); q.lineTo(Math.cos(w + b) * l, Math.sin(w + b) * l); }
      q.fill();
    }
  }, 0.5)));
}
/** Klappt fn (Höhe 0 bis hoch) um die Bodenkante: w = Winkel nach hinten; in Streifen, weil die Oberkante weiter weg ist */
function klappe(c, w, hoch, fn) {
  if (Math.abs(w) < 0.02) return fn();
  const N = 13;
  for (let i = N; i--;) {
    const u0 = i / N * hoch, u1 = (i + 1) / N * hoch, [k0, y0] = klappOrt(w, u0), [k1, y1] = klappOrt(w, u1), sy = (y0 - y1) / (u1 - u0); if (sy < 0.01) continue;
    c.save(); c.translate(0, y0); c.scale((k0 + k1) / 2, sy); c.beginPath(); c.rect(-200, -(u1 - u0), 400, u1 - u0 + 1 / sy); c.clip(); c.translate(0, u0); fn(); c.restore();
  }
}
function goldtafel(c, s) {
  const t = s.t; if (t < AUF || zuklapp(t) >= 1) return;
  at(c, 0, -17, 0, 1, () => klappe(c, goldWinkel(t), 310, () => {
    blit(c, layer(`domino-gold${s.ch}`, -120, -300, 145, 10, q => {
      shape(q, poly([[90, 0], [122, -18], [122, -GOLD_H - 14], [-68, -GOLD_H - 14], [-100, -GOLD_H]]), "#c98a00", INK, L + 1);
      shape(q, poly([[-100, -GOLD_H], [-68, -GOLD_H - 14], [122, -GOLD_H - 14], [92, -GOLD_H]]), "#fff3a8", INK, L);
      const front = box(-100, -GOLD_H, 192, GOLD_H, 10);
      inside(q, front, () => {
        q.fillStyle = COL.gold; q.fillRect(-100, -GOLD_H, 192, GOLD_H); q.fillStyle = "#ffb91a"; q.fillRect(74, -GOLD_H, 20, GOLD_H); q.fillRect(-100, -30, 192, 30);
        q.fillStyle = "#fff3a8"; for (const [x, b] of [[-70, 34], [-24, 12]]) { q.beginPath(); poly([[x - 90, 0], [x - 90 + b, 0], [x + 40 + b, -GOLD_H], [x + 40, -GOLD_H]])(q); q.fill(); }
      });
      shape(q, front, null, INK, L + 1); shape(q, ell(...KOPF.slice(0, 2), 64), "#ffb91a", INK, 4);
      shape(q, box(-86, -106, 164, 7, 4), INK, null);
      for (const x of [-75, 67]) shape(q, star(x, -74, 10, 22), "#fff", INK, 4);
      kopf(q, s.ch, "happy");
    }));
    // Augen offen, beim Zwinkern nur das linke
    const [x, y, r] = KOPF, mitte = x + r * 0.14, auge = (name, x0) => blit(c, layer(`domino-auge${name}${s.ch}`, x0, y - r * 0.3, x0 + r * 0.54, y + r * 0.27, q => kopf(q, s.ch, "")));
    auge("l", mitte - r * 0.54); if (t < LIEGT + 0.02) auge("r", mitte);
    // Pling zum Zwinkern: ein Funkeln an der freien Ecke
    const f = Math.sin(clamp((t - LIEGT) / 0.22, 0, 1) * Math.PI); if (f > 0.45) shape(c, star(s.um > 0 ? 104 : -92, -GOLD_H + 4, 9 * f, 46 * f, 4), "#fffbd6", "#ffe05a", 5);
  }));
}

// ---------- Staubwolke mit Kontur: k 0..1 = Leben ----------
const BALLEN = [[-0.78, 0.02, 0.36], [0.8, 0.04, 0.34], [-0.38, -0.34, 0.46], [0.3, -0.42, 0.52], [0, 0.02, 0.5], [-0.45, 0.08, 0.34], [0.5, 0.08, 0.36]];
const FETZEN = [[-0.95, -0.3, 0.42], [0.15, -0.9, 0.5], [1, -0.15, 0.3]];   // so zerreißt sie: quer, hoch, Größe
const wolkenbild = (c, x, y, r, col) => {
  if (r < 7) return;
  at(c, x, y, 0, r / 60, () => blit(c, layer("domino-wolke" + col, -84, -68, 84, 44, q => {
    const ballen = (kleiner, dy) => { q.beginPath(); for (const [bx, by, br] of BALLEN) { q.moveTo(bx * 60 + br * 60 - kleiner, by * 60 + dy); q.arc(bx * 60, by * 60 + dy, br * 60 - kleiner, 0, TAU); } };
    ballen(0, 0); strich(q, 9, INK); q.fillStyle = shade(col, -0.18); q.fill(); ballen(4, -5); q.fillStyle = col; q.fill();
    q.beginPath(); q.arc(-20, -16, 15, 0.5, 2.2); q.moveTo(33, -8); q.arc(20, -20, 18, 0.7, 2); strich(q, 4, shade(col, -0.18));
  })));
};
/** Quillt auf, reißt dann in kleine Wölkchen, die rasch schrumpfend davonziehen; raus = so weit treibt es sie zusätzlich quer */
function wolke(c, x, y, r, k, col = "#ffffff", raus = 0) {
  if (k <= 0 || k >= 1) return;
  if (k < 0.55) return wolkenbild(c, x, y, r * (0.35 + 0.75 * back(k / 0.4)), col);
  const z = (k - 0.55) / 0.45; for (const [fx, fy, g] of FETZEN) wolkenbild(c, x + fx * r * (0.45 + 0.7 * eo(z)) + raus * eo(z), y + fy * r * 0.5, r * g * 1.6 * (1 - z) ** 1.2, col);
}
/** Gezackter Aufprallstern: springt auf und zieht sich wieder zusammen; sy < 1 legt ihn auf den Rasen */
function aufprall(c, x, y, r, k, sy = 1) {
  if (k <= 0 || k >= 1) return;
  const g = r * (k < 0.4 ? 0.4 + 0.6 * eo(k / 0.4) : 1 - ((k - 0.4) / 0.6) ** 2); if (g < r * 0.45) return;
  shape(c, star(x, y, g * 0.62, g, 11, 0.2, sy), "#fff", INK, L); shape(c, star(x, y, g * 0.4, g * 0.68, 11, 0.2, sy), COL.gold, null);
}
/** Aufschlag: Staub schießt nach einer Seite davon (f = -1 oder 1) */
function rumsStaub(c, f, t, kurz) {
  const k = (t - AUF) / 0.36, g = kurz ? 0.68 : 1; for (const [x, y, r, spaet] of [[95, 26, 56, 0], [165, -4, 74, 0], [130, 44, 44, 0.12]]) wolke(c, f * (x + 120 * eo(k)), y, r * g, k - spaet, "#fff8e6");
}

// ---------- Ball ----------
/** Ball: hüpft von Stein zu Stein auf den Riesen, hängt kurz in der Luft, wird außen neben dem Gold wieder hochgeköpft und landet
    darauf; zum Schluss springt er hinunter neben den Torschützen */
function ball(c, s, a) {
  const t = s.t, r = s.reihe, n = r.length, m = masse(s.gr), oben = lage(0)(0, m.hoch)[1] - BALL, gold = -GOLD_H - 17 - 14 - BALL + 6; let x = 0, y;
  // steht der Torschütze zu nah oder zu weit weg, springt der Ball auf der freien Seite vom Rasen ab
  const weit = Math.abs(s.pos[0] - s.pos[1]) / s.gr, koepft = weit > 165 && weit < 380, wx = koepft ? s.seite * weit : -s.seite * 190, wy = koepft ? -(128 + SPRUNG) / s.gr - 14 : -BALL;
  if (t < STOSS) {
    const j = r.findLastIndex(p => t >= p.t0), p = r[j], q = r[j + 1] || { x: 0, h: HINTEN - oben - 20, t0: STOSS };
    if (!p) { x = s.um * (r[0].x - 90 * (1 - t / r[0].t0)); y = HINTEN - r[0].h * 0.5 - 20; }
    else { const k = (t - p.t0) / (q.t0 - p.t0); x = s.um * mix(p.x, q.x, k); y = HINTEN - mix(p.h, q.h, k) - 20 - Math.sin(k * Math.PI) * (j < n - 1 ? 16 : 0); }
  } else if (t < NICK) { const k = clamp((t - FALL - 0.1) / (NICK - FALL - 0.1), 0, 1); x = wx * Math.sin(k * Math.PI / 2); y = mix(oben, wy, k ** 2.4); }
  // erst steil hoch, dann von oben herein: nie vor dem Gesicht
  else { const k = clamp((t - NICK) / (LIEGT - NICK), 0, 1); x = wx * (1 - k ** 2.2); y = mix(wy, gold, 1 - (1 - k) ** 2.4) - Math.sin(k * Math.PI) * 14; if (!a.calm) y -= Math.abs(Math.sin(clamp((t - LIEGT) / 0.09, 0, 1) * Math.PI)) * 7; }
  const ab = (t - AB) / 0.14; if (ab > 0) { x = s.seite * (koepft ? weit + 100 : 200) * Math.min(1, ab * 0.85 + 0.15 * ab * ab); y = ab < 1 ? mix(gold, -BALL, ab * ab) : -BALL - 34 * Math.max(0, Math.sin((ab - 1) * Math.PI)); }
  drawBall(c, s.skin, x, y, BALL, (Math.min(t, LIEGT) * s.um + Math.max(0, t - AB) * s.seite) * 11);
}

export default {
  dur: ENDE, still: 1.33, hoch: 402, ball: true, react: { opp: "dominoLoch", me: "dominoHuepf" },
  reaktionen: {
    // beide laufen ab dem Tor mit, t ist also die Uhr der Szene; bei „Weniger Bewegung“ gilt gleich das Schlussbild
    dominoHuepf: (p, r, t) => ({ mood: "happy", feet: true, dy: reducedMotion() ? 0 : -Math.sin(clamp((t - NICK + 0.13) / 0.26, 0, 1) * Math.PI) * SPRUNG }),
    // sieht den Stein kommen; dann verdutzt im Loch, Staub auf dem Kopf; blinzelt und schaut zum Gold hoch
    dominoLoch: (p, r, t, e) => {
      const calm = reducedMotion(), drin = calm || t >= AUF; if (!drin && t < HALT) return null;
      const zu = !calm && t > NICK + 0.08 && t < NICK + 0.14, hoch = !drin || calm || t > NICK + 0.08, x = p.x + p.dir * r * 0.14, y = p.y - r * 0.02;
      return {
        mood: "sad", feet: true, dy: calm ? -11 : drin ? -Math.sin(clamp((t - AUF) / 0.145, 0, 1) * Math.PI) * 18 - 11 * (1 - smooth((t - AB - 0.05) / 0.07)) : 5 * smooth((t - FALL) / 0.1),
        face: c => {
          c.globalAlpha = e; c.lineCap = "round";
          for (const f of [-1, 1]) {
            const ax = x + f * r * 0.31;
            shape(c, ell(ax, y, r * 0.29, r * (zu ? 0.1 : 0.33)), "#fff", INK, 3.5);
            if (!zu) shape(c, ell(ax, y - r * (hoch ? 0.13 : 0), r * 0.11), INK, null);
          }
          shape(c, ell(x, y + r * 0.5, r * 0.13, r * 0.15), "#7a1f2b", INK, 3.5); c.globalAlpha = 1;
        },
        front: c => {
          if (!drin) return;
          const P = (a, b) => [p.x + a * r, p.y + b * r];
          c.globalAlpha = e;
          // Bruchstück vom Lochrand: Elfenbeinplatte mit einem Auge, Trennstrich und Bruchkante, dahinter die Dicke des Steins
          const brocken = [[-0.62, -0.76], [-0.7, -1.12], [-0.32, -1.3], [-0.04, -1.19], [0.26, -1.34], [0.6, -1.05], [0.5, -0.72], [0.24, -0.84], [0.02, -0.7], [-0.26, -0.84]];
          shape(c, poly(brocken.map(([u, v]) => P(u + 0.13, v - 0.1))), "#c9b58c", INK, 4);
          inside(c, poly(brocken.map(q => P(...q))), () => {
            c.fillStyle = ELFENBEIN; c.fill(); c.fillStyle = "#e6d6b0"; c.beginPath(); poly([[-0.7, -0.62], [-0.7, -0.92], [0.7, -0.86], [0.7, -0.6]].map(q => P(...q)))(c); c.fill();
            shape(c, ell(...P(-0.36, -1.01), r * 0.15), INK, null); c.beginPath(); c.moveTo(...P(0.31, -1.4)); c.lineTo(...P(0.25, -0.7)); strich(c, r * 0.07, INK);
          });
          shape(c, poly(brocken.map(q => P(...q))), null, INK, 4);
          c.beginPath(); c.moveTo(...P(-0.04, -1.19)); c.lineTo(...P(0.06, -1.05)); c.lineTo(...P(-0.01, -0.94)); strich(c, 3, INK);
          // Krümel rieseln an den Seiten herunter
          for (const [a, los, g] of [[-0.9, 0, 0.13], [0.94, 0.35, 0.14], [-1.12, 0.6, 0.1], [1.14, 0.8, 0.11]]) {
            const k = calm ? los : ((t - AUF) * 2.2 + los) % 1, [kx, ky] = P(a * (0.85 + 0.25 * k), -0.75 + 1.35 * k * k), q = g * r * (1 - 0.5 * k);
            shape(c, poly([[kx - q, ky], [kx - q * 0.2, ky - q], [kx + q, ky - q * 0.3], [kx + q * 0.4, ky + q]]), "#efe3c4", INK, 2.5);
          }
          c.globalAlpha = 1;
        },
      };
    },
  },
  start(s) {
    s.gx = Math.abs(s.pos[1 - s.i] - (s.dir > 0 ? GOAL_W : W - GOAL_W));
    const X = s.gx / s.ende; s.um = X < 430 ? -1 : 1;   // steht der Gegner nah am Tor, kommt die Reihe von der Feldseite
    s.seite = Math.sign((s.pos[s.i] - s.pos[1 - s.i]) * s.dir) || 1;   // auf welcher Seite des Gegners der Torschütze steht
    // vom Riesenstein rückwärts gebaut: der letzte lehnt sich an ihn an, davor wird jeder gleichmäßig kleiner bis zum Tor
    const platz = (s.um > 0 ? X - 150 : 480) - 236, n = Math.round(clamp(platz / 52, 4, 8)), hoehe = i => mix(204, 54, i / (n - 1));
    let summe = 0; for (let i = 0; i < n - 1; i++) summe += hoehe(i);
    const luecke = clamp(platz / summe, 0.4, 0.6);
    // der kleinste steht so weit vom Tor weg, dass man den Anstoß neben der Torexplosion sieht
    s.reihe = []; for (let i = 0, x = -236; i < n; x -= hoehe(i++) * luecke) s.reihe.unshift({ x, h: hoehe(i) });
    // jeder fällt schneller als der vorige und stößt den nächsten bei 0,6 seiner Fallzeit an
    const tempo = i => 1 - 0.5 * i / n, takt = (STOSS - 0.1) / (0.6 * s.reihe.reduce((m, _, i) => m + tempo(i), 0));
    let t0 = 0.1; s.reihe.forEach((r, i) => { Object.assign(r, { t0, d: takt * tempo(i), ende: [0.86, 0.95, 1.02, 1.08][n - 1 - i] || 1.14, n: [1 + (i * 3) % 4, 1 + (i + 2) % 4], ab: AB + 0.02 + 0.03 * i / n }); t0 += 0.6 * r.d; });
  },
  back(c, s, a) {
    const t = s.t, X = s.gx / s.gr;
    s.reihe.forEach((r, i) => einmal(s, "klack" + i, r.t0 + r.d, () => a.shake(3 + i)));
    einmal(s, "rums", AUF, () => {
      a.shake(34);
      for (let i = 0, f = 1; i < a.n(54); i++, f = -f) a.P({ type: "conf", ...welt(s, X + f * rand(80, 130), rand(-280, -60)), vx: f * s.dir * rand(60, 620), vy: rand(-760, -160), life: rand(0.6, 1), size: rand(15, 25), col: [COL.gold, s.col, "#fff"][i % 3], g: 1300, rot: rand(0, TAU), vr: rand(-12, 12), drag: 1.2 });
    });
    feld(c, s, () => {
      c.translate(X, 0);
      strahlen(c, s, a);
      c.save(); c.scale(s.um, 1); c.translate(0, HINTEN);
      // liegende von hinten nach vorn (jeder liegt auf dem nächsten), stehende der Reihe nach
      const letzter = s.reihe.at(-1), steine = s.reihe.map((r, i) => {
        const vom = s.reihe.length - 1 - i, w = kipp((t - r.t0) / r.d, r.ende);
        return { ...r, liegt: w > 0.75, w: w + sack(t - vom * 0.01, letzter) * ((vom ? 1.34 : FLACH) - r.ende), da: t < r.ab ? back((t + 0.1 - i * 0.012) / 0.2) : 1 - smooth((t - r.ab) / 0.09) };
      }).filter(r => r.da > 0.03);
      for (const r of [...steine.filter(q => q.liegt).reverse(), ...steine.filter(q => !q.liegt)]) at(c, r.x, 0, 0, r.da, () => stein(c, { ...r, x: 0 }, s.col));
      aufprall(c, s.reihe[0].x - 8, -s.reihe[0].h * 0.6, 74, (t - s.reihe[0].t0 + 0.02) / 0.24);   // hier stößt der Ball alles an
      s.reihe.forEach((r, i) => {
        wolke(c, r.x + r.h * 0.8, 0, r.h * 0.12 + 12, (t - r.t0 - r.d * 0.8) / 0.24, "#fff8e6");   // Staub, wo er aufkommt
        if (i > s.reihe.length - 4) wolke(c, r.x + r.h * 0.5, -4, r.h * 0.13 + 8, (t - AUF + 0.01) / 0.22, "#fff8e6");   // und wo er nachsackt
        const k = (t - r.ab) / 0.13; wolke(c, r.x + r.h * 0.4, -r.h * (0.05 + 0.4 * eo(k)), (r.h * 0.34 + 10) * [1, 0.6, 0.85][i % 3], k, "#ffffff", -130);
      });
      c.restore();
      goldtafel(c, s);
      aufprall(c, 0, 4, 300, (t - AUF + 0.012) / 0.14, 0.5);
      // Schatten des fallenden Riesen
      const nah = clamp((t - FALL) / (AUF - FALL), 0, 1); if (nah > 0 && nah < 1) shape(c, ell(0, 16 + 14 * nah, 100 + 130 * nah, 14 + 52 * nah), `rgba(8,16,50,${0.3 + 0.35 * nah})`, null);
      if (t < AB + 0.1) riesenstein(c, s, a, false);
      // Abgang hinter den Spielern: große Wolken quellen von unten hoch, die Köpfe bleiben frei
      for (const [x, y, r, spaet] of [[-78, -20, 62, 0], [84, -44, 84, 0.01], [-14, -120, 58, 0.03]]) { const k = (t - AB - spaet) / 0.16; wolke(c, x, y + 60 * (1 - eo(k)), r, k, "#ffffff", Math.sign(x) * 150); }
      rumsStaub(c, s.seite, t, true);   // auf seiner Seite kleiner und hinter dem Torschützen
    });
  },
  front(c, s, a) {
    const t = s.t, X = s.gx / s.gr;
    feld(c, s, () => {
      c.translate(X, 0);
      if (t > FALL && t < AB + 0.1 && neigung(t) > 0.35) riesenstein(c, s, a, true);
      ball(c, s, a);
      rumsStaub(c, -s.seite, t, false);
      for (const [x, y, r] of [[-104, 26, 46], [92, 30, 58], [-12, 50, 36]]) { const k = (t - AB) / 0.15; wolke(c, x, y + 16 * (1 - eo(k)), r, k, "#ffffff", Math.sign(x) * 150); }
    });
  },
  ton({ osc, noise }) {
    // Klacken, immer schneller und tiefer; dann Stille, Knarzen, Rums, die Reihe klappert nach; Kopfball, Landung, Funkeln
    for (let i = 0; i < 8; i++) { const t = 0.12 + 0.42 * (i / 7) ** 0.8, v = 0.24 + i * 0.03; osc("triangle", 980 - i * 105, 520 - i * 58, 0.07, v, t); noise(0.035, v, "bandpass", 2600 - i * 270, 2, t); }
    osc("sawtooth", 120, 78, 0.13, 0.07, 0.57); osc("sine", 520, 110, 0.19, 0.16, FALL);
    osc("sine", 92, 28, 0.5, 0.85, AUF); noise(0.32, 0.55, "lowpass", 850, 1, AUF, 150); noise(0.05, 0.4, "bandpass", 420, 1.5, AUF);
    [659, 831, 988].forEach((f, i) => osc("triangle", f, f, 0.35, 0.09, AUF + 0.06 + i * 0.045));
    for (let i = 0; i < 3; i++) osc("triangle", 300 + i * 90, 170 + i * 50, 0.05, 0.16, AUF + 0.05 + i * 0.03);
    osc("sine", 340, 700, 0.1, 0.3, NICK); osc("triangle", 520, 420, 0.07, 0.25, LIEGT); osc("sine", 1976, 1976, 0.25, 0.08, LIEGT + 0.03);
  },
};
