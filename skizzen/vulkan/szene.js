// Vulkan „Luft anhalten“: Ein knubbeliger Vulkan wächst aus dem Rasen, der Ball steckt als Korken im Krater. Er hält die
// Luft an, bläht in drei Stufen die Backen, wird knallrot … kurze Stille … PLOPP! Der Ball fliegt mit Feuerschweif dicht
// an der Kamera vorbei dem Gegner auf den Kopf, der steht verrußt da. Erst wenn die Lava
// versiegt ist, pafft der Vulkan zufrieden einen Rauchring vor die dunkle Wolke und taucht im Rasen ab.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { COL, ENDE, GOAL_W, INK, L, TAU, W, at, aus, back, blit, clamp, drawBall, einmal, ell, eo, feld, glow, inside, layer, mix, poly, rng, shape, smooth, star, strich } from "../kit.js";

const STUFEN = [0.2, 0.32, 0.44], STILL = 0.54, POP = 0.63, LAND = 0.92, RUHT = 1.12, MUND = 1.02, PAFF = 1.12, SINKT = 1.29, WEG = 1.45;
const H = -222;   // Höhe des Kraters
/** Lava dunkel nach hell: viel gelbweißer Kern, damit sie sich vom Band in Teamfarbe abhebt */
const lava = s => (s.i ? ["#1667f5", "#35d6ff", "#f0feff"] : ["#f0381a", "#ffc52b", "#fffbdc"]);
/** Lava: Fallbeschleunigung, Dauer des Ausbruchs, Alter der vorauseilenden Tropfen (Abstand zur Spitze, Größe) */
const SCHWER = 14000, SPRUDEL = 0.25, TROPFEN = [[0, 0.46], [0.026, 0.62], [0.05, 0.4]];
/** Lavaströme je Seite: Weite am Boden, Scheitel über dem Krater, halbe Breite am Krater, Alter, in dem sie sich auflösen.
 *  Neben dem Tor steil, neben Figuren kurz, damit nichts über Netz oder Kopf hängt; auf der freien Seite weit ausladend */
const TORNAH = [[186, 122, 34, 0.272], [84, 142, 30, 0.255]], ENG = [[262, 104, 34, 0.275], [120, 138, 30, 0.255]], WEIT = [[430, 84, 32, 0.325], [262, 118, 34, 0.3], [120, 138, 30, 0.26]];
/** Risse im Fels, von unten nach oben */
const RISSE = [[[-136, 0], [-114, -34], [-124, -52], [-94, -82], [-100, -108]], [[-114, -34], [-88, -44], [-78, -62]], [[132, 0], [106, -30], [118, -58], [90, -80], [98, -106]], [[106, -30], [84, -36], [72, -58]], [[-46, 0], [-28, -28], [-52, -52], [-40, -76]], [[-28, -28], [-8, -40]], [[34, 0], [52, -26], [30, -48], [46, -74]], [[52, -26], [70, -34]], [[-72, -178], [-58, -196], [-66, -210]], [[74, -176], [58, -192], [64, -208]]];

/** Alles, was sich am Vulkan aus der Zeit ergibt */
function lage(s, calm) {
  const t = s.t, k = t - POP, los = k >= 0, stufe = STUFEN.reduce((n, z) => n + back((t - z) / 0.1) / 3, 0);
  const schluck = smooth((t - MUND) / 0.06) * (1 - smooth((t - PAFF) / 0.05)), hick = t > PAFF ? Math.sin(clamp((t - PAFF) / 0.16, 0, 1) * Math.PI) : 0;
  const druck = los ? 1 - eo(k / 0.08) : stufe;
  const feder = los && !calm ? Math.exp(-k * 6.5) * Math.cos(k * 21) * 0.22 : 0;
  return {
    t, k, los, druck, schluck,
    b: calm ? 0 : Math.max(druck, schluck * 0.42),   // Backen
    zit: los || calm || t > STILL ? 0 : Math.sin(t * 74) * 5 * stufe,
    sx: 1 - feder * 0.6, sy: 1 + feder + druck * 0.1 + hick * 0.09 - schluck * 0.08, auf: back(t / 0.22),
    // taucht ab: erst schauen nur noch die zufriedenen Augen über die Erdkante (Wangen und Mund sind dann weg), dann ist er fort
    tief: calm ? 0 : 64 * smooth((t - SINKT) / 0.12) + 200 * smooth((t - WEG) / 0.1), wange: calm ? 1 : 1 - smooth((t - SINKT - 0.04) / 0.08), erde: calm ? 1 : 1 - smooth((t - WEG - 0.02) / 0.11),
  };
}
const leib = b => q => {
  const m = (x, u) => mix(x, u, b);
  q.moveTo(-180, 8);
  q.bezierCurveTo(-142, -6, m(-112, -178), m(-62, -56), m(-98, -150), m(-112, -122)); q.bezierCurveTo(m(-86, -130), m(-152, -180), m(-74, -92), m(-190, -212), -64, H);
  q.quadraticCurveTo(0, H + 24, 64, H);
  q.bezierCurveTo(m(74, 92), m(-190, -212), m(86, 130), m(-152, -180), m(98, 150), m(-112, -122)); q.bezierCurveTo(m(112, 178), m(-62, -56), 142, -6, 180, 8); q.closePath();
};
/** Lava als Zuckerguss am Kraterrand; g: wie weit sie heruntergelaufen ist. Lang nur ganz außen, damit Augen und Brauen frei bleiben */
const guss = g => q => {
  q.moveTo(-68, H - 3); q.quadraticCurveTo(0, H + 22, 68, H - 3); let x = 75;
  for (const [w, h] of [[21, 19], [20, 5], [24, 9], [22, 2], [23, 7], [20, 4], [23, 24]]) { const x2 = x - w * 0.98, y = H + 14 + h * g; q.lineTo(x, y); q.bezierCurveTo(x, y + 15, x2, y + 15, x2, y); q.lineTo(x2, H + 15 + h * 0.2); x = x2; }
  q.closePath();
};
/** Wolke, einmal gemalt; dunkel: Ausbruch und Ruß, hell: Dampf */
function wolke(c, x, y, r, dunkel) {
  if (r < 3) return;
  const klein = r < 45;   // kleine Wölkchen aus einer kleinen Ebene: schneller und sauberer verkleinert
  at(c, x, y, 0, r / 100, () => blit(c, layer("vulkan-wolke" + dunkel + klein, -125, -110, 125, 105, q => {
    const l = [[-58, 14, 42], [-26, -34, 48], [32, -38, 46], [64, 12, 42], [6, 30, 54]], [d, m, h] = dunkel ? ["#2f2843", "#4a3f63", "#6b5c88"] : ["#b4c0da", "#e4eaf6", "#ffffff"];
    for (const [a, o, z] of l) shape(q, ell(a, o, z), d, INK, 14);
    for (const [f, dx, dy, g, n] of [[d, 0, 0, 1, 5], [m, -5, -8, 0.82, 5], [h, -10, -15, 0.42, 3]]) { q.fillStyle = f; for (const [a, o, z] of l.slice(0, n)) { q.beginPath(); q.arc(a + dx, o + dy, z * g, 0, TAU); q.fill(); } }
  }, klein ? 0.45 : 1)));
}
/** Widerschein der Lava auf der Unterseite der dunklen Wolke; a: Stärke */
function wolkenglut(c, s, x, y, r, a) {
  if (r < 3 || a < 0.06) return;
  c.save(); c.globalAlpha *= a;
  at(c, x, y, 0, r / 100, () => blit(c, layer("vulkan-wolkenglut" + s.i, -104, 8, 110, 86, q => {
    // Sicheln: unterer Rand der Ballen, alles darüber wieder ausgeschnitten
    const ballen = (dy, z) => { q.beginPath(); for (const [u, v, w] of [[-58, 14, 42], [6, 30, 54], [64, 12, 42]]) { q.moveTo(u + w, v + dy); q.arc(u, v + dy, w + z, 0, TAU); } q.fill(); };
    q.fillStyle = s.i ? "#2f6fd0" : "#a83a5c"; ballen(0, -2); q.globalCompositeOperation = "destination-out"; ballen(-25, 1);
    q.globalCompositeOperation = "source-atop"; q.fillStyle = s.i ? "#7fdcff" : "#ff9150"; q.beginPath(); for (const [u, v, w] of [[-58, 14, 42], [6, 30, 54], [64, 12, 42]]) { q.moveTo(u + w, v); q.arc(u, v, w, 0.2 * Math.PI, 0.8 * Math.PI); q.quadraticCurveTo(u, v + w * 1.16, u + w * 0.8, v + w * 0.59); } q.fill();
  }, 0.5)));
  c.restore();
}
/** Ort einer Figur im Feld; g: Größe der Zeichnung */
const ort = (s, i, g = s.gr) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / g;
/** Platz für den Vulkan: ganz vor dem Tor, neben dem Schützen und mit Abstand zum Gegner, damit der Ball Platz zum Fliegen hat */
function platz(s) {
  const o = ort(s, 1 - s.i, s.ende), m = ort(s, s.i, s.ende), not = x => 3 * Math.max(0, 350 - Math.abs(x - o)) + 2 * Math.max(0, 215 - Math.abs(x - m)) + 0.4 * x + 2 * Math.max(0, x - 780);
  return Array.from({ length: 44 }, (_, n) => 188 + n * 20).reduce((b, x) => (not(x) < not(b) ? x : b));
}
/** Startgeschwindigkeit für einen Wurf aus dem Krater mit Scheitel h, der in der Weite d den Boden trifft */
const wurf = (d, h) => { const vy = Math.sqrt(2 * SCHWER * h); return [d / (vy / SCHWER + Math.sqrt(2 * (h - H) / SCHWER)), vy]; };
/** Ströme und Brocken so gelegt, dass nichts bei einer Figur, am Tor oder hinter dem Gegner herunterkommt */
function zielen(s) {
  const D = [0, 1].map(i => ort(s, i, s.ende) - s.X), g = D[1 - s.i], sicher = d => d * ([1, 0.9, 0.8, 0.73, 0.66, 0.6, 0.53, 0.45].find(k => D.every(v => Math.abs(v - d * k) > 85) && !(d * g > 0 && Math.abs(d * k) > Math.abs(g))) ?? 0.3), r = rng(23);
  const art = f => (f < 0 && s.X < 430 ? TORNAH : D.some(d => d * f > 0 && d * f < 480) ? ENG : WEIT);
  s.stroeme = [-1, 1].flatMap(f => art(f).map(([d, h, w, bis]) => ({ v: wurf(f * d, h), w, bis })));
  s.brocken = Array.from({ length: 10 }, (_, i) => ({ v: wurf(sicher((i % 2 ? 1 : -1) * r(110, i % 2 || s.X > 430 ? 330 : 190)), r(40, 105)), g: r(0.7, 1.5), dreh: r(-9, 9) }));
}
/** Lava: in der Mitte eine brodelnde Säule, nach beiden Seiten Ströme, die spitz auslaufen und in einzelne Tropfen zerfallen.
 *  Ist der Ausbruch vorbei, reißen sie am Krater ab und laufen von hinten her aus */
function fontaene(c, s, a, y0, F) {
  const k = a.calm ? 0.262 : s.t - POP; if (k < 0.01 || k > 0.5) return;
  const riss = a.calm ? 0 : Math.max(0, k - SPRUDEL), punkt = (v, z) => [v[0] * z, y0 - v[1] * z + SCHWER / 2 * z * z], teile = [], tropfen = [];
  for (const [n, { v, w, bis }] of s.stroeme.entries()) {
    const von = riss * 2.2, ende = Math.min(k, bis) - 0.06 * Math.min(1, k * 8), li = [], re = [];
    if (ende - von > 0.012 && riss < 0.07) {
      for (let i = 0; i <= 10; i++) {
        const u = i / 10, z = mix(von, ende, u), [x, y] = punkt(v, z), vy = SCHWER * z - v[1], l = Math.hypot(v[0], vy);
        const b = w * (1 - u) ** 0.55 * (1 + 0.13 * Math.sin(u * 13 - k * 42 + n * 2)) * (riss ? Math.min(1, u * 3) * (1 - smooth(riss / 0.085)) : 1); li.push([x, y, -vy / l * b, v[0] / l * b]); re.unshift([x, y, vy / l * b, -v[0] / l * b]);
      }
      const rand = [...li, ...re]; teile.push(kw => rand.forEach(([x, y, p, q], i) => c[i ? "lineTo" : "moveTo"](x + p * kw, y + q * kw)));
    }
    for (const [ab, g] of TROPFEN) {
      const z = k - ab, r = w * g * smooth(z / 0.09) * (1 - smooth((z - bis + 0.01) / 0.06)), [x, y] = punkt(v, z), dreh = Math.atan2(SCHWER * z - v[1], v[0]); if (z < 0.05 || r < 5 || y > -r) continue;
      tropfen.push(kw => { const q = r * kw; c.moveTo(x - Math.cos(dreh) * q * 2.5, y - Math.sin(dreh) * q * 2.5); c.arc(x, y, q, dreh - 1.95, dreh + 1.95); });
    }
  }
  const h = 128 * eo(k / 0.08) * (1 - smooth(riss / 0.12)), o = n => 5 * Math.sin(k * 44 + n * 2);
  if (h > 4) teile.push(kw => { c.moveTo(-50 * kw, y0 + 6); c.quadraticCurveTo(-24 * kw, y0 - h * 0.5, -30 * kw, y0 - h); c.lineTo(30 * kw, y0 - h); c.quadraticCurveTo(24 * kw, y0 - h * 0.5, 50 * kw, y0 + 6); },
    ...[[0, 1, 43], [-37, 0.74, 29], [39, 0.7, 31]].map(([x, y, r], n) => kw => { const q = r * kw * Math.min(1, h / 50); c.moveTo(x + q, y0 - h * y + o(n)); c.arc(x, y0 - h * y + o(n), q, 0, TAU); }));
  if (tropfen.length) teile.push(kw => { for (const f of tropfen) { f(kw); c.closePath(); } });   // Tropfen liegen frei: ein Pfad für alle
  const pfad = (f, kw) => { c.beginPath(); f(kw); c.closePath(); };
  // jedes Teil für sich: ein gemeinsamer Pfad mit vielen Überschneidungen füllt langsamer
  for (const f of teile) { pfad(f, 1); strich(c, 13, INK); }
  [1, 0.7, 0.38].forEach((kw, n) => { c.fillStyle = F[n]; for (const f of teile) { pfad(f, kw); c.fill(); } });
}
/** Glühende Brocken auf denselben Bahnen */
function brocken(c, s, a, y0, F) {
  const k = s.t - POP; if (k <= 0) return;
  const m = layer("vulkan-brocken" + s.i, -24, -24, 24, 24, q => { shape(q, poly([[-17, -6], [-4, -18], [14, -12], [18, 6], [3, 17], [-14, 12]]), "#4a3b58", INK, 5); shape(q, poly([[-12, -5], [-3, -14], [10, -9], [0, -2]]), F[1], null); });
  for (const { v, g, dreh } of s.brocken.slice(0, a.n(10))) { const y = y0 - v[1] * k + SCHWER / 2 * k * k; if (y < -8) at(c, v[0] * k, y, dreh * k, g * Math.min(1, k * 9), () => blit(c, m)); }
}
/** Aufgeworfene Grassoden am Fuß */
const soden = c => blit(c, layer("vulkan-soden", -225, -50, 225, 22, q => {
  const r = rng(190);
  for (let x = -176; x <= 180; x += 32) { const h = r(16, 34), d = r(-9, 9); shape(q, poly([[x - 24, 12], [x - 17 + d, -h * 0.6], [x - 3 + d, -h], [x + 17 + d, -h * 0.5], [x + 25, 12]]), "#6b4630", INK, 5); shape(q, poly([[x - 19 + d, -h * 0.5], [x - 3 + d, -h - 5], [x + 19 + d, -h * 0.42], [x + 8 + d, -h * 0.3], [x - 2 + d, -h * 0.55]]), "#45c85f", INK, 4); }
}));

const augenhoehe = b => -140 - b * 3;
/** Fels mit Licht, Schatten, Zornesröte, Backen und Rissen, die von unten nach oben aufglühen */
function fels(c, s, p, F) {
  const { b } = p, rot = p.los ? p.druck : clamp(p.druck, 0, 1), glut = p.los ? 0.55 + 0.45 * p.druck : rot, form = leib(b);
  shape(c, form, "#745292", null);
  inside(c, form, () => {
    c.fillStyle = "#553b70"; c.beginPath(); c.moveTo(66, -240); c.bezierCurveTo(64, -130, 130 + b * 40, -60, 70, 10); c.lineTo(300, 10); c.lineTo(300, -240); c.fill(); c.fillRect(-300, -24, 600, 40);
    c.fillStyle = "#9674b5"; c.beginPath(); c.moveTo(-54, -240); c.bezierCurveTo(-84, -130, -120 - b * 50, -80, -150 - b * 40, -24); c.lineTo(-300, -24); c.lineTo(-300, -240); c.fill();
    if (rot > 0.02) { const a = c.globalAlpha; c.globalAlpha = a * 0.8 * rot; c.fillStyle = "#ff2f3d"; c.fillRect(-300, H, 600, 240); c.globalAlpha = a; }
    c.save(); c.beginPath(); c.rect(-300, mix(6, H, glut), 600, 260); c.clip();
    // Risse laufen spitz aus; w: halbe Breite am Anfang
    const X = ([x, y]) => x * (1 + b * 0.36 * Math.sin(clamp(-y / 190, 0, 1) * Math.PI)), risse = w => { c.beginPath(); for (const l of RISSE) { const u = l.map((q, n) => [X(q), q[1], w * (1 - 0.8 * n / (l.length - 1))]); u.forEach(([x, y, d], n) => c[n ? "lineTo" : "moveTo"](x - d, y - d * 0.4)); u.reverse().forEach(([x, y, d]) => c.lineTo(x + d, y + d * 0.4)); c.closePath(); } };
    risse(7); strich(c, 10, INK); c.fillStyle = F[0]; c.fill(); strich(c, 3, F[0]); risse(3); c.fillStyle = F[1]; c.fill(); c.restore();
    // Backen mit Glanzlicht, an der Form beschnitten: sie hängen nie über die Kontur
    if (p.wange > 0.05) for (const f of [-1, 1]) {
      const x = f * (68 + b * 34), y = augenhoehe(b) + 34 - b * 4;
      shape(c, ell(x, y, (18 + b * 27) * p.wange, (13 + b * 29) * p.wange), b > 0.12 ? "#ff8f86" : "#e07fa0", b > 0.5 ? "#c81f3a" : null, 4);
      if (b > 0.3) shape(c, ell(x - 14, y - 18, 11 * b, 6 * b, -0.5), "#ffd6cf", null);
    }
  });
  shape(c, form, null, INK, L + 2);
}
function gesicht(c, p, F) {
  const { t, k, b, los } = p, y = augenhoehe(b), m = los ? back(k / 0.1) : 0, satt = t > PAFF + 0.16, kulle = los ? k < 0.15 : t > STILL;   // die Augen bleiben aufgerissen, bis der Ball heraus ist
  for (const f of [-1, 1]) {
    const x = f * 36;
    if (kulle || (!los && p.druck < 0.45) || p.schluck > 0.5) {
      const r = kulle ? 28 : 23, px = kulle ? 0 : p.druck > 0.15 ? -f * 9 : 0, py = kulle ? 0 : p.druck > 0.15 ? 2 : -9;   // erst Blick zum Ball, dann schielen, zuletzt Kulleraugen
      shape(c, ell(x, y, r, r * 1.1), "#fff", INK, 5); shape(c, ell(x + px, y + py, kulle ? 6 : 10), INK, null); if (!kulle) shape(c, ell(x + px + 4, y + py - 4, 3.5), "#fff", null);
      c.beginPath(); c.moveTo(f * 60, y - (kulle ? 38 : 29)); c.lineTo(f * 20, y - (kulle ? 44 : 35) + (p.druck > 0.15 && !kulle ? 12 : 0)); strich(c, 11, INK);
    } else {
      c.beginPath();
      if (satt || t > PAFF) c.arc(x, y - 6, 19, Math.PI * 0.1, Math.PI * 0.9); else if (los) c.arc(x, y + 10, 21, Math.PI * 1.06, Math.PI * 1.94);
      else { c.moveTo(f * 60, y - 18); c.lineTo(f * 20, y + 2); c.lineTo(f * 58, y + 17); }
      strich(c, 12, INK);
    }
  }
  const my = y + 38;
  if (!los || p.schluck > 0.5) {
    c.beginPath(); c.moveTo(-18, my + 6); c.quadraticCurveTo(-9, my + 6 - 12 * b, 0, my + 6); c.quadraticCurveTo(9, my + 6 + 12 * b, 18, my + 6); strich(c, 11, INK);
  } else if (t > PAFF && !satt) { shape(c, ell(0, my + 12, 21, 25), "#2a1233", INK, L + 1); shape(c, ell(0, my + 25, 12, 8), F[0], null); }
  else if (satt) { if (p.wange > 0.1) { c.beginPath(); c.arc(0, my - 14 * p.wange, 32 * p.wange, Math.PI * 0.18, Math.PI * 0.82); strich(c, 11 * p.wange, INK); } }
  else {
    // erst ein langer Schrei, dann lautes Lachen
    const h = mix(78, 60 + 9 * Math.sin(k * 34), smooth(k / 0.2)) * m, w = mix(36, 52, smooth(k / 0.2)) * m;
    const maul = q => { q.moveTo(-w, my - 6); q.quadraticCurveTo(0, my + 5, w, my - 6); q.bezierCurveTo(w, my + h * 0.75, w * 0.5, my + h, 0, my + h); q.bezierCurveTo(-w * 0.5, my + h, -w, my + h * 0.75, -w, my - 6); };
    shape(c, maul, "#2a1233", null); inside(c, maul, () => { shape(c, ell(0, my + h, w * 0.72, h * 0.4), F[0], null); c.fillStyle = "#fff"; c.fillRect(-29, my - 12, 27, 26); c.fillRect(2, my - 12, 27, 26); }); shape(c, maul, null, INK, L + 2);
  }
}
/** Rauchring aus Wölkchen: startet klein am Krater, steht vor der dunklen Wolke, reißt zuletzt auf und treibt als sechs
 *  verschieden große Wölkchen auseinander (je vier Kreise rücken zu einem zusammen) */
function rauchring(c, t) {
  const k = (t - PAFF) / 0.24, auf = smooth((t - 1.35) / 0.12), rest = 1 - smooth((t - 1.47) / 0.12); if (k <= 0 || rest <= 0) return;
  const g = mix(0.22, 1, eo(k)), rx = 82 + 50 * auf, ry = 33 + 16 * auf;
  at(c, 0, mix(H - 6, H - 72, eo(k * 0.9)), 0.05 * Math.sin(k * 4), g, () => {
    const l = Array.from({ length: 24 }, (_, n) => {
      const m = Math.floor(n / 4), w = (mix(n + 0.5, m * 4 + 2, auf * mix(1, 0.62, rest)) + auf * 0.5 * Math.sin(m * 2.4)) / 24 * TAU, gross = [1.05, 0.62, 0.9, 0.7, 1.1, 0.55][m];
      return [Math.cos(w) * rx, Math.sin(w) * ry - (n % 4 % 3 ? 8 * auf * rest : 0), (23 + 5 * Math.sin(w) + n % 2 * 4) * mix(1, gross * (n % 4 % 3 ? 0.92 : 0.6), auf) * rest];
    });
    for (const [f, d, z] of [[INK, 0, 6], ["#aab6d4", 0, 0], ["#e4eaf6", -4, -4], ["#ffffff", -8, -11]]) {
      c.fillStyle = f; c.beginPath();
      for (const [x, y, r] of l) { const q = r + z * rest * (z < 0 ? r / 26 : 1); if (r > 1 && q > 0.5) { c.moveTo(x + d * 0.6 * rest + q, y + d * rest); c.arc(x + d * 0.6 * rest, y + d * rest, q, 0, TAU); } }
      c.fill();
    }
  });
}
/** Wölkchen, die am Fuß nach außen wegkullern; k: 0 bis 1 */
const fusswolken = (c, k, g) => { if (k > 0 && k < 1) for (const [x, r] of [[-135, 30], [-184, 40], [142, 32], [190, 38]]) wolke(c, x * (1 + 0.28 * eo(k)), -12 - 20 * k, r * g * Math.sin(k ** 0.6 * Math.PI) ** 0.7, false); };

export default {
  dur: ENDE, still: 1, hoch: 368, ball: true, react: { opp: "vulkanruss" },
  // Gegner: sieht den Ball kommen, wird gestaucht und ist auf einen Schlag voller Ruß. Gesicht, Haut und Stirnband bleiben zu erkennen
  reaktionen: {
    vulkanruss(p, r, k) {
      const h = reducedMotion() ? 0.5 : k - LAND; if (h < 0) return { mood: "sad", rot: -p.dir * 0.1 * smooth((h + 0.2) / 0.15) };
      const st = h < 0.18 ? Math.sin(h / 0.18 * Math.PI) : 0, wach = clamp(h * 14, 0, 1), X = p.x, Y = p.y, ax = X + p.dir * r * 0.14;
      return {
        mood: "sad", sc: 1 - 0.24 * st, rot: p.dir * 0.09 * Math.sin(h * 30) * Math.exp(-h * 9),
        back(c) {
          // zu Berge stehende, angesengte Haare
          c.beginPath(); c.lineCap = c.lineJoin = "round";
          for (const [w, l] of [[-2.8, 0.5], [-2.45, 0.72], [-2.1, 0.62], [-1.05, 0.64], [-0.7, 0.74], [-0.35, 0.5]]) { const u = Math.cos(w), v = Math.sin(w), q = (d, o) => [X + (u * d - v * o) * r, Y + (v * d + u * o) * r]; c.moveTo(...q(0.85, 0)); c.lineTo(...q(1.1 + l * 0.3, 0.07)); c.lineTo(...q(1.1 + l * 0.55, -0.07)); c.lineTo(...q(1.1 + l * wach, 0.04)); }
          strich(c, 11, INK); strich(c, 4, "#6b5c74");
        },
        face(c) {
          c.lineJoin = c.lineCap = "round"; // jeder Fleck mit kühler heller Aschekante und Wisch: hebt sich auf heller und dunkler Haut ab
          for (const [x, y, g] of [[-0.66, 0.5, 0.33], [0.82, 0.34, 0.25], [0.3, 0.9, 0.2], [-0.5, -0.56, 0.25], [0.6, -0.54, 0.29]]) for (const [f, z, o] of [["#a9bbe6", 1.16, -0.05], ["#1a2142", 1, 0], ["#5566a0", 0.4, -0.3]]) {
            c.fillStyle = f; c.beginPath(); for (let i = 0; i < 18; i++) { const w = i / 18 * TAU, d = r * g * z * (1 + 0.24 * Math.sin(w * 3 + x * 9) + 0.16 * Math.sin(w * 5 + y * 7)); c.lineTo(X + (x + o * g) * r + Math.cos(w) * d * 1.15, Y + (y + o * g) * r + Math.sin(w) * d * (z < 1 ? 0.7 : 1)); } c.fill();
          }
          const lid = reducedMotion() ? 1 : 1 - 0.92 * Math.sin(clamp((h - 0.33) / 0.12, 0, 1) * Math.PI);   // blinzelt einmal verdutzt
          for (const f of [-1, 1]) {
            const x = ax + f * r * 0.31; shape(c, ell(x, Y, r * 0.31, r * 0.31 * lid), "#fff", INK, 4); if (lid > 0.4) shape(c, ell(x, Y + r * 0.02, r * 0.085), INK, null);
          }
        },
        front(c) {
          // Qualm steigt links und rechts vom Ball auf
          for (const [f, o] of [[-1, 0], [1, 0.3], [-1, 0.5], [1, 0.8]]) { const d = (h * 1.7 + o) % 1; if (h * 1.7 + o > o + 0.05) wolke(c, X + f * r * (0.8 + 0.25 * d), Y - r * (0.8 + 1.05 * d), r * 0.6 * Math.sin(d * Math.PI) ** 0.6, false); }
          // hustet ein Rußwölkchen aus: das Gegenstück zum Rauchring
          const hust = clamp((h - 0.2) / 0.36, 0, 1); wolke(c, X + p.dir * r * (0.7 + 1.15 * eo(hust)), Y + r * (0.5 - 0.45 * hust), r * 0.52 * Math.sin(hust * Math.PI) ** 0.6, true);
        },
      };
    },
  },
  start(s, a) { s.X = platz(s); zielen(s); a.shake(14); },
  back(c, s, a) {
    const p = lage(s, a.calm), F = lava(s), { t, k, los } = p; if (t < 0.02) return;
    einmal(s, "plopp", POP, () => a.shake(34));
    STUFEN.forEach((z, n) => einmal(s, "stufe" + n, z, () => a.shake(5 + n * 3)));
    feld(c, s, () => {
      const y0 = H * p.sy * p.auf, hell = los ? (a.calm ? 0.8 : Math.exp(-k * 2.6)) * aus(s) : 0; c.translate(s.X + p.zit, 0);
      // Lichtschein auf dem Rasen, dunkler Rauch, Lava
      if (los) {
        c.save(); c.globalAlpha *= hell; blit(c, layer("vulkan-schein" + s.i, -520, -80, 520, 130, q => glow(q, 0, 25, 520, s.i ? "70,200,255" : "255,176,50", 0.95, 0.2), 0.4)); c.restore();
        // die Wolke quillt auf; zum Schluss teilt sich jeder Ballen, zieht auseinander und löst sich von außen nach innen auf
        const q = eo(k / 0.45);
        for (const [x, y, r, weg] of [[-248, -272, 66, 1.2], [252, -266, 63, 1.21], [-146, -312, 90, 1.23], [152, -314, 92, 1.24], [0, -328, 102, 1.25]]) {
          const w = a.calm ? 0 : smooth((t - weg) / 0.29); if (w >= 1) continue;
          const wx = x * q * (1 + 0.4 * w), wy = mix(y0, y - k * 12, q) - 16 * w, wr = r * q * (1 - w);
          for (const f of w > 0 ? [-1, 1] : [0]) wolke(c, wx + f * r * 0.62 * w, wy - f * 16 * w, wr * (f > 0 ? 0.8 + 0.2 * (1 - w) : 1), true);
          wolkenglut(c, s, wx, wy, wr, a.calm ? 0.85 : 0.9 * (1 - smooth((k - 0.26) / 0.22)));
        }
        if (k < 0.1) shape(c, star(0, y0 + 14, 70 + k * 500, 130 + k * 1100, 11, 0.2, 0.5), F[2], INK, L + 1);
        if (!a.calm) brocken(c, s, a, y0, F);
        fontaene(c, s, a, y0 + 12, F);
      }
      // Dampf zischt mit jeder Stufe aus den Seiten
      if (!los && !a.calm) STUFEN.forEach((z, n) => { const d = (t - z) / 0.24; if (d > 0 && d < 1) for (const f of [-1, 1]) for (const v of [0, 0.35]) wolke(c, f * (92 + n * 14 + 105 * eo(d) * (1 - v)), -186 - 34 * d - n * 5, (20 + n * 9) * Math.sin(Math.min(1, d * 1.15) * Math.PI) ** 0.6 * (1 - v), false); });
      c.save(); c.beginPath(); c.rect(-700, -900, 1400, 900 + 12 * p.erde); c.clip(); c.translate(0, p.tief); c.scale(p.sx * mix(0.5, 1, p.auf), p.sy * p.auf);
      shape(c, ell(0, H, 64, 19), F[los ? 2 : 1], INK, L);
      if (!los) drawBall(c, s.skin, Math.sin(t * 40) * p.druck * (t < STILL ? 2 : 0), H - 15 - p.druck * 13, 46, 0.25);
      fels(c, s, p, F);
      const lauf = 1 + (los ? eo(k / 0.4) * 0.95 : 0); shape(c, guss(lauf), F[0], INK, L); c.beginPath(); c.moveTo(-57, H + 11); c.quadraticCurveTo(0, H + 30, 57, H + 11); strich(c, 10, F[1]);
      gesicht(c, p, F); c.restore();
      if (!a.calm && t > PAFF) rauchring(c, t);
      if (p.erde > 0.12) at(c, 0, 0, 0, Math.min(1, p.auf) * mix(0.4, 1, p.erde), () => soden(c), Math.min(1, p.auf) * p.erde);
      if (!a.calm) { fusswolken(c, t / 0.3, 1); fusswolken(c, k / 0.24, 0.8); }
      // letztes Wölkchen aus dem Rasen
      const l = clamp((t - 1.5) / 0.1, 0, 1); if (l > 0 && !a.calm) for (const [x, r] of [[-58, 30], [0, 44], [62, 28]]) wolke(c, x * (1 + l * 0.6), -22 - 74 * l, r * Math.sin(l * Math.PI) ** 0.7, false);
    });
  },
  front(c, s, a) {
    const { t } = s, k = t - POP, F = lava(s); if (k < 0) return;
    feld(c, s, () => {
      // warmer Schein auf den Figuren, auf der Seite des Vulkans
      const hell = (a.calm ? 0.5 : Math.exp(-k * 3.4)) * aus(s); c.save(); c.globalAlpha *= hell;
      for (const i of [0, 1]) blit(c, layer("vulkan-licht" + s.i, -70, -70, 70, 70, q => glow(q, 0, 0, 70, s.i ? "110,225,255" : "255,205,80", 0.6), 0.5), ort(s, i) + Math.sign(s.X - ort(s, i)) * 34, -78 / s.gr); c.restore();
      // Ball: im Bogen dicht an der Kamera vorbei, landet, hopst einmal und bleibt liegen
      const zx = ort(s, 1 - s.i), zy = -125 / s.gr - 31, q = clamp(k / (LAND - POP), 0, 1), h = t - LAND;
      const bahn = u => [mix(s.X, zx, u ** 0.9), Math.max(-305 + 34 * Math.sin(u * Math.PI), mix(H - 48, zy, u ** 1.7) - 150 * u * (1 - u) - 55 * smooth(u / 0.06) * (1 - u) ** 2), mix(44, 36, u) + 42 * Math.sin(u * Math.PI) ** 1.4];
      const [x, y, r] = bahn(q);
      // Rauchspur vom Krater zum Ball: bleibt kurz stehen und zeigt, woher er kam
      for (let n = 0; n < 9; n++) { const u = 0.28 + n * 0.076, l = a.calm ? 0.4 : (k - u * (LAND - POP) - 0.05) / 0.4; if (l > 0 && l < 1) { const [px, py] = bahn(u); wolke(c, px, py - 14 * l, (17 + n % 3 * 5) * Math.sin(l * Math.PI) ** 0.6, false); } }
      if (q < 1) {
        const pt = Array.from({ length: 21 }, (_, n) => { const u = q - 0.5 * n / 20; return u < 0 || n > 17 ? null : [...bahn(u), n]; }).filter(Boolean);
        for (const [z, o, col] of [[1.2, 7, INK], [1.2, 0, F[0]], [0.92, 0, F[1]], [0.55, 0, F[2]]]) { c.fillStyle = col; for (const [u, v, g, n] of pt) { c.beginPath(); c.arc(u, v + Math.sin(n * 1.7 - t * 40) * n * 0.5, g * z * (1 - n / 21) + o, 0, TAU); c.fill(); } }
      }
      einmal(s, "tock", LAND, () => a.shake(16));
      const hop = h > 0 && t < RUHT && !a.calm ? Math.sin(h / (RUHT - LAND) * Math.PI) * 62 : 0, platt = h > 0 && h < 0.05 && !a.calm ? 0.2 : t > RUHT ? 0.12 * Math.exp((RUHT - t) * 30) : 0;
      at(c, x, y - hop + platt * r, 0, (1 + platt) * aus(s, 0.14), () => drawBall(c, s.skin, 0, 0, r, q < 1 ? t * 14 : 0.4 + Math.min(h, RUHT - LAND) * 8), (1 - platt) * aus(s, 0.14));
      if (h > 0 && h < 0.24 && !a.calm) {
        // Rußwolke verpufft, dahinter kommt der verrußte Kopf zum Vorschein
        const g = eo(h / 0.24), z = 1 - smooth((h - 0.03) / 0.15); for (const [u, v, w] of [[-1, -0.2, 40], [1, -0.25, 42], [-0.65, 0.65, 34], [0.7, 0.6, 32], [0, 0.1, 46]]) wolke(c, x + u * (22 + 70 * g), -72 / s.gr + v * (24 + 46 * g), w * z * (0.8 + g * 0.5), true);
        if (z > 0.1) { c.beginPath(); for (const w of [-2.75, -2.25, -0.9, -0.4]) { const r0 = 52 + 34 * g, r1 = r0 + 34 * (1 - g); c.moveTo(x + Math.cos(w) * r0, zy + Math.sin(w) * r0); c.lineTo(x + Math.cos(w) * r1, zy + Math.sin(w) * r1); } strich(c, 16 * z, INK); strich(c, 9 * z, COL.gold); }
      }
    });
  },
  ton({ osc, noise }) {
    noise(0.3, 0.45, "lowpass", 240, 1, 0, 700);   // wächst aus dem Rasen
    STUFEN.forEach((z, n) => { osc("sawtooth", 95 + n * 45, 150 + n * 65, 0.11, 0.13, z); osc("sine", 240 + n * 130, 380 + n * 190, 0.11, 0.2, z); noise(0.13, 0.16 + n * 0.05, "highpass", 3200, 0.8, z + 0.02, 5200); });   // drei Stufen, Dampf; dann Stille
    osc("sine", 240, 1400, 0.07, 0.55, POP); osc("sine", 95, 32, 0.5, 0.85, POP + 0.01); noise(0.55, 0.55, "lowpass", 1700, 0.8, POP + 0.01, 220);   // PLOPP und Ausbruch
    osc("sine", 1500, 520, 0.24, 0.12, POP + 0.05); osc("triangle", 430, 150, 0.12, 0.5, LAND); noise(0.16, 0.3, "bandpass", 900, 0.8, LAND, 300); osc("triangle", 380, 170, 0.08, 0.25, RUHT);   // Ball: Pfeifen, Tock, Hopser
    osc("sawtooth", 105, 62, 0.17, 0.3, PAFF); osc("square", 78, 52, 0.17, 0.12, PAFF + 0.01);   // Rülpser mit Rauchring
    osc("triangle", 520, 130, 0.2, 0.14, SINKT); noise(0.2, 0.14, "lowpass", 700, 0.7, SINKT + 0.02, 220);   // taucht ab
  },
};
