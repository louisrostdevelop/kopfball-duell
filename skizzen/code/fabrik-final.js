// Süßigkeitenfabrik „Die Blubbermaschine“: Eine Kaugummimaschine mit Gesicht pustet Blasen übers Feld.
// Dicke Backen = gleich kommt eine Blase. Matt = harmlos, prall mit weißem Rand = klebt. Fliegt der Ball hinein, zieht er das
// Gummi zur langen Zunge, dann ploppt es. Pink ist nur, was klebt.
// Aufbau: 1 SPIELREGEL (rein, ohne Zeichnung: gehört nach content/layouts.js und core/sim/obstacles.js), 2 KULISSE,
// 3 MASCHINE, 4 BODEN, 5 HINDERNISSE (gehören in ein Modul neben ui/render/arena-welten.js), 6 LABOR (Szenen, nicht übernehmen).
import { W, G, FIELD_REF, GOAL_W } from "/js/content/config.js";
import { dexp, dhypot, dsin } from "/js/content/dmath.js";
import { ev, pr, shoePos } from "/js/core/sim/base.js";
import { ballG } from "/js/core/sim/rules.js";
import { obsBall, obsPlayer } from "/js/core/sim/obstacles.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, tile } from "/js/ui/render/layers.js";

// ====================================================================================================================
// 1 SPIELREGEL: nur Spielzeit (st.el) und Spielzustand, keine Uhr, kein Zufall, nur dmath
// ====================================================================================================================
// Bauteile (dx, y, Spiegelung wie in layouts.js; dx > 0 bekommt sein Gegenstück):
//   gum:   Kaugummiblase. r = Größe, per = Takt, ph = Ruhe am Anfang des Takts, auf = so lange scharf, zug = [Grundlänge, je px/s
//          Balltempo, höchstens]: so weit zieht der Ball das Gummi. Ein Fang je Takt. aus: "mund" oder "horn" (nur Zeichnung).
//   band:  Förderband im Boden: w = Breite, v = Tempo (> 0 zur Mitte), per = dreht alle per Sekunden (0 = nie).
//   plat mit v: Hochband, der liegende Ball fährt mit (statt zur Kante zu rollen).
//   plat mit kleb: Block mit Kaugummi obendrauf. Ist es verbraucht, spuckt die Maschine nach leer Sekunden neues.
// Takt und Bänder beginnen mit jedem Anpfiff neu (o.t0). Vorher stehen sie still.
export const LAYOUT = [
  // 1 Große Blase: Wettlauf in der Mitte, die Bänder drehen alle 8 s
  { items: [{ t: "band", dx: 270, w: 300, v: 120, per: 8 }, { t: "gum", dx: 0, y: 356, r: 76, per: 9, ph: 2.6, auf: 4.4, zug: [170, 0.12, 280], aus: "mund" }] },
  // 2 Trompeten: zwei kleine Blasen auf den Flanken, ein langes Band zieht alles in die Mitte
  { items: [{ t: "band", dx: 140, w: 270, v: 90, per: 0 }, { t: "gum", dx: 285, y: 330, r: 58, per: 7, ph: 2, auf: 3, zug: [120, 0.1, 210], aus: "horn" }] },
  // 3 Hochbahn: Bänder oben tragen den Ball zur Mitte, dort klebt der Block
  { items: [{ t: "plat", dx: 372, y: 300, w: 250, h: 26, v: 150 }, { t: "plat", dx: 0, y: 572, w: 170, kleb: 1, leer: 3 }] },
];
/** Baut die Teile eines Layouts (wie buildObstacles) */
export function make(i) {
  const sx = (W - 2 * GOAL_W - 240) / (FIELD_REF - 2 * GOAL_W - 240), out = [];
  const add = (it, sign) => {
    const y = it.y ?? G, o = { t: it.t, cx: W / 2 + sign * it.dx * sx, cy: y, w: it.w || it.r * 2, h: it.h || (it.t === "plat" ? G - y : 0), r: it.r || 0, k: 1, block: it.t === "plat" && y >= 480, slick: false, mv: null, vx: 0, vy: 0, sign, t0: 0 };
    o.x = o.cx; o.y = o.cy;
    if (it.v) { o.v = -sign * it.v; o.per = it.per || 0; }
    if (it.t === "gum") Object.assign(o, { per: it.per, ph: it.ph, auf: it.auf, zug: it.zug, aus: it.aus });
    if (it.kleb) { o.kleb = 1; o.leer = it.leer; }
    if (it.t === "gum" || it.kleb) Object.assign(o, { fang: null, popN: -1, popT: -9, px: 0, py: 0 });
    out.push(o);
  };
  for (const it of LAYOUT[i].items) { add(it, 1); if (it.dx) add(it, -1); }
  return out;
}

export const HALT = 0.9, HALT_BLOCK = 0.6, WACHS = 1.4, WARN = 1.4;   // klebt höchstens (Blase, Block); Vorwarnung Blase, Band
const EIN = 0.6, FREI = 0.12, OBEN = 262, STEIG = 236;                // Einziehen; ab da zählt Berühren; höchster Punkt beim Kleben, nach dem Plopp

/** Blase zur Spielzeit el: n = Takt, k = Größe 0..1, warn = wächst noch (harmlos), scharf = klebt */
export function gumAt(o, el) {
  const e = Math.max(0, el - o.t0), n = Math.floor(e / o.per), a = e - n * o.per - o.ph;
  if (o.fang) return { n, k: 1, warn: false, scharf: false, ein: false };
  if (o.popN === n || a < 0 || a > WACHS + o.auf + EIN) return { n, k: 0, warn: false, scharf: false, ein: false };
  if (a < WACHS) return { n, k: a / WACHS, warn: true, scharf: false, ein: false };
  if (a < WACHS + o.auf) return { n, k: 1, warn: false, scharf: true, ein: false, alt: a - WACHS };
  return { n, k: 1 - (a - WACHS - o.auf) / EIN, warn: false, scharf: false, ein: true };
}
/** Klebeblock: seit = Zeit seit dem letzten Plopp oder Anpfiff; voll = klebt wieder */
export const blockAt = (o, el) => { const seit = el - Math.max(o.popT, o.t0); return { seit, voll: seit >= o.leer }; };
/** Förderband: v = Tempo jetzt, weg = gefahrene Strecke, warn 0..1 = dreht gleich, neu = Richtung danach */
export function bandAt(o, el) {
  const e = Math.max(0, el - o.t0), A = 0.6;
  if (!o.per) { const s = e < A ? e * e / 2 / A : e - A / 2; return { v: o.v * Math.min(1, e / A), weg: o.v * s, warn: 0, neu: Math.sign(o.v) }; }
  const n = Math.floor(e / o.per), p = e - n * o.per, d = n % 2 ? -1 : 1, z = o.per - p, ganz = o.per - A;
  const s = p < A ? p * p / 2 / A : z < A ? ganz - z * z / 2 / A : p - A / 2;
  return { v: o.v * d * Math.min(1, p / A, z / A), weg: o.v * (n % 2 ? ganz - s : s), warn: z < WARN ? 1 - z / WARN : 0, neu: -d * Math.sign(o.v) };
}
/** Auslenkung des klebenden Balls: schießt hinaus, hängt gespannt da (wird noch etwas länger), schnellt zurück und über die Mitte */
export function zugAt(e) {
  if (e < 0.34) { const q = 1 - e / 0.34; return 1 - q * q * q; }
  if (e < 0.7) return 1 + 0.08 * (e - 0.34) / 0.36;
  const q = Math.min(1, (e - 0.7) / 0.2); return 1.08 - 1.38 * q * q * (3 - 2 * q);
}
/** Ort des klebenden Balls e Sekunden nach dem Fang */
export function klebAt(o, e, r) {
  const f = o.fang;
  if (o.kleb) return { x: o.x + f.dx * dexp(-6 * e), y: o.y - r + 14 * dsin(Math.min(1, e * 6) * 1.5707963) };
  const z = zugAt(e) * f.A, k = dexp(-7 * e);
  return { x: o.x + f.dx * k + f.ux * z, y: clamp(o.y + f.dy * k + f.uy * z, OBEN, G - r) };
}
/** Tempo beim Plopp ohne Berührung: so hoch, dass der Ball unter der Anzeige umkehrt; etwas Schwung vom Schuss bleibt */
export const ploppV = (o, y, g) => ({ vx: clamp(o.fang.vx * 0.3, -150, 150), vy: -Math.sqrt(2 * g * Math.max(60, y - STEIG)) });

const los = (st, o, n) => { o.popN = n; o.popT = st.el; o.px = st.b.x; o.py = st.b.y; o.fang = null; };
/** Klebt der Ball, oder fängt ihn eine Blase oder ein Block? Nach der Ballphysik jedes Schritts */
export function gumBall(st) {
  const b = st.b;
  for (const o of st.obs) {
    if (o.t !== "gum" && !o.kleb) continue;
    if (st.ph !== "play") {   // beim Tor platzen die Blasen mit, eine neue wächst bis zum Anstoß nicht
      const z = st.ph === "goal" && o.t === "gum" ? gumAt(o, st.el) : null;
      if (z && z.k > 0.15) { los(st, o, z.n); o.px = o.x; o.py = o.y; ev(st, { t: "obs", x: o.x, y: o.y, v: 400, k: "gum-platzt" }); } else if (z && z.k > 0) o.popN = z.n;
      o.fang = null; continue;
    }
    const g = o.kleb ? { n: 0, scharf: blockAt(o, st.el).voll } : gumAt(o, st.el);
    if (!o.fang) {
      if (!g.scharf || b.stick) continue;   // (Magnetschuh hält ihn fest)
      const dx = b.x - o.x, dy = b.y - o.y;
      if (o.kleb ? Math.abs(dx) > o.w / 2 + 4 || b.y > o.y - b.r * 0.5 || b.y + b.r < o.y - 3 : dhypot(dx, dy) > o.r + b.r * 0.4) continue;
      if (b.fx) { if (!o.kleb) { los(st, o, g.n); ev(st, { t: "obs", x: b.x, y: b.y, v: 600, k: "gum-durch" }); } continue; }   // Superschuss: Blase platzt, er fliegt weiter
      const v = dhypot(b.vx, b.vy), uy = v > 0 ? clamp(b.vy / v, -0.3, 0.6) : 0.6, s = b.vx < 0 || (b.vx === 0 && dx < 0) ? -1 : 1;
      o.fang = { t0: st.el, dx, dy, ux: v > 60 ? s * Math.sqrt(1 - uy * uy) * Math.min(1, 0.35 + Math.abs(b.vx) / 300) : 0, uy, vx: b.vx, A: o.kleb ? 0 : clamp(o.zug[0] + v * o.zug[1], 0, o.zug[2]) };
      b.spin = 0; ev(st, { t: "obs", x: b.x, y: b.y, v, k: "gum" });
    }
    const f = o.fang, e = st.el - f.t0, halt = o.kleb ? HALT_BLOCK : HALT;
    if (b.stick || b.fx) { los(st, o, g.n); continue; }
    // Wer berührt ihn? Beide zugleich: keiner bekommt den Vorteil, es ploppt wie von selbst
    const nah = p => { const s = shoePos(p); return dhypot(p.x - b.x, p.y - b.y) < pr(p) + b.r + 4 || dhypot(s.x - b.x, s.y - b.y) < 16 * p.sc + b.r + 6; };
    const a = e > FREI && nah(st.p[0]), c = e > FREI && nah(st.p[1]);
    if (a !== c) {   // zum Gegner: ein echter Schuss behält sein Tempo, sonst fliegt er im Bogen
      const d = a ? 1 : -1; if (d * b.vx < 520) { b.vx = d * 520; b.vy = -500; } else b.vy = Math.min(b.vy, 200);
      los(st, o, g.n); ev(st, { t: "obs", x: b.x, y: b.y, v: 520, k: "gum-frei" }); continue;
    }
    if (a || e >= halt) {
      const q = klebAt(o, Math.min(e, halt), b.r), v = ploppV(o, q.y, ballG(st)); b.x = q.x; b.y = o.kleb ? o.y - b.r - 1 : q.y; b.vx = v.vx; b.vy = v.vy;
      los(st, o, g.n); ev(st, { t: "obs", x: b.x, y: b.y, v: 600, k: "gum-plopp" }); continue;
    }
    Object.assign(b, klebAt(o, e, b.r)); b.vx = b.vy = 0;
  }
}
/** Bänder schieben, was darauf steht oder rollt */
export function bandStep(st, dt) {
  const b = st.b;
  for (const o of st.obs) {
    if (!o.v) continue;
    const { v } = bandAt(o, st.el), hoch = o.t === "plat", drauf = x => Math.abs(x - o.x) < o.w / 2;
    // Hochband: doppelt, weil die Plattform den liegenden Ball zur Kante rollen lässt (obstacles.js; dort gleich durch v ersetzen)
    if (!b.fx && !b.stick && drauf(b.x) && Math.abs(b.y + b.r - o.y) < 6) b.vx += clamp(v - b.vx, -(hoch ? 1800 : 700) * dt, (hoch ? 1800 : 700) * dt);
    if (!hoch) for (const p of st.p) if (p.onG && p.y > G - 70 && drauf(p.x)) p.x = clamp(p.x + v * dt, pr(p), W - pr(p));
  }
}
/** Bis zum Anpfiff steht alles, dann beginnt jeder Takt neu (vor der Ballphysik, wie obsTick) */
export function fabrikTick(st) { if (st.ph === "cd" || st.ph === "ko") for (const o of st.obs) if (o.t0 !== undefined) { o.t0 = st.el; o.popN = -1; o.popT = -9; o.fang = null; } }
/** Alles zusammen, einmal je Physikschritt */
export function mechanik(st, dt) { fabrikTick(st); bandStep(st, dt); gumBall(st); }
/** Für die Wiederholung: was je Teil zusätzlich in die Aufnahme gehört (recorder.js snap) */
export const snapTeil = o => ({ x: o.x, y: o.y, t0: o.t0, fang: o.fang && { ...o.fang }, popN: o.popN, popT: o.popT, px: o.px, py: o.py });

// ====================================================================================================================
// 2 KULISSE
// ====================================================================================================================
const FT = 330, L = "#3a1746", F = "#b98a6c", JUBEL = 3.4;   // hintere Feldkante; Kontur der Maschine; helle Kontur der hinteren Ebene
const TK = "#22b8b5", TKH = "#74e8dc", TKD = "#0f7d8c", PFL = "#5b2f7c", PFLH = "#8d5bb4", PFLD = "#3e1f5a", CREME = "#fff1d8", GOLD = "#ffc63f", GOLDD = "#e58a2c";
const GUM = "#ff4fa3", GUMH = "#ff9ccd", GUMD = "#e0217f";                                    // Pink: nur, was klebt
const KUGEL = ["#f2564b", "#ffc63f", "#fff1d8", "#74c95c", "#9a78e0"], TEAM = [["#ff7a1a", "#ffb066"], ["#1fc4ec", "#93ecff"]];
let M = W / 2, B0 = { k: 1, D: 120, oben: -60 }, ballJetzt = null, NEIG = 0;   // Feldmitte, Maß der Maschine (je Bildhöhe), Ball im gezeigten Stand, Neigung der Maschine -1..1
const frisch = () => { M = W / 2; };
const VY = G - (G - FT) / 0.18, kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const SX = () => (W - 2 * GOAL_W - 240) / (FIELD_REF - 2 * GOAL_W - 240), HORN = () => 285 * SX();
/** Die Maschine passt sich der Höhe unter der Anzeige an: am Handy flachere Kuppel und etwas kleiner. top = Unterkante der Anzeige */
const mass = (top = -60) => { const a = SOCKEL - top - 40, k = clamp(a / 334, 0.72, 1.06), D = Math.round(clamp(a / k - 240, 62, 150) / 4) * 4; return { k, D, oben: SOCKEL - (240 + D) * k }; };
const SOCKEL = 344, MUND = -84, HF = 232;                              // Fuß der Maschine; Mund und Kragen in ihren eigenen Maßen (0 = Fuß)
const mundY = () => SOCKEL + MUND * B0.k, mundX = () => M - NEIG * 0.17 * MUND * B0.k;   // der Mund lehnt sich mit der Maschine
const punkt = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const oval = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const strich = (c, pfad, cols) => { c.lineCap = c.lineJoin = "round"; for (const [w, col] of cols) { c.beginPath(); pfad(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } };
/** Zustand eines Teils: aus der Aufnahme (Wiederholung, snapTeil), sonst der laufende */
const stand = (o, q) => (q && "fang" in q ? { ...o, ...q } : o);

export const arena = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch(); const w = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, FT, [[0, "#c98f6e"], [0.3, "#e9bd93"], [0.7, "#f8dcb2"], [1, "#fdebc8"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    b.strokeStyle = "rgba(160,96,60,.12)"; b.lineWidth = 3; for (let i = 0, y = 300; y > R.y0; y -= 46, i++) { b.beginPath(); b.moveTo(R.x0, y); b.lineTo(R.x1, y); for (let x = M - 46 * 40 + (i % 2) * 46; x < R.x1; x += 92) { b.moveTo(x, y); b.lineTo(x, y - 46); } b.stroke(); }
    fenster(b);
    b.save(); b.globalCompositeOperation = "lighter"; glow(b, M, 40, 720, "255,226,170", 0.3); b.restore();
    for (const d of [-1, 1]) { saeule(b, M + d * 478, R.y0); glas(b, M + d * 800, d); }
    b.fillStyle = lin(b, R.y0, R.y0 + 180, [[0, "rgba(96,44,40,.42)"], [1, "rgba(96,44,40,0)"]]); b.fillRect(R.x0, R.y0, w, 180);
    boden(b, R, { pitch, fieldLines, front });
  },
  mid(c, s) { kulisse(c, s, false); },
  lite(c, s) { kulisse(c, s, true); },
  obs(c, o, q, t, el, s) {
    const z = stand(o, q);
    if (o.t === "band") { bodenband(c, z, el); return true; }
    if (o.t === "gum") { gummi(c, z, el, t, s.calm); return true; }
    if (o.t !== "plat") return false;
    if (o.kleb) klebblock(c, z, el, s.calm); else if (o.v) hochband(c, z, q, el); else return false;
    return true;
  },
  air(c, s) { // Puderzucker im Licht
    const t = s.calm ? 2 : s.t; for (let i = 0; i < 20; i++) { const x = ((i * 0.618) % 1) * W + Math.sin(t * 0.5 + i * 1.9) * 30, y = -160 + ((i * 0.377 + t * 0.014) % 1) * 600; punkt(c, x, y, 1.8 + (i % 3), `rgba(255,250,232,${0.5 + 0.25 * Math.sin(t + i)})`); }
  },
});

/** st ohne s: ruhender Grund (Bewegtes kommt je Bild dazu); st mit s: Vorschaubild, alles einmal */
function kulisse(c, s, sparsam) {
  frisch(); const t = s.calm ? 2 : s.t, el = s.el || 0, g = s.goalT, st = s.st, obs = (st && st.obs) || [], q = (s.view && s.view.obsP) || obs, teile = obs.map((o, i) => stand(o, q[i]));
  ballJetzt = s.view && s.view.b; B0 = mass(s.top ?? s.y0 + 130);
  const grund = s.still && !st, bd = teile.find(o => o.v), weg = bd ? bandAt(bd, el).weg * bd.sign : -(s.calm ? 0 : t * 60);   // alle Räder laufen mit den Bändern im Spiel
  if (!sparsam) {
    if (!grund) for (const d of [-1, 1]) watte(c, d, t, g, s.calm);
    for (const d of [-1, 1]) { rad(c, M + d * 598, 124, 84, 12, d * weg / 84); rohr(c, d, t); }
    laufband(c, s, s.calm ? 0 : weg * 0.6);
  }
  if (grund) return;
  reihen(c, s, t, sparsam || s.calm ? 0 : weg * 0.6, g, obs.filter(o => o.t === "plat" && o.v && o.x > M));
  maschine(c, s, t, el, g, teile, sparsam);
}

function fenster(b) {
  const x = M, y = 34, r = 392;
  b.save(); b.beginPath(); b.rect(x - 500, -600, 1000, 600 + FT); b.clip();
  shape(b, ell(x, y, r + 24), lin(b, y - r, FT, [[0, "#fff3d6"], [1, "#eec394"]]), F, 6);
  inside(b, ell(x, y, r), () => {
    b.fillStyle = lin(b, y - r, FT, [[0, "#6fbfe0"], [0.5, "#aee0ea"], [0.8, "#f3f3d2"], [1, "#ffe6ae"]]); b.fillRect(x - r, y - r, r * 2, r * 2);
    glow(b, x, 40, 330, "255,250,214", 0.85);
    b.fillStyle = "rgba(255,252,226,.3)"; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + 0.1; b.beginPath(); b.moveTo(x, 60); b.lineTo(x + Math.cos(a) * 620, 60 + Math.sin(a) * 620); b.lineTo(x + Math.cos(a + 0.2) * 620, 60 + Math.sin(a + 0.2) * 620); b.fill(); }
    // Hügel aus Eiscreme, zwei Lollibäume
    for (const [hx, hy, hr, col] of [[-330, 330, 190, "#c9b8ec"], [330, 340, 210, "#c9b8ec"], [-240, 402, 190, "#93dcb6"], [260, 406, 190, "#93dcb6"]]) oval(b, x + hx, hy, hr, hr * 0.8, col);
    for (const [lx, ly, lr, col] of [[-312, 128, 30, "#f58a72"], [318, 134, 30, "#ffd061"]]) { b.strokeStyle = "#fff8ea"; b.lineWidth = 8; b.beginPath(); b.moveTo(x + lx, ly); b.lineTo(x + lx, ly + 110); b.stroke(); punkt(b, x + lx, ly, lr, col); b.strokeStyle = "rgba(255,255,255,.75)"; b.lineWidth = 5; b.beginPath(); for (let a = 0; a < 11; a += 0.3) b.lineTo(x + lx + Math.cos(a) * a * lr / 13, ly + Math.sin(a) * a * lr / 13); b.stroke(); }
    for (const [cx, cy, z] of [[-240, -70, 1], [236, -130, 1.15], [250, 40, 0.7]]) for (const [dx, dy, q] of [[-34, 6, 20], [0, -6, 28], [34, 6, 20], [14, 10, 20], [-14, 10, 20]]) punkt(b, x + cx + dx * z, y + cy + dy * z, q * z, "rgba(255,255,250,.95)");
  });
  strich(b, c => { for (const a of [-2.7, -2.1, -1.04, -0.44]) { c.moveTo(x + Math.cos(a) * 130, y + Math.sin(a) * 130); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } }, [[15, F], [7, "#fff3d6"]]);
  shape(b, ell(x, y, r), null, F, 4);
  for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; punkt(b, x + Math.cos(a) * (r + 12), y + Math.sin(a) * (r + 12), 4, "#d89a62"); }
  b.restore();
}
function saeule(b, x, y0) { // Zuckerstange, blass
  shape(b, box(x - 18, y0 - 20, 36, FT - y0 + 10, 4), "#fff6e2", F, 4);
  inside(b, box(x - 16, y0, 32, FT - y0, 2), () => { b.fillStyle = "rgba(233,106,84,.5)"; for (let y = y0 - 40; y < FT; y += 60) { b.beginPath(); b.moveTo(x - 18, y + 28); b.lineTo(x + 18, y); b.lineTo(x + 18, y + 26); b.lineTo(x - 18, y + 54); b.fill(); } b.fillStyle = "rgba(150,90,60,.14)"; b.fillRect(x + 5, y0, 13, FT - y0); });
}
function glas(b, x, d) { // Bonbonglas am Rand, blass
  const y0 = 10, w = 150, h = 280;
  shape(b, box(x - w / 2, y0, w, h, 34), "#e9f7ee", F, 5);
  inside(b, box(x - w / 2 + 3, y0 + 3, w - 6, h - 6, 31), () => { const r = rng(d > 0 ? 12 : 45); for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const xx = x - 74 + i * 31 + (j % 2) * 15, yy = y0 + h - 14 - j * 28 + r(-3, 3); shape(b, ell(xx, yy, 18), KUGEL[Math.floor(r(0, 5))], "#c79a7c", 3); }
    b.fillStyle = "rgba(255,240,212,.5)"; b.fillRect(x - w / 2, y0, w, h); b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(x - w / 2 + 13, y0, 12, h); });
  shape(b, box(x - w / 2 - 9, y0 - 28, w + 18, 34, 11), "#f0c06a", F, 5);
}
const zahn = (R, n) => c => { for (let k = 0; k < n; k++) { const a = k / n * TAU, s = TAU / n; for (const [u, r] of [[-0.3, R * 0.83], [-0.19, R], [0.19, R], [0.3, R * 0.83]]) c.lineTo(Math.cos(a + u * s) * r, Math.sin(a + u * s) * r); } c.closePath(); };
function rad(c, x, y, r, n, a) { // Zahnrad in hellen Tönen: gehört zur hinteren Ebene
  const l = layer("fab-rad", -r - 6, -r - 6, r + 6, r + 6, b => { shape(b, zahn(r, n), lin(b, -r, r, [[0, "#c9ece0"], [1, "#94d2c8"]]), F, 5); shape(b, ell(0, 0, r * 0.6), "#fbe6c0", F, 4); for (let k = 0; k < 5; k++) { b.save(); b.rotate(k / 5 * TAU); shape(b, box(-r * 0.09, -r * 0.62, r * 0.18, r * 0.62, 4), "#b4e2d6", F, 3.5); b.restore(); } shape(b, ell(0, 0, r * 0.6), null, F, 4); shape(b, ell(0, 0, r * 0.22), "#f6c35c", F, 4); });
  c.save(); c.translate(x, y); c.rotate(a); blit(c, l); c.restore();
}
// Glasrohr: endet weit hinter der Kuppel, auch wenn sie sich zur Seite lehnt. Weg u 0..1 (außen → Ende), bei REIN ist der Kuppelrand
const REIN = 0.9, rohrPunkt = (d, u) => { const y = B0.oben + 26, X = [990, 560, 360, 30], Y = [y + 2, y - 8, y - 46, y + 36], v = 1 - u, z = a => v * v * v * a[0] + 3 * v * v * u * a[1] + 3 * v * u * u * a[2] + u * u * u * a[3]; return [M + d * z(X), z(Y)]; };
function rohr(c, d, t) {
  const y = B0.oben + 26, pf = q => { q.moveTo(M + d * 990, y + 2); q.bezierCurveTo(M + d * 560, y - 8, M + d * 360, y - 46, M + d * 30, y + 36); }, xs = [M + d * 4, M + d * 1010];
  blit(c, layer("fab-rohr" + d + Math.round(y), Math.min(...xs), y - 52, Math.max(...xs), y + 64, b => { strich(b, pf, [[46, F], [38, "#cfeee6"], [25, "#eefbf2"]]); b.save(); b.translate(0, -10); strich(b, pf, [[5, "rgba(255,255,255,.9)"]]); b.restore(); }));
  for (let k = 0; k < 5; k++) { const [x, yy] = rohrPunkt(d, (t * 0.05 + k / 5) % 1); blit(c, layer("fab-blass" + k, -14, -14, 14, 14, b => shape(b, ell(0, 0, 11), shade(KUGEL[k], 0.35), F, 3)), x, yy + 2); }
}
function watte(c, d, t, g, calm) { // Zuckerwatte aus den Schornsteinen
  const mehr = g < JUBEL && !calm ? 1.35 : 1, l = layer("fab-watte", -56, -42, 56, 42, b => { for (const [col, dy] of [["#e8d3ee", 0], ["#fff7ef", -6]]) for (const [x, y, r] of [[-28, 8, 22], [28, 8, 22], [0, 8, 28], [-12, -10, 22], [16, -9, 20]]) punkt(b, x, y + dy, r - (dy ? 6 : 0), col); });
  for (let k = 0; k < 3; k++) { const u = (t * 0.16 + k / 3 + (d > 0 ? 0.15 : 0)) % 1, z = (0.35 + u * 0.9) * mehr * B0.k; c.save(); c.globalAlpha = 0.95 * Math.min(1, (1 - u) * 2.2, u * 9); c.translate(M + d * (208 * B0.k + u * 70) + Math.sin(u * 7 + k) * 8, SOCKEL - 292 * B0.k - u * 170); c.scale(z, z); blit(c, l); c.restore(); }
}

// ---------- Laufband hinten: wenige Süßigkeiten, dazu die Mannschaften aus Gummibären (links orange, rechts blau) ----------
const LY = 288;
function laufband(c, s, off) {
  tile(c, layer("fab-lauf", 0, LY - 4, 240, FT + 6, b => { b.fillStyle = "#c98f6e"; b.fillRect(0, LY + 24, 240, 40); shape(b, box(-20, LY, 280, 28, 0), lin(b, LY, LY + 28, [[0, "#fff6e0"], [1, "#f3cf9c"]]), F, 4.5); for (let x = 30; x < 240; x += 60) { shape(b, ell(x, LY + 15, 8), "#b4e2d6", F, 3.5); } for (const x of [60, 180]) shape(b, box(x - 8, LY + 28, 16, 18, 2), "#e8b98a", F, 3.5); }), 0, s.x0, s.x1);
  c.fillStyle = F; for (const d of [-1, 1]) { const o2 = (((d * -off) % 30) + 30) % 30; for (let x = 200 + o2; x < s.x1 - M; x += 30) c.fillRect(M + d * x - 2, LY - 1, 4, 7); }
}
/** Sechs Plätze je Seite, die mit dem Band fahren; an den Enden wachsen sie herein und hinaus */
function reihe(d, off, von, f) { const n = 6, l = 1050 - von; for (let k = 0; k < n; k++) { const x = (((off + (k + 0.5) * l / n) % l) + l) % l, z = Math.min(1, x / 40, (l - x) / 40); if (z > 0.35) f(von + x, k, smooth(z)); } }
/** Süßigkeiten und Bären auf dem hinteren Band. Hinter einem Hochband ist es leer: dort muss der Ball frei stehen */
function reihen(c, s, t, off, g, hoch) {
  for (const d of [-1, 1]) reihe(d, -d * off, 430, (x, k, z) => {
    for (const o of hoch) z *= smooth((Math.abs(x - (o.x - M)) - o.w / 2 - 34) / 36);
    if (z < 0.05 || M + d * x < s.x0 - 40 || M + d * x > s.x1 + 40) return;
    if (k % 2) { c.save(); c.translate(M + d * x, LY - 1); c.scale(z, z); blit(c, ware(k % 4 === 1 ? 0 : 1)); c.restore(); return; }
    const seite = d < 0 ? 0 : 1, tor = g < JUBEL, froh = tor && s.goalI === seite, duck = tor && !froh, a = tor ? Math.min(1, g * 6, (JUBEL - g) * 3) : 0;
    const sp = s.calm ? 0 : froh ? Math.abs(Math.sin(g * 6.5 + k)) * 58 * a : tor ? 0 : Math.abs(Math.sin(t * 2.6 + k)) * 3;
    c.save(); c.translate(M + d * x, LY - 1 - sp); c.scale(z * (1 + 0.1 * (duck ? a : 0)), z * (1 - 0.4 * (duck ? a : 0))); blit(c, baer(seite, froh ? "froh" : duck ? "duck" : "")); c.restore();
  });
}
const baer = (seite, wie) => layer("fab-baer" + seite + wie, -44, -104, 44, 4, b => {
  const col = seite ? "#27bfe6" : "#ff8426", h = shade(col, 0.4), K = "#6b3a50";
  for (const d of [-1, 1]) { shape(b, ell(d * 13, -9, 13, 11), col, K, 4); if (wie === "froh") shape(b, ell(d * 29, -58, 9, 15, d * 0.5), col, K, 4); else shape(b, ell(d * 23, -36, 9, 13, d * -0.5), col, K, 4); }
  shape(b, ell(0, -28, 22, 24), col, K, 4.5); oval(b, 0, -26, 12, 14, h);
  for (const d of [-1, 1]) shape(b, ell(d * 17, -72, 9), col, K, 4); shape(b, ell(0, -60, 23, 20), col, K, 4.5); oval(b, 0, -52, 11, 8, h);
  if (wie === "froh") { strich(b, c => { for (const d of [-1, 1]) { c.moveTo(d * 9 - 5, -60); c.quadraticCurveTo(d * 9, -67, d * 9 + 5, -60); } }, [[4, K]]); oval(b, 0, -51, 6, 5, K); }
  else { for (const d of [-1, 1]) punkt(b, d * 9, -61, 3.8, K); punkt(b, 0, -55, 3, K); if (wie === "duck") strich(b, c => { c.moveTo(-5, -47); c.quadraticCurveTo(0, -51, 5, -47); }, [[3, K]]); }
  const hy = wie === "duck" ? 9 : 0; shape(b, c => { c.moveTo(-23, -71 + hy); c.quadraticCurveTo(-20, -93 + hy, 0, -93 + hy); c.quadraticCurveTo(20, -93 + hy, 23, -71 + hy); c.closePath(); }, "#ffe27a", K, 4); shape(b, box(-28, -74 + hy, 56, 8, 4), "#ffcf45", K, 4);
});
const ware = i => layer("fab-ware" + i, -46, -104, 46, 6, b => {
  const K = "#a8735c";
  if (i) { // Lolli im Ständer
    shape(b, box(-4, -52, 8, 52, 3), "#fffaf0", K, 3.5); shape(b, box(-20, -12, 40, 12, 5), "#f6c35c", K, 3.5); shape(b, ell(0, -68, 27), CREME, K, 4); inside(b, ell(0, -68, 25), () => { b.fillStyle = "#8fd6ca"; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, p = (w, r) => [Math.cos(a + w) * r, -68 + Math.sin(a + w) * r]; b.beginPath(); b.moveTo(0, -68); b.quadraticCurveTo(...p(0, 20), ...p(0.6, 32)); b.lineTo(...p(1.1, 32)); b.quadraticCurveTo(...p(0.5, 20), 0, -68); b.fill(); } });
  } else { // Törtchen
    shape(b, poly([[-28, -32], [28, -32], [20, 0], [-20, 0]]), "#a6dccf", K, 4); b.strokeStyle = "#76b8ad"; b.lineWidth = 3; for (const x of [-14, 0, 14]) { b.beginPath(); b.moveTo(x * 1.2, -29); b.lineTo(x, -3); b.stroke(); }
    shape(b, c => { c.moveTo(-32, -32); c.bezierCurveTo(-42, -52, -22, -56, -22, -56); c.bezierCurveTo(-22, -76, 22, -76, 22, -56); c.bezierCurveTo(42, -52, 34, -32, 32, -32); c.closePath(); }, "#fff6e4", K, 4); shape(b, ell(0, -78, 8), "#ea6a54", K, 3.5);
  }
});

// ====================================================================================================================
// 3 MASCHINE (eigene Maße: 0 = Fuß in der Feldmitte, nach oben negativ)
// ====================================================================================================================
function maschine(c, s, t, el, g, teile, sparsam) {
  const tor = g < JUBEL, still = s.calm, gums = teile.filter(o => o.t === "gum"), gm = gums[0], block = teile.find(o => o.kleb), z = gm ? gumAt(gm, el) : { k: 0 }, vorn = !!gm && gm.aus === "mund";
  // Was tut das Gesicht? blas 0..1 = dicke Backen, blick = wohin, pop = Zeit seit dem Plopp
  let blas = 0, blick = null, spuck = 0, pop = 9; const bl = block && blockAt(block, el);
  if (z.warn) { blas = Math.sin(Math.min(1, z.k * 1.7) * 1.57); if (vorn) blick = [0, 0.8]; } else if (vorn && z.k && !z.ein) blas = gm.fang ? 0.12 : 0.3;
  if (bl && !bl.voll) { const e = bl.seit - (block.leer - 1.9); blas = e > 0 && e < 1.1 ? Math.sin(Math.min(1, e / 0.7) * 1.57) : 0; spuck = e >= 1.1 && e < 1.5 ? 1 - (e - 1.1) / 0.4 : 0; if (e > 0) blick = [0, 1]; }
  if (vorn && gm.popT > gm.t0) pop = el - gm.popT;
  if (tor) { blas = spuck = 0; blick = null; }   // beim Jubel lacht sie, auch wenn gerade eine Blase wächst
  const fg = teile.find(o => o.fang), bx = ballJetzt ? ballJetzt.x - M : 0, neig = fg && ballJetzt && !still ? clamp((ballJetzt.x - fg.x) / 260, -1, 1) : 0;
  const beb = still || sparsam ? 0 : blas > 0.6 ? Math.sin(t * 34) * 0.004 : 0, hup = tor && !still ? Math.sin(g * 11) * 0.05 * Math.exp(-g * 0.9) : 0, atem = still || sparsam ? 0 : Math.sin(t * 2) * 0.006, { k, D } = B0;
  NEIG = neig;
  // Spiegelung im blanken Boden: wächst, schrumpft und lehnt sich mit
  c.save(); c.translate(M, FT); c.transform(k, 0, neig * 0.17, 1, 0, 0); blit(c, layer("fab-spiegel", -250, 0, 250, 180, spiegel, 0.5)); c.restore();
  // Trompeten hinter dem Leib: stehen fest, unter ihnen kommen die kleinen Blasen heraus. In der Hochbahn ist dort kein Platz
  const hoerner = !teile.find(o => o.t === "plat" && o.v);
  if (hoerner) for (const d of [-1, 1]) { const auf = gm && !vorn && z.warn ? 1 + 0.07 * Math.sin(Math.min(1, z.k * 2) * 3.14) : 1; trompete(c, d, gm && !vorn ? z : null); c.save(); c.translate(M + d * HORN(), 214); c.scale(auf, auf); blit(c, trichter()); c.restore(); }
  c.save(); c.translate(M, SOCKEL); c.scale(k, k);
  blit(c, layer("fab-kamin", -250, -300, 250, -60, kamine));
  c.save(); c.transform(1 - atem * 0.6 - hup * 0.7 + beb + blas * 0.02, 0, -neig * 0.17, 1 + atem + hup - blas * 0.02, 0, 0);
  kuppel(c, s, g, tor, still, blas, t);
  blit(c, layer("fab-leib", -262, -262, 262, 6, leib));
  for (let i = 0; i < 9; i++) punkt(c, -128 + i * 32, -218, 6, tor || (i + Math.floor(t * 1.5)) % 3 === 0 ? "#fff6b8" : "#c98a2c");   // ruhiges Lauflicht, unter 2 Wechsel je Sekunde
  gesicht(c, { klebt: !!(vorn && gm.fang), t, g, tor, blas, spuck, blick, pop, still, by: ballJetzt ? (ballJetzt.y - SOCKEL) / k : 60, bx: bx / k });
  c.restore();
  blit(c, layer("fab-fuss", -282, -34, 282, 6, b => { shape(b, box(-276, -30, 552, 34, 11), lin(b, -30, 4, [[0, PFL], [1, PFLD]]), L, 7); b.fillStyle = "rgba(255,255,255,.16)"; b.fillRect(-262, -24, 524, 5); }));
  c.restore();
  if (tor && !still) fontaene(c, g, s.goalI, hoerner);
  if (tor) torkugel(c, s, g, still);
}
const horn = d => [[120, 238], [270, 244], [244, 132], [HORN(), 132], [HORN(), 176]].map(([x, y]) => [M + d * x, y]);
const hornPfad = d => c => { const p = horn(d); c.moveTo(...p[0]); c.bezierCurveTo(...p[1], ...p[2], (p[2][0] + p[3][0]) / 2, 132); c.quadraticCurveTo(...p[3], ...p[4]); };
const trichter = () => layer("fab-trichter", -66, -50, 66, 58, b => {
  shape(b, poly([[-22, -30], [22, -30], [50, 24], [-50, 24]]), linX(b, -50, 50, [[0, "#ffe08a"], [0.4, GOLD], [1, GOLDD]]), L, 6); shape(b, ell(0, 27, 54, 23), "#ffe08a", L, 6); shape(b, ell(0, 28, 40, 15), "#4e1b52", L, 5); shape(b, box(-27, -42, 54, 17, 7), PFLH, L, 5);
});
function trompete(c, d, z) { // vor den kleinen Blasen läuft eine Beule durchs Rohr
  const l = layer("fab-horn" + d, d < 0 ? M - HORN() - 40 : M + 90, 90, d < 0 ? M - 90 : M + HORN() + 40, 270, b => rohrStueck(b, d)); blit(c, l);
  if (!z || !z.warn || z.k > 0.62) return; const u = z.k / 0.62, X = [232, 252, 272, HORN()], Y = [214, 172, 134, 152], v = 1 - u, w = a => v ** 3 * a[0] + 3 * v * v * u * a[1] + 3 * v * u * u * a[2] + u ** 3 * a[3];
  shape(c, ell(M + d * w(X), w(Y), 31, 28), TK, L, 6); oval(c, M + d * w(X) - 9, w(Y) - 11, 11, 6, "rgba(255,255,255,.6)", -0.4);
}
const rohrStueck = (b, d) => { strich(b, hornPfad(d), [[46, L], [34, TKD], [24, TK]]); b.save(); b.translate(-4, -8); strich(b, hornPfad(d), [[5, "rgba(255,255,255,.45)"]]); b.restore(); };
function spiegel(b) {
  const sp = (h, col, a) => lin(b, 14, 14 + h, [[0, `rgba(${col},${a})`], [1, `rgba(${col},0)`]]);
  b.fillStyle = sp(150, "64,206,200", 0.25); b.beginPath(); b.moveTo(-236, 14); b.lineTo(236, 14); b.quadraticCurveTo(224, 100, 150, 172); b.lineTo(-150, 172); b.quadraticCurveTo(-224, 100, -236, 14); b.fill();
  b.fillStyle = sp(116, "255,240,212", 0.25); b.beginPath(); b.roundRect(-172, 22, 344, 104, 52); b.fill();   // gestaucht auf 60 %: Mund, Wangen, Augen
  oval(b, 0, 48, 42, 13, "rgba(60,16,80,.22)"); for (const d of [-1, 1]) { oval(b, d * 126, 58, 20, 9, "rgba(255,150,120,.16)"); oval(b, d * 72, 90, 40, 24, "rgba(255,198,63,.2)"); oval(b, d * 72, 90, 31, 18, "rgba(255,253,244,.22)"); oval(b, d * 72, 88, 16, 10, "rgba(43,20,64,.3)"); }
}
function kamine(b) { // Zuckerstangen in Türkis und Creme
  for (const d of [-1, 1]) { const x = d * 208; shape(b, box(x - 24, -272, 48, 230, 6), CREME, L, 6); inside(b, box(x - 21, -269, 42, 224, 4), () => { b.fillStyle = TK; for (let y = -330; y < -40; y += 56) { b.beginPath(); b.moveTo(x - 26, y + 32); b.lineTo(x + 26, y); b.lineTo(x + 26, y + 27); b.lineTo(x - 26, y + 59); b.fill(); } b.fillStyle = "rgba(60,20,80,.16)"; b.fillRect(x + 6, -280, 20, 240); }); shape(b, box(x - 33, -290, 66, 27, 9), GOLD, L, 6); }
}
/** Flache, breite Glaskuppel. Im Bild liegen oben auf den kleinen Kugeln die Torkugeln beider Seiten: der Spielstand */
function kuppel(c, s, g, tor, still, blas, t) {
  const D = B0.D, key = "|" + D, fuss = -230, glasP = q => { q.moveTo(-140, fuss); q.bezierCurveTo(-190, fuss - D * 0.42, -150, fuss - D, 0, fuss - D); q.bezierCurveTo(150, fuss - D, 190, fuss - D * 0.42, 140, fuss); q.closePath(); };
  blit(c, layer("fab-glas" + key, -180, fuss - D - 6, 180, fuss + 6, b => shape(b, glasP, lin(b, fuss - D, fuss, [[0, "#d6f3f4"], [1, "#fbfff4"]]), L, 7)));
  const reihen = D > 110 ? 3 : D > 80 ? 2 : 1;
  for (let k = 0; k < 2; k++) { const h = still ? 0 : tor ? Math.abs(Math.sin(g * 8 + k * 1.3)) * 22 * Math.exp(-g * 0.8) : blas * 4 * Math.abs(Math.sin(t * 9 + k)); blit(c, layer("fab-kugeln" + k + key, -160, fuss - 110, 160, fuss + 14, b => { const r = rng(21); let n = 0; for (let j = reihen; j >= 0; j--) for (let i = -5; i <= 5; i++) { const x = i * 28 + (j % 2) * 14 + r(-2, 2), y = fuss + 2 - j * 21 + r(-2, 2), col = Math.floor(r(0, 5)); if (Math.abs(x) > 146 - j * 3 || (n++ % 2) !== k) continue; shape(b, ell(x, y, 15.5), KUGEL[col], L, 3.5); oval(b, x - 5, y - 6, 4.5, 3, "rgba(255,255,255,.75)", -0.6); } }), 0, -h); }
  // Torkugeln: links die der linken Seite, rechts die der rechten; die neueste fällt erst nach ihrem Weg hinein
  const st = s.st, oy = fuss - reihen * 21 - 20;
  for (const i of [0, 1]) { const n = st && st.s ? Math.min(7, st.s[i]) : 0; for (let j = 0; j < n; j++) {
    let fall = 0; if (tor && i === s.goalI && j === n - 1 && !still) { const e = g - 1.15; if (e < 0) continue; const u = Math.min(1, e / 0.35); fall = (1 - u * u) * (D * 0.55) + (u === 1 ? Math.abs(Math.sin((e - 0.35) * 9)) * 14 * Math.exp(-(e - 0.35) * 4) : 0); }
    const reihe2 = j >= 4, x = (i ? 1 : -1) * (reihe2 ? 37 + (j - 4) * 37 : 19 + j * 37); c.save(); c.translate(x, oy + Math.abs(x) * 0.04 - (reihe2 ? 30 : 0) - fall); c.scale(1.12, 1.12); blit(c, kugelTeam(i)); c.restore();
  } }
  blit(c, layer("fab-glanz" + key, -180, fuss - D - 30, 180, fuss + 6, b => {
    b.fillStyle = "rgba(255,255,255,.7)"; b.beginPath(); b.moveTo(-136, fuss - D * 0.3); b.quadraticCurveTo(-128, fuss - D * 0.8, -56, fuss - D * 0.93); b.quadraticCurveTo(-104, fuss - D * 0.7, -116, fuss - D * 0.28); b.closePath(); b.fill();
    shape(b, box(-46, fuss - D - 13, 92, 19, 9), lin(b, fuss - D - 13, fuss - D + 6, [[0, PFLH], [1, PFL]]), L, 6); shape(b, ell(0, fuss - D - 17, 9), GOLD, L, 5);
  }));
}
const kugelTeam = i => layer("fab-team" + i, -22, -22, 22, 22, b => { shape(b, ell(0, 0, 17), TEAM[i][0], L, 4.5); oval(b, 0, 4, 9, 7, TEAM[i][1]); shape(b, star(0, 1, 3.6, 8, 5), "#fff", null); oval(b, -6, -9, 5, 3, "rgba(255,255,255,.9)", -0.6); });
function torkugel(c, s, g, still) { // die Kugel zum Tor rollt durchs Rohr in die Kuppel
  if (still || g > 1.15) return; const u = 0.12 + (REIN - 0.12) * (g / 1.15), [x, y] = rohrPunkt(s.goalI ? 1 : -1, u); c.save(); c.translate(x, y + 1); c.rotate((s.goalI ? -1 : 1) * g * 9); c.scale(1.05, 1.05); blit(c, kugelTeam(s.goalI)); c.restore();
}
function leib(b) {
  const p = c => { c.moveTo(-158, -226); c.bezierCurveTo(-212, -190, -240, -80, -238, -16); c.lineTo(238, -16); c.bezierCurveTo(240, -80, 212, -190, 158, -226); c.closePath(); };
  shape(b, p, linX(b, -238, 238, [[0, "#1597a0"], [0.3, "#45d3cb"], [0.62, "#27b9b7"], [1, "#0e7486"]]), L, 7);
  inside(b, p, () => { b.fillStyle = "rgba(255,255,255,.28)"; b.beginPath(); b.moveTo(-172, -210); b.quadraticCurveTo(-224, -110, -218, -10); b.lineTo(-196, -10); b.quadraticCurveTo(-200, -110, -140, -210); b.fill(); b.fillStyle = "rgba(20,50,110,.22)"; b.fillRect(-240, -44, 480, 44); });
  shape(b, c => { c.moveTo(-100, -206); c.lineTo(100, -206); c.bezierCurveTo(176, -206, 196, -130, 180, -74); c.quadraticCurveTo(166, -34, 104, -34); c.lineTo(-104, -34); c.quadraticCurveTo(-166, -34, -180, -74); c.bezierCurveTo(-196, -130, -176, -206, -100, -206); c.closePath(); }, lin(b, -206, -34, [[0, "#fffaec"], [1, "#ffe0b8"]]), L, 6);
  for (const d of [-1, 1]) for (const [x, y] of [[196, -168], [218, -84], [222, -46]]) shape(b, ell(d * x, y, 5.5), GOLD, L, 3);
  shape(b, box(-164, -236, 328, 34, 15), lin(b, -236, -202, [[0, PFLH], [0.45, PFL], [1, PFLD]]), L, 7);
}
const LIPPE = 31;   // Größe des offenen Mundes, solange der Ball klebt
function gesicht(c, m) {
  const { t, g, tor, blas, spuck, pop } = m, verdutzt = pop < 1.5, zu = !m.still && !tor && !blas && Math.sin(t * 0.9) > 0.99;
  for (const d of [-1, 1]) { // Augen folgen dem Ball, beim Pusten schielen sie auf die Blase
    const x = d * 72, y = -150, lx = m.blick ? -d * 13 : clamp((m.bx - x) / 380, -1, 1) * 15, ly = m.blick ? m.blick[1] * 13 : clamp((m.by - y) / 260, -1, 1) * 13;
    shape(c, ell(x, y, 43, 43 + (verdutzt ? 4 : 0)), GOLD, L, 6); shape(c, ell(x, y, 34), "#fffdf4", L, 4);
    if (tor) { strich(c, q => { q.moveTo(x - 20, y + 8); q.quadraticCurveTo(x, y - 24, x + 20, y + 8); }, [[10, L]]); continue; }
    if (zu) { strich(c, q => { q.moveTo(x - 22, y); q.quadraticCurveTo(x, y + 12, x + 22, y); }, [[9, L]]); continue; }
    const px = x + lx, py = y + ly; punkt(c, px, py, verdutzt ? 11 : 18.5, "#2b1440"); punkt(c, px - 6, py - 7, verdutzt ? 4 : 6.5, "#fff"); if (!verdutzt) punkt(c, px + 6, py + 7, 3, TKH);
    if (blas > 0.3) { c.save(); c.beginPath(); c.arc(x, y, 34, 0, TAU); c.clip(); c.fillStyle = TK; c.translate(x, y - 34); c.rotate(d * 0.35); c.fillRect(-50, -30, 100, 30 + blas * 18); c.restore(); shape(c, ell(x, y, 34), null, L, 4); }
  }
  for (const d of [-1, 1]) { c.save(); c.translate(d * 72, -199 - (tor ? 8 : verdutzt ? 12 : 0) + blas * 8); c.rotate(d * (blas * 0.42 - 0.1)); shape(c, box(-29, -7, 58, 14, 7), PFL, L, 5); c.restore(); }
  for (const d of [-1, 1]) { const r = 21 + blas * 31, x = d * (126 + blas * 34), y = -98 - blas * 2; if (blas > 0.15) { shape(c, ell(x, y, r * 1.1, r), "#ffb694", L, 6); oval(c, x - r * 0.35, y - r * 0.42, r * 0.24, r * 0.15, "rgba(255,255,255,.75)", -0.5); } else oval(c, x, y, r, r * 0.72, "#ffbd9c"); }
  const y = MUND;
  if (tor) { const o = m.still ? 0.9 : 0.75 + 0.25 * Math.abs(Math.sin(g * 7)); shape(c, ell(0, y, 66, 46 * o), "#f0705a", L, 6); shape(c, ell(0, y, 51, 34 * o), "#4e1b52", L, 4); inside(c, ell(0, y, 49, 32 * o), () => oval(c, 0, y + 28 * o, 34, 18, "#f58a72")); }
  else if (blas > 0.1 || spuck) { const r = spuck ? 26 + spuck * 12 : m.klebt ? LIPPE : 25; shape(c, ell(0, y, r * 1.2, r), "#f0705a", L, 6); shape(c, ell(0, y + 1, r * 0.6, r * 0.5), "#4e1b52", L, 4); }
  else if (verdutzt) { // Kaugummi klebt im Gesicht, dann holt ihn der Mund zurück
    const k = clamp(pop / 0.16, 0, 1), z = (0.5 + 0.5 * k) * (0.3 + 0.7 * (1 - smooth((pop - 1.05) / 0.45)));
    shape(c, ell(0, y, 30, 22), "#4e1b52", L, 5); c.save(); c.translate(0, y - 12); c.scale(z, z); blit(c, layer("fab-klecks", -120, -90, 120, 90, b => klecks(b, 98))); c.restore();
  } else {
    const p = q => { q.moveTo(-50, y - 10); q.quadraticCurveTo(0, y + 4, 50, y - 10); q.quadraticCurveTo(38, y + 40, 0, y + 40); q.quadraticCurveTo(-38, y + 40, -50, y - 10); q.closePath(); };
    shape(c, p, "#4e1b52", L, 6); inside(c, p, () => { c.fillStyle = "#fffaf0"; c.fillRect(-60, y - 14, 120, 19); punkt(c, 0, y + 46, 26, "#f58a72"); }); shape(c, p, null, L, 6); strich(c, q => { for (const d of [-1, 1]) { q.moveTo(d * 58, y - 16); q.quadraticCurveTo(d * 52, y - 7, d * 44, y - 9); } }, [[6, L]]);
  }
}
function klecks(b, r) {
  const z = rng(5), n = 16, pts = []; for (let k = 0; k < n; k++) { const a = k / n * TAU, q = k % 2 ? r * z(0.92, 1.22) : r * z(0.55, 0.62); pts.push([Math.cos(a) * q, Math.sin(a) * q * 0.72]); }
  shape(b, c => { for (let k = 0; k <= n; k++) { const p = pts[k % n], q = pts[(k + 1) % n], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; if (k) c.quadraticCurveTo(p[0], p[1], x, y); else c.moveTo(x, y); } c.closePath(); }, GUM, L, 6);
  oval(b, -r * 0.3, -r * 0.24, r * 0.2, r * 0.08, "rgba(255,255,255,.75)", -0.3);
}
function fontaene(c, g, seite, hoerner) { // Tor: Kugeln in der Farbe des Schützen aus Mund und Trompeten. Liegt hinter Ball und Köpfen
  const y0 = mundY();
  for (let i = 0; i < 36; i++) {
    const quelle = hoerner ? i % 3 : 0, e = g - 0.1 - ((i / 3) | 0) * 0.11; if (e <= 0 || e > 1.4) continue;
    const u = (i * 0.618) % 1, w = (i * 0.377) % 1, d = quelle === 1 ? -1 : 1, x0 = M + (quelle ? d * HORN() : 0), vx = quelle ? d * (90 + u * 430) : (i % 2 ? 1 : -1) * (330 + u * 640), vy = quelle ? -640 - w * 240 : -700 - w * 260, x = x0 + vx * e, y = (quelle ? 236 : y0) + vy * e + 620 * e * e;
    // hoher Bogen über die Bären hinweg: im Fallen löst sich die Kugel über ihren Köpfen auf
    const faellt = vy + 1240 * e > 0 ? clamp((130 - y) / 60, 0, 1) : 1, z = (0.4 + ((i * 0.73) % 1) ** 2 * 0.95) * Math.min(1, 0.45 + e * 2.2) * Math.min(faellt, (1.4 - e) * 5), art = i % 6 === 5 ? "gold" : i % 4 === 3 ? "hell" : ""; if (z < 0.05) continue;
    c.save(); c.translate(x, y); c.scale(z, z); blit(c, layer("fab-font" + seite + art, -24, -24, 24, 24, b => { shape(b, ell(0, 0, 19), art === "gold" ? GOLD : TEAM[seite][art ? 1 : 0], L, 4.5); oval(b, -6, -8, 6, 4, "rgba(255,255,255,.85)", -0.6); })); c.restore();
  }
}

// ====================================================================================================================
// 4 BODEN: polierte Schokolade in Beere, geprägt wie eine Tafel
// ====================================================================================================================
function boden(b, R, K) {
  const grund = "#6a2f68"; b.fillStyle = grund; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); K.pitch(b, R, grund, grund, null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  b.fillStyle = lin(b, FT, R.y1, [[0, "rgba(46,10,58,.35)"], [0.4, "rgba(46,10,58,0)"], [1, "rgba(46,10,58,.3)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  // Tafelstücke mit Fase, jedes zweite trägt ein geprägtes Bonbon
  const ys = [330, 352, 380, 415, 460, 516, 588, 680, 800, 960, 1180], n = 14;
  for (let i = 0; i < ys.length - 1; i++) for (let k = -8; k < n + 8; k++) {
    const u = k * W / n, v = u + W / n, a = ys[i], e = ys[i + 1], z = (e - a) / 60, x = at((u + v) / 2, (a + e) / 2), y = (a + e) / 2, p = 7 * z; if (at(v, e) < R.x0 && at(v, a) < R.x0 || at(u, e) > R.x1 && at(u, a) > R.x1) continue;
    strich(b, c => { c.moveTo(at(u, e) + p, e - p * 0.5); c.lineTo(at(u, a) + p, a + p * 0.5); c.lineTo(at(v, a) - p, a + p * 0.5); }, [[1 + 2 * z, "rgba(255,190,220,.13)"]]);
    strich(b, c => { c.moveTo(at(u, e) + p, e - p * 0.5); c.lineTo(at(v, e) - p, e - p * 0.5); c.lineTo(at(v, a) - p, a + p * 0.5); }, [[1 + 2.4 * z, "rgba(38,6,48,.3)"]]);
    if ((i + k) % 2) continue;
    b.save(); b.translate(x, y); b.scale(z * kAt(y), z * 0.5); for (const [dy, col] of [[2.5, "rgba(255,190,220,.14)"], [-1.5, "rgba(38,6,48,.3)"]]) { b.fillStyle = col; b.beginPath(); b.ellipse(0, dy, 20, 20, 0, 0, TAU); for (const d of [-1, 1]) { b.moveTo(d * 18, dy); b.lineTo(d * 40, dy - 17); b.lineTo(d * 40, dy + 17); b.closePath(); } b.fill(); } b.restore();
  }
  // Lichtkegel aus dem runden Fenster, links und rechts an der Maschine vorbei
  b.globalCompositeOperation = "lighter";
  for (const [z, a] of [[0, 0.1], [22, 0.1], [46, 0.09], [70, 0.08]]) { // mehrere Kegel ineinander: weicher Rand
    b.fillStyle = lin(b, FT, R.y1, [[0, `rgba(255,190,96,${a})`], [0.5, `rgba(255,176,90,${a * 0.6})`], [1, `rgba(255,170,90,${a * 0.15})`]]);
    for (const d of [-1, 1]) { b.beginPath(); b.moveTo(M + d * (236 + z * 0.7), FT); b.lineTo(M + d * (440 - z * 0.7), FT); b.lineTo(M + d * (740 - z * 2.2), R.y1); b.lineTo(M + d * (230 + z * 1.6), R.y1); b.closePath(); b.fill(); }
  }
  glow(b, M, 570, 560, "255,170,110", 0.2, 0.26); b.globalCompositeOperation = "source-over";
  b.restore();
  b.fillStyle = lin(b, FT, FT + 60, [[0, "rgba(40,8,52,.62)"], [1, "rgba(40,8,52,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 60);
  K.fieldLines(b, "rgba(255,241,216,.88)", R);
  K.front(b, R, "", "#331038", "", true);
}

// ====================================================================================================================
// 5 HINDERNISSE
// ====================================================================================================================
const pfeil = (c, x, y, d, z) => { for (const [dx, dy] of [[-13, -16], [3, -16], [18, 0], [3, 17], [-13, 17], [2, 0]]) c.lineTo(x + d * dx * z, y + dy * z); c.closePath(); };
/** Pfeile bei der Ansage: große helle in der neuen Richtung, sie füllen sich der Reihe nach */
function ansage(c, x0, x1, y, d, u, n, z) {
  for (let i = 0; i < n; i++) { const q = d > 0 ? i : n - 1 - i, x = x0 + (q + 0.5) * (x1 - x0) / n, an = u * (n + 0.6) > i + 0.3; c.beginPath(); pfeil(c, x, y, d, z); c.lineJoin = "round"; c.lineWidth = 7 * z; c.strokeStyle = "#0a3b4a"; c.stroke(); c.fillStyle = an ? "#fff6a8" : "rgba(255,246,168,.16)"; c.fill(); c.lineWidth = 2.5 * z; c.strokeStyle = an ? "#fffdf0" : "rgba(255,246,168,.6)"; c.stroke(); }
}
function bodenband(c, o, el) {
  const { weg, warn, neu, v } = bandAt(o, el), y0 = G - 26, y1 = G + 22, y2 = G + 42, a = o.x - o.w / 2, e = o.x + o.w / 2, d = Math.sign(v) || -neu, m = (y0 + y1) / 2 - 1;
  const form = q => { q.moveTo(at(a, y0), y0); q.lineTo(at(e, y0), y0); q.lineTo(at(e, y1), y1); q.lineTo(at(a, y1), y1); q.closePath(); };
  blit(c, layer("fab-band" + Math.round(o.x) + "|" + W, a - 20, y0 - 6, e + 20, y2 + 18, b => {
    b.fillStyle = "rgba(30,4,40,.4)"; b.beginPath(); b.ellipse(o.x, y2 + 2, o.w / 2 + 14, 13, 0, 0, TAU); b.fill();
    shape(b, box(at(a, y1) - 6, y1 - 4, at(e, y1) - at(a, y1) + 12, y2 - y1 + 4, 11), CREME, INK, 5); shape(b, form, lin(b, y0, y1, [[0, "#0b5a6b"], [1, "#14899a"]]), INK, 5);
  }));
  const rolle = layer("fab-rolle", -10, -10, 10, 10, b => { shape(b, ell(0, 0, 7.5), GOLD, INK, 3); b.fillStyle = INK; b.fillRect(-1.5, -6, 3, 6); });
  // Ansage auch an der Vorderkante: sie füllt sich gelb in der neuen Richtung, die Rollen darin werden hell (Köpfe verdecken die Pfeile)
  const kl = at(a, y1) - 3, kw = at(e, y1) - at(a, y1) + 6, voll = kw * clamp(warn * 1.12, 0, 1), k0 = neu > 0 ? kl : kl + kw - voll;
  if (warn) { c.fillStyle = "#ffd21f"; c.beginPath(); c.roundRect(k0, y1 + 2, voll, y2 - y1 - 5, 8); c.fill(); }
  const hell = warn ? layer("fab-rolle-an", -13, -13, 13, 13, b => { shape(b, ell(0, 0, 9), "#fffdf0", INK, 3); b.fillStyle = INK; b.fillRect(-1.5, -7, 3, 7); }) : rolle;
  for (let x = a + 22; x < e - 10; x += 38) { const X = at(x, y1), an = warn && X > k0 && X < k0 + voll; c.save(); c.translate(X, y1 + 9); c.rotate(weg / 9); blit(c, an ? hell : rolle); c.restore(); }
  inside(c, form, () => {
    const S = 50, off = ((weg % S) + S) % S; c.lineWidth = 3; c.strokeStyle = "rgba(4,50,64,.55)"; c.beginPath(); for (let x = a - S + off; x < e + S; x += S / 2) { c.moveTo(at(x, y0), y0); c.lineTo(at(x, y1), y1); } c.stroke();   // Rippen zeigen immer, wie es gerade läuft
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(a - 30, y0, o.w + 60, 4);
    if (!warn) { c.fillStyle = "#8ff5e4"; for (let x = a - S + off + 12; x < e + S; x += S) { c.beginPath(); pfeil(c, at(x, m), m, d, 0.95); c.fill(); } }
  });
  if (warn) ansage(c, at(a, m) + 8, at(e, m) - 8, m, neu, warn, 5, 1.22);
}
function hochband(c, o, q, el) { // Gold mit weißem Rand: hebt sich vom blassen Laufband dahinter ab
  const { weg } = bandAt(o, el), a = q.x - o.w / 2, y = q.y, h = o.h, w = o.w, d = Math.sign(o.v);
  for (const k of [-1, 1]) { const x = q.x + k * (w / 2 - 46); c.fillStyle = L; c.fillRect(x - 5, y - 1500, 10, 1500); c.fillStyle = GOLD; c.fillRect(x - 2, y - 1500, 4, 1500); }   // Stangen bis über jeden Bildrand
  blit(c, layer("fab-hoch", -w / 2 - 20, -10, w / 2 + 20, h + 22, b => {
    b.fillStyle = "rgba(40,8,52,.25)"; b.beginPath(); b.roundRect(-w / 2 - 6, 10, w + 12, h + 10, 18); b.fill();
    shape(b, box(-w / 2 - 4, -1, w + 8, h + 6, 16), null, "#fffaf0", 14); shape(b, box(-w / 2 - 4, -1, w + 8, h + 6, 16), GOLD, INK, 6); shape(b, box(-w / 2 + 4, 5, w - 8, h - 6, 10), "#2b1240", null);
  }), q.x, y);
  inside(c, box(a + 5, y + 5, w - 10, h - 6, 10), () => { const S = 38, off = ((weg % S) + S) % S; c.fillStyle = "#ffe27a"; for (let x = a - S + off; x < a + w + S; x += S) { c.beginPath(); pfeil(c, x, y + 15, d, 0.6); c.fill(); } });
  for (const k of [15, w - 15]) { c.save(); c.translate(a + k, y + 15); c.rotate(weg / 13); blit(c, layer("fab-walze", -15, -15, 15, 15, b => { shape(b, ell(0, 0, 11), CREME, INK, 4); b.fillStyle = PFL; b.fillRect(-8, -1.8, 16, 3.6); b.fillRect(-1.8, -8, 3.6, 16); })); c.restore(); }
}
const LAMPE = 48;
/** Umriss des Kaugummis auf dem Block: w = halbe Breite, auf 0..1 = wie weit ausgebreitet, sink 0..1 = Delle unter dem Ball */
const guss = (x, y, w, auf, top, sink) => q => { const z = w / 85; q.moveTo(x - w, y + 22 * auf); q.quadraticCurveTo(x - w - 12, top + 2, x - w + 24 * z, top); if (sink) { q.bezierCurveTo(x - 50, top - 18 * sink, x - 36, top - 16 * sink, x - 26, top + 10 * sink); q.quadraticCurveTo(x, top + 36 * sink, x + 26, top + 10 * sink); q.bezierCurveTo(x + 36, top - 16 * sink, x + 50, top - 18 * sink, x + w - 24 * z, top); } else q.quadraticCurveTo(x, top - 6 * auf, x + w - 24 * z, top); q.quadraticCurveTo(x + w + 12, top + 2, x + w, y + 22 * auf); q.quadraticCurveTo(x + w * 0.76, y + 42 * auf, x + w * 0.52, y + 25 * auf); q.quadraticCurveTo(x + w * 0.22, y + 16 * auf, x, y + 32 * auf); q.quadraticCurveTo(x - w * 0.3, y + 48 * auf, x - w * 0.48, y + 26 * auf); q.quadraticCurveTo(x - w * 0.76, y + 18 * auf, x - w, y + 22 * auf); q.closePath(); };
function klebblock(c, o, el, calm) { // Block, auf den die Maschine Kaugummi spuckt: Ball sinkt ein, klebt, fliegt hoch
  const f = o.fang, { seit, voll } = blockAt(o, el), x = o.x, y = o.y, hw = o.w / 2, sink = f ? Math.min(1, (el - f.t0) * 6) : 0;
  blit(c, layer("fab-block", -hw - 10, -8, hw + 10, G - y + 14, b => {
    shape(b, box(-hw, 0, o.w, G - y - 4, 10), linX(b, -hw, hw, [[0, "#1597a0"], [0.35, "#45d3cb"], [1, "#0e7486"]]), INK, 5); b.fillStyle = "rgba(255,255,255,.35)"; b.fillRect(-hw + 10, 7, o.w - 20, 5);
    shape(b, box(-hw - 4, G - y - 14, o.w + 8, 20, 7), PFL, INK, 5); for (const d of [-1, 0, 1]) shape(b, ell(d * 42, LAMPE, 8.5), "#0a3b4a", INK, 3.5);
  }), x, y);
  // Drei Lampen zählen herunter, bis es wieder klebt; dazu der blasse Umriss des Kaugummis, der gleich kommt
  const uhr = voll ? 3 : seit / o.leer * 3; for (const i of [0, 1, 2]) { const an = clamp((uhr - i) * 4 - 2.6, 0, 1); if (an > 0) { c.globalAlpha = an; punkt(c, x + (i - 1) * 42, y + LAMPE, 6.7, GUM); punkt(c, x + (i - 1) * 42 - 2, y + LAMPE - 2.5, 2.2, "#fff"); c.globalAlpha = 1; } }
  if (!voll) { const an = 0.35 + 0.65 * seit / o.leer; c.save(); c.globalAlpha = an; c.setLineDash([9, 8]); shape(c, guss(x, y, hw, 1, y - 12, 0), "rgba(255,79,163,.24)", "#ff8cc6", 4); c.restore(); }
  const flug = seit - (o.leer - 0.8);   // Spucke: 0,55 s im Bogen vom Mund auf den Block, dann breitet sie sich aus
  if (!voll && flug > 0 && flug < 0.55) { const u = flug / 0.55, my = mundY(), r = 16 + 14 * u, yy = my + (y - my) * u * u - 60 * u * (1 - u) * 2; oval(c, x, y - 2, 40 * u, 5, "rgba(20,4,40,.3)"); c.save(); c.translate(x, yy); c.scale(1 - 0.12 * u, 1 + 0.2 * u); shape(c, ell(0, 0, r), lin(c, -r, r, [[0, GUMH], [1, GUM]]), INK, 5); oval(c, -r * 0.35, -r * 0.4, r * 0.28, r * 0.17, "rgba(255,255,255,.9)", -0.6); c.restore(); }
  const auf = voll ? 1 : smooth((flug - 0.5) / 0.3); if (auf > 0) {
    const w = hw * (0.35 + 0.65 * auf), wab = calm ? 0 : !voll ? Math.sin(auf * 9) * 5 * (1 - auf) : 0, top = y - 12 * auf - wab;
    shape(c, guss(x, y, w, auf, top, sink), lin(c, top, y + 40, [[0, GUMH], [0.35, GUM], [1, GUMD]]), INK, 5);
    if (voll) strich(c, q => { q.moveTo(x - w + 14, top + 9); q.lineTo(x - w + 46, top + 6); }, [[7, "rgba(255,255,255,.9)"]]);
  }
  if (f) { hof(c, ballJetzt || { x, y: y - 14 }, 1 - (el - f.t0) / HALT_BLOCK); perlen(c, o, el, HALT_BLOCK, 0.2); }
  if (o.popT > o.t0 && seit < 0.45) plopp(c, o.px || x, y - 16, seit, 0.8);
}
/** Weißer Ring um den klebenden Ball: läuft bis zum Plopp ab */
function hof(c, b, rest) { const r = (b.r || 24) + 19; c.lineCap = "round"; c.beginPath(); c.arc(b.x, b.y, r + 4, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(rest, 0, 1)); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = "#fffdf2"; c.stroke(); }
/** Zuckerperlen: zeigen ab e0, wohin der Ball beim Plopp fliegt (dieselbe Rechnung wie die Spielregel, normale Schwerkraft) */
const FALL = 969;
function perlen(c, o, el, halt, e0) {
  const e = el - o.fang.t0; if (e < e0) return; const p = klebAt(o, halt, 24), v = ploppV(o, p.y, FALL), n = 7, da = 1 + (e - e0) / 0.25 * n, T = -v.vy / FALL + 0.16;
  let x0 = p.x, y0 = p.y, i = 0;   // gleicher Abstand auf der Bahn, bis kurz hinter den höchsten Punkt
  for (let s = 0.02; s < T && i < n && i < da; s += 0.02) { const x = p.x + v.vx * s, y = p.y + v.vy * s + FALL * s * s / 2; if (dhypot(x - x0, y - y0) < 36) continue; x0 = x; y0 = y; const r = 10 - i * 0.7; punkt(c, x, y, r + 3, INK); punkt(c, x, y, r, i++ % 2 ? "#fffdf2" : "#ffe27a"); }
}
// Fetzen: ungleich in Richtung, Größe und Tempo; dunkle Kontur nur außen, zur Mitte läuft der Schweif ohne Linie aus
const FETZEN = [[0.1, 1.25, 1, 1], [0.62, 0.6, 0.62, 0], [0.98, 0.95, 1.18, 1], [1.72, 1.4, 0.8, 1], [2.05, 0.5, 1.1, 0], [2.78, 1.05, 0.92, 1], [3.3, 0.7, 1.24, 0], [3.62, 1.3, 0.74, 1], [4.4, 0.8, 1.14, 1], [4.72, 0.45, 0.66, 0], [5.25, 1.1, 1, 1], [5.86, 0.62, 1.28, 0]];
function plopp(c, x, y, e, z = 1) {
  const u = e / 0.45, r = (34 + 92 * (1 - (1 - u) ** 2)) * z; c.save(); c.globalAlpha = 1 - u * u * u;
  const lang = layer("fab-fetzen", -52, -22, 24, 22, b => { shape(b, w => { w.arc(0, 0, 16, -1.75, 1.75); w.quadraticCurveTo(-14, 9, -46, 1); w.quadraticCurveTo(-14, -9, -3, -16); w.closePath(); }, lin(b, -16, 16, [[0, GUMH], [0.5, GUM], [1, GUMD]]), null); strich(b, w => w.arc(0, 0, 16, -1.75, 1.75), [[4, INK]]); oval(b, 3, -7, 5, 3, "#fff", 0.3); });
  const rund = layer("fab-tropfen", -22, -22, 22, 22, b => { shape(b, ell(0, 0, 16, 14), GUM, INK, 4); oval(b, -4, -5, 5, 3, "#fff", -0.5); });
  for (const [a, q, weit, schweif] of FETZEN) { const g = q * (1.05 - u * 0.6), rr = r * weit; c.save(); c.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr + u * u * 70); if (schweif) c.rotate(a); c.scale(g, g); blit(c, schweif ? lang : rund); c.restore(); }
  c.globalAlpha = 1 - u; c.lineCap = "round"; c.strokeStyle = "#fffaf0"; c.lineWidth = 4 * (1 - u) + 1; for (const [a, l] of [[0.3, 0.9], [1.6, 0.5], [2.4, 1.1], [4, 0.6], [5, 0.8]]) { c.beginPath(); c.arc(x, y, r * 0.8, a, a + l); c.stroke(); } c.restore();
}
/** Gummihals vom Ansatz (Kreis 1) in den Kreis 2, ohne Knick: Er läuft in Richtung der Kreislinie ein. eng = halbe Dicke, wx/wy = Zittern */
function hals(c, x1, y1, r1, x2, y2, r2, eng, wx = 0, wy = 0) {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l, a = Math.atan2(uy, ux), w = 0.62, h = Math.max(0, r2 * Math.sin(w) - eng) / Math.cos(w);
  const P = (u, v, z = 0) => [x1 + ux * u - uy * v + wx * z, y1 + uy * u + ux * v + wy * z], bx = l - r2 * Math.cos(w), by = r2 * Math.sin(w), c2 = Math.max(bx - h * Math.sin(w), r1), c1 = Math.max(r1, l * 0.3);
  c.moveTo(...P(0, r1)); c.bezierCurveTo(...P(c1, eng, 1.33), ...P(c2, eng, 1.33), ...P(bx, by)); c.arc(x2, y2, r2, a + Math.PI - w, a - Math.PI + w, true); c.bezierCurveTo(...P(c2, -eng, 1.33), ...P(c1, -eng, 1.33), ...P(0, -r1)); c.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2, true); c.closePath();
}
/** Haut um zwei Kreise: die Blase wird vom Ball ausgebeult, ihre Kontur läuft glatt um ihn herum */
function haut(c, x1, y1, r1, x2, y2, r2) {
  const l = Math.hypot(x2 - x1, y2 - y1); if (l <= Math.abs(r1 - r2) + 0.5) { if (r1 > r2) c.arc(x1, y1, r1, 0, TAU); else c.arc(x2, y2, r2, 0, TAU); return; }
  const a = Math.atan2(y2 - y1, x2 - x1), w = Math.acos((r1 - r2) / l); c.arc(x1, y1, r1, a + w, a - w + TAU); c.arc(x2, y2, r2, a - w, a + w); c.closePath();
}
/** Rand der Öffnung noch einmal über den Ansatz des Gummis, nur dort nicht, wo es herauskommt (Richtung a) */
function rand(c, x, y, rx, ry, ix, iy, a, zeichne) {
  c.save(); c.beginPath(); c.moveTo(x, y); c.arc(x, y, rx * 2, a + 0.62, a - 0.62 + TAU); c.closePath(); c.clip(); c.beginPath(); c.ellipse(x, y, rx * 1.4, ry * 1.4, 0, 0, TAU); c.ellipse(x, y, ix, iy, 0, 0, TAU, true); c.clip("evenodd"); zeichne(); c.restore();
}
function gummi(c, o, el, t, calm) {
  const z = gumAt(o, el), mund = o.aus === "mund", qx = o.x, qy = mund ? mundY() : 240, seit = el - o.popT, f = o.fang;
  if (o.popT > o.t0 && seit < 0.45) plopp(c, o.px || o.x, o.py || o.y, seit, o.r / 58);
  if (z.k <= 0) return;
  const x = qx, b = f && (ballJetzt || o);
  // Schatten auf dem Boden: wächst mit der Blase, folgt dem gezogenen Ball
  oval(c, b ? b.x : x, G + 1, (b ? 44 : o.r * z.k * 0.85), 9, `rgba(24,4,40,${0.4 * z.k})`);
  if (f) {
    const e = el - f.t0, r = b.r || 24, s = smooth(e / 0.24), k = B0.k, ax = mund ? mundX() : qx, ay = mund ? qy + 2 : 243, weit = Math.hypot(b.x - ax, b.y - ay), zit = !calm && e > 0.38 && e < 0.72 ? Math.sin(el * 64) * (3 + 14 * (e - 0.38)) : 0, nx = -(b.y - ay) / (weit || 1), ny = (b.x - ax) / (weit || 1);
    // Der Ball beult die Blase aus, sie stülpt sich um ihn: aus der großen Kugel wird die Tasche am Ende der Zunge
    const cx = o.x + (b.x - o.x) * s, cy = o.y + (b.y - o.y) * s, cr = o.r * (1 - s) + (r + 15) * s, eng = Math.max(6, 20 - weit * 0.034) * (0.6 + 0.4 * z.k), r1 = 14 * (mund ? k : 1);
    const pfade = [q => hals(q, ax, ay, r1, cx, cy, cr, eng, nx * zit, ny * zit), q => haut(q, cx, cy, cr, b.x, b.y, r + 9 + 6 * s)];
    c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = 10; for (const p of pfade) { c.beginPath(); p(c); c.stroke(); }
    c.fillStyle = lin(c, Math.min(ay, b.y) - 20, Math.max(ay, b.y) + 40, [[0, GUM], [0.55, "#ff7cba"], [1, GUM]]); for (const p of pfade) { c.beginPath(); p(c); c.fill(); }
    const raus = Math.atan2(cy - ay, cx - ax);   // Lippe oder Trichterrand liegt über dem Ansatz: das Gummi kommt aus der Öffnung
    if (mund) { const L1 = LIPPE * k, y0 = qy; rand(c, ax, y0, L1 * 1.2 + 3, L1 + 3, L1 * 0.6, L1 * 0.5, raus, () => { shape(c, ell(ax, y0, L1 * 1.2, L1), "#f0705a", L, 6 * k); shape(c, ell(ax, y0 + k, L1 * 0.6, L1 * 0.5), null, L, 4 * k); }); }
    else rand(c, qx, 242, 57, 26, 38, 13, raus, () => { shape(c, ell(qx, 241, 54, 23), "#ffe08a", L, 6); shape(c, ell(qx, 242, 40, 15), null, L, 5); });
    const gx = (u, off) => [ax + (b.x - ax) * u + nx * (zit * 4 * u * (1 - u) + off), ay + (b.y - ay) * u + ny * (zit * 4 * u * (1 - u) + off)], h = ny > 0 ? -1 : 1;
    if (weit > 90 && e > 0.22) strich(c, q => { q.moveTo(...gx(0.2, h * eng * 0.4)); q.quadraticCurveTo(...gx(0.42, h * eng * 0.25), ...gx(0.62, h * eng * 0.4)); }, [[4.5, "rgba(255,255,255,.8)"]]);
    punkt(c, b.x, b.y + 2, r + 10 - 3 * s, GUMD); punkt(c, b.x, b.y, r + 7, "#ffe6f2");   // heller Rand: der Ball bleibt gut zu sehen
    c.globalAlpha = s; hof(c, b, 1 - e / HALT); c.globalAlpha = 1; perlen(c, o, el, HALT, 0.42);
    return;
  }
  // Wächst (matt, durchscheinend, dünner Rand) oder scharf (prall, weißer Rand, fester Glanz)
  const k = z.warn ? 0.14 + 0.86 * smooth(z.k) : z.k, jetzt = z.scharf ? clamp(z.alt / 0.22, 0, 1) : 0, r = o.r * k * (z.scharf && !calm ? 1 + 0.09 * Math.sin(jetzt * Math.PI) : 1), y = qy + (o.y - qy) * smooth(k), hart = z.scharf, wab = calm ? 0 : Math.sin(t * (hart ? 5 : 9)) * (hart ? 0.02 : 0.035);
  const hy = y - r * 0.9, h0 = mund ? 12 : 19, h1 = r * 0.36;
  // Vorwarnung: gestrichelter Ring in Endgröße zeigt schon, wo es gleich klebt
  if (z.warn) { const an = Math.min(1, z.k * 6, (1 - z.k) * 5); c.save(); c.globalAlpha = an; c.translate(o.x, o.y); c.rotate(calm ? 0 : t * 0.5); c.lineCap = "butt"; const S = TAU * o.r / 16; c.setLineDash([S * 0.55, S * 0.45]); for (const [w, col] of [[10, "rgba(58,10,60,.85)"], [5, "#ffd3e8"]]) { c.beginPath(); c.arc(0, 0, o.r, 0, TAU); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } c.restore(); }
  if (hy > qy) shape(c, q => { q.moveTo(qx - h0, qy); q.quadraticCurveTo(x - h0 * 0.8, (qy + hy) / 2, x - h1, hy + r * 0.2); q.lineTo(x + h1, hy + r * 0.2); q.quadraticCurveTo(x + h0 * 0.8, (qy + hy) / 2, qx + h0, qy); q.quadraticCurveTo(qx, qy - 9, qx - h0, qy); }, hart ? GUM : "#ff7cba", INK, hart ? 5 : 4);
  c.save(); c.translate(x, y); c.scale(1 + wab, 1 - wab);
  if (!hart) {
    shape(c, ell(0, 0, r + 1.5), null, "rgba(255,232,244,.95)", 9); shape(c, ell(0, 0, r), "rgba(255,98,172,.74)", "rgba(96,14,78,.95)", 4); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = r * 0.12; c.beginPath(); c.arc(0, 0, r * 0.78, 3.4, 4.6); c.stroke();
  } else {
    blit(c, layer("fab-blase" + o.r, -o.r - 14, -o.r - 14, o.r + 14, o.r + 14, b => {
      const R = o.r, gr = b.createRadialGradient(-R * 0.3, -R * 0.38, R * 0.08, 0, 0, R); gr.addColorStop(0, "#ffd0e6"); gr.addColorStop(0.45, "#ff7cba"); gr.addColorStop(1, "#f0308f");
      shape(b, ell(0, 0, R + 3), gr, INK, 13); shape(b, ell(0, 0, R + 1), null, "#fffdf6", 6); strich(b, q => { q.arc(0, 0, R * 0.76, 0.45, 1.5); }, [[R * 0.09, "rgba(255,255,255,.6)"]]);
      oval(b, -R * 0.4, -R * 0.45, R * 0.25, R * 0.14, "#fff", -0.75); punkt(b, -R * 0.64, -R * 0.12, R * 0.075, "#fff");
    }));
    if (jetzt < 1 && !calm) { c.globalAlpha = 1 - jetzt; c.strokeStyle = "#fffdf6"; c.lineWidth = 7 * (1 - jetzt) + 1; c.beginPath(); c.arc(0, 0, o.r + 10 + 32 * jetzt, 0, TAU); c.stroke(); }
  }
  c.restore();
}

// ====================================================================================================================
// 6 LABOR: Szenen und Anschluss der Mechanik (labor.js rechnet das Spiel ohne die Teile, deshalb hier auch die Plattformen)
// ====================================================================================================================
export function schritt(st, dt) {
  const S = { ...st, obs: st.obs.filter(o => o.t === "plat") }; if (S.obs.length) { for (let i = 0; i < 2; i++) obsBall(S, st.b, dt / 2); for (const p of st.p) obsPlayer(S, p, dt, G - HRUHE); }
  mechanik(st, dt);
}
const HRUHE = 54;
const wurf = { x: 700, y: 440, vx: 760, vy: -420 }, hin = { x: 560, y: 380 };
export const szenen = {
  ruhe: { t: 9.8, ball: { x: 700, y: 420 }, st: { s: [2, 1] } },
  ansage: { t: 3.3, ball: hin },
  scharf: { t: 5.2, ball: hin },
  aktion: { t: 5, a: { x: 560 }, b: { x: 1300 }, ball: wurf, lauf: true, vor: 9, folge: [9, 8] },
  bandwechsel: { t: 6.4, ball: { x: 1500, y: 616, vx: 0, vy: 0 }, lauf: true, vor: 8, folge: [5, 20] },
  tor: { t: 10, tor: 0, vor: 20, st: { s: [3, 1] }, ball: { x: 1720, y: 560 }, folge: [5, 22] },
  "tor-blase": { t: 5, tor: 1, vor: 2, lauf: true, st: { s: [1, 2], ph: "goal", pt: 3 }, ball: { x: 40, y: 560 }, folge: [3, 12] },
  layout2: { layout: 1, t: 2.55, ball: { x: 900, y: 420 }, vor: 2, folge: [3, 30] },
  "layout2-aktion": { layout: 1, t: 4.4, ball: { x: 1060, y: 420, vx: 620, vy: -420 }, lauf: true, vor: 10, folge: [4, 14] },
  layout3: { layout: 2, t: 0.95, ball: { x: 1290, y: 270, vx: 0, vy: 0 }, vor: 10, folge: [6, 24] },
  "layout3-aktion": { layout: 2, t: 6, ball: { x: 875, y: 440, vx: 30, vy: 200 }, lauf: true, vor: 14, folge: [5, 16] },
  "schnell-grafik": { t: 5, a: { x: 560 }, b: { x: 1300 }, ball: wurf, lauf: true, vor: 28, grafik: "low" },
  "klein-ruhe": { t: 9.8, ball: { x: 700, y: 420 }, st: { s: [3, 5] } },
  "klein-ansage": { t: 3.3, ball: hin },
  "klein-aktion": { t: 5, a: { x: 560 }, b: { x: 1300 }, ball: wurf, lauf: true, vor: 24, folge: [2, 40] },
  "klein-bandwechsel": { t: 7.2, ball: hin },
  "klein-tor": { t: 10, tor: 1, vor: 45, st: { s: [1, 4] }, ball: { x: 40, y: 560 } },
  "klein-layout2": { layout: 1, t: 4.4, ball: hin },
  "klein-layout3": { layout: 2, t: 4, ball: { x: 1290, y: 270, vx: 0, vy: 0 } },
};
