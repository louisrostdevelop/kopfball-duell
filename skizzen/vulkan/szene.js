// Vulkan „Luft anhalten“: Ein knubbeliger Vulkan wächst aus dem Rasen, der Ball steckt als Korken im Krater. Er hält die
// Luft an, bläht in drei Stufen die Backen, wird knallrot … kurze Stille … PLOPP! Der Ball fliegt mit Feuerschweif dicht
// an der Kamera vorbei dem Gegner auf den Kopf, der steht verrußt da. Der Vulkan rülpst zufrieden einen Rauchring.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { COL, ENDE, GOAL_W, INK, L, TAU, W, at, aus, back, blit, clamp, drawBall, einmal, ell, eo, feld, frei, glow, inside, layer, mix, poly, rng, shape, smooth, star, staub, strich } from "../kit.js";

const STUFEN = [0.27, 0.4, 0.53], STILL = 0.65, POP = 0.75, LAND = 1.04, RUHT = 1.24, RUELPS = 1.2, SCHLAFF = 1.37;
const H = -222, SCHWER = 7000;   // Höhe des Kraters, Fallbeschleunigung der Lava
/** Lava dunkel nach hell: viel gelbweißer Kern, damit sie sich vom Band in Teamfarbe abhebt */
const lava = s => (s.i ? ["#1667f5", "#35d6ff", "#f0feff"] : ["#f0381a", "#ffc52b", "#fffbdc"]);
/** Lavastrahlen: Startgeschwindigkeit quer und hoch, halbe Breite */
const STRAHLEN = [[-690, 1240, 18], [670, 1290, 18], [-500, 1560, 23], [520, 1520, 23], [-215, 1720, 28], [225, 1690, 28], [0, 1810, 50]];
/** Wucht des Ausbruchs (lässt nach) und Dicke des Strahls (pulsiert, dann versiegt er) */
const wucht = e => 1 - 0.36 * smooth(e / 0.54), dicke = e => (1 - 0.22 * smooth(e / 0.35) + 0.2 * Math.sin(e * 36)) * smooth((0.56 - e) / 0.16);
/** Risse im Fels, von unten nach oben */
const RISSE = [[[-150, 0], [-128, -34], [-140, -52], [-104, -84], [-112, -112]], [[-128, -34], [-98, -44], [-88, -64]], [[146, 0], [118, -30], [132, -58], [100, -80], [108, -108]], [[118, -30], [92, -36], [80, -60]], [[-46, 0], [-28, -28], [-52, -52], [-40, -76]], [[-28, -28], [-8, -40]], [[34, 0], [52, -26], [30, -48], [46, -74]], [[52, -26], [70, -34]], [[-72, -178], [-58, -196], [-66, -210]], [[74, -176], [58, -192], [64, -208]]];

/** Alles, was sich am Vulkan aus der Zeit ergibt */
function lage(s, calm) {
  const t = s.t, k = t - POP, los = k >= 0, stufe = STUFEN.reduce((n, z) => n + back((t - z) / 0.1) / 3, 0);
  const schluck = smooth((t - 1.12) / 0.06) * (1 - smooth((t - RUELPS) / 0.05)), hick = t > RUELPS ? Math.sin(clamp((t - RUELPS) / 0.16, 0, 1) * Math.PI) : 0;
  const schlaff = smooth((t - SCHLAFF) / 0.13), weg = smooth((t - 1.5) / 0.07), druck = los ? 1 - eo(k / 0.08) : stufe;
  const feder = los && !calm ? Math.exp(-k * 6.5) * Math.cos(k * 21) * 0.3 : 0;
  return {
    t, k, los, druck, schluck, weg, schlaff, hick: calm ? 0 : hick,
    b: calm ? 0 : Math.max(druck, schluck * 0.42, schlaff * 0.3),   // Backen
    zit: los || calm || t > STILL ? 0 : Math.sin(t * 74) * 5 * stufe,
    sx: (1 - feder * 0.55 + druck * 0.03) * (1 + schlaff * 0.2), sy: (1 + feder - druck * 0.02 + hick * 0.09 - schluck * 0.08) * (1 - schlaff * 0.55),
    auf: back(t / 0.26), neig: schlaff * Math.sin((t - SCHLAFF) * 26) * 0.16,
  };
}
const leib = b => q => {
  const m = (x, u) => mix(x, u, b);
  q.moveTo(-204, 8);
  q.bezierCurveTo(-160, -6, m(-122, -204), m(-62, -56), m(-104, -188), m(-112, -122)); q.bezierCurveTo(m(-90, -176), m(-152, -186), m(-74, -104), m(-190, -206), -64, H);
  q.quadraticCurveTo(0, H + 24, 64, H);
  q.bezierCurveTo(m(74, 104), m(-190, -206), m(90, 176), m(-152, -186), m(104, 188), m(-112, -122)); q.bezierCurveTo(m(122, 204), m(-62, -56), 160, -6, 204, 8); q.closePath();
};
/** Lava als Zuckerguss am Kraterrand; g: wie weit sie heruntergelaufen ist */
const guss = g => q => {
  q.moveTo(-68, H - 3); q.quadraticCurveTo(0, H + 22, 68, H - 3); let x = 75;
  for (const [w, h] of [[23, 34], [20, 13], [23, 20], [22, 9], [21, 17], [20, 12], [24, 42]]) { const x2 = x - w * 0.98, y = H + 14 + h * g; q.lineTo(x, y); q.bezierCurveTo(x, y + 15, x2, y + 15, x2, y); q.lineTo(x2, H + 15 + h * 0.2); x = x2; }
  q.closePath();
};
/** Wolke, einmal gemalt; dunkel: Ausbruch und Ruß, hell: Dampf */
function wolke(c, x, y, r, dunkel) {
  if (r < 3) return;
  at(c, x, y, 0, r / 100, () => blit(c, layer("vulkan-wolke" + dunkel, -125, -110, 125, 105, q => {
    const l = [[-58, 14, 42], [-26, -34, 48], [32, -38, 46], [64, 12, 42], [6, 30, 54]], [d, m, h] = dunkel ? ["#2f2843", "#4a3f63", "#6b5c88"] : ["#b4c0da", "#e4eaf6", "#ffffff"];
    for (const [a, o, z] of l) shape(q, ell(a, o, z), d, INK, 14);
    for (const [f, dx, dy, g, n] of [[d, 0, 0, 1, 5], [m, -5, -8, 0.82, 5], [h, -10, -15, 0.42, 3]]) { q.fillStyle = f; for (const [a, o, z] of l.slice(0, n)) { q.beginPath(); q.arc(a + dx, o + dy, z * g, 0, TAU); q.fill(); } }
  })));
}
/** Lava auf Wurfbahnen: Jeder Punkt eines Strahls trägt die Wucht, mit der er den Krater verlassen hat; weiter außen
 *  zerfällt der Strahl in Tropfen */
function fontaene(c, s, a, y0, F) {
  const e = a.calm ? 0.44 : (s.t - POP) * 1.25, N = a.hi ? 16 : 10, AB = 0.3; if (e < 0.01) return;
  const punkt = ([vx, vy, w], z, dick) => { const k = wucht(e - z); return [vx * z * k, y0 - vy * k * z + SCHWER / 2 * z * z, w * dick]; };
  const bahnen = STRAHLEN.flatMap((v, i) => {
    const lang = Math.min(e, AB), l = [[]];
    for (let n = 0; n <= N; n++) { const z = lang * n / N, d = dicke(e - z); if (d > 0.08) l[0].push(punkt(v, z, d * (0.8 + 0.25 * n / N))); }
    for (let ab = 0.02 + i % 3 * 0.025; ab < Math.min(0.5, e - AB); ab += 0.085) if (dicke(ab) > 0.35) l.push([0, 1, 2, 3].map(n => punkt(v, e - ab - 0.045 * (1 - n / 3), dicke(ab) * (0.3 + 0.28 * n))));
    return l.filter(b => b.length > 1 && b.at(-1)[1] < -8);
  });
  const strahl = (l, kw) => {
    const li = [], re = [], [x1, y1, w1] = l.at(-1);
    l.forEach(([x, y, w], n) => { const [xa, ya] = l[Math.max(0, n - 1)], [xb, yb] = l[Math.min(l.length - 1, n + 1)], d = Math.hypot(xb - xa, yb - ya) || 1, u = (yb - ya) / d * w * kw, v = (xb - xa) / d * w * kw; li.push([x + u, y - v]); re.unshift([x - u, y + v]); });
    c.beginPath(); [...li, ...re].forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); const r = w1 * kw * 1.3; c.moveTo(x1 + r, y1); c.arc(x1, y1, r, 0, TAU);
  };
  // jeder Strahl für sich: ein gemeinsamer Pfad mit vielen Überschneidungen füllt langsamer
  for (const l of bahnen) { strahl(l, 1); strich(c, 13, INK); }
  [1, 0.7, 0.36].forEach((kw, n) => { c.fillStyle = F[n]; for (const l of bahnen) { strahl(l, kw); c.fill(); } });
}
/** Glühende Brocken, Bahn aus der Zeit gerechnet */
function brocken(c, s, a, y0, F) {
  const k = s.t - POP, r = rng(23); if (k <= 0) return;
  const m = layer("vulkan-brocken" + s.i, -24, -24, 24, 24, q => { shape(q, poly([[-17, -6], [-4, -18], [14, -12], [18, 6], [3, 17], [-14, 12]]), "#4a3b58", INK, 5); shape(q, poly([[-12, -5], [-3, -14], [10, -9], [0, -2]]), F[1], null); });
  for (let i = 0; i < a.n(10); i++) {
    const vx = (i % 2 ? 1 : -1) * r(240, 900), vy = r(-900, -250), g = r(0.7, 1.7), v = r(-9, 9), y = y0 + vy * k + 1900 * k * k; if (y > -8) continue;
    at(c, vx * k, y, v * k, g * Math.min(1, k * 9), () => blit(c, m));
  }
}
/** Aufgeworfene Grassoden am Fuß */
const soden = c => blit(c, layer("vulkan-soden", -250, -50, 250, 22, q => {
  const r = rng(190);
  for (let x = -204; x <= 206; x += 34) { const h = r(16, 34), d = r(-9, 9); shape(q, poly([[x - 24, 12], [x - 17 + d, -h * 0.6], [x - 3 + d, -h], [x + 17 + d, -h * 0.5], [x + 25, 12]]), "#6b4630", INK, 5); shape(q, poly([[x - 19 + d, -h * 0.5], [x - 3 + d, -h - 5], [x + 19 + d, -h * 0.42], [x + 8 + d, -h * 0.3], [x - 2 + d, -h * 0.55]]), "#45c85f", INK, 4); }
}));

/** Fels mit Licht, Schatten, Zornesröte und Rissen, die von unten nach oben aufglühen */
function fels(c, s, p, F) {
  const { b } = p, rot = p.los ? p.druck : clamp(p.druck, 0, 1), glut = p.los ? 0.55 + 0.45 * p.druck : rot, form = leib(b);
  shape(c, form, "#745292", null);
  inside(c, form, () => {
    c.fillStyle = "#553b70"; c.beginPath(); c.moveTo(66, -240); c.bezierCurveTo(64, -130, 130 + b * 40, -60, 70, 10); c.lineTo(300, 10); c.lineTo(300, -240); c.fill(); c.fillRect(-300, -24, 600, 40);
    c.fillStyle = "#9674b5"; c.beginPath(); c.moveTo(-54, -240); c.bezierCurveTo(-84, -130, -120 - b * 50, -80, -150 - b * 40, -24); c.lineTo(-300, -24); c.lineTo(-300, -240); c.fill();
    if (rot > 0.02) { const a = c.globalAlpha; c.globalAlpha = a * 0.8 * rot; c.fillStyle = "#ff2f3d"; c.fillRect(-300, H, 600, 240); c.globalAlpha = a; }
    c.beginPath(); c.rect(-300, mix(6, H, glut), 600, 260); c.clip();
    const X = ([x, y]) => x * (1 + b * 0.62 * Math.sin(clamp(-y / 190, 0, 1) * Math.PI));
    for (const [w, col] of [[17, INK], [10, F[0]], [5, F[1]]]) for (const n of [1, 2, 3, 4]) { c.beginPath(); for (const l of RISSE) if (l[n]) { c.moveTo(X(l[n - 1]), l[n - 1][1]); c.lineTo(X(l[n]), l[n][1]); } strich(c, w * (1.2 - n * 0.2), col); }
  });
  shape(c, form, null, INK, L + 2);
}
function gesicht(c, p, F) {
  const { t, k, b, los } = p, y = -146 - b * 6, m = los ? back(k / 0.12) : 0, satt = t > RUELPS + 0.12, kulle = !los && t > STILL;
  for (const f of [-1, 1]) {
    // Backen mit Glanzlicht
    shape(c, ell(f * (76 + b * 58), y + 34 - b * 8, 19 + b * 30, 14 + b * 30), b > 0.12 ? "#ff8f86" : "#e07fa0", b > 0.5 ? "#c81f3a" : null, 4);
    if (b > 0.3) shape(c, ell(f * (76 + b * 58) - 14, y + 16 - b * 8, 11 * b, 6 * b, -0.5), "#ffd6cf", null);
    const x = f * 36;
    if (kulle || (!los && p.druck < 0.45) || p.schluck > 0.5) {
      const r = kulle ? 28 : 23, px = kulle ? 0 : p.druck > 0.15 ? -f * 9 : 0, py = kulle ? 0 : p.druck > 0.15 ? 2 : -9;   // erst Blick zum Ball, dann schielen, zuletzt Kulleraugen
      shape(c, ell(x, y, r, r * 1.1), "#fff", INK, 5); shape(c, ell(x + px, y + py, kulle ? 6 : 10), INK, null); if (!kulle) shape(c, ell(x + px + 4, y + py - 4, 3.5), "#fff", null);
      c.beginPath(); c.moveTo(f * 60, y - (kulle ? 40 : 30)); c.lineTo(f * 20, y - (kulle ? 46 : 36) + (p.druck > 0.15 && !kulle ? 12 : 0)); strich(c, 11, INK);
    } else {
      c.beginPath();
      if (satt) c.arc(x, y - 6, 19, Math.PI * 0.1, Math.PI * 0.9); else if (los) c.arc(x, y + 10, 21, Math.PI * 1.06, Math.PI * 1.94);
      else { c.moveTo(f * 60, y - 18); c.lineTo(f * 20, y + 2); c.lineTo(f * 58, y + 17); }
      strich(c, 12, INK);
    }
  }
  const my = y + 40;
  if (!los || p.schluck > 0.5) {
    c.beginPath(); c.moveTo(-18, my + 6); c.quadraticCurveTo(-9, my + 6 - 12 * b, 0, my + 6); c.quadraticCurveTo(9, my + 6 + 12 * b, 18, my + 6); strich(c, 11, INK);
  } else if (t > RUELPS && !satt) { shape(c, ell(0, my + 12, 21, 25), "#2a1233", INK, L + 1); shape(c, ell(0, my + 25, 12, 8), F[0], null); }
  else if (satt) { c.beginPath(); c.arc(0, my - 14, 32, Math.PI * 0.18, Math.PI * 0.82); strich(c, 11, INK); }
  else {
    // erst ein langer Schrei, dann lautes Lachen
    const h = mix(92, 62 + 9 * Math.sin(k * 34), smooth(k / 0.2)) * m, w = mix(36, 52, smooth(k / 0.2)) * m;
    const maul = q => { q.moveTo(-w, my - 6); q.quadraticCurveTo(0, my + 5, w, my - 6); q.bezierCurveTo(w, my + h * 0.75, w * 0.5, my + h, 0, my + h); q.bezierCurveTo(-w * 0.5, my + h, -w, my + h * 0.75, -w, my - 6); };
    shape(c, maul, "#2a1233", null); inside(c, maul, () => { shape(c, ell(0, my + h, w * 0.72, h * 0.4), F[0], null); c.fillStyle = "#fff"; c.fillRect(-29, my - 12, 27, 26); c.fillRect(2, my - 12, 27, 26); }); shape(c, maul, null, INK, L + 2);
  }
}
/** Rauchring: eigentlich zwei Ellipsen, hinten schmaler als vorn */
function rauchring(c, t) {
  const k = clamp((t - RUELPS) / 0.36, 0, 1), g = back(k * 1.6) * (1 - smooth((k - 0.72) / 0.28)); if (g < 0.05 || k <= 0) return;
  at(c, 0, H - 30 - 58 * eo(k), 0.06, g, () => {
    const r = 44 + 34 * k; c.beginPath(); c.ellipse(0, 0, r, r * 0.4, 0, 0, TAU); strich(c, 35, INK); strich(c, 24, "#b4c0da");
    c.beginPath(); c.ellipse(-2, -4, r, r * 0.4, 0, 0, TAU); strich(c, 12, "#fff");
  });
}

export default {
  dur: ENDE, still: 1.26, hoch: 368, ball: true, react: { opp: "vulkanruss" },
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
          c.lineJoin = c.lineCap = "round"; c.fillStyle = "rgba(38,31,46,.82)";
          for (const [x, y, g] of [[-0.62, 0.36, 0.26], [0.72, 0.3, 0.2], [0.34, 0.76, 0.2], [-0.16, -0.62, 0.16], [0.66, -0.42, 0.17], [-0.74, -0.24, 0.15]]) {
            c.beginPath(); for (let i = 0; i < 22; i++) { const w = i / 22 * TAU, d = r * g * (1 + 0.24 * Math.sin(w * 3 + x * 9) + 0.16 * Math.sin(w * 5 + y * 7)); c.lineTo(X + x * r + Math.cos(w) * d * 1.15, Y + y * r + Math.sin(w) * d); } c.fill();
          }
          for (const f of [-1, 1]) {
            const x = ax + f * r * 0.28; shape(c, ell(x, Y, r * 0.27), "#fff", INK, 4); shape(c, ell(x, Y + r * 0.02, r * 0.075), INK, null);
          }
        },
        front(c) {
          // Qualm steigt links und rechts vom Ball auf
          for (const [f, o] of [[-1, 0], [1, 0.3], [-1, 0.5], [1, 0.8]]) { const d = (h * 1.7 + o) % 1; if (h * 1.7 + o > o + 0.05) wolke(c, X + f * r * (0.8 + 0.25 * d), Y - r * (0.8 + 1.05 * d), r * 0.46 * Math.sin(d * Math.PI) ** 0.6, false); }
        },
      };
    },
  },
  start(s, a) { s.X = frei(s, [142, 160, 560, 640, 720, 480, 400, 320], 112); a.shake(14); staub(s, a, s.X, 200, 18); },
  back(c, s, a) {
    const p = lage(s, a.calm), F = lava(s), { t, k, los } = p; if (t < 0.02) return;
    einmal(s, "plopp", POP, () => { a.shake(34); staub(s, a, s.X, 230, 14); });
    STUFEN.forEach((z, n) => einmal(s, "stufe" + n, z, () => a.shake(5 + n * 3)));
    feld(c, s, () => {
      const y0 = H * p.sy * p.auf, hell = los ? (a.calm ? 0.8 : Math.exp(-k * 2.2)) * (1 - p.weg) : 0; c.translate(s.X + p.zit, 0);
      // Lichtschein auf dem Rasen, dunkler Rauch, Lava
      if (los) {
        c.save(); c.globalAlpha *= hell; blit(c, layer("vulkan-schein" + s.i, -520, -80, 520, 130, q => glow(q, 0, 25, 520, s.i ? "70,200,255" : "255,176,50", 0.95, 0.2), 0.4)); c.restore();
        const q = eo(k / 0.45), z = 1 - smooth((t - 1.3) / 0.2);
        for (const [x, y, r] of [[-236, -268, 74], [240, -262, 72], [-128, -330, 104], [136, -334, 106], [0, -380, 120]]) wolke(c, x * q, mix(y0, y - k * 40, q), r * q * z, true);
        if (k < 0.1) shape(c, star(0, y0 - 8, 70 + k * 500, 130 + k * 1100, 11, 0.2, 0.7), F[2], INK, L + 1);
        if (!a.calm) brocken(c, s, a, y0, F);
        fontaene(c, s, a, y0 + 12, F);
      }
      // Dampf zischt mit jeder Stufe aus den Seiten
      if (!los && !a.calm) STUFEN.forEach((z, n) => { const d = (t - z) / 0.24; if (d > 0 && d < 1) for (const f of [-1, 1]) for (const v of [0, 0.35]) wolke(c, f * (92 + n * 14 + 105 * eo(d) * (1 - v)), -186 - 34 * d - n * 5, (20 + n * 9) * Math.sin(Math.min(1, d * 1.15) * Math.PI) ** 0.6 * (1 - v), false); });
      c.save(); c.beginPath(); c.rect(-700, -900, 1400, 912); c.clip(); c.translate(0, 290 * p.weg * p.sy);
      c.transform(p.sx * mix(0.5, 1, p.auf), 0, p.neig, p.sy * p.auf, 0, 0);
      shape(c, ell(0, H, 64, 19), F[los ? 2 : 1], INK, L);
      if (!los) drawBall(c, s.skin, Math.sin(t * 40) * p.druck * (t < STILL ? 2 : 0), H - 15 - p.druck * 13, 46, 0.25);
      fels(c, s, p, F);
      const lauf = 1 + (los ? eo(k / 0.4) * 0.95 : 0); shape(c, guss(lauf), F[0], INK, L); c.beginPath(); c.moveTo(-57, H + 11); c.quadraticCurveTo(0, H + 30, 57, H + 11); strich(c, 10, F[1]);
      gesicht(c, p, F); c.restore();
      if (!a.calm && t > RUELPS) rauchring(c, t);
      at(c, 0, 0, 0, Math.min(1, p.auf) * (1 - smooth((t - 1.54) / 0.04)), () => soden(c));
      // letztes Wölkchen aus dem Rasen
      const l = clamp((t - 1.49) / 0.11, 0, 1); if (l > 0 && !a.calm) for (const [x, r] of [[-58, 30], [0, 44], [62, 28]]) wolke(c, x * (1 + l * 0.6), -22 - 74 * l, r * Math.sin(l * Math.PI) ** 0.7, false);
    });
  },
  front(c, s, a) {
    const { t } = s, k = t - POP, F = lava(s); if (k < 0) return;
    feld(c, s, () => {
      const ort = i => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
      // warmer Schein auf den Figuren, auf der Seite des Vulkans
      const hell = (a.calm ? 0.5 : Math.exp(-k * 3.4)) * aus(s); c.save(); c.globalAlpha *= hell;
      for (const i of [0, 1]) blit(c, layer("vulkan-licht" + s.i, -70, -70, 70, 70, q => glow(q, 0, 0, 70, s.i ? "110,225,255" : "255,205,80", 0.6), 0.5), ort(i) + Math.sign(s.X - ort(i)) * 34, -78 / s.gr); c.restore();
      // Ball: im Bogen dicht an der Kamera vorbei, landet, hopst einmal und bleibt liegen
      const zx = ort(1 - s.i), zy = -125 / s.gr - 31, q = clamp(k / (LAND - POP), 0, 1), h = t - LAND;
      const bahn = u => [mix(s.X, zx, u ** 0.9), Math.max(-368 + 52 + 44 * Math.sin(u * Math.PI), mix(H - 40, zy, u ** 1.7) - 150 * u * (1 - u)), mix(44, 36, u) + 42 * Math.sin(u * Math.PI) ** 1.4];
      const [x, y, r] = bahn(q);
      if (q < 1) {
        const pt = Array.from({ length: 21 }, (_, n) => { const u = q - 0.5 * n / 20; return u < 0 || n > 17 ? null : [...bahn(u), n]; }).filter(Boolean);
        for (const [z, o, col] of [[1.2, 7, INK], [1.2, 0, F[0]], [0.92, 0, F[1]], [0.55, 0, F[2]]]) { c.fillStyle = col; for (const [u, v, g, n] of pt) { c.beginPath(); c.arc(u, v + Math.sin(n * 1.7 - t * 40) * n * 0.5, g * z * (1 - n / 21) + o, 0, TAU); c.fill(); } }
      }
      einmal(s, "tock", LAND, () => a.shake(16));
      const hop = h > 0 && t < RUHT ? Math.sin(h / (RUHT - LAND) * Math.PI) * 62 : 0, platt = h > 0 && h < 0.05 ? 0.2 : t > RUHT ? 0.12 * Math.exp((RUHT - t) * 30) : 0;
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
    osc("sawtooth", 105, 62, 0.17, 0.3, RUELPS); osc("square", 78, 52, 0.17, 0.12, RUELPS + 0.01);   // Rülpser
    osc("triangle", 620, 150, 0.2, 0.14, SCHLAFF); noise(0.2, 0.16, "highpass", 2200, 0.7, SCHLAFF, 900);   // Luft raus
  },
};
