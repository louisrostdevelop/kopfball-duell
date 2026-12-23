// Einkaufswagen-Express: Der Schütze schiebt den Gegner im Einkaufswagen übers Feld, Vollbremsung, der Einkauf landet
// Stück für Stück als wackliger Turm auf dem Kopf des Gegners. Dann entrollt der Schütze den Kassenbon: macht 9,99
import { COL, GOAL_W, INK, TAU, W, at, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, lin, mix, poly, rohr, shade, shape, smooth, strich } from "/skizzen/h.js";

const PLUMPS = 0.22, LOS = 0.28, BREMSE = 0.52, FALL = 0.64, RUMS = 0.7, BON = 0.93, LACHT = 1.04, ROLLO = 1.3, ABSPRUNG = 1.36, HEIM = 1.4, DUR = 1.6;
const PARK = 790;                // Halt in Weltmaß: dort ist im Schriftband die Lücke zwischen Kopf und „TOR“, der Turm steht frei
const VORN = 78, HINTEN = -64;   // Räder, um die der Wagen kippt

// ---------- Einkauf: Mitte 0,0; h Höhe im Turm, um Umriss (für den weißen Rand), mal Zeichnung ----------
const WARE = {
  melone: { h: 42, um: ell(0, 0, 44, 29), mal(q, um) {
    shape(q, um, "#3cbf50", null);
    inside(q, um, () => { q.beginPath(); for (const y of [-30, -12, 12, 30]) { q.moveTo(-46, y * 0.3); for (let k = 1; k <= 8; k++) q.lineTo(-46 + k * 11.5, y * (0.3 + 0.75 * Math.sin(k / 8 * Math.PI)) + (k % 2 ? 4 : -3)); } strich(q, 6, "#187a33"); q.fillStyle = "rgba(0,20,40,.2)"; q.beginPath(); q.ellipse(0, 34, 50, 20, 0, 0, TAU); q.fill(); q.beginPath(); q.ellipse(-4, -2, 34, 20, 0, 3.5, 4.5); strich(q, 6, "rgba(255,255,255,.8)"); });
  } },
  kaese: { h: 32, um: poly([[-48, 20], [-48, -2], [36, -21], [48, -2], [48, 20]]), mal(q, um) {
    shape(q, um, "#ffcf3f", null); q.fillStyle = "#ffe588"; q.beginPath(); poly([[-48, -2], [36, -21], [48, -2]])(q); q.fill();
    q.beginPath(); q.moveTo(-48, -2); q.lineTo(48, -2); strich(q, 4, INK);
    for (const [x, y, r] of [[-26, 9, 6], [5, 10, 7.5], [32, 7, 5], [20, -11, 4]]) shape(q, ell(x, y, r, r * 0.8), "#dd8f12", null);
  } },
  brot: { um: box(-17, -74, 34, 148, 17), mal(q, um) { shape(q, um, "#e6a24c", null); q.beginPath(); for (const y of [-50, -24, 2, 28]) { q.moveTo(-8, y + 9); q.lineTo(9, y - 4); } strich(q, 7, "#ffe2a8"); } },
};
const RAND = 7;   // weißer Rand wie bei den Köpfen, damit der Turm vor der bunten Tribüne steht
const ware = (c, n, x, y, rot = 0, sc = 1, sy = sc) => at(c, x, y, rot, sc, () => blit(c, layer("ek-" + n, -62, -86, 62, 86, q => {
  const { um, mal } = WARE[n]; shape(q, um, null, "#fff", 5 + RAND * 2); mal(q, um); shape(q, um, null, INK, 5);
})), sy);
const ball = (c, s, x, y, rot, sc = 1, sy = sc) => at(c, x, y, 0, sc, () => { shape(c, ell(0, 0, 32), "#fff", null); drawBall(c, s.skin, 0, 0, 27, rot); }, sy);

// ---------- Wagen von der Seite, fährt nach +x; 0,0 = Boden ----------
const korb = q => { q.moveTo(-108, -96); q.lineTo(126, -84); q.lineTo(102, -34); q.lineTo(-82, -34); q.closePath(); };
const wagenHinten = c => shape(c, korb, "#26315f", INK, 9);
function wagenVorn(c, s, dreh, eier) {
  blit(c, layer("ek-vorn" + s.col, -185, -160, 145, 0, q => {
    rohr(q, u => { u.moveTo(-84, -36); u.lineTo(-72, -22); u.lineTo(94, -22); u.moveTo(-106, -96); u.lineTo(-134, -132); }, 10, "#aeb9d2");
    inside(q, korb, () => { q.beginPath(); for (let x = -94; x < 135; x += 32) { q.moveTo(x, -110); q.lineTo(x * 0.8 + 2, -30); } q.moveTo(-120, -66); q.lineTo(135, -58); strich(q, 10, INK); strich(q, 5, lin(q, -90, -34, [[0, "#fff"], [1, "#a9b6d6"]])); });
    shape(q, korb, null, INK, 15); shape(q, korb, null, lin(q, -90, -34, [[0, "#f4f7fd"], [1, "#a4b0cd"]]), 7);
    for (const [von, bis] of [[[-108, -96], [126, -84]], [[-126, -129], [-162, -140]]]) { q.beginPath(); q.moveTo(...von); q.lineTo(...bis); strich(q, 25, INK); strich(q, 16, shade(s.col, -0.25)); q.translate(0, -3); strich(q, 9, s.col); q.translate(0, 3); }
    q.beginPath(); q.moveTo(-100, -101); q.lineTo(30, -94); q.moveTo(-134, -136); q.lineTo(-156, -143); strich(q, 4, "rgba(255,255,255,.75)");
  }));
  for (const [x, e] of [[HINTEN, 0], [VORN, eier]]) at(c, x + e * 9, -16, e * 0.45, 1, () => {
    shape(c, poly([[-10, -15], [10, -15], [5, 4], [-5, 4]]), "#8fa0c4", INK, 4); c.scale(1 - Math.abs(e) * 0.25, 1);
    shape(c, ell(0, 0, 17), "#3a4568", INK, 5); shape(c, ell(0, 0, 7), "#fff", INK, 3); c.rotate(dreh); c.beginPath(); c.moveTo(10, 0); c.lineTo(13, 0); strich(c, 4, "#9fb0d8");
  });
}

// ---------- Kassenbon: hängt an 0,0 herab und rollt sich nach unten aus ----------
const BON_LANG = 212, BON_HALB = 50;
const STRICHE = [[-36, 7], [-24, 4], [-15, 8], [-3, 4], [6, 9], [18, 5], [27, 4], [36, 7]];
const bonBild = dir => layer("ek-bon" + dir, -60, -10, 60, BON_LANG + 10, q => {
  shape(q, box(-BON_HALB, 0, BON_HALB * 2, BON_LANG, 3), "#fff", INK, 6);
  q.save(); q.lineCap = "butt"; q.beginPath(); for (const [y, x] of [[116, 8], [132, -6]]) { q.moveTo(-36, y); q.lineTo(x, y); q.moveTo(20, y); q.lineTo(36, y); } strich(q, 7, "#8c98b8");
  for (const [x, w] of STRICHE) { q.beginPath(); q.moveTo(x, 146); q.lineTo(x, 184); strich(q, w, INK); } q.restore();
  shape(q, box(-BON_HALB, 34, BON_HALB * 2, 66, 0), "#ffd23f", INK, 5);
  q.scale(dir, 1); q.font = "45px 'Lilita One', sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = INK; q.fillText("9,99", 0, 69);
});
function kassenbon(c, x, y, rot, lang, dir) {
  at(c, x, y, rot, 1, () => {
    c.save(); c.beginPath(); c.rect(-60, -10, 120, lang + 10); c.clip(); blit(c, bonBild(dir)); c.restore();
    const r = mix(20, 13, lang / BON_LANG);
    shape(c, box(-BON_HALB - 5, lang - r, BON_HALB * 2 + 10, r * 2, r), "#e3e9f6", INK, 5); shape(c, ell(BON_HALB + 5 - r, lang, r * 0.45), "#aab6d2", INK, 3);
  });
}

// ---------- Figuren ----------
const schuh = (c, x, y, rot, col, richt = 1) => at(c, x, y, rot, richt, () => {
  shape(c, q => { q.moveTo(-22, 0); q.lineTo(-22, -20); q.quadraticCurveTo(-10, -26, 2, -20); q.quadraticCurveTo(12, -12, 26, -10); q.quadraticCurveTo(34, -6, 32, 0); q.closePath(); }, col, INK, 5);
  shape(c, box(-24, -5, 58, 9, 4), "#fff", INK, 4);
}, 1);
const faust = (c, x, y) => shape(c, ell(x, y, 18), "#fff", INK, 5);
const arm = (c, x0, y0, x1, y1, col) => { rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 8, x1, y1); }, 23, col); faust(c, x1, y1); };
/** Schuhsohle von vorn, Ferse bei 0,0 */
const sohle = (c, x, y, rot, col) => at(c, x, y, rot, 1, () => {
  shape(c, q => { q.moveTo(-13, 0); q.bezierCurveTo(-18, -26, -30, -40, -24, -60); q.bezierCurveTo(-18, -80, 18, -80, 24, -60); q.bezierCurveTo(30, -40, 18, -26, 13, 0); q.quadraticCurveTo(0, 8, -13, 0); }, col, INK, 5);
  shape(c, q => { q.moveTo(-6, -6); q.bezierCurveTo(-9, -26, -20, -42, -15, -57); q.bezierCurveTo(-10, -69, 10, -69, 15, -57); q.bezierCurveTo(20, -42, 9, -26, 6, -6); q.closePath(); }, "#fff", null);
  c.beginPath(); for (const [h, b] of [[-56, 8], [-44, 9], [-14, 2]]) { c.moveTo(-b, h); c.lineTo(b, h); } strich(c, 5, "#8c98b8");
});
/** Schreckaugen dort, wo drawHead die Augen hat */
const schreck = (c, r, k) => { for (const f of [-1, 1]) { const x = r * (0.14 + f * 0.3), g = r * 0.29 * k; shape(c, ell(x, -r * 0.06, g, g * 1.15), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(x + g * 0.2, -r * 0.04, g * 0.3, 0, TAU); c.fill(); } };

/** Figur im Sprung: Kopf, zwei nachgezogene Schuhe, Tempolinien gegen die Flugrichtung (Winkel weg) */
function springer(c, id, f, farbe, t) {
  if (f.tempo) at(c, f.x, f.y, f.weg, 1, () => { c.beginPath(); for (const [o, von, bis] of [[-34, 84, 150], [0, 96, 190], [34, 84, 140]]) { c.moveTo(-von, o); c.lineTo(-mix(von, bis, f.tempo), o); } strich(c, 9, "#fff"); });
  at(c, f.x, f.y, f.rot, f.r / 54, () => {
    for (const o of [-1, 1]) schuh(c, o * 22 - f.richt * 10, 66 + o * 5, 0.35 * f.richt, farbe, f.richt);
    drawHead(c, id, 0, 0, 54, { dir: f.richt, mood: "happy", look: 0, t });
  });
}

/** Schatten mit festem Kern, damit alles klar auf dem Boden steht; hoch 0..1 = abgehoben */
const schatten = (c, x, breite, hoch = 0) => { for (const [b, a] of [[1, 0.26], [0.72, 0.34]]) { c.fillStyle = `rgba(0,0,24,${a * (1 - hoch * 0.6)})`; c.beginPath(); c.ellipse(x, 2, breite * b * (1 - hoch * 0.35), 13 * b, 0, 0, TAU); c.fill(); } };
/** Staubwolke als Aufkleber */
const wolke = (c, x, y, r) => {
  const form = q => { for (const [dx, dy, g] of [[-0.75, 0.2, 0.62], [0.8, 0.25, 0.55], [0, -0.15, 0.85]]) { q.moveTo(x + (dx + g) * r, y + dy * r); q.arc(x + dx * r, y + dy * r, g * r, 0, TAU); } };
  c.beginPath(); form(c); strich(c, 9, INK); c.fillStyle = "#fff"; c.fill();
  inside(c, form, () => { c.fillStyle = "#c9d6ee"; c.fillRect(x - r * 2, y + r * 0.35, r * 4, r); });
};

/** Die echte Figur ruht, solange sie hier mitspielt */
const fort = ab => (p, r, k) => (k < ABSPRUNG + 0.2 - ab ? { dy: 5000, feet: true } : null);
const REIN = { gegner: 0.05, schuetze: 0.07 };
export const react = { ekGegner: fort(REIN.gegner), ekSchuetze: fort(REIN.schuetze) };

export const ton = ({ osc, noise }) => {
  osc("sine", 190, 70, 0.14, 0.4, PLUMPS); noise(0.08, 0.25, "bandpass", 2600, 1.5, PLUMPS);
  for (let i = 0; i < 5; i++) noise(0.03, 0.22, "highpass", i % 2 ? 2400 : 3300, 1.2, LOS + i * 0.046);
  osc("triangle", 1900, 1250, 0.17, 0.13, BREMSE); noise(0.2, 0.3, "bandpass", 2300, 2, BREMSE, 900);
  osc("sine", 150, 45, 0.2, 0.6, RUMS); noise(0.12, 0.35, "lowpass", 1100, 1, RUMS, 220);
  TURM.forEach(({ da }, i) => osc("sine", 300 * 1.3 ** i, 520 * 1.3 ** i, 0.08, 0.32, da));
  noise(0.1, 0.3, "bandpass", 1500, 2, BON, 4200); [1046, 1568].forEach((f, i) => osc("triangle", f, f, 0.24, 0.2, BON + 0.1 + i * 0.06));
  noise(0.07, 0.2, "bandpass", 4200, 2, ROLLO, 1500);
};

// Turm von unten nach oben: Platz im Korb, Abflug, Landezeit, Scheitel des Bogens
const TURM = [
  { n: "melone", x: 62, y: -92, los: BREMSE, da: 0.75, spitze: 190, hoch: -375 },
  { n: "kaese", x: 50, y: -56, los: BREMSE + 0.07, da: 0.83, spitze: 230, hoch: -375 },
  { n: "ball", x: 62, y: -138, los: BREMSE + 0.13, da: 0.91, spitze: 270, hoch: -390 },
];
// Staub: Zeit, Ort neben dem Wagen, Größe, Drift
const STAUB = [
  [PLUMPS, -130, 24, -60], [PLUMPS, 130, 22, 60], ...Array.from({ length: 4 }, (_, k) => [LOS + 0.03 + k * 0.05, -205, 20 + k % 2 * 7, -50]),
  [BREMSE + 0.02, 130, 30, 80], [RUMS, -125, 27, -50], [RUMS, 135, 30, 60], [HEIM + 0.04, -120, 26, -40],
];
/** Weg des Wagens bis zum Halt bei halt; sein Alleingang am Schluss */
const fahrt = (t, halt) => mix(-160, 200, eo(t / 0.2)) - 24 * Math.sin(clamp((t - 0.22) / 0.1, 0, 1) * Math.PI) + (halt - 250) * clamp((t - LOS) / (BREMSE - LOS), 0, 1) ** 1.6 + 50 * eo((t - BREMSE) / 0.12);
const allein = t => 1150 * clamp((t - HEIM) / (DUR - HEIM), 0, 1) ** 1.8;
const feder = (k, zaeh, takt) => (k > 0 ? Math.exp(-k * zaeh) * Math.cos(k * takt) : 0);

export default {
  dur: DUR, still: 1.2, hoch: 362, ball: true, react: { opp: ["ekGegner", REIN.gegner], me: ["ekSchuetze", REIN.schuetze] },
  start(s, a) { a.shake(8); },
  front(c, s, a) {
    const t = s.t, lebt = a.calm ? 0 : 1, f = clamp((t - LOS) / (BREMSE - LOS), 0, 1), faehrt = t < BREMSE, halt = PARK / s.ende, z = mix(0.84, 1, smooth(f)), x = fahrt(t, halt), roll = allein(t);
    const wank = a.calm ? 0.07 : smooth((t - RUMS) / 0.1) * Math.sin((t - 0.8) * 17) * 0.1;
    const hang = eo((t - BREMSE) / 0.08) * (1 - clamp((t - FALL) / (RUMS - FALL), 0, 1) ** 2), nach = t - RUMS;
    const kipp = 0.42 * hang - 0.05 * f * faehrt - lebt * (nach > 0 ? Math.exp(-nach * 14) * Math.sin(nach * 34) * 0.13 : 0) - 0.22 * Math.sin(clamp((t - HEIM) / 0.16, 0, 1) * Math.PI);
    const ruck = faehrt ? Math.abs(Math.sin(t * 36)) * 6 * f ** 0.3 : 0, gross = Math.max(0.01, back(t / 0.18)), staucht = lebt * (0.22 * feder(t - PLUMPS, 17, 38) + 0.14 * feder(nach, 17, 38));
    einmal(s, "plumps", PLUMPS, () => { a.shake(9); });
    einmal(s, "quietscht", BREMSE, () => { a.shake(20); });
    einmal(s, "rums", RUMS, () => { a.shake(15); });

    // Ab hier Wagen-Koordinaten: 0,0 = Boden unter dem Wagen
    const achse = kipp < 0 ? HINTEN : VORN, co = Math.cos(kipp), si = Math.sin(kipp), dreh = (px, py) => ({ x: achse + (px - achse) * co - py * si, y: (px - achse) * si + py * co - ruck });
    /** Sprung von Spieler i an seinen Platz im Bild und am Ende zurück; da = angekommen */
    const hopp = (i, t0, d, bogen, huepft, ziel) => {
      const m = s.gr * z, x0 = ((s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr - x) / z, rein = clamp((t - t0) / d, 0, 1), raus = clamp((t - ABSPRUNG) / 0.2, 0, 1), k = rein * (1 - smooth(raus ** 0.75));
      const richt = Math.sign(ziel.x - x0) * (raus ? -1 : 1) || 1, steigt = raus ? 0 : -Math.cos(rein * Math.PI) * bogen * Math.PI, schnell = Math.sin((raus || rein) * Math.PI);
      return {
        x: mix(x0, ziel.x, k), y: mix(-66 / m, ziel.y, k) - Math.sin(rein * Math.PI) * bogen - Math.sin(raus ** 0.7 * Math.PI) * huepft, r: mix(48 / m, ziel.r, k), da: rein === 1 && !raus,
        rot: richt * 0.3 * schnell, richt, weg: Math.atan2(steigt + (ziel.y + 66) * (raus ? 0 : 1), Math.abs(ziel.x - x0) * richt), tempo: raus ? 0 : schnell * clamp(Math.abs(ziel.x - x0) / 400, 0, 1) * lebt,
      };
    };
    const platsch = lebt * TURM.reduce((n, w) => n + (t > w.da ? Math.exp(-(t - w.da) * 24) : 0), 0), farbe = [COL.p1, COL.p2][1 - s.i], lauf = t * 27;
    const zeigt = back((t - BON) / 0.12), holt = Math.sin(clamp((t - BON + 0.09) / 0.12, 0, 1) * Math.PI), lang = BON_LANG * back((t - BON - 0.03) / 0.12) * (1 - smooth((t - ROLLO) / 0.07)), wippt = lebt * zeigt * Math.sin((t - BON) * 24) * 6;
    const griff = dreh(-148, -137);
    const geg = hopp(1 - s.i, REIN.gegner, PLUMPS - REIN.gegner, 90, 20, { ...dreh(0, -134 + platsch * 8 + staucht * 90), r: 54 });
    const sch = hopp(s.i, REIN.schuetze, 0.2, 150, 60, { x: mix(griff.x - 76, griff.x - 96, hang) - zeigt * 52, y: mix(-82 - faehrt * Math.abs(Math.sin(lauf)) * 9, griff.y + 8, hang) + holt * 14 + wippt, r: 54 });
    const hand = o => ({ x: mix(griff.x + o * 10 - 4, sch.x + (o < 0 ? -134 : 84), zeigt), y: mix(griff.y + 4 + holt * 20, o < 0 ? -232 + wippt * 0.6 : sch.y - 62 - wippt, zeigt) });

    feld(c, s, () => {
      c.translate(x, 0); c.scale(z, z);
      const imWagen = fn => { c.save(); c.translate(roll + achse, -ruck); c.rotate(kipp); c.scale(gross * (1 + staucht * 0.6), gross * (1 - staucht)); c.translate(-achse, 0); fn(); c.restore(); };
      schatten(c, roll + hang * 50, mix(140, 100, hang) * gross); schatten(c, sch.x, 62, clamp((-82 - sch.y) / 120, 0, 1)); if (!geg.da) schatten(c, geg.x, 56, 0.4);
      if (lang > 1) schatten(c, hand(-1).x, 62 * lang / BON_LANG);
      if (lebt) for (const [t0, ort, r, drift] of STAUB) { const k = (t - t0) / 0.32; if (k > 0.06 && k < 0.8) wolke(c, (fahrt(t0, halt) - x) / z + allein(t0) + ort + drift * eo(k), -r * 0.7 - 22 * k, r * Math.sin(k ** 0.5 * Math.PI)); }
      if (f > 0.15 && faehrt && lebt) { c.beginPath(); for (const [y, l] of [[-140, 170], [-96, 120], [-52, 200]]) { c.moveTo(-330, y); c.lineTo(-330 - l * f, y); } strich(c, 8, "rgba(255,255,255,.85)"); }

      imWagen(() => { wagenHinten(c); ware(c, "brot", -74, -124, -0.36); });

      // Einkauf: hüpft im Korb, fliegt beim Bremsen im Bogen auf den Kopf. Springt der Gegner heraus, hängt der Turm kurz in der
      // Luft und plumpst dann in den Wagen; nur der Ball verpasst ihn und hüpft hinterher
      const einkauf = vorn => {
        const kopf = dreh(0, -134 + platsch * 8); let oben = kopf.y - 54 * (1 - platsch * 0.1) + 9;
        TURM.forEach(({ n, x: kx, y: ky, los, da, spitze, hoch }, k) => {
          const h = n === "ball" ? 54 : WARE[n].h, zy = oben - h / 2 + 4, zx = kopf.x + (k % 2 ? 7 : -3) + (kopf.y - zy) * wank * (0.8 + k * 0.2); oben -= h - 6;
          const faellt = clamp((t - ABSPRUNG - 0.04 - k * 0.025) / 0.08, 0, 1) ** 2, hinterher = n === "ball";
          if (vorn !== (t > los && (faellt < 0.6 || hinterher))) return;
          const q = clamp((t - los) / (da - los), 0, 1), bogen = (von, oben, nach) => (1 - q) ** 2 * von + 2 * q * (1 - q) * oben + q * q * nach;
          const ab = dreh(kx, ky - faehrt * Math.abs(Math.sin(t * 15 + k * 2)) * 12 * f), st = t > da ? Math.exp(-(t - da) * 18) * 0.28 : 0, sc = gross * back((t - 0.04) / 0.16);
          const unten = hinterher ? { x: roll * 0.72 - 40, y: -30 - Math.abs(Math.sin((t - ABSPRUNG - 0.17) * 26)) * 70 * (faellt === 1) } : { x: roll + kx * 0.6, y: -78 };
          const wx = mix(bogen(ab.x, spitze, zx), unten.x, faellt), wy = mix(bogen(ab.y, hoch, zy), unten.y, faellt), rot = q < 1 ? -Math.sin(q * Math.PI) * 0.9 : wank * (1 + k * 0.4) + hinterher * faellt * (t - ABSPRUNG) * 30;
          if (sc < 0.02) return;
          if (hinterher) ball(c, s, wx, wy, rot, sc * (1 + st), sc * (1 - st)); else ware(c, n, wx, wy, rot, sc * (1 + st), sc * (1 - st));
        });
      };
      einkauf(false);

      // Gegner: hält sich fest, reißt beim Bremsen die Arme hoch, balanciert und lacht über den Preis
      if (geg.da) {
        const auf = eo((t - BREMSE) / 0.08);
        if (!faehrt) for (const o of [-1, 1]) arm(c, geg.x + o * 46, geg.y + 20, geg.x + mix(o * 64, o < 0 ? -98 : 80, auf), geg.y + mix(20, o < 0 ? -48 : -66, auf) + o * wank * 190, farbe);
        at(c, geg.x, geg.y, kipp * 0.35 - wank * 0.7, 1 + platsch * 0.06, () => {
          drawHead(c, s.gegner, 0, 0, 54, { dir: 1, mood: t > LACHT ? "happy" : "", look: t > RUMS ? -1.45 : 0, t });
          const k = back((t - BREMSE) / 0.08) * (1 - smooth((t - RUMS) / 0.06)); if (k > 0.05) schreck(c, 54, k);
        }, 1 - platsch * 0.1);
      } else if (t <= ABSPRUNG) springer(c, s.gegner, geg, farbe, t);
      imWagen(() => {
        // Beine liegen im Korb, die Sohlen schauen über den Rand
        if (geg.da) rohr(c, q => { q.moveTo(20, -56); q.quadraticCurveTo(84, -44, 106, -84); }, 24, farbe);
        wagenVorn(c, s, (x + roll) / 17, faehrt ? Math.sin(t * 44) : roll ? Math.sin(t * 60) : 0);
        if (geg.da && faehrt) for (const o of [-54, 42]) faust(c, o, -96 - ruck * 0.5);
        if (geg.da) for (const o of [0, 1]) sohle(c, 88 + o * 34, -84, -0.12 + o * 0.42 + Math.sin(t * 20 + o * 2.4) * lebt * (faehrt ? 0.06 : 0.13), farbe);
      });
      einkauf(true);
      if (t > ABSPRUNG && !geg.da) springer(c, s.gegner, geg, farbe, t);

      // Schütze: rennt am Griff, hängt beim Bremsen in der Luft, staunt über den Turm und lässt den Kassenbon aufschnappen
      if (sch.da) {
        const neigt = hang * 1.1, staunt = t > FALL && t < BON;
        for (const o of [-1, 1]) {
          const schritt = lauf + (o > 0 ? Math.PI : 0), tritt = 62 + hang * lebt * Math.sin(t * 40 + o * 1.6) * 7;
          const steht = faehrt ? [Math.sin(schritt) * 40, -3 - Math.max(0, Math.cos(schritt)) * 24] : [o * 25, -3];
          schuh(c, sch.x + mix(steht[0], o * 19 * Math.cos(neigt) - tritt * Math.sin(neigt), hang), mix(steht[1], sch.y + o * 19 * Math.sin(neigt) + tritt * Math.cos(neigt), hang), neigt, s.col);
        }
        for (const o of [-1, 1]) { const p = hand(o); arm(c, sch.x + o * 42, sch.y + 8, p.x, p.y, s.col); }
        const h = hand(-1); if (lang > 1) kassenbon(c, h.x, h.y - 8, lebt * 0.16 * feder(t - BON - 0.1, 7, 20), lang, s.dir);
        at(c, sch.x, sch.y, 0.12 * faehrt + hang * 0.45 - staunt * 0.14 * (1 - hang) + wippt * 0.012, 1 + holt * 0.08, () => drawHead(c, s.ch, 0, 0, 54, { dir: 1, mood: staunt ? "" : "happy", look: staunt ? -0.75 : 0, t }), 1 - holt * 0.1);
        for (const o of [-1, 1]) { const p = hand(o); faust(c, p.x, p.y); }
      } else springer(c, s.ch, sch, s.col, t);
    });
  },
};
