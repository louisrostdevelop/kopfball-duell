// Kuh versteht nichts: Alle jubeln, sie schiebt sich vor die Kamera, kaut am Tornetz, bohrt sich mit der Zunge in der Nase und trägt am Ende den platten Ball als Mütze
import { INK, TAU, at, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, inside, layer, mix, poly, rng, rohr, shape, smooth, strich, GOAL_W, W } from "/skizzen/h.js";
const FELL = "#fffaf0", SCHATTEN = "#d9d5e6", FLECK = "#4a3a4c", ROSA = "#ffb3b8", ROSA2 = "#e88694", HORN = "#f3d48b", ZUNGE = "#f0386b", ZUNGE2 = "#b81d4f", LOCH = "#4d1d38";
const RAUS = 0.53, REIN = 0.75, ZURUECK = 1.09, SCHLUERF = 1.1, SCHLUCK = 1.25, HUETCHEN = 1.28, ZWINKER = 1.31, WEG = 1.48;
const NASLOCH = [42, 60], HORNBALL = [80, -80];
const GR = 1.36, HOEHE = -156, BREIT = 200;
const zufall = rng(11), ZITTER = Array.from({ length: 330 }, () => zufall(-1, 1));
let S = null;

const abstand = (s, px) => (px - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir;   // Welt-x -> Abstand zum Tor
/** Platz der Kuh: bleibt in der Welt stehen, auch solange s.gr der Kamerafahrt folgt */
const ort = s => s.X * s.ende / s.gr;
const feder = (t, t0, w = 26, d = 9) => (t < t0 ? 0 : Math.sin((t - t0) * w) * Math.exp((t0 - t) * d));
const nase = q => { q.moveTo(0, -50); q.bezierCurveTo(65, -53, 94, -22, 91, 10); q.bezierCurveTo(89, 48, 41, 43, 0, 38); q.bezierCurveTo(-41, 43, -89, 48, -91, 10); q.bezierCurveTo(-94, -22, -65, -53, 0, -50); q.closePath(); };

/** Was die Kuh gerade tut; w: Zungenspitze fährt seitlich ums Maul hoch (0..1), rein: sie steckt im Nasenloch */
function lage(s) {
  const t = s.t, da = mix(eo((t - 0.08) / 0.24), back((t - 0.08) / 0.3), 0.7), heim = 1 - smooth((t - ZURUECK) / 0.06), lang = smooth((t - RAUS) / 0.07) * heim, rein = clamp(back((t - REIN + 0.05) / 0.1), 0, 1) * heim;
  const tief = 0.13 * smooth((t - ZURUECK) / 0.1) + 1.65 * smooth((t - WEG) / 0.1) - 0.07 * Math.sin(clamp((t - WEG + 0.07) / 0.07, 0, 1) * Math.PI), bohr = t > REIN && t < ZURUECK + 0.05 ? Math.sin((t - REIN) * 25) * heim : 0;
  return { da, tief, lang, rein, bohr, w: smooth((t - RAUS - 0.04) / 0.16), y: mix(330, HOEHE, da) + tief * 236, kreis: lang * (1 - rein), kau: Math.sin((t - 0.17) * 25) * smooth((t - 0.17) / 0.05) * smooth((RAUS - t) / 0.05),
    offen: smooth((t - RAUS + 0.04) / 0.06) * (1 - smooth((t - SCHLUERF) / 0.05)), weg: clamp((t - SCHLUERF) / 0.13, 0, 1) ** 1.5, voll: smooth((t - SCHLUERF - 0.03) / 0.08) * (1 - smooth((t - SCHLUCK) / 0.05)) };
}

const faden = (c, dick = 4) => { strich(c, dick + 6, INK); strich(c, dick, "#fff"); };
/** Ausgefranstes Loch im vorderen Seitennetz, durch das die Kuh das Netz herauszieht; Mitte 0,0 */
function loch(c, zug) {
  const rand = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * TAU, d = 1 + ZITTER[i] * 0.2; return [Math.cos(a) * 25 * d + zug * 3, Math.sin(a) * 42 * d]; });
  shape(c, poly(rand), "rgba(26,33,66,.72)", null);
  c.beginPath(); rand.forEach(([x, y], i) => { const [u, v] = rand[(i + 1) % 13]; c.moveTo(x, y); c.lineTo(u, v); c.moveTo(x, y); c.quadraticCurveTo(x * 1.2, y * 1.15, x * 1.4 + ZITTER[i + 40] * 7, y * 1.2 + 12); }); faden(c, 3);
}
/** Netz aus dem Loch im Tor, unter den Schuhen über den Rasen in den Mundwinkel; beim Kauen strafft es sich, am Ende
 *  reißt es am Tor ab und wird wie eine Nudel eingesaugt (weg 0..1) */
function netz(c, s, m) {
  if (s.t < 0.06) return;
  const x0 = -56 / s.gr, y0 = -96 / s.gr, x1 = ort(s) + (m.kau * 26 - 40) * GR, y1 = m.y + (92 - m.voll * 5) * GR, n = Math.round((x1 - x0) / 27), zug = Math.max(0, m.kau, m.rein * 0.6), los = Math.min(1, m.weg * 8);
  at(c, x0, y0, 0, 1 / s.gr, () => loch(c, m.kau)); if (m.weg === 1) return;
  const P = u => { const x = mix(x0, x1, u), a = (1 - smooth((x - x0) / 150)) * (1 - los), b = smooth(1 - (x1 - x) / 230), frei = (1 - a) * (1 - b), ende = Math.max(0, 1 - (u - m.weg) * 4) * los; return [x, 47 + (y0 - 47) * a + (y1 - 47) * b - frei * (zug * 12 - Math.sin(x * 0.03 + s.t * 21) * 5 * Math.abs(m.kau)) - ende * (12 + Math.sin(u * 16 - s.t * 60) * 16) * (1 - b)]; };
  // Knoten i der Länge nach, j quer; was am Mundwinkel ankommt, verschwindet
  const Q = (i, j) => { const r = i / n, u = Math.min(1, r + m.weg), [x, y] = P(u), [xa, ya] = P(u - 0.01), l = Math.hypot(x - xa, y - ya) || 1, z = (i * 5 + j) % 165, fransen = i < 2 ? ZITTER[z] * 16 * los : 0, b = (j / 2 - 1) * mix(24, 8, smooth((u - 0.45) / 0.5)) * (1 - 0.3 * zug) * (1 + ZITTER[z] * 0.15); return [x - (y - ya) / l * b + ZITTER[z + 165] * 4 + fransen, y + (x - xa) / l * b + ZITTER[z] * 3 + fransen]; };
  c.beginPath();
  for (let i = 0; i < n * (1 - m.weg); i++) for (let j = i % 2; j < 5; j += 2) for (const d of [-1, 1]) if (j + d >= 0 && j + d < 5) { c.moveTo(...Q(i, j)); c.lineTo(...Q(i + 1, j + d)); }
  faden(c);
}

/** Zunge: aus dem Maul, um den Mundwinkel hoch, mit runder Spitze ins geweitete Nasenloch; m: lang, rein, bohr, w wie in lage */
function zunge(c, m) {
  const [nx, ny] = NASLOCH, { lang, rein, bohr, w } = m, stoss = 15 + bohr * 10, rx = mix(19, 30, rein) * (1 + 0.16 * bohr), ry = mix(14, 25, rein) * (1 + 0.16 * bohr);
  const nasloch = (g = 1) => ell(nx, ny, rx * g, ry * g, 0.4);
  if (rein > 0.2) { shape(c, nasloch(1 + 0.42 * rein), ROSA2, null); at(c, -3, -5, 0, 1, () => shape(c, nasloch(1 + 0.36 * rein), "#ffc9cb", null)); shape(c, nasloch(), LOCH, INK, 6); }
  if (lang < 0.03) return;
  const v = 1 - w, sp = [v * v * 128 + 2 * v * w * 195 + w * w * 92, v * v * 172 + 2 * v * w * 120 + w * w * 34];
  const K = [[2, 126], [mix(60, 88, rein), 172], [mix(mix(96, 146, w), 106 - bohr * 14, rein), mix(mix(166, 142, w), 106, rein)], [mix(sp[0], nx - stoss * 0.72, rein), mix(sp[1], ny - stoss * 0.69, rein)]];
  const n = 36, li = [], re = [], mi = [], glanz = [];
  for (let i = 0; i <= n; i++) {
    const r = Math.sin(i / n * Math.PI / 2), u = r * lang, q = 1 - u, B = [q * q * q, 3 * q * q * u, 3 * q * u * u, u * u * u], D = [-q * q, q * q - 2 * q * u, 2 * q * u - u * u, u * u], sum = (g, a) => g.reduce((z, k, j) => z + k * K[j][a], 0);
    const x = sum(B, 0), y = sum(B, 1), dx = sum(D, 0), dy = sum(D, 1), l = Math.hypot(dx, dy) || 1, b = mix(17, 27, smooth(r / 0.4)) * Math.sqrt(1 - Math.max(0, 1 - r / 0.14) ** 2) * mix(1, 0.68, smooth((r - 0.5) / 0.5)) * Math.sqrt(1 - Math.max(0, (r - 0.8) / 0.2) ** 2);
    li.push([x - dy / l * b, y + dx / l * b]); re.unshift([x + dy / l * b, y - dx / l * b]);
    if (r > 0.2 && r < 0.88) mi.push([x, y]); if (r > 0.42 && r < 0.74) glanz.push([x + dy / l * b * 0.52, y - dx / l * b * 0.52]);
  }
  const p = poly([...li, ...re]), zug = pt => { c.beginPath(); pt.forEach((q, i) => c[i ? "lineTo" : "moveTo"](...q)); };
  // Hinter dem Nasenloch ist nur zu sehen, was im Loch steckt
  const sichtbar = q => { if (rein > 0.2) { nasloch()(q); q.moveTo(nx + 200, ny - 209); q.lineTo(nx + 400, ny + 300); q.lineTo(nx - 300, ny + 300); q.lineTo(nx - 200, ny + 209); q.closePath(); } else q.rect(-400, -400, 800, 800); };
  inside(c, sichtbar, () => { shape(c, p, ZUNGE, INK, 12); shape(c, p, ZUNGE, null); zug(mi); strich(c, 5, ZUNGE2); zug(glanz); strich(c, 7, "#ffa9c0"); });
  if (rein > 0.2) { inside(c, nasloch(), () => { c.beginPath(); c.ellipse(nx, ny, rx, ry, 0.4, 2.7, 5.6); strich(c, 24, "rgba(77,29,56,.6)"); }); c.beginPath(); c.ellipse(nx, ny, rx, ry, 0.4, 2.4, 5.9); strich(c, 6, INK); }
}

/** Geschlossenes Auge: Lid mit kräftigem Bogen; auf 1: Zwinkern, -1: Blinzeln */
const zu = (c, x, y, auf, lid) => { shape(c, ell(x, y, 25, 26), lid, null); c.beginPath(); c.moveTo(x - 23, y + 9 * auf); c.quadraticCurveTo(x, y - 27 * auf, x + 23, y + 9 * auf); strich(c, 9, INK); };

/** Kuhkopf von vorn, 0,0 zwischen den Augen */
function kopf(c, s, m, rasen) {
  const t = s.t, { bohr, rein, offen } = m, stups = Math.max(0, bohr) * rein, zuck = feder(t, 0.42, 34, 10) + feder(t, 0.88, 34, 10);
  for (const f of [-1, 1]) at(c, f * 58, -36, f * (0.12 + 0.3 * m.tief + m.kreis * 0.3 + feder(t, 0.24) * 0.5) + (f > 0 ? zuck * 0.6 : feder(t, REIN) * 0.4) + bohr * 0.1, 1, () => {
    blit(c, layer("kuh-ohr" + f + s.col, f < 0 ? -100 : -12, -40, f < 0 ? 12 : 100, 62, q => {
      shape(q, u => { u.moveTo(0, -18); u.quadraticCurveTo(f * 50, -42, f * 88, 4); u.quadraticCurveTo(f * 46, 38, 0, 20); u.closePath(); }, f < 0 ? FLECK : FELL, INK, 6);
      shape(q, u => { u.moveTo(f * 14, -4); u.quadraticCurveTo(f * 46, -22, f * 68, 4); u.quadraticCurveTo(f * 42, 18, f * 14, 9); u.closePath(); }, ROSA2, null);
      // Ohrmarke in Teamfarbe
      if (f > 0) { shape(q, box(34, 10, 32, 38, 7), s.col, INK, 5); shape(q, ell(50, 19, 4), INK, null); shape(q, box(42, 30, 16, 6, 3), "#fff", null); }
    }, 1.4));
  });
  // Unterkiefer; offen ist der Mundraum dunkel, der Rand darunter bleibt als Lippe stehen
  at(c, m.kau * 34, 100 + Math.abs(m.kau) * 10, m.kau * -0.2, 1, () => {
    const kiefer = q => { const y = 41 + offen * 21; q.moveTo(-62, -20); q.bezierCurveTo(-66, y * 0.75, -40, y, 0, y); q.bezierCurveTo(40, y, 66, y * 0.75, 62, -20); q.closePath(); };
    shape(c, kiefer, SCHATTEN, INK, 6);
    if (offen > 0.05) shape(c, q => { const y = 44 * offen; q.moveTo(-50, -12); q.bezierCurveTo(-52, y * 0.8, -30, y, 0, y); q.bezierCurveTo(30, y, 52, y * 0.8, 50, -12); q.closePath(); }, LOCH, INK, 5);
  });
  c.save(); c.setTransform(rasen); netz(c, s, m); c.restore();   // liegt still, auch wenn der Kopf wippt
  blit(c, layer("kuh-schaedel", -104, -114, 104, 98, q => {
    for (const f of [-1, 1]) { const h = u => { u.moveTo(f * 26, -70); u.quadraticCurveTo(f * 74, -62, f * 88, -104); u.quadraticCurveTo(f * 106, -50, f * 54, -40); u.closePath(); }; shape(q, h, HORN, null); inside(q, h, () => { shape(q, ell(f * 98, -58, 16, 44), "#d9a94f", null); shape(q, ell(f * 88, -102, 14, 17), "#8a6a4a", null); }); shape(q, h, null, INK, 6); }
    const k = u => { u.moveTo(0, -82); u.bezierCurveTo(62, -84, 76, -46, 70, -8); u.bezierCurveTo(66, 26, 52, 44, 52, 90); u.lineTo(-52, 90); u.bezierCurveTo(-52, 44, -66, 26, -70, -8); u.bezierCurveTo(-76, -46, -62, -84, 0, -82); u.closePath(); };
    shape(q, k, FELL, null);
    inside(q, k, () => { shape(q, ell(76, 26, 24, 96, 0.1), SCHATTEN, null); shape(q, u => { u.moveTo(-90, -90); u.lineTo(-18, -90); u.bezierCurveTo(-2, -50, -4, -10, -20, 14); u.bezierCurveTo(-34, 36, -60, 32, -90, 22); u.closePath(); }, FLECK, null); shape(q, ell(66, 42, 24, 16), FLECK, null); shape(q, ell(-58, -44, 7, 26, 0.35), "#6d5a70", null); });
    shape(q, k, null, INK, 6);
    shape(q, poly([[-32, -78], [-38, -54], [-18, -64], [-14, -38], [2, -60], [14, -42], [18, -64], [38, -58], [28, -82], [4, -96]]), "#e8a04c", INK, 5); q.beginPath(); q.moveTo(-14, -78); q.lineTo(-12, -58); q.moveTo(6, -84); q.lineTo(6, -70); strich(q, 5, "#ffc878");
  }, 1.4));
  // Die volle Backe wächst ohne Naht aus dem Gesicht: beim Kauen abwechselnd, nach dem Einsaugen beide
  for (const f of [-1, 1]) { const dick = Math.max(f * m.kau, m.voll * 1.25); if (dick > 0.05) inside(c, box(f > 0 ? 56 : -156, -20, 100, 130, 0), () => shape(c, ell(f * (44 + 34 * dick), 48, 32, 38), f > 0 ? SCHATTEN : FELL, INK, 6)); }
  // Augen: halb zu und leer; mit der Zunge in der Nase groß und auf sie gerichtet, das rechte hüpft beim Stupsen
  const gross = clamp(back((t - REIN) / 0.1), 0, 1.2) * (t > REIN) * (1 - smooth((t - ZURUECK) / 0.05)), blinzel = t > 0.4 && t < 0.47;
  for (const f of [-1, 1]) {
    const hub = f > 0 ? stups : 0, x = f * 38, y = -14 - hub * 9 - gross * 3, r = 22 + gross * 5 + hub * 4, h = r * 1.1, haut = f < 0 ? "#7d6679" : "#f0d3cf", lid = 0.38 - gross * 0.4;
    if (blinzel || (f > 0 && t > ZWINKER)) { zu(c, x, y, blinzel ? -1 : 1, haut); continue; }
    const zx = NASLOCH[0] + bohr * 26 - x, zy = NASLOCH[1] - y, l = Math.hypot(zx, zy), px = x + mix(m.kau * -4, zx / l * 14, gross), py = y + mix(3, zy / l * 14, gross);
    shape(c, ell(x, y, r, h), "#fff", INK, 6); shape(c, ell(px, py, 9 + gross), INK, null); shape(c, ell(px + 3, py - 4, 3.2), "#fff", null);
    if (lid > 0.02) { const ly = y - h + 2 * h * lid, b = Math.sqrt(1 - ((ly - y) / h) ** 2) * r; inside(c, ell(x, y, r - 2, h - 2), () => { c.fillStyle = haut; c.fillRect(x - 40, y - 50, 80, ly - y + 50); }); c.beginPath(); c.moveTo(x - b, ly); c.lineTo(x + b, ly); strich(c, 6, INK); }
  }
  at(c, m.kau * 3, 68 - m.voll * 5, m.kau * 0.03, 1 + 0.05 * feder(t, REIN), () => blit(c, layer("kuh-nase", -100, -60, 100, 54, q => {
    shape(q, nase, ROSA, null); inside(q, nase, () => { shape(q, u => { u.rect(-110, -60, 220, 130); u.ellipse(-4, -20, 100, 53, 0, 0, TAU, true); }, ROSA2, null); shape(q, ell(-44, -34, 24, 8, -0.2), "#ffe3e4", null); }); shape(q, nase, null, INK, 7);
    for (const f of [-1, 1]) shape(q, ell(f * 42, -7, 19, 14, f * 0.5), LOCH, INK, 5);
  }, 1.4)));
  zunge(c, m);
}

/** Kugelrunde Augen, die zur Kuh schauen; z: sie schielen auf die Nase */
const staunen = (c, p, r, d, q, z) => { for (const f of [-1, 1]) { const x = p.x + d * r * 0.14 + f * r * 0.31, y = p.y - r * 0.2, g = r * 0.29 * q, px = x + mix(d * 0.35, -f * 0.5, z) * g, py = y + mix(-0.1, 0.4, z) * g; shape(c, ell(x, y, g, g * 1.15), "#fff", INK, 4); shape(c, ell(px, py, g * 0.42), INK, null); shape(c, ell(px + 2, py - g * 0.2, g * 0.13), "#fff", null); } };
const zurKuh = p => (S ? Math.sign(S.kx - p.x) || 1 : p.dir);
export const react = {
  // staunt und macht es dann mit der eigenen Zunge nach, der Kopf ploppt dabei auf; steht er zu dicht am Schützen oder
  // am Tor, hüpft er samt Schuh darüber, damit man ihn sieht
  nachmachen: (p, r, k, e) => {
    const d = zurKuh(p), z = clamp(back((k - 0.16) / 0.12), 0, 1) * e * (k > 0.16), stups = Math.sin(k * 25) * z;
    const eng = S ? clamp(3.4 - Math.abs(S.pos[0] - S.pos[1]) / r, 0, 1) : 0, rand = S ? Math.max(0, r * 2.5 - abstand(S, p.x)) * S.dir : 0;
    return { dir: d, sc: 1 + (0.45 + 0.25 * feder(k, 0.18)) * z, dx: rand * z, dy: -r * (0.28 + eng * (2 + 0.1 * stups)) * z, feet: eng > 0, rot: d * (0.1 * smooth(k / 0.1) - 0.2 * z) * e + stups * 0.05, face: c => {
      staunen(c, p, r * (1 + 0.12 * z), d, back(k / 0.12), z); if (z < 0.05) return;
      at(c, p.x + d * r * 0.14, p.y, 0, d * r, () => { shape(c, ell(-0.2, 0.62, 0.3, 0.17), LOCH, INK, 0.07); shape(c, ell(-0.13, 0.2, 0.09, 0.07), INK, null); at(c, -0.24, -0.3, 0, 0.0086, () => zunge(c, { lang: z, rein: z, bohr: stups, w: 1 })); }, r);
    } };
  },
  kichern: (p, r, k, e) => ({ dir: zurKuh(p), mood: "happy", rot: Math.sin(k * 28) * 0.07 * e, dy: -Math.abs(Math.sin(k * 14)) * 9 * e }),
};

export default {
  dur: 1.6, still: 1.07, hoch: 420, ball: true, react: { opp: ["nachmachen", 0.68], me: ["kichern", 0.9] },
  start(s) {
    S = s;
    const platz = s.pos.map(p => abstand(s, p)), eng = x => platz.reduce((n, p) => n + Math.max(0, BREIT * s.ende + 85 - Math.abs(p - x * s.ende)) * 4, 0) + Math.abs(x - 620) * 0.15;
    s.X = 215; for (let x = 215; x <= 960; x += 15) if (eng(x) < eng(s.X)) s.X = x;
    s.kx = (s.dir > 0 ? GOAL_W : W - GOAL_W) + s.dir * s.X * s.ende;
  },
  front(c, s, a) {
    const t = s.t, m = lage(s); if (m.da < 0.02) return;
    einmal(s, "plopp", REIN, () => a.shake(7));
    const stauch = 0.07 * feder(t, 0.2) + 0.07 * feder(t, REIN) - 0.05 * feder(t, ZURUECK) + 0.06 * feder(t, HUETCHEN) + 0.05 * m.voll + 0.02 * m.kau;
    alsGanzes(c, s, c => feld(c, s, () => {
      const rasen = c.getTransform();
      at(c, ort(s), m.y, 0.05 * Math.cos(m.w * 1.5) * m.kreis + 0.045 * m.bohr + 0.025 * m.kau + 0.05 * feder(t, SCHLUERF) + (1 - Math.min(1, m.da)) * 0.25, GR * (1 + stauch), () => {
        const hals = q => { q.moveTo(-56, 40); q.quadraticCurveTo(-92, 120, -112, 270); q.lineTo(112, 270); q.quadraticCurveTo(92, 120, 56, 40); q.closePath(); };
        shape(c, hals, FELL, null); inside(c, hals, () => { shape(c, ell(96, 180, 40, 120), SCHATTEN, null); shape(c, ell(-88, 210, 46, 40), FLECK, null); }); shape(c, hals, null, INK, 6);
        const schal = q => { q.moveTo(-84, 112); q.quadraticCurveTo(0, 176, 84, 112); }; rohr(c, schal, 26, s.col); c.save(); c.lineCap = "butt"; c.setLineDash([12, 24]); c.beginPath(); schal(c); strich(c, 26, "#fff4dc"); c.restore();
        kopf(c, s, m, rasen);
        if (t < ZURUECK) hornball(c, s, m); else platt(c, s);
      }, GR * (1 - stauch));
    }));
  },
};
/** Beim Ein- und Ausblenden („weniger Bewegung“) kurz und als ein Bild, sonst schienen die Teile der Kuh durcheinander */
function alsGanzes(c, s, malen) {
  const deck = Math.min(1, s.deck * 2.5); c.globalAlpha = 1; if (deck === 1) return malen(c);
  const { width, height } = c.canvas, cv = s.folie ||= Object.assign(document.createElement("canvas"), { width, height }), g = cv.getContext("2d");
  g.resetTransform(); g.clearRect(0, 0, width, height); g.setTransform(c.getTransform()); malen(g);
  c.save(); c.resetTransform(); c.globalAlpha = deck; c.drawImage(cv, 0, 0); c.restore();
}
/** Aufgespießter Ball: das Horn geht unten hinein, die Spitze schaut aus dem gezackten Riss */
function hornball(c, s, m) {
  at(c, ...HORNBALL, 0.12 * m.kau + 0.06 * m.bohr, 1, () => {
    shape(c, ell(0, 0, 33), INK, null); drawBall(c, s.skin, 0, 0, 30, 0.5);
    shape(c, poly([[-19, -14], [-9, -19], [-6, -27], [2, -20], [12, -24], [11, -15], [19, -8], [7, -6], [-1, 0], [-6, -8]]), LOCH, INK, 3);
    shape(c, q => { q.moveTo(-7, -9); q.quadraticCurveTo(3, -20, 2, -36); q.quadraticCurveTo(17, -24, 9, -8); q.closePath(); }, HORN, INK, 5);
  });
}
/** Der Ball hüpft vom Horn, verliert in Wölkchen seine Luft und landet als eingedellte Mütze zwischen den Hörnern */
function platt(c, s) {
  const f = clamp((s.t - ZURUECK) / (HUETCHEN - ZURUECK), 0, 1), k = smooth((f - 0.15) / 0.75), bahn = v => [mix(HORNBALL[0], 0, v) + Math.sin(v * Math.PI) * 26, mix(HORNBALL[1], -70, v) - Math.sin(v * Math.PI) * 14];
  for (const v of [0.1, 0.32, 0.54, 0.76]) { // Luftwölkchen am Weg
    const j = (f - v) * 1.6 + Math.max(0, s.t - HUETCHEN) * 5; if (j <= 0 || j >= 1) continue;
    const [x, y] = bahn(v), g = 13 * Math.sin(Math.sqrt(j) * Math.PI);
    at(c, x + 26 + j * 26, y + 4 - j * 8, 0, g / 10, () => { const wolke = q => { for (const [a, b, r] of [[-9, 2, 8], [0, -4, 10], [10, 2, 7]]) { q.moveTo(a + r, b); q.arc(a, b, r, 0, TAU); } }; shape(c, wolke, null, INK, 7); shape(c, wolke, "#fff", null); });
  }
  const b = mix(30, 52, k), h = mix(30, 38, k), u = mix(30, 10, k), delle = 17 * k;
  const haut = q => { q.moveTo(-b, 0); q.bezierCurveTo(-b, -h * 0.6, -b * 0.6, -h, -b * 0.3, -h); q.quadraticCurveTo(-b * 0.02, -h, b * 0.12, delle - h); q.quadraticCurveTo(b * 0.3, -h * 1.02, b * 0.5, -h * 0.86); q.bezierCurveTo(b * 0.8, -h * 0.7, b, -h * 0.4, b, 0); q.bezierCurveTo(b, u * 0.6, b * 0.55, u, 0, u); q.bezierCurveTo(-b * 0.55, u, -b, u * 0.6, -b, 0); q.closePath(); };
  at(c, ...bahn(f), Math.sin(f * 9) * 0.5 * (1 - f) + 0.12 * k, 1 + 0.18 * feder(s.t, HUETCHEN), () => {
    inside(c, haut, () => { at(c, 0, 0, 0, b / 29, () => drawBall(c, s.skin, 0, 0, 31, 0.5), h / 29); shape(c, ell(b * 0.14, -h * 0.95, 24 * k, 19 * k), "rgba(40,30,70,.35)", null); });
    shape(c, haut, null, INK, 6);
  }, 1 - 0.18 * feder(s.t, HUETCHEN));
}

export const ton = ({ osc, noise }) => {
  osc("sawtooth", 150, 118, 0.38, 0.24, 0.12); osc("triangle", 300, 236, 0.36, 0.16, 0.12);   // Muh
  for (const t of [0.22, 0.35, 0.48]) noise(0.07, 0.25, "bandpass", 900, 1.5, t, 500);   // Kauen
  noise(0.2, 0.28, "bandpass", 700, 2, 0.54, 2200); osc("sine", 260, 720, 0.2, 0.16, 0.55);   // Schlecken
  osc("sine", 190, 860, 0.09, 0.5, 0.74);   // Plopp ins Nasenloch
  for (const t of [0.82, 1.03]) osc("triangle", 210, 290, 0.09, 0.2, t);   // Bohren
  noise(0.14, 0.32, "bandpass", 500, 3, 1.1, 2600); osc("square", 1500, 480, 0.18, 0.05, 1.1);   // Netz einschlürfen, der Ball pfeift
  osc("sine", 320, 90, 0.1, 0.45, 1.25); noise(0.09, 0.3, "lowpass", 500, 1, 1.29, 160);   // Schluck, die Mütze sitzt
};
