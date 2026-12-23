// Klo mit Tröte: das Klo schlürft der Rolle beim Tauziehen das Papier weg, bis die nackte Pappe dasteht; die saugt es an und bläst sie als Partytröte
import { COL, INK, TAU, at, auge, back, blit, box, clamp, drawHead, einmal, ell, eo, feld, frei, glow, inside, layer, mix, poly, rohr, shape, smooth, star, staub, strich } from "/skizzen/h.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

const PAPIER = "#fff", KERAMIK = "#e6eefd", SCHATT = "#a8bce6", NAHT = "#8ba3d4", PAPPE = "#f0c78f", PAPPE_D = "#a8703a", LIPPE = "#ff6f93", WASSER = "#4fc3ff", TEAM = [COL.p1, COL.p2];
// Papier alle, Pappe hebt ab, schießt los, steckt im Maul, kleiner und großer Stoß, Tröte schnurrt zurück, wird verschluckt, Klo spült sich weg
const LEER = 0.36, FLUG = 0.57, SCHUSS = 0.66, PLOPP = 0.73, TROET = 0.83, TROET2 = 1.05, HEIM = 1.24, SCHLUCK = 1.3, SPUEL = 1.34, ENDE = 1.59;
const MUND = [112, -205], ROHR = 160, KNIEHOCH = 66;   // Mundstück im Klo, Länge der Pappe, Länge ihrer Beine
const zw = (t, a, b) => smooth((t - a) / (b - a));
const bogen = (t, a, b) => Math.sin(clamp((t - a) / (b - a), 0, 1) * Math.PI);

/** Länge der Tröte: halb raus, zurück, mit Schwung ganz raus, eingerollt */
const stoss = t => (t < TROET ? 0 : Math.max(0, 0.66 * back((t - TROET) / 0.12) - 0.4 * zw(t, 0.98, TROET2) + 0.74 * back((t - TROET2) / 0.13)) * (1 - zw(t, HEIM, SCHLUCK)));
const ton1 = (t, a, b) => (t < a ? 0 : back((t - a) / 0.07) * (1 - zw(t, b - 0.05, b)));
/** Wucht des Tons: der zweite Stoß ist der große */
const laut = t => 0.6 * ton1(t, TROET, 1.01) + ton1(t, TROET2, HEIM + 0.03);
const luft = t => zw(t, PLOPP + 0.01, TROET - 0.02) * (1 - zw(t, TROET - 0.01, TROET + 0.04)) + 0.6 * bogen(t, 0.98, TROET2 + 0.02);
/** Rolle beim Tauziehen: Papierdicke um die Pappe, Ort und Schräglage */
const zug = s => { const t = s.t, fest = zw(t, 0.14, 0.2); return { dick: 48 * (1 - zw(t, 0.18, LEER)), x: s.R - 45 * zw(t, 0.18, LEER) + Math.sin(t * 38) * 5 * fest, fest, lehn: 0.24 * fest + Math.sin(t * 38) * 0.03 }; };

/** Papier entlang f(u) -> [x, y, halbe Breite], unten mit Schattenkante; streifen: [von, bis, Farbe] in u */
function band(c, f, streifen, n = 28) {
  const kante = u => { const [x, y, w] = f(u), [x1, y1] = f(u - 0.01), [x2, y2] = f(u + 0.01), d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (y1 - y2) / d * w, ny = (x2 - x1) / d * w; return [[x + nx, y + ny], [x - nx, y - ny]]; };
  const k = Array.from({ length: n + 1 }, (_, i) => kante(i / n)), unten = k.map(q => q[0]), rand = poly([...unten, ...k.map(q => q[1]).reverse()]);
  shape(c, rand, PAPIER, null);
  for (const [a, b, col] of streifen) { const p = kante(a), q = kante(b); shape(c, poly([p[0], q[0], q[1], p[1]]), col, null); }
  shape(c, poly([...unten, ...k.map(([p, q]) => [mix(p[0], q[0], 0.3), mix(p[1], q[1], 0.3)]).reverse()]), "rgba(40,50,130,.28)", null);
  shape(c, rand, null, INK, 5.5);
}

/** Papier um die Pappe, halbe Breite D; dreh lässt die Nähte ums Rund laufen */
function wickel(c, D, dreh) {
  const leib = q => { q.moveTo(14, -D); q.lineTo(142, -D); q.ellipse(142, 0, 17, D, 0, -Math.PI / 2, Math.PI / 2); q.lineTo(14, D); q.ellipse(14, 0, 14, D, 0, Math.PI / 2, Math.PI * 1.5); };
  shape(c, leib, PAPIER, null);
  inside(c, leib, () => {
    c.fillStyle = SCHATT; c.fillRect(-10, D * 0.5, 180, D); c.fillStyle = "#d5e0f8"; c.fillRect(-10, D * 0.28, 180, D * 0.22);
    c.setLineDash([9, 8]); c.beginPath(); for (let i = 0; i < 4; i++) { const w = dreh + i * TAU / 4; if (Math.cos(w) > 0) { c.moveTo(0, Math.sin(w) * D); c.lineTo(142, Math.sin(w) * D); } } strich(c, 4, NAHT); c.setLineDash([]);
  });
  shape(c, leib, null, INK, 6); shape(c, ell(142, 0, 17, D), "#f4f7ff", INK, 5);
  for (const k of [0.62, 0.8]) if (D * k > 44) { c.beginPath(); c.ellipse(142, 0, 17 * k, D * k, 0, 0, TAU); strich(c, 3, SCHATT); }
  shape(c, ell(143, 0, 9, 32), PAPPE_D, INK, 4); shape(c, ell(142, 0, 5, 23), "#5a2f16", null);
}

/** Pappe, Achse waagerecht: Fuß bei 0, Öffnung bei ROHR. gegen dreht das Gesicht zurück, schreck 0..1; mit dick steckt sie im Papier und beißt die Zähne zusammen */
function pappe(c, { gegen = 0, schreck = 0, dick = 0, dreh = 0 } = {}) {
  blit(c, layer("kt-pappe", -20, -52, ROHR + 25, 52, k => {
    const leib = q => { q.moveTo(0, -42); q.lineTo(ROHR, -42); q.ellipse(ROHR, 0, 15, 42, 0, -Math.PI / 2, Math.PI / 2); q.lineTo(0, 42); q.ellipse(0, 0, 13, 42, 0, Math.PI / 2, Math.PI * 1.5); };
    shape(k, leib, PAPPE, null);
    inside(k, leib, () => { k.fillStyle = "rgba(150,88,34,.32)"; k.fillRect(-20, 20, 220, 30); k.fillStyle = "rgba(255,255,255,.5)"; k.fillRect(-20, -34, 220, 9); k.beginPath(); for (const x of [-22, 38, 98, 158]) { k.moveTo(x, 50); k.lineTo(x + 46, -50); } strich(k, 4, "#cf9a5c"); });
    shape(k, leib, null, INK, 6); shape(k, ell(ROHR, 0, 11, 33), "#5a2f16", INK, 4);
    shape(k, poly([[ROHR - 4, -44], [ROHR - 34, -44], [ROHR - 27, -28], [ROHR - 13, -20], [ROHR + 6, -26]]), PAPIER, INK, 4);
  }));
  if (dick > 0) wickel(c, 42 + dick, dreh);
  at(c, 84, 0, gegen, 1 + dick / 130, () => {
    c.fillStyle = "rgba(255,62,82,.75)"; for (const f of [-1, 1]) { c.beginPath(); c.ellipse(f * 31, 17, 11, 8, 0, 0, TAU); c.fill(); }
    if (dick > 0) {
      auge(c, -20, -13, 19, -0.42);
      c.beginPath(); c.moveTo(33, -24); c.lineTo(11, -11); c.lineTo(33, -1); c.moveTo(-38, -36); c.lineTo(-8, -31); strich(c, 7, INK);
      shape(c, box(-20, 14, 40, 19, 8), "#fff", INK, 4); c.beginPath(); c.moveTo(-18, 23.5); c.lineTo(18, 23.5); for (const x of [-9, 0, 9]) { c.moveTo(x, 15); c.lineTo(x, 32); } return strich(c, 2.5, INK);
    }
    const r = 17 + 4 * schreck; for (const f of [-1, 1]) auge(c, f * r * 1.02, -9, r, mix(-0.4, 0.05, schreck));
    if (schreck > 0.4) shape(c, ell(0, 25, 8, 5 + 5 * schreck), "#5a2f16", INK, 3.5);
    else { c.beginPath(); c.moveTo(-14, 25); c.quadraticCurveTo(-7, 17, 0, 24); c.quadraticCurveTo(7, 31, 14, 23); strich(c, 5, INK); }
  });
}
const arm = (c, x, y, ex, ey, hx, hy) => { rohr(c, q => { q.moveTo(x, y); q.quadraticCurveTo(ex, ey, hx, hy); }, 9, PAPPE_D); shape(c, ell(hx, hy, 11), PAPPE, INK, 4); };
const tropfen = (c, x, y, rot, sc = 1) => at(c, x, y, rot, sc, () => shape(c, q => { q.moveTo(0, -17); q.quadraticCurveTo(14, 4, 0, 10); q.quadraticCurveTo(-14, 4, 0, -17); }, "#8fdcff", INK, 4));
const schatten = (c, x, b) => { c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(x, 4, b, 11, 0, 0, TAU); c.fill(); };

/** Wasserstrudel, in dem das Klo versinkt; vorn: vorderer Rand mit Wellenkrone und Spritzern */
function strudel(c, s, vorn) {
  const t = s.t, g = back((t - SPUEL + 0.07) / 0.1) * (1 - zw(t, ENDE - 0.05, ENDE + 0.01)); if (t < SPUEL - 0.07) return;
  at(c, s.X, 0, 0, 0.82 * g, () => {
    if (!vorn) {
      shape(c, ell(0, 0, 205, 34), WASSER, INK, 6); shape(c, ell(0, 2, 158, 22), "#1668b8", INK, 4);
      c.beginPath(); for (let i = 0; i <= 40; i++) { const w = i * 0.3 + t * 20, r = 1 - i / 44; c.lineTo(Math.cos(w) * 148 * r, 2 + Math.sin(w) * 19 * r); } return strich(c, 6, "#d8f4ff");
    }
    shape(c, k => {
      k.moveTo(-205, 0); k.bezierCurveTo(-190, 46, 190, 46, 205, 0);
      for (let i = 0; i < 8; i++) { const x = 205 - i * 51.25, y = u => 26 * Math.sqrt(1 - (u / 206) ** 2), m = x - 25.6; k.quadraticCurveTo(m + 14, y(m) - 34 - 12 * Math.sin(i * 2 + t * 26), x - 51.25, y(x - 51.25)); }
    }, WASSER, INK, 6);
    c.beginPath(); c.ellipse(0, 6, 168, 24, 0, 0.6, 2.3); strich(c, 7, "#fff");
    const q = clamp((t - SPUEL) / 0.2, 0, 1); if (q > 0 && q < 1) for (const [u, h] of [[-1, 150], [-0.62, 235], [0.62, 250], [1, 165]]) tropfen(c, u * (165 + 95 * q), -h * Math.sin(q * Math.PI) - 8, u * (0.3 + 2 * q), 2.5);
  }, g);
}

/** Zeichnet in Klo-Koordinaten: staucht sich beim Luftholen, streckt sich hüpfend in jeden Ton, dreht sich am Ende im Strudel hinab. fn(Stoß, Neigung) */
function amKlo(c, s, a, fn) {
  const t = s.t, l = laut(t), h = luft(t), weg = clamp((t - SPUEL) / 0.21, 0, 1), bebt = a.calm ? 0 : l * Math.sin(t * 60) * 0.012;
  const sy = 1 - 0.1 * zw(t, 0.12, 0.18) * (1 - zw(t, 0.28, LEER)) - 0.13 * h + 0.13 * l - 0.16 * bogen(t, SCHLUCK - 0.02, SPUEL + 0.03);
  const neig = -0.13 * h - 0.05 * l + bebt, da = back((t - 0.02) / 0.2), dreh = Math.cos(weg * TAU * 1.25);
  const breit = weg > 0 ? (dreh < 0 ? -1 : 1) * Math.max(0.35, Math.abs(dreh)) : 1;
  at(c, s.X - 12 * h + 14 * l, weg ** 2 * 340 - 34 * bogen(weg, 0, 0.45) - 12 * l, neig + Math.sin(weg * 13) * 0.14, da * (2 - sy) * breit, () => fn(stoss(t), neig), da * sy);
}

/** Öffnung des Deckels: Schlitz beim Schlürfen, weit beim Ansaugen, um die Pappe geschlossen und im Ton klappernd, zu */
const maul = (t, ruhig) => { const kau = t > 0.16 && t < LEER ? Math.sin(t * 52) * 0.04 : 0; return mix(mix(mix(0.2 + kau, 0.7, weit(t)), 0.46 + (ruhig ? 0 : 0.07 * laut(t) * Math.sin(t * 75)), zw(t, PLOPP - 0.03, PLOPP + 0.02)), 0.14, zw(t, SCHLUCK - 0.01, SCHLUCK + 0.05)); };
/** Lippen vom Kussmund (0) zum Saugmaul (1) */
const weit = t => zw(t, LEER + 0.05, FLUG) * (1 - zw(t, PLOPP - 0.02, PLOPP + 0.02));
/** Füllung der Backe: Papier, Luft zum Tröten, zuletzt die ganze Pappe */
const fuelle = t => (t < PLOPP ? 0.55 * zw(t, 0.16, LEER) * (1 - zw(t, LEER + 0.05, FLUG)) : (0.45 + 0.4 * luft(t) + 0.55 * laut(t)) * (1 - zw(t, HEIM, SCHLUCK)) + 0.9 * zw(t, SCHLUCK - 0.02, SCHLUCK + 0.03) * (1 - zw(t, SPUEL + 0.08, SPUEL + 0.14)));

/** Pralle Backe mit Schatten, Rouge und Glanz */
function backe(c, x, y, r) {
  const rund = ell(x, y, r * 1.22, r);
  shape(c, rund, KERAMIK, null);
  inside(c, rund, () => { shape(c, k => { k.rect(x - r * 2, y - r * 2, r * 4, r * 4); k.ellipse(x - r * 0.16, y - r * 0.26, r * 1.24, r, 0, 0, TAU, true); }, SCHATT, null); glow(c, x + r * 0.15, y + r * 0.12, r * 0.95, "255,80,125", 0.95); });
  shape(c, rund, null, INK, 6);
  c.beginPath(); c.ellipse(x, y, r * 0.86, r * 0.68, 0, -2.75, -1.9); strich(c, r * 0.17, "#fff");
}
/** Wulstlippen, die sich um die Pappe legen */
function lippen(c, prall) {
  const wulst = q => q.ellipse(28, 0, 17, 40 + 4 * prall, 0, Math.PI * 0.5, Math.PI * 1.5);
  rohr(c, wulst, 25 + 7 * prall, LIPPE);
  c.beginPath(); c.ellipse(22, 0, 17, 41 + 4 * prall, 0, Math.PI * 1.12, Math.PI * 1.42); strich(c, 6, "#ffd3df");
}

function koerper(c, s) {
  blit(c, layer("kt-klo" + s.col, -150, -285, 160, 10, q => {
    const kasten = box(-128, -252, 80, 168, 12);
    shape(q, kasten, KERAMIK, null); inside(q, kasten, () => { q.fillStyle = SCHATT; q.fillRect(-76, -252, 30, 170); q.fillRect(-130, -250, 90, 16); q.fillStyle = "#fff"; q.fillRect(-119, -226, 9, 70); }); shape(q, kasten, null, INK, 6);
    shape(q, box(-137, -272, 98, 26, 9), "#fff", INK, 6); rohr(q, u => { u.moveTo(-104, -216); u.lineTo(-76, -208); }, 9, COL.gold);
    const topf = u => { u.moveTo(-112, -112); u.lineTo(-76, -142); u.lineTo(136, -142); u.bezierCurveTo(140, -76, 78, -58, 58, -44); u.quadraticCurveTo(52, -20, 76, 0); u.lineTo(-88, 0); u.quadraticCurveTo(-62, -40, -78, -70); u.closePath(); };
    shape(q, topf, KERAMIK, null);
    inside(q, topf, () => {
      q.fillStyle = SCHATT; q.beginPath(); q.moveTo(150, -118); q.bezierCurveTo(70, -60, 6, -78, -34, -46); q.quadraticCurveTo(-8, -26, -16, 10); q.lineTo(150, 10); q.fill(); q.fillRect(-120, -146, 270, 20);
      q.fillStyle = "#7f97cf"; q.beginPath(); q.moveTo(150, -84); q.bezierCurveTo(84, -38, 56, -56, 30, -34); q.quadraticCurveTo(38, -14, 34, 10); q.lineTo(150, 10); q.fill();
      q.beginPath(); q.moveTo(-74, -108); q.quadraticCurveTo(-64, -80, -46, -62); strich(q, 13, "#fff"); q.beginPath(); q.moveTo(-62, -8); q.lineTo(-30, -8); strich(q, 7, "#fff");
    });
    shape(q, topf, null, INK, 6);
  }));
}

function klo(c, s, a) {
  const t = s.t;
  amKlo(c, s, a, (st, neig) => {
    const auf = maul(t, a.calm), w = weit(t), voll = fuelle(t), l = laut(t), hx = -52, hy = -152, cos = Math.cos(auf), sin = Math.sin(auf), tx = hx + cos * 196, ty = hy - sin * 196, mx = (tx + 138) / 2, my = (ty + hy) / 2 - 2;
    const steckt = t >= PLOPP && t < SCHLUCK + 0.03, heb = -neig - 0.2 * luft(t) - 0.045 * Math.min(1, st);   // Pappe schräg nach oben, frei über den Köpfen
    koerper(c, s);
    if (steckt) {
      const q = zw(t, SCHLUCK - 0.03, SCHLUCK + 0.03), p = bogen(t, PLOPP, PLOPP + 0.08);
      at(c, mx - 24 - 170 * q, my, heb, 1 + 0.2 * p, () => {
        if (st > 0) troete(c, s, a, st, l);
        pappe(c, { schreck: Math.min(1, st * 1.6) });
        // Händchen an den Wangen: bleiben an der Pappe, damit darunter Platz für die Köpfe ist
        for (const f of [-1, 1]) arm(c, 84 + f * 34, 40, 84 + f * 58, 46, 84 + f * 41, 19 + 3 * Math.sin(t * 40) * l);
      }, (1 - 0.6 * q) * (1 - 0.14 * p + 0.08 * l));
    }
    const mund = q => { q.moveTo(138, -150); q.lineTo(-56, -150); q.lineTo(tx - 8, ty); q.closePath(); };
    shape(c, mund, KERAMIK, INK, 6); inside(c, mund, () => { c.beginPath(); c.moveTo(hx, hy); c.lineTo(tx, ty); strich(c, 44, SCHATT); });
    rohr(c, q => { q.moveTo(-56, -150); q.quadraticCurveTo(52, -150 + 26 * voll, 138, -150); }, 14, s.col);
    at(c, hx, hy, -auf, 1, () => { shape(c, box(-10, -23, 202, 25, 12), s.col, INK, 6); c.beginPath(); c.moveTo(20, -15); c.lineTo(168, -15); strich(c, 5, "rgba(255,255,255,.65)"); });
    if (voll > 0.12) backe(c, mx - 66 - 6 * voll, my + 24, 20 + 34 * voll);
    if (t > SCHLUCK + 0.03) for (const [i, col] of [s.col, COL.gold, PAPIER].entries()) { const l = 78 * (1 - zw(t, SPUEL + 0.05, SPUEL + 0.14)), z = Math.sin(t * 40 + i) * 8; if (l > 8) rohr(c, q => { q.moveTo(mx, my); q.quadraticCurveTo(mx + 26 + i * 16, my - 8, mx + 14 + i * 20 + z, my + l - i * 14); }, 11, col); }
    if (steckt) at(c, mx - 24, my, heb, 1, () => lippen(c, l));
    else at(c, mx, my, -Math.atan2(138 - tx, hy - ty), 1, () => {
      const dick = Math.max(20, (hy - ty) / 2 + 12);
      shape(c, ell(0, 0, mix(19, 42, w), dick), LIPPE, INK, 5.5);
      if (w > 0.05) { const loch = ell(4 * w, 0, 28 * w, (dick - 17) * w); shape(c, loch, "#6d1836", null); inside(c, loch, () => shape(c, ell(0, dick * 0.72, 30, dick * 0.45), "#ff93ad", INK, 4)); shape(c, loch, null, INK, 4.5); }
      c.beginPath(); c.ellipse(0, 0, mix(10, 35, w), dick - 9, 0, 3.5, 4.4); strich(c, 5, "#ffd3df");
    });
    const ax = hx + cos * 100 - sin * 50, ay = hy - sin * 100 - cos * 50;
    if (l > 0.3 || t > SPUEL) for (const f of [-1, 1]) { shape(c, ell(ax + f * 32, ay, 31, 34), "#fff", INK, 5); c.beginPath(); c.arc(ax + f * 32, ay + 10, 16, Math.PI * 1.08, Math.PI * 1.92); strich(c, 9, INK); }
    else {
      const gross = t > PLOPP ? 34 : 31; for (const f of [-1, 1]) auge(c, ax + f * gross, ay, gross, t > SCHLUCK ? -f * 0.35 : 0.42);
      if (t < PLOPP) { c.beginPath(); c.moveTo(ax - 58, ay - 38); c.lineTo(ax - 12, ay - 28); c.moveTo(ax + 60, ay - 38); c.lineTo(ax + 14, ay - 28); strich(c, 10, INK); }
    }
  });
}

/** Papier von den Lippen zur Rolle, vorn wie eine Spaghetti gerafft; das lose Ende flutscht nach dem letzten Blatt hinein */
function faden(s) {
  const t = s.t, { dick, x, lehn } = zug(s), D = 30 + dick, rest = 1 - zw(t, LEER, LEER + 0.07), x0 = s.X + 136, ex = mix(x0, x + Math.sin(lehn) * 78 - Math.cos(lehn) * D, rest), ey = mix(-168, -KNIEHOCH - Math.cos(lehn) * 78 - Math.sin(lehn) * D, rest);
  return u => { const b = Math.max(0, Math.sin((u * 2.2 + t * 5) * TAU)) ** 6; return [mix(x0, ex, u), mix(-168, ey, u) + Math.sin(u * 22 + t * 50) * 4 * (1 - u), 15 + 45 * u * u * rest + 13 * b * Math.min(1, u * 5) * (1 - u)]; };
}

/** Doppelnote, die aus der Tröte fliegt */
const note = (c, x, y, rot, sc, col) => at(c, x, y, rot, sc, () => {
  rohr(c, q => { q.moveTo(-15, 16); q.lineTo(-15, -26); q.lineTo(27, -26); q.lineTo(27, 16); }, 6, col); shape(c, box(-19, -34, 50, 16, 4), col, INK, 4);
  for (const f of [-23, 19]) shape(c, ell(f, 18, 13, 10), col, INK, 4);
});

/** Rüssel der Tröte ab der Öffnung der Pappe: welliges Papier, vorn die Schnecke mit Fransen, dahinter der Knall des Tons */
function troete(c, s, a, st, l) {
  const t = s.t, w = a.calm ? 0 : 1, voll = Math.min(1, st), len = 16 + s.lang * st, f = u => [ROHR + 2 + u * len, 84 * voll * u * u + Math.sin(u * 8 - t * 30 * w) * (10 + 16 * l * w) * u * voll, mix(22, 40, u * Math.min(1, st + 0.2)) * (1 + 0.16 * Math.sin(u * 13 - t * 40 * w) * voll)];
  const [ex, ey, eb] = f(1), r = mix(48, 62, voll) * Math.min(1, (t - TROET) / 0.03), cy = ey + eb - r, n = 34 / len;
  if (l > 0.1) {
    at(c, ex + 10, cy + 8, 0.12 * Math.sin(t * 22) * w, l, () => { shape(c, star(0, 0, 128, 86, 11), COL.gold, INK, 7); shape(c, star(0, 0, 102, 74, 11), "#fff3b0", null); }, l * 0.86);
    const k = clamp((l - 0.6) / 0.4, 0, 1.1); if (k > 0) for (const [x, y, d, col] of [[168, -14, 0, PAPIER], [146, 78, 1.7, s.col]]) note(c, ex + x * k, cy + y * k + 8 * Math.sin(t * 20 + d) * w, 0.2 * Math.sin(t * 16 + d) * w, k, col);
  }
  for (const [i, col] of [s.col, COL.gold, PAPIER].entries()) { const q = 0.5 + i * 0.36 + Math.sin(t * 30 + i * 1.4) * 0.12 * w, k0 = r + 50 - 8 * i; rohr(c, k => { k.moveTo(ex, cy); k.quadraticCurveTo(ex + Math.cos(q + 0.4) * k0 * 0.8, cy + Math.sin(q + 0.4) * k0 * 0.8, ex + Math.cos(q) * k0, cy + Math.sin(q) * k0); }, 12, col); }
  band(c, f, Array.from({ length: Math.floor(1 / n) }, (_, i) => [i * n, (i + 1) * n, [PAPIER, s.col, PAPIER, COL.gold][i % 4]]));
  at(c, ex, cy, -st * 9, 1, () => {
    shape(c, ell(0, 0, r), PAPIER, INK, 6);
    for (const [d, col] of [[0, s.col], [Math.PI, COL.gold]]) { c.beginPath(); for (let i = 0; i <= 34; i++) { const q = d + 1.4 - i * 0.3, k = (r - 11) * (1 - i / 36); c.lineTo(Math.cos(q) * k, Math.sin(q) * k); } strich(c, 9, col); }
  });
}

/** Die Rolle stemmt sich ein und zieht mit beiden Händen am Papier; sie wird dünner, bis nur noch die Pappe dasteht */
function tauziehen(c, s) {
  const t = s.t, { dick, x, fest, lehn } = zug(s), fall = eo((t - 0.02) / 0.12), platt = 0.18 * bogen(t, 0.12, 0.21); if (t < 0.02) return;
  schatten(c, x - 20, (dick + 50) * fall);
  at(c, x, -240 * (1 - fall), 0, 1 + platt * 0.6, () => {
    for (const f of [-1, 1]) { const fx = f * 24 - 44 * fest; rohr(c, q => { q.moveTo(f * 22, -KNIEHOCH - 6); q.quadraticCurveTo(f * 24 + 6 * fest, -40, fx, -10); }, 10, PAPPE_D); at(c, fx, -10, -0.4 * fest, 1, () => shape(c, ell(-6, 0, 20, 11), s.col, INK, 4)); }
    at(c, 0, -KNIEHOCH, lehn - Math.PI / 2, 1, () => {
      pappe(c, { gegen: Math.PI / 2, dick, dreh: -t * 30 });
      const D = 42 + dick; for (const [h, z] of [[46, 34], [66, 112]]) arm(c, h, 6 - D, h - 22, -D - 30, z + 3 * Math.sin(t * 38), -D - 62);
    });
  }, 1 - platt);
}

/** Schreck: nackt! Arme hoch, Knie schlottern; der Sog hebt sie waagerecht über die Köpfe und schießt sie mit den Füßen voran ins Maul */
function nackt(c, s) {
  const t = s.t, z = clamp((t - FLUG) / (SCHUSS - FLUG), 0, 1), dreh = smooth(z), q = clamp((t - SCHUSS) / (PLOPP - SCHUSS), 0, 1) ** 1.6, x = s.R - 45, hub = bogen(t, LEER, LEER + 0.12), sog = zw(t, FLUG - 0.08, FLUG), bib = Math.sin(t * 70) * 3;
  schatten(c, mix(x, s.X + 192, q), 58 - 22 * dreh);
  if (sog > 0) { c.beginPath(); for (let i = 0; i < 7; i++) { const u = 1 - (t * 6 + i * 0.29) % 1, y = (i - 3) * 30, xx = s.X + 175 + u * 270; c.moveTo(xx, MUND[1] + y * (0.35 + u)); c.lineTo(xx + 78, MUND[1] + y * (0.35 + u + 0.29)); } c.globalAlpha = sog; strich(c, 7, "#fff"); c.globalAlpha = 1; }
  at(c, mix(x - 16 * sog + 26 * dreh, s.X + MUND[0] + ROHR / 2, q) + bib * (1 - z), mix(mix(-KNIEHOCH - ROHR / 2, -226, eo(z)), MUND[1], q) - 22 * hub, mix(-Math.PI / 2 + 0.24 * (1 - zw(t, LEER, LEER + 0.05)) - 0.14 * sog, 0, dreh), 1 + 0.14 * hub + 0.28 * Math.sin(q * Math.PI), () => {
    c.translate(-ROHR / 2, 0);
    for (const f of [-1, 1]) { const l = mix(KNIEHOCH - 12, 50, dreh), y = f * 24 + (z > 0 ? Math.sin(t * 60 + f) * 9 : 0); rohr(c, k => { k.moveTo(0, f * 20); k.quadraticCurveTo(-l * 0.5, z > 0 ? f * 24 : bib * 2 - f * 6, -l, y); }, 9, PAPPE_D); shape(c, ell(-l - 2, y + f * 5, 10, 18), s.col, INK, 4); }
    pappe(c, { gegen: Math.PI / 2 * (1 - dreh), schreck: 1 });
    for (const f of [-1, 1]) arm(c, 62, f * 42, 60, f * mix(100, 58, dreh), mix(136, 206, dreh * dreh) + bib * f, f * mix(94, 40, dreh));
    if (z <= 0) { tropfen(c, 92, 72, Math.PI / 2 + 0.9); tropfen(c, 118, -66, Math.PI / 2 - 0.9); }
  }, 1 - 0.1 * hub);
}

export const react = {
  // Von jedem Stoß durchgepustet; auf dem Kopf klappt ein Papierschiffchen auf, er schaut staunend hoch, am Ende rutscht es herunter
  klotroet: (p, r, zeit) => {
    const ruhig = reducedMotion(), t = ruhig ? 1.17 : zeit, v = ruhig ? 0 : bogen(t, TROET, TROET + 0.15) + bogen(t, TROET2, TROET2 + 0.18), ab = zw(t, 1.36, 1.56), auf = t < TROET ? 0 : back((t - TROET) / 0.15);
    if (!auf || ab >= 1 || zeit > ENDE) return {};
    return {
      dx: Math.sin(t * 60) * 3 * v, dy: -8 * v, rot: Math.sin(t * 60) * 0.05 * v - p.dir * 0.1 * (1 - ab), sc: 1 + 0.05 * v,
      face: c => drawHead(c, p.ch, p.x, p.y, r, { dir: p.dir, look: -Math.PI / 2 }),
      front: c => {
        const b = r * 0.92, h = r * 0.82, t = r * 0.16, sc = 1 - 0.4 * ab;
        c.save(); if (ruhig) c.globalAlpha *= clamp(Math.min(zeit, ENDE - zeit) / 0.1, 0, 1);
        c.lineJoin = c.lineCap = "round"; c.translate(p.x - p.dir * ab * r * 1.7, p.y - r * 0.68 + ab * ab * r * 1.6); c.rotate(-p.dir * ab * 1.3); c.scale(sc * mix(0.6, 1, auf), sc * auf);
        // Schiffchen: Spitze, davor die hochgeklappte Krempe mit Streifen
        shape(c, poly([[-b * 0.66, -t], [0, -h], [b * 0.66, -t]]), "#dfe8fb", INK, 4.5);
        c.beginPath(); c.moveTo(0, -h); c.lineTo(0, -t); strich(c, 3, NAHT);
        const krempe = q => { q.moveTo(-b, -h * 0.5); q.quadraticCurveTo(0, -h * 0.2, b, -h * 0.5); q.lineTo(b * 0.68, t); q.quadraticCurveTo(0, t * 1.7, -b * 0.68, t); q.closePath(); };
        shape(c, krempe, PAPIER, null); inside(c, krempe, () => { c.beginPath(); c.moveTo(-b, -h * 0.16); c.quadraticCurveTo(0, h * 0.12, b, -h * 0.16); strich(c, r * 0.2, TEAM[p.i]); }); shape(c, krempe, null, INK, 4.5);
        c.restore();
      },
    };
  },
};

export const ton = ({ osc, noise }) => {
  noise(0.22, 0.3, "bandpass", 500, 3, 0.16, 2400);                                                    // Schlürfen
  for (const t of [0.2, 0.27, 0.34]) osc("sine", 180, 420, 0.06, 0.22, t);
  osc("triangle", 700, 1250, 0.09, 0.2, LEER);                                                         // Huch!
  noise(0.2, 0.2, "bandpass", 400, 2, FLUG - 0.05, 1800); osc("sine", 900, 140, 0.09, 0.4, PLOPP - 0.02);   // Sog, Plopp
  for (const [t, d, f, v] of [[TROET, 0.15, 300, 0.16], [TROET2, 0.2, 392, 0.24]]) { osc("sawtooth", f, f * 1.3, d, v, t); osc("square", f + 4, f * 1.32, d, v / 2, t); }   // Tröt, TRÖÖT
  osc("sine", 1100, 260, 0.08, 0.16, HEIM); osc("sine", 240, 80, 0.08, 0.4, SCHLUCK + 0.02);           // schnurrt zurück, Schluck
  noise(0.22, 0.32, "lowpass", 1800, 1, SPUEL, 300);                                                   // Spülung
};

function bild(c, s, a) {
  const t = s.t;
  if (t < SPUEL) schatten(c, s.X, 122 * clamp(t / 0.2, 0, 1));
  strudel(c, s, false);
  inside(c, k => k.rect(-600, -900, 2400, t < SPUEL ? 1000 : 912), () => klo(c, s, a));
  if (t > 0.14 && t < LEER + 0.07) { const v = 1 - (t * 14) % 1; band(c, faden(s), Array.from({ length: 11 }, (_, i) => [(i + v) / 11, (i + v) / 11 + 0.008, NAHT]), 44); }
  if (t < LEER) tauziehen(c, s); else if (t < PLOPP) nackt(c, s);
  strudel(c, s, true);
}

export default {
  dur: 1.6, still: 1.17, hoch: 345, react: { opp: "klotroet" },
  start(s, a) { s.X = frei(s, [118, 230, 330, 370], 190); const weite = 803 + (s.X - 118) * 0.3; s.lang = frei(s, [weite, weite - 80, weite + 60], 90) - s.X - 255; s.R = frei(s, [720, 790, 650, s.X + 410].filter(x => x > s.X + 400), 120); a.shake(12); staub(s, a, s.X, 120, 12); },
  // Alles hinter den Spielern: sie sind kleiner als Klo und Tröte und bleiben so immer ganz zu sehen
  back(c, s, a) {
    const t = s.t; if (t > ENDE) return;
    einmal(s, "stemmt", 0.14, () => staub(s, a, s.R - 60, 50, 7));
    einmal(s, "plopp", PLOPP, () => a.shake(9)); einmal(s, "troet", TROET, () => a.shake(12)); einmal(s, "troet2", TROET2, () => a.shake(18));
    feld(c, s, () => {
      // Standbild als fertige Ebene und nur kurz überblendet, damit nichts durch die Figuren scheint
      if (a.calm) { c.globalAlpha = Math.min(1, c.globalAlpha * 2.2); blit(c, layer(`kt-ruhe${s.col}${s.X}`, s.X - 180, -420, s.X + 980, 30, q => bild(q, s, a), s.gr * 1.08)); } else bild(c, s, a);
    });
  },
};
