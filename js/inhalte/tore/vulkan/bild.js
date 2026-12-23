// Vulkan: hat den Ball als Korken im Krater, hält die Luft an, bläht sich in drei Stufen knallrot auf … Stille … PLOPP! Der
// Ball fliegt als Feuerkugel dem Gegner auf den Kopf. Der steht verrußt da, der Vulkan pafft zufrieden einen Rauchring.
import {
  aus, back, bei, blit, clamp, COL, drawBall, einmal, ell, ENDE, eo, feld, glow, G, GOAL_W, HR, INK, inside, layer, mix, poly, rand, rng, shape, smooth, star, strich, TAU, W, welt,
} from "../../zeichnen.js";

const L = 5;   // Kontur
const H = -222;   // Höhe des Kraters

// ---------- Zeitplan ----------
const OBEN = 0.17, STUFEN = [0.2, 0.32, 0.44], STILLE = 0.54, PLOPP = 0.63, LANDET = 0.92, HOLT_LUFT = 1.02,
  PAFFT = 1.12, HUSTET = 1.22, SINKT = 1.27, ZERFAELLT = 1.38, WEG = 1.42;

// ---------- Lava ----------
/** Dunkel nach hell: viel heißer Kern, damit sie sich vom Band in Teamfarbe abhebt und auch in Blau nicht nach Wasser aussieht */
const lava = s => (s.i ? ["#3a4dff", "#35d6ff", "#fffdea"] : ["#f0381a", "#ffc52b", "#fffbdc"]);
/** Fallbeschleunigung, Dauer des Ausbruchs */
const SCHWER = 14000, SPRUDEL = 0.335;
/** Uhr des Ausbruchs: schießt los und ist gleich breit aufgefächert */
const ausbruchszeit = t => t - PLOPP + 0.045 * eo((t - PLOPP) / 0.12);
/** Vorauseilende Tropfen: Abstand zur Spitze, Größe */
const TROPFEN = [[0, 0.5], [0.026, 0.68], [0.05, 0.44]];
/** Ströme je Seite: Weite am Boden, Scheitel über dem Krater, Alter, in dem sie sich auflösen */
const STROEME = [[430, 84, 0.325], [185, 120, 0.285]], STROMBREITE = 33;
/** Alter des Ausbruchs im Standbild */
const STANDBILD = 0.262;
/** Höher reicht die Säule nicht, sonst kappt sie das TOR-Band */
const DECKE = 352;
/** Risse im Fels, von unten nach oben (rechts gespiegelt) */
const RISSE = [[[-124, 0], [-106, -32], [-116, -54], [-88, -82], [-96, -108]], [[-106, -32], [-84, -42], [-76, -60]], [[-42, 0], [-26, -28], [-50, -52], [-38, -76]], [[-26, -28], [-8, -38]]];
/** Startgeschwindigkeit aus dem Krater: Scheitel h, trifft in der Weite d den Boden */
const wurf = (d, h) => { const vy = Math.sqrt(2 * SCHWER * h); return [d / (vy / SCHWER + Math.sqrt(2 * (h - H) / SCHWER)), vy]; };

// ---------- Aufstellung ----------
/** Abstand einer Figur von der Torlinie, in Weltmaß: s.gr ändert sich mit der Kamerafahrt, die Figuren bleiben stehen */
const ort = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir;
/** Der Kopf im TOR-Band steht beim Abschuss über dieser Stelle (Anteil der Feldbreite, vom eigenen Tor aus) */
const KOPF_IM_BAND = 0.585;
/** Gewünschter Abstand und wie schwer es wiegt, wenn er fehlt: Flugweite zum Gegner, frei neben dem Schützen und dem Kopf im Band */
const ZUM_GEGNER = [430, 3], ZUM_SCHUETZEN = [285, 2.5], ZUM_BAND = [125, 3];
/** Nächster Platz am Tor, weitester im Bild (die Kamera zeigt beim Luftanhalten noch nicht das ganze Feld) */
const NAH = 184, FERN = 890, SCHRITT = 24;
/** Platz für den Vulkan: so nah am Tor, wie es die Abstände zulassen */
function platz(s) {
  const eng = (x, ziel, [weit, wiegt]) => wiegt * Math.max(0, weit - Math.abs(x - ziel));
  const not = x => eng(x, ort(s, 1 - s.i), ZUM_GEGNER) + eng(x, ort(s, s.i), ZUM_SCHUETZEN) + eng(x, W * KOPF_IM_BAND - GOAL_W, ZUM_BAND) + 0.35 * x;
  return Array.from({ length: Math.floor((FERN - NAH) / SCHRITT) + 1 }, (_, n) => NAH + n * SCHRITT).reduce((b, x) => (not(x) < not(b) ? x : b));
}
/** Ströme so gelegt, dass keiner auf einer Figur oder dem Tor herunterkommt: neben dem Tor steil, neben Figuren kurz, sonst weit */
function zielen(s) {
  s.stroeme = [-1, 1].flatMap(f => {
    const figur = [0, 1].some(i => { const d = (ort(s, i) - s.platz) * f; return d > 0 && d < 600; }), kurz = f < 0 && s.platz < 520 ? 0.6 : figur ? 0.35 : 0;
    return STROEME.map(([d, h, bis]) => ({ v: wurf(f * d * (1 - kurz), Math.min(134, h + kurz * 55)), bis: bis - kurz * 0.09 }));
  });
}
/** Alles, was sich am Vulkan aus der Zeit ergibt */
function lage(s) {
  const { t, calm } = s, k = t - PLOPP, los = k >= 0, puls = (t0, d) => Math.sin(clamp((t - t0) / d, 0, 1) * Math.PI);
  const stufe = STUFEN.reduce((n, z) => n + back((t - z) / 0.1) / 3, 0), druck = los ? 1 - eo(k / 0.08) : stufe;
  const schluck = smooth((t - HOLT_LUFT) / 0.06) * (1 - smooth((t - PAFFT) / 0.05)), feder = los && !calm ? Math.exp(-k * 6.5) * Math.cos(k * 21) * 0.22 : 0;
  const steigt = Math.min(1, t / OBEN) ** 1.4, streckt = 0.13 * puls(OBEN - 0.02, 0.13);
  return {
    t, k, los, druck, schluck, steigt,
    backen: Math.max(druck, schluck * 0.42), zittern: los || t > STILLE ? 0 : Math.sin(t * 74) * 5 * stufe,
    sx: 1 - (feder + streckt) * 0.6, sy: 1 + feder + streckt + druck * 0.1 + puls(PAFFT, 0.16) * 0.09 - schluck * 0.08,
    // taucht ab: erst lugen noch die Augen über die Erdkante, dann ist er fort
    tief: 240 * (1 - steigt) + 82 * smooth((t - SINKT) / 0.09) + 180 * smooth((t - WEG) / 0.09),
    erde: 1 - smooth((t - WEG - 0.03) / 0.08),
  };
}

// ---------- Rauch ----------
/** Umriss einer Wolke aus Kreisen (die ersten drei liegen unten), Farben dunkel nach hell */
const BALLEN = [[-58, 14, 42], [6, 30, 54], [64, 12, 42], [-26, -34, 48], [32, -38, 46]],
  RUSS = ["#2f2843", "#4a3f63", "#6b5c88"], ASCHE = ["#4b4169", "#6a5d8c", "#8d80b0"], DAMPF = ["#b4c0da", "#e4eaf6", "#ffffff"];
const kreise = (c, l, dx, dy, f) => { c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + dx + r * f, y + dy); c.arc(x + dx, y + dy, r * f, 0, TAU); } };
/** Wölkchen aus Ruß oder Dampf, einmal gemalt; kleine aus einer kleinen Ebene: schneller und sauberer verkleinert */
function qualm(c, x, y, r, farben = DAMPF) {
  if (r < 3) return;
  const klein = r < 45;
  bei(c, x, y, 0, r / 100, () => blit(c, layer(`vulkan-qualm-${farben[0]}-${klein}`, -125, -110, 125, 105, q => {
    kreise(q, BALLEN, 0, 0, 1); strich(q, 14, INK);
    [[0, 0, 1, 5], [-5, -8, 0.82, 5], [-10, -15, 0.42, 4]].forEach(([dx, dy, f, n], i) => { kreise(q, BALLEN.slice(-n), dx, dy, f); q.fillStyle = farben[i]; q.fill(); });
  }, klein ? 0.45 : 1)));
}
/** Aschewolke: quillt auf; zum Schluss teilt sich jeder Ballen, zieht auseinander und löst sich von außen nach innen auf */
function aschewolke(c, s, y0, k) {
  const q = eo(k / 0.45);
  for (const [x, y, r, weg] of [[-206, -276, 50, 1.04], [210, -272, 48, 1.05], [-122, -302, 68, 1.1], [126, -304, 70, 1.12], [0, -310, 80, 1.16]]) {
    const w = s.calm ? 0 : smooth((s.t - weg) / 0.26); if (w >= 1) continue;
    const wx = x * q * (1 + 0.4 * w), wy = mix(y0, y - k * 8, q) - 16 * w, wr = r * q * (1 - w);
    for (const f of w > 0 ? [-1, 1] : [0]) qualm(c, wx + f * r * 0.62 * w, wy - f * 16 * w, wr * (f > 0 ? 1 - 0.2 * w : 1), ASCHE);
  }
}
/** Dampf zischt mit jeder Stufe aus den Seiten */
function zischen(c, t) {
  STUFEN.forEach((z, n) => {
    const d = (t - z) / 0.24; if (d <= 0 || d >= 1) return;
    const r = (20 + n * 9) * Math.sin(Math.min(1, d * 1.15) * Math.PI) ** 0.6;
    for (const f of [-1, 1]) for (const v of [1, 0.65]) qualm(c, f * (92 + n * 14 + 105 * eo(d) * v), -186 - 34 * d - n * 5, r * v);
  });
}
/** Wölkchen, die am Fuß nach außen wegkullern; k: 0 bis 1 */
function fusswolken(c, k, g) {
  if (k > 0 && k < 1) for (const [x, r] of [[-135, 30], [-184, 40], [142, 32], [190, 38]]) qualm(c, x * (1 + 0.28 * eo(k)), -12 - 20 * k, r * g * Math.sin(k ** 0.6 * Math.PI) ** 0.7);
}
/** Rauchring: startet klein am Krater, steht vor der dunklen Wolke und zerfällt in sechs Wölkchen, die davontreiben */
function rauchring(c, t) {
  const k = (t - PAFFT) / 0.24, weg = clamp((t - ZERFAELLT) / 0.17, 0, 1); if (k <= 0 || weg >= 1) return;
  bei(c, 0, mix(H - 6, H - 58, eo(k * 0.9)), 0.05 * Math.sin(k * 4), mix(0.22, 1, eo(k)), () => {
    if (weg > 0) {
      const f = 1 + 0.55 * eo(weg);
      for (const n of [4, 5, 3, 0, 2, 1]) { const w = (n + 0.5) / 6 * TAU; qualm(c, Math.cos(w) * 88 * f, Math.sin(w) * 36 * f - 14 * weg, (33 + n % 3 * 5) * (1 - weg) ** 0.8); }
      return;
    }
    blit(c, layer("vulkan-ring", -122, -76, 122, 70, q => {
      const l = Array.from({ length: 24 }, (_, n) => { const w = n / 24 * TAU; return [Math.cos(w) * 82, Math.sin(w) * 33, 23 + 5 * Math.sin(w) + n % 2 * 4]; });
      for (const [farbe, d, z] of [[INK, 0, 6], ["#aab6d4", 0, 0], ["#e4eaf6", -4, -4], ["#ffffff", -8, -11]]) {
        kreise(q, l.map(([x, y, r]) => [x, y, r + z]), d * 0.6, d, 1); q.fillStyle = farbe; q.fill();
      }
    }));
  });
}

// ---------- Ausbruch ----------
// Jede Form ist ein Pfad (c, f); f verengt ihn für die helleren Farben im Kern
/** Ort auf einer Wurfbahn nach der Zeit z */
const flug = (v, y0, z) => [v[0] * z, y0 - v[1] * z + SCHWER / 2 * z * z];
/** Strom Nummer n, läuft spitz aus; riss: Zeit, seit er am Krater abgerissen ist und von hinten her ausläuft */
function strom({ v, bis }, n, k, riss, y0) {
  const von = riss * 2.2, ende = Math.min(k, bis) - 0.06 * Math.min(1, k * 8), saum = []; if (ende - von <= 0.012 || riss >= 0.07) return [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10, z = mix(von, ende, u), [x, y] = flug(v, y0, z), vy = SCHWER * z - v[1], abriss = riss ? Math.min(1, u * 3) * (1 - smooth(riss / 0.085)) : 1;
    const b = STROMBREITE * (1 - u) ** 0.55 * (1 + 0.13 * Math.sin(u * 13 - k * 42 + n * 2)) * abriss / Math.hypot(v[0], vy);
    saum.push([x, y, -vy * b, v[0] * b]); saum.unshift([x, y, vy * b, -v[0] * b]);
  }
  return [(c, f) => saum.forEach(([x, y, nx, ny]) => c.lineTo(x + nx * f, y + ny * f))];
}
/** Tropfen, die einem Strom vorauseilen */
const tropfen = ({ v, bis }, k, y0) => TROPFEN.flatMap(([ab, g]) => {
  const z = k - ab, r = STROMBREITE * g * smooth(z / 0.09) * (1 - smooth((z - bis + 0.01) / 0.06)), [x, y] = flug(v, y0, z), w = Math.atan2(SCHWER * z - v[1], v[0]);
  if (z < 0.05 || r < 5 || y > -r) return [];
  return [(c, f) => { c.moveTo(x - Math.cos(w) * r * f * 2.5, y - Math.sin(w) * r * f * 2.5); c.arc(x, y, r * f, w - 1.95, w + 1.95); }];
});
/** Brodelnde Säule in der Mitte: unter dem Band niedriger, dafür breiter */
function saeule(k, riss, y0) {
  const voll = 128 * eo(k / 0.08) * (1 - smooth(riss / 0.12)), h = Math.min(voll, DECKE + y0 - 40), b = 1 + (voll - h) / 150; if (h <= 4) return [];
  const stamm = (c, f) => {
    c.moveTo(-50 * f, y0 + 6); c.quadraticCurveTo(-24 * f * b, y0 - h * 0.5, -30 * f * b, y0 - h);
    c.lineTo(30 * f * b, y0 - h); c.quadraticCurveTo(24 * f * b, y0 - h * 0.5, 50 * f, y0 + 6);
  };
  const ballen = [[0, 1, 40], [-37, 0.74, 29], [39, 0.7, 31]].map(([x, y, r], n) => (c, f) => c.arc(x * b, y0 - h * y + 5 * Math.sin(k * 44 + n * 2), r * f * Math.min(1, h / 50), 0, TAU));
  return [stamm, ...ballen];
}
/** Säule und Ströme in drei Farben */
function fontaene(c, s, y0, F) {
  const k = s.calm ? STANDBILD : ausbruchszeit(s.t), riss = s.calm ? 0 : Math.max(0, k - SPRUDEL); if (k < 0.01 || k > 0.6) return;
  const teile = [...s.stroeme.flatMap((q, n) => strom(q, n, k, riss, y0)), ...saeule(k, riss, y0), ...s.stroeme.flatMap(q => tropfen(q, k, y0))];
  // jedes Teil für sich: ein gemeinsamer Pfad mit vielen Überschneidungen füllt langsamer
  const pfad = (teil, f) => { c.beginPath(); teil(c, f); c.closePath(); };
  for (const teil of teile) { pfad(teil, 1); strich(c, 13, INK); }
  [1, 0.7, 0.42].forEach((f, n) => { c.fillStyle = F[n]; for (const teil of teile) { pfad(teil, f); c.fill(); } });
}

// ---------- Vulkan ----------
/** Umriss; b: wie weit die Backen gebläht sind */
const leib = b => q => {
  const m = (x, u) => mix(x, u, b);
  q.moveTo(-160, 8);
  q.bezierCurveTo(-130, -6, m(-112, -170), m(-62, -56), m(-98, -143), m(-112, -122)); q.bezierCurveTo(m(-86, -122), m(-152, -180), m(-74, -90), m(-182, -206), -64, H);
  q.quadraticCurveTo(0, H + 24, 64, H);
  q.bezierCurveTo(m(74, 90), m(-182, -206), m(86, 122), m(-152, -180), m(98, 143), m(-112, -122)); q.bezierCurveTo(m(112, 170), m(-62, -56), 130, -6, 160, 8); q.closePath();
};
/** Lava als Zuckerguss am Kraterrand; g: wie weit sie heruntergelaufen ist. Lang nur außen: das Gesicht bleibt frei */
const guss = g => q => {
  q.moveTo(-68, H - 3); q.quadraticCurveTo(0, H + 22, 68, H - 3); let x = 75;
  for (const [w, h] of [[21, 19], [20, 5], [24, 9], [22, 2], [23, 7], [20, 4], [23, 24]]) {
    const x2 = x - w * 0.98, y = H + 14 + h * g;
    q.lineTo(x, y); q.bezierCurveTo(x, y + 15, x2, y + 15, x2, y); q.lineTo(x2, H + 15 + h * 0.2); x = x2;
  }
  q.closePath();
};
/** Aufgeworfene Erde am Fuß: runde Schollen mit Grasbüscheln, ein paar Brocken, weicher Schatten auf dem Rasen */
const erdwall = c => blit(c, layer("vulkan-erde", -250, -50, 250, 50, q => {
  const r = rng(190), wall = Array.from({ length: 12 }, (_, n) => { const x = -165 + n * 30; return [x, 4 + r(-3, 3), 17 + 7 * Math.cos(x / 125) + r(-2, 3)]; });
  glow(q, 0, 24, 245, "4,30,20", 1, 0.1);
  for (const x of [-134, -88, -46, 2, 48, 96, 138]) {
    const h = r(18, 28);
    shape(q, poly([[x - 20, -8], [x - 18, -16 - h * 0.6], [x - 8, -22], [x - 1, -18 - h], [x + 7, -22], [x + 18, -16 - h * 0.5], [x + 20, -8]]), "#45c85f", INK, 4);
  }
  for (const l of [wall, [[-211, 17, 10], [-192, 25, 6]], [[206, 19, 12], [229, 24, 6]]]) {
    for (const [farbe, z, d] of [[INK, 3, 0], ["#57371f", -2, 0], ["#7d5236", -4, -4], ["#a06f4b", -14, -9]]) {
      kreise(q, l.map(([x, y, g]) => [x, y, Math.max(2, g + z)]), d * 0.5, d, 1); q.fillStyle = farbe; q.fill();
    }
  }
}));
/** Risse, spitz auslaufend, mit den Backen gedehnt; w: halbe Breite am Anfang */
const risse = (w, b) => c => {
  for (const l of RISSE) for (const f of [-1, 1]) {
    const linie = l.map(([x, y], n) => [x * f * (1 + b * 0.33 * Math.sin(clamp(-y / 190, 0, 1) * Math.PI)), y, w * (1 - 0.8 * n / (l.length - 1))]);
    linie.forEach(([x, y, d], n) => c[n ? "lineTo" : "moveTo"](x - d, y - d * 0.4)); linie.reverse().forEach(([x, y, d]) => c.lineTo(x + d, y + d * 0.4)); c.closePath();
  }
};
/** Höhe der Augen */
const augenY = b => -140 - b * 3;
/** Fels mit Licht, Schatten, Zornesröte, Backen und Rissen, die von unten nach oben aufglühen */
function fels(c, p, F) {
  const { backen: b, druck } = p, form = leib(b), rot = clamp(druck, 0, 1), glut = p.los ? 0.55 + 0.45 * druck : rot;
  shape(c, form, "#745292", null);
  inside(c, form, () => {
    c.fillStyle = "#553b70"; c.beginPath(); c.moveTo(66, -240); c.bezierCurveTo(64, -130, 130 + b * 40, -60, 70, 10); c.lineTo(300, 10); c.lineTo(300, -240); c.fill(); c.fillRect(-300, -24, 600, 40);
    c.fillStyle = "#9674b5"; c.beginPath(); c.moveTo(-54, -240); c.bezierCurveTo(-84, -130, -120 - b * 50, -80, -150 - b * 40, -24); c.lineTo(-300, -24); c.lineTo(-300, -240); c.fill();
    if (rot > 0.02) { c.save(); c.globalAlpha *= 0.8 * rot; c.fillStyle = "#ff2f3d"; c.fillRect(-300, H, 600, 240); c.restore(); }
    c.save(); c.beginPath(); c.rect(-300, mix(6, H, glut), 600, 260); c.clip();
    shape(c, risse(7, b), null, INK, 10); shape(c, risse(7, b), F[0], F[0], 3); shape(c, risse(3, b), F[1], null); c.restore();
    for (const f of [-1, 1]) {
      const x = f * (68 + b * 32), y = augenY(b) + 34 - b * 4;
      shape(c, ell(x, y, 18 + b * 27, 13 + b * 29), b > 0.12 ? "#ff8f86" : "#e07fa0", b > 0.5 ? "#c81f3a" : null, 4);
      if (b > 0.3) shape(c, ell(x - 14, y - 18, 11 * b, 6 * b, -0.5), "#ffd6cf", null);
    }
  });
  shape(c, form, null, INK, L + 2);
}
/** Blick zum Ball, schielen, zukneifen, Kulleraugen beim Knall, Lachen, Genuss, zuletzt lugen */
function augen(c, p) {
  const { t, k, los } = p, y = augenY(p.backen), kulle = t > STILLE && k < 0.15, lugt = t > SINKT + 0.1, schielt = !los && p.druck > 0.15;
  const offen = kulle || lugt || p.schluck > 0.5 || (!los && p.druck < 0.45);
  for (const f of [-1, 1]) {
    const x = f * 36;
    if (offen) {
      const r = kulle ? 28 : 23, px = kulle ? 0 : lugt ? 9 : schielt ? -f * 9 : 0, py = kulle ? 0 : lugt || schielt ? 1 : -9;
      shape(c, ell(x, y, r, r * 1.1), "#fff", INK, 5); shape(c, ell(x + px, y + py, kulle ? 6 : 10), INK, null);
      if (!kulle) shape(c, ell(x + px + 4, y + py - 4, 3.5), "#fff", null);
      if (!lugt) { c.beginPath(); c.moveTo(f * 60, y - (kulle ? 38 : 29)); c.lineTo(f * 20, y - (kulle ? 44 : schielt ? 23 : 35)); strich(c, 11, INK); }
      continue;
    }
    c.beginPath();
    if (t > PAFFT) c.arc(x, y - 6, 19, Math.PI * 0.1, Math.PI * 0.9);
    else if (los) c.arc(x, y + 10, 21, Math.PI * 1.06, Math.PI * 1.94);
    else { c.moveTo(f * 60, y - 18); c.lineTo(f * 20, y + 2); c.lineTo(f * 58, y + 17); }
    strich(c, 12, INK);
  }
}
/** Zusammengepresst, Schrei und Lachen, runder Mund für den Rauchring, Lächeln */
function mund(c, p, F) {
  const { t, k, backen: b } = p, y = augenY(b) + 38;
  if (!p.los || p.schluck > 0.5) {
    c.beginPath(); c.moveTo(-18, y + 6); c.quadraticCurveTo(-9, y + 6 - 12 * b, 0, y + 6); c.quadraticCurveTo(9, y + 6 + 12 * b, 18, y + 6); strich(c, 11, INK);
  } else if (t > PAFFT + 0.16) { c.beginPath(); c.arc(0, y - 14, 32, Math.PI * 0.18, Math.PI * 0.82); strich(c, 11, INK); }
  else if (t > PAFFT) { shape(c, ell(0, y + 12, 21, 25), "#2a1233", INK, L + 1); shape(c, ell(0, y + 25, 12, 8), F[0], null); }
  else {   // erst ein langer Schrei, dann lautes Lachen
    const auf = back(k / 0.1), lacht = smooth(k / 0.2), h = mix(78, 60 + 9 * Math.sin(k * 34), lacht) * auf, w = mix(36, 52, lacht) * auf;
    const maul = q => {
      q.moveTo(-w, y - 6); q.quadraticCurveTo(0, y + 5, w, y - 6);
      q.bezierCurveTo(w, y + h * 0.75, w * 0.5, y + h, 0, y + h); q.bezierCurveTo(-w * 0.5, y + h, -w, y + h * 0.75, -w, y - 6);
    };
    shape(c, maul, "#2a1233", null);
    inside(c, maul, () => { shape(c, ell(0, y + h, w * 0.72, h * 0.4), F[0], null); c.fillStyle = "#fff"; c.fillRect(-29, y - 12, 27, 26); c.fillRect(2, y - 12, 27, 26); });
    shape(c, maul, null, INK, L + 2);
  }
}
/** Der ganze Kerl mit Ball im Krater; alles unter der Erdkante bleibt verborgen */
function vulkan(c, s, p, F) {
  c.save(); c.beginPath(); c.rect(-700, -900, 1400, 900 + 12 * p.erde); c.clip(); c.translate(0, p.tief); c.scale(p.sx, p.sy);
  shape(c, ell(0, H, 64, 19), F[p.los ? 2 : 1], INK, L);
  if (!p.los) drawBall(c, s.skin, Math.sin(p.t * 40) * p.druck * (p.t < STILLE ? 2 : 0), H - 15 - p.druck * 13, 46, 0.25);
  fels(c, p, F);
  shape(c, guss(1 + (p.los ? eo(p.k / 0.4) * 0.95 : 0)), F[0], INK, L); c.beginPath(); c.moveTo(-57, H + 11); c.quadraticCurveTo(0, H + 30, 57, H + 11); strich(c, 10, F[1]);
  augen(c, p); mund(c, p, F); c.restore();
}

// ---------- Gegner ----------
/** Weit aufgerissene Augen mit Stecknadel-Pupillen (die von auge() sind dafür zu groß) um x,y; r: Kopfradius, lid: 1 offen */
const kulleraugen = (c, x, y, r, lid = 1) => {
  for (const u of [x - r * 0.35, x + r * 0.35]) { shape(c, ell(u, y, r * 0.35, r * 0.35 * lid), "#fff", INK, 4); if (lid > 0.4) shape(c, ell(u, y + r * 0.02, r * 0.1), INK, null); }
};
/** Zwei große Rußflecken im Gesicht aus Kreisen: x, y, Radius in Kopfradien */
const FLECKEN = [[-0.78, 0.3, 0.26], [-0.5, 0.56, 0.3], [-0.14, 0.76, 0.22], [0.48, -0.6, 0.2], [0.76, -0.38, 0.26], [0.86, -0.04, 0.17]];
/** Sieht den Ball kommen, wird gestaucht und ist auf einen Schlag voller Ruß; Gesicht, Haut und Haar bleiben zu erkennen */
function verrusst(p, r, k, e, s) {
  const { x, y, dir } = p; s.kopf = { x: (x - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir, y: y - G, r };
  const h = s.calm ? 0.5 : k - LANDET; if (h < 0) return { mood: "sad", rot: -dir * 0.1 * smooth((h + 0.2) / 0.15) };
  return {
    mood: "sad", sc: 1 - 0.24 * Math.sin(Math.min(1, h / 0.18) * Math.PI), rot: dir * 0.09 * Math.sin(h * 30) * Math.exp(-h * 9),
    face(c) {
      // helle Aschekante: hebt sich auf heller und dunkler Haut ab
      inside(c, ell(x, y, r * 0.96), () => {
        for (const [farbe, z, d] of [["#c3bbdc", 0.07, 0], ["#2a2342", 0, 0], ["#54487a", -0.12, -0.05]]) {
          kreise(c, FLECKEN.map(([u, v, g]) => [x + u * r, y + v * r, (g + z) * r]), d * r, d * r, 1); c.fillStyle = farbe; c.fill();
        }
      });
      kulleraugen(c, x + dir * r * 0.14, y, r, s.calm ? 1 : 1 - 0.92 * Math.sin(clamp((h - 0.33) / 0.12, 0, 1) * Math.PI));   // blinzelt einmal verdutzt
    },
    front(c) {
      // Qualm steigt links und rechts vom Ball auf, dann hustet er ein Rußwölkchen aus: das Gegenstück zum Rauchring
      for (const [f, o] of [[-1, 0], [1, 0.3], [-1, 0.5], [1, 0.8]]) {
        const d = (h * 1.7 + o) % 1; qualm(c, x + f * r * (1.12 + 0.3 * d), y - r * (0.62 + 1.05 * d), r * 0.55 * Math.min(1, h * 20) * Math.sin(d * Math.PI) ** 0.6);
      }
      const hust = s.calm ? 0 : clamp((k - HUSTET) / 0.34, 0, 1);
      qualm(c, x + dir * r * (0.7 + 1.15 * eo(hust)), y + r * (0.5 - 0.45 * hust), r * 0.52 * Math.sin(hust * Math.PI) ** 0.6, RUSS);
    },
  };
}

// ---------- Ball ----------
/** Bahn als Funktion von u (0 bis 1): im Bogen dicht an der Kamera vorbei und unter dem Band hindurch auf den Kopf, wo immer
 *  der gerade ist; liefert x, y, Radius */
function flugbahn(s, kopf) {
  const zx = kopf.x / s.gr, zy = (kopf.y - kopf.r * 1.2) / s.gr - 36;
  return u => {
    const bogen = Math.sin(u * Math.PI), y = mix(H - 48, zy, u ** 1.7) - 150 * u * (1 - u) - 20 * smooth(u / 0.06) * (1 - u) ** 2;
    return [mix(s.X, zx, u ** 0.9), Math.max(Math.min(-270, zy) + 24 * bogen, y), mix(44, 36, u) + 42 * bogen ** 1.4];
  };
}
/** Rauchspur vom Krater zum Ball: bleibt kurz stehen und zeigt, woher er kam */
function rauchspur(c, s, bahn, k) {
  for (let n = s.calm ? 4 : 0; n < 9; n++) {
    const u = 0.28 + n * 0.076, l = s.calm ? 0.4 : (k - u * (LANDET - PLOPP) - 0.05) / 0.4; if (l <= 0 || l >= 1) continue;
    const [x, y] = bahn(u); qualm(c, x, y - 14 * l, (17 + n % 3 * 5) * Math.sin(l * Math.PI) ** 0.6);
  }
}
/** Flammen hinter dem Ball entlang seiner Bahn */
function feuerschweif(c, t, bahn, q, F) {
  const l = Array.from({ length: 18 }, (_, n) => [q - n / 40, n]).filter(([u]) => u >= 0).map(([u, n]) => [...bahn(u), n]);
  for (const [z, kontur, farbe] of [[1.2, 7, INK], [1.2, 0, F[0]], [0.92, 0, F[1]], [0.55, 0, F[2]]]) {
    c.fillStyle = farbe;
    for (const [x, y, r, n] of l) { c.beginPath(); c.arc(x, y + Math.sin(n * 1.7 - t * 40) * n * 0.5, r * z * (1 - n / 21) + kontur, 0, TAU); c.fill(); }
  }
}
/** Rußwolke verpufft am Kopf, heraus schauen gleich die Augen; h: Zeit seit dem Treffer */
function einschlag(c, s, x, y, h) {
  const g = eo(h / 0.24), z = 1 - smooth((h - 0.03) / 0.15), r0 = s.kopf.r / s.gr, m = r0 / 43, ky = s.kopf.y / s.gr - 0.3 * r0;
  for (const [u, v, r] of [[-1, -0.2, 40], [1, -0.25, 42], [-0.65, 0.65, 34], [0.7, 0.6, 32], [0, 0.1, 46]]) {
    qualm(c, x + u * (22 + 70 * g) * m, ky + v * (24 + 46 * g) * m, r * m * z * (0.8 + g * 0.5), RUSS);
  }
  if (h < 0.1) kulleraugen(c, x, ky, r0);
  if (z < 0.1) return;
  const innen = 52 + 34 * g; c.beginPath();
  for (const w of [-2.75, -2.25, -0.9, -0.4]) { const u = Math.cos(w), v = Math.sin(w); c.moveTo(x + u * innen, y + v * innen); c.lineTo(x + u * 86, y + v * 86); }
  strich(c, 16 * z, INK); strich(c, 9 * z, COL.gold);
}

export default {
  dur: ENDE, still: 1, hoch: 368, ball: true, react: { opp: verrusst },
  start(s, a) {
    s.calm = a.calm; s.platz = platz(s); s.X = s.platz / s.gr; s.kopf = { x: ort(s, 1 - s.i), y: -HR, r: HR }; zielen(s); a.shake(16);
    for (let i = 0; i < a.n(14); i++) {
      const ort0 = welt(s, s.X + rand(-130, 130), -10), col = i % 3 ? "#6b4630" : "#45c85f";
      a.P({ type: "rock", ...ort0, vx: rand(-380, 380), vy: rand(-900, -350), vr: rand(-10, 10), g: 2400, life: rand(0.35, 0.5), size: rand(9, 17), col });
    }
  },
  back(c, s, a) {
    s.X = s.platz / s.gr;
    const p = lage(s), F = lava(s), { t, k, los } = p;
    STUFEN.forEach((z, n) => einmal(s, "stufe" + n, z, () => a.shake(5 + n * 3))); einmal(s, "plopp", PLOPP, () => a.shake(34));
    feld(c, s, () => {
      c.translate(s.X + p.zittern, 0);
      if (los) {
        const y0 = H * p.sy;
        c.save(); c.globalAlpha *= (a.calm ? 0.8 : Math.exp(-k * 2.6)) * aus(s);
        blit(c, layer("vulkan-schein" + s.i, -520, -80, 520, 130, q => glow(q, 0, 25, 520, s.i ? "70,200,255" : "255,176,50", 0.95, 0.2), 0.4)); c.restore();
        aschewolke(c, s, y0, k);
        if (k < 0.1) shape(c, star(0, y0 + 14, 70 + k * 500, 130 + k * 1100, 11, 0.2, 0.5), F[2], INK, L + 1);
        fontaene(c, s, y0 + 12, F);
      } else zischen(c, t);
      vulkan(c, s, p, F);
      if (!a.calm) rauchring(c, t);
      const g = Math.min(1, p.steigt * 2) * p.erde; if (g > 0.05) bei(c, 0, 0, 0, mix(0.4, 1, g), () => erdwall(c), g);
      if (a.calm) return;
      fusswolken(c, t / 0.3, 1); fusswolken(c, k / 0.24, 0.8);
      const l = clamp((t - WEG - 0.02) / 0.15, 0, 1);   // Schlusswolke
      for (const [x, r] of [[-112, 40], [116, 38], [-54, 56], [60, 54], [0, 70]]) qualm(c, x * (1 + l * 0.5), -30 - 70 * l, r * Math.sin(l * Math.PI) ** 0.7);
    });
  },
  front(c, s, a) {
    const { t } = s, k = t - PLOPP, h = t - LANDET, F = lava(s); if (k < 0) return;
    einmal(s, "tock", LANDET, () => a.shake(16));
    feld(c, s, () => {
      if (h < 0) s.ziel = s.kopf;   // die Rauchspur bleibt stehen, auch wenn der Kopf danach fällt
      const bahn = flugbahn(s, s.kopf), q = clamp(k / (LANDET - PLOPP), 0, 1), [x, y, r] = bahn(q);
      rauchspur(c, s, flugbahn(s, s.ziel ?? s.kopf), k);
      if (q < 1) feuerschweif(c, t, bahn, q, F);
      // landet, hopst einmal und bleibt liegen, bis der Vulkan pafft
      const hopst = h > 0 && !a.calm, hop = hopst ? Math.sin(Math.min(1, h / (PAFFT - LANDET)) * Math.PI) * 62 : 0;
      const platt = !hopst ? 0 : h < 0.05 ? 0.2 : t > PAFFT ? 0.12 * Math.exp((PAFFT - t) * 30) : 0, weg = aus(s, 0.14);
      bei(c, x, y - hop + platt * r, 0, (1 + platt) * weg, () => drawBall(c, s.skin, 0, 0, r, q < 1 ? t * 14 : 0.4 + Math.min(h, PAFFT - LANDET) * 8), (1 - platt) * weg);
      if (hopst && h < 0.24) einschlag(c, s, x, y, h);
    });
  },
};
