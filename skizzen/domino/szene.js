// Domino „Durchs Loch“: Ab dem Tor werden die Steine immer größer, der Ball reitet auf der Welle. Der haushohe letzte Stein
// zögert, kippt nach vorn und klatscht über den Gegner: Der steht heil im Loch des Steins. Dahinter springt der goldene
// Stein mit dem Torschützen hoch, der Ball tippt dem Gegner auf den Kopf und bleibt oben auf dem Gold liegen.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { COL, ENDE, GOAL_W, INK, L, TAU, W, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rand, shade, shape, smooth, star, staub, strich, welt } from "../kit.js";

const STOSS = 0.54, FALL = 0.7, AUF = 0.9, TIPP = 1.04, LIEGT = 1.29, AB = 1.4;   // Welle am Riesenstein, Kippen, Aufschlag, Ball auf Kopf, Ball auf Gold, Abgang
const ELFENBEIN = "#fff6dc", BALL = 23;

// ---------- Steine der Reihe: vorn Elfenbein, hinten Teamfarbe; kippen um die untere rechte Kante ----------
const AUGEN = { 1: [[0.5, 0.5]], 2: [[0.24, 0.25], [0.76, 0.75]], 3: [[0.22, 0.22], [0.5, 0.5], [0.78, 0.78]], 4: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]], 5: [[0.24, 0.24], [0.76, 0.24], [0.24, 0.76], [0.76, 0.76], [0.5, 0.5]], 6: [[0.25, 0.2], [0.25, 0.5], [0.25, 0.8], [0.75, 0.2], [0.75, 0.5], [0.75, 0.8]] };
/** r: { x, h Höhe, w Kippwinkel, n: [untere, obere] Augenzahl } */
function stein(c, { x, h, w, n }, col) {
  const dick = h * 0.19, dx = h * 0.27, dy = -h * 0.14, co = Math.cos(w), si = Math.sin(w), P = (a, b) => [x + a * co - b * si, a * si + b * co];
  const A = P(-dick, 0), B = P(0, 0), C = P(0, -h), D = P(-dick, -h), M = P(-dick * 0.52, 0), N = P(-dick * 0.52, -h), lw = Math.min(L + 1, h * 0.05);
  const tief = (p, q, fill) => shape(c, poly([p, q, [q[0] + dx, q[1] + dy], [p[0] + dx, p[1] + dy]]), fill, INK, lw);   // Fläche von der Kante p-q in die Tiefe
  if (co * dx + si * dy > 0) {
    tief(B, C, ELFENBEIN);
    c.save(); c.transform(dx, dy, C[0] - B[0], C[1] - B[1], ...B); c.fillStyle = INK; c.beginPath(); c.rect(0.12, 0.488, 0.76, 0.024);
    n.forEach((zahl, k) => { for (const [v, u] of AUGEN[zahl]) { c.moveTo(v + 0.12, (u + k) / 2); c.ellipse(v, (u + k) / 2, 0.12, 0.056, 0, 0, TAU); } }); c.fill(); c.restore();
  } else tief(A, D, col);
  if (si * dx - co * dy > 0) tief(D, C, shade(col, 0.3));
  c.beginPath(); poly([A, B, C, D])(c); c.fillStyle = "#f3e6c8"; c.fill(); c.beginPath(); poly([A, M, N, D])(c); c.fillStyle = col; c.fill(); strich(c, lw * 0.6, INK);
  shape(c, poly([A, B, C, D]), null, INK, lw);
}
/** Kippwinkel eines Steins: fällt beschleunigt und prallt am Ende einmal kurz nach; k = Teil der Fallzeit */
const kipp = (k, ende) => (k <= 0 ? 0 : k < 1 ? ende * k * k : ende - Math.max(0, Math.sin((k - 1) * 4)) * 0.09 * Math.max(0, 1 - (k - 1)));

// ---------- Riesenstein: Quader mit Loch in echter Perspektive, kippt um seine Unterkante zum Betrachter ----------
const HOCH = 298, HALB = 104, DICK = 28, LOCH = 66, MITTE = 86;   // MITTE: Höhe des Lochs; so weit steht der Stein hinter dem Gegner
const AUGE_H = 142, WEIT = 760;                                   // Augenhöhe und Abstand des Betrachters
/** Punkt des Steins im Feld: v quer, u hoch, n Tiefe (0 = Vorderseite), w Kippwinkel */
const lage = w => (v, u, n = 0) => {
  const co = Math.cos(w), si = Math.sin(w), y = u * co + n * si, k = WEIT / (WEIT + MITTE - u * si + n * co);
  return [(v + n * co * 0.5) * k, -AUGE_H - (y - AUGE_H) * k - n * co * 0.4];
};
const kreis = (P, v, u, r, n = 0) => poly(Array.from({ length: 26 }, (_, k) => P(v + Math.cos(k / 26 * TAU) * r, u + Math.sin(k / 26 * TAU) * r, n)));
/** Seitenflächen als Ecken (quer, hoch, Tiefe 0..1); die untere sieht man nie */
const RAND = [[[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], [[-1, 0, 1], [-1, 0, 0], [-1, 1, 0], [-1, 1, 1]], [[-1, 1, 0], [1, 1, 0], [1, 1, 1], [-1, 1, 1]]];
const zumAuge = ([a, b, d]) => (b[0] - a[0]) * (d[1] - a[1]) < (b[1] - a[1]) * (d[0] - a[0]);
function riese(c, w, col) {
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
    if (w > 0.1) { c.fillStyle = `rgba(60,40,70,${0.34 * Math.sin(w)})`; c.fill("evenodd"); }
    c.strokeStyle = INK; c.lineWidth = L + 1; c.stroke();
    c.fillStyle = INK; c.beginPath(); for (const [v, u] of [[-62, 190], [62, 190], [0, 228], [-62, 266], [62, 266]]) kreis(P, v, u, 19)(c); c.fill();
    c.beginPath(); c.moveTo(...P(-86, 160)); c.lineTo(...P(86, 160)); strich(c, 7, INK);
  } else {
    c.strokeStyle = INK; c.lineWidth = L + 1; c.stroke();
    shape(c, poly([P(-88, 14, n), P(88, 14, n), P(88, HOCH - 16, n), P(-88, HOCH - 16, n)]), null, "rgba(255,255,255,.75)", 4);
    const zacken = poly(Array.from({ length: 10 }, (_, k) => { const g = k * Math.PI / 5, r = k % 2 ? 22 : 50; return P(Math.sin(g) * r, 222 - Math.cos(g) * r, n); }));
    shape(c, zacken, COL.gold, INK, 4);
  }
  shape(c, kreis(P, 0, MITTE, LOCH, n), null, INK, L + 2);
}
/** Kippwinkel: der Stoß lässt ihn wackeln, er zögert nach hinten gelehnt, dann fällt er immer schneller */
const neigung = t => (t < STOSS ? 0 : t < FALL ? 0.13 * Math.sin((t - STOSS) / (FALL - STOSS) * Math.PI * 1.5) : mix(-0.13, Math.PI / 2, clamp((t - FALL) / (AUF - FALL), 0, 1) ** 2.1));
/** Zeichnet den Riesenstein; nurVorn: nur den Teil, der vor dem Gegner liegt */
function riesenstein(c, s, a, nurVorn) {
  const t = s.t, w = neigung(t), nach = clamp((t - AUF) / 0.22, 0, 1);
  if (t >= AUF) {
    const huepf = a.calm ? 0 : Math.abs(Math.sin(nach * TAU)) * 18 * (1 - nach);
    const kante = lage(Math.PI / 2)(0, MITTE, DICK)[1];
    blit(c, layer(`domino-liegt${nurVorn ? "-vorn" : ""}${s.i}`, -260, -80, 260, 90, q => inside(q, box(-260, nurVorn ? kante : -80, 520, 200, 0), () => riese(q, Math.PI / 2, s.col))), 0, -huepf);
  } else if (nurVorn) {
    const u = MITTE / Math.sin(w), y = lage(w)(0, u)[1];   // ab hier ragt er über den Gegner nach vorn
    inside(c, box(-260, -400, 520, 400 + y, 0), () => riese(c, w, s.col));
  } else if (t < STOSS) at(c, 0, 0, 0, 1, () => blit(c, layer("domino-steht" + s.i, -260, -330, 260, 90, q => riese(q, 0, s.col))), Math.max(0.02, back(t / 0.2)));
  else at(c, 0, 0, t < FALL ? s.um * 0.045 * Math.sin((t - STOSS) / (FALL - STOSS) * TAU) : 0, 1, () => riese(c, w, s.col));
}

// ---------- Goldener Stein mit dem Torschützen ----------
const GOLD_H = 294, KOPF = [-2, -203, 66];
/** Kopf mit Lachmund; die Augen liegen als eigene Ebene darüber, damit er zwinkern kann */
const kopf = (q, ch, mood) => drawHead(q, ch, ...KOPF, { dir: 1, mood, look: Math.PI / 2, t: 0 });
function goldstein(c, s, a) {
  const t = s.t, auf = back((t - AUF + 0.03) / 0.26) * (1 - smooth((t - AB - 0.05) / 0.1)); if (auf < 0.02) return;
  if (t < AB + 0.05) {
    c.save(); c.translate(0, -190); c.rotate(a.calm ? 0 : t * 0.35); c.fillStyle = "rgba(255,241,160,.5)"; c.beginPath();
    const r = 290 * eo((t - AUF) / 0.2); for (let k = 0; k < 12; k++) { const g = k / 12 * TAU; c.moveTo(0, 0); c.lineTo(Math.cos(g) * r, Math.sin(g) * r); c.lineTo(Math.cos(g + 0.25) * r, Math.sin(g + 0.25) * r); }
    c.fill(); c.restore();
  }
  at(c, 0, -17, 0, clamp(1.35 - auf * 0.35, 0.9, 1.2), () => {
    blit(c, layer(`domino-gold${s.ch}`, -120, -320, 145, 10, q => {
      shape(q, poly([[90, 0], [122, -18], [122, -GOLD_H - 14], [-68, -GOLD_H - 14], [-100, -GOLD_H]]), "#c98a00", INK, L + 1);
      shape(q, poly([[-100, -GOLD_H], [-68, -GOLD_H - 14], [122, -GOLD_H - 14], [92, -GOLD_H]]), "#fff3a8", INK, L);
      const front = box(-100, -GOLD_H, 192, GOLD_H, 10);
      inside(q, front, () => {
        q.fillStyle = COL.gold; q.fillRect(-100, -GOLD_H, 192, GOLD_H); q.fillStyle = "#ffb91a"; q.fillRect(74, -GOLD_H, 20, GOLD_H); q.fillRect(-100, -44, 192, 44);
        q.fillStyle = "#fff3a8"; for (const [x, b] of [[-70, 34], [-24, 12]]) { q.beginPath(); poly([[x - 90, 0], [x - 90 + b, 0], [x + 40 + b, -GOLD_H], [x + 40, -GOLD_H]])(q); q.fill(); }
      });
      shape(q, front, null, INK, L + 1); shape(q, ell(...KOPF.slice(0, 2), 82), "#ffb91a", INK, 4);
      shape(q, box(-86, -116, 164, 8, 4), INK, null);
      for (const x of [-70, 62]) for (const y of [-84, -42]) shape(q, star(x, y, 9, 20), "#fff", INK, 4);
      kopf(q, s.ch, "happy");
    }));
    // Augen offen, beim Zwinkern nur das linke
    const [x, y, r] = KOPF, mitte = x + r * 0.14, auge = (name, x0) => blit(c, layer(`domino-auge${name}${s.ch}`, x0, y - r * 0.3, x0 + r * 0.54, y + r * 0.27, q => kopf(q, s.ch, "")));
    auge("l", mitte - r * 0.54); if (t < LIEGT + 0.02) auge("r", mitte);
  }, auf);
}

// ---------- Staubwolke mit Kontur: k 0..1 = Leben ----------
const BALLEN = [[-0.75, -0.1, 0.55], [0.7, -0.05, 0.6], [-0.3, -0.55, 0.62], [0.35, -0.6, 0.55], [0, 0, 0.75]];
function wolke(c, x, y, r, k, col = "#ffffff") {
  if (k < 0.04 || k >= 1) return;
  const weit = r * (0.5 + 0.7 * eo(k)), dick = eo(k * 8) * (1 - k * k), ballen = (d, dy) => { c.beginPath(); for (const [bx, by, br] of BALLEN) { const q = Math.max(0, br * r * dick - d); c.moveTo(x + bx * weit + q, y + by * weit + dy); c.arc(x + bx * weit, y + by * weit + dy, q, 0, TAU); } };
  ballen(0, 0); strich(c, 9, INK); c.fillStyle = shade(col, -0.16); c.fill(); ballen(r * 0.1, -r * 0.08); c.fillStyle = col; c.fill();
}

// ---------- Ball ----------
/** Ball: hüpft von Stein zu Stein auf den Riesen, hängt kurz in der Luft, tippt dem Gegner auf den Kopf, landet auf dem Gold */
function ball(c, s, a) {
  const t = s.t, r = s.reihe, n = r.length, oben = -HOCH - 6, gold = -GOLD_H - 17 - 14 - BALL + 6, tipp = -128 / s.gr - 18; let x = 0, y;
  if (t < STOSS) {
    const j = r.findLastIndex(p => t >= p.t0), p = r[j], q = r[j + 1] || { x: 0, h: -oben - 20, t0: STOSS };
    if (!p) { x = s.um * (r[0].x - 90 * (1 - t / r[0].t0)); y = -r[0].h * 0.5 - 20; }
    else { const k = (t - p.t0) / (q.t0 - p.t0); x = s.um * mix(p.x, q.x, k); y = -mix(p.h, q.h, k) - 20 - Math.sin(k * Math.PI) * (j < n - 1 ? 16 : 0); }
  } else if (t < FALL) y = oben;
  else if (t < TIPP) { const k = clamp((t - FALL - 0.08) / (TIPP - FALL - 0.08), 0, 1); y = mix(oben, tipp, k * k); x = Math.sin(k * Math.PI) * 95; }
  else { const k = clamp((t - TIPP) / (LIEGT - TIPP), 0, 1); y = mix(tipp, gold, k) - Math.sin(k * Math.PI) * 40; x = Math.sin(k * Math.PI) * 125; if (!a.calm) y -= Math.abs(Math.sin(clamp((t - LIEGT) / 0.09, 0, 1) * Math.PI)) * 7; }
  y = mix(y, -90, smooth((t - AB - 0.04) / 0.1));   // verschwindet mit dem Gold in der Wolke
  drawBall(c, s.skin, x, y, BALL * aus(s, 0.12), Math.min(t, LIEGT) * 11 * s.um);
}

export default {
  dur: ENDE, still: 1.36, hoch: 384, ball: true, react: { opp: "dominoLoch", me: "dominoHuepf" },
  reaktionen: {
    // beide laufen ab dem Tor mit, t ist also die Uhr der Szene; bei „Weniger Bewegung“ gilt gleich das Schlussbild
    dominoHuepf: (p, r, t) => ({ mood: "happy", feet: true, dy: reducedMotion() ? 0 : -Math.sin(clamp((t - AUF) / 0.26, 0, 1) * Math.PI) * 46 }),
    // verdutzt im Loch: riesige Augen, kleiner Mund, Staub auf dem Kopf; blinzelt, wenn der Ball getippt hat
    dominoLoch: (p, r, t, e) => {
      const calm = reducedMotion(); if (!calm && t < AUF) return null;
      const zu = !calm && t > TIPP && t < TIPP + 0.09, hoch = calm || t > TIPP, x = p.x + p.dir * r * 0.14, y = p.y - r * 0.02;
      return {
        mood: "sad", feet: true, dy: calm ? -13 : -Math.sin(clamp((t - AUF) / (TIPP - AUF), 0, 1) * Math.PI) * 34 - (t < AB + 0.1 ? 13 : 0) + (zu ? 8 : 0),
        face: c => {
          c.globalAlpha = e; c.lineCap = "round";
          for (const f of [-1, 1]) {
            const ax = x + f * r * 0.31;
            shape(c, ell(ax, y, r * 0.29, r * (zu ? 0.1 : 0.33)), "#fff", INK, 3.5);
            if (!zu) shape(c, ell(ax, y - r * (hoch ? 0.13 : 0), r * 0.11), INK, null);
          }
          shape(c, ell(x, y + r * 0.56, r * 0.13, r * 0.16), "#7a1f2b", INK, 3.5); c.globalAlpha = 1;
        },
        front: c => {
          c.globalAlpha = e; c.beginPath();
          for (const [bx, by, br] of [[-0.55, -0.86, 0.2], [-0.2, -1.04, 0.26], [0.22, -1.03, 0.24], [0.56, -0.84, 0.18]]) { c.moveTo(p.x + (bx + br) * r, p.y + by * r); c.arc(p.x + bx * r, p.y + by * r, br * r, 0, TAU); }
          strich(c, 7, INK); c.fillStyle = "#f1ead8"; c.fill(); c.globalAlpha = 1;
        },
      };
    },
  },
  start(s) {
    s.gx = Math.abs(s.pos[1 - s.i] - (s.dir > 0 ? GOAL_W : W - GOAL_W));
    const X = s.gx / s.ende; s.um = X < 430 ? -1 : 1;   // steht der Gegner nah am Tor, kommt die Reihe von der Feldseite
    // vom Riesenstein rückwärts gebaut: der letzte lehnt sich an ihn an, davor wird jeder kleiner, bis die Reihe am Tor endet
    const platz = (s.um > 0 ? X : 480) - 222, q = clamp(1 - 62 / platz, 0.68, 0.84), luecke = clamp(platz * (1 - q) / 150, 0.42, 0.6);
    s.reihe = []; for (let h = 178, x = -222; h > 26; x -= h * luecke, h *= q) s.reihe.unshift({ x, h });
    // jeder fällt schneller als der vorige und stößt den nächsten bei 0,6 seiner Fallzeit an
    const n = s.reihe.length, tempo = i => 1 - 0.5 * i / n, takt = (STOSS - 0.1) / (0.6 * s.reihe.reduce((m, _, i) => m + tempo(i), 0));
    let t0 = 0.1; s.reihe.forEach((r, i) => { Object.assign(r, { t0, d: takt * tempo(i), ende: [0.8, 1, 1.1][n - 1 - i] || 1.18, n: [1 + (i * 2) % 6, 1 + (i * 3 + 2) % 6], ab: AB + 0.09 * i / n }); t0 += 0.6 * r.d; });
  },
  back(c, s, a) {
    const t = s.t, X = s.gx / s.gr;
    s.reihe.forEach((r, i) => einmal(s, "klack" + i, r.t0 + r.d, () => { a.shake(3 + i); staub(s, a, X + s.um * (r.x + r.h * 0.6), r.h * 0.4, 3); }));
    einmal(s, "rums", AUF, () => {
      a.shake(34); staub(s, a, X, 230, 14, "rgba(255,250,230,.7)");
      for (let i = 0, f = 1; i < a.n(54); i++, f = -f) a.P({ type: "conf", ...welt(s, X + f * rand(80, 130), rand(-280, -60)), vx: f * s.dir * rand(60, 620), vy: rand(-760, -160), life: rand(0.6, 1), size: rand(15, 25), col: [COL.gold, s.col, "#fff"][i % 3], g: 1300, rot: rand(0, TAU), vr: rand(-12, 12), drag: 1.2 });
    });
    feld(c, s, () => {
      c.translate(X, 0);
      if (t > AUF - 0.05) goldstein(c, s, a);
      c.save(); c.scale(s.um, 1);
      // liegende von hinten nach vorn (jeder liegt auf dem nächsten), stehende der Reihe nach
      const steine = s.reihe.map((r, i) => ({ ...r, w: kipp((t - r.t0) / r.d, r.ende), da: t < r.ab + 0.03 ? back((t + 0.1 - i * 0.012) / 0.2) : 0 })).filter(r => r.da > 0.03);
      for (const r of [...steine.filter(q => q.w > 0.75).reverse(), ...steine.filter(q => q.w <= 0.75)]) at(c, r.x, 0, 0, r.da, () => stein(c, { ...r, x: 0 }, s.col));
      for (const r of s.reihe) wolke(c, r.x + r.h * 0.45, -r.h * 0.3, r.h * 0.55 + 14, (t - r.ab) / 0.13);
      c.restore();
      // Schatten des fallenden Riesen
      const nah = clamp((t - FALL) / (AUF - FALL), 0, 1); if (nah > 0 && nah < 1) shape(c, ell(0, 22, 90 + 60 * nah, 34 * nah), "rgba(8,16,50,.4)", null);
      if (t < AB + 0.1) riesenstein(c, s, a, false);
    });
  },
  front(c, s, a) {
    const t = s.t, X = s.gx / s.gr;
    feld(c, s, () => {
      c.translate(X, 0);
      if (t > FALL && t < AB + 0.1 && neigung(t) > 0.35) riesenstein(c, s, a, true);
      ball(c, s, a);
      // Aufschlag: Staubballen schießen nach beiden Seiten
      const k = (t - AUF) / 0.36; for (const f of [-1, 1]) for (const [x, y, r, spaet] of [[60, 26, 44, 0], [150, -8, 58, 0], [110, 34, 36, 0.12]]) wolke(c, f * (x + 130 * eo(k)), y, r, k - spaet, "#fff8e6");
      for (const [x, y, r] of [[-96, -10, 66], [96, -10, 66], [0, 34, 60], [0, -150, 84]]) wolke(c, x, y, r, (t - AB - 0.05) / 0.14);
    });
  },
  ton({ osc, noise }) {
    // Klacken, immer schneller und tiefer; dann Stille, Knarzen, Rums; Tipp auf den Kopf, Landung, Funkeln
    for (let i = 0; i < 8; i++) { const t = 0.12 + 0.42 * (i / 7) ** 0.8, v = 0.24 + i * 0.03; osc("triangle", 980 - i * 105, 520 - i * 58, 0.07, v, t); noise(0.035, v, "bandpass", 2600 - i * 270, 2, t); }
    osc("sawtooth", 120, 78, 0.13, 0.07, 0.57); osc("sine", 520, 110, 0.19, 0.16, FALL);
    osc("sine", 92, 28, 0.5, 0.85, AUF); noise(0.32, 0.55, "lowpass", 850, 1, AUF, 150); noise(0.05, 0.4, "bandpass", 420, 1.5, AUF);
    [659, 831, 988].forEach((f, i) => osc("triangle", f, f, 0.35, 0.09, AUF + 0.06 + i * 0.045));
    osc("sine", 340, 700, 0.1, 0.3, TIPP); osc("triangle", 520, 420, 0.07, 0.25, LIEGT); osc("sine", 1976, 1976, 0.25, 0.08, LIEGT + 0.03);
  },
};
