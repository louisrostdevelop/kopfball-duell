// Ballkontakt: gezackter Knall, Druckkeile, Schweif hinter dem Ball, Schwung des Schuhs und der Treffer am Pfosten. Alles
// liegt hinter Figuren und Ball. Je härter der Kontakt, desto mehr: leicht nur Keile, hart der volle Knall.
import { GOAL_W, W } from "../../content/config.js";
import { INK, TAU } from "./paint.js";
import { stoff } from "./arena-stoff.js";
import { wurf, zufall } from "./brocken.js";

const WEISS = "#ffffff", FUSS = ["#ffd21f", "#ff8a1f", WEISS], KOPF = ["#19b8e6", "#a8f0ff", WEISS], RAHMEN = ["#ffd21f", WEISS, WEISS];
const WISCH = "#ffd95e";   // nicht weiß: sonst wächst er mit dem Rand der Figur zusammen
const LEICHT = 0.2;   // darunter kein Knall, nur Keile
const treffer = [], schwung = [], bruch = wurf(24);
const SCHWEIF = 0.42;   // so lange zieht der Ball nach dem Kontakt einen Schweif
const schweif = { t: 9, farben: [WEISS, WEISS] };
let S = stoff("stadion"), ruhig = false;

export function kontaktLeer() { treffer.length = schwung.length = 0; bruch.leer(); schweif.t = 9; }
export function kontaktTick(dt, arena, calm) {
  S = stoff(arena); ruhig = calm; bruch.tick(dt); schweif.t += dt;
  for (const l of [treffer, schwung]) for (let i = l.length - 1; i >= 0; i--) if ((l[i].t += dt) > l[i].dur) l.splice(i, 1);
}
/** Knall bei (x, y): r Größe (0 = nur Keile), ang Flugrichtung, keile: Anzahl, fach: Öffnung des Fächers nach vorn, zacken: Spitzen des Knalls */
const neu = o => treffer.push({ t: 0, r: 0, keile: 7, fach: TAU, zacken: 11, farben: FUSS, saat: zufall(0, 9), ...o });
/** Schuss; kraft 0..1, hammer: der härteste */
export function schuss(x, y, ang, kraft, hammer) {
  const voll = kraft >= LEICHT || hammer;
  neu({ x, y, ang, r: voll ? 40 + 40 * kraft + (hammer ? 14 : 0) : 0, weit: 46, keile: 5, fach: voll ? 1.4 : 2.4, dur: hammer ? 0.22 : voll ? 0.19 : 0.16, zug: 0.24 });
  if (voll) Object.assign(schweif, { t: 0, farben: hammer ? ["#ffd21f", "#ff8a1f"] : [WEISS, "#d3e2ff"] });
}
/** Schwung des Schuhs um die Figur bei (x, y) */
export function schwingen(x, y, dir, kraft) { schwung.push({ x, y, dir, r: 74 + 8 * kraft, t: 0, dur: 0.12 }); }
export function kopfstoss(x, y, ang, kraft) { neu({ x, y, ang, r: kraft >= LEICHT ? 32 + 18 * kraft : 0, weit: 38, keile: 5, fach: 2.2, dur: 0.2, platt: 0.72, farben: KOPF }); if (kraft >= LEICHT) Object.assign(schweif, { t: 0, farben: [WEISS, "#a8f0ff"] }); }
/** Pfosten, Latte oder Wand; am Tor fallen Stücke aus dem Stoff der Arena herunter */
export function abpraller(x, y, tor) {
  const links = x < W / 2, px = !tor ? x : links ? Math.min(x, GOAL_W) : Math.max(x, W - GOAL_W);
  neu({ x: px, y, ang: 0, r: 46, weit: 34, keile: 5, zacken: 8, dur: 0.25, farben: RAHMEN });
  if (!tor) return;
  const [form, farben] = S.bruch;
  for (let i = 0; i < 2; i++) bruch.neu({ x: px, y: y + 6, y1: y + zufall(130, 175), weit: (links ? 1 : -1) * (18 + i * 20), hoch: 8 + i * 8, g: 2400, dur: 0.6, form, col: farben[i % farben.length], tusche: INK, s: 13 - i * 2 });
}

// ---------- Zeichnen ----------
/** Stern mit ungleich langen Spitzen, in Flugrichtung gestreckt */
function stern(c, r, { saat, zacken }, zug) {
  for (let i = 0; i < zacken * 2; i++) {
    const a = i * Math.PI / zacken, q = r * (i % 2 ? 0.62 : 0.84 + 0.32 * Math.abs(Math.sin(i * 2.7 + saat))) * (1 + zug * Math.cos(a));
    c[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q);
  }
  c.closePath();
}
function malTreffer(c, k) {
  const q = k.t / k.dur, rest = 1 - Math.max(0, (q - 0.25) / 0.75) ** 1.3, auf = (ruhig ? 1 : Math.min(1, 0.74 + q * 1.5)) * rest, zug = k.zug || 0;
  c.save(); c.translate(k.x, k.y); c.rotate(k.ang); c.lineJoin = "round";
  if (k.r) c.translate(-k.r * zug, 0);
  // Keile: weiß mit Tusche, fliegen nach außen davon
  const r0 = Math.max(k.weit, k.r * 1.3) * (1 + (ruhig ? 0 : q * 0.35)), dick = 5.5 * rest;
  c.beginPath();
  for (let i = 0; i < k.keile; i++) {
    const a = k.fach === TAU ? i / k.keile * TAU + 0.2 : (i / (k.keile - 1) - 0.5) * k.fach, l = r0 * (i % 2 ? 0.32 : 0.52) * rest, ux = Math.cos(a), uy = Math.sin(a);
    c.moveTo(ux * r0 - uy * dick, uy * r0 + ux * dick); c.lineTo(ux * (r0 + l), uy * (r0 + l)); c.lineTo(ux * r0 + uy * dick, uy * r0 - ux * dick); c.closePath();
  }
  if (dick > 0.6) { c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = WEISS; c.fill(); }
  const r = k.r * auf;
  if (r > 4) {
    // Knall: weißer Rand wie bei den Figuren, Tusche, drei Farben; am Ende schrumpft er schnell weg
    c.scale(k.platt || 1, 1 / (k.platt || 1));
    c.beginPath(); stern(c, r, k, zug); c.lineWidth = 17 * rest; c.strokeStyle = WEISS; c.stroke(); c.lineWidth = 9 * rest; c.strokeStyle = INK; c.stroke();
    k.farben.forEach((f, i) => { c.beginPath(); stern(c, r * [1, 0.76, 0.5][i], k, zug); c.fillStyle = f; c.fill(); });
  }
  c.restore();
}
/** Wischer am Fuß: Sichel unter der Figur, von der Ferse bis vor die Schuhspitze */
function malSchwung(c, w) {
  const q = w.t / w.dur, a0 = 1.75 - q * 1.1, a1 = 0.42;
  c.save(); c.translate(w.x, w.y); c.scale(w.dir, 1); c.lineJoin = "round";
  c.beginPath(); c.arc(0, 0, w.r, a0, a1, true); c.quadraticCurveTo(Math.cos((a0 + a1) / 2) * (w.r + 26), Math.sin((a0 + a1) / 2) * (w.r + 26), Math.cos(a0) * w.r, Math.sin(a0) * w.r); c.closePath();
  c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = WISCH; c.fill(); c.restore();
}
/** Schweif hinter dem Ball: drei Spitzen auf seiner Bahn seit dem Kontakt. path: siehe ballPath in render.js */
function malSchweif(c, path) {
  if (schweif.t >= SCHWEIF || !path.length || path[0].fx) return;
  const lang = Math.min(schweif.t, (ruhig ? 0.07 : 0.14) * Math.min(1, (SCHWEIF - schweif.t) / 0.15)), pts = path.filter(p => p.age <= lang), n = pts.length - 1, r = path[0].r;
  if (n < 2) return;
  const quer = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(a.x - b.x, a.y - b.y) || 1; return [(b.y - a.y) / l, (a.x - b.x) / l]; });
  const spitzen = f => {
    c.beginPath();
    for (const [ab, dick, weit] of [[-0.6, 0.34, 0.62], [0, 0.46, 1], [0.6, 0.34, 0.74]]) {
      const m = Math.max(1, Math.round(n * weit * (f < 1 ? 0.8 : 1))), ort = (i, s) => { const v = r * (ab * (1 - 0.35 * i / m) + s * dick * f * (1 - i / m)); return [pts[i].x + quer[i][0] * v, pts[i].y + quer[i][1] * v]; };
      c.moveTo(...ort(0, 1)); for (let i = 1; i <= m; i++) c.lineTo(...ort(i, 1)); for (let i = m - 1; i >= 0; i--) c.lineTo(...ort(i, -1)); c.closePath();
    }
  };
  c.lineJoin = "round"; spitzen(1); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = schweif.farben[0]; c.fill(); spitzen(0.5); c.fillStyle = schweif.farben[1]; c.fill();
}
export function malKontakt(c, path) {
  for (const w of schwung) malSchwung(c, w);
  malSchweif(c, path);
  for (const k of treffer) malTreffer(c, k);
  bruch.mal(c);
}
