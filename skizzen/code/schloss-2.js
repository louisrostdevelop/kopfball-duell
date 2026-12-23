// Spukschloss 2: „Geisterball“. Ein schüchterner Riesengeist dirigiert die Ballnacht, der Kronleuchter ist sein Hut.
// Gehen die fünf Kerzen auf dem Hut an, wird getanzt: Der Tanzgeist greift sich den Ball, dreht eine Figur und lässt los.
import { W, G, BR, HR } from "/js/content/config.js";
import { dcos, dsin } from "/js/content/dmath.js";
import { INK, TAU } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu } from "/js/ui/render/layers.js";

const FT = 330, JUBEL = 3.4, PI = Math.PI;
let M = W / 2; const frisch = () => { M = W / 2; };
const VY = G - (G - FT) / 0.18, kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const L = "#1d1b45";  // Kontur der Kulisse, etwas weicher als INK vorn
const P = { gold: "#f6c453", goldh: "#ffe9a3", goldd: "#c98425", rosa: "#f58fb0", rosah: "#ffc3d3", rosad: "#c93f78", beere: "#a32a63", beered: "#6f1c50", mint: "#d9fff0", mintd: "#8fdcca", creme: "#fff3d9", petrol: "#167280", petrold: "#0c4559" };
const punkt = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const strich = (c, pfad, cols) => { c.lineCap = c.lineJoin = "round"; for (const [w, col] of cols) { c.beginPath(); pfad(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } };

// ================= Spielregel (nur Spielzeit und Spielzustand) =================
// Takt 8 s, beginnt mit jedem Anstoß neu: 3 s Pause, 1,5 s Ansage (alle 0,3 s eine Kerze), 3,5 s Tanz (scharf)
const TAKT = 8, PAUSE = 3, SCHARF = 4.5, KERZE = 0.3;
const DAUER = { dreh: 1.25, polo: 1.7, lift: 1 };
export function takt(o, el) {
  const n = Math.floor(el / TAKT), p = el - n * TAKT, warn = p >= PAUSE && p < SCHARF, weg = o.popN === n;
  return { n, p, warn, scharf: p >= SCHARF && !weg && !o.fang, kerzen: o.fang ? 5 : weg ? 0 : clamp((p - PAUSE) / KERZE, 0, 5), auf: weg ? 0 : clamp((p - PAUSE) / 1.2, 0, 1) * clamp((TAKT - p) / 0.3, 0, 1) };
}
/** Tanzweg des Balls: d = Richtung, k = 0..1 */
export function bahn(o, d, k) {
  if (o.art === "dreh") { const a = 2 * PI * k; return { x: o.cx + d * (150 * k + 84 * dsin(a)), y: o.cy - 82 * (1 - dcos(a)) }; }
  if (o.art === "polo") { const s = smooth(k); return { x: o.cx + (2 * M - 2 * o.cx) * s, y: o.cy - 104 * dsin(PI * s) }; }
  return { x: o.cx + d * 22 * dsin(4 * PI * k), y: o.cy - 236 * smooth(k) };
}
const LOS = { dreh: [470, -150], polo: [130, -160], lift: [400, -230] };
export function schritt(st, dt) {
  const b = st.b, el = (st.el || 0) + dt; frisch();
  for (const o of st.obs) {
    if (o.t === "plat") { // nur für die Skizze: Oberseite fängt den Ball
      if (Math.abs(b.x - o.x) < o.w / 2 && b.vy > 0 && b.y + BR > o.y && b.y < o.y) { b.y = o.y - BR; b.vy *= -0.6; if (o.fluegel) o.ton = el; }
      continue;
    }
    const z = takt(o, el);
    if (z.scharf && !o.fang) {
      const drin = o.art === "lift" ? Math.abs(b.x - o.cx) < o.w / 2 && b.y > o.cy - 14 && b.y < o.cy + 30 : Math.hypot(b.x - o.cx, b.y - o.cy) < o.r;
      if (drin) { const d = o.art === "polo" ? -o.sign : Math.abs(b.vx) > 40 ? Math.sign(b.vx) : o.sign ? -o.sign : st.letzter === 1 ? -1 : 1;
        o.fang = { t0: el, d, dx: b.x - o.cx, dy: b.y - o.cy }; for (const q of st.obs) q.popN = z.n; }
    }
    if (!o.fang) continue;
    const f = o.fang, e = el - f.t0, k = Math.min(1, e / DAUER[o.art]), nah = st.p.map(p => e > 0.15 && Math.hypot(p.x - b.x, p.y - b.y) < HR + BR + 4), ort = bahn(o, f.d, k);
    if (k >= 1 || nah[0] || nah[1]) {
      const wer = nah[0] === nah[1] ? -1 : nah[0] ? 0 : 1;
      if (nah[0] || nah[1]) { b.vx = wer < 0 ? 0 : (wer ? -1 : 1) * 480; b.vy = wer < 0 ? -600 : -420; } else { b.vx = f.d * LOS[o.art][0]; b.vy = LOS[o.art][1]; }
      o.rueck = { t0: el, x: b.x, y: b.y, voll: k >= 1 }; o.fang = null; if (o.art === "polo" && k >= 1) for (const q of st.obs) if (q.art === "polo") q.tausch = !q.tausch;
      continue;
    }
    const r = (1 - Math.min(1, e / 0.18)); b.x = ort.x + f.dx * r; b.y = ort.y + f.dy * r; b.vx = b.vy = 0;
  }
}
const SX = (W - 224 - 240) / (1520 - 224 - 240);
export function make(i) {
  frisch();
  const paar = (dx, f) => [1, -1].map(d => ({ sign: d, x: M + d * dx * SX, cx: M + d * dx * SX, ...f }));
  return [
    // 1 Walzer: zwei Tanzgeister, Looping in Flugrichtung
    paar(255, { t: "geist", art: "dreh", y: 398, cy: 398, r: 82, w: 164, h: 164 }),
    // 2 Polonaise: außen; wer dort fängt, trägt den Ball über die Mitte auf die andere Seite, die Geister tauschen den Platz
    paar(430, { t: "geist", art: "polo", y: 352, cy: 352, r: 82, w: 164, h: 164 }),
    // 3 Klavierlift: Flügel in der Mitte, der Geist darin hebt den Ball hoch; zwei Leuchter für Abpraller
    [{ t: "plat", fluegel: true, block: true, sign: 0, x: M, cx: M, y: 556, cy: 556, w: 214, h: G - 556 }, { t: "geist", art: "lift", sign: 0, x: M, cx: M, y: 532, cy: 532, r: 60, w: 204, h: 60 },
      ...paar(390, { t: "plat", y: 284, cy: 284, w: 160, h: 18, mv: { ay: 24, per: 6, ph: 0 } })],
  ][i];
}
/** Gemeinsamer Zustand für Kulisse und Hut: erster Geist im Spiel, oder null */
const tanz = s => { const os = s.st && s.st.obs ? s.st.obs.filter(o => o.t === "geist") : [], o = os.find(q => q.fang) || os[0]; return o ? { ...takt(o, s.el), fang: o.fang } : { kerzen: 5, auf: 0, p: 0 }; };

// ================= Kulisse =================
export const arena = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch(); const w = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, FT, [[0, "#0a3a52"], [0.45, "#11667a"], [1, "#2ba09b"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    tapete(b, R);
    b.save(); b.globalCompositeOperation = "lighter"; glow(b, M, 70, 760, "255,170,130", 0.55); b.restore();
    for (const d of [-1, 1]) nische(b, d, R);
    rosette(b, M, 62, 236);
    for (const d of [-1, 1]) { saeule(b, M + d * 292, R.y0); saeule(b, M + d * 716, R.y0); }
    kette(b, M, R.y0, -30);
    sockel(b, R);
    vorhang(b, R);
    boden(b, R, { pitch, fieldLines, front });
  },
  mid(c, s) {
    frisch(); const t = s.calm ? 2 : s.t, z = tanz(s), g = s.goalT;
    kapelle(c, s, t, z, g);
    if (!s.still || s.st) { bilder(c, s, t, g); maestro(c, s, t, z, g); }
  },
  lite(c, s) { frisch(); const t = s.calm ? 2 : s.t; bilder(c, s, t, s.goalT); maestro(c, s, t, tanz(s), s.goalT); },
  obs(c, o, q, t, el) {
    frisch();
    if (o.t === "plat") { if (o.fluegel) fluegel(c, o, el); else leuchter(c, q, o, t); return true; }
    if (o.t === "geist") { tanzgeist(c, o, t, el); return true; }
    return false;
  },
  air(c, s) { // goldener Staub im Mondlicht
    if (s.calm) return; const { x0, x1, t } = s;
    for (let i = 0; i < 16; i++) { const [a, b] = streu(i + 3), x = x0 + a * (x1 - x0) + Math.sin(t * 0.5 + i) * 30, y = 420 - ((b * 640 + t * (9 + i % 5 * 4)) % 640); c.globalAlpha = 0.25 + 0.35 * Math.sin(t * 1.3 + i * 2) ** 2; punkt(c, x, y, 2 + i % 3, P.goldh); }
    c.globalAlpha = 1;
  },
});

/** Tapete: Streifen und winzige Geisterchen */
function tapete(b, R) {
  b.fillStyle = "rgba(255,255,255,.045)"; for (let i = -14; i <= 14; i += 2) b.fillRect(M + i * 62, R.y0, 62, FT - R.y0);
  b.fillStyle = "rgba(160,255,235,.13)";
  for (let i = -15; i <= 15; i++) for (let k = 0; k < 9; k++) {
    const x = M + i * 62 + 31, y = 290 - k * 74 - (i & 1) * 37; if (y < R.y0) continue;
    b.beginPath(); b.moveTo(x - 9, y + 12); b.lineTo(x - 9, y - 3); b.arc(x, y - 3, 9, PI, 0); b.lineTo(x + 9, y + 12); b.lineTo(x + 4.5, y + 8); b.lineTo(x, y + 12); b.lineTo(x - 4.5, y + 8); b.fill();
  }
}
/** Wandnische mit Bogen, darin hängen die Bilder und spielt die Kapelle */
function nische(b, d, R) {
  const x0 = M + d * 504 - 176, w = 352, p = c => { c.moveTo(x0, FT); c.lineTo(x0, -70); c.bezierCurveTo(x0, -190, x0 + w, -190, x0 + w, -70); c.lineTo(x0 + w, FT); };
  b.lineWidth = 26; b.strokeStyle = "#0d5164"; b.beginPath(); p(b); b.stroke();
  shape(b, p, lin(b, -170, FT, [[0, "#0c4c62"], [1, "#1f8a8b"]]), L, 5);
  inside(b, p, () => { b.fillStyle = "rgba(6,30,60,.28)"; b.beginPath(); b.moveTo(x0, FT); b.lineTo(x0, -70); b.bezierCurveTo(x0, -190, x0 + w, -190, x0 + w, -70); b.lineTo(x0 + w, -44); b.bezierCurveTo(x0 + w, -160, x0 + 22, -160, x0 + 22, -40); b.lineTo(x0 + 22, FT); b.fill(); });
  shape(b, box(M + d * 504 - 26, -186, 52, 40, 10), P.gold, L, 5); punkt(b, M + d * 504, -166, 9, P.rosad);
}
/** Rosettenfenster: der Mond steht genau dahinter */
function rosette(b, x, y, r) {
  shape(b, ell(x, y, r + 22), P.goldd, L, 6); shape(b, ell(x, y - 2, r + 17), P.gold, null); shape(b, ell(x, y, r), lin(b, y - r, y + r, [[0, "#3a2c7c"], [1, "#7a4aa8"]]), L, 5);
  inside(b, ell(x, y, r - 2), () => {
    const n = 12, col = ["#ff86ab", "#ffc95c"];
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + TAU / n / 2, a0 = a - TAU / n / 2, a1 = a + TAU / n / 2, q = c => { c.moveTo(x + Math.cos(a) * 82, y + Math.sin(a) * 82); c.quadraticCurveTo(x + Math.cos(a0) * r * 0.66, y + Math.sin(a0) * r * 0.66, x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94); c.quadraticCurveTo(x + Math.cos(a1) * r * 0.66, y + Math.sin(a1) * r * 0.66, x + Math.cos(a) * 82, y + Math.sin(a) * 82); };
      shape(b, q, col[i % 2], "#2b1f63", 6);
      punkt(b, x + Math.cos(a0) * r * 0.86, y + Math.sin(a0) * r * 0.86, 17, "#2b1f63"); punkt(b, x + Math.cos(a0) * r * 0.86, y + Math.sin(a0) * r * 0.86, 12, i % 2 ? "#7fe0cf" : "#fff0bf");
    }
    shape(b, ell(x, y, 88), "#2f2670", "#2b1f63", 6); for (let i = 0; i < 9; i++) { const [p, q] = streu(i + 5), a = p * TAU; shape(b, star(x + Math.cos(a) * 74 * q ** 0.5, y - 22 + Math.sin(a) * 52 * q ** 0.5, 2, 6, 4), "#fff3c4", null); }
    b.globalCompositeOperation = "lighter"; glow(b, x, y - 20, r * 1.05, "255,190,130", 0.42);
  });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; punkt(b, x + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10), 5, P.goldh); }
}
function saeule(b, x, y0) {
  const g = linX(b, x - 26, x + 26, [[0, "#2d9c9c"], [0.35, "#8fe3d2"], [0.6, "#4bb9b0"], [1, "#167280"]]);
  shape(b, box(x - 24, y0 - 20, 48, FT - y0 + 14, 2), g, L, 5);
  b.fillStyle = "rgba(10,60,80,.22)"; for (const d of [-10, 2, 13]) b.fillRect(x + d, y0, 4, FT - y0);
  for (const [y, w, h] of [[286, 66, 16], [300, 78, 30], [-198, 70, 18], [-216, 86, 20]]) shape(b, box(x - w / 2, y, w, h, 5), P.gold, L, 4.5);
  b.fillStyle = P.goldh; for (const [y, w] of [[288, 54], [303, 66], [-213, 72]]) b.fillRect(x - w / 2, y + 1, w, 4);
}
/** Die Kette ist leer: Den Leuchter trägt längst jemand als Hut */
function kette(b, x, y0, y1) {
  for (let y = y0 - 10, i = 0; y < y1; y += 21, i++) { if (i % 2) shape(b, box(x - 3, y, 6, 27, 3), P.gold, L, 4); else { shape(b, box(x - 9, y, 18, 27, 9), null, L, 11); shape(b, box(x - 9, y, 18, 27, 9), null, P.gold, 5); } }
}
/** Bühnenpodeste rechts und links, vorn Fußleiste */
function sockel(b, R) {
  b.fillStyle = "#0c4459"; b.fillRect(R.x0, FT - 24, R.x1 - R.x0, 24); b.fillStyle = P.gold; b.fillRect(R.x0, FT - 27, R.x1 - R.x0, 5); b.fillStyle = L; b.fillRect(R.x0, FT - 22, R.x1 - R.x0, 3);
  for (const d of [-1, 1]) { const x = M + d * 504 - 184; shape(b, box(x, FT - 38, 368, 42, 8), P.beere, L, 5); shape(b, box(x - 6, FT - 46, 380, 16, 8), P.gold, L, 4.5); b.fillStyle = P.goldh; b.fillRect(x + 4, FT - 43, 360, 4); for (let i = 0; i < 9; i++) shape(b, c => { c.arc(x + 24 + i * 40, FT - 4, 13, PI, 0); c.closePath(); }, P.goldh, L, 3.5); }
}
function vorhang(b, R) {
  const col = [P.rosad, "#e25d90", P.beere];
  for (const d of [-1, 1]) {
    const e = d < 0 ? Math.min(R.x0, M - 900) : Math.max(R.x1, M + 900), i0 = M + d * 742, X = x => x, y0 = R.y0 - 10;
    const p = c => { c.moveTo(e, y0); c.lineTo(M + d * 600, y0); c.bezierCurveTo(M + d * 640, 10, i0 + d * 10, 90, i0 + d * 62, 150); c.bezierCurveTo(i0 + d * 34, 210, i0 + d * 26, 270, i0 + d * 20, FT + 8); c.lineTo(e, FT + 8); c.closePath(); };
    shape(b, p, linX(b, i0 - d * 140, e, [[0, "#ea6a9a"], [0.5, P.rosad], [1, P.beered]]), L, 6);
    inside(b, p, () => {
      for (let k = 0; k < 6; k++) { const x = 624 + k * 44; b.fillStyle = k % 2 ? "rgba(255,190,210,.28)" : "rgba(90,14,70,.34)"; b.beginPath(); b.moveTo(M + d * x, y0); b.lineTo(M + d * (x + 26), y0); b.quadraticCurveTo(M + d * (x + 52), 70, M + d * (806 + k * 13), 150); b.lineTo(M + d * (800 + k * 13), 150); b.quadraticCurveTo(M + d * (x + 26), 70, M + d * x, y0); b.fill(); b.beginPath(); b.moveTo(M + d * (800 + k * 13), 150); b.lineTo(M + d * (806 + k * 13), 150); b.lineTo(M + d * (790 + k * 30), FT + 8); b.lineTo(M + d * (770 + k * 30), FT + 8); b.fill(); }
      b.fillStyle = P.gold; b.fillRect(Math.min(e, i0), FT - 14, Math.abs(e - i0) + 60, 12); b.fillStyle = P.goldd; b.fillRect(Math.min(e, i0), FT - 4, Math.abs(e - i0) + 60, 4);
    });
    strich(b, c => { c.moveTo(i0 + d * 50, 140); c.quadraticCurveTo(i0 + d * 110, 184, e + d * 4, 160); }, [[20, L], [12, P.gold]]);
    shape(b, ell(i0 + d * 62, 152, 13), P.goldh, L, 4); shape(b, poly([[i0 + d * 62 - 8, 164], [i0 + d * 62 + 8, 164], [i0 + d * 62 + 13, 206], [i0 + d * 62 - 13, 206]]), P.gold, L, 4);
  }
  // Schabracke oben: Bögen mit goldenem Saum
  const n = 9, w = (R.x1 - R.x0) / n;
  for (let i = 0; i < n; i++) { const x = R.x0 + i * w, h = 176, p = c => { c.moveTo(x, R.y0 - 10); c.lineTo(x, R.y0 + 110); c.quadraticCurveTo(x + w / 2, R.y0 + h + 40, x + w, R.y0 + 110); c.lineTo(x + w, R.y0 - 10); c.closePath(); };
    shape(b, p, lin(b, R.y0 + 60, R.y0 + h, [[0, P.beered], [1, P.rosad]]), L, 5); strich(b, c => { c.moveTo(x + 4, R.y0 + 104); c.quadraticCurveTo(x + w / 2, R.y0 + h + 30, x + w - 4, R.y0 + 104); }, [[9, P.gold]]); }
  for (let i = 0; i <= n; i++) { const x = R.x0 + i * w; shape(b, poly([[x - 7, R.y0 + 108], [x + 7, R.y0 + 108], [x + 11, R.y0 + 146], [x - 11, R.y0 + 146]]), P.gold, L, 4); shape(b, ell(x, R.y0 + 104, 11), P.goldh, L, 4); }
}
function boden(b, R, K) {
  b.fillStyle = "#e59ab3"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); K.pitch(b, R, "#e59ab3", "#e59ab3", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Tanzparkett: Schachbrett in Perspektive, mit kleinen Goldrauten an den Ecken
  const ys = [330, 346, 364, 385, 409, 437, 469, 506, 549, 599, 657, 724, 802, 893], cw = W / 14; b.fillStyle = "rgba(150,34,98,.24)";
  for (let r = 0; r < ys.length - 1; r++) for (let i = -8; i < 22; i++) { if ((i + r) & 1) continue; const ya = ys[r], yb = ys[r + 1]; b.beginPath(); b.moveTo(at(i * cw, ya), ya); b.lineTo(at((i + 1) * cw, ya), ya); b.lineTo(at((i + 1) * cw, yb), yb); b.lineTo(at(i * cw, yb), yb); b.fill(); }
  b.fillStyle = "rgba(255,226,150,.75)"; for (let r = 1; r < ys.length - 1; r++) for (let i = -8; i <= 22; i++) { const y = ys[r], x = at(i * cw, y), s = kAt(y) ** 2, h = (ys[r + 1] - ys[r]) * 0.1; b.beginPath(); b.moveTo(x - 9 * s, y); b.lineTo(x, y - h); b.lineTo(x + 9 * s, y); b.lineTo(x, y + h); b.fill(); }
  // Fensterlicht: die Rosette liegt als warmer Schein auf dem Parkett
  b.globalCompositeOperation = "lighter"; glow(b, M, 430, 620, "255,190,90", 0.34, 0.34);
  b.globalCompositeOperation = "source-over";
  const kx = 1.62, ky = 0.40, by = 462;
  b.fillStyle = "rgba(255,214,130,.26)"; b.beginPath(); b.ellipse(M, by, 250 * kx, 250 * ky, 0, 0, TAU); b.fill();
  b.strokeStyle = "rgba(255,236,176,.55)"; b.lineWidth = 5; for (const q of [250, 226]) { b.beginPath(); b.ellipse(M, by, q * kx, q * ky, 0, 0, TAU); b.stroke(); b.lineWidth = 2.5; }
  b.restore();
  b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(80,14,80,.45)"], [1, "rgba(80,14,80,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90);
  for (const d of [-1, 1]) { b.fillStyle = linX(b, M + d * 560, M + d * 960, [[0, "rgba(70,12,86,0)"], [1, "rgba(70,12,86,.42)"]]); b.fillRect(d < 0 ? R.x0 : M + 560, FT, d < 0 ? M - 560 - R.x0 : R.x1 - M - 560, R.y1 - FT); }
  K.fieldLines(b, "rgba(255,250,232,.9)", R);
  b.fillStyle = P.gold; b.fillRect(R.x0, FT - 3, R.x1 - R.x0, 7); b.fillStyle = L; b.fillRect(R.x0, FT + 4, R.x1 - R.x0, 3);
  K.front(b, R, "", "#4a1550", "", true);
}

// ================= Bilder an der Wand =================
const RAHMEN = [[-600, -4], [-410, 6], [410, 6], [600, -4]];
/** Vier Ahnen: ihre Augen folgen dem Ball. Beim Tor jubelt die Seite des Schützen, die andere staunt. */
function bilder(c, s, t, g) {
  const ball = (s.view || s.st || {}).b || { x: M, y: 400 };
  RAHMEN.forEach(([dx, y], i) => {
    const x = M + dx, jubel = g < JUBEL && (s.goalI === 0) === (dx < 0), staunt = g < JUBEL && !jubel, k = g < JUBEL ? clamp(g / 0.2, 0, 1) * clamp((JUBEL - g) / 0.5, 0, 1) : 0;
    c.save(); c.translate(x, y - 96); c.rotate(jubel && !s.calm ? Math.sin(g * 9) * 0.085 * k : staunt ? (dx < 0 ? -1 : 1) * 0.05 * k : Math.sin(t * 0.7 + i) * 0.006); c.translate(0, 96);
    blit(c, layer("ball2-bild" + i, -96, -126, 96, 112, b => bild(b, i)));
    const ax = [0, 0, 0, 0][i], ay = [-2, -14, -16, -4][i], ab = [20, 20, 21, 17][i], er = [13, 13, 13, 11][i] * (1 + 0.22 * k), vx = ball.x - x, vy = ball.y - y, l = Math.hypot(vx, vy) || 1, zu = !k && !s.calm && Math.sin(t * 0.9 + i * 2.1 + 1) > 0.99;
    for (const d of [-1, 1]) {
      if (zu) { strich(c, q => { q.moveTo(ax + d * ab - er, ay); q.quadraticCurveTo(ax + d * ab, ay + 6, ax + d * ab + er, ay); }, [[5, L]]); continue; }
      if (jubel) { strich(c, q => { q.moveTo(ax + d * ab - er, ay + 4); q.quadraticCurveTo(ax + d * ab, ay - 14, ax + d * ab + er, ay + 4); }, [[14, "#fff"], [6, L]]); continue; }
      shape(c, ell(ax + d * ab, ay, er), "#fff", L, 3.5); punkt(c, ax + d * ab + vx / l * er * 0.44, ay + vy / l * er * 0.44, er * 0.52, L); punkt(c, ax + d * ab + vx / l * er * 0.44 - 2, ay + vy / l * er * 0.44 - 3, 2, "#fff");
    }
    mund(c, i, k, jubel, g, s.calm);
    c.restore();
  });
}
function mund(c, i, k, jubel, g, calm) {
  if (i === 3) { // Ritter: Federbusch wippt, Visier schnappt
    strich(c, q => { q.moveTo(-16, 34); q.quadraticCurveTo(0, jubel ? 48 : 38, 16, 34); }, [[5, L]]); return;
  }
  const y = [30, 40, 34][i];
  if (k > 0.05) { shape(c, ell(0, y, jubel ? 16 : 9, (jubel ? 13 : 11) * k + 1), "#8c2350", L, 4); if (jubel && i === 2) shape(c, box(-7, y + 4, 14, 20, 7), P.rosa, L, 3.5); }
  else strich(c, q => { q.moveTo(-10, y - 2); q.quadraticCurveTo(0, y + 7, 10, y - 2); }, [[4.5, L]]);
  if (i === 1) { const h = 10 * k; for (const d of [-1, 1]) strich(c, q => { q.moveTo(d * 3, 22); q.bezierCurveTo(d * 20, 34 - h, d * 44, 32 - h, d * 46, 12 - h * 2); q.bezierCurveTo(d * 46, 2 - h * 2, d * 34, 4 - h * 2, d * 36, 11 - h * 2); }, [[13, L], [7, "#fff3d9"]]); }
  if (i === 0) { const h = calm ? 0 : k * (26 + Math.sin(g * 8) * 6); vogel(c, 0, -104 - h, h > 4 ? Math.sin(g * 12) : 0); }
}
function vogel(c, x, y, f) {
  shape(c, poly([[x - 14, y], [x - 30, y - 8], [x - 27, y + 6]]), P.goldd, L, 3.5); shape(c, poly([[x + 13, y - 6], [x + 28, y - 1], [x + 13, y + 4]]), "#ff8a5c", L, 3.5); shape(c, ell(x, y, 18, 15), P.gold, L, 4);
  shape(c, q => { q.moveTo(x - 9, y + 1); q.quadraticCurveTo(x - 12, y - 24 * f - 2, x + 3, y - 20 * f + 6); q.quadraticCurveTo(x + 5, y + 6, x - 9, y + 1); }, P.goldh, L, 3.5); punkt(c, x + 9, y - 5, 3, L);
}
function bild(b, i) {
  const w = 76, h = 96, r = i % 3 ? 14 : 76, y0 = -98, oval = i === 0 || i === 3, pf = d => oval ? ell(0, 0, w + d, h + d) : box(-w - d, -h - d, 2 * (w + d), 2 * (h + d), r + d);
  shape(b, pf(12), P.goldd, L, 5); shape(b, pf(8), P.gold, null); shape(b, pf(2), P.goldh, null);
  const grund = ["#f2a0b6", "#7f5fb0", "#ef8f7d", "#5d4a9c"][i];
  const p = pf(-3); shape(b, p, grund, L, 4.5);
  inside(b, p, () => {
    b.globalAlpha = 0.35; glow(b, -20, -40, 90, "255,250,220", 1); b.globalAlpha = 1;
    if (i === 0) { // Tante Turmfrisur
      shape(b, box(-52, 58, 104, 70, 30), P.petrol, L, 4); shape(b, ell(0, 62, 34, 12), P.creme, L, 4);
      shape(b, c => { c.moveTo(-44, 6); c.bezierCurveTo(-58, -60, -40, -92, 0, -92); c.bezierCurveTo(40, -92, 58, -60, 44, 6); c.closePath(); }, "#efe3ff", L, 4.5); for (const y of [-70, -50, -30]) strich(b, c => { c.moveTo(-36, y); c.quadraticCurveTo(0, y - 14, 36, y); }, [[4, "#b9a0e0"]]);
      shape(b, ell(0, 8, 42, 44), "#9b6242", L, 4.5);
    } else if (i === 1) { // Uronkel Zwirbelbart
      shape(b, box(-60, 60, 120, 60, 26), P.beere, L, 4); shape(b, poly([[-24, 56], [24, 56], [0, 92]]), P.creme, L, 4);
      for (const d of [-1, 1]) shape(b, ell(d * 46, -6, 10, 14), "#f2bf98", L, 4); shape(b, box(-46, -70, 92, 128, 42), "#ffd5b0", L, 4.5);
      strich(b, c => { c.moveTo(-6, -70); c.quadraticCurveTo(-18, -94, 4, -90); }, [[5, L]]); shape(b, ell(0, 8, 11, 9), "#f2a98a", L, 3.5);
      shape(b, ell(20, -14, 20), null, P.gold, 4); strich(b, c => { c.moveTo(38, -6); c.quadraticCurveTo(48, 20, 42, 56); }, [[3, P.gold]]);
    } else if (i === 2) { // Hofhund mit Halskrause
      for (let k = 0; k < 11; k++) { const a = k * TAU / 11; shape(b, ell(Math.cos(a) * 46, 58 + Math.sin(a) * 18, 18, 15), P.creme, L, 3.5); }
      shape(b, box(-44, -62, 88, 112, 42), "#fff0da", L, 4.5); for (const d of [-1, 1]) shape(b, c => { c.moveTo(d * 26, -58); c.bezierCurveTo(d * 70, -62, d * 74, 0, d * 56, 24); c.bezierCurveTo(d * 40, 10, d * 40, -30, d * 26, -58); }, "#a8623c", L, 4.5);
      b.fillStyle = "#d99561"; b.beginPath(); b.ellipse(21, -18, 21, 24, 0.2, 0, TAU); b.fill(); shape(b, ell(0, 12, 12, 9), L, null); punkt(b, -4, 9, 3, "#fff"); strich(b, c => { c.moveTo(0, 20); c.lineTo(0, 32); }, [[4, L]]);
      shape(b, poly([[-22, -66], [-24, -88], [-11, -76], [0, -92], [11, -76], [24, -88], [22, -66]]), P.gold, L, 4);
    } else { // Ritter Klapperhut
      shape(b, box(-58, 56, 116, 60, 20), "#8fa9b8", L, 4); shape(b, c => { c.moveTo(0, -62); c.bezierCurveTo(-30, -110, 40, -108, 62, -70); c.bezierCurveTo(60, -40, 50, -34, 44, -22); c.bezierCurveTo(40, -50, 20, -60, 0, -62); }, P.rosad, L, 4);
      shape(b, box(-46, -66, 92, 124, 38), "#c5dbe2", L, 4.5); shape(b, box(-40, -24, 80, 40, 14), "#3b3568", L, 4); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-24, -46, 12, 6, -0.6, 0, TAU); b.fill(); for (const x of [-26, 26]) punkt(b, x, 26, 3.5, L);
    }
  });
  if (oval) return; for (const [x, y] of [[-w - 4, -h - 4], [w + 4, -h - 4], [-w - 4, h + 4], [w + 4, h + 4]]) shape(b, ell(x, y, 10), P.gold, L, 4);
}

// ================= Der Maestro mit dem Leuchterhut =================
const flamme = (c, x, y, k, t, i) => { const w = Math.sin(t * 5 + i * 2) * 2; shape(c, q => { q.moveTo(x - 8 * k, y); q.bezierCurveTo(x - 12 * k, y - 14 * k, x + w - 2, y - 20 * k, x + w, y - 32 * k); q.bezierCurveTo(x + w + 4, y - 18 * k, x + 12 * k, y - 12 * k, x + 8 * k, y); q.closePath(); }, "#ffb23e", L, 3.5); shape(c, ell(x, y - 7 * k, 4 * k, 7 * k), "#fff6c4", null); };
const KX = [-124, -64, 0, 64, 124], KY = [-52, -66, -78, -66, -52];
function maestro(c, s, t, z, g) {
  const ball = (s.view || s.st || {}).b || { x: M, y: 400 }, froh = g < JUBEL, up = froh && !s.calm ? Math.sin(clamp(g / JUBEL, 0, 1) * PI) ** 0.5 : 0, schlag = s.calm ? 0 : t * 2.4 * (z.auf ? 1 : 0.5);
  const x = M + (s.calm ? 0 : Math.sin(t * 0.8) * 5), y = 330 - up * 26 + (s.calm ? 0 : Math.sin(t * 1.6) * 4), look = clamp((ball.x - M) / 600, -1, 1), ly = clamp((ball.y - 240) / 260, -1, 1);
  c.save(); c.translate(x, y);
  // Hände hinter dem Körper: links hebt sie mit, rechts dirigiert mit einer Kerze als Taktstock
  const arm = (d, hx, hy) => { strich(c, q => { q.moveTo(d * 112, -84); q.quadraticCurveTo(d * 170, -66, hx, hy); }, [[46, L], [35, "#aef0dd"]]); };
  const zx = Math.sin(schlag * PI) * 22, zy = Math.abs(Math.cos(schlag * PI)) * 26, rx = 192 + zx, ry = -112 - zy - up * 50 - (z.auf || 0) * 18, lx = -184 - (z.auf || 0) * 10, lyy = -80 - up * 88 - (z.auf || 0) * 34 + Math.sin(t * 1.3) * 5;
  arm(1, rx, ry); arm(-1, lx, lyy);
  strich(c, q => { q.moveTo(rx + 4, ry + 12); q.lineTo(rx + 36, ry - 66); }, [[13, L], [6, P.creme]]); shape(c, star(rx + 37, ry - 70, 7, 15, 5, -PI / 2 + Math.sin(t) * 0.3), P.gold, L, 4);
  for (const [hx, hy, d] of [[rx, ry, 1], [lx, lyy, -1]]) { shape(c, ell(hx - d * 14, hy - 20, 9, 14, -d * 0.6), P.mint, L, 5); shape(c, ell(hx, hy, 26, 24), P.mint, L, 5); }
  blit(c, layer("ball2-maestro", -170, -230, 170, 12, maestroBild));
  // Gesicht
  const gr = froh ? 1.12 : 1, zu = !froh && !s.calm && Math.sin(t * 0.7) > 0.99;
  c.save(); c.translate(look * 12, ly * 5 - 7);
  for (const d of [-1, 1]) {
    if (zu) strich(c, q => { q.moveTo(d * 44 - 22, -118); q.quadraticCurveTo(d * 44, -106, d * 44 + 22, -118); }, [[7, L]]);
    else { shape(c, ell(d * 44, -120, 25 * gr, 29 * gr), "#fff", L, 5); const ax = d * 44 + look * 9, ay = -118 + ly * 10; shape(c, ell(ax, ay, 15, 18), "#2c1f5c", null); punkt(c, ax - 5, ay - 7, 6, "#fff"); punkt(c, ax + 5, ay + 7, 3, "#bda8ff"); }
    c.fillStyle = "rgba(255,120,160,.55)"; c.beginPath(); c.ellipse(d * 84, -86, 18, 11, 0, 0, TAU); c.fill();
  }
  if (froh || z.auf > 0.4) { shape(c, q => { q.moveTo(-24, -82); q.quadraticCurveTo(0, -90, 24, -82); q.bezierCurveTo(22, -44 - (froh ? 0 : 12), -22, -44 - (froh ? 0 : 12), -24, -82); }, "#8c2350", L, 5); shape(c, ell(0, -62 - (froh ? 0 : 6), 11, 6), P.rosa, null); }
  else strich(c, q => { q.moveTo(-18, -78); q.quadraticCurveTo(0, -62, 18, -78); }, [[6, L]]);
  c.restore();
  // Tor: aus dem Hut sprudelt ein Notenbogen zur Seite des Schützen
  if (froh && !s.calm) for (let i = 0; i < 16; i++) { const e = g - 0.15 - i * 0.12, k = e / 1.5; if (k <= 0 || k >= 1) continue; const [a, b] = streu(i + 2), d = s.goalI === 0 ? -1 : 1; c.globalAlpha = clamp((1 - k) * 4, 0, 1); note(c, (a - 0.5) * 120 + d * k * (180 + b * 560), -270 - Math.sin(k * PI) * (30 + a * 60) + k * k * 170, 1.35, [P.goldh, P.rosah, "#9ff5e2"][i % 3], Math.sin(e * 4 + i) * 0.5); } c.globalAlpha = 1;
  // Hut
  const hy = -208 - up * 34 + (s.calm ? 0 : Math.sin(t * 2.1) * 3); c.translate(0, hy); c.rotate(look * 0.05 + (froh && !s.calm ? Math.sin(g * 6) * 0.07 : 0));
  if (z.kerzen > 0) { c.globalCompositeOperation = "lighter"; blit(c, layer("ball2-schein", -260, -190, 260, 90, b => glow(b, 0, -60, 250, "255,196,90", 0.5, 0.5), 0.4)); c.globalCompositeOperation = "source-over"; }
  blit(c, layer("ball2-hut", -160, -80, 160, 56, hut));
  for (let i = 0; i < 5; i++) { const k = clamp((froh ? 5 : z.kerzen) - i, 0, 1); if (k > 0) flamme(c, KX[i], KY[i], back(k) * (1.12 + (froh ? 0.2 : 0)), t, i); else if (!s.calm) { const r = (t * 0.5 + i * 0.3) % 1; c.globalAlpha = 0.35 * (1 - r); punkt(c, KX[i] + Math.sin(r * 6 + i) * 4, KY[i] - 6 - r * 26, 4 + r * 5, "#fff"); c.globalAlpha = 1; } }
  c.restore();
}
function maestroBild(b) {
  const p = c => { c.moveTo(-146, -14); c.bezierCurveTo(-138, -70, -140, -104, -128, -136); c.bezierCurveTo(-96, -238, 96, -238, 128, -136); c.bezierCurveTo(140, -104, 138, -70, 146, -14); for (let i = 0; i < 5; i++) { const x = 146 - i * 58.4; c.bezierCurveTo(x - 12, 16, x - 46, 16, x - 58.4, -14); } c.closePath(); };
  shape(b, p, lin(b, -205, 6, [[0, "#f2fff8"], [0.55, "#c4f7e6"], [1, "#7fd6c8"]]), L, 7);
  inside(b, p, () => { b.fillStyle = "rgba(30,120,130,.22)"; b.beginPath(); b.moveTo(150, 20); b.lineTo(80, 20); b.bezierCurveTo(128, -60, 118, -150, 70, -206); b.lineTo(170, -200); b.fill(); b.fillStyle = "rgba(255,255,255,.8)"; b.beginPath(); b.ellipse(-86, -156, 10, 24, 0.5, 0, TAU); b.fill(); });
  // Fliege und Frackknöpfe
  for (const d of [-1, 1]) shape(b, c => { c.moveTo(0, -34); c.bezierCurveTo(d * 20, -58, d * 48, -58, d * 48, -46); c.lineTo(d * 48, -18); c.bezierCurveTo(d * 48, -8, d * 20, -10, 0, -30); }, P.rosad, L, 5); shape(b, box(-11, -44, 22, 24, 8), "#ff8fb4", L, 5);
}
function hut(b) {
  for (const d of [-1, 1]) for (const [x, y] of [[124, -20], [64, -34]]) strich(b, c => { c.moveTo(0, 8); c.bezierCurveTo(d * x * 0.4, 32, d * x, 26, d * x, y); }, [[17, L], [9, P.gold]]);
  shape(b, box(-11, -44, 22, 56, 8), P.gold, L, 5);
  shape(b, box(-92, 2, 184, 20, 10), P.gold, L, 5); b.fillStyle = P.goldh; b.fillRect(-82, 6, 164, 5);
  for (let i = 0; i < 7; i++) { const x = -78 + i * 26, l = 12 + (i % 2) * 8; shape(b, poly([[x, 22], [x + 7, 22 + l * 0.6], [x, 22 + l + 6], [x - 7, 22 + l * 0.6]]), i % 2 ? "#ff9dbd" : "#b8fff0", L, 3.5); }
  KX.forEach((x, i) => { const y = KY[i]; shape(b, box(x - 9, y, 18, 34, 4), P.creme, L, 4.5); strich(b, c => { c.moveTo(x - 4, y + 6); c.lineTo(x - 4, y + 16); }, [[4, P.rosah]]); shape(b, c => { c.moveTo(x - 20, y + 30); c.lineTo(x + 20, y + 30); c.quadraticCurveTo(x + 14, y + 46, x, y + 46); c.quadraticCurveTo(x - 14, y + 46, x - 20, y + 30); }, P.gold, L, 4.5); });
}

// ================= Kapelle =================
const note = (c, x, y, k, col, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); for (const [w, f] of [[8, L], [0, col]]) { c.fillStyle = f; c.strokeStyle = f; c.lineWidth = w || 4; c.beginPath(); c.ellipse(-6, 10, 8, 6, -0.4, 0, TAU); if (w) c.stroke(); c.fill(); c.lineWidth = w ? 11 : 4; c.beginPath(); c.moveTo(1, 8); c.lineTo(1, -16); c.quadraticCurveTo(12, -14, 12, -4); c.stroke(); } c.restore(); };
const LEUTE = [["bass", -590, 288, "#d989b4"], ["trompete", -424, 288, "#8f8bd6"], ["akkordeon", 424, 288, "#d989b4"], ["trommel", 590, 288, "#8f8bd6"]];
function kapelle(c, s, t, z, g) {
  const froh = g < JUBEL, tempo = s.calm ? 0 : z.auf || froh ? 1 : 0.5, beat = t * 2.4 * (tempo || 0);
  LEUTE.forEach(([art, dx, y, col], i) => {
    const hop = s.calm ? 0 : Math.abs(Math.sin(beat * PI / 2 + i * 0.9)) * (froh ? 26 : z.auf ? 11 : 6), kipp = s.calm ? 0 : Math.sin(beat * PI / 2 + i) * 0.045, x = M + dx;
    c.fillStyle = "rgba(20,10,60,.3)"; c.beginPath(); c.ellipse(x, 288, 50 - hop * 0.5, 6, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y - 6 - hop); c.rotate(kipp);
    blit(c, layer("ball2-" + art, -100, -170, 100, 16, b => musiker(b, art, col)));
    if (art === "akkordeon") { const q = s.calm ? 0 : Math.sin(beat * PI / 2) * 10; blit(c, layer("ball2-balg", -52, -60, 52, 0, balg), q > 0 ? 0 : 0, 0); for (const d of [-1, 1]) { const hx = d * (50 + q); shape(c, box(hx - 11, -58, 22, 54, 6), P.beere, L, 4.5); for (let k = 0; k < 3; k++) punkt(c, hx, -46 + k * 14, 4, P.goldh); shape(c, ell(hx + d * 12, -28, 13), col, L, 4.5); } }
    if (art === "trommel") for (const d of [-1, 1]) { const h = s.calm ? 0 : Math.max(0, Math.sin(beat * PI + (d > 0 ? PI : 0))) * 24; strich(c, q => { q.moveTo(d * 48, -78 - h); q.lineTo(d * 18, -54 - h * 0.35); }, [[10, L], [5, P.creme]]); shape(c, ell(d * 50, -80 - h, 13), col, L, 4.5); }
    if (art === "bass") { const h = Math.sin(beat * PI) * 16; strich(c, q => { q.moveTo(8 + h, -44); q.lineTo(74 + h, -32); }, [[9, L], [4, P.creme]]); shape(c, ell(14 + h, -42, 12), col, L, 4.5); }
    c.restore();
    if (!s.calm && (tempo === 1 || i % 2)) { const r = (t * 0.42 + i * 0.27) % 1; c.globalAlpha = clamp((1 - r) * 3, 0, 1) * clamp(r * 6, 0, 1); note(c, x + (dx < 0 ? 56 : -56) + Math.sin(r * 7) * 12, y - 120 - r * 70, 0.95 + r * 0.25, [P.goldh, P.rosah][i % 2], Math.sin(r * 5) * 0.3); c.globalAlpha = 1; }
  });
}
function balg(b) { for (let i = -4; i <= 4; i++) shape(b, box(i * 10 - 6, -54 + (i & 1) * 3, 12, 46 - (i & 1) * 6, 3), i & 1 ? P.rosad : "#ff8fb4", L, 3.5); }
function leib(b, col, w = 50, h = 138) {
  const p = c => { c.moveTo(-w, -4); c.bezierCurveTo(-w * 0.96, -h * 0.4, -w * 0.96, -h * 0.55, -w * 0.84, -h * 0.68); c.bezierCurveTo(-w * 0.66, -h * 1.1, w * 0.66, -h * 1.1, w * 0.84, -h * 0.68); c.bezierCurveTo(w * 0.96, -h * 0.55, w * 0.96, -h * 0.4, w, -4); for (let i = 0; i < 4; i++) { const x = w - i * w / 2; c.bezierCurveTo(x - 4, 12, x - w / 2 + 4, 12, x - w / 2, -4); } c.closePath(); };
  shape(b, p, col, L, 5.5); inside(b, p, () => { b.fillStyle = "rgba(60,20,110,.18)"; b.fillRect(w * 0.4, -h - 10, w, h + 30); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-w * 0.56, -h * 0.76, 5, 13, 0.5, 0, TAU); b.fill(); });
}
function gesicht(b, x, y, zu) {
  for (const d of [-1, 1]) { if (zu) strich(b, c => { c.moveTo(x + d * 17 - 9, y); c.quadraticCurveTo(x + d * 17, y - 10, x + d * 17 + 9, y); }, [[5, L]]); else { shape(b, ell(x + d * 17, y, 8, 11), L, null); punkt(b, x + d * 17 - 2, y - 4, 3, "#fff"); } b.fillStyle = "rgba(240,70,130,.4)"; b.beginPath(); b.ellipse(x + d * 31, y + 14, 8, 5, 0, 0, TAU); b.fill(); }
}
function musiker(b, art, col) {
  leib(b, col);
  if (art === "bass") {
    gesicht(b, -8, -92, true); strich(b, c => { c.moveTo(-16, -76); c.quadraticCurveTo(-8, -70, 0, -76); }, [[4.5, L]]);
    shape(b, box(38, -160, 12, 96, 4), "#6b2f3a", L, 4.5); shape(b, ell(44, -160, 11, 8), P.gold, L, 4);
    shape(b, c => { c.moveTo(44, -84); c.bezierCurveTo(80, -86, 72, -56, 64, -48); c.bezierCurveTo(92, -32, 84, 6, 44, 6); c.bezierCurveTo(4, 6, -4, -32, 24, -48); c.bezierCurveTo(16, -56, 8, -86, 44, -84); }, "#e2873f", L, 5.5);
    b.fillStyle = "rgba(255,230,160,.5)"; b.beginPath(); b.ellipse(22, -16, 7, 13, 0.4, 0, TAU); b.fill(); strich(b, c => { for (const d of [-3, 3]) { c.moveTo(44 + d, -140); c.lineTo(44 + d, -8); } }, [[2, P.creme]]); shape(b, box(34, -12, 20, 7, 2), "#6b2f3a", null);
    shape(b, ell(34, -108, 12), col, L, 4.5);
    shape(b, box(-34, -158, 46, 24, 4), "#2a2a5e", L, 4.5); shape(b, box(-46, -138, 70, 9, 4), "#2a2a5e", L, 4.5); b.fillStyle = P.rosad; b.fillRect(-31, -146, 40, 7);
  } else if (art === "trompete") {
    gesicht(b, 0, -96, true); b.fillStyle = "rgba(255,130,170,.7)"; punkt(b, -28, -78, 10, "rgba(255,120,165,.7)");
    strich(b, c => { c.moveTo(6, -76); c.lineTo(66, -92); }, [[17, L], [9, P.gold]]); strich(b, c => { c.moveTo(22, -72); c.quadraticCurveTo(40, -44, 54, -78); }, [[13, L], [6, P.gold]]);
    shape(b, c => { c.moveTo(60, -98); c.quadraticCurveTo(76, -104, 88, -122); c.lineTo(96, -72); c.quadraticCurveTo(80, -84, 64, -84); c.closePath(); }, P.goldh, L, 5); for (const x of [26, 36, 46]) shape(b, box(x, -104 + (46 - x) * 0.25, 6, 14, 2), P.creme, L, 3);
    shape(b, ell(36, -66, 13), col, L, 4.5); shape(b, ell(14, -62, 12), col, L, 4.5);
    shape(b, c => { c.moveTo(-40, -126); c.bezierCurveTo(-36, -160, 30, -164, 36, -130); c.closePath(); }, P.rosad, L, 4.5); punkt(b, -4, -156, 6, P.gold);
  } else if (art === "akkordeon") {
    gesicht(b, 0, -96, false); shape(b, c => { c.moveTo(-10, -80); c.quadraticCurveTo(0, -84, 10, -80); c.quadraticCurveTo(0, -60, -10, -80); }, "#8c2350", L, 4);
    // Blume und Schleife
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5; shape(b, ell(30 + Math.cos(a) * 10, -130 + Math.sin(a) * 10, 8), P.creme, L, 3.5); } punkt(b, 30, -130, 7, P.gold);
  } else {
    gesicht(b, 0, -100, false); strich(b, c => { c.moveTo(-10, -84); c.quadraticCurveTo(0, -76, 10, -84); }, [[4.5, L]]);
    strich(b, c => { c.moveTo(-76, 6); c.lineTo(-70, -72); }, [[8, L], [3, P.creme]]); shape(b, ell(-70, -74, 26, 7, -0.14), P.gold, L, 4.5);
    shape(b, ell(0, -22, 42, 34), P.beere, L, 5.5); shape(b, ell(0, -22, 32, 25), P.creme, P.gold, 5); shape(b, star(0, -21, 7, 15), P.rosad, null);
    shape(b, box(34, -46, 46, 30, 6), P.rosad, L, 5); shape(b, ell(57, -46, 24, 7), P.creme, L, 4.5);
    shape(b, poly([[-24, -132], [24, -132], [4, -166]]), P.gold, L, 4.5); punkt(b, 4, -166, 7, P.rosad);
  }
}

// ================= Tanzgeister =================
/** Ort und Zustand eines Tanzgeistes zur Spielzeit el */
function geistOrt(o, el, partner) {
  if (o.fang) { const k = Math.min(1, (el - o.fang.t0) / DAUER[o.art]); return { ...bahn(o, o.fang.d, k), k, haelt: true, d: o.fang.d }; }
  if (o.rueck && !(o.art === "polo" && o.rueck.voll)) { const e = (el - o.rueck.t0 - 0.35) / 0.9; if (e < 1) { const s = smooth(e); return { x: o.rueck.x + (o.cx - o.rueck.x) * s, y: o.rueck.y + (o.cy - o.rueck.y) * s, wink: true }; } }
  return { x: o.cx, y: o.cy };
}
function spur(c, o, d, a, t, ab = 0) { // Tanzweg aus Goldrauten, sie wandern in Tanzrichtung
  const n = o.art === "polo" ? 18 : 9, l = layer("ball2-raute", -18, -18, 18, 18, b => shape(b, star(0, 0, 6, 14, 4), P.goldh, INK, 4));
  for (let i = 0; i < n; i++) { const k = (i + (t * 1.2) % 1) / n; if (k < ab) continue; const p = bahn(o, d, k); c.globalAlpha = a * clamp(k * 9, 0, 1) * clamp((1 - k) * 9, 0, 1); blit(c, l, p.x, p.y); }
  c.globalAlpha = 1;
}
/** Schleifenband hinter dem tanzenden Geist: zeigt die Figur auf einen Blick */
function band(c, o, d, k) {
  const a = Math.max(0, k - 0.6), n = 22, pt = i => bahn(o, d, a + (k - a) * i / n); if (k < 0.04) return;
  for (const [w, col] of [[40, INK], [30, P.goldh], [14, "#ff7fae"]]) { c.fillStyle = col; c.beginPath(); const u = [], v = [];
    for (let i = 0; i <= n; i++) { const p = pt(i), q = bahn(o, d, Math.max(0, a + (k - a) * i / n - 0.01)), l = Math.hypot(p.x - q.x, p.y - q.y) || 1, h = (w / 2) * (0.18 + 0.82 * i / n), nx = -(p.y - q.y) / l * h, ny = (p.x - q.x) / l * h; u.push([p.x + nx, p.y + ny]); v.unshift([p.x - nx, p.y - ny]); }
    [...u, ...v].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); }
}
const ARM = (c, d, hx, hy, mx) => { strich(c, q => { q.moveTo(d * 37, -34); q.quadraticCurveTo(d * mx, -8, hx, hy); }, [[24, INK], [15, P.mint]]); shape(c, ell(hx, hy, 15, 14), P.goldh, INK, 4.5); };
const WANGEN = c => { c.fillStyle = "rgba(255,90,140,.5)"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 32, -58, 9, 6, 0, 0, TAU); c.fill(); } };
function tanzgeist(c, o, t, el) {
  const z = takt(o, el), lift = o.art === "lift", ort = geistOrt(o, el), haelt = !!ort.haelt, wink = !!ort.wink, auf = haelt ? 1 : z.auf, wach = haelt || wink || auf >= 0.15;
  let x = ort.x, y = ort.y; const typ = lift ? 2 : (o.sign > 0) !== !!o.tausch ? 1 : 0;
  // Lichtkegel am Boden: hier wird getanzt
  if (!lift) { c.fillStyle = "rgba(70,10,70,.24)"; c.beginPath(); c.ellipse(x, G - 5, 48, 7, 0, 0, TAU); c.fill(); if (auf > 0) { c.globalAlpha = auf; blit(c, layer("ball2-boden", -110, -26, 110, 26, b => { glow(b, 0, 0, 108, "255,240,170", 0.95, 0.22); }), x, G - 8); c.globalAlpha = 1; } }
  if (haelt) band(c, o, o.fang.d, ort.k);
  if (auf > 0 && !lift) { if (haelt) spur(c, o, o.fang.d, 1, t, ort.k + 0.05); else if (o.art === "polo") { if (o.sign < 0) spur(c, o, 1, auf, t); } else for (const d of [-1, 1]) spur(c, o, d, 0.85 * auf, t); }
  if (lift && auf > 0) { for (let i = 0; i < 6; i++) { const k = (i / 6 + t * 0.35) % 1; c.globalAlpha = auf * Math.sin(k * PI); note(c, o.cx + Math.sin(k * 9 + i) * 34, o.cy - 20 - k * 225, 1.15, i % 2 ? P.goldh : P.rosah, Math.sin(k * 8) * 0.3); } c.globalAlpha = 1; }
  if (!haelt && !lift) { y += Math.sin(t * 1.8 + o.cx) * 5; x += Math.sin(t * 0.9 + o.cx) * 5; }
  if (lift && !haelt && !wink) { if (auf <= 0) return; y += 92 - 74 * back(auf); }   // wartet im Flügel, schaut ab der Ansage heraus
  c.save();
  if (lift && !haelt && !wink) { c.beginPath(); c.rect(o.cx - 130, 200, 260, 556 - 200); c.clip(); }
  if (auf > 0 && !lift) { // Fangkreis
    c.save(); c.translate(x, y); c.globalAlpha = auf; blit(c, layer("ball2-kreis", -132, -132, 132, 132, b => { glow(b, 0, 0, 130, "255,236,150", 0.95); b.fillStyle = "rgba(255,240,170,.28)"; b.beginPath(); b.arc(0, 0, 82, 0, TAU); b.fill(); })); c.rotate(t * 0.8); const r = 82 * back(auf);
    c.setLineDash([24, 18.93]); c.lineCap = "butt"; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = z.scharf || haelt ? P.gold : "#fff"; c.stroke(); c.setLineDash([]); c.lineCap = "round"; c.restore();
  }
  c.translate(x, y); c.rotate(haelt && o.art === "dreh" ? ort.d * Math.sin(ort.k * TAU) * 0.3 : haelt ? ort.d * 0.12 * Math.sin(ort.k * PI) : Math.sin(t * 1.4 + o.cx) * 0.05);
  if (!wach) { // Pause: schlummert als ein durchscheinendes Bild
    c.globalAlpha = 0.6; blit(c, layer("ball2-schlaf" + typ, -96, -156, 96, 96, b => { tanzBild(b, typ); for (const d of [-1, 1]) ARM(b, d, d * 13, 6, 50); for (const d of [-1, 1]) strich(b, q => { q.moveTo(d * 17 - 9, -72); q.quadraticCurveTo(d * 17, -64, d * 17 + 9, -72); }, [[5, INK]]); strich(b, q => { q.moveTo(-6, -54); q.quadraticCurveTo(0, -50, 6, -54); }, [[4.5, INK]]); WANGEN(b); })); c.restore(); return;
  }
  // Arme: weit offen, um den Ball, oder zum Abschied winkend
  const a = back(auf), hand = haelt ? [37, 10] : [20 + 62 * a, 14 - 34 * auf];
  blit(c, layer("ball2-wach" + typ, -100, -160, 100, 100, b => tanzBild(b, typ, true)));
  for (const d of [-1, 1]) wink ? (d > 0 ? ARM(c, d, 74, -76 + Math.sin(t * 9) * 10, 84) : ARM(c, d, -30, 16, 60)) : ARM(c, d, d * hand[0], hand[1], hand[0] * 0.6 + 32);
  for (const d of [-1, 1]) { if (haelt || wink) strich(c, q => { q.moveTo(d * 17 - 10, -68); q.quadraticCurveTo(d * 17, -84, d * 17 + 10, -68); }, [[5.5, INK]]); else { shape(c, ell(d * 17, -74, 9, 13), INK, null); punkt(c, d * 17 - 2, -79, 4, "#fff"); } }
  WANGEN(c); shape(c, q => { q.moveTo(-11, -60); q.quadraticCurveTo(0, -63, 11, -60); q.quadraticCurveTo(0, -36, -11, -60); }, "#8c2350", INK, 4);
  c.restore();
}
function tanzBild(b, typ, rand) {
  const rock = typ ? P.beere : "#12606f", saum = typ ? "#ff9dbd" : "#52c9bd";
  // Unterteil: Ballkleid oder Frack, dunkel, damit der Ball davor leuchtet
  const p = c => { c.moveTo(-36, -40); c.bezierCurveTo(-40, 0, -66, 30, -76, 58); for (let i = 0; i < 4; i++) { const x = -76 + i * 38; c.bezierCurveTo(x + 6, 82, x + 32, 82, x + 38, 58); } c.bezierCurveTo(66, 30, 40, 0, 36, -40); c.closePath(); };
  const kopf = c => { c.moveTo(-40, -36); c.bezierCurveTo(-56, -132, 56, -132, 40, -36); c.bezierCurveTo(20, -22, -20, -22, -40, -36); };
  if (rand) { // heller Rand wie bei den Spielern: gehört nach vorn
    const q = c => { p(c); kopf(c); if (typ === 1) poly([[-26, -100], [-32, -128], [-14, -114], [0, -136], [14, -114], [32, -128], [26, -100]])(c); else if (typ === 0) { c.rect(-25, -146, 50, 44); c.rect(-40, -108, 80, 10); } else c.ellipse(0, -112, 14, 10, 0, 0, TAU); };
    b.beginPath(); q(b); b.lineWidth = 17; b.strokeStyle = "#fffbe8"; b.lineJoin = "round"; b.stroke();
  }
  shape(b, p, lin(b, -40, 80, [[0, rock], [1, typ ? "#7a1d55" : "#0b3f55"]]), INK, 5.5);
  inside(b, p, () => { strich(b, c => { c.moveTo(-80, 46); for (let i = 0; i < 4; i++) { const x = -76 + i * 38; c.bezierCurveTo(x + 6, 68, x + 32, 68, x + 38, 46); } }, [[8, saum]]); b.strokeStyle = "rgba(255,255,255,.14)"; b.lineWidth = 6; for (const d of [-1, 0, 1]) { b.beginPath(); b.moveTo(d * 12, -20); b.lineTo(d * 38, 44); b.stroke(); } });
  shape(b, kopf, lin(b, -108, -26, [[0, "#ffffff"], [1, "#bff3e2"]]), INK, 5.5);
  if (typ === 1) { shape(b, poly([[-26, -100], [-32, -128], [-14, -114], [0, -136], [14, -114], [32, -128], [26, -100]]), P.gold, INK, 4.5); for (const [x, y] of [[-32, -128], [0, -136], [32, -128]]) shape(b, ell(x, y, 5), "#ff7fae", INK, 3); }
  else if (typ === 0) { shape(b, box(-25, -146, 50, 44, 5), "#2a2a5e", INK, 5); b.fillStyle = P.rosad; b.fillRect(-22, -118, 44, 9); shape(b, box(-40, -108, 80, 10, 5), "#2a2a5e", INK, 4.5); }
  else shape(b, ell(0, -112, 14, 10), P.gold, INK, 4.5);
  for (const d of [-1, 1]) shape(b, poly([[0, -30], [d * 20, -40], [d * 20, -20]]), P.gold, INK, 4); shape(b, ell(0, -30, 6), P.goldh, INK, 3.5);
}

// ================= Flügel und Leuchter (Layout 3) =================
function fluegel(c, o, el) {
  const x = o.x - o.w / 2, y = o.y, w = o.w, ton = clamp(1 - (el - (o.ton ?? -9)) / 0.5, 0, 1);
  blit(c, layer("ball2-fluegel", x - 20, y - 10, x + w + 20, G + 8, b => {
    b.fillStyle = "rgba(60,8,70,.3)"; b.beginPath(); b.ellipse(o.x, G, w * 0.55, 7, 0, 0, TAU); b.fill();
    for (const dx of [12, w - 36]) { shape(b, box(x + dx, y + 58, 24, G - y - 58, 5), P.gold, INK, 5); }
    shape(b, box(x, y + 2, w, 70, [8, 8, 26, 26]), lin(b, y, y + 72, [[0, "#2aa3a6"], [1, "#0e5468"]]), INK, 6);
    b.fillStyle = "rgba(255,255,255,.18)"; b.fillRect(x + 6, y + 16, w - 12, 5);
    shape(b, box(x - 9, y, w + 18, 16, 8), P.gold, INK, 5.5); b.fillStyle = P.goldh; b.fillRect(x + 2, y + 3, w - 4, 4);
    // Augen und Tastengrinsen
    for (const d of [-1, 1]) { shape(b, ell(o.x + d * 80, y + 38, 15, 16), "#fff", INK, 4.5); punkt(b, o.x + d * 76, y + 36, 7.5, INK); punkt(b, o.x + d * 76 - 2, y + 32, 3, "#fff"); }
    const m = q => { q.moveTo(o.x - 56, y + 25); q.lineTo(o.x + 56, y + 25); q.quadraticCurveTo(o.x + 56, y + 64, o.x + 24, y + 64); q.lineTo(o.x - 24, y + 64); q.quadraticCurveTo(o.x - 56, y + 64, o.x - 56, y + 25); };
    shape(b, m, "#fffaf0", INK, 5); inside(b, m, () => { b.fillStyle = INK; for (let i = 1; i < 8; i++) { const X = o.x - 56 + i * 14; b.fillRect(X - 1, y + 25, 2, 42); if (i % 4 !== 3) b.fillRect(X - 4, y + 25, 8, 20); } });
  }));
  if (ton > 0) for (let i = 0; i < 3; i++) { c.globalAlpha = ton; note(c, o.x + (i - 1) * 50, y - 20 - (1 - ton) * 50, 1, P.goldh, (i - 1) * 0.3); } c.globalAlpha = 1;
}
/** Leuchter als Platte: zwei Minigeister halten ihn, Kristalle hängen darunter */
function leuchter(c, q, o, t) {
  const w = o.w; c.translate(q.x, q.y);
  for (const d of [-1, 1]) { c.save(); c.translate(d * (w / 2 + 2), 14 + Math.sin(t * 2 + d) * 2); c.scale(d * 1.35, 1.35); blit(c, layer("ball2-mini", -24, -44, 40, 44, b => { shape(b, k => { k.moveTo(-6, 34); k.lineTo(-6, 0); k.arc(12, 0, 18, PI, 0); k.lineTo(30, 34); k.lineTo(21, 26); k.lineTo(12, 34); k.lineTo(3, 26); k.closePath(); }, P.mint, INK, 4.5); punkt(b, 6, 0, 3.6, INK); punkt(b, 18, 0, 3.6, INK); strich(b, k => { k.moveTo(8, 9); k.quadraticCurveTo(12, 13, 16, 9); }, [[3.5, INK]]); shape(b, ell(-8, 2, 8), P.goldh, INK, 4); })); c.restore(); }
  blit(c, layer("ball2-leuchter", -w / 2 - 6, -6, w / 2 + 6, 96, b => {
    for (let i = 0; i < 7; i++) { const x = -57 + i * 19, l = 24 + (3 - Math.abs(i - 3)) * 13; shape(b, poly([[x, 16], [x + 9, 16 + l * 0.65], [x, 18 + l], [x - 9, 16 + l * 0.65]]), i % 2 ? "#ff9dbd" : "#b8fff0", INK, 3.5); }
    shape(b, box(-w / 2, 0, w, 18, 9), P.gold, INK, 5); b.fillStyle = P.goldh; b.fillRect(-w / 2 + 10, 4, w - 20, 4);
  }));
}

const wurf = { x: 770, y: 420, vx: -520, vy: -260 };
export const szenen = {
  ruhe: { t: 9.4, ball: { x: 1010, y: 250 } },
  ansage: { t: 3.75, ball: { x: 700, y: 250 } },
  aktion: { t: 5, ball: wurf, lauf: true, vor: 14, folge: [4, 22] },
  tor: { t: 9, tor: 0, vor: 50, ball: { x: 1715, y: 560 } },
  layout2: { layout: 1, t: 5, ball: { x: 455, y: 420, vx: -140, vy: -500 }, a: { x: 640 }, lauf: true, vor: 40, folge: [3, 34] },
  "layout2-ansage": { layout: 1, t: 4.1, ball: { x: 860, y: 480 } },
  layout3: { layout: 2, t: 4.6, ball: { x: 820, y: 420, vx: 120, vy: 100 }, lauf: true, vor: 30, folge: [4, 22] },
  "layout3-ruhe": { layout: 2, t: 9.4, ball: { x: 1210, y: 250 } },
  "schnell-grafik": { t: 4.8, grafik: "low" },
  "klein-ruhe": { t: 9.4, ball: { x: 1010, y: 250 } },
  "klein-ansage": { t: 3.75, ball: { x: 700, y: 250 } },
  "klein-aktion": { t: 5, ball: wurf, lauf: true, vor: 14, folge: [2, 40] },
  "klein-layout3": { layout: 2, t: 4.6, ball: { x: 820, y: 420, vx: 120, vy: 100 }, lauf: true, vor: 60 },
  "klein-tor": { t: 9, tor: 1, vor: 50, ball: { x: 50, y: 560 } },
};
