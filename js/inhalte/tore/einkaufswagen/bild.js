// Einkaufswagen: Der Schütze schiebt den Gegner übers Feld, Vollbremsung, Arme hoch! Der Einkauf landet als Turm auf dem Kopf
// des Gegners, der Ball rollt auf dem Brot hin und her, der Schütze zeigt den Kassenbon. Dann plumpst ihm selbst der Ball auf
// den Kopf: Beide hüpfen lachend mit ihrem Hut heim, der Wagen rollt allein davon
import {
  COL, ENDE, INK, TAU, W, abstand, auge, back, bei, blit, bogen, box, clamp, displayFont, drawBall, drawHead, einmal, ell, eo, feder, feld, form, HR, inside, layer, lin,
  linie, mix, poly, rohr, schatten, shade, shape, smooth, strich,
} from "../../zeichnen.js";

// Fahrt
const DRIN = 0.24; // beide sind im und am Wagen
const LOS = 0.28;
const BREMSE = 0.52;
const RUMS = 0.7; // Hinterräder wieder am Boden
// Pointe
const BON = 0.82;
const ROLLT = 0.91; // Ball liegt auf dem Brot
const KIPPT = 1.22; // Ball fällt vom Brot
const PLOPP = 1.31; // Ball liegt auf dem Kopf des Schützen
// Abgang
const AB = 1.37; // Absprung, der Wagen fährt allein weiter
const HEIM = 1.5; // ab hier wieder die echten Figuren

const PARK = 790; // Halt in Weltmaß: dort steht der Turm unter der Lücke im Band
const START = 270, RUTSCH = 50; // Ort vor der Fahrt, Rutschweg nach dem Bremsen
const VORN = 78, HINTEN = -64; // Räder, um die der Wagen kippt
const GROSS = 1.08; // Einkauf im Turm
/** 0 bis 1 zwischen zwei Zeiten, gleichmäßig */
const teil = (t, von, bis) => clamp((t - von) / (bis - von), 0, 1);

// ---------- Einkauf: Mitte 0,0 ----------
const KAESE = poly([[-54, 0], [14, -23], [54, -4], [54, 31], [-54, 31]]);
const WARE = {
  kaese: [KAESE, (q, um) => {
    shape(q, um, "#ffc42e", null); shape(q, poly([[-54, 0], [14, -23], [54, -4], [54, 2]]), "#ffe98a", null);
    inside(q, um, () => { for (const [x, y, r] of [[-30, 17, 8], [4, 24, 9], [32, 13, 7], [-52, 32, 8]]) shape(q, ell(x, y, r), "#e2921a", null); });
  }],
  brot: [box(-74, -17, 148, 34, 17), (q, um) => {
    shape(q, um, "#e6a24c", null); q.beginPath(); for (const x of [-46, -16, 14, 44]) linie([x - 7, 5], [x + 7, -9])(q); strich(q, 7, "#ffe2a8");
  }],
};
/** Ware mit weißem Rand wie bei den Köpfen, damit der Turm vor der bunten Tribüne steht */
const ware = (c, n, s) => (n === "ball"
  ? (shape(c, ell(0, 0, 32), "#fff", null), drawBall(c, s.skin, 0, 0, 27, 0, c.globalAlpha))
  : blit(c, layer("einkaufswagen-" + n, -88, -36, 88, 36, q => {
    const [um, mal] = WARE[n]; shape(q, um, null, "#fff", 19); mal(q, um); shape(q, um, null, INK, 5);
  })));

// Weg der Waren: Platz im Korb, Drehung dort, Abflug, Landung, Scheitel des Bogens, Drehung im Flug
const FLUG = {
  kaese: { x: 62, y: -96, rot: 0, los: BREMSE, da: 0.75, spitze: 175, hoch: -375, dreh: -TAU },
  brot: { x: -66, y: -120, rot: 1.27, los: 0.55, da: 0.83, spitze: 60, hoch: -330, dreh: TAU },
  ball: { x: 62, y: -138, rot: 0, los: 0.65, da: ROLLT, spitze: 250, hoch: -410, dreh: 5 },
};

// ---------- Wagen von der Seite, fährt nach +x; 0,0 = Boden ----------
const korb = poly([[-108, -96], [126, -84], [102, -34], [-82, -34]]);
const wagenHinten = c => blit(c, layer("einkaufswagen-hinten", -120, -110, 140, -20, q => shape(q, korb, "#26315f", INK, 9)));
function wagenVorn(c, col, dreh) {
  blit(c, layer("einkaufswagen-vorn" + col, -185, -160, 145, 0, q => {
    rohr(q, u => { linie([-84, -36], [-72, -22], [94, -22])(u); linie([-106, -96], [-134, -132])(u); }, 10, "#aeb9d2");
    inside(q, korb, () => {
      q.beginPath(); for (let x = -94; x < 135; x += 38) linie([x, -110], [x * 0.8 + 2, -30])(q); linie([-120, -66], [135, -58])(q);
      strich(q, 11, INK); strich(q, 6, lin(q, -90, -34, [[0, "#fff"], [1, "#a9b6d6"]]));
    });
    shape(q, korb, null, INK, 15); shape(q, korb, null, lin(q, -90, -34, [[0, "#f4f7fd"], [1, "#94a1c2"]]), 7);
    // Rand und Griff in Teamfarbe: Kontur, Schatten, Farbe
    for (const [b, f, y] of [[25, INK, 0], [16, shade(col, -0.25), 0], [9, col, -3]]) {
      q.beginPath(); linie([-108, y - 96], [126, y - 84])(q); linie([-126, y - 129], [-162, y - 140])(q); strich(q, b, f);
    }
  }));
  for (const x of [HINTEN, VORN]) bei(c, x, -16, 0, 1, () => {
    shape(c, ell(0, 0, 17), "#3a4568", INK, 5); shape(c, ell(0, 0, 7), "#fff", INK, 3); c.rotate(dreh); shape(c, ell(12, 0, 3), "#9fb0d8", null);
  });
}

// ---------- Kassenbon: hängt an 0,0 herab ----------
const kassenbon = (c, s) => blit(c, layer("einkaufswagen-bon" + s.dir + s.skin + displayFont(), -90, -12, 90, 290, q => {
  const zacken = Array.from({ length: 8 }, (_, k) => [55 - k * 18.5, k % 2 ? 264 : 280]);
  shape(q, form([-74, 0], [74, 0], [74, 264], ...zacken), "#fff", INK, 6);
  q.scale(s.dir, 1); // hebt die Spiegelung von feld() auf, sonst steht der Preis verkehrt herum
  ["kaese", "brot", "ball"].forEach((n, k) => {
    const y = 36 + k * 52; bei(q, -14, y, 0, n === "ball" ? 0.85 : 0.7, () => ware(q, n, s));
    q.beginPath(); linie([52, y], [58, y])(q); strich(q, 9, "#8c98b8");
  });
  shape(q, box(-66, 176, 132, 76, 10), "#ffd23f", INK, 5);
  q.font = `46px ${displayFont()}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = INK; q.fillText("9,99€", -1, 217);
}));

// ---------- Figuren ----------
const schuh = (c, x, y, rot, col) => bei(c, x, y, rot, 1, () => blit(c, layer("einkaufswagen-schuh" + col, -30, -32, 42, 10, q => {
  shape(q, form([-22, 0], [-22, -20], [-10, -26, 2, -20], [12, -12, 26, -10], [34, -6, 32, 0]), col, INK, 5);
  shape(q, box(-24, -5, 58, 9, 4), "#fff", INK, 4);
})));
/** Schuhsohle von vorn, Ferse bei 0,0 */
const SOHLE = form([-13, 0], [-18, -26, -30, -40, -24, -60], [-18, -80, 18, -80, 24, -60], [30, -40, 18, -26, 13, 0], [0, 8, -13, 0]);
const sohle = (c, x, y, rot, sc, col) => bei(c, x, y, rot, sc, () => blit(c, layer("einkaufswagen-sohle" + col, -40, -88, 40, 16, q => {
  shape(q, SOHLE, null, INK, 19); shape(q, SOHLE, "#fff", col, 10);
  q.beginPath(); for (const [hoch, b] of [[-52, 9], [-16, 4]]) linie([-b, hoch], [b, hoch])(q); strich(q, 6, "#8c98b8");
})));
const augen = (c, r) => { if (r > 1) for (const o of [-1, 1]) auge(c, 7 + o * 16, -3, r, 0.3); };
const faust = (c, p) => shape(c, ell(p.x, p.y, 18), "#fff", INK, 5);
/** Arm mit Ellbogen, der nach unten aus der Linie steht */
const arm = (c, x, y, p, col) => { rohr(c, linie([x, y], [mix(x, p.x, 0.65), Math.max(y, p.y) + 20, p.x, p.y]), 21, col); faust(c, p); };
const PUFF = u => { for (const [x, y, r] of [[-22, 6, 18], [24, 7, 16], [0, -5, 25]]) { u.moveTo(x + r, y); u.arc(x, y, r, 0, TAU); } };
const staubwolke = (c, x, y, r) => bei(c, x, y, 0, r / 30, () => blit(c, layer("einkaufswagen-wolke", -50, -45, 50, 35, q => {
  shape(q, PUFF, null, INK, 10); shape(q, PUFF, "#fff", null); inside(q, PUFF, () => { q.fillStyle = "#c9d6ee"; q.fillRect(-50, 11, 100, 30); });
})));
// Staub: Zeit, Ort neben dem Wagen, Größe
const STAUB = [[LOS, -205, 24], [0.38, -205, 24], [BREMSE, 130, 32], [RUMS, -125, 27], [RUMS, 135, 30]];

/** Weg des Wagens: aus dem Tor, übers Feld bis halt, ausrutschen, am Schluss allein aus dem Bild */
const fahrt = (t, halt, weg) => mix(-160, START, eo(t / DRIN)) + (halt - START - RUTSCH) * teil(t, LOS, BREMSE) ** 1.6
  + RUTSCH * eo((t - BREMSE) / 0.12) + weg * teil(t, AB, ENDE - 0.04) ** 1.5;

/** Haltung aller Teile zur Zeit s.t, Orte vom Wagen aus */
function haltung(s) {
  const t = s.t, halt = PARK / s.ende, weg = (W - PARK) / s.gr + 260, x = fahrt(t, halt, weg), faehrt = t < BREMSE, f = teil(t, LOS, BREMSE);
  const wucht = feder(t - RUMS, 13, 0), heim = teil(t, AB, HEIM), drin = teil(t, 0, DRIN) * (1 - heim), mass = mix(1 / s.gr, 1, drin);

  // Wagen: kippt beim Bremsen nach vorn, federt nach, hüpft beim Absprung
  const hang = eo((t - BREMSE) / 0.08) * (1 - teil(t, 0.64, RUMS) ** 2);
  const kipp = 0.42 * hang - 0.05 * f * faehrt - wucht * Math.sin((t - RUMS) * 34) * 0.13 - 0.22 * bogen(teil(t, AB, 1.54));
  const ruck = faehrt * Math.abs(Math.sin(t * 36)) * 6, achse = kipp < 0 ? HINTEN : VORN, co = Math.cos(kipp), si = Math.sin(kipp);
  const dreh = (px, py) => ({ x: achse + (px - achse) * co - py * si, y: (px - achse) * si + py * co - ruck });
  /** Sprung vom echten Platz des Spielers i zu ziel und am Ende zurück */
  const hopp = (i, hoehe, ziel) => ({
    x: mix(abstand(s, s.pos[i]) / s.gr - x, ziel.x + (heim ? halt - x : 0), smooth(drin)),
    y: mix(-71 / s.gr, ziel.y, drin) - bogen(drin) * (heim ? 70 : hoehe),
  });

  // Gegner: jubelt im Wagen, lacht unter dem Turm. Der Ball rollt immer zur tieferen Seite des Brots, am Ende darüber hinaus
  const uhr = teil(t, ROLLT, KIPPT) * 1.5 * Math.PI, kippt = teil(t, KIPPT, PLOPP);
  const wippe = smooth((t - FLUG.brot.da) / 0.08) * Math.cos(uhr) * 0.2 - kippt * 0.75, rollt = Math.sin(uhr) * 58;
  const wank = Math.sin(uhr) * 0.13 * (1 - kippt), platsch = Object.values(FLUG).reduce((n, w) => n + feder(t - w.da, 24, 0), 0);
  const gegner = hopp(1 - s.i, 90, dreh(0, -134 + platsch * 9 + wucht * 14 - (t > RUMS) * Math.abs(Math.sin(t * 24)) * 6));

  // Schütze: hängt am Griff, hält dann mit der hinteren Hand den Bon hoch
  const zeigt = back((t - BON) / 0.12) * (1 - smooth(teil(t, PLOPP - 0.05, AB + 0.02))), wippt = zeigt * Math.sin((t - BON) * 22) * 6;
  const griff = dreh(-148, -137), amGriff = teil(t, 0, DRIN) ** 4 * (1 - eo(heim * 3));
  const schuetze = hopp(s.i, 190, {
    x: griff.x - mix(76, 96, hang) - zeigt * 40,
    y: mix(-82 - faehrt * Math.abs(Math.sin(t * 27)) * 9, griff.y + 8, hang) + wippt + 16 * feder(t - PLOPP, 20, 0),
  });
  const hand = o => ({
    x: mix(mix(schuetze.x + o * 62, griff.x + o * 10 - 4, amGriff), schuetze.x + (o < 0 ? -98 : 84), zeigt),
    y: mix(mix(schuetze.y - 30 * (heim > 0), griff.y + 4, amGriff), o < 0 ? -288 + wippt : schuetze.y - 62 - wippt, zeigt),
  });
  const farbe = [COL.p1, COL.p2][1 - s.i];
  return { t, farbe, halt, weg, x, faehrt, f, heim, drin, mass, hang, wucht, kipp, ruck, achse, dreh, wippe, rollt, wank, platsch, gegner, wippt, schuetze, hand };
}

/** fn mit dem gekippten Wagen zeichnen */
function imWagen(c, { achse, ruck, kipp, wucht }, fn) {
  c.save(); c.translate(achse, -ruck); c.rotate(kipp); c.scale(1 + wucht * 0.08, 1 - wucht * 0.12); c.translate(-achse, 0); fn(); c.restore();
}

/** Platz jeder Ware, sobald sie gelandet ist: Käse auf dem Kopf, darauf quer das Brot, darauf der Ball */
function turm(h) {
  const { t, gegner: g, schuetze: p, wank, wippe, rollt } = h, kaese = { x: g.x + 64 * wank, y: g.y - HR - 24, rot: wank };
  const brot = { x: g.x + 118 * wank, y: kaese.y - 41, rot: wank + wippe }, ball = { x: brot.x + rollt, y: brot.y - 47 + rollt * Math.sin(brot.rot), rot: rollt / 32 };
  if (t > KIPPT) {
    const q = teil(t, KIPPT, PLOPP), huepf = Math.abs(Math.sin((t - PLOPP) * 26)) * 26 * (t > PLOPP);
    Object.assign(ball, { x: mix(ball.x, p.x, q), y: mix(ball.y, p.y - HR - 26, q * q) - 26 * bogen(q) - huepf, rot: ball.rot - q * 5 });
    const k = teil(t, KIPPT + 0.04, AB + 0.03), korbmitte = h.dreh(-14, -112);
    Object.assign(brot, { x: mix(brot.x, korbmitte.x, k), y: mix(brot.y, korbmitte.y, k * k) - 60 * bogen(k), rot: mix(brot.rot, -0.35, k) });
  }
  return { kaese, brot, ball };
}
/** Einkauf: fliegt im Bogen auf den Kopf und balanciert dort; vorn: was schon vor die Figuren gehört */
function einkauf(c, s, h, vorn) {
  const { t } = h, platz = turm(h);
  for (const [n, w] of Object.entries(FLUG)) {
    const brot = n === "brot", imKorb = t < w.los + 0.05 || (brot && t > AB); if (vorn === imKorb || (t >= HEIM && !brot)) continue;
    const q = teil(t, w.los, w.da), r = 1 - q, a = h.dreh(w.x, w.y), z = platz[n];
    const st = feder(t - w.da, 18, 0) * 0.16, sc = mix(1, GROSS, q), rot = mix(w.rot + h.kipp, z.rot + w.dreh, q);
    const wurf = (von, scheitel, bis) => r * r * von + 2 * q * r * scheitel + q * q * bis;
    bei(c, wurf(a.x, w.spitze, z.x), wurf(a.y, w.hoch, z.y), rot, sc * (1 + st), () => ware(c, n, s), sc * (1 - st));
  }
}

/** Gegner: hält sich fest, reißt beim Bremsen die Arme hoch und jubelt bis zum Schluss */
function gegnerImWagen(c, s, h) {
  const { t, gegner: g, drin, farbe } = h, auf = back((t - BREMSE) / 0.09);
  const haelt = o => ({ x: g.x + o * mix(52, 98, auf) + Math.sin(t * 26 + o) * 10, y: g.y + mix(40, -66 + Math.sin(t * 26 + o * 2) * 10, auf) + o * h.wank * 150 });
  if (drin < 1) for (const o of [-1, 1]) schuh(c, g.x + o * 22, g.y + 68, 0.3 * (1 - h.heim), farbe);
  if (auf) for (const o of [-1, 1]) arm(c, g.x + o * 36, g.y + 24, haelt(o), farbe);
  bei(c, g.x, g.y, h.kipp * 0.35 - h.wank * 0.7, h.mass * (1 + h.platsch * 0.07), () => {
    drawHead(c, s.gegner, 0, 0, HR, { dir: 1, mood: t < BREMSE ? "" : "happy", t });
    augen(c, 17 * back((t - BREMSE) / 0.08) * (1 - teil(t, 0.62, 0.68)));
  }, h.mass * (1 - h.platsch * 0.1));
}
/** Vorderseite des Wagens, darüber die Sohlen und bis zum Bremsen die Fäuste des Gegners */
function wagenMitSohlen(c, s, h) {
  const { t, farbe, gegner: g } = h;
  imWagen(c, h, () => {
    wagenVorn(c, s.col, h.x / 17);
    const raus = h.heim ? 0 : back((t - DRIN + 0.05) / 0.12);
    if (raus > 0.05) for (const o of [0, 1]) sohle(c, 80 + o * 40, -84, -0.14 + o * 0.42 + Math.sin(t * 20 + o * 2.4) * 0.14, raus * 0.86, farbe);
  });
  if (t < BREMSE && h.drin === 1) for (const o of [-1, 1]) faust(c, { x: g.x + o * 52, y: g.y + 40 });
}

/** Schütze: rennt am Griff, hängt beim Bremsen in der Luft, zeigt den Bon und bekommt den Ball auf den Kopf */
function schuetzeAmGriff(c, s, h) {
  const { t, schuetze: p, hang, hand } = h, luft = h.drin < 1 ? 1 : hang, neigt = hang * 1.1, kn = Math.cos(neigt), sn = Math.sin(neigt);
  for (const o of [-1, 1]) {
    const lauf = t * 27, [bx, by] = h.faehrt ? [o * Math.sin(lauf) * 40, -3 - Math.max(0, o * Math.cos(lauf)) * 24] : [o * 25, -3];
    schuh(c, p.x + mix(bx, o * 19 * kn - 64 * sn, luft), mix(by, p.y + o * 19 * sn + 64 * kn, luft), neigt, s.col);
  }
  // Der Bon hängt außen neben dem Arm, die Faust hält seine Ecke
  const b = hand(-1), lang = back((t - BON - 0.02) / 0.12) * (1 - teil(t, PLOPP - 0.05, PLOPP));
  if (lang > 0.05) bei(c, b.x - 76, b.y - 6, h.wippt * 0.012, 1, () => kassenbon(c, s), lang);
  for (const o of [-1, 1]) arm(c, p.x + o * 32, p.y + 14, hand(o), s.col);
  const st = feder(t - PLOPP, 18, 0) * 0.16;
  bei(c, p.x, p.y, 0.12 * h.faehrt + hang * 0.45, h.mass * (1 + st), () => {
    drawHead(c, s.ch, 0, 0, HR, { dir: 1, mood: "happy", t });
    augen(c, 17 * bogen(teil(t, PLOPP - 0.05, AB + 0.07)) ** 0.5);
  }, h.mass * (1 - st));
  for (const o of [-1, 1]) faust(c, hand(o));
}

/** Die echten Figuren ruhen, solange sie hier mitspielen; danach lachen sie mit hut auf dem Kopf */
const echt = hut => (p, r, k, e, s) => {
  if (k > AB) s.pos[p.i] = p.x; // heim zum jetzigen Ort, die Spieler laufen nach
  if (k < HEIM || (s.t < HEIM && k < ENDE)) return { dy: 5000, feet: true }; // „Weniger Bewegung“: s.t ruht vor HEIM
  const st = s.t < HEIM ? 0 : feder(k - HEIM, 14, 30), g = r / HR;
  return { mood: "happy", sc: 1 - st * 0.06, front: c => bei(c, p.x, p.y - r - (hut === "ball" ? 26 : 24) * g + st * 6, st * 0.12, GROSS * g, () => ware(c, hut, s)) };
};

export default {
  vorschau: [220, 1150],
  dur: ENDE, still: 1.15, hoch: 382, ball: true, react: { opp: echt("kaese"), me: echt("ball") },
  start(s, a) { a.shake(8); },
  front(c, s, a) {
    const h = haltung(s), { t, x } = h, unterwegs = t < HEIM;
    for (const [name, wann, k] of [["quietscht", BREMSE, 20], ["rums", RUMS, 15], ["plopp", PLOPP, 9]]) einmal(s, name, wann, () => a.shake(k));
    feld(c, s, () => {
      c.translate(x, 0);
      schatten(c, h.hang * 50, 130); if (unterwegs) schatten(c, h.schuetze.x, 60);
      for (const [t0, ort, r] of STAUB) {
        const k = (t - t0) / 0.32;
        if (k > 0.05 && k < 0.85) staubwolke(c, fahrt(t0, h.halt, h.weg) - x + ort + Math.sign(ort) * 50 * eo(k), -r * 0.7 - 22 * k, r * bogen(k ** 0.5));
      }
      const wind = Math.max(h.f * h.faehrt, h.heim);
      c.beginPath(); if (wind > 0.15) for (const [y, l] of [[-140, 170], [-96, 120], [-52, 200]]) linie([-220, y], [-220 - l * wind, y])(c);
      strich(c, 8, "rgba(255,255,255,.85)");
      imWagen(c, h, () => wagenHinten(c)); einkauf(c, s, h, false);
      if (unterwegs) gegnerImWagen(c, s, h);
      wagenMitSohlen(c, s, h); einkauf(c, s, h, true);
      if (unterwegs) schuetzeAmGriff(c, s, h);
    });
  },
};
