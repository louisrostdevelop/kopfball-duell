// Ballkontakt: gezackter Knall, Druckkeile, Sicheln vor dem Ball, Schwung des Schuhs und der Treffer am Pfosten. Alles
// liegt hinter Figuren und Ball. Je härter der Kontakt, desto mehr: leicht nur Keile, hart der volle Knall.
import { GOAL_W, W } from "../../content/config.js";
import { INK, TAU } from "./paint.js";
import { stoff } from "./arena-stoff.js";
import { wurf, zufall } from "./brocken.js";

const GELB = "#ffd21f", ORANGE = "#ff8a1f", WEISS = "#ffffff";
const LEICHT = 0.2;   // darunter kein Knall, nur Keile
const treffer = [], schwung = [], bruch = wurf(24);
const sichel = { t: 9, dur: 0.2, n: 0, hart: false };
let S = stoff("stadion"), ruhig = false;

export function kontaktLeer() { treffer.length = schwung.length = 0; bruch.leer(); sichel.t = 9; }
export function kontaktTick(dt, arena, calm) {
  S = stoff(arena); ruhig = calm; bruch.tick(dt); sichel.t += dt;
  for (const l of [treffer, schwung]) for (let i = l.length - 1; i >= 0; i--) if ((l[i].t += dt) > l[i].dur) l.splice(i, 1);
}
/** Knall bei (x, y): r Größe (0 = nur Keile), ang Flugrichtung, keile: Anzahl, fach: Öffnung des Fächers */
const neu = o => treffer.push({ t: 0, r: 0, keile: 7, fach: TAU, saat: zufall(0, 9), ...o });
/** Schuss; kraft 0..1, hammer: der härteste */
export function schuss(x, y, ang, kraft, hammer) {
  const voll = kraft >= LEICHT || hammer;
  neu({ x, y, ang, r: voll ? 40 + 40 * kraft + (hammer ? 14 : 0) : 0, weit: 46, keile: voll ? 9 : 5, fach: voll ? TAU : 2.4, dur: hammer ? 0.3 : voll ? 0.24 : 0.16, zug: 0.24 });
  if (voll) Object.assign(sichel, { t: 0, n: hammer ? 3 : 2, hart: hammer });
}
/** Schwung des Schuhs unter dem Ball */
export function schwingen(x, y, dir, kraft) { schwung.push({ x, y, dir, r: 58 + 20 * kraft, hart: kraft > 0.6, t: 0, dur: 0.18 }); }
export function kopfstoss(x, y, ang, kraft) { neu({ x, y, ang, r: kraft >= LEICHT ? 32 + 18 * kraft : 0, weit: 38, keile: 5, fach: 2.2, dur: 0.18, platt: 0.72 }); }
/** Pfosten, Latte oder Wand; am Tor fallen Stücke aus dem Stoff der Arena herunter */
export function abpraller(x, y, tor) {
  const links = x < W / 2, px = !tor ? x : links ? Math.min(x, GOAL_W) : Math.max(x, W - GOAL_W);
  neu({ x: px, y, ang: 0, r: 30, weit: 34, keile: 7, dur: 0.26, hell: true });
  if (!tor) return;
  const [form, farben] = S.bruch;
  for (let i = 0; i < 3; i++) bruch.neu({ x: px, y: y + 6, y1: y + zufall(130, 175), weit: (links ? 1 : -1) * (12 + i * 12), hoch: 6 + i * 6, g: 2400, dur: 0.6, form, col: farben[i % farben.length], tusche: INK, s: 11 - i });
}

// ---------- Zeichnen ----------
/** Stern mit ungleich langen Spitzen, in Flugrichtung gestreckt */
function stern(c, r, saat, zug) {
  for (let i = 0; i < 22; i++) {
    const a = i * TAU / 22, q = r * (i % 2 ? 0.62 : 0.84 + 0.32 * Math.abs(Math.sin(i * 2.7 + saat))) * (1 + zug * Math.cos(a));
    c[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q);
  }
  c.closePath();
}
function malTreffer(c, k) {
  const q = k.t / k.dur, auf = ruhig ? 1 : Math.min(1, 0.74 + q * 1.5), leer = Math.max(0, (q - 0.4) / 0.6), zug = k.zug || 0;
  c.save(); c.translate(k.x, k.y); c.rotate(k.ang); c.lineJoin = "round";
  if (k.r) c.translate(-k.r * zug, 0);
  // Keile: weiß mit Tusche, fliegen nach außen davon
  const r0 = Math.max(k.weit, k.r * auf * 1.3) * (1 + (ruhig ? 0 : q * 0.35)), dick = 5.5 * (1 - leer);
  c.beginPath();
  for (let i = 0; i < k.keile; i++) {
    const a = k.fach === TAU ? i / k.keile * TAU + 0.2 : (i / (k.keile - 1) - 0.5) * k.fach, l = r0 * (i % 2 ? 0.32 : 0.52) * (1 - leer), ux = Math.cos(a), uy = Math.sin(a);
    c.moveTo(ux * r0 - uy * dick, uy * r0 + ux * dick); c.lineTo(ux * (r0 + l), uy * (r0 + l)); c.lineTo(ux * r0 + uy * dick, uy * r0 - ux * dick); c.closePath();
  }
  if (dick > 0.6) { c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = WEISS; c.fill(); }
  if (k.r) {
    // Knall: von innen hohl, statt zu verblassen
    const r = k.r * auf; c.scale(k.platt || 1, 1 / (k.platt || 1));
    if (leer > 0) { c.beginPath(); c.rect(-300, -300, 600, 600); stern(c, r * (0.2 + leer), k.saat, zug); c.clip("evenodd"); }
    c.beginPath(); stern(c, r, k.saat, zug); c.lineWidth = 9 * (1 - leer * leer); c.strokeStyle = INK; c.stroke();
    for (const [f, s] of [[GELB, 1], [k.hell ? WEISS : ORANGE, 0.76], [WEISS, 0.5]]) { c.beginPath(); stern(c, r * s, k.saat, zug); c.fillStyle = f; c.fill(); }
  }
  c.restore();
}
function malSchwung(c, w) {
  const q = w.t / w.dur, a0 = Math.PI * (0.9 - q * 0.4), a1 = Math.PI * 0.12, d = 20 * (1 - q * 0.7);
  c.save(); c.translate(w.x, w.y - w.r * 0.55); c.scale(w.dir, 1); c.lineJoin = "round";
  c.beginPath(); c.arc(0, 0, w.r, a0, a1, true); c.arc(d * 0.35, -d, w.r - 1, a1 + 0.02, a0, false); c.closePath();
  c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = w.hart ? GELB : WEISS; c.fill(); c.restore();
}
/** Bugwelle: Sicheln laufen vor dem Ball her, immer mit Abstand zu ihm */
function malSicheln(c, b) {
  const q = sichel.t / sichel.dur;
  if (q >= 1 || ruhig || !(b.vx || b.vy)) return;
  c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx)); c.lineJoin = "round"; c.beginPath();
  for (let i = 0; i < sichel.n; i++) {
    const r = b.r * 1.3 + 15 + i * 16 + q * 14, w = (0.86 - i * 0.17) * (1 - q * 0.45), d = (10 - i * 1.5) * (1 - q) + 1;
    c.moveTo(Math.cos(-w) * r, Math.sin(-w) * r); c.arc(0, 0, r, -w, w); c.quadraticCurveTo(2 * (r - d) - r * Math.cos(w), 0, Math.cos(w) * r, -Math.sin(w) * r); c.closePath();
  }
  c.lineWidth = 5.5; c.strokeStyle = INK; c.stroke(); c.fillStyle = sichel.hart ? GELB : WEISS; c.fill(); c.restore();
}
export function malKontakt(c, ball) {
  for (const w of schwung) malSchwung(c, w);
  for (const k of treffer) malTreffer(c, k);
  malSicheln(c, ball); bruch.mal(c);
}
