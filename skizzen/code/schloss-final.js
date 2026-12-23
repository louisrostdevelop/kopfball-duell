// Spukschloss "Ausgang für Gemälde": Die Geister wohnen in den Porträts des Rittersaals. Gehen die Kerzen der Reihe nach an,
// steigt ein Bewohner heraus, trägt den Ball auf dem Schleifenband ein Stück und lässt ihn los. Ein leerer Rahmen heißt:
// sein Bewohner ist draußen. Teil 1 ist die Spielregel (später layouts.js und obstacles.js), Teil 2 reine Zeichnung.
import { W, W0, G, GOAL_W, FIELD_REF } from "/js/content/config.js";
import { dhypot } from "/js/content/dmath.js";
import { INK, TAU } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star } from "/js/ui/render/layers.js";

// ================================================= Teil 1: Spielregel =================================================
// Nur Spielzeit und Spielzustand, kein Zufall, keine Uhr, kein Math.sin. Der ganze Zustand liegt als Zahlen am Ball
// (mkBall legt ihn bei jedem Anstoß neu an), die Teile selbst ändern sich nie. Darum stimmen Rollback, Wiederholung und
// die Vorausrechnung des Bots (Kopie des Balls) ohne Zusatz:
//   g0 Beginn des Takts (-1 = noch nicht angepfiffen)   gi welcher Geist zuletzt zugriff (-1 keiner)   gn in welchem Auftritt
//   gt, gx, gy, gd Zeit, Ort und Richtung des Griffs     ge Zeit des Loslassens (-1 = trägt noch)      gk 1 = abgeklatscht
//   gs Feierabend: Zeit des Tors (-1 = Spiel läuft)
export const GEIST_BALL = { g0: -1, gi: -1, gn: -1, gt: 0, gx: 0, gy: 0, gd: 0, ge: -1, gk: 0, gs: -1 };
/** Takt in s: drei Kerzen gehen an, bei der letzten rappelt das Bild, raus = fliegt zum Platz, da = greift zu, heim = geht */
export const TAKT = { per: 7.5, kerzen: [1.4, 2.3, 3.2], raus: 3.9, da: 4.6, heim: 7, weg: 0.7, halt: 0.35 };
// Greifweite über Radius und Ball hinaus gibt es nicht; ein: Anteil der Tragezeit, in dem der Ball in die Hände rückt;
// lahm: darunter zählt die Angriffsrichtung; hieb: so stark muss sich das Tempo ändern, damit es ein Treffer war (Bot);
// frisch: so lange nach einem Kontakt greift keiner zu; fest: so lange nach dem Griff löst ein bloßes Streifen ihn nicht
const GRIFF = { ein: 0.35, lahm: 40, hieb: 120, frisch: 0.06, los: 0.02, fest: 0.22 };

// Layouts wie in layouts.js (dx auf FIELD_REF). art: bogen = in Flugrichtung weiter, post = zur anderen Seite, lift = nach oben
export const LAYOUTS = [
  { items: [{ t: "geist", art: "bogen", dx: 0, y: 325, r: 72, weit: 285, hub: 46, dur: 1.15, vx: 140, vy: 60 }] },
  { items: [{ t: "geist", art: "post", dx: 268, y: 330, r: 62, weit: 536, hub: 40, dur: 1.45, vx: 110, vy: 40 }] },
  { items: [{ t: "geist", art: "lift", dx: 185, y: 560, r: 58, weit: 0, hub: 235, dur: 0.95, vx: 90, vy: -150 }, { t: "plat", dx: 0, y: 572, w: 170 }] },
];
/** Teil eines Geists in Weltmaßen (Zweig für buildObstacles; sx = Feldbreite zu FIELD_REF) */
const geistTeil = (it, sign, sx) => ({ art: it.art, r: it.r, w: it.r * 2, h: it.r * 2, weit: it.weit * sx, hub: it.hub, dur: it.dur, wx: it.vx, wy: it.vy });
export function make(idx) {
  const sx = (W - 2 * GOAL_W - 240) / (FIELD_REF - 2 * GOAL_W - 240), out = [];
  for (const it of LAYOUTS[idx].items) for (const sign of it.dx ? [1, -1] : [1]) {
    const o = { t: it.t, cx: W / 2 + sign * it.dx * sx, cy: it.y, w: it.w || 0, h: G - it.y, block: it.t === "plat", r: 0, k: 1, slick: false, icicle: false, mv: null, sign, vx: 0, vy: 0 };
    if (it.t === "geist") Object.assign(o, geistTeil(it, sign, sx));
    o.x = o.cx; o.y = o.cy; out.push(o);
  }
  return out;
}
/** Auftritt n und Zeit p darin */
export function auftritt(b, el) { const t = el - (b.g0 ?? 0), n = Math.floor(t / TAKT.per); return { n, p: t - n * TAKT.per }; }
/** So viele der drei Kerzen brennen */
export function kerzenAn(b, el) { if (b.g0 < 0 || b.gs >= 0) return 0; const { p } = auftritt(b, el); return TAKT.kerzen.filter(k => p >= k).length; }
/** Tragebahn von o zum Anteil k (0..1): Ort und Tempo. (gx, gy) = Ort des Griffs, d = Richtung (0 = senkrecht) */
export function bahn(o, k, d, gx = o.cx, gy = o.cy) {
  const e = k * k * (3 - 2 * k), de = 6 * k * (1 - k) / o.dur, u = Math.min(1, k / GRIFF.ein), a = 1 - u * u * (3 - 2 * u), da = u < 1 ? -6 * u * (1 - u) / (GRIFF.ein * o.dur) : 0;
  const s = o.art === "lift" ? 0 : d * o.weit, h = o.art === "lift" ? [e, 1] : [4 * e * (1 - e), 4 * (1 - 2 * e)];
  return { x: o.cx + (gx - o.cx) * a + s * e, y: o.cy + (gy - o.cy) * a - o.hub * h[0], vx: (gx - o.cx) * da + s * de, vy: (gy - o.cy) * da - o.hub * h[1] * de };
}
/** Trägt gerade ein Geist den Ball? */
export const getragen = b => b.gi >= 0 && b.ge < 0;
/** Ball gegen Geister (Zweig für hitObs, je Teilschritt): greifen, tragen, loslassen. Ändert nur b */
export function geistBall(st, b) {
  const el = st.el;
  if (st.ph === "goal") { if (!(b.gs >= 0)) b.gs = el; if (getragen(b)) b.ge = el; return; }
  if (b.g0 === undefined) Object.assign(b, GEIST_BALL);
  if (b.g0 < 0) b.g0 = el;
  if (getragen(b)) {
    const o = st.obs[b.gi], k = Math.min(1, Math.max(0, (el - b.gt) / o.dur)), q = bahn(o, k, b.gd, b.gx, b.gy);
    // Abklatschen: Kopf, Schuh, Super oder Magnetschuh am Ball, der Treffer zählt wie sonst (Bot ohne Spieler: am Tempo)
    if (b.fx || b.stick || (el - b.gt < GRIFF.fest ? false : st.p ? b.tch < GRIFF.los : dhypot(b.vx - q.vx, b.vy - q.vy) > GRIFF.hieb)) { b.ge = el; b.gk = 1; return; }
    b.x = q.x; b.y = q.y; b.vx = q.vx; b.vy = q.vy; b.spin = 0;
    if (k >= 1) { b.ge = el; b.gk = 0; b.vx = b.gd * o.wx; b.vy = o.wy; }
    return;
  }
  const { n, p } = auftritt(b, el);
  if (p < TAKT.da || p >= TAKT.heim || b.gn === n || b.fx || b.stick || (st.p && b.tch < GRIFF.frisch)) return;   // Supers fliegen durch
  for (let i = 0; i < st.obs.length; i++) {
    const o = st.obs[i];
    if (o.t !== "geist" || dhypot(b.x - o.cx, b.y - o.cy) > o.r + b.r) continue;
    // Richtung: zur Mitte und darüber hinaus (post), zur Mitte (lift), in Flugrichtung oder Angriffsrichtung (bogen)
    b.gi = i; b.gn = n; b.gt = el; b.gx = b.x; b.gy = b.y; b.ge = -1; b.gk = 0; b.spin = 0;
    b.gd = o.art !== "bogen" ? -o.sign : Math.abs(b.vx) > GRIFF.lahm ? Math.sign(b.vx) : b.lt >= 0 ? (b.lt ? -1 : 1) : 0;
    const q = bahn(o, 0, b.gd, b.gx, b.gy); b.vx = q.vx; b.vy = q.vy;
    if (st.ev) st.ev.push({ t: "obs", x: b.x, y: b.y, v: 300, k: "geist" });
    return;
  }
}
/** Lage von Geist i: heim, warn (Bild rappelt), raus, da, trag, weg; k 0..1. Bei weg: von = Lage beim Loslassen, wie 1 = abgeklatscht */
export function lage(o, i, b, el) {
  if (!b || b.g0 < 0) return { was: "heim", k: 0 };
  if (b.gs >= 0) { const v = lage(o, i, { ...b, gs: -1 }, b.gs), k = (el - b.gs) / TAKT.weg; return v.was === "heim" || v.was === "warn" || k >= 1 ? { was: "heim", k: 0 } : v.was === "weg" ? { ...v, k: Math.min(1, v.k + k) } : { was: "weg", k, von: v, wie: 0 }; }
  const { n, p } = auftritt(b, el), dran = b.gi === i || (b.gi >= 0 && o.art === "post");
  if (dran && b.ge < 0) return { was: "trag", k: clamp((el - b.gt) / o.dur, 0, 1), gast: b.gi !== i };
  if (dran && b.ge > 0) { const k = (el - b.ge - TAKT.halt) / TAKT.weg; if (k < 1) return { was: "weg", k: Math.max(0, k), t: el - b.ge, von: { was: "trag", k: clamp((b.ge - b.gt) / o.dur, 0, 1), gast: b.gi !== i }, wie: b.gk }; }
  if (b.gn === n) { const k = (el - b.gt) / TAKT.weg; return dran || k >= 1 ? { was: "heim", k: 0 } : { was: "weg", k, von: { was: "da", k: 1 }, wie: 0 }; }   // ein Griff je Auftritt: der andere geht auch
  const w = TAKT.kerzen[2];
  if (p < w) return { was: "heim", k: 0 };
  if (p < TAKT.raus) return { was: "warn", k: (p - w) / (TAKT.raus - w) };
  if (p < TAKT.da) return { was: "raus", k: (p - TAKT.raus) / (TAKT.da - TAKT.raus) };
  if (p < TAKT.heim) return { was: "da", k: (p - TAKT.da) / (TAKT.heim - TAKT.da) };
  return { was: "weg", k: clamp((p - TAKT.heim) / (TAKT.per - TAKT.heim), 0, 1), von: { was: "da", k: 1 }, wie: 0 };
}
/** Nur für das Skizzenlabor: läuft nach dem Physikschritt */
export function schritt(st) { geistBall(st, st.b); }

// ================================================= Teil 2: Zeichnung =================================================
const FT = 330, JUBEL = 3.4;
let M = W / 2, BALL = null;                           // Ball aus dem letzten Bild (obs bekommt ihn nicht)
const frisch = () => { M = W / 2; };
const mx = d => M + d * W / W0;                       // Ort in der Kulisse: Abstand zur Mitte bei normaler Breite
const kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const L = "#1b1238", GOLD = "#f5b83d", TEAM = ["#ff7a26", "#22d3ee"], TEAMRGB = ["255,140,60", "70,220,245"];
const NISCHE = 232, SAEULE = 276, FENSTER = 406;      // Plätze an der Wand (Abstand zur Mitte)
/** Farben der Geister: Laken oben, Mitte, unten, Schatten; Lichtfarbe als rgb für Schein und Schleife */
const LAKEN = {
  graf: ["#f6fffa", "#c9f9e2", "#74dcb4", "38,150,130"], lotta: ["#fff4f8", "#ffc4da", "#f583ad", "190,50,110"], otto: ["#f4faff", "#bcdcff", "#6ba6f0", "40,80,180"],
  mimi: ["#fffaf0", "#ffdfb4", "#f7a65c", "190,90,30"], momo: ["#faf7ff", "#dacdff", "#a48bf0", "80,60,190"],
};
const LICHT = { graf: "150,255,205", lotta: "255,150,195", otto: "140,200,255", mimi: "255,200,130", momo: "200,180,255" };
// Rangfolge: laut 1 = Graf, 0.5 = Zwillinge, 0 = Rest (dunkler Schleier, matter Rahmen)
const BILD = [
  { wer: "graf", d: 0, y: 116, w: 312, h: 356, k: 1.46, dy: 106, rund: 0, laut: 1 },
  { wer: "lotta", d: -624, y: 152, w: 148, h: 190, k: 0.9, dy: 32, rund: 0, laut: 0.5 },
  { wer: "otto", d: 624, y: 152, w: 148, h: 190, k: 0.9, dy: 32, rund: 0, laut: 0.5 },
  { wer: "mimi", d: -802, y: 222, w: 102, h: 122, k: 0.58, dy: 14, rund: 1, laut: 0 },
  { wer: "momo", d: 802, y: 222, w: 102, h: 122, k: 0.58, dy: 14, rund: 1, laut: 0 },
  { wer: "mops", d: -802, y: 62, w: 104, h: 104, k: 0.64, dy: 10, rund: 1, laut: 0 },
  { wer: "eule", d: 802, y: 62, w: 104, h: 104, k: 0.64, dy: 10, rund: 1, laut: 0 },
];
/** Graf im Handy-Zuschnitt mit Knopfleiste: dort fehlt oben ein Stück Wand, er und sein Thron sitzen tiefer unter der Anzeige */
const GRAF_TIEF = { ...BILD[0], k: 1.1, dy: 152, thron: [1.12, 0.9, 143], v: "-tief" }, THRON = [1.24, 1, 58];
let tiefer = false;                                   // gilt für das ganze Bild, gesetzt aus der Unterkante der Anzeige
const bildNr = i => (i || !tiefer ? BILD[i] : GRAF_TIEF);
/** Dunkler Schleier über dem Bild (Rangfolge) */
const schleier = b => (1 - b.laut) * 0.17;
const loch = b => (b.rund ? ell(0, 0, b.w / 2, b.h / 2) : box(-b.w / 2, -b.h / 2, b.w, b.h, 8));
/** Lichtfleck aus einer kleinen Ebene (je Bild billiger als ein neuer Verlauf) */
function schein(c, x, y, r, rgb, a, sy = 1) {
  if (a <= 0.01) return;
  const l = layer("spuk-schein" + rgb, -64, -64, 64, 64, b => glow(b, 0, 0, 64, rgb, 1), 0.6);
  c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.scale(r / 64, r / 64 * sy); blit(c, l); c.restore();
}
const mische = (a, b, k) => a + (b - a) * k;

const spuk = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch(); const w = R.x1 - R.x0;
    // Tapete: oben Nacht, unten Pflaume; Muster nur angedeutet
    b.fillStyle = lin(b, R.y0, FT, [[0, "#17113d"], [0.45, "#2f2468"], [1, "#4a3486"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    b.fillStyle = "rgba(180,150,255,.07)";
    for (let j = 0, y = -290; y < 240; y += 62, j++) for (let x = M - 1230 + (j % 2) * 41; x < R.x1 + 40; x += 82) { b.beginPath(); b.moveTo(x, y - 23); b.quadraticCurveTo(x + 21, y, x, y + 23); b.quadraticCurveTo(x - 21, y, x, y - 23); b.fill(); }
    for (const d of [-1, 1]) glow(b, mx(d * 700), 150, 300, "150,110,220", 0.3);
    // Holztäfelung
    b.fillStyle = lin(b, 270, FT, [[0, "#3d2257"], [1, "#24123c"]]); b.fillRect(R.x0, 270, w, FT - 270);
    for (let i = -14; i < 14; i++) { const x = M + i * 88 + 9; shape(b, box(x, 288, 70, 34, 4), "#472a60", "rgba(20,8,42,.75)", 3); b.fillStyle = "rgba(255,200,240,.10)"; b.fillRect(x + 4, 291, 62, 3); }
    shape(b, box(R.x0 - 9, 262, w + 18, 14, 3), "#6b3f6c", L, 4); b.fillStyle = "rgba(255,214,170,.28)"; b.fillRect(R.x0, 265, w, 3);
    // Nische des Grafen: heller Spitzbogen, wärmster Ort im Saal
    const bogen = (x, half, y0, y1, spitz) => c => { c.moveTo(x - half, y1); c.lineTo(x - half, y0); c.quadraticCurveTo(x - half, y0 - spitz * 0.62, x, y0 - spitz); c.quadraticCurveTo(x + half, y0 - spitz * 0.62, x + half, y0); c.lineTo(x + half, y1); c.closePath(); };
    shape(b, bogen(M, NISCHE, -120, FT, 230), lin(b, -330, FT, [[0, "#2b1b5c"], [0.45, "#6a4096"], [1, "#94559a"]]), L, 6);
    inside(b, bogen(M, NISCHE - 3, -120, FT, 227), () => { glow(b, M, 120, 330, "255,176,92", 0.62); b.strokeStyle = "rgba(255,214,150,.22)"; b.lineWidth = 7; b.beginPath(); bogen(M, NISCHE - 14, -118, FT + 20, 212)(b); b.stroke(); });
    for (const d of [-1, 1]) fenster(b, mx(d * FENSTER), d, bogen);
    for (const d of [-1, 1]) { b.save(); b.translate(12, 10); b.fillStyle = "rgba(14,6,40,.4)"; b.fillRect(mx(d * SAEULE) - 21, -180, 42, 440); b.restore(); saeule(b, mx(d * SAEULE)); }
    // dunkle Decke mit Gewölberippen
    b.fillStyle = lin(b, R.y0, -40, [[0, "rgba(9,5,32,.86)"], [1, "rgba(9,5,32,0)"]]); b.fillRect(R.x0, R.y0, w, -40 - R.y0);
    for (const d of [-1, 1]) leuchter(b, mx(d * SAEULE), 104);
    // Mondlicht als weiche Kegel in den Raum
    b.save(); b.globalCompositeOperation = "lighter"; for (const d of [-1, 1]) for (const s of [0, 14, 28]) { const x = mx(d * FENSTER); b.fillStyle = lin(b, -80, 430, [[0, "rgba(90,220,190,.10)"], [0.6, "rgba(70,190,175,.05)"], [1, "rgba(60,180,170,0)"]]); b.beginPath(); b.moveTo(x - d * (76 - s), -110); b.lineTo(x + d * (76 - s), -80); b.lineTo(x + d * (10 - s * 2), 430); b.lineTo(x - d * (240 - s * 2), 430); b.fill(); } b.restore();
    teppich(b, R, { pitch, fieldLines, front });
    for (const d of [-1, 1]) { vorhang(b, d, R); vorn(b, d, R); }
  },
  mid(c, s) {
    frisch(); tiefer = s.top > 60; if (s.still && !s.st) return;            // alles hier antwortet auf das Spiel: nicht in den ruhenden Hintergrund
    const t = s.calm ? 2 : s.t;
    if (!s.calm) for (const i of [0, 1]) { const u = (t * 0.05 + i * 0.5) % 1, X = mx(FENSTER); c.save(); c.beginPath(); c.rect(X - 74, -190, 148, 330); c.clip(); fledermaus(c, X - 96 + u * 192, -30 + i * 62 + Math.sin(t * 1.3 + i) * 12, 0.72, t + i); c.restore(); }
    this.lebt(c, s, t, true);
  },
  lite(c, s) { frisch(); tiefer = s.top > 60; this.lebt(c, s, s.calm ? 2 : s.t, false); },
  /** Alles, was schaut und antwortet: Kerzen, Rüstungen, Bilder */
  lebt(c, s, t, hoch) {
    const st = s.view || s.st, ball = st && st.b, obs = (s.st && s.st.obs) || [], g = s.goalT, jubel = g < JUBEL; BALL = ball;
    const geister = obs.some(o => o.t === "geist"), an = !geister || !ball ? 3 : kerzenAn(ball, s.el);
    const graf = obs.findIndex(o => o.art === "bogen"), lg = graf >= 0 ? lage(obs[graf], graf, ball, s.el) : null, weg = lg && lg.was !== "heim" && lg.was !== "warn";
    // Schein des großen Rahmens auf dem Teppich: aus, wenn der Graf draußen ist
    if (hoch) schein(c, M, 372, 430, "255,170,90", weg ? 0.1 : jubel ? 0.55 : 0.42, 0.2);
    for (const d of [-1, 1]) kerzen(c, mx(d * SAEULE), 104, t + d, jubel ? s.goalI : -1, g, jubel ? 3 : an, d, s.calm);
    // die Zwillinge tragen vor dem Grafen vorbei: er versteckt sich so lange hinter seinem Thron und lugt darüber
    const pi = obs.findIndex(o => o.art === "post"), lp = pi >= 0 ? lage(obs[pi], pi, ball, s.el) : null, duck = !lp ? 0 : lp.was === "trag" ? clamp(lp.k * 3.2, 0, 1) : lp.was === "weg" && lp.von.was === "trag" ? 1 - clamp(lp.k * 1.3, 0, 1) : 0;
    const X = { t, el: s.el, ball, g, gi: s.goalI, calm: s.calm, hoch };
    if (jubel && !s.calm && hoch) konfetti(c, g, s.goalI);   // hinter Bildern und Rittern
    BILD.forEach((b, i) => { if (i) bild(c, b, i, obs, X, 0); }); bild(c, bildNr(0), 0, obs, X, duck);
    for (const d of [-1, 1]) ruestung(c, mx(d * FENSTER), d, X);
  },
  obs(c, o, q, t, el, s) {
    if (o.t === "plat" && o.block) { truhe(c, q.x, o.w, G - q.y); return true; }
    if (o.t !== "geist") return false;
    frisch(); if (s.calm) t = 2;
    const auf = p => { const l = lage(p, nummer(p), BALL, el); return { o: p, l, p: l.was === "heim" || l.was === "warn" ? null : ort(p, l, BALL) }; };
    if (o.art !== "post") { auftreten(c, [auf(o)], t, s); return true; }
    // Zwillinge zusammen (rechts wird zuerst gebaut): erst die Bänder, dann beide, wer den Ball hat zuletzt
    if (nummer(o) === 0) { ERSTER = o; return true; }
    const zwei = [auf(o), auf(ERSTER)]; if (zwei[0].p && zwei[0].l.was !== "da" && vorn2(zwei[0]) > vorn2(zwei[1])) zwei.reverse();
    auftreten(c, zwei, t, s); return true;
  },
  air(c, s) {
    frisch(); const b = BALL;
    if (b && b.gs >= 0 && (b.x < GOAL_W + 60 || b.x > W - GOAL_W - 60)) { schein(c, b.x, b.y, b.r * 2.6, "255,250,225", 0.9); c.fillStyle = "#fff"; c.beginPath(); c.arc(b.x, b.y, b.r + 5, 0, TAU); c.fill(); }   // Ball im Tor: heller Hof, damit er hinter Netz und Pfosten auffällt
    if (s.calm) return; const t = s.t;                 // Staub in den Mondstrahlen
    c.fillStyle = "rgba(205,255,236,.8)"; for (let i = 0; i < 20; i++) { const u = (i * 0.618) % 1, v = (i * 0.377 + t * 0.02) % 1, y = -40 + v * 470, x = mx(i % 2 ? -FENSTER : FENSTER) + (y + 60) * (i % 2 ? 0.3 : -0.3) + (u - 0.5) * 140 + Math.sin(t * 0.6 + i) * 14; c.globalAlpha = Math.sin(v * Math.PI) * 0.7; c.beginPath(); c.arc(x, y, 1.7 + (i % 3) * 0.8, 0, TAU); c.fill(); } c.globalAlpha = 1;
  },
});
export const arena = spuk;

// ---------- Geist im Saal ----------
let ERSTER = null;                                    // rechter Zwilling, wartet auf den linken
/** Wer ist vorn? Der Träger; ab der Übergabe der, der übernimmt */
const vorn2 = a => (a.l.was === "trag" || a.l.von?.was === "trag" ? ((a.l.von || a.l).k < 0.5) === !(a.l.von || a.l).gast ? 1 : 0 : 0);
function auftreten(c, alle, t, s) {
  for (const { o, l } of alle) if (l.was !== "heim" && l.was !== "weg") band(c, o, l, t, BALL, BILD[zuhause(o)].wer);
  for (const a of alle) if (a.p) auftritt1(c, a, t, s);
}
/** Ein Geist im Saal mit Schweif, Schatten und Tempostrichen */
function auftritt1(c, { o, l, p }, t, s) {
  const b = BALL, B = bildNr(zuhause(o)), wer = B.wer, frech = l.was === "weg" && l.wie, wipp = Math.sin(t * 3 + o.cx) * (l.was === "da" ? 5 : 3), kind = o.art === "lift";
  if (l.was === "raus" || l.was === "weg") schweif(c, B, p, l, LICHT[wer]);
  if (p.haelt && !s.calm && !p.tief && !(l.gast && l.k < 0.68)) striche(c, p, o, b, l);
  // Schatten; die Kleinen stecken im Teppich und haben dafür einen Ring aus Licht
  if (!kind) { c.fillStyle = "rgba(40,4,30,.30)"; c.beginPath(); c.ellipse(p.x, G + 3, 54, 8, 0, 0, TAU); c.fill(); }
  c.save();
  if (p.tief > 0) { if (l.was !== "weg") { c.fillStyle = "rgba(50,6,40,.55)"; c.beginPath(); c.ellipse(p.x, G - 4, 50 * p.tief, 9, 0, 0, TAU); c.fill(); } c.beginPath(); c.rect(p.x - 200, -400, 400, G - 4 + 400); c.clip(); }
  c.translate(p.x, p.y + wipp); c.rotate(p.neig); const sack = p.haelt && !kind ? 1 - smooth(l.k * 3.4) : 0; c.scale(p.k * (1 + sack * 0.1), p.k * (1 - sack * 0.12));
  schein(c, 0, -8, 150, LICHT[wer], kind ? 0.4 : 0.75);
  if (l.was === "da" && b) { p.sx = clamp((b.x - p.x) / 260, -1, 1); p.sy = clamp((b.y - p.y) / 200, -1, 1); }
  const jub = s.goalT < JUBEL, dx = b ? b.x - p.x : 0, dy = b ? b.y - p.y - wipp : 0, co = Math.cos(p.neig), si = Math.sin(p.neig);   // Ball im gekippten Geist
  const wo = b ? { x: (dx * co + dy * si) / p.k, y: (dy * co - dx * si) / p.k } : null;
  geist(c, wer, { t, sx: p.sx, sy: p.sy, mood: jub ? "jubel" : p.haelt ? (sack > 0.4 ? "muehe" : "trag") : frech ? "frech" : l.was === "weg" ? "kicher" : "lauer", arme: jub ? "hoch" : p.haelt ? (kind ? "hebt" : "haelt") : frech ? "nase" : l.was === "weg" ? "winkt" : kind ? "" : "greift", weh: -p.neig * 90, lebt: true, rand: !kind, zart: kind, wo });
  c.restore();
  if (frech && l.t < 0.45) puff(c, b, l, o, LICHT[wer]);
  if (l.was === "da") fangkreis(c, o, t, false, wer);
}
/** Wohnung des Geists (Nummer in BILD) und seine Nummer unter den Hindernissen (rechts wird zuerst gebaut) */
const zuhause = o => (o.art === "bogen" ? 0 : (o.art === "post" ? 1 : 3) + (o.sign > 0 ? 1 : 0));
const nummer = o => (o.sign > 0 ? 0 : 1);
const HALT = 46, GROESSE = { bogen: 1.14, post: 0.9, lift: 0.64 };   // Ball sitzt so weit unter der Geistermitte
const TIEF = 612, KOPF = 62;                          // Kinder: Mitte beim Warten im Teppich; beim Heben so weit unter dem Ball
/** Ort, Größe, Neigung und Blick des Geists; tief: steckt so weit im Teppich */
function ort(o, l, b) {
  const B = bildNr(zuhause(o)), hx = mx(B.d), hy = B.y + B.dy, gr = GROESSE[o.art], kind = o.art === "lift", z = { x: o.cx, y: kind ? TIEF : o.cy - HALT };
  const neigung = (dx, e) => clamp(dx / 900, -0.35, 0.35) * Math.sin(e * Math.PI);
  if (l.was === "raus") { const e = smooth(l.k), v = kind ? smooth(l.k * 1.25) : e; return { x: mische(hx, z.x, e), y: mische(hy, z.y, kind ? e * e : e) - Math.sin(e * Math.PI) * (kind ? 0 : 40), k: mische(B.k, gr, v), neig: neigung(z.x - hx, e), sx: Math.sign(z.x - hx), sy: 0.6, tief: kind ? smooth(l.k * 3 - 2) : 0 }; }
  if (l.was === "da") return { ...z, k: gr, neig: 0, sx: 0, sy: -0.3, tief: kind ? 1 : 0 };
  if (l.was === "weg") { const v = ort(o, l.von, b), e = smooth(l.k); return { x: mische(v.x, hx, e), y: mische(v.y, hy, e) - (kind ? 0 : Math.sin(e * Math.PI) * 30), k: mische(gr, B.k, e), neig: neigung(hx - v.x, e), sx: 0, sy: 0.8, tief: (v.tief || 0) * (1 - smooth(l.k * 4)) }; }
  const p = bahn(o, l.k, b.gd, b.gx, b.gy);
  if (kind) return { x: p.x, y: Math.min(TIEF, p.y + KOPF + 8), k: gr, neig: 0, sx: 0, sy: -1, haelt: true, tief: 1 - smooth(l.k * 2.5) };
  if (o.art === "post") {   // Übergabe in der Mitte: wer fängt, bringt den Ball; der Zwilling kommt entgegen und nimmt ihn mit
    const e = smooth(l.k), geber = b.gi === nummer(o), F = geber ? o : { ...o, cx: W - o.cx, sign: -o.sign }, q = bahn(F, l.k, b.gd, b.gx, b.gy), s = Math.sign(o.cx - M), y = q.y - HALT, neig = -s * 0.15 * Math.sin(e * Math.PI) * (geber ? 1 : -1);
    if (geber) { const a = smooth((e - 0.48) / 0.2), f = bahn(F, 0.49, b.gd, b.gx, b.gy); return e < 0.48 ? { x: q.x, y, k: gr, neig, sx: -s * 0.8, sy: 0.5, haelt: true } : { x: f.x + s * 185 * a, y: f.y - HALT + 14 * a, k: gr, neig: 0, sx: -s, sy: 0.1, haelt: false }; }
    const wart = mische(o.cx, M + s * 150, smooth(e / 0.38)), a = smooth((e - 0.47) / 0.11); return { x: mische(wart, q.x, a), y: mische(o.cy - HALT - 40 * smooth(e / 0.38), y, a), k: gr, neig: a > 0.9 ? neig : 0, sx: e < 0.5 ? -s : s * 0.8, sy: 0.3, haelt: e >= 0.53 };
  }
  return { x: p.x, y: p.y - HALT, k: gr, neig: b.gd * 0.22 * Math.sin(l.k * Math.PI), sx: b.gd * 0.8, sy: 0.5, haelt: true };
}
/** Schleifenband der Tragebahn mit Fangkreis und Zielring; steht ab der Vorwarnung da */
function band(c, o, l, t, b, wer) {
  const trag = l.was === "trag"; if (l.gast || (o.art === "post" && !trag && o.sign < 0)) { if (!trag && l.was !== "da") fangkreis(c, o, t, true, wer); return; }
  const a = l.was === "warn" ? smooth(l.k * 2) : 1, col = LICHT[wer];
  c.save(); c.globalAlpha = a; c.lineCap = "round"; c.lineJoin = "round";
  for (const d of o.art === "bogen" ? (trag ? [b.gd] : [-1, 1]) : [o.art === "post" ? -o.sign : 0]) {
    const frei = o.r + 34, rand = k => { const p = bahn(o, k, d); return dhypot(p.x - o.cx, p.y - o.cy) < frei; };
    let k0 = trag ? l.k : 0, k1 = 1; if (!trag) { while (k0 < 0.6 && rand(k0)) k0 += 0.02; if (o.art === "post") k1 = 1 - k0; }   // das Band beginnt erst außerhalb des Fangkreises
    const n = 14, pfad = () => { c.beginPath(); for (let i = 0; i <= n; i++) { const p = bahn(o, mische(k0, k1, i / n), d); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } };
    if (k0 < 0.96) { pfad(); c.lineWidth = 17; c.strokeStyle = "rgba(30,8,46,.6)"; c.stroke(); c.lineWidth = 10; c.strokeStyle = `rgba(${col},.55)`; c.stroke(); c.lineWidth = 6; c.strokeStyle = "#fff"; c.setLineDash([2, 26]); c.lineDashOffset = o.art === "post" && !trag ? 0 : -t * 60; c.stroke(); c.setLineDash([]); }
    if (trag || o.art !== "post") { const e = bahn(o, 1, d); zielring(c, e.x, e.y, t, o.art === "lift"); }   // Zwillingspost: Ziel erst nach dem Fang, vorher ist es der andere Fangkreis
  }
  if (!trag && l.was !== "da") fangkreis(c, o, t, true, wer);
  c.restore();
}
/** Hier greift der Geist zu: in der Vorwarnung ein dicker Kranz, der sich schließt, dann eine goldene Schale */
function fangkreis(c, o, t, warn, wer) {
  const f = warn ? 1.04 + 0.07 * Math.sin(t * 8) : 0.95 + 0.04 * Math.sin(t * 5), r = (o.r + 14) * f; if (warn) schein(c, o.cx, o.cy, r * 1.5, LICHT[wer], 0.5);
  c.save(); c.lineCap = "round";
  if (o.art === "lift") { schein(c, o.cx, G - 2, 150 * f, warn ? LICHT[wer] : "255,224,122", 0.55, 0.2); for (const [w, col] of [[13, "rgba(30,8,46,.6)"], [6, warn ? `rgb(${LICHT[wer]})` : "#ffe07a"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.ellipse(o.cx, G - 2, 122 * f, 19 * f, 0, 0, TAU); c.stroke(); } }   // Lichtring am Boden: ragt neben jeder Figur heraus
  for (const [w, col] of [[17, "rgba(30,8,46,.78)"], [9, warn ? `rgb(${LICHT[wer]})` : "#ffe07a"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    if (warn) for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + t * 0.7; if (o.art === "bogen" && Math.sin(q + 0.31) < -0.35) continue; c.moveTo(o.cx + Math.cos(q) * r, o.cy + Math.sin(q) * r); c.arc(o.cx, o.cy, r, q, q + 0.62); }
    else for (const m of [0, Math.PI]) { const h = o.art === "lift" ? 0.95 : 0.8; c.moveTo(o.cx + Math.cos(m - h) * r, o.cy + Math.sin(m - h) * r); c.arc(o.cx, o.cy, r, m - h, m + h); }
    c.stroke(); }
  c.restore();
}
/** Hier lässt er los: gestrichelter Ring mit Pfeil */
function zielring(c, x, y, t, hoch) {
  const dy = Math.sin(t * 5) * 3; c.save(); c.translate(x, y); c.lineCap = c.lineJoin = "round";
  for (const [w, col] of [[13, "rgba(30,8,46,.75)"], [6.5, "#ffe07a"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU - t * 0.5; c.moveTo(Math.cos(q) * 34, Math.sin(q) * 34); c.arc(0, 0, 34, q, q + 0.62); } c.stroke(); }
  c.translate(0, dy); if (hoch) c.scale(1, -1); shape(c, poly([[-7, -17], [7, -17], [7, 0], [17, 0], [0, 18], [-17, 0], [-7, 0]]), "#ffe07a", INK, 4.5); c.restore();
}
/** Lichtschweif zum Bild */
function schweif(c, B, p, l, rgb) {
  const hx = mx(B.d), hy = B.y + B.dy, a = Math.sin(clamp(l.k, 0, 1) * Math.PI) * 0.5, dx = p.x - hx, dy = p.y - hy, n = Math.hypot(dx, dy) || 1; if (n < 20 || a <= 0.02) return;
  const w = 58 * p.k, nx = -dy / n * w, ny = dx / n * w; c.fillStyle = `rgba(${rgb},${a})`; c.beginPath(); c.moveTo(p.x + nx, p.y + ny); c.quadraticCurveTo((p.x + hx) / 2 + nx * 0.6, (p.y + hy) / 2 + ny * 0.2, hx, hy); c.quadraticCurveTo((p.x + hx) / 2 - nx * 0.2, (p.y + hy) / 2 - ny * 0.6, p.x - nx, p.y - ny); c.fill();
}
/** Tempostriche hinter dem Träger */
function striche(c, p, o, b, l) {
  const q = bahn(o, l.k, b.gd, b.gx, b.gy), v = Math.hypot(q.vx, q.vy), a = clamp((v - 130) / 260, 0, 0.9); if (a <= 0) return;
  const d = Math.sign(o.art === "post" ? b.gd : q.vx) || 0; c.save(); c.globalAlpha *= a; c.lineCap = "round"; c.strokeStyle = "#f4fff9"; c.lineWidth = 6; c.beginPath();
  if (o.art === "lift") for (const x of [-46, 0, 46]) { c.moveTo(p.x + x, p.y + 74); c.lineTo(p.x + x, p.y + 104 + 14 * (x ? 0 : 1)); }
  else for (const [y, n] of [[-46, 34], [-4, 56], [38, 40]]) { c.moveTo(p.x - d * 104 * p.k, p.y + y); c.lineTo(p.x - d * (104 * p.k + n), p.y + y); }
  c.stroke(); c.restore();
}
/** Abgeklatscht: Sternenpuff dort, wo er den Ball verlor */
function puff(c, b, l, o, rgb) { if (b.gi !== nummer(o)) return; const p = bahn(o, l.von.k, b.gd, b.gx, b.gy), k = l.t / 0.45; c.save(); c.globalAlpha = 1 - k; for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + 0.4, r = 26 + 62 * smooth(k); shape(c, star(p.x + Math.cos(q) * r, p.y + Math.sin(q) * r, 13, 6, 5, q), i % 2 ? "#fff3b0" : `rgb(${rgb})`, INK, 4); } c.restore(); }

// Laken um (0,0), etwa 160 breit und 175 hoch; t: Saum weht (Ebene: fest)
const laken = (t, weh) => q => {
  q.moveTo(-78 + weh, 66); q.quadraticCurveTo(-68, 30, -66, -14); q.bezierCurveTo(-66, -68, -38, -94, 0, -94); q.bezierCurveTo(38, -94, 66, -68, 66, -14); q.quadraticCurveTo(68, 30, 78 + weh, 66);
  for (let i = 0; i < 4; i++) { const a = 78 - i * 39, e = a - 39, y = 72 + Math.sin(t * 3.4 + i * 1.6) * 4; q.quadraticCurveTo((a + e) / 2 + 10 + weh, y + 22, (a + e) / 2 + weh, y + 6); q.quadraticCurveTo((a + e) / 2 - 12 + weh, y - 12, e + weh, i === 3 ? 66 : y - 2); }
  q.closePath();
};
function leib(c, wer, t, weh, rand) {
  const [a, m, z, sch] = LAKEN[wer], p = laken(t, weh); c.lineJoin = "round";
  if (rand) { c.lineWidth = 17; c.strokeStyle = "#f6fffb"; c.beginPath(); p(c); c.stroke(); }
  shape(c, p, lin(c, -94, 84, [[0, a], [0.45, m], [1, z]]), null);
  inside(c, p, () => {
    if (wer === "otto") { c.fillStyle = "rgba(40,90,210,.45)"; for (let x = -84; x < 90; x += 30) c.fillRect(x, 26, 12, 70); }
    if (wer === "lotta") { c.fillStyle = "rgba(255,255,255,.75)"; for (const [x, y] of [[-46, 34], [-14, 48], [20, 36], [50, 50], [-58, 64], [2, 72], [36, 70]]) { c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); } }
    if (wer === "graf") { c.fillStyle = "#8a55d6"; c.fillRect(-100, 48, 200, 15); c.fillStyle = GOLD; for (let x = -72; x < 90; x += 24) { c.beginPath(); c.arc(x, 55.5, 4, 0, TAU); c.fill(); } }
    if (wer === "mimi" || wer === "momo") { c.fillStyle = "rgba(255,255,255,.7)"; for (const [x, y] of [[-40, 44], [0, 56], [40, 44]]) { c.beginPath(); star(x, y, 12, 5)(c); c.fill(); } }
    c.fillStyle = `rgba(${sch},.28)`; c.beginPath(); c.moveTo(90, -80); c.quadraticCurveTo(36, 0, 56, 100); c.lineTo(110, 100); c.fill();
    c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(-44, -56, 8, 20, 0.6, 0, TAU); c.fill();
    c.strokeStyle = `rgba(${sch},.45)`; c.lineWidth = 4; for (const x of [-34, 4, 36]) { c.beginPath(); c.moveTo(x, 42); c.quadraticCurveTo(x - 3, 60, x + weh * 0.5, 84); c.stroke(); }
  });
  c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); p(c); c.stroke();
}
/** Ganzer Geist. o: sx, sy Blick -1..1, mood, arme, weh; lebt: Saum weht; rand: heller Rand; zart: durchscheinend; wo: Ball vor dem Bauch */
function geist(c, wer, o) {
  const t = o.t, A = o.arme, m = LAKEN[wer][1];
  const arm = (d, hx, hy, w = 30, x0 = d * 50, y0 = 4) => { for (const [lw, col] of [[w + 9, INK], [w, m]]) { c.lineWidth = lw; c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(d * 78, (y0 + hy) / 2 + 8, hx, hy); c.stroke(); } };
  if (A === "greift") for (const d of [-1, 1]) arm(d, d * 96, 14 + Math.sin(t * 6 + d) * 8);
  if (A === "winkt") { arm(1, 94, -46 + Math.sin(t * 7) * 12); arm(-1, -86, 24); }
  if (A === "hoch") for (const d of [-1, 1]) arm(d, d * 88, -62 + Math.sin(t * 8 + d) * 9);
  if (A === "hebt") for (const d of [-1, 1]) arm(d, d * 42, -104, 24);
  if (A === "nase") for (const d of [-1, 1]) arm(d, d * 84, -40 + Math.sin(t * 9 + d * 2) * 9, 26);
  c.save(); if (o.zart) c.globalAlpha *= 0.8;
  if (o.lebt) leib(c, wer, t, o.weh || 0, o.rand); else blit(c, layer("spuk-laken-" + wer, -84, -100, 84, 100, b => leib(b, wer, 0.4, 0, false), wer === "graf" ? 1.45 : wer === "lotta" || wer === "otto" ? 0.9 : 0.6));
  c.restore();
  if (o.wo && A === "haelt") { c.fillStyle = "rgba(24,30,70,.62)"; c.beginPath(); c.arc(o.wo.x, o.wo.y, 35, 0, TAU); c.fill(); }   // dunkler Griff: der weiße Ball steht frei davor
  const los = o.wo && A !== "haelt" && Math.abs(o.wo.x) < 130 && o.wo.y > -140 && o.wo.y < 130;
  gesicht(c, 0, -30, o);
  schmuck(c, wer, o);
  // ohne Griff bleibt die dunkle Stelle als Schatten auf dem Laken, bis der Ball die Fläche verlassen hat
  if (los) inside(c, laken(t, o.weh || 0), () => { const r = 36 / (o.zart ? 0.8 : 1); schein(c, o.wo.x, o.wo.y, r * 2, "24,30,70", 0.7); c.fillStyle = "rgba(24,30,70,.55)"; c.beginPath(); c.arc(o.wo.x, o.wo.y, r, 0, TAU); c.fill(); });
  if (o.wo && A === "haelt") for (const d of [-1, 1]) shape(c, ell(o.wo.x + d * 35, o.wo.y + 7, 13, 18, d * 0.35), LAKEN[wer][0], INK, 5);
}
const pupille = (c, x, y) => { shape(c, ell(x, y, 10, 12), INK, null); shape(c, ell(x - 3, y - 5, 3.6), "#fff", null); };
/** Augen je Zuschauer: Höhe und Größe des Gesichts (wie in geist und TIER) */
const AUGEN = { mops: [-20, 0.95], eule: [-18, 1.1] };
/** Blinzelt ein ruhendes Bild gerade? */
const blinzelt = (t, ph) => Math.sin(t * 0.9 + ph) > 0.985;
/** Große Cartoon-Augen, Wangen, Mund. Stimmungen: ruhe, lauer, trag, muehe, jubel, kicher, staunt, schmoll, frech */
function gesicht(c, x, y, o) {
  const m = o.mood, k = o.k || 1, blink = m === "ruhe" && !o.starr && blinzelt(o.t, o.ph || 0), bogen = m === "kicher" || m === "jubel" || blink;
  c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = "round"; c.strokeStyle = INK;
  c.fillStyle = m === "schmoll" ? "rgba(255,90,130,.7)" : "rgba(255,110,150,.55)"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 45, 22, m === "schmoll" ? 14 : 11, m === "schmoll" ? 10 : 7, 0, 0, TAU); c.fill(); }
  const sx = clamp(o.sx || 0, -1, 1) * 9, sy = clamp(o.sy || 0, -1, 1) * 10;
  for (const d of [-1, 1]) {
    if (bogen || (m === "frech" && d < 0) || m === "muehe") {
      c.lineWidth = 6; c.beginPath(); if (blink) { c.moveTo(d * 22 - 14, 0); c.lineTo(d * 22 + 14, 0); } else if (m === "muehe") { c.moveTo(d * 34, -11); c.lineTo(d * 12, 0); c.lineTo(d * 34, 11); } else c.arc(d * 23, 6, 14, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); continue;
    }
    const gr = m === "staunt" ? 1.12 : 1; shape(c, ell(d * 22, 0, 20 * gr, 23 * gr), "#ffffff", INK, 5);
    if (!o.starr) pupille(c, d * 22 + sx, sy);
    if (m === "schmoll") { c.fillStyle = o.lid || "#b9d8e0"; c.beginPath(); c.ellipse(d * 22, 0, 19, 22, 0, Math.PI * 1.0, TAU); c.fill(); c.lineWidth = 6; c.beginPath(); c.moveTo(d * 44, -8); c.lineTo(d * 3, 2); c.stroke(); }
  }
  c.lineWidth = 5;
  if (o.schnuller) { /* Schnabel oder Schnuller sitzt davor */ }
  else if (m === "staunt") shape(c, ell(0, 38, 8, 9), "#7a2350", INK, 5);
  else if (m === "schmoll") { c.beginPath(); c.moveTo(-14, 44); c.quadraticCurveTo(0, 31, 14, 44); c.stroke(); }
  else if (m === "muehe") { c.beginPath(); c.moveTo(-15, 38); c.quadraticCurveTo(-8, 31, 0, 38); c.quadraticCurveTo(8, 45, 15, 38); c.stroke(); }
  else if (m === "trag" || m === "jubel" || m === "kicher") { shape(c, q => { q.moveTo(-20, 29); q.quadraticCurveTo(0, 34, 20, 29); q.quadraticCurveTo(17, 54, 0, 54); q.quadraticCurveTo(-17, 54, -20, 29); q.closePath(); }, "#7a2350", INK, 5); c.fillStyle = "#ff7f9f"; c.beginPath(); c.ellipse(0, 48, 9, 4.5, 0, 0, TAU); c.fill(); }
  else { c.beginPath(); c.moveTo(-15, 32); c.quadraticCurveTo(0, 45, 15, 32); c.stroke(); if (m === "lauer" || m === "frech") { const e = m === "frech" ? 1.35 : 1; shape(c, q => { q.moveTo(1, 39); q.quadraticCurveTo(3, 39 + 15 * e, 11, 38 + 14 * e); q.quadraticCurveTo(19, 38 + 9 * e, 13, 35); q.closePath(); }, "#ff7f9f", INK, 4); } }
  c.restore();
}
/** Kopfbedeckung und Eigenheiten. hut: hüpft (> 0) oder rutscht ins Gesicht (< 0) */
function schmuck(c, wer, o) {
  const hut = o.hut || 0;
  if (wer === "graf") {
    c.save(); c.translate(0, -84 - hut * 120); c.rotate(hut * 0.5 - 0.06); c.scale(0.92, 0.86);
    shape(c, poly([[-40, 4], [-48, -44], [-22, -22], [0, -56], [22, -22], [48, -44], [40, 4]]), lin(c, -56, 4, [[0, "#ffe884"], [1, "#f0a52c"]]), INK, 5.5); shape(c, box(-43, -4, 86, 15, 6), "#ffcf4a", INK, 5);
    for (const [x, y, col] of [[-48, -46, "#ff5b7f"], [0, -58, "#7c5cff"], [48, -46, "#ff5b7f"]]) shape(c, ell(x, y, 8), col, INK, 4); c.restore();
    const w = Math.sin(o.t * 5) * (o.mood === "ruhe" ? 0.02 : 0.1);
    for (const d of [-1, 1]) { c.save(); c.translate(0, -3); c.rotate(d * w); shape(c, q => { q.moveTo(0, -2); q.quadraticCurveTo(d * 18, -13, d * 34, 0); q.quadraticCurveTo(d * 46, 8, d * 52, -8); q.quadraticCurveTo(d * 58, 12, d * 38, 15); q.quadraticCurveTo(d * 16, 17, 0, 6); q.closePath(); }, "#7443b8", INK, 4.5); c.restore(); }
    c.lineWidth = 5; c.strokeStyle = GOLD; c.beginPath(); c.arc(22, -30, 27, 0, TAU); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(48, -22); c.quadraticCurveTo(66, 6, 58, 34); c.stroke();
  } else if (wer === "lotta") {
    c.save(); c.translate(0, -90 - hut * 90); c.rotate(hut * 0.8); for (const d of [-1, 1]) shape(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(d * 24, -34, d * 44, -20); q.quadraticCurveTo(d * 50, 6, d * 40, 18); q.quadraticCurveTo(d * 20, 20, 0, 0); q.closePath(); }, "#ff3f7f", INK, 5); shape(c, ell(0, 0, 11), "#ffd0de", INK, 5); c.restore();
  } else if (wer === "otto") {
    c.save(); c.translate(0, -84 - hut * 100); c.rotate(-0.12 + hut); shape(c, box(-30, -46, 60, 48, 9), "#2f56d8", INK, 5); c.fillStyle = GOLD; c.fillRect(-27, -14, 54, 10); shape(c, box(-48, -5, 96, 13, 6), "#2f56d8", INK, 5); c.restore();
  } else {
    const col = wer === "mimi" ? "#ff7a3a" : "#7a5cf5", z = Math.sin(o.t * 3) * 6;
    c.save(); c.translate(0, -hut * 70); shape(c, q => { q.moveTo(-50, -62); q.quadraticCurveTo(-30, -118, 30, -116); q.quadraticCurveTo(76, -108, 78, -56 + z); q.quadraticCurveTo(56, -84, 50, -62); q.quadraticCurveTo(0, -84, -50, -62); q.closePath(); }, col, INK, 5.5); shape(c, box(-56, -74, 112, 19, 9), "#fff6df", INK, 5); shape(c, ell(78, -50 + z, 11), "#fff6df", INK, 5); c.restore();
    if (o.schnuller) { shape(c, ell(0, 8, 17, 12), col, INK, 5); shape(c, ell(0, 10, 7), "#fff6df", INK, 4); }
  }
}

// ---------- Porträts ----------
/** Ein Bild: Leinwand, Bewohner (oder leerer Umriss), Rahmen. Beim Tor jubelt die Seite des Schützen, die andere schmollt */
function bild(c, b, i, obs, X, duck) {
  const { t, el, ball, g, gi, calm, hoch } = X, oi = obs.findIndex(o => o.t === "geist" && zuhause(o) === i), l = oi >= 0 ? lage(obs[oi], oi, ball, el) : { was: "heim", k: 0 };
  const warn = l.was === "warn", daheim = l.was === "heim" || warn, jub = g < JUBEL, x = mx(b.d), graf = i === 0;
  const froh = jub && (graf || (b.d < 0 ? 0 : 1) === gi), mault = jub && !froh, tk = smooth((g - 0.45) / 0.35) * smooth((JUBEL - g) / 0.35);
  const wackel = calm ? 0 : warn ? Math.sin(t * 15) * 0.045 * smooth(l.k * 3) : !daheim ? Math.sin(t * 2.4) * 0.03 : froh ? Math.sin(g * 8 + i) * (graf ? 0.05 : 0.085) * Math.exp(-g * 0.7) : 0;
  const bx = ball ? ball.x : M, by = ball ? ball.y : 400, sx = clamp((bx - x) / 420, -1, 1), sy = clamp((by - b.y - b.dy) / 300, -1, 1);
  // Ruhendes Bild: Leinwand, Bewohner und Rahmen als eine Ebene, nur die Pupillen leben (der Graf auf Stufe „Hoch“ ganz)
  if (l.was === "heim" && !jub && !duck && !(graf && hoch) && !blinzelt(t + i, i * 2)) {
    blit(c, layer("spuk-still" + i + (b.v || ""), -b.w / 2 - 48, -b.h / 2 - 74, b.w / 2 + 48, b.h / 2 + 52, q => stillleben(q, b)), x, b.y);
    const [ay, ak] = AUGEN[b.wer] || [-30, 1]; c.save(); c.translate(x, b.y + b.dy); c.scale(b.k, b.k); c.translate(0, ay); c.scale(ak, ak); for (const d of [-1, 1]) pupille(c, d * 22 + sx * 9, Math.min(sy, graf ? 0.3 : 1) * 10); c.restore();
    return;
  }
  c.save(); c.translate(x, b.y - b.h / 2); c.rotate(wackel); c.translate(0, b.h / 2 - (froh && !calm && !graf ? Math.abs(Math.sin(g * 6)) * 12 * tk : 0) + mault * 5 * tk);
  blit(c, layer("spuk-tuch" + i + (b.v || ""), -b.w / 2 - 4, -b.h / 2 - 4, b.w / 2 + 4, b.h / 2 + 4, q => leinwand(q, b)));
  const mood = jub ? (g < 0.45 ? "staunt" : froh ? "jubel" : "schmoll") : warn ? "lauer" : "ruhe", atm = Math.sin(t * 1.7 + i) * 1.6;
  const hut = !jub ? 0 : mault ? -0.13 * tk : calm ? 0 : Math.abs(Math.sin(g * 5)) * 0.3 * Math.exp(-g * 0.45);
  const lehn = warn ? back(l.k * 1.6) : froh && i < 5 ? tk : 0;    // Kopf und Hände kommen aus dem Rahmen
  const oo = { t: t + i, sx: mault ? (b.d < 0 ? -1 : 1) : sx, sy: mault ? 0.5 : sy, mood, hut, ph: i * 2, schnuller: (b.wer === "mimi" || b.wer === "momo") && !jub, arme: froh && g > 0.45 ? "hoch" : "", lid: i < 5 ? LAKEN[b.wer][1] : null };
  const male = () => { if (i < 5) geist(c, b.wer, oo); else TIER[b.wer](c, oo); };
  if (daheim) {
    c.save(); c.beginPath(); loch(b)(c); c.clip(); if (warn || froh) schein(c, 0, 0, b.w * 0.9, warn && !graf ? LICHT[b.wer] : graf ? "255,190,110" : TEAMRGB[gi], 0.8 * lehn);
    if (lehn < 0.02) { c.save(); 
      if (duck > 0.5) { lugt(c, b, oo, smooth(duck * 2 - 1), atm); c.restore(); }
      else { c.translate(mault ? Math.sin(g * 2) * 3 : 0, b.dy + atm + smooth(duck * 2) * 250); c.scale(b.k, b.k); male(); c.restore(); }
    }
    const dunkel = schleier(b) * (1 - Math.max(lehn, froh ? tk : 0)) + (mault ? 0.12 * tk : 0); if (dunkel > 0.02) { c.fillStyle = `rgba(28,14,74,${dunkel})`; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); }
    c.restore();
  } else {
    if (graf) { c.save(); c.globalAlpha = 0.34; c.fillStyle = "#150a35"; c.beginPath(); loch(b)(c); c.fill(); c.restore(); }   // Licht aus: er ist draußen
    blit(c, layer("spuk-umriss" + i + (b.v || ""), -b.w / 2, -b.h / 2, b.w / 2, b.h / 2, q => umriss(q, b)));
  }
  if (graf && daheim && hoch) schein(c, 0, -20, 330, "255,190,110", 0.16 + 0.03 * Math.sin(t * 1.4));
  blit(c, layer("spuk-rahmen" + i, -b.w / 2 - 48, -b.h / 2 - 74, b.w / 2 + 48, b.h / 2 + 52, q => rahmen(q, b)));
  if (daheim && lehn >= 0.02) {
    const y = b.h / 2 + 4, k = b.k * 0.9, sw = froh && !calm ? Math.sin(g * 5) * 0.09 * tk : 0, vor = 1 + (froh ? 0.13 : 0.1) * lehn;
    c.save(); c.beginPath(); c.rect(-b.w * 1.2, -b.h * 1.4, b.w * 2.4, b.h * 1.4 + b.h / 2 - 3); c.clip(); c.translate(sx * 6 + sw * 140, b.dy + lehn * (froh && !b.v ? 14 : froh ? -10 : -4)); c.rotate(sw); c.scale(b.k * vor, b.k * vor); male(); c.restore();
    if (warn) {
      for (const d of [-1, 1]) shape(c, box(d * b.w * 0.31 - 19 * k, y - 16 * k - lehn * 5, 38 * k, 40 * k, 17 * k), LAKEN[b.wer][0], INK, 5);
      c.lineCap = "round"; for (const [w, col] of [[14, L], [7, "#ffe07a"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (const d of [-1, 1]) for (const j of [0, 1]) { const r = 40 + j * 19, m = d > 0 ? 0 : Math.PI, X0 = d * (b.w / 2 + (graf ? 14 : -2)); c.moveTo(X0 + Math.cos(m - 0.45) * r, Math.sin(m - 0.45) * r - 40); c.arc(X0, -40, r, m - 0.45, m + 0.45); } c.stroke(); }
    }
    if (froh && b.laut !== 0.5) fahne(c, b.w / 2 - 4, b.h * (b.v ? 0.42 : 0.3), 0.5 + b.k * 0.42, back(tk), calm ? 1 : t, TEAM[gi]);
  }
  c.restore();
}
/** Thronlehne: Umriss oben, um die Bildmitte */
const lehne = q => { q.moveTo(-100, 190); q.lineTo(-100, -34); q.quadraticCurveTo(-100, -84, -54, -86); q.quadraticCurveTo(0, -128, 54, -86); q.quadraticCurveTo(100, -84, 100, -34); q.lineTo(100, 190); q.closePath(); };
/** Der Graf hinter seinem Thron: Augen und Hände über der Lehne, der Rest ist verdeckt. e 0..1 taucht auf */
function lugt(c, b, o, e, atm) {
  const [sx, sy, y] = b.thron || THRON, k = b.k * 0.55 + (b.v ? 0.05 : 0), oben = y - 107 * sy;
  c.save(); c.beginPath(); c.rect(-b.w, -b.h, b.w * 2, b.h * 2); c.save(); c.translate(0, y); c.scale(sx, sy); lehne(c); c.restore(); c.clip("evenodd");
  c.translate(0, oben + 15 * k + atm + (1 - e) * 130); c.scale(k, k); geist(c, b.wer, { ...o, sy: 1, hut: -0.05 }); c.restore();
  if (e > 0.6) for (const d of [-1, 1]) shape(c, box(d * 74 * k * 1.2 - 12, oben + 12 + (1 - e) * 30, 24, 25, 11), LAKEN[b.wer][0], INK, 5);
}
/** Ein ruhendes Bild ohne Pupillen */
function stillleben(q, b) {
  const o = { t: 0.4, mood: "ruhe", starr: true, lebt: true, schnuller: b.wer === "mimi" || b.wer === "momo" };
  leinwand(q, b);
  inside(q, loch(b), () => { q.save(); q.translate(0, b.dy); q.scale(b.k, b.k); (TIER[b.wer] || ((c, e) => geist(c, b.wer, e)))(q, o); q.restore(); q.fillStyle = `rgba(28,14,74,${schleier(b)})`; q.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); });
  rahmen(q, b);
}
function fahne(c, x, y, k, e, t, col) { if (e <= 0) return; c.save(); c.translate(x, y); c.scale(k * e, k * e); c.rotate(0.25 + Math.sin(t * 7) * 0.14); shape(c, box(-4, -118, 8, 124, 4), "#ffe3a0", INK, 4); const f = Math.sin(t * 8) * 5; shape(c, q => { q.moveTo(4, -114); q.quadraticCurveTo(34, -124 + f, 72, -108); q.lineTo(60, -88 + f); q.lineTo(72, -64); q.quadraticCurveTo(34, -76 - f, 4, -64); q.closePath(); }, col, INK, 4.5); shape(c, star(32, -91, 14, 6), "#fff", null); c.restore(); }
function leinwand(b, B) {
  const [w, h] = [B.w, B.h], col = { graf: ["#2f9a80", "#0d3f46"], lotta: ["#9a4f9c", "#4d2468"], otto: ["#4a63b8", "#232f74"], mimi: ["#9a667f", "#573466"], momo: ["#6a5eb4", "#3d327e"], mops: ["#5c949a", "#33566e"], eule: ["#a56f80", "#5d3b69"] }[B.wer];
  inside(b, loch(B), () => {
    const g = b.createRadialGradient(-w * 0.1, -h * 0.1, 10, 0, 0, h * 0.75); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); b.fillStyle = g; b.fillRect(-w, -h, w * 2, h * 2);
    if (B.wer === "graf") { // Thron: bleibt allein zurück
      const T = "#34102e"; const [tx, ty, off] = B.thron || THRON; b.save(); b.translate(0, off); b.scale(tx, ty);
      shape(b, lehne, lin(b, -140, 160, [[0, "#c23a66"], [1, "#7e234f"]]), T, 6);
      b.fillStyle = "rgba(255,180,195,.28)"; for (const [x, y] of [[-50, -50], [0, -50], [50, -50], [-25, -8], [25, -8], [-60, 30], [0, 34], [60, 30], [-30, 76], [30, 76]]) { b.beginPath(); b.arc(x, y, 6, 0, TAU); b.fill(); }
      for (const d of [-1, 1]) { shape(b, ell(d * 100, -44, 14), GOLD, T, 5); shape(b, box(d * 106 - 17, 62, 34, 130, 12), "#c9862c", T, 5); } b.restore();
    }
    b.fillStyle = lin(b, -h / 2, -h / 2 + 34, [[0, "rgba(16,4,44,.5)"], [1, "rgba(16,4,44,0)"]]); b.fillRect(-w, -h / 2, w * 2, 34); b.fillStyle = "rgba(16,4,44,.28)"; b.fillRect(-w / 2, -h / 2, 10, h);
  });
}
/** Heller Umriss im Staub: hier sitzt sonst jemand */
function umriss(b, B) {
  inside(b, loch(B), () => { b.translate(0, B.dy); b.scale(B.k, B.k); b.setLineDash([15, 14]); b.lineCap = "round"; b.lineWidth = B.laut === 1 ? 6 : 8; b.strokeStyle = "rgba(255,255,255,.9)"; b.fillStyle = "rgba(255,255,255,.15)"; b.beginPath(); b.moveTo(-78, 100); b.quadraticCurveTo(-68, 30, -66, -14); b.bezierCurveTo(-66, -68, -38, -94, 0, -94); b.bezierCurveTo(38, -94, 66, -68, 66, -14); b.quadraticCurveTo(68, 30, 78, 100); b.fill(); b.stroke(); });
}
function rahmen(b, B) {
  const [w, h] = [B.w, B.h], gross = B.laut === 1, d = gross ? 34 : B.rund ? 15 : 19;
  const F = gross ? ["#ffe884", "#f5ad31", "#b9651c"] : B.laut ? ["#e6b862", "#b98036", "#7a4a26"] : ["#a9854f", "#7f5b3c", "#54363a"], gold = lin(b, -h / 2 - d, h / 2 + d, [[0, F[0]], [0.5, F[1]], [1, F[2]]]);
  const ring = (a, r) => (B.rund ? ell(0, 0, w / 2 + a, h / 2 + a) : box(-w / 2 - a, -h / 2 - a, w + a * 2, h + a * 2, r));
  const hohl = (a, r, col) => { b.beginPath(); ring(a, r)(b); B.rund ? (b.moveTo(w / 2, 0), b.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU)) : b.rect(-w / 2, -h / 2, w, h); b.fillStyle = col; b.fill("evenodd"); };
  for (const q of [1, 0.6, 0.3]) { b.save(); b.translate((gross ? 13 : 9) * q + 2, (gross ? 17 : 13) * q + 3); hohl(d + (1 - q) * 5 - 2, 14, "rgba(12,4,36,.27)"); b.restore(); }   // weicher Schatten an der Wand
  const y = -h / 2 - d; if (gross) { shape(b, q => { q.moveTo(-74, y + 6); q.quadraticCurveTo(-56, y - 22, -26, y - 14); q.quadraticCurveTo(0, y - 42, 26, y - 14); q.quadraticCurveTo(56, y - 22, 74, y + 6); q.closePath(); }, gold, L, 5); shape(b, ell(0, y - 8, 12), "#7de3b9", L, 4.5); } else if (!B.rund) shape(b, q => { q.moveTo(-30, y + 5); q.quadraticCurveTo(0, y - 26, 30, y + 5); q.closePath(); }, gold, L, 4.5);
  hohl(d, 12, gold); b.lineWidth = gross ? 6.5 : 5; b.strokeStyle = L; b.beginPath(); ring(d, 12)(b); b.stroke(); b.beginPath(); loch(B)(b); b.stroke();
  b.lineWidth = 4; b.strokeStyle = `rgba(255,248,200,${gross ? 0.8 : 0.35})`; b.beginPath(); ring(d - 7, 9)(b); b.stroke(); b.lineWidth = 3; b.strokeStyle = "rgba(110,46,20,.6)"; b.beginPath(); ring(gross ? 10 : 6, 8)(b); b.stroke();
  if (!B.rund) for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (w / 2 + d * 0.5), yy = sy * (h / 2 + d * 0.5), unten = gross && sy > 0, r = unten ? 19 : gross ? 25 : 13; shape(b, ell(x, yy, r), unten ? "#99501c" : gold, L, gross ? 5.5 : 4.5); shape(b, star(x, yy, r * 0.62, r * 0.28, 4), unten ? "#e8a03c" : gross ? "#fff3b8" : "#f0d090", null); }
  else for (const a of [0, 1, 2, 3]) shape(b, ell(Math.cos(a * TAU / 4) * (w / 2 + d * 0.5), Math.sin(a * TAU / 4) * (h / 2 + d * 0.5), 8), gold, L, 4);
}
// Nur Zuschauer: Mops und Eule im Sonntagsstaat mit Fliege; Körper als Ebene, Gesicht lebt
const fliege = (c, y, col) => { for (const d of [-1, 1]) shape(c, poly([[0, y], [d * 26, y - 13], [d * 26, y + 13]]), col, INK, 5); shape(c, ell(0, y, 7), col, INK, 4); };
const TIER = {
  mops(c, o) { blit(c, layer("spuk-mops", -84, -80, 84, 110, b => { shape(b, ell(0, 86, 74, 50), "#4b3f8f", INK, 5); for (const d of [-1, 1]) shape(b, poly([[d * 30, -58], [d * 66, -46], [d * 58, -4]]), "#7a5046", INK, 5); shape(b, ell(0, -12, 60, 52), "#f6cf9a", INK, 5.5); shape(b, ell(0, 14, 32, 25), "#8d6050", null); fliege(b, 56, "#ff7a9c"); }, 0.65)); gesicht(c, 0, -20, { ...o, k: 0.95, lid: "#d9a873" }); shape(c, ell(0, 0, 10, 7), INK, null); },
  eule(c, o) { blit(c, layer("spuk-eule", -84, -80, 84, 110, b => { shape(b, ell(0, 86, 66, 50), "#7a4a8c", INK, 5); shape(b, q => { q.moveTo(-56, -66); q.quadraticCurveTo(-28, -48, 0, -54); q.quadraticCurveTo(28, -48, 56, -66); q.quadraticCurveTo(70, 34, 0, 36); q.quadraticCurveTo(-70, 34, -56, -66); q.closePath(); }, "#a486e2", INK, 5.5); for (const d of [-1, 1]) shape(b, ell(d * 24, -16, 29), "#e2d3ff", null); fliege(b, 54, "#ffc84a"); }, 0.65)); gesicht(c, 0, -18, { ...o, schnuller: true, k: 1.1, lid: "#a78bd8" }); shape(c, poly([[-9, 0], [9, 0], [0, o.mood === "jubel" ? 24 : 16]]), GOLD, INK, 4); },
};

// ---------- Saal ----------
function fenster(b, x, d, bogen) {
  const half = 80, y0 = -92, y1 = 206, p = bogen(x, half, y0, y1, 130);
  shape(b, bogen(x, half + 19, y0, y1 + 14, 156), "#6a5ba6", L, 6); shape(b, bogen(x, half + 9, y0, y1 + 4, 142), "#4d3f86", null);
  inside(b, p, () => {
    b.fillStyle = lin(b, -230, y1, [[0, "#0e3c68"], [0.5, "#2a8f99"], [1, "#a4ecc8"]]); b.fillRect(x - 120, -240, 240, 460);
    b.fillStyle = "#e9fff0"; const r = rng(d > 0 ? 11 : 5); for (let i = 0; i < 16; i++) { b.globalAlpha = r(0.4, 1); b.beginPath(); b.arc(x + r(-80, 80), r(-210, 20), r(1.2, 2.8), 0, TAU); b.fill(); } b.globalAlpha = 1;
    if (d < 0) { glow(b, x, 14, 180, "244,255,196", 0.95); b.fillStyle = "#fdffd8"; b.beginPath(); b.arc(x, 14, 62, 0, TAU); b.fill(); b.fillStyle = "rgba(170,205,140,.5)"; for (const [dx, dy, q] of [[-22, -14, 13], [18, 14, 17], [26, -28, 8], [-24, 26, 7]]) { b.beginPath(); b.arc(x + dx, 14 + dy, q, 0, TAU); b.fill(); } }   // Vollmond
    // dunstige Ferne: Berge, Turm im Nebel, Tannen
    b.fillStyle = "rgba(60,150,150,.55)"; b.beginPath(); b.moveTo(x - 100, y1); b.lineTo(x - 100, 116); b.lineTo(x - 52, 74); b.lineTo(x - 6, 118); b.lineTo(x + 44, 82); b.lineTo(x + 100, 124); b.lineTo(x + 100, y1); b.fill();
    if (d > 0) { b.fillStyle = "#3b7f92"; b.fillRect(x - 24, 0, 40, 200); b.fillRect(x + 14, 62, 40, 140); for (const [tx, ty, tw, th] of [[-4, 0, 60, 62], [34, 62, 54, 42]]) { b.beginPath(); b.moveTo(x + tx - tw / 2, ty); b.lineTo(x + tx, ty - th); b.lineTo(x + tx + tw / 2, ty); b.fill(); } b.fillStyle = "#ffe08a"; for (const [wx, wy] of [[-10, 26], [-10, 62], [28, 84]]) { b.beginPath(); box(x + wx, wy, 11, 17, [6, 6, 1, 1])(b); b.fill(); } }
    b.fillStyle = "#22707a"; b.beginPath(); b.moveTo(x - 100, y1); b.lineTo(x - 100, 150); b.quadraticCurveTo(x - 20, 112, x + 100, 158); b.lineTo(x + 100, y1); b.fill();
    b.fillStyle = "rgba(200,255,232,.32)"; for (const [y, h] of [[96, 9], [124, 13]]) { b.beginPath(); b.ellipse(x + d * 14, y, 92, h, 0, 0, TAU); b.fill(); }
  });
  const sp = (w, col) => { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.moveTo(x, -216); b.lineTo(x, y1); b.moveTo(x - half, 92); b.lineTo(x + half, 92); b.moveTo(x - half, y0); b.quadraticCurveTo(x - 10, y0 - 12, x, -150); b.quadraticCurveTo(x + 10, y0 - 12, x + half, y0); b.stroke(); };
  inside(b, p, () => { sp(11, L); sp(4.5, "#6a5ba6"); }); b.lineWidth = 5; b.strokeStyle = L; b.beginPath(); p(b); b.stroke();
  shape(b, box(x - 108, y1 + 2, 216, 18, 5), "#7f70b8", L, 5); b.fillStyle = "rgba(200,255,225,.45)"; b.fillRect(x - 102, y1 + 6, 204, 4);
}
function saeule(b, x) {
  shape(b, box(x - 21, -330, 42, FT + 322, 2), linX(b, x - 21, x + 21, [[0, "#4d3f8c"], [0.35, "#8474c4"], [1, "#43357c"]]), L, 5);
  b.strokeStyle = "rgba(24,12,60,.4)"; b.lineWidth = 3; for (const k of [-7, 8]) { b.beginPath(); b.moveTo(x + k, -170); b.lineTo(x + k, 290); b.stroke(); }
  shape(b, box(x - 32, -196, 64, 18, 5), "#9284d0", L, 5); shape(b, box(x - 27, -180, 54, 12, 4), "#6455a4", L, 4); shape(b, box(x - 30, 294, 60, 18, 4), "#7c6cba", L, 5); shape(b, box(x - 38, 310, 76, 26, 4), "#6455a4", L, 5);
}
const DREI = [[-34, 8], [0, -10], [34, 8]];
function leuchter(b, x, y) {
  for (const [w, col] of [[13, L], [7, GOLD]]) { b.lineWidth = w; b.strokeStyle = col; b.lineCap = "round"; b.beginPath(); b.moveTo(x - 34, y); b.quadraticCurveTo(x - 32, y + 30, x, y + 30); b.quadraticCurveTo(x + 32, y + 30, x + 34, y); b.moveTo(x, y - 14); b.lineTo(x, y + 46); b.stroke(); }
  shape(b, ell(x, y + 34, 13), GOLD, L, 4.5);
  for (const [dx, dy] of DREI) { shape(b, box(x + dx - 7, y + dy - 38, 14, 34, 4), "#fff3d8", L, 4); shape(b, box(x + dx - 13, y + dy - 6, 26, 9, 4), GOLD, L, 4); }
}
/** Kerzenuhr: an = wie viele brennen, von außen zur Mitte hin gezählt (beide Leuchter gespiegelt). Beim Tor brennen alle, weich in Teamfarbe */
function kerzen(c, x, y, t, team, g, an, d, calm) {
  const f = team < 0 ? 0 : smooth(g / 0.6) * smooth((JUBEL - g) / 0.5);
  schein(c, x, y - 34, 170, "255,186,92", (0.16 + an * 0.16) * (1 - f)); if (f) schein(c, x, y - 34, 170, TEAMRGB[team], 0.64 * f);
  for (let n = 0; n < an; n++) {
    const [dx, dy] = DREI[n], X = x - d * dx, Y = y + dy - 38, w = calm ? 0 : Math.sin(t * 5 + n * 2) * 2.4, h = 34 + (calm ? 0 : Math.sin(t * 6.4 + n) * 2.5);
    const fl = k => q => { q.moveTo(X, Y - h * k); q.quadraticCurveTo(X + 11 * k + w, Y - h * 0.3 * k, X + 8 * k, Y - 2); q.quadraticCurveTo(X, Y + 5, X - 8 * k, Y - 2); q.quadraticCurveTo(X - 11 * k + w, Y - h * 0.3 * k, X, Y - h * k); q.closePath(); };
    shape(c, fl(1), "#ff9d2e", L, 4); if (f) { c.globalAlpha = f; shape(c, fl(1), TEAM[team], null); c.globalAlpha = 1; } shape(c, fl(0.52), "#fff3b8", null);
  }
}
/** Raffvorhang oben am Rand: dunkel, ganz vorn */
function vorhang(b, d, R) {
  const x = d < 0 ? Math.min(R.x0, 0) - 10 : Math.max(R.x1, W) + 10, i = d < 0 ? 0 : W;
  const p = c => { c.moveTo(x, R.y0 - 10); c.lineTo(i - d * 300, R.y0 - 10); c.quadraticCurveTo(i - d * 270, -130, i - d * 60, -78); c.quadraticCurveTo(i - d * 22, -62, i - d * 18, 20); c.lineTo(x, 34); c.closePath(); };
  b.save(); b.translate(-d * 16, 20); b.fillStyle = "rgba(8,3,28,.4)"; b.beginPath(); p(b); b.fill(); b.restore();
  shape(b, p, lin(b, R.y0, 30, [[0, "#2c0b34"], [1, "#6d1d50"]]), L, 7); inside(b, p, () => { b.strokeStyle = "rgba(24,2,30,.5)"; b.lineWidth = 13; for (const k of [0, 1, 2, 3]) { b.beginPath(); b.moveTo(i - d * (240 - k * 60), R.y0 - 10); b.quadraticCurveTo(i - d * (170 - k * 50), -140, i + d * 10, -60 - k * 14); b.stroke(); } });
  b.lineWidth = 8; b.strokeStyle = "#c98a34"; b.beginPath(); b.moveTo(i - d * 292, R.y0 - 10); b.quadraticCurveTo(i - d * 263, -138, i - d * 60, -85); b.stroke();
}
/** Vordergrund: dicke Kerzen vor der Kamera, unten in den Ecken (unter der Spielfläche) */
function vorn(b, d, R) {
  const i = d < 0 ? 0 : W, u = 742; glow(b, i - d * 40, 690, 190, "255,150,70", 0.34);
  shape(b, ell(i - d * 40, u, 96, 15), "#8a5a2e", "#1a0a26", 6); shape(b, ell(i - d * 40, u - 4, 80, 9), "#5e3a26", null);
  for (const [dx, y, w] of [[14, 660, 62], [78, 686, 46]]) {
    const x = i - d * dx; shape(b, box(x - w / 2, y, w, u - y, 9), linX(b, x - w / 2, x + w / 2, d < 0 ? [[0, "#5a2347"], [1, "#a8566a"]] : [[0, "#a8566a"], [1, "#5a2347"]]), "#1a0a26", 6);
    b.fillStyle = "#d98a80"; for (const [k, l] of [[-0.3, 16], [0.02, 26], [0.28, 12]]) { b.beginPath(); box(x + w * k - 4, y + 3, 9, l, 5)(b); b.fill(); }
    shape(b, q => { q.moveTo(x, y - w * 0.8); q.quadraticCurveTo(x + w * 0.26, y - w * 0.3, x + w * 0.15, y - 2); q.quadraticCurveTo(x, y + 4, x - w * 0.15, y - 2); q.quadraticCurveTo(x - w * 0.26, y - w * 0.3, x, y - w * 0.8); q.closePath(); }, "#ffb24a", "#1a0a26", 5); shape(b, ell(x, y - w * 0.18, w * 0.08, w * 0.16), "#fff3c0", null);
  }
}
function teppich(b, R, K) {
  const w = R.x1 - R.x0; b.fillStyle = "#8e2350"; b.fillRect(R.x0, FT, w, R.y1 - FT); K.pitch(b, R, "#902450", "#85204b", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  const ys = [334, 352, 374, 401, 434, 474, 522, 580, 650, 734];   // eingewebte Rauten in Perspektive
  for (let i = 0; i < ys.length - 1; i++) for (let k = -5; k < 25; k++) { const u = (k + (i % 2) * 0.5) * W / 20, y0 = ys[i] - 2, y1 = ys[i + 1] + 2, y = (y0 + y1) / 2, q = W / 20 * 0.38; b.beginPath(); b.moveTo(at(u, y0), y0); b.lineTo(at(u + q, y), y); b.lineTo(at(u, y1), y1); b.lineTo(at(u - q, y), y); b.closePath(); b.fillStyle = "rgba(110,10,60,.13)"; b.fill(); b.fillStyle = "rgba(255,190,190,.12)"; const r = 5 + i * 1.4; b.beginPath(); b.ellipse(at(u, y), y, r, r * 0.55, 0, 0, TAU); b.fill(); }
  // eingewebte Krone im Mittelkreis, Ton in Ton
  b.save(); b.translate(M, 600); b.scale(1, 0.52); b.fillStyle = "rgba(255,206,170,.17)"; b.beginPath(); b.moveTo(-62, 50); b.lineTo(-84, -56); b.lineTo(-34, -6); b.lineTo(0, -84); b.lineTo(34, -6); b.lineTo(84, -56); b.lineTo(62, 50); b.closePath(); b.rect(-62, 62, 124, 20); b.fill(); for (const [x, y] of [[-84, -72], [0, -100], [84, -72]]) { b.beginPath(); b.arc(x, y, 11, 0, TAU); b.fill(); } b.restore();
  b.globalCompositeOperation = "lighter";
  // Mondlicht: das Spitzbogenfenster liegt weich auf dem Teppich (viele dünne Lagen statt einer harten Kante)
  for (const d of [-1, 1]) {
    const x0 = mx(d * 296), P = (u, v) => [x0 + u * (0.86 + v * 0.26) - d * v * 84, 380 + v * 180];   // u quer, v 0..1 nach vorn; zwischen Strafraum und Mittelkreis
    for (let k = 0; k < 9; k++) for (const m of [-1, 1]) for (const [v0, v1] of [[0, 0.42], [0.5, 1]]) {
      const q = 9 - k * 2.2, g = q / 190, a = m < 0 ? -78 - q : 7 - q, e = m < 0 ? -7 + q : 78 + q, spitz = v1 === 1; b.fillStyle = "rgba(150,200,145,.034)"; b.beginPath(); b.moveTo(...P(a, v0 - g)); b.lineTo(...P(e, v0 - g));
      if (!spitz) { b.lineTo(...P(e, v1 + g)); b.lineTo(...P(a, v1 + g)); } else if (m < 0) { b.lineTo(...P(e, 1.02 + g)); b.quadraticCurveTo(...P(a * 0.75, 0.92 + g), ...P(a, v0 + 0.06)); } else { b.quadraticCurveTo(...P(e * 0.75, 0.92 + g), ...P(a, 1.02 + g)); }
      b.closePath(); b.fill();
    }
  }
  glow(b, M, 590, 820, "255,90,90", 0.17, 0.3); glow(b, M, 350, 420, "255,160,80", 0.26, 0.24); b.restore();
  b.fillStyle = lin(b, FT, FT + 80, [[0, "rgba(40,4,50,.55)"], [1, "rgba(40,4,50,0)"]]); b.fillRect(R.x0, FT, w, 80);
  K.fieldLines(b, "rgba(255,226,150,.92)", R);
  // Goldborte hinten
  b.fillStyle = "#d8963a"; b.fillRect(R.x0, FT - 2, w, 9); b.fillStyle = "#8a4a1e"; for (let x = R.x0; x < R.x1; x += 18) b.fillRect(x, FT, 6, 5); b.strokeStyle = L; b.lineWidth = 3; b.beginPath(); b.moveTo(R.x0, FT + 8); b.lineTo(R.x1, FT + 8); b.moveTo(R.x0, FT - 3); b.lineTo(R.x1, FT - 3); b.stroke();
  K.front(b, R, "", "#2a0c38", "", true);
}
/** Ritterrüstung vor dem Mondfenster: Helm folgt dem Ball. Beim Tor reißt der Ritter der Torseite Fahne und Arme hoch, der andere lässt den Kopf hängen */
function ruestung(c, x, d, X) {
  const { t, ball, g, gi, calm } = X, y = FT + 6, team = d < 0 ? 0 : 1, jub = g < JUBEL, a = jub ? smooth((g - 0.25) / 0.35) * smooth((JUBEL - g) / 0.35) : 0, froh = jub && gi === team ? a : 0, traurig = jub && gi !== team ? a : 0, bx = ball ? ball.x : M;
  const S = ["#4c5795", "#a9b8ea", "#3c4580"], hops = froh && !calm ? Math.abs(Math.sin(g * 6)) * 13 * froh : 0;
  c.save(); c.translate(x, y); shape(c, box(-52, -14, 104, 20, 5), "#432659", L, 5); c.translate(0, -hops);
  const arm = (e, ex, ey, hx, hy) => { c.lineCap = c.lineJoin = "round"; for (const [w, col] of [[27, L], [17, "#7d8cc8"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(e * 42, -138); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke(); } };
  const w2 = calm ? 0 : Math.sin(g * 7) * 6; for (const e of [-1, 1]) arm(e, e * mische(58, 74, froh), mische(-106, -152, froh) + traurig * 6, e * mische(mische(40, 62, froh), 36, traurig), mische(mische(-84, -206, froh), -66, traurig) + w2 * froh);
  if (froh > 0.02) fahne(c, d * 62, -196 + w2, 0.95, froh, calm ? 1 : t, TEAM[team]);
  blit(c, layer("spuk-ritter" + d, -66, -166, 66, -14, b => {
    const m = linX(b, -46, 46, [[0, S[0]], [0.4, S[1]], [1, S[2]]]);
    for (const e of [-1, 1]) { shape(b, box(e * 19 - 14, -72, 28, 52, 8), m, L, 5); shape(b, box(e * 21 - 19, -26, 38, 12, 5), m, L, 5); shape(b, ell(e * 19, -50, 11, 9), "#c3cff2", L, 4); }
    shape(b, q => { q.moveTo(-42, -154); q.lineTo(42, -154); q.quadraticCurveTo(48, -106, 30, -76); q.lineTo(-30, -76); q.quadraticCurveTo(-48, -106, -42, -154); q.closePath(); }, m, L, 5); shape(b, box(-34, -84, 68, 14, 5), "#c98a34", L, 4.5);
    for (const e of [-1, 1]) shape(b, ell(e * 43, -141, 19, 16), m, L, 5);
    shape(b, q => { q.moveTo(-17, -138); q.lineTo(17, -138); q.lineTo(17, -118); q.quadraticCurveTo(14, -104, 0, -97); q.quadraticCurveTo(-14, -104, -17, -118); q.closePath(); }, TEAM[team], L, 4); shape(b, star(0, -120, 9, 4), "#fff", null);
  }));
  // Kopf: folgt dem Ball, sinkt beim Verlierer auf die Brust
  c.translate(d * -10 * traurig, -160 + 15 * traurig); c.rotate(clamp((bx - x) / 700, -1, 1) * 0.16 * (1 - a) + (calm ? 0 : Math.sin(t * 1.3) * 0.015) - d * 0.42 * traurig);
  const fed = Math.sin(t * 2) * 3; shape(c, q => { const s = 34 * traurig; q.moveTo(0, -50); q.quadraticCurveTo(-d * 6, -92 + s, d * 34, -86 + fed + s); q.quadraticCurveTo(d * 62, -76 + s * 1.6, d * 58, -38 + fed + s * 1.4); q.quadraticCurveTo(d * 38, -56 + s, d * 12, -42); q.closePath(); }, TEAM[team], L, 4.5);
  blit(c, layer("spuk-helm", -50, -62, 50, 14, b => { shape(b, q => { q.moveTo(-36, 6); q.lineTo(-38, -20); q.quadraticCurveTo(-36, -54, 0, -56); q.quadraticCurveTo(36, -54, 38, -20); q.lineTo(36, 6); q.closePath(); }, linX(b, -38, 38, [[0, S[0]], [0.4, S[1]], [1, S[2]]]), L, 5); shape(b, box(-27, -34, 54, 32, 10), "#1f1645", L, 4); }));
  if (froh > 0.05) { // Maus im Helm jubelt mit
    const k = (1 - clamp(froh, 0, 1)) * 22; inside(c, box(-60, -80, 120, 77, 4), () => { for (const e of [-1, 1]) shape(c, ell(e * 17, -30 + k, 9), "#ffb3c4", L, 3.5); shape(c, ell(0, -14 + k, 20, 17), "#c9b6e8", L, 4); c.lineWidth = 3.5; c.strokeStyle = L; for (const e of [-1, 1]) { c.beginPath(); c.arc(e * 8, -17 + k, 5, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); } shape(c, ell(0, -9 + k, 4.5, 4), "#ff7f9f", L, 2.5); });
  }
  c.save(); c.translate(0, -30); c.scale(1, 1 - froh * 0.62); c.translate(0, -froh * 26); shape(c, q => { q.moveTo(-35, -8); q.lineTo(35, -8); q.lineTo(31, 24); q.quadraticCurveTo(0, 38, -31, 24); q.closePath(); }, "#8f9ed6", L, 4.5); c.fillStyle = L; c.beginPath(); box(-25, 0, 50, 7, 3)(c); c.fill(); if (froh < 0.4) for (const e of [-14, -5, 5, 14]) c.fillRect(e - 1.5, 14, 4, 10); c.restore();
  c.restore();
}
function truhe(c, x, w, h) {
  c.fillStyle = "rgba(60,4,36,.4)"; c.beginPath(); c.ellipse(x, G + 4, w * 0.56, 10, 0, 0, TAU); c.fill();
  blit(c, layer("spuk-truhe", -w / 2 - 6, -h - 6, w / 2 + 6, 8, b => {
    shape(b, box(-w / 2, -h, w, h + 3, 8), lin(b, -h, 0, [[0, "#a8653f"], [1, "#5f2f38"]]), INK, 5); b.fillStyle = "rgba(60,20,40,.35)"; for (const k of [0.62, 0.82]) b.fillRect(-w / 2 + 5, -h + h * k, w - 10, 3);
    shape(b, box(-w / 2, -h, w, 24, 8), "#d08a50", INK, 5); b.fillStyle = "rgba(255,240,190,.7)"; b.fillRect(-w / 2 + 9, -h + 5, w - 18, 4);
    for (const d of [-1, 1]) shape(b, box(d * (w / 2 - 25) - 9, -h, 18, h + 3, 3), GOLD, INK, 4); shape(b, box(-16, -h + 14, 32, 30, 7), GOLD, INK, 4.5); b.fillStyle = INK; b.beginPath(); b.arc(0, -h + 26, 5, 0, TAU); b.fill(); b.fillRect(-2, -h + 27, 4, 10);
  }), x, G);
}
function fledermaus(c, x, y, k, t) { const f = Math.sin(t * 7) * 9; c.save(); c.translate(x, y); c.scale(k, k); shape(c, q => { q.moveTo(0, -4); q.quadraticCurveTo(-16, -20 - f, -36, -8 - f); q.quadraticCurveTo(-28, 0, -26, 8); q.quadraticCurveTo(-12, 0, 0, 10); q.quadraticCurveTo(12, 0, 26, 8); q.quadraticCurveTo(28, 0, 36, -8 - f); q.quadraticCurveTo(16, -20 - f, 0, -4); q.closePath(); }, "#2a1c5c", null); shape(c, ell(0, 0, 12), "#3b2a7a", null); c.fillStyle = "#fff"; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 4.5, -2, 3, 0, TAU); c.fill(); } c.restore(); }
/** Konfetti hinter Bildern und Rittern: große, gedrehte Schnipsel, die neben den Rahmen hochschießen */
function konfetti(c, g, i) {
  const r = rng(17), wer = [0, i ? 2 : 1, i ? 4 : 3], cols = [TEAM[i], "#fff3b0", TEAM[i], "#ffffff"], a = clamp((3.3 - g) * 2, 0, 1); if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.lineWidth = 3; c.strokeStyle = L; c.lineJoin = "round";
  for (let n = 0; n < 54; n++) {
    const B = BILD[wer[n % 3]], d = n % 2 ? 1 : -1, vx = d * r(30, 190), vy = r(-360, -170), e = g - 0.5 - r(0, 0.5), dreh = r(0, TAU); if (e < 0) continue;
    const x = mx(B.d) + d * (B.w / 2 + 6) + vx * e * Math.exp(-e * 0.35), y = B.y - B.h * 0.2 + vy * e + 130 * e * e; if (y > FT - 10) continue;
    c.save(); c.translate(x, y); c.rotate(dreh + e * 2.6 * d); c.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(e * 4 + n))); c.fillStyle = cols[n % 4]; c.beginPath(); box(-10, -7, 20, 14, 3)(c); c.fill(); c.stroke(); c.restore();
  }
  c.restore();
}

const TRAG = { t: 4.75, lauf: true, ball: { x: 835, y: 330, vx: 240, vy: -40 }, a: { x: 640 }, b: { x: 1290 } }, POST = { layout: 1, t: 4.75, lauf: true, ball: { x: 560, y: 330, vx: 120, vy: -40 } }, KIND = { layout: 2, t: 4.75, lauf: true, ball: { x: 628, y: 570, vx: 0, vy: 0 }, a: { x: 430 }, b: { x: 1330 } };
export const szenen = {
  ruhe: { t: 2.1, ball: { x: 700, y: 300, vx: 0, vy: 0 } },
  ansage: { t: 3.55, ball: { x: 1120, y: 420, vx: 0, vy: 0 } },
  raus: { t: 3.8, vor: 8, ball: { x: 700, y: 420, vx: 0, vy: 0 }, folge: [6, 8] },
  lauert: { t: 5.1, ball: { x: 640, y: 420, vx: 0, vy: 0 }, a: { x: 560 }, b: { x: 1230 } },
  aktion: { ...TRAG, vor: 46 },
  trag: { ...TRAG, vor: 8, folge: [6, 17] },
  klatsch: { ...TRAG, vor: 10, b: { x: 1010, y: 410, vy: -640, onG: false }, folge: [6, 9] },
  tor: { t: 2, tor: 0, vor: 70, ball: { x: 1640, y: 560, vx: 0, vy: 0, gs: 1 } },
  schreck: { t: 2, tor: 1, vor: 16, ball: { x: 120, y: 560, vx: 0, vy: 0, gs: 1 } },
  torfolge: { t: 2, tor: 1, vor: 20, ball: { x: 120, y: 560, vx: 0, vy: 0, gs: 1 }, folge: [6, 26] },
  layout2: { ...POST, vor: 12, folge: [6, 16] },
  layout2ansage: { layout: 1, t: 3.55, ball: { x: 860, y: 480, vx: 0, vy: 0 } },
  layout3: { ...KIND, vor: 10, folge: [6, 13] },
  layout3ansage: { layout: 2, t: 3.55, ball: { x: 860, y: 400, vx: 0, vy: 0 } },
  layout3lauert: { layout: 2, t: 5.1, ball: { x: 860, y: 400, vx: 0, vy: 0 } },
  "klein-ruhe": { t: 2.1, ball: { x: 860, y: 430, vx: 0, vy: 0 } },
  "klein-ansage": { t: 3.55, ball: { x: 1120, y: 420, vx: 0, vy: 0 } },
  "klein-aktion": { ...TRAG, vor: 46 },
  "klein-layout2": { ...POST, vor: 50 },
  "klein-layout3": { ...KIND, vor: 34 },
  "klein-tor": { t: 2, tor: 1, vor: 70, ball: { x: 120, y: 560, vx: 0, vy: 0, gs: 1 } },
  "klein-lite": { t: 3.55, grafik: "low", ball: { x: 1120, y: 420, vx: 0, vy: 0 } },
  "klein-lite-ruhe": { t: 2.1, grafik: "low", ball: { x: 620, y: 560, vx: 0, vy: 0 } },
};
