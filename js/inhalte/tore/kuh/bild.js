// Kuh: bohrt mit der Zunge in der Nase und pumpt so den Ball auf ihrem Horn auf, bis er platzt; zieht ihn dann als Mütze zum Gruß
import {
  back, bei, blit, bogen, clamp, drawBall, einmal, ell, ENDE, eo, feld, form, frei, gefuellt, INK, inside, layer, linie, mix, poly, rohr, shape, smooth, star, strich, TAU, welt,
} from "../../zeichnen.js";

const FELL = "#fffaf0", SCHATTEN = "#d9d5e6", FLECK = "#4a3a4c", ROSA = "#ffb3b8", ROSA2 = "#e88694", HORN = "#ffe08a", ZUNGE = "#f0386b", LOCH = "#4d1d38";
const RAUS = 0.4, REIN = 0.62, KNALL = 1.06, MUETZE = 1.17, GRUSS = 1.28, WEG = 1.47;   // Zunge kommt, steckt; Ball platzt; Mütze sitzt; Kuh lupft sie; Abgang
const NASLOCH = [42, 60], GR = 1.36, HOEHE = -156, BREIT = 200;   // Maß, Augenhöhe und halbe Breite der Kuh
/** Drei Stöße der Zunge je 0,16 s ab REIN + 0,04; ton.js pumpt im selben Takt */
const TAKT = 0.16, takt = t => Math.sin((t - REIN) / TAKT * Math.PI * 2);

/** Nachwippen ab t0, beginnt anders als feder() bei 0 */
const wippen = (t, t0, w = 26, d = 9) => (t < t0 ? 0 : Math.sin((t - t0) * w) * Math.exp((t0 - t) * d));
/** Was die Kuh gerade tut. da: aufgetaucht, tief: abgetaucht, X, y: Platz; kau: Kiefer, offen: Maul; prall: Ball aufgepumpt (0 bis 1), gruss: Mütze gelupft.
 *  Zunge: lang (draußen), w (Weg ums Maul), kreis (schwingt noch), rein (im Nasenloch), bohr (stößt) */
function lage(s) {
  const t = s.t, heim = 1 - smooth((t - KNALL) / 0.06), da = mix(eo((t - 0.08) / 0.24), back((t - 0.08) / 0.3), 0.7), lang = smooth((t - RAUS) / 0.07) * heim;
  const rein = clamp(back((t - REIN + 0.05) / 0.1), 0, 1) * heim, tauch = z => smooth((z - WEG) / 0.11) - 0.05 * bogen((z - WEG + 0.08) / 0.08);
  const kaut = smooth((t - 0.12) / 0.05) * smooth((RAUS - t) / 0.05) + 0.8 * smooth((t - MUETZE) / 0.05);
  return {
    da, tief: tauch(t), lang, rein, w: smooth((t - RAUS - 0.03) / 0.16), kreis: lang * (1 - rein), bohr: t > REIN ? takt(t) * heim : 0,
    kau: Math.sin((t - 0.12) * 25) * kaut, offen: smooth((t - RAUS + 0.04) / 0.06) * (1 - smooth((t - KNALL - 0.05) / 0.06)),
    prall: [0, 1, 2].reduce((n, i) => n + clamp(back((t - REIN - i * TAKT) / 0.09), 0, 1.3) / 3, 0), gruss: bogen((t - GRUSS) / 0.19),
    schwebt: (tauch(t) - tauch(t - 0.025)) * 460 / GR,   // die Mütze bleibt beim Abtauchen einen Moment in der Luft
    X: s.platz * s.ende / s.gr - 34 * (1 - smooth((t - 0.35) / 0.3)),   // anfangs weiter im Bild
    y: mix(330, HOEHE, da) + tauch(t) * 460,
  };
}

/** Zunge: aus dem Maul, um den Mundwinkel hoch, mit runder Spitze ins geweitete Nasenloch */
function kuhzunge(c, { lang, rein, bohr, w }) {
  const [nx, ny] = NASLOCH, dehn = 1 + 0.16 * bohr, rx = mix(19, 30, rein) * dehn, ry = mix(14, 25, rein) * dehn, drin = rein > 0.2, nasloch = ell(nx, ny, rx, ry, 0.4);
  if (drin) { shape(c, ell(nx, ny, rx * 1.38, ry * 1.38, 0.4), "#ffc9cb", ROSA2, 5); shape(c, nasloch, LOCH, INK, 6); }
  if (lang < 0.1) return;
  // Mittellinie: Bézier vom Maul zur Spitze, die erst außen herum schwingt und dann ins Loch stößt
  const v = 1 - w, stoss = 0.7 * (15 + bohr * 10), P = [
    [2, 126], [mix(60, 88, rein), mix(150, 172, rein)], [mix(mix(96, 146, w), 106 - bohr * 14, rein), mix(142, 106, rein)],
    [mix(v * v * 128 + 2 * v * w * 195 + w * w * 92, nx - stoss, rein), mix(v * v * 150 + 2 * v * w * 120 + w * w * 34, ny - stoss, rein)],
  ];
  const punkt = u => { const q = 1 - u, B = [q * q * q, 3 * q * q * u, 3 * q * u * u, u * u * u]; return [0, 1].map(a => P.reduce((z, k, j) => z + k[a] * B[j], 0)); };
  const n = 14, li = [], re = [], mi = [], glanz = [], rund = q => Math.sqrt(1 - clamp(q, 0, 1) ** 2);
  for (let i = 0; i <= n; i++) {
    const r = Math.sin(i / n * Math.PI / 2), [x, y] = punkt(r * lang), [xa, ya] = punkt(r * lang - 0.01), l = Math.hypot(x - xa, y - ya) || 1;
    const b = mix(17, 27, smooth(r / 0.4)) * mix(1, 0.68, smooth((r - 0.5) / 0.5)) * rund(1 - r / 0.14) * rund((r - 0.8) / 0.2);
    const ex = (y - ya) / l * b, ey = (xa - x) / l * b;
    li.push([x - ex, y - ey]); re.unshift([x + ex, y + ey]);
    if (r > 0.2 && r < 0.88) mi.push([x, y]);
    if (r > 0.42 && r < 0.74) glanz.push([x + ex * 0.52, y + ey * 0.52]);
  }
  const p = poly([...li, ...re]), zug = (punkte, breite, col) => { c.beginPath(); for (const q of punkte) c.lineTo(...q); strich(c, breite, col); };
  // Jenseits des Nasenlochs ist nur zu sehen, was im Loch steckt
  const malen = () => { shape(c, p, ZUNGE, INK, 12); shape(c, p, ZUNGE, null); zug(mi, 5, "#b81d4f"); zug(glanz, 7, "#ffa9c0"); };
  if (!drin) return malen();
  inside(c, q => { nasloch(q); poly([[242, -149], [442, 360], [-258, 360], [-158, 269]])(q); }, malen);
  c.beginPath(); c.ellipse(nx, ny, rx, ry, 0.4, 2.4, 5.9); strich(c, 6, INK);
}

// Teile, die sich nur als Ganzes bewegen
const ohr = f => layer("kuh-ohr" + f, -100, -40, 100, 62, q => {
  shape(q, form([0, -18], [f * 50, -42, f * 88, 4], [f * 46, 38, 0, 20]), f < 0 ? FLECK : FELL, INK, 6);
  shape(q, form([f * 14, -4], [f * 46, -22, f * 68, 4], [f * 42, 18, f * 14, 9]), ROSA2, null);
}, 1.4);
const rumpf = col => layer("kuh-rumpf" + col, -156, 30, 156, 300, q => {
  const umriss = form([-56, 40], [-66, 104, -104, 116], [-150, 130, -150, 296], [150, 296], [150, 130, 104, 116], [66, 104, 56, 40]);
  gefuellt(q, umriss, FELL, () => { shape(q, ell(142, 210, 44, 110), SCHATTEN, null); shape(q, ell(-122, 168, 52, 44), FLECK, null); });
  const schal = linie([-80, 108], [0, 184, 80, 108]);
  rohr(q, schal, 26, col); q.lineCap = "butt"; q.setLineDash([12, 24]); q.beginPath(); schal(q); strich(q, 26, "#fff4dc");
}, 1.4);
const schaedel = () => layer("kuh-schaedel", -104, -114, 104, 98, q => {
  for (const f of [-1, 1]) {
    const horn = form([f * 26, -70], [f * 74, -62, f * 88, -106], [f * 106, -50, f * 54, -40]);
    gefuellt(q, horn, HORN, () => shape(q, ell(f * 98, -58, 16, 40), "#d9a94f", null));
  }
  const umriss = form([0, -82], [62, -84, 76, -46, 70, -8], [66, 26, 52, 44, 52, 90], [-52, 90], [-52, 44, -66, 26, -70, -8], [-76, -46, -62, -84, 0, -82]);
  gefuellt(q, umriss, FELL, () => {
    shape(q, ell(76, 26, 24, 96, 0.1), SCHATTEN, null);
    shape(q, form([-90, -90], [-18, -90], [-2, -50, -4, -10, -20, 14], [-34, 36, -60, 32, -90, 22]), FLECK, null);
  });
  shape(q, form([-32, -78], [-38, -54], [-18, -64], [-14, -38], [2, -60], [14, -42], [18, -64], [38, -58], [28, -82], [4, -96]), "#e8a04c", INK, 5);
}, 1.4);
const schnauze = () => layer("kuh-nase", -100, -60, 100, 54, q => {
  const umriss = form([0, -50], [65, -53, 94, -22, 91, 10], [89, 48, 41, 43, 0, 38], [-41, 43, -89, 48, -91, 10], [-94, -22, -65, -53, 0, -50]);
  gefuellt(q, umriss, ROSA2, () => { shape(q, ell(-4, -20, 100, 53), ROSA, null); shape(q, ell(-44, -34, 24, 8, -0.2), "#ffe3e4", null); }, 7);
  for (const f of [-1, 1]) shape(q, ell(f * 42, -7, 19, 14, f * 0.5), LOCH, INK, 5);
}, 1.4);
const hornball = skin => layer("kuh-ball" + skin, -40, -40, 40, 40, q => { shape(q, ell(0, 0, 33), INK, null); drawBall(q, skin, 0, 0, 30, 0.5); }, 3);
/** Gänseblümchen im Mundwinkel, 0,0 am Maul */
const blume = () => layer("kuh-blume", -92, -56, 12, 20, q => {
  rohr(q, linie([4, 4], [-30, 8, -50, -14]), 7, "#4fae3d");
  for (const col of [INK, null]) for (let i = 0; i < 7; i++) bei(q, -54, -18, i * TAU / 7, 1, () => shape(q, ell(17, 0, 13, 9), "#fff", col, 9));
  shape(q, ell(-54, -18, 10), "#ffc52e", INK, 4);
}, 1.6);
/** Platter Ball: schlaffer Lappen, vorn eingesackt, ein Zipfel hängt übers Horn */
const muetze = skin => layer("kuh-muetze" + skin, -74, -50, 90, 50, q => {
  const umriss = form([-58, 18], [-66, -14, -44, -46, -14, -42], [4, -40, 6, -20, 22, -22], [52, -28, 82, -2, 80, 34], [74, 48, 60, 36], [52, 16, 34, 18], [-10, 30, -58, 18]);
  gefuellt(q, umriss, null, () => {
    bei(q, 10, -2, 0.2, 2.5, () => drawBall(q, skin, 0, 0, 31, 0.5), 1.6); shape(q, ell(14, -26, 22, 12, 0.3), "rgba(40,30,70,.35)", null);
    q.beginPath(); q.moveTo(12, -24); q.quadraticCurveTo(4, -8, -10, -4); q.moveTo(20, -24); q.quadraticCurveTo(38, -14, 42, 2); strich(q, 4, INK);
  });
}, 1.4);

/** Kopf von vorn, 0,0 zwischen den Augen */
function kopf(c, s, m) {
  const t = s.t, { bohr, offen, kau } = m;
  // Ohren: schlagen beim Knall hoch, das eine drückt der pralle Ball nach unten, danach lupft es die Mütze
  const schlag = 0.12 - 1.1 * m.tief + m.kreis * 0.3 + wippen(t, 0.24) * 0.5 + wippen(t, REIN) * 0.4 - wippen(t, KNALL, 22, 7) * 1.1 + kau * 0.14;
  for (const f of [-1, 1]) bei(c, f * 58, -36, f * schlag + bohr * 0.1 + (f > 0 ? (t < KNALL ? m.prall * 0.35 : 0) - m.gruss * 1.05 : 0), 1, () => blit(c, ohr(f)));
  // Unterkiefer mahlt beim Kauen; offen ist der Mundraum dunkel, der Rand darunter bleibt als Lippe stehen
  bei(c, kau * 34, 100 + Math.abs(kau) * 12, kau * -0.2, 1, () => {
    const kiefer = (b, y0, y) => form([-b, y0], [-b - 3, y * 0.78, -b * 0.63, y, 0, y], [b * 0.63, y, b + 3, y * 0.78, b, y0]);
    shape(c, kiefer(62, -20, 41 + offen * 21), SCHATTEN, INK, 6);
    if (offen > 0.05) shape(c, kiefer(50, -12, 44 * offen), LOCH, INK, 5);
  });
  blit(c, schaedel());
  // Augen: halb zu und leer; mit der Zunge in der Nase groß: eins schielt zu ihr, eins zum Ball, nach dem Knall beide zur Mütze; zum Gruß zwinkert eins
  const gross = clamp(back((t - REIN) / 0.1), 0, 1.2) * (1 - smooth((t - MUETZE - 0.03) / 0.05));
  for (const f of [-1, 1]) {
    const hub = f > 0 ? Math.max(0, bohr) * m.rein : 0, x = f * 38, y = -14 - hub * 9 - gross * 3, r = 22 + gross * 5 + hub * 4, h = r * 1.1;
    const haut = f < 0 ? "#7d6679" : "#f0d3cf", lid = y - h + 2 * h * (0.38 - gross * 0.4);
    if (f > 0 && t > GRUSS - 0.02) {
      shape(c, ell(x, y, 25, 26), haut, null); shape(c, q => { q.moveTo(x - 23, y + 9); q.quadraticCurveTo(x, y - 27, x + 23, y + 9); }, null, INK, 9); continue;
    }
    const [zx, zy] = t > KNALL ? [-x, -120 - y] : f > 0 && t > REIN + TAKT ? [130 - x, -100 - y] : [NASLOCH[0] + bohr * 26 - x, NASLOCH[1] - y];
    const l = Math.hypot(zx, zy), px = x + mix(kau * -4, zx / l * 14, gross), py = y + mix(3, zy / l * 14, gross);
    shape(c, ell(x, y, r, h), "#fff", INK, 6); shape(c, ell(px, py, 9 + gross), INK, null); shape(c, ell(px + 3, py - 4, 3.2), "#fff", null);
    if (lid < y - h) continue;
    inside(c, ell(x, y, r - 2, h - 2), () => { c.fillStyle = haut; c.fillRect(x - 40, y - 50, 80, lid - y + 50); c.fillStyle = INK; c.fillRect(x - 40, lid - 3, 80, 6); });
  }
  bei(c, -58 + kau * 30, 104, 0.25 * kau + 0.12 * bohr + 0.5 * wippen(t, KNALL), 1.25, () => blit(c, blume()));
  bei(c, kau * 3, 68, kau * 0.03, 1 + 0.05 * wippen(t, REIN), () => blit(c, schnauze()));
  kuhzunge(c, m);
}
/** Ball auf der Hornspitze: schwillt mit jedem Stoß der Zunge,
 *  platzt mit Zackenstern und Fetzen und klatscht als platte Mütze zwischen die Hörner */
function ball(c, s, m) {
  const t = s.t, f = clamp((t - KNALL) / (MUETZE - KNALL), 0, 1), j = (t - KNALL) / 0.14, dick = 1.15 + 1.15 * m.prall, r = 33 * dick;
  if (!f) { // wächst zur Seite, damit er unter dem Tor-Band bleibt
    const q = 0.05 * m.bohr * m.rein;
    return bei(c, 54 + r, r - 162, 0.12 * m.kau + 0.1 * m.bohr, dick * (1 + q), () => blit(c, hornball(s.skin)), dick * (1 - q));
  }
  if (j < 1) {
    const g = 1 - 0.65 * j ** 3, x = 132, y = -92;
    shape(c, star(x, y, 128 * g, 66 * g, 11, j), "#ffd23d", INK, 7); shape(c, star(x, y, 78 * g, 40 * g, 11, j), "#fff", null);
    for (let i = 0; i < 6; i++) {
      const w = i * 0.75 - 2.6, weit = eo(j);
      shape(c, star(x + Math.cos(w) * 175 * weit, y + Math.sin(w) * 75 * weit, 21 * g, 13 * g, 3, i + j * 4), i % 2 ? INK : "#fff", INK, 5);
    }
  }
  const hops = bogen(f), wipp = 0.24 * wippen(t, MUETZE) + 0.12 * wippen(t, GRUSS + 0.19), g = mix(0.6, 1, f);
  const x = mix(132, 0, f) - m.gruss * 14, y = mix(-92, -80, f) - hops * 26 - m.gruss * 27 - m.schwebt;
  bei(c, x, y, hops * 0.5 - m.gruss * 0.3 + m.kau * 0.07, g + wipp, () => blit(c, muetze(s.skin)), g - wipp);
}

/** Der Gegner will auch, aber seine Zunge reicht nicht bis zur Nase; beim Knall hüpft er und lacht sich schlapp.
 *  Beide Reaktionen laufen nach s.t, damit sie bei „Weniger Bewegung“ mit der Kuh stillstehen */
function nachmachen(p, r, _, e, s) {
  const t = s.t, k = t - 0.6, lacht = t - KNALL - 0.05, d = Math.sign(s.kuhX - p.x) || 1; if (k < 0) return null;
  if (lacht > 0) return { dir: d, mood: "happy", rot: Math.sin(lacht * 30) * 0.11, dy: -Math.abs(Math.sin(lacht * 15)) * 26 };
  const z = e * clamp(back((k - 0.1) / 0.12), 0, 1.2) * (1 - smooth((t - KNALL) / 0.07));
  const streckt = z * (0.8 + 0.2 * Math.sin(k * 39));
  const face = c => bei(c, p.x + d * r * 0.14, p.y, 0, d * r / 100, () => {
    for (const f of [-1, 1]) { // Kugelaugen: erst zur Kuh, dann schielen sie auf die Nase
      const g = 29 * e * Math.max(0, back(k / 0.12)), x = f * 33, px = x + mix(0.35, -f * 0.5, z) * g, py = mix(-0.1, 0.45, z) * g - 21;
      shape(c, ell(x, -21, g, g * 1.15), "#fff", INK, 5); shape(c, ell(px, py, g * 0.42), INK, null); shape(c, ell(px + 3, py - g * 0.2, g * 0.13), "#fff", null);
    }
    shape(c, ell(0, 52, 15 + 17 * z, 6 + 17 * z), LOCH, INK, 6);
    if (z < 0.1) return;
    const spitze = 50 - 42 * streckt;
    gefuellt(c, form([-20, 62], [-23, 40, -20, spitze, 0, spitze], [20, spitze, 23, 40, 20, 62], [0, 76, -20, 62]), ZUNGE,
      () => { c.beginPath(); linie([0, 58], [0, spitze + 14])(c); strich(c, 4, "#b81d4f"); }, 5);
  }, r / 100);
  return { face, dir: d, sc: 1 + 0.24 * z, dy: -r * 0.16 * z, rot: d * (0.1 * smooth(k / 0.1) - 0.24 * z) * e + 0.05 * z * Math.sin(k * 39) };
}
function kichern(p, r, _, e, s) {
  const k = s.t - 0.8; if (k < 0) return null;
  return { dir: Math.sign(s.kuhX - p.x) || 1, mood: "happy", rot: Math.sin(k * 28) * 0.07 * e, dy: -Math.abs(Math.sin(k * 14)) * 9 * e };
}

export default {
  vorschau: [350, 1400],
  dur: ENDE, still: 1.04, hoch: 420, ball: true, react: { opp: nachmachen, me: kichern },
  start(s) {
    // Plätze von der Mitte nach außen: bei Gleichstand gewinnt die Mitte
    const orte = Array.from({ length: 50 }, (_, i) => 620 + (i % 2 ? -8 : 8) * i).filter(x => x < 960);
    s.platz = frei(s, orte, BREIT * s.ende + 30); s.kuhX = welt(s, s.platz, 0).x;
  },
  front(c, s, a) {
    const t = s.t, m = lage(s); if (m.da < 0.02) return;
    einmal(s, "knall", KNALL, () => a.shake(12));
    // Streckt sich beim Auf- und Abtauchen, staucht sich beim Landen, bei jedem Stoß und unter der Mütze
    const stauch = 0.1 * wippen(t, 0.2) + 0.08 * wippen(t, REIN) - 0.09 * wippen(t, KNALL) + 0.11 * wippen(t, MUETZE) + 0.025 * m.kau
      + 0.02 * m.bohr - 0.12 * (1 - Math.min(1, m.da)) - 0.1 * m.tief;
    const last = t < KNALL ? m.prall : -wippen(t, KNALL, 20, 8);   // der pralle Ball zieht den Kopf zur Seite, beim Knall schnellt er zurück
    const kipp = 0.05 * Math.cos(m.w * 1.5) * m.kreis + 0.045 * m.bohr + 0.05 * m.kau + (1 - Math.min(1, m.da)) * 0.25 + 0.07 * last - 0.06 * m.gruss;
    feld(c, s, () => bei(c, m.X, m.y, kipp, GR * (1 + stauch), () => { blit(c, rumpf(s.col)); kopf(c, s, m); ball(c, s, m); }, GR * (1 - stauch)));
  },
};
