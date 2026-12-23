// Omas Strickpulli: Oma strickt im Schaukelstuhl, hält stolz einen Pulli mit dem Gesicht des Torschützen hoch und stülpt ihn dem Gegner über; dann zieht sie am Faden, der Pulli ribbelt auf, und übrig bleiben Rollkragen und dicke Socken
import { drawWornShoe } from "/js/ui/render/art.js";
import { COL, G, INK, L, TAU, at, back, blit, box, clamp, drawHead, einmal, ell, eo, feld, inside, layer, mix, rohr, shade, shape, smooth, strich, GOAL_W, W } from "/skizzen/h.js";
const HAUT = "#f6c7a0", JACKE = "#8d5be0", JACKE2 = "#6b3fbd", ROCK = "#19b59b", HAAR = "#eef0fa", HAAR2 = "#c3c9e2", ROSA = "#ff5b8c", HOLZ = "#b9602f", HOLZ2 = "#7d3b1c", CREME = "#fff4dc", ROT = "#ff3f74", RIPPE = "rgba(0,0,40,.2)";
const HOCH = 365, HO = 160, KRAGEN = HO + 24, FUSS = 14, TIEF = 22, MINI = 0.46;   // Höhe der Zeichnung, Schulter und Kragen des Pullis, Luft unter dem Saum, Absenkung des Sitzes, Pulli auf den Nadeln
const ZEIG = 0.38, HUPF = 0.42, WURF = 0.54, DRUEBER = 0.63, LANDE = 0.72, PLOPP = 0.86, LACH = 0.95, ZIEH = 1.08, FREI = 1.31, STILL = 1;
let S = null;

const abstand = (s, px) => (px - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir;   // Welt-x eines Spielers -> Abstand zum Tor
/** So weit vom Tor reicht das Bild während der Kamerafahrt des Tor-Moments (momentCam) */
const bildrand = t => W / (t < 0.55 ? 1.42 - 0.1 * smooth((t - 0.1) / 0.45) : 1.32 - 0.24 * smooth((t - 0.55) / 0.4)) - GOAL_W - 20;
/** Größe des Pullis in der Welt: so groß, dass der Kopf darüber noch unter das Band passt */
const weite = s => clamp((HOCH * 0.93 * s.gr - 115) / KRAGEN, 0.6, 1.02);
const ribbel = t => clamp((t - ZIEH) / (FREI - ZIEH), 0, 1) ** 1.25;
/** Höhe des Pullis, 1 = glatt: staucht beim Landen und federt nach, auch wenn der Kopf herausploppt */
const feder = t => 1 - 0.3 * Math.cos((t - LANDE) * 36) * Math.exp((LANDE - t) * 15) + (t > PLOPP ? 0.14 * Math.sin((t - PLOPP) * 34) * Math.exp((PLOPP - t) * 11) : 0);

const herz = (x, y, r) => q => { q.moveTo(x, y + r); q.bezierCurveTo(x - r * 1.9, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.45); q.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.9, y - r * 0.2, x, y + r); q.closePath(); };
const maschen = (c, x0, y0, x1, y1, m, col, w) => { c.beginPath(); for (let y = y0; y < y1; y += m * 0.8) for (let x = x0; x < x1; x += m) { c.moveTo(x, y); c.lineTo(x + m / 2, y + m * 0.5); c.lineTo(x + m, y); } strich(c, w, col); };
/** Weißer Rand hinter einer Form (mit Fläche) oder einem Rohr der Breite w */
const saum = (c, path, w) => (w ? (c.beginPath(), path(c), strich(c, w + 18, "#fff")) : shape(c, path, "#fff", "#fff", 16));
const hand = (c, x, y) => shape(c, ell(x, y, 16, 15), HAUT, INK, 4);
const nadel = (c, x, y, rot, len) => at(c, x, y, rot, 1, () => { rohr(c, q => { q.moveTo(-26, 0); q.lineTo(len, 0); }, 8, "#ffd257"); shape(c, ell(-28, 0, 10), ROSA, INK, 4); });
const bommel = (c, x, y, r) => shape(c, q => { for (let i = 0; i < 20; i++) { const w = i / 20 * TAU, k = i % 2 ? r * 0.84 : r * 1.08; q[i ? "lineTo" : "moveTo"](x + Math.cos(w) * k, y + Math.sin(w) * k); } q.closePath(); }, "#fff", INK, 4);
/** Comicwölkchen am Boden, k: 0 frisch bis 1 verpufft */
const wolken = (c, x, k, r) => { if (k <= 0 || k >= 1) return; for (const [rand, col] of [[L, INK], [0, "#fff"]]) { c.fillStyle = col; c.beginPath(); for (const f of [-1, 1]) for (const [dx, dy, d] of [[-0.9, 0, 0.7], [0, -0.35, 1], [1, 0, 0.75]]) { const v = r * (1 - k * k), g = v * d, px = x + f * r * (3 + eo(k) * 1.2) + dx * v, py = dy * v - g * 0.7 - k * r * 0.4; c.moveTo(px, py); c.arc(px, py, g + rand, 0, TAU); } c.fill(); } };
const masche = (c, col) => rohr(c, q => { q.arc(0, 0, 9, 0.4, 5); q.lineTo(14, -10); }, 5, col);
/** Kulleraugen über dem gezeichneten Gesicht, Blick ax, ay von -1 bis 1 */
const kuller = (c, x, y, r, dir, ax, ay, glanz = 0.13) => { for (const f of [-1, 1]) { const u = x + dir * r * 0.14 + f * r * 0.29, v = y - r * 0.04, g = r * 0.27; shape(c, ell(u, v, g, g * 1.12), "#fff", INK, 4); shape(c, ell(u + ax * g * 0.45, v + ay * g * 0.5, g * (0.36 + glanz * 0.5)), INK, null); shape(c, ell(u + ax * g * 0.45 + 2, v + ay * g * 0.5 - 3, g * glanz), "#fff", null); } };

const leib = q => { q.moveTo(-46, -HO - 8); q.bezierCurveTo(-84, -HO - 4, -108, -HO + 12, -116, -HO + 46); q.bezierCurveTo(-120, -92, -138, -56, -124, -26); q.quadraticCurveTo(-120, -8, -108, -4); q.quadraticCurveTo(0, 14, 108, -4); q.quadraticCurveTo(120, -8, 124, -26); q.bezierCurveTo(138, -56, 120, -92, 116, -HO + 46); q.bezierCurveTo(108, -HO + 12, 84, -HO - 4, 46, -HO - 8); q.closePath(); };
const bund = q => { q.moveTo(-124, -34); q.quadraticCurveTo(0, -14, 124, -34); q.quadraticCurveTo(122, -8, 108, -2); q.quadraticCurveTo(0, 16, -108, -2); q.quadraticCurveTo(-122, -8, -124, -34); q.closePath(); };

const KRAGENFORM = box(-58, -KRAGEN, 116, 34, 15);
const kragen = c => blit(c, layer("oma-kragen", -70, -KRAGEN - 10, 70, -HO + 20, q => {
  shape(q, KRAGENFORM, CREME, null);
  inside(q, KRAGENFORM, () => { q.beginPath(); for (let x = -46; x <= 46; x += 11.5) { q.moveTo(x, -KRAGEN + 4); q.lineTo(x * 1.04, -KRAGEN + 32); } strich(q, 4, RIPPE); q.fillStyle = "rgba(10,10,50,.2)"; q.fillRect(-60, -KRAGEN + 23, 120, 14); });
  shape(q, KRAGENFORM, null, INK, L);
}));
/** Der Kopf steckt noch im Rollkragen und beult ihn aus; 0,0 = Kragenrand, h = Höhe der Beule */
const beule = (c, h) => {
  const p = q => { q.moveTo(-50, 24); q.bezierCurveTo(-78, -h * 0.5, -56, -h, -14, -h); q.quadraticCurveTo(0, -h + 9, 14, -h); q.bezierCurveTo(56, -h, 78, -h * 0.5, 50, 24); q.closePath(); };
  saum(c, p); shape(c, p, CREME, null);
  inside(c, p, () => { c.beginPath(); for (let x = -3; x <= 3; x++) { c.moveTo(x * 15, 26); c.quadraticCurveTo(x * 24, -h * 0.55, x * 3, -h + 7); } strich(c, 4, RIPPE); c.beginPath(); c.moveTo(-60, 14); c.quadraticCurveTo(0, 26, 60, 14); strich(c, 22, "rgba(10,10,50,.2)"); });
  shape(c, p, null, INK, L); shape(c, box(-17, -h - 9, 34, 15, 7), CREME, INK, 4);
};

/** Pulli, Saum bei 0,0; arm(f): 0 Ärmel hängt, 1 Ärmel oben; hinten: Rückseite ohne Gesicht. Leib und Ärmel teilen sich eine Kontur */
function pulli(c, s, arm, hinten = false) {
  const aermel = [-1, 1].map(f => {
    const h = arm(f), a = mix(1.3, -1.25, h), b = mix(0.75, 0.2, h), x = f * 88, y = -HO + 38, cx = x + f * Math.cos(b) * 62, cy = y + Math.sin(b) * 62, ex = x + f * (18 + Math.cos(a) * 104), ey = y + Math.sin(a) * mix(90, 112, h);
    return { f, ex, ey, rot: Math.atan2(ey - cy, ex - cx), P: q => { q.moveTo(x, y); q.quadraticCurveTo(cx, cy, ex, ey); } };
  });
  const faust = f => q => { q.moveTo(12, -19); q.bezierCurveTo(48, -26, 58, 26, 12, 19); q.closePath(); q.moveTo(20, -f * 14); q.ellipse(22, -f * 22, 9, 13, f * 0.5, 0, TAU); };
  const kontur = (w, col) => { for (const e of aermel) { c.beginPath(); e.P(c); strich(c, 48 + w, col); at(c, e.ex, e.ey, e.rot, 1, () => { shape(c, faust(e.f), col, col, w); shape(c, box(-10, -28, 26, 56, 9), col, col, w); }); } };
  const rumpf = (name, fn) => blit(c, layer("oma-pulli" + name + s.ch + s.col + hinten, -155, -HO - 55, 155, 26, fn));
  kontur(22, "#fff"); rumpf("rand", q => { shape(q, leib, "#fff", "#fff", 22); shape(q, leib, INK, INK, 12); shape(q, box(-64, -KRAGEN - 8, 128, 46, 18), "#fff", null); });
  kontur(12, INK);
  for (const e of aermel) {
    c.beginPath(); e.P(c); strich(c, 48, shade(s.col, -0.14));
    c.save(); c.beginPath(); e.P(c); c.lineCap = "butt"; c.setLineDash([19, 24]); c.lineDashOffset = -44; strich(c, 48, CREME); c.restore();
    c.save(); c.translate(0, 13); c.beginPath(); e.P(c); c.lineCap = "butt"; strich(c, 20, "rgba(10,10,50,.2)"); c.restore();
    at(c, e.ex, e.ey, e.rot, 1, () => { shape(c, faust(e.f), s.col, null); shape(c, box(-10, -28, 26, 56, 9), CREME, INK, 4); c.beginPath(); for (const v of [-14, 0, 14]) { c.moveTo(-3, v); c.lineTo(9, v); } strich(c, 4, RIPPE); });
  }
  rumpf("", q => {
    shape(q, leib, s.col, null);
    inside(q, leib, () => {
      q.beginPath(); q.moveTo(-140, -50); q.quadraticCurveTo(0, -30, 140, -50); strich(q, 9, CREME);
      if (!hinten) { shape(q, herz(0, -84, 82), "#fff", null); shape(q, herz(0, -86, 73), ROT, null); drawHead(q, s.ch, 0, -90, 47, { dir: 1, mood: "happy", look: 0, t: 1 }); }
      maschen(q, -138, -HO - 6, 138, -34, 12, "rgba(0,0,40,.13)", 2.4); maschen(q, -138, -HO - 3.5, 138, -34, 12, "rgba(255,255,255,.16)", 2);
      q.beginPath(); for (const f of [-1, 1]) { q.moveTo(f * 118, -98); q.quadraticCurveTo(f * 100, -92, f * 92, -78); q.moveTo(f * 126, -62); q.quadraticCurveTo(f * 108, -62, f * 96, -52); q.moveTo(f * 62, -HO + 8); q.quadraticCurveTo(f * 76, -HO + 18, f * 80, -HO + 32); } strich(q, 5, "rgba(0,0,40,.26)");   // Falten
      // Flutlicht von oben: Schatten unter Kragen, Achseln und Bauch, heller Saum auf den Schultern
      q.fillStyle = "rgba(10,10,50,.24)"; q.beginPath(); q.ellipse(0, -HO + 4, 78, 17, 0, 0, TAU); for (const f of [-1, 1]) { q.moveTo(f * 140, -112); q.quadraticCurveTo(f * 88, -104, f * 98, -20); q.lineTo(f * 140, -20); q.closePath(); } q.fill();
      q.beginPath(); for (const f of [-1, 1]) { q.moveTo(f * 62, -HO); q.quadraticCurveTo(f * 98, -HO + 6, f * 110, -HO + 34); } strich(q, 8, "rgba(255,255,255,.5)");
      q.beginPath(); q.moveTo(-124, -36); q.quadraticCurveTo(0, -16, 124, -36); strich(q, 14, "rgba(10,10,50,.2)");
    });
    q.beginPath(); for (const f of [-1, 1]) { q.moveTo(f * 104, -HO + 16); q.quadraticCurveTo(f * 116, -HO + 34, f * 118, -88); } strich(q, 4, INK);   // Ärmelnaht
    shape(q, bund, CREME, INK, 4); inside(q, bund, () => { q.beginPath(); for (let x = -112; x < 120; x += 14) { q.moveTo(x, -22); q.lineTo(x * 0.97, 12); } strich(q, 4, RIPPE); q.beginPath(); q.moveTo(-120, 0); q.quadraticCurveTo(0, 17, 120, 0); strich(q, 9, "rgba(10,10,50,.18)"); });
  });
  kragen(c);
}
/** Dicke Ringelsocken, 0,0 am Boden; heb(f): so weit heben sich die Zehen */
const socken = (c, s, heb) => { for (const f of [-1, 1]) at(c, f * 21, 0, -heb(f), f, () => {
  const p = q => { q.moveTo(-16, -44); q.lineTo(14, -44); q.lineTo(15, -28); q.bezierCurveTo(48, -34, 50, 3, 28, 3); q.lineTo(-8, 3); q.quadraticCurveTo(-21, 1, -16, -44); q.closePath(); };
  shape(c, p, "#fff", "#fff", 14); shape(c, p, s.col, null);
  inside(c, p, () => { c.beginPath(); c.moveTo(-20, -31); c.lineTo(18, -31); c.moveTo(-20, -18); c.quadraticCurveTo(8, -20, 20, -34); strich(c, 6, CREME); shape(c, ell(42, -10, 14, 22), CREME, INK, 3); shape(c, ell(-13, 1, 12, 12), CREME, INK, 3); c.beginPath(); c.moveTo(-20, 3); c.lineTo(50, 3); strich(c, 8, "rgba(10,10,50,.24)"); });
  shape(c, p, null, INK, 4); shape(c, box(-21, -56, 41, 16, 6), CREME, INK, 4); c.beginPath(); for (const x of [-11, -1, 9]) { c.moveTo(x, -52); c.lineTo(x, -44); } strich(c, 3, RIPPE);
}, 1); };

/** Omas Kopf, Mitte 0,0, schaut nach rechts */
function kopf(c, t, froh) {
  blit(c, layer("oma-haar", -80, -110, 80, 80, q => {
    shape(q, ell(-20, -66, 31, 28), HAAR, INK, L); q.beginPath(); q.arc(-20, -66, 17, 0.4, 4.6); strich(q, 5, HAAR2); q.beginPath(); q.arc(-18, -64, 7, 2, 7); strich(q, 4, HAAR2);
    shape(q, box(-44, -52, 46, 12, 6), ROSA, INK, 4); shape(q, ell(-6, -4, 61, 56), HAAR, INK, L + 1); shape(q, ell(8, 10, 49, 46), HAUT, INK, 4);
    shape(q, u => { u.moveTo(12, -46); u.bezierCurveTo(-24, -60, -62, -28, -52, 26); u.bezierCurveTo(-40, 24, -36, 4, -30, -10); u.bezierCurveTo(-10, -14, 6, -26, 12, -46); u.bezierCurveTo(20, -26, 38, -16, 54, -10); u.bezierCurveTo(52, -34, 34, -50, 12, -46); u.closePath(); }, HAAR, INK, 4);
    q.beginPath(); q.moveTo(-2, -42); q.bezierCurveTo(-24, -40, -40, -20, -42, 4); q.moveTo(24, -38); q.quadraticCurveTo(36, -32, 44, -22); strich(q, 4, HAAR2);
    shape(q, ell(-42, 22, 10, 12), HAUT, INK, 4); shape(q, ell(-43, 39, 6), "#ffe14d", INK, 3);
    q.globalAlpha = 0.55; shape(q, ell(-16, 30, 11, 8), "#ff7d8f", null); shape(q, ell(46, 30, 8, 8), "#ff7d8f", null);
  }));
  const zwinker = t > LACH + 0.04, tief = froh ? 0.2 : t < ZEIG ? 0.7 : -0.5;
  for (const x of [-6, 34]) {
    shape(c, ell(x, 6, 19), "#fff", null);
    if (froh && (x > 0 || !zwinker)) { c.beginPath(); c.arc(x, 13, 10, Math.PI * 1.1, Math.PI * 1.9); strich(c, 6, INK); }
    else { shape(c, ell(x + 6, 7 + tief * 9, 9, 10), INK, null); shape(c, ell(x + 9, 3 + tief * 9, 3), "#fff", null); }
    c.beginPath(); c.arc(x, 6, 19, 0, TAU); strich(c, 9, INK); strich(c, 4.5, ROSA);
  }
  c.beginPath(); c.moveTo(-24, 4); c.lineTo(-38, 14); strich(c, 5, INK);
  const br = t < ZEIG ? 7 : -5; c.beginPath(); c.moveTo(-20, -20 - br * 0.6); c.lineTo(4, -21 + br); c.moveTo(24, -21 + br); c.lineTo(46, -20 - br * 0.6); strich(c, 6, "#a9afcc");
  shape(c, ell(17, 21, 8, 7), shade(HAUT, -0.12), INK, 3.5);
  if (t < ZEIG) { c.beginPath(); c.moveTo(0, 38); c.quadraticCurveTo(16, 42, 32, 35); strich(c, 5, INK); shape(c, q => { q.moveTo(18, 39); q.lineTo(33, 35); q.quadraticCurveTo(38, 51, 28, 52); q.quadraticCurveTo(19, 52, 18, 39); }, "#ff7d8f", INK, 4); return; }   // Zunge raus vor Eifer
  const m = q => { q.moveTo(-8, 32); q.quadraticCurveTo(16, 38, 38, 32); q.quadraticCurveTo(34, 56, 15, 56); q.quadraticCurveTo(-4, 55, -8, 32); q.closePath(); };
  shape(c, m, "#8c1f3a", null); inside(c, m, () => { shape(c, box(-8, 30, 48, 10, 2), "#fff", null); shape(c, ell(16, 57, 13, 8), "#ff7d8f", null); }); shape(c, m, null, INK, 4);
}

// Der Schaukelstuhl als Rohre [Pfad, Breite, Farbe] und Bretter [Pfad]
const ROHRE = [...[-92, -62, -32].map(x => [q => { q.moveTo(x + 6, -62); q.lineTo(x - 14, -214); }, x === -62 ? 8 : 12, HOLZ]), [q => { q.moveTo(-74, -56); q.lineTo(-82, -14); q.moveTo(46, -56); q.lineTo(56, -14); }, 13, HOLZ2], [q => { q.moveTo(-150, -34); q.quadraticCurveTo(-10, 22, 136, -38); }, 14, HOLZ]];
const BRETTER = [q => { q.moveTo(-120, -206); q.quadraticCurveTo(-84, -256, -30, -214); q.lineTo(-35, -188); q.quadraticCurveTo(-82, -214, -114, -182); q.closePath(); }, box(-98, -68, 164, 18, 8)];
const stuhl = c => blit(c, layer("oma-stuhl", -170, -270, 150, 20, q => {
  for (const [p, w, col] of ROHRE) rohr(q, p, w, col);
  for (const p of BRETTER) shape(q, p, HOLZ, INK, L);
  q.beginPath(); q.moveTo(-138, -33); q.quadraticCurveTo(-10, 16, 124, -37); q.moveTo(-88, -63); q.lineTo(56, -63); q.moveTo(-108, -205); q.quadraticCurveTo(-80, -238, -44, -212); strich(q, 3.5, "#eda063");
}));
const ROCKFORM = q => { q.moveTo(-74, -130); q.bezierCurveTo(-20, -152, 50, -150, 86, -126); q.bezierCurveTo(108, -112, 106, -92, 102, -70); q.quadraticCurveTo(78, -60, 52, -68); q.bezierCurveTo(46, -80, 34, -86, 18, -86); q.lineTo(-74, -86); q.closePath(); };
const JACKENFORM = q => { q.moveTo(-34, -196); q.bezierCurveTo(-80, -186, -86, -130, -76, -102); q.quadraticCurveTo(-30, -90, 20, -110); q.bezierCurveTo(30, -150, 26, -186, 4, -196); q.closePath(); };
const rock = c => blit(c, layer("oma-rock", -100, -215, 120, -40, q => {
  shape(q, ROCKFORM, ROCK, null); inside(q, ROCKFORM, () => {
    q.fillStyle = "rgba(10,10,60,.2)"; q.beginPath(); q.moveTo(-80, -104); q.bezierCurveTo(0, -104, 60, -112, 74, -50); q.lineTo(-80, -50); q.fill();
    q.fillStyle = "#fff"; for (const [x, y] of [[-46, -98], [-8, -104], [28, -122], [56, -130], [62, -100], [88, -108], [74, -76], [28, -96]]) { q.beginPath(); q.arc(x, y, 5, 0, TAU); q.fill(); }
    q.beginPath(); q.moveTo(20, -139); q.quadraticCurveTo(70, -138, 94, -112); strich(q, 5, "rgba(255,255,255,.4)"); q.beginPath(); q.moveTo(104, -74); q.quadraticCurveTo(78, -64, 50, -72); strich(q, 6, CREME);
  }); shape(q, ROCKFORM, null, INK, L);
}));
/** Strickjacke mit Bündchen und Spitzenkragen */
const jacke = c => blit(c, layer("oma-jacke", -100, -215, 60, -80, q => {
  shape(q, JACKENFORM, JACKE, null); inside(q, JACKENFORM, () => {
    q.fillStyle = "rgba(20,0,70,.24)"; q.beginPath(); q.moveTo(-90, -190); q.quadraticCurveTo(-66, -120, 30, -124); q.lineTo(30, -80); q.lineTo(-100, -80); q.fill(); maschen(q, -84, -194, 30, -110, 11, "rgba(20,0,70,.13)", 2.2);
    q.beginPath(); q.moveTo(-80, -104); q.quadraticCurveTo(-30, -93, 24, -114); strich(q, 16, "#b48cf5"); q.beginPath(); q.moveTo(-72, -128); q.bezierCurveTo(-76, -160, -58, -184, -36, -190); strich(q, 7, "rgba(255,255,255,.35)");
  }); shape(q, JACKENFORM, null, INK, L);
  for (const y of [-166, -146, -127]) shape(q, ell(12, y, 5), "#ffe14d", INK, 3);
  for (const x of [-34, -16, 2]) shape(q, ell(x, -190, 12, 9), "#fff", INK, 3.5);
}));
/** Unterschenkel mit Ringelstrumpf und Bommelpantoffel, w: Schwung nach vorn */
const bein = (c, x, w, rand) => at(c, x, -58, -w, 1, () => {
  const p = q => { q.moveTo(0, 0); q.lineTo(3, 32); }, schuh = ell(13, 38, 24, 12);
  if (rand) { saum(c, p, 18); saum(c, schuh); return; }
  rohr(c, p, 18, "#fff"); c.beginPath(); for (const y of [8, 21]) { c.moveTo(-8, y); c.lineTo(11, y); } c.save(); c.lineCap = "butt"; strich(c, 6, ROSA); c.restore(); shape(c, schuh, ROSA, INK, L); bommel(c, 25, 29, 9);
});
/** Wollknäuel, Radius 48: Fadenlagen in drei Richtungen, die sich überdecken */
const knaeuel = (c, col) => blit(c, layer("oma-knaeuel" + col, -54, -54, 54, 54, q => {
  const rund = ell(0, 0, 48); shape(q, rund, col, null);
  inside(q, rund, () => { for (const [w, y0, y1] of [[0.5, -44, 44], [-0.75, -8, 50], [1.75, 4, 50]]) at(q, 0, 0, w, 1, () => {
    const lage = u => { u.moveTo(-60, y0); u.quadraticCurveTo(0, y0 - 20, 60, y0); u.lineTo(60, y1); u.quadraticCurveTo(0, y1 + 14, -60, y1); u.closePath(); };
    shape(q, lage, col, shade(col, -0.45), 5);
    for (const [d, b, f] of [[0, 3.5, shade(col, -0.32)], [4, 2.5, shade(col, 0.35)]]) { q.beginPath(); for (let y = y0 + 9; y < y1; y += 9) { q.moveTo(-60, y + d); q.quadraticCurveTo(0, y + d + mix(-20, 14, (y - y0) / (y1 - y0)), 60, y + d); } strich(q, b, f); }
  }); });
  shape(q, rund, null, INK, L);
}));
const KORBFORM = q => { q.moveTo(-66, -52); q.lineTo(66, -52); q.quadraticCurveTo(66, -4, 48, 6); q.lineTo(-48, 6); q.quadraticCurveTo(-66, -4, -66, -52); q.closePath(); };
/** Omas Wollkorb: deckt den Bodenring dort, wo der Gegner weggehüpft ist */
const korb = (c, s) => {
  saum(c, KORBFORM); for (const [x, y] of [[-34, -62], [6, -74], [40, -60]]) saum(c, ell(x, y, 27));
  nadel(c, 26, -128, 1.9, 60); nadel(c, -30, -124, 1.2, 60);
  for (const [x, y, col] of [[6, -74, CREME], [-34, -62, ROSA], [40, -60, s.col]]) at(c, x, y, x, 0.58, () => knaeuel(c, col));
  blit(c, layer("oma-korb", -80, -70, 80, 14, q => {
    shape(q, KORBFORM, "#d98a45", null);
    inside(q, KORBFORM, () => { for (let z = 0; z < 5; z++) for (let i = -5; i < 6; i++) shape(q, box(i * 26 + z % 2 * 13 - 12, -46 + z * 11, 24, 10, 5), z > 2 ? "#c4743a" : "#eda863", HOLZ2, 2.5); });
    shape(q, KORBFORM, null, INK, L); shape(q, box(-72, -60, 144, 15, 7), "#eda863", INK, L);
  }));
};

/** Der fertige Pulli zwischen Nadeln und Landung (Saum x, y, Größe sx, sy, Drehung): hochhalten, über den Gegner heben, herunterziehen */
function stueck(s, t, mx) {
  const g = weite(s) / s.gr, z = back((t - ZEIG) / 0.13), h = smooth((t - WURF) / (DRUEBER - WURF)), k = clamp((t - DRUEBER) / (LANDE - DRUEBER), 0, 1) ** 2, sc = mix(mix(MINI, 0.84, z), g, h), ruck = Math.sin((t - ZEIG) * 30) * Math.exp((ZEIG - t) * 12);
  const ueber = Math.min(128 / s.gr, HOCH * 0.95 - KRAGEN * g), wende = Math.cos(clamp((t - ZEIG) / 0.12, 0, 1) * Math.PI);
  return { x: mix(mx + s.f * mix(96, 212, z), s.V / s.gr, h), y: mix(mix(mix(-40, -120, z), -ueber, h), -FUSS, k), g: sc, sx: sc * Math.max(0.1, Math.abs(wende)), sy: sc * (1 + 0.14 * Math.sin(k * Math.PI)), rot: s.f * (0.1 + ruck * 0.1) * (1 - h), hinten: wende > 0, k, ruck };
}
const HUEFTE = [-40, -108];
/** Punkt am Oberkörper, der sich um w aus der Hüfte nach vorn beugt */
const beuge = (w, [x, y]) => { const u = x - HUEFTE[0], v = y - HUEFTE[1]; return [HUEFTE[0] + u * Math.cos(w) - v * Math.sin(w), HUEFTE[1] + u * Math.sin(w) + v * Math.cos(w)]; };
// Schultern und Armhaltungen [Ellbogen x, y, Hand x, y]: stricken, jubeln, am Faden kurbeln, auf die Knie klopfen
const SCHULTER = [[-34, -166], [0, -168]], STRICK = [[4, -112, 48, -140], [66, -112, 136, -146]], JUBEL = [[-84, -196, -88, -250], [62, -152, 98, -222]], KURBEL = [[14, -98, 82, -138], [48, -108, 104, -152]], KLOPF = [[8, -84, 92, -112], [62, -98, 118, -116]];
/** Alles, was Oma gerade tut: Ort, Schaukeln, Oberkörper, Arme (vorn, hinten) */
function lage(s, a) {
  const t = s.t, leben = a.calm ? 0 : 1, froh = t < LANDE ? 0 : back((t - LANDE) / 0.16), lacht = smooth((t - FREI + 0.02) / 0.09), zug = smooth((t - ZIEH + 0.06) / 0.08) * (1 - lacht), z = t < ZEIG ? Math.sin(t * 58) * leben : 0, runter = smooth((t - DRUEBER) / (LANDE - DRUEBER));
  // Sie plumpst mitsamt Stuhl von oben ins Bild, staucht und schaukelt aus
  const fall = 1 - clamp(t / 0.11, 0, 1) ** 2, y = -fall * 430, sy = 1 - (t > 0.11 ? 0.2 * Math.cos((t - 0.11) * 34) * Math.exp((0.11 - t) * 13) : -0.12) - 0.08 * lacht;
  const wipp = t < ZEIG ? Math.sin(t * 15) * 0.05 : t < LANDE ? mix(-0.1 * back((t - ZEIG) / 0.14), 0.12, runter) : mix(0.12, -0.07, froh) + leben * (Math.sin((t - LANDE) * 13) * 0.05 * (1 - zug) + Math.sin((t - ZIEH) * 34) * 0.045 * zug) + 0.1 * lacht;
  const vor = t < ZEIG ? 0.05 + z * 0.01 : t < LANDE ? mix(0.05, 0.24, back((t - ZEIG) / 0.16)) + 0.16 * runter : mix(0.4, -0.04, froh) + zug * (0.1 + 0.13 * Math.sin((t - ZIEH) * 34)) + lacht * (0.62 + 0.05 * Math.sin(t * 40) * leben);
  const soll = s.O - s.f * s.gr * 50 * smooth((t - WURF) / 0.12), x = (a.calm ? soll : Math.min(soll, bildrand(t) - (s.f < 0 ? 158 : 112) * s.gr)) / s.gr, p = t < ZEIG || t >= LANDE ? null : stueck(s, t, x);
  const arme = [0, 1].map(i => {
    const [sx, sy] = beuge(vor, SCHULTER[i]), w = (t - ZIEH) * 42 + i * Math.PI, wink = Math.sin(t * 24 + i * 2) * 7 * leben * (1 - zug - lacht), klatsch = -Math.abs(Math.sin((t - FREI) * 20 + i * 1.6)) * 20 * lacht * leben;
    const tut = t < ZEIG ? STRICK[i].map((v, n) => v + (n === 2 ? z * 5 * (1 - 2 * i) : n === 3 ? z * 8 * (1 - 2 * i) : 0)) : JUBEL[i].map((v, n) => mix(mix(v, KURBEL[i][n], zug), KLOPF[i][n], lacht) + (n === 2 ? Math.cos(w) * 16 * zug : n === 3 ? wink + klatsch + Math.sin(w) * 16 * zug : 0));
    // Solange sie den Pulli hält, sitzt eine Hand am Saum und eine an der Schulter: Welt -> Omas gekippte Koordinaten
    const griff = q => { const dx = -(i ? 84 : 116) * q.sx, dy = -(i ? 148 : 36) * q.sy, u = (q.x - x) * s.f + dx, v = q.y + dy, hx = u * Math.cos(wipp) + v * Math.sin(wipp), hy = v * Math.cos(wipp) - u * Math.sin(wipp) - TIEF, knick = Math.max(i ? 20 : 30, 62 - (Math.hypot(hx - sx, hy - sy) - 90) * 0.4); return [mix(sx, hx, 0.46), mix(sy, hy, 0.46) + knick, hx, hy]; };
    const haltung = p ? STRICK[i].map((v, n) => mix(v, griff(p)[n], clamp((t - ZEIG) / 0.05, 0, 1))) : t < ZEIG ? tut : griff(stueck(s, LANDE, x)).map((v, n) => mix(v, tut[n], froh));
    return [...haltung, sx, sy];
  });
  return { x, y, sy, wipp, vor, z, froh, zug, lacht, p, vorn: arme[0], hinten: arme[1] };
}
/** In Omas Koordinaten zeichnen: sie schaut nach rechts, 0,0 unter der Kufe */
const beiOma = (c, m, f, fn) => at(c, m.x, m.y, 0, f, () => { c.rotate(m.wipp); fn(); }, m.sy);
const oben = (c, fn) => at(c, 0, TIEF, 0, 1, fn);
const gebeugt = (c, m, fn) => at(c, ...HUEFTE, m.vor, 1, () => { c.translate(-HUEFTE[0], -HUEFTE[1]); fn(); });
const arm = (c, i, [ex, ey, x, y, sx, sy], rand) => {
  const w = Math.atan2(y - ey, x - ex), o = Math.atan2(ey - sy, ex - sx), p = q => { q.moveTo(sx, sy); q.arcTo(ex, ey, x, y, 15); q.lineTo(x - Math.cos(w) * 10, y - Math.sin(w) * 10); }, schulter = ell(sx, sy + 3, 21, 22);
  if (rand) { saum(c, p, 30); saum(c, schulter); saum(c, ell(x, y, 16, 15)); return; }
  const col = i ? JACKE2 : JACKE; shape(c, schulter, INK, INK, 8); rohr(c, p, 30, col); shape(c, schulter, col, null);
  at(c, 1, 8, 0, 1, () => { c.beginPath(); p(c); strich(c, 11, "rgba(20,0,70,.24)"); }); at(c, 0, -9, 0, 1, () => { c.beginPath(); p(c); strich(c, 4, "rgba(255,255,255,.28)"); });
  c.beginPath(); c.arc(sx, sy + 3, 20, o + 0.75, o + 2.1); for (const d of [-9, 0, 9]) { const m = Math.atan2(sy + y - 2 * ey, sx + x - 2 * ex), u = m + d * 0.075; c.moveTo(ex + Math.cos(u) * 24, ey + Math.sin(u) * 24); c.lineTo(ex + Math.cos(u) * 11 - Math.cos(m) * 5, ey + Math.sin(u) * 11 - Math.sin(m) * 5); } strich(c, 3.5, "rgba(20,0,70,.55)");   // Schulternaht, Falten in der Ellenbeuge
  at(c, x - Math.cos(w) * 15, y - Math.sin(w) * 15, w, 1, () => shape(c, box(-8, -20, 15, 40, 6), "#b48cf5", INK, 4)); hand(c, x, y);
};
/** Kopf und Schuh des Gegners, bis er im Pulli steckt; Fußpunkt x, y */
const huepfer = (c, s, x, y, fn, sy = 1) => at(c, x, y, 0, s.dir, () => { at(c, 0, 0, 0, 2 - sy, () => fn((s.py - 8) / s.gr), sy); drawWornShoe(c, null, 0, 1 / s.gr, 25 / s.gr, s.pdir, s.i ? COL.p1 : COL.p2, 0, s.t); }, 1);

export const react = {
  // Sobald der Gegner loshüpft, zeichnet ihn die Szene: Kopf, Schuh und Pulli bewegen sich dort gemeinsam
  pulli: (p, r) => {
    if (!S) return {};
    Object.assign(S, { px: p.x, py: p.y - G, r, pdir: p.dir });
    return (S.ruhig ? sicht(S.ruhe?.deck ?? 0) > 0.5 : S.t >= HUPF) ? { feet: true, dy: -5000 } : {};
  },
  // Der Schütze: erst gerührt mit Glanzaugen, dann hüpft er vor Stolz
  gemeint: (p, r) => {
    if (!S || (!S.ruhig && S.t < ZEIG + 0.08)) return {};
    const t = S.ruhig ? STILL : S.t, zu = Math.sign((t < WURF ? S.O : S.V) - abstand(S, p.x)) * S.dir, k = S.ruhig ? 0 : Math.abs(Math.sin((t - ZEIG - 0.08) * 12));
    return { dir: zu, mood: "happy", feet: true, dy: -k * (t < LANDE ? 10 : 30), rot: zu * (S.ruhig ? -0.08 : -0.12 * k), face: t < LANDE ? c => kuller(c, p.x, p.y, r, zu, zu * 0.4, -0.35, 0.34) : null };
  },
};
/** „Weniger Bewegung“: alles steht deckend und blendet nur ganz kurz, damit nichts durchscheint */
const sicht = deck => clamp(deck * 4, 0, 1);

export default {
  dur: 1.6, still: STILL, hoch: HOCH, react: { opp: ["pulli", 0], me: ["gemeint", 0] },
  start(s, a) {
    S = s; s.ruhig = a.calm;
    // Plätze für Oma (O) und den bestrickten Gegner (V): dicht beieinander, frei vom Schützen und am liebsten genau dort, wo der Gegner steht
    const g = abstand(s, s.ox), ich = abstand(s, s.pos[s.i]), w = weite(s), eng = (d, soll) => Math.max(0, soll - Math.abs(d)) * 6; let best = Infinity;
    for (let O = 140; O <= 1130; O += 15) for (const V of [g, ...Array.from({ length: 55 }, (_, k) => 190 + k * 15)]) {
      const p = (V === g ? 0 : 160 + Math.abs(V - g) * 0.35 + eng(V - g, 190)) + eng(V - ich, 195 * w + 80) + eng(O - V, 185 * s.gr + 132 * w) + (V === g ? 0 : eng(O - g, 230 * s.gr) * 0.5) + ((ich - O) * (ich - V) < 0 ? 500 : 0) + eng(O - ich - (V > O ? 50 : -50) * s.gr, 195 * s.gr + 95) + Math.abs(O - V) * 2 + Math.max(0, O - 920, 230 - O) + Math.max(0, V - 760, 190 - V) * 4;
      if (p < best) { best = p; s.O = O; s.V = V; }
    }
    s.f = s.V > s.O ? 1 : -1;
  },
  back(c, s, a) {
    const t = s.t, m = lage(s, a), u = ribbel(t), g = weite(s) / s.gr, X = s.V / s.gr, spult = t < ZEIG || (u > 0 && u < 1);
    if (a.calm) c.globalAlpha = sicht(s.deck);
    // Das Knäuel liegt vorn an der Kufe, wird beim Stricken kleiner und wickelt sich beim Aufribbeln wieder auf
    const kr = mix(44, 32, smooth((t - 0.1) / 0.3)) + u * 18, kx = m.x - s.f * 100, ky = m.y - kr - (spult ? Math.abs(Math.sin(t * 17)) * 12 : 0);
    feld(c, s, () => {
      c.fillStyle = "rgba(0,0,20,.36)"; c.beginPath(); c.ellipse(m.x - s.f * 8, 4, 160 + m.y * 0.25, 13, 0, 0, TAU); if (t > LANDE) c.ellipse(X, 4, mix(128, 80, u) * g, 11, 0, 0, TAU); c.fill();
      beiOma(c, m, s.f, () => {
        const schwung = t > LANDE && !a.calm ? Math.sin(t * 26) * 0.22 : 0, beine = rand => { for (const v of [1, -1]) bein(c, 74 + v * 11, 0.1 + 0.4 * clamp(m.froh, 0, 1) + schwung * v, rand); }, kinn = 24 * m.lacht, neige = (t < ZEIG ? 0.1 + m.z * 0.03 : -0.08) - m.vor * 0.7, hoch = (t < ZEIG ? -222 : -229) + Math.abs(m.z) * 3;
        blit(c, layer("oma-rand", -180, -275, 160, 25, q => { for (const [p, w] of ROHRE) saum(q, p, w); for (const p of BRETTER) saum(q, p); q.translate(0, TIEF); saum(q, ROCKFORM); }));
        beine(true); oben(c, () => { arm(c, 1, m.hinten, true); arm(c, 0, m.vorn, true); gebeugt(c, m, () => { saum(c, JACKENFORM); at(c, 2, hoch + kinn, neige, 0.94, () => { for (const p of [ell(-20, -66, 31, 28), ell(-6, -4, 61, 56), ell(8, 10, 49, 46)]) saum(c, p); }); }); });
        stuhl(c); beine(false);
        oben(c, () => {
          if (t > LANDE && !m.lacht) nadel(c, m.hinten[2], m.hinten[3] - 4, -1.3, 50);
          arm(c, 1, m.hinten); rock(c);
          gebeugt(c, m, () => { jacke(c); at(c, 2, hoch + kinn, neige, 0.94, () => { if ((t >= ZEIG && t < LANDE) || m.lacht) for (const r of [-0.5, -2.5]) nadel(c, -20 - Math.cos(r) * 14, -62 - Math.sin(r) * 14, r, 34); kopf(c, t, t > LANDE); }); });
        });
      });
      const los = smooth((t - FREI) / 0.08);
      if (t > LANDE && los < 1) { // Faden: liegt locker, spannt sich über Omas Hand und läuft beim Ribbeln die Reihe entlang
        const hx = m.x + s.f * m.vorn[2], hy = m.vorn[3] + TIEF, ex = mix(X - s.f * 96 * g * (u > 0 ? Math.cos((t - ZIEH) * 60) : 1), hx, los), ey = mix(-FUSS - 14 * smooth(u * 4), hy, los);
        rohr(c, q => { q.moveTo(kx, ky + kr - 6); if (m.zug > 0.5 || m.lacht) { q.lineTo(hx, hy); q.lineTo(ex, ey); } else for (let i = 1; i <= 24; i++) q.lineTo(mix(kx, ex, i / 24), -5 - Math.abs(Math.sin(i / 1.6)) * 14); }, 6, s.col);
      }
      saum(c, ell(kx, ky, kr)); at(c, kx, ky, spult ? t * 14 * s.f : 0.3, kr / 48, () => knaeuel(c, s.col));
      c.beginPath(); c.arc(kx, ky, kr * 0.8, 0.5, 2.6); strich(c, kr * 0.3, "rgba(10,10,50,.24)"); c.beginPath(); c.arc(kx, ky, kr * 0.72, -2.2, -1.2); strich(c, 6, "rgba(255,255,255,.55)");
    });
  },
  front(c, s, a) {
    const t = s.t, m = lage(s, a), g = weite(s) / s.gr, X = s.V / s.gr, u = ribbel(t), leben = a.calm ? 0 : 1, zu = s.f * s.dir, X0 = abstand(s, s.px ?? s.ox) / s.gr, r = (s.r ?? 50) / s.gr, ich = abstand(s, s.pos[s.i]) / s.gr;
    if (a.calm) c.globalAlpha = sicht(s.deck);
    einmal(s, "lande", LANDE, () => a.shake(12));
    feld(c, s, () => {
      wolken(c, m.x, (t - 0.1) / 0.24, 22); wolken(c, X, (t - LANDE) / 0.2, 28); wolken(c, X, (t - FREI) / 0.16, 15);
      const k = (t - HUPF - 0.05) / 0.12;   // Omas Wollkorb ploppt auf dem verlassenen Platz auf
      if (k > 0 && X !== X0 && Math.abs(ich - X0) > 105 / s.gr) at(c, X0, 0, 0, 1.08 * back(k) / s.gr, () => korb(c, s), (back(k) - 0.24 * Math.sin(k * 4) * Math.exp(-k)) / s.gr);
      if (t >= HUPF && t < LANDE) { // Neugierig hüpft er zu Oma, schaut hoch und wird unter dem Pulli gestaucht
        const h = clamp((t - HUPF) / (WURF - HUPF), 0, 1);
        huepfer(c, s, mix(X0, X, smooth(h)), -Math.sin(h * Math.PI) * Math.min(125, 26 + Math.abs(X - X0) * 0.6), y => { drawHead(c, s.gegner, 0, y, r, { dir: s.pdir, mood: "happy", look: 0, t }); kuller(c, 0, y, r, s.pdir, h < 1 ? -zu * 0.6 : 0, -0.8); }, 1 + 0.1 * Math.sin(h * Math.PI) - 0.3 * m.p.k);
      }
      if (t < ZEIG) beiOma(c, m, s.f, () => oben(c, () => { // Der Pulli wächst Reihe für Reihe aus den Nadeln in Omas Schoß, Maschen fliegen
        const da = clamp((t - 0.03) / 0.3, 0, 1), halb = da < 0.82 ? 50 : 28;
        c.save(); c.beginPath(); c.rect(-60, -146, 330, 300); c.clip(); at(c, 96, -146 + KRAGEN * MINI * da, m.z * 0.05, MINI * zu, () => pulli(c, s, () => 0.05 + m.z * 0.06, true), MINI); c.restore();
        for (const [n, deck] of [[1, 0.3], [-1, 0.3], [m.z, 1]]) { c.globalAlpha = deck; nadel(c, 48, -146 + n * 4, -0.05 + n * 0.09, 112); nadel(c, m.hinten[2], m.hinten[3], Math.PI + 0.62 + n * 0.3, 88); }
        for (let i = 0; i < 6; i++) shape(c, ell(96 + (i / 2.5 - 1) * halb, -148, 7, 10), s.col, INK, 3.5);
        c.beginPath(); for (const w of [0, TAU / 3, TAU / 1.5]) { const v = t * 30 + w; c.moveTo(96 + Math.cos(v) * 62, -186 + Math.sin(v) * 24); c.ellipse(96, -186, 62, 24, 0, v, v + 1.1); } strich(c, 5, "rgba(255,255,255,.85)");
        for (let i = 0; i < 6; i++) { const e = (t - 0.12 - i * 0.045) / 0.2; if (e > 0 && e < 1) at(c, 100 + (i % 3 - 0.8) * 58 * e, -185 - Math.sin(e * 2.4) * (52 + i % 2 * 24), e * 7 + i, 1.2 - e * 0.4, () => masche(c, s.col)); }
        hand(c, m.hinten[2], m.hinten[3]);
      }));
      else if (m.p) { const { x, y, sx, sy, rot, hinten, k, ruck } = m.p; at(c, x, y, rot, sx * s.dir, () => pulli(c, s, f => mix((f === -zu ? 0 : 0.42) + ruck * 0.3, 0.55, smooth(k * 1.6)), hinten), sy); }
      beiOma(c, m, s.f, () => oben(c, () => { if (m.p) hand(c, m.hinten[2], m.hinten[3]); if (t > LANDE && m.zug < 0.5 && !m.lacht) nadel(c, m.vorn[2], m.vorn[3], -1.75, 50); arm(c, 0, m.vorn); }));
      if (t >= LANDE) {
        // Der Kopf boxt den Rollkragen aus, ploppt heraus und sinkt beim Aufribbeln mit dem Kragen bis auf die dicken Socken
        const q = feder(t), sk = r / 38, rand = -FUSS - KRAGEN * g * q, ende = -46 * sk - 30 * g, plopp = 1 - Math.exp((PLOPP - t) * 13) * Math.cos((t - PLOPP) * 36), steckt = t < PLOPP, frei = t - FREI;
        const ky = mix(mix(rand + r * 0.5, rand - r * 0.74, plopp), ende - r * 0.74, u), sink = u > 0 ? ky + r * 0.74 - rand : 0, lacht = t > LACH && (u === 0 || u === 1), winkt = smooth((t - LACH + 0.03) / 0.05), hoch = u < 1 ? 0 : Math.abs(Math.sin(frei * 21)) * 34 * leben;
        const streck = 1 + 0.34 * Math.sin(clamp((t - PLOPP) / 0.12, 0, 1) * Math.PI) - (u === 1 ? 0.2 * Math.exp(-frei * 18) : 0), kante = -FUSS - 16 * smooth(u * 4), zack = p => { for (let i = 0; i <= 18; i++) p.lineTo((i / 9 - 1) * 124 * g, kante - (i % 2) * 13); };
        const jubelt = f => 0.86 + 0.2 * Math.sin((t - LACH) * 24 + (f > 0 ? 2.4 : 0)) * leben, rudert = f => 0.56 + 0.38 * Math.sin((t - LANDE) * 44 + f * 1.3);
        at(c, X, -hoch, 0, 1, () => {
          if (u > 0) at(c, 0, 0, 0, sk * mix(0.7, 1, u) * (u < 1 ? 1 : 1 + 0.25 * Math.sin(clamp(frei / 0.12, 0, 1) * Math.PI)), () => socken(c, s, f => (u < 1 ? 0 : 0.16 + 0.24 * Math.sin(frei * 42 + f)) * leben));
          if (u < 0.9 && !steckt) shape(c, ell(0, rand + sink + 3 * g, 54 * g, 10 * g), shade(s.col, -0.45), INK, L);
          if (steckt) { const e = t - LANDE; at(c, 0, rand + 6, Math.sin(e * 46) * 0.2, g, () => beule(c, 40 + 74 * smooth(e / 0.12) + Math.sin(e * 60) * 8)); }
          else at(c, 0, ky, lacht ? Math.sin((t - LACH) * 22) * 0.09 * leben : 0, s.dir * (1.6 - streck * 0.6), () => {
            const dir = s.pdir ?? 1;
            drawHead(c, s.gegner, 0, 0, r, { dir, mood: t > LACH ? "happy" : "sad", look: 0, t });
            if (!lacht) kuller(c, 0, 0, r, dir, 0, 0.9);
          }, streck);
          if (u < 1) {
            c.save(); if (u > 0) { c.beginPath(); c.moveTo(-420, -600); c.lineTo(-420, kante); zack(c); c.lineTo(420, kante); c.lineTo(420, -600); c.clip(); }
            at(c, 0, -FUSS + sink, 0, g * (2 - q) * s.dir * (1 - u * 0.15), () => pulli(c, s, f => clamp(steckt ? rudert(f) : mix(0.75, mix(jubelt(f), 0.03, smooth(u / 0.2)), winkt), 0, 1.08)), g * q); c.restore();
            if (u > 0) at(c, 0, 0, 0, u < 0.75 ? 1 : 0.55, () => rohr(c, zack, 6, s.col), 1);
          } else at(c, 0, ende + KRAGEN * g, 0, g, () => { saum(c, KRAGENFORM); kragen(c); });
          const p = (t - PLOPP) / 0.13; if (p > 0 && p < 1) for (const f of [-1, 1]) for (const w of [0.25, 0.75]) rohr(c, k => { for (const d of [0.45, 1]) k.lineTo(f * Math.cos(w) * (62 * g + 60 * eo(p) * d), rand - Math.sin(w) * 70 * eo(p) * d); }, 7 * (1 - p), "#fff");
        });
        for (const [d, hx, hy, hr] of [[LANDE + 0.1, m.x + s.f * 158, -262, 20], [LACH, ich, -(r * 2 + 74), 17]]) { const w = back((t - d) / 0.18) * (1 - smooth((t - ZIEH) / 0.1)); if (t > d && w > 0.03) at(c, hx, hy - (t - d) * 24, Math.sin(t * 9 + hr) * 0.16 * leben, w, () => { shape(c, herz(0, 0, hr), "#fff", "#fff", 15); shape(c, herz(0, 0, hr), ROT, INK, 4.5); shape(c, ell(-hr * 0.45, -hr * 0.3, hr * 0.2, hr * 0.13, -0.6), "#fff", null); }); }
      }
    });
  },
};

export const ton = ({ osc, noise }) => {
  noise(0.1, 0.35, "lowpass", 500, 0.8, 0.11, 140);   // Der Schaukelstuhl plumpst herein
  for (let i = 0; i < 5; i++) osc("square", i % 2 ? 1900 : 1500, 1200, 0.025, 0.07, 0.12 + i * 0.05);   // Nadeln klappern
  [523, 784].forEach((f, i) => osc("triangle", f, f, 0.14, 0.2, ZEIG + 0.02 + i * 0.07));   // Tadaa
  noise(0.14, 0.45, "bandpass", 1600, 0.8, DRUEBER, 300);   // Überstülpen
  osc("sine", 240, 980, 0.1, 0.45, PLOPP);   // Plopp
  [880, 1109].forEach((f, i) => osc("sine", f, f * 1.06, 0.12, 0.13, LACH + i * 0.07));
  osc("sawtooth", 320, 1900, FREI - ZIEH, 0.12, ZIEH);   // Ribbeln
  osc("sine", 420, 130, 0.09, 0.35, FREI);   // und plumps in die Socken
  [660, 990].forEach((f, i) => osc("sine", f, f * 1.1, 0.08, 0.16, FREI + 0.11 + i * 0.09));
};
