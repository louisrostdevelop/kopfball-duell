// Tauben-Abschleppdienst: Eine kleine Taube zerrt vergeblich am Gegner. Die Chefin plumpst dazu, er schaukelt an ihrem
// Kranhaken, die Kleine schwenkt platt die weiße Fahne. Er springt ab, dafür schleppt die Chefin die Kollegin ab
import { COL, ENDE, GOAL_W, INK, TAU, W, abstand, bei, blit, bogen, box, clamp, drawHead, einmal, ell, feder, feld, form,
  gefuellt, glow, layer, lin, linie, mix, rohr, schatten, shape, smooth, strich } from "../../zeichnen.js";

const GRAU = "#93a4cc", DUNKEL = "#6072a6", HELL = "#c3cfea", WESTE = "#ffd22e", ORANGE = "#ff7a1a", MARINE = "#26356e", FUSS = "#ff7d5c", SCHNABEL = "#ffa62b", STAHL = "#eef2fa";
// Ablauf: Chefin landet, Haken fasst, Gegner springt ab, Schaukel gabelt die Kleine auf, Gegner sitzt wieder
const PLUMPS = 0.44, FASST = 0.6, ABSPRUNG = 1.23, GABELT = 1.39, SITZT = 1.42;
const TAKT = 0.5;            // eine Schwingung hin und her
const MAST = [-250, -382];   // Kranspitze an der Chefin
const VORN = 225;            // so weit reicht der Schnabel der Chefin
const BRETT = 226, HAKEN = 66;   // Ring bis Sitzbrett, Kranspitze bis Ring
const LIEGT = 185;           // so weit liegt die Kleine vor dem Haken

// ---------- Kleinteile ----------
const teil = (c, umriss, farbe, breite = 5) => shape(c, umriss, farbe, INK, breite);
const zieh = (c, breite, farbe, ...punkte) => shape(c, linie(...punkte), null, farbe, breite);
/** Warnstreifen entlang eines Pfads */
function warnband(c, zug, w, strichel, hell = "#fff", dunkel = ORANGE) {
  c.beginPath(); zug(c); strich(c, w + 9, INK); strich(c, w, hell); c.lineCap = "butt"; c.setLineDash(strichel); strich(c, w, dunkel); c.setLineDash([]); c.lineCap = "round";
}
function blaulicht(c, x, y, k, t) {
  const an = 0.5 + 0.5 * Math.sin(t * 13);
  glow(c, x, y - 12 * k, 70 * k, "255,170,50", 0.25 + 0.7 * an);
  bei(c, x, y, 0, k, () => teil(c, box(-14, -26, 28, 26, [13, 13, 2, 2]), an > 0.5 ? "#ffc23a" : "#ff8a12", 4));
}
/** Staubwolke mit Kontur, wächst und schrumpft, während k von 0 nach 1 läuft */
function puff(c, x, k, dir = 1) {
  if (k <= 0 || k >= 1) return;
  const gr = 1.25 * Math.sqrt(bogen(k * 0.85 + 0.15));
  const kreise = q => { for (const [dx, dy, w] of [[0, 0, 24], [30, -20, 28], [60, -2, 21]]) { q.moveTo(dx + w, dy); q.arc(dx, dy, w, 0, TAU); } };
  bei(c, x + dir * 60 * smooth(k), -16 - 14 * k, 0, dir * gr, () => { shape(c, kreise, null, INK, 9); shape(c, kreise, "#fff", null); }, gr);
}
/** Teil als Ebene */
const bild = (name, x0, y0, x1, y1, malen) => (c, dx, dy) => blit(c, layer("tauben-" + name, x0, y0, x1, y1, malen), dx, dy);

// ---------- Schaukel und Gegner ----------
const brett = bild("brett", -92, BRETT - 12, 92, BRETT + 20, q => gefuellt(q, box(-86, BRETT - 6, 172, 20, 8), WESTE, () => {
  for (let x = -84; x < 90; x += 36) zieh(q, 14, INK, [x, 244], [x + 20, 208]);
}, 5));
/** Haken an der Kranspitze und Schaukel (0,0 = Ring) aus stand(); wer() malt, wer darauf sitzt */
function schaukel(c, { t, p, wurf, seil, r }, wer) {
  if (t > PLUMPS - 0.18) bei(c, p.mx, p.my, r.rot * wurf, 1, () => {
    const y = (wurf < 1 ? HAKEN : seil) - 34;
    rohr(c, linie([0, 0], [0, y], [24, y + 6, 22, y + 38, 0, y + 37], [-14, y + 36, -20, y + 28, -17, y + 18]), 8, STAHL);
  });
  bei(c, r.x, r.y, r.rot, 1, () => {
    rohr(c, q => { linie([-68, 38], [0, 0], [68, 38])(q); for (const x of [-68, 68]) linie([x, 38], [x, BRETT])(q); }, 6, "#fff2c9");
    rohr(c, linie([-72, 38], [72, 38]), 9, ORANGE);
    wer(); brett(c);
    shape(c, ell(0, 0, 15), null, INK, 16); shape(c, ell(0, 0, 15), null, STAHL, 8);
  });
}
/** Gegner, 0,y = Sohle; g: Maß, damit er so groß ist wie der echte; bein: Schwung des Schuhs */
function gegner(c, s, y, g, froh, bein) {
  bei(c, 0, y - 80 * g, 0, g, () => {
    drawHead(c, s.gegner, 0, 0, 50, { dir: 1, mood: froh ? "happy" : "", look: -1.3, t: s.t });
    bei(c, 0, 45, bein, 1.08, () => {
      teil(c, form([-24, 28], [-22, 7], [-10, 1, 2, 7], [12, 15, 26, 17], [34, 21, 32, 28]), s.i ? COL.p1 : COL.p2);
      teil(c, box(-25, 23, 59, 9, 4), "#fff", 4);
    });
  });
}

// ---------- Kleine Taube: 0,0 = Boden, schaut nach +x ----------
const kleinLeib = form([24, -107], [-4, -99, -58, -89, -56, -47], [-54, -13, -18, -13, 6, -14], [52, -15, 70, -45, 62, -71], [58, -89, 56, -99, 54, -107]);
/** Am Boden liegt sie auf dem Rücken: Beine lang, Schwanz unter den Füßen */
const kleinRumpf = (liegt = false) => bild("rumpf" + liegt, -114, -112, 76, 50, q => {
  for (const x of [-6, 20]) rohr(q, liegt ? linie([x, -18], [x, 24], [x + 24, 26]) : linie([x, -18], [x, -4], [x + 14, -4]), 6, FUSS);
  teil(q, liegt ? form([-44, -40], [-52, 40], [-24, 42], [-10, -20]) : form([-44, -61], [-106, -55], [-100, -29], [-40, -29]), DUNKEL);
  gefuellt(q, kleinLeib, GRAU, () => {
    q.fillStyle = "#39b7a8"; q.fillRect(0, -115, 80, 32);
    teil(q, form([-34, -107], [10, -72, 90, -88], [90, -30], [-34, -30]), WESTE, 4);
    warnband(q, linie([-34, -51], [80, -51]), 14, [13, 11]);
  }, 5);
});
const kleinKopf = (platt = false) => bild("kopf" + platt, -36, -42, 56, 42, q => {
  teil(q, ell(0, 0, 28, 27), GRAU);
  if (platt) teil(q, form([26, 8], [22, 34, 34, 36], [46, 34, 40, 8]), "#ff6f91", 4);   // Zunge
  teil(q, form([21, -5], [44, -3, 50, 10], [34, 13, 20, 11]), SCHNABEL, 4);
  zieh(q, 6, INK, [-2, -9], [14, -1], [-2, 6]); shape(q, ell(3, 15, 10, 6), "rgba(255,95,110,.75)", null);
  teil(q, linie([-27, -12], [-29, -37, 0, -37], [24, -37, 25, -16], [40, -13], [12, -8, -27, -12]), MARINE, 4);
});
const kleinFluegel = bild("fluegel", -76, -94, 34, 10, q =>
  teil(q, form([22, 2], [34, -44, 10, -86], [-4, -90, -10, -78], [-26, -86, -32, -68], [-50, -74, -53, -54], [-72, -54, -68, -36], [-52, -4, -20, 4]), HELL));
/** 0,0 = Füße, oder unter dem Rücken, wenn sie liegt */
function kleine(c, x, y, rot, dir, t, liegt) {
  bei(c, x, y, rot, dir, () => {
    if (liegt) { c.scale(1, 1 + 0.07 * Math.sin(t * 30)); c.translate(62, -58); c.rotate(-Math.PI / 2); }
    kleinRumpf(liegt)(c);
    bei(c, 40, -123, 0, 1.2, () => { blaulicht(c, -1, -36, 0.8, t); kleinKopf(liegt)(c); });
    if (!liegt) return bei(c, -8, -81, 0, 1.15, () => kleinFluegel(c), 0.2 + 0.9 * Math.sin(t * 38));
    // Weiße Fahne im Flügel: Kapitulation
    bei(c, 30, -64, 0.28 * Math.sin(t * 19), 1, () => {
      const weht = 9 * Math.sin(t * 19 + 1);
      rohr(c, linie([0, 0], [126, 0]), 5, "#d9a066");
      teil(c, form([124, 2], [112 + weht, 34, 126 - weht, 74], [94 - weht, 78, 82 - weht, 74], [70 + weht, 34, 74, 2]), "#fff");
      bei(c, 4, 2, 1.45, 0.62, () => kleinFluegel(c));
    });
  }, 1);
  if (!liegt) for (const seite of [-1, 1]) {   // Schweißtropfen
    const q = (t * 2.6 + seite * 0.25 + 1) % 1;
    bei(c, x + seite * (46 + q * 50), y - 150 - bogen(q) * 24, seite * 0.8, 1.7 - q * 0.8, () => teil(c, ell(0, 0, 6, 10), "#8fe0ff", 3));
  }
}

// ---------- Chefin: 0,0 = Boden unter dem Bauch, schaut nach +x ----------
const bauch = form([-26, -240], [-126, -226, -184, -172, -174, -98], [-164, -54, -84, -46, -4, -46], [92, -46, 160, -60, 164, -118], [166, -176, 138, -218, 104, -240]);
const weste = form([-190, -250], [-62, -224], [50, -148, 184, -192], [184, -92], [20, -46, -190, -84]);
const chefKoerper = bild("chefin", -215, -250, 176, 6, q => {
  for (const x of [56, -56]) {
    rohr(q, linie([x, -60], [x, -12]), 26, FUSS); teil(q, ell(x, -56, 44, 21), GRAU);
    teil(q, form([x - 32, 0], [x - 24, -22, x + 8, -21], [x + 70, -20, x + 70, 0]), FUSS);
  }
  teil(q, form([-120, -150], [-196, -112], [-206, -88], [-192, -54], [-110, -50]), DUNKEL);
  gefuellt(q, bauch, lin(q, -240, -110, [[0, "#39c79a"], [0.4, "#a068e0"], [0.9, GRAU]]), () => {
    gefuellt(q, weste, WESTE, () => {
      warnband(q, linie([-200, -124], [20, -82, 200, -132]), 31, [24, 22]);
      zieh(q, 5, INK, [84, -190], [116, -120, 100, -60]);
      for (const y of [-160, -122]) teil(q, ell(104, y, 8), "#fff", 4);
    }, 5);
    // Schatten hinten und unten, Lichtkante
    q.fillStyle = "rgba(40,20,90,.34)"; q.beginPath(); q.rect(-260, -260, 520, 260); q.ellipse(36, -176, 172, 108, 0.12, 0, TAU); q.fill("evenodd");
    zieh(q, 9, "rgba(255,255,255,.75)", [-160, -140], [-146, -196, -96, -224, -34, -231]);
  }, 7);
});
const chefFluegel = bild("schwinge", -222, -212, -4, -48, q => {
  const umriss = form([-92, -206], [-32, -214, -4, -146, -32, -96], [-66, -56, -122, -62], [-168, -52, -216, -66], [-164, -96, -148, -132], [-138, -190, -92, -206]);
  gefuellt(q, umriss, "#4a588c", () => {
    for (const x of [-168, -128, -88]) teil(q, ell(x, -63, 46, 15, 0.12), DUNKEL, 4);
    for (const [x, y, f] of [[-146, -100, GRAU], [-132, -134, HELL]]) for (let i = 0; i < 5; i++) teil(q, ell(x + i * 31, y + i * 2, 20, 27, 0.25), f, 4);
    teil(q, ell(-84, -186, 64, 42), HELL, 4);
  }, 5);
});
/** lid: so weit hängen die Augenlider, 0 bis 1 */
const chefKopf = lid => bild("chefkopf" + lid, -80, -80, 140, 70, q => {
  teil(q, ell(0, 4, 66, 60), GRAU, 6);
  teil(q, linie([-66, -14], [-80, -74, -12, -74], [48, -74, 56, -38], [80, -38, 86, -26], [40, -16, -66, -14]), MARINE);
  zieh(q, 9, WESTE, [-64, -28], [4, -28, 54, -38]);
  for (const [x, r, b] of [[60, 27, 0.8], [8, 35, 1]]) {
    gefuellt(q, ell(x, 0, r * b, r), "#ffb93a", () => {
      shape(q, ell(x + 6, 10, 10 * b, 11), INK, null); shape(q, ell(x + 10, 6, 3.5), "#fff", null);
      q.fillStyle = DUNKEL; q.fillRect(x - r, -r, r * 2, r * 2 * lid); q.fillStyle = INK; q.fillRect(x - r, r * (2 * lid - 1), r * 2, 5);
    }, 5);
  }
  teil(q, form([34, 28], [90, 12, 130, 40], [136, 56, 122, 60], [88, 50, 32, 52]), SCHNABEL);
  teil(q, ell(50, 28, 16, 11, 0.2), "#fff", 4);
});

/** Schwung der Schaukel: 0 hängt gerade, 1 ganz bei der Chefin, -1 ganz von ihr weg */
const schwung = t => (t > FASST ? Math.sin((t - FASST) * TAU / TAKT) : 0);
const winkel = t => mix(0.5, 1.12, smooth((t - FASST) / 0.35)) * schwung(t);
/** Lage der Chefin (d = Blickrichtung): Plumps, Gegengewicht zur Schaukel, Abfahrt; mx, my = Kranspitze im Feld */
function lage(t, X, d) {
  const fall = clamp((t - PLUMPS + 0.18) / 0.18, 0, 1), los = Math.max(0, t - GABELT + 0.01), duckt = bogen((t - GABELT + 0.11) / 0.13);
  const st = (fall < 1 ? -0.2 * fall : 0.34 * feder(t - PLUMPS, 13, 26)) + 0.1 * duckt + 0.09 * smooth(los / 0.04) + 0.02 * Math.sin(t * 16);   // Stauchung
  const p = { d, los, x: X + d * (24000 * los * los - 26 * duckt), y: -900 * (1 - fall * fall) - 9 * Math.abs(Math.sin(los * 32)), sb: 1 + st * 0.6, sh: 1 - st };
  p.rot = 0.075 * schwung(t) * smooth((t - FASST) / 0.2) * (1 - smooth(los / 0.05)) + 0.1 * smooth(los / 0.06);
  const co = Math.cos(p.rot), si = Math.sin(p.rot), mx = MAST[0] * p.sb, my = MAST[1] * p.sh;
  p.mx = p.x + d * (mx * co - my * si); p.my = p.y + mx * si + my * co;
  return p;
}
function chefin(c, p, t) {
  bei(c, p.x, p.y, p.d * p.rot, p.d * p.sb, () => {
    const kx = 84, ky = -244 + 7 * Math.sin(t * 16);
    warnband(c, linie([-84, -190], [-128, -364, ...MAST]), 24, [17, 19], WESTE, INK); teil(c, ell(...MAST, 17), ORANGE);
    zieh(c, 108, INK, [22, -176], [50, -220, kx - 6, ky + 8]); strich(c, 96, lin(c, ky + 10, ky + 60, [[0, GRAU], [1, "#39c79a"]]));
    chefKoerper(c);
    bei(c, -60, -180, p.los ? 0.9 + 0.8 * Math.sin(t * 45) : 0.04 * Math.sin(t * 16), 1, () => chefFluegel(c, 60, 180));
    // Sie findet das alles gar nicht aufregend: Kopf bleibt gerade, Lider auf halb acht
    bei(c, kx, ky, -p.rot, 1, () => { chefKopf(t < 0.72 ? 0.25 : p.los ? 0 : 0.58)(c); bei(c, -36, -56, -0.4, 1, () => blaulicht(c, 0, 0, 1.5, t)); });
  }, p.sh);
}

// ---------- Ablauf ----------
/** Platz des Kranhakens (ort) und Blickrichtung d: nah am Gegner, Gesicht und Kleine frei vom Schützen, alles im Bild */
function platz(s) {
  const [ich, er] = [s.i, 1 - s.i].map(i => abstand(s, s.pos[i] ?? W / 2) / s.ende), breite = (W - 2 * GOAL_W) / s.ende;
  let best = 1e9; s.er = er; s.sc = 1;
  for (const d of [1, -1]) for (let ort = 0; ort < breite; ort += 10) {
    const vorn = ort + d * (VORN - MAST[0]), hinten = ort - d * 300, nah = (x, b) => Math.max(0, b + 60 - Math.abs(ich - x));
    const note = Math.abs(ort - er) + 6 * Math.max(0, -vorn, -hinten, vorn - breite, hinten - breite)   // Weg des Gegners, aus dem Bild
      + 2 * nah(vorn - d * 130, 150) + 2 * nah(ort - d * LIEGT, 110);   // Schütze vor dem Gesicht, vor der Kleinen
    if (note < best) { best = note; s.ort = ort; s.d = d; }
  }
}
/** Für back und front; die Plätze gelten für das Maß am Ende der Kamerafahrt */
function stand(s) {
  const { t, d } = s, z = s.ende / s.gr, ort = s.ort * z, er = s.er * z, p = lage(t, ort - d * MAST[0], d);
  const zug = smooth((t - 0.06) / 0.08) * (1 - smooth((t - PLUMPS) / 0.05)), wurf = clamp((t - PLUMPS) / (FASST - PLUMPS), 0, 1);
  // Beim Plumps fliegt die Schaukel an den Haken, zum Aufgabeln geht sie kurz herunter
  const seil = HAKEN + 115 * bogen((t - GABELT + 0.11) / 0.22), rot = -d * winkel(t);
  const r = wurf < 1 ? { x: mix(er, p.mx, wurf), y: mix(-BRETT - 16 - zug * (13 + 9 * Math.sin(t * 40)), p.my + HAKEN, wurf) - 60 * bogen(wurf),
    rot: 0.05 * zug * Math.sin(t * 26) - 0.35 * d * bogen(wurf) }
    : { x: p.mx - Math.sin(rot) * seil, y: p.my + Math.cos(rot) * seil, rot };
  return { t, d, ort, er, p, zug, wurf, seil, r, g: 1.08 * Math.min(1.6, s.sc) / s.gr };
}

export default {
  dur: ENDE, still: 0.98, hoch: 430,
  react: {
    // Der echte Gegner ist aus dem Bild, solange ihn front zeichnet; dafür Platz (er läuft noch aus) und Größe merken
    opp(p, r, k, e, s) {
      s.er = abstand(s, p.x) / s.ende; s.sc = p.sc;
      return s.t < SITZT && s.deck >= 0.5 ? { dy: 5000, feet: true } : { dy: -24 * bogen((s.t - SITZT) / 0.13), feet: true, mood: "happy" };
    },
    me: (p, r, k, e, s) => ({ dy: -26 * bogen((s.t - PLUMPS) / 0.14), feet: true, mood: s.t > 0.7 ? "happy" : undefined }),
  },
  start: platz,
  back(c, s, a) {
    const S = stand(s), { t, d, ort, er, p, zug, r } = S, X = ort - d * MAST[0];
    einmal(s, "plumps", PLUMPS, () => a.shake(26));
    feld(c, s, () => {
      schatten(c, p.x, 190 * smooth((t - 0.2) / 0.24), 19);
      if (t < SITZT) schatten(c, r.x - Math.sin(r.rot) * BRETT, 60, 9);
      if (t > PLUMPS - 0.18) chefin(c, p, t);
      for (const [dx, dir] of [[-200, -1], [170, 1]]) puff(c, X + dx, (t - PLUMPS) / 0.34, dir);
      for (let i = 0; i < 3; i++) puff(c, X - d * (90 - i * 150), (t - GABELT - i * 0.03) / 0.2, -d);
      // Die Kleine: zerrt oben am Ring, purzelt beim Plumps herunter, bleibt liegen, bis die Schaukel sie holt
      const u = clamp((t - PLUMPS) / 0.22, 0, 1), liegeX = ort - d * LIEGT;
      if (t < PLUMPS) kleine(c, r.x, r.y - 6, 0.12 * zug * Math.sin(t * 31), d, t);
      else if (u < 1) kleine(c, mix(er, liegeX, u), mix(-240, 0, u * u) - 70 * bogen(u), -d * 6 * u, d, t);
      else if (t < GABELT) { schatten(c, liegeX, 90, 10); kleine(c, liegeX, -34 * bogen((t - PLUMPS - 0.22) / 0.1), 0, d, t, true); }
      else schaukel(c, S, () => kleine(c, 0, BRETT - 6, 0, d, t, true));   // hinter dem Band, das jetzt hinausfährt
    });
  },
  front(c, s) {
    // drawHead blendet nicht mit: der Gegner erscheint ab halber Deckung ganz
    if (c.globalAlpha < 0.5) return;
    c.globalAlpha = 1;
    const S = stand(s), { t, d, er, p, wurf, g } = S, dran = t < ABSPRUNG;
    feld(c, s, () => {
      if (t < GABELT) schaukel(c, S, () => dran && gegner(c, s, BRETT - 6, g, t > 0.74, wurf < 1 ? 0 : d * 0.5 * schwung(t + 0.06)));
      if (dran || t >= SITZT) return;
      // Absprung mit Salto zurück auf seinen Platz
      const u = (t - ABSPRUNG) / (SITZT - ABSPRUNG), ab = -d * winkel(ABSPRUNG), lang = HAKEN + BRETT, mitte = 60 * g;
      const x = mix(p.mx - Math.sin(ab) * lang, er, u), y = mix(p.my + Math.cos(ab) * lang, 0, u * u) - 50 * bogen(u) - mitte;
      bei(c, x, y, ab * (1 - u) - d * TAU * smooth(u), 1, () => gegner(c, s, mitte, g, true, 0));
    });
  },
};
