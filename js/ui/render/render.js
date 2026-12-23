// Darstellung: Kamera, Arenen, Spieler, Ball, Partikel, HUD, Wiederholung
import { W, H, G, GOAL_W, GOAL_H, SR, FOOT, COL, SUPERS, POWERUPS, charById, clamp, rand } from "../../content/config.js";
import { drawHead, drawWornShoe, drawBall, shade } from "./art.js";
import { TRAIL, drawBallTrail } from "./balls.js";
import { cosById } from "../../content/cosmetics.js";
import { GFX, REACT, REACT_DUR, drawEmoji } from "./goalfx.js";
import { makeArenaArt } from "./arena-art.js";
import { JUBEL, makeArenaPlus } from "./arena-plus.js";
import { makeArenaWelten, WELTEN_STYLE } from "./arena-welten.js";
import { BALL_KLEID, drawSuperTrail } from "./super-trails.js";
import * as MO from "./moments.js";
import { blit, box, ell, freeLayers, layer as ebene, paintDirect, setLayerScale, shape, streu } from "./layers.js";
import { REPLAY_START, barY, shoePos, shoeGeo, pr, shownAt, superTarget, SHOE } from "../../core/physics.js";
import { displayFont, lang, t as trn } from "../../content/i18n.js";
import { drawBadge, reducedMotion } from "./powerup-art.js";
import * as PX from "./powerup-fx.js";
import { stimmungBoden, stimmungFreigeben, stimmungGrund, stimmungMalen, stimmungVon } from "./stimmung.js";

const TAU = Math.PI * 2;
const INK = COL.ink;
const TEAM = [COL.p1, COL.p2];
const FT = 330; // obere (hintere) Kante des Spielfelds

let cv, ctx, cw = 0, ch = 0, dpr = 1, band = 0, safeTop = 0, viewN = 0;
/** Zählt Größenänderungen: das Standbild hinter den Menüs wird nur dann neu gezeichnet */
export const viewStamp = () => viewN;
const base = { s: 1, ox: 0, oy: 0 };
let quality = "high";
const cam = { z: 1, x: W / 2, y: H / 2, shake: 0, sx: 0, sy: 0, flash: 0, flashCol: "#fff", punch: 0 };
let bgCanvas = null, crowdCanvas = null, bgKey = "", crowdRect = null, lastW = 0;
const parts = [];
const callouts = [];
const trail = [];
let trailId = 0;
const netHit = [{ t: 9, y: 0, p: 0 }, { t: 9, y: 0, p: 0 }];
const barWob = [9, 9];
const headSq = [0, 0];
const swoosh = [];
const ballSq = { t: 9, ang: 0, p: 0 };
let crowdHype = 0;
const cheer = { t: 9, i: 0 };   // Jubel der Kulisse: Zeit seit dem Tor, Seite
const flashes = [];
const scenes = []; // laufende Torexplosionen (goalfx.js)
let ballSkin = "klassik";
const react = [null, null]; // Kopf-Reaktion je Spieler { kind, t }

export function initRender(canvas) {
  cv = canvas; ctx = cv.getContext("2d", { alpha: false });
  resize();
  // Der Browser hat den Bildspeicher verworfen und neu angelegt: Hintergrund, Ebenen und Standbild neu zeichnen
  cv.addEventListener("contextrestored", () => { bgKey = ""; bgCanvas = null; freeLayers(); viewN++; });
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 200));
}
export function setQuality(q) { quality = q; PX.setPuQuality(q); bgKey = ""; if (q !== "high" && vigCanvas) { vigCanvas.width = vigCanvas.height = 0; vigCanvas = null; vigKey = ""; } resize(); }
// Platz unten für die Touch-Steuerung (in Bildschirmpixeln)
export function setBand(px) { if (px !== band) { band = px; resize(); } }
export function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, quality === "high" ? 2 : 1.25);
  if (vw * vh * dpr * dpr > 3.4e6) dpr = Math.sqrt(3.4e6 / (vw * vh));
  cw = vw; ch = vh;
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  cv.style.width = vw + "px"; cv.style.height = vh + "px";
  // Volle Breite fürs Feld. Oben darf Himmel/Tribüne wegfallen; der Ball zeigt dann einen Pfeil.
  const s0 = Math.min(vw / W, vh / (H * 0.6));
  const extra = Math.max(0, band - (H - G) * s0); // unter dem Feld zusätzlich Platz für Buttons
  const s = Math.min(vw / W, (vh - extra) / (H * 0.6));
  base.s = s;
  base.ox = (vw - W * s) / 2;
  base.oy = vh - extra - H * s;
  viewN++;
  // Abstand oben wie Pause- und Emote-Knopf (8 px unter dem sicheren Bereich, z. B. Notch)
  safeTop = insetTop();
  bgKey = "";
}
// Sicherer Bereich oben in px (env() lässt sich nur über ein Element messen)
function insetTop() {
  const d = document.createElement("div"); d.style.cssText = "position:fixed;top:0;height:0;padding-top:var(--st);visibility:hidden";
  document.body.append(d); const v = d.getBoundingClientRect().height; d.remove(); return v || 0;
}
export function viewInfo() { return { cw, ch, s: base.s, ox: base.ox, oy: base.oy }; }
const visTop = () => Math.max(-40, -base.oy / base.s);

// ---------- Effekte-API ----------
export const fx = {
  shake(a) { if (!reducedMotion()) cam.shake = Math.min(26, cam.shake + a); },
  flash(col = "#fff", a = 0.6) { if (reducedMotion()) return; cam.flash = a; cam.flashCol = col; },
  punch(z) { cam.punch = Math.max(cam.punch, z); },
  callout(text, col = COL.gold, sub = "", dur = 1.6, size = 1) { callouts.push({ text, col, sub, t: 0, dur, size }); if (callouts.length > 3) callouts.shift(); },
  hype(v) { crowdHype = Math.max(crowdHype, v); },
  /** Tor-Moment und Super-Moment (moments.js) */
  goal(o) { MO.startGoal(o); },
  super(o) { MO.startSuper(o); },
  /** Die Kulisse feiert ein Tor von Spieler i */
  cheer(i) { cheer.t = 0; cheer.i = i; },
  net(side, y, p) { netHit[side] = { t: 0, y, p }; },
  bar(side) { barWob[side] = 0; },
  squash(i) { headSq[i] = 0.18; },
  ballHit(ang, p) { ballSq.t = 0; ballSq.ang = ang; ballSq.p = clamp(p, 0.2, 1); },
  swoosh(x, y, dir, pow) { swoosh.push({ x, y, dir, pow, t: 0 }); },
  clearTrail() { trail.length = 0; },
  clear() { parts.length = 0; callouts.length = 0; trail.length = 0; swoosh.length = 0; scenes.length = 0; cheer.t = 9; MO.clearMoments(); react[0] = react[1] = null; PX.puClear(); },
  /** Power-up-Ereignis (powerup-fx.js): Einsammeln, Zerplatzen, Risse, Splitter …; o.tint: Rand in Familienfarbe */
  pu(e, st, o) { PX.puEvent(e, st, o); },
  burst(type, x, y, o = {}) { burst(type, x, y, o); },
  /** Torexplosion nach dem Namen ihrer Zeichnung (tools/goal-lab); false: gibt es nicht. o wie bei burst("goal") */
  scene(name, x, y, o = {}) { return startScene(name, x, y, k => (quality === "high" ? k : Math.ceil(k / 2)), o); },
};

function P(o) { if (parts.length > (quality === "high" ? 900 : 350)) parts.shift(); parts.push(Object.assign({ vx: 0, vy: 0, life: 1, max: 1, size: 4, col: "#fff", g: 0, rot: 0, vr: 0, add: false, drag: 0 }, o)); }

/** Mitte des Bands im Tor-Moment mit gekaufter Torexplosion, in Bildschirmpunkten (wie band() in moments.js) */
const bandMitte = under => Math.max(ch * 0.24, (hudY() + 56 + under) * base.s + base.oy + 62 * Math.min(cw / 1280, ch / 600) + 0.0225 * cw);
const sceneSize = (def, oy, s, under = 0) => (def.hoch ? clamp((G * s + oy - bandMitte(under) - 66 * Math.min(cw / 1280, ch / 600) + 0.0135 * cw) / s / def.hoch, 0.45, 1.25) : 1);
/** Szene aus goalfx.js beginnen. o: { i Schütze, col Teamfarbe, p die beiden Spieler, head Kopf der Meisterschaft } */
function startScene(name, x, y, n, { i = 0, col = "#fff", p, head } = {}) {
  const def = Object.hasOwn(GFX, name) && GFX[name]; if (!def) return false;
  const dir = x < W / 2 ? 1 : -1;
  const s = { fx: name, def, head, x, y, dir, i, col, t: 0, dur: def.dur, deck: 1, skin: ballSkin, ch: p?.[i].ch || "kalle", gegner: p?.[1 - i].ch || "nala", ox: p ? p[1 - i].x : x + dir * 600, pos: p ? p.map(q => q.x) : [] };
  s.gr = s.ende = sceneSize(def, base.oy + H / 2 * base.s * -0.08, base.s * 1.08);   // Größe am Ende der Kamerafahrt
  def.start?.(s, sceneApi(n)); scenes.push(s); if (scenes.length > 3) scenes.shift();
  // Reaktion am Kopf: Name oder [Name, Verzögerung]
  for (const [wer, r] of [[1 - i, def.react?.opp], [i, def.react?.me]]) if (r) react[wer] = { kind: [r].flat()[0], t: -([r].flat()[1] || 0) };
  return true;
}
// Torexplosion aus der Kosmetik: Szene aus goalfx.js, ohne Szene schlicht (vier Grundformen in der Farbe des
// Gegenstands, Legendär mit Goldregen)
function goalFx(x, y, id, n, o) {
  const c = cosById(id); if (!c || startScene(c.fx, x, y, n, { ...o, head: c.head })) return;
  const col = c.col, cols = [col, "#fff", shade(col, 0.3), shade(col, -0.25)];
  switch (c.v % 4) {
    case 0: for (let i = 0; i < n(160); i++) P({ type: "conf", x: x + rand(-40, 40), y: y + rand(-40, 40), vx: rand(-800, 800), vy: rand(-1200, -200), life: rand(1.4, 2.6), size: rand(6, 12), col: cols[i % 4], g: 1400, rot: rand(0, TAU), vr: rand(-14, 14), drag: 1.6 }); break;
    case 1: for (let i = 0; i < n(40); i++) { const a = rand(0, TAU), sp = rand(300, 900); P({ type: "star", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, life: rand(0.9, 1.6), size: rand(8, 16), col: cols[i % 4], vr: rand(-8, 8), g: 700, drag: 1.5 }); } break;
    case 2: for (let k = 0; k < 4; k++) for (let i = 0; i < n(24); i++) { const a = i / 24 * TAU, cx = x + rand(-160, 160), cy = y - rand(60, 260); P({ type: "spark", x: cx, y: cy, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, life: 0.7 + k * 0.1, size: 4, col: cols[k % 4], add: true, drag: 2, g: 300 }); } break;
    default: for (let i = 0; i < n(60); i++) { const a = i * 0.5, sp = 120 + i * 14; P({ type: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.1, size: 5, col: cols[i % 4], add: true, drag: 1.2 }); }
  }
  for (let i = 0; i < 3; i++) P({ type: "ring", x, y, life: 0.6 + i * 0.15, max: 0.6 + i * 0.15, size: 20, grow: 900, col, add: true, w: 10 });
  if (c.rarity === "legend") for (let i = 0; i < n(70); i++) P({ type: "spark", x: x + rand(-500, 500), y: y - rand(200, 500), vx: rand(-40, 40), vy: rand(200, 500), life: rand(1.2, 2), size: rand(3, 6), col: COL.gold, add: true, drag: 0.4 });
}
const sceneP = o => { P(o); parts[parts.length - 1].scene = true; };
const sceneApi = n => ({ P: reducedMotion() ? () => {} : sceneP, n, shake: fx.shake, flash: fx.flash, hi: quality === "high", calm: reducedMotion() });
/** „Weniger Bewegung“: statt des Ablaufs steht das Bild der Pointe (still), weich ein- und ausgeblendet */
function drawScenes(layer) {
  for (const s of scenes) {
    const def = s.def, f = def[layer], calm = reducedMotion(); if (!f || (calm && layer === "screen")) continue;
    const q = calm ? (s.ruhe ||= Object.assign(Object.create(s), { t: def.still || 1, dur: 99 })) : s;
    if (calm) q.deck = clamp(Math.min(s.t / 0.2, (s.dur - s.t) / 0.25), 0, 1);
    ctx.save(); ctx.globalAlpha = q.deck; f(ctx, q, sceneApi(k => (quality === "high" ? k : Math.ceil(k / 2)))); ctx.restore();
  }
}
/** Für Tests: laufende Szenen */
export const sceneInfo = () => scenes.map(s => ({ fx: s.fx, t: s.t, dur: s.dur }));
/** Uhr der Szenen. Nach einem Tor sind sie mit der Wiederholung zu Ende (auch beim Überspringen, beim Anstoß und wenn eine
 *  Rollback-Korrektur das Tor zurücknimmt); st.slow ist die Zeitlupe direkt nach dem Tor */
function tickScenes(dt, st, replay) {
  const rest = st.ph === "goal" && !replay ? st.pt - REPLAY_START + st.slow * 0.72 : -1;
  for (let i = scenes.length - 1; i >= 0; i--) {
    const s = scenes[i]; s.tor ??= rest > 0; s.t += dt;
    if (s.tor) s.dur = Math.min(s.dur, s.t + rest);
    if (s.t < s.dur && (rest > 0 || !s.tor)) { if (s.tor && rest < 0.7) for (const p of parts) if (p.scene) p.life = Math.min(p.life, rest); continue; }
    scenes.splice(i, 1); if (!s.tor) continue;
    react[0] = react[1] = null; for (let k = parts.length - 1; k >= 0; k--) if (parts[k].scene) parts.splice(k, 1);
  }
}
function burst(type, x, y, o) {
  const n = (k) => quality === "high" ? k : Math.ceil(k / 2);
  switch (type) {
    case "dust": for (let i = 0; i < n(o.n || 8); i++) P({ type: "smoke", x: x + rand(-14, 14), y: y - 4, vx: rand(-90, 90) + (o.vx || 0), vy: rand(-80, -10), life: rand(0.35, 0.6), size: rand(5, 10), col: o.col || "rgba(255,255,255,.45)", drag: 3 }); break;
    case "kick": {
      const pow = o.pow || 1, dir = o.dir || 1;
      P({ type: "flash", x, y, life: 0.09, max: 0.09, size: 34 * pow, col: "#fff", add: true });
      P({ type: "ring", x, y, life: 0.28, max: 0.28, size: 8, grow: 150 + 160 * (pow - 1), col: pow > 1.5 ? COL.gold : "#fff", add: true, w: 5 + 4 * (pow - 1) });
      for (let i = 0; i < n(8 + 10 * (pow - 1)); i++) { const a = (dir > 0 ? 0 : Math.PI) + rand(-0.9, 0.9) - 0.3 * dir, sp = rand(250, 650) * pow; P({ type: "spark", x, y, vx: Math.cos(a) * sp * dir * dir, vy: Math.sin(a) * sp, life: rand(0.12, 0.3), size: rand(2, 4), col: pow > 1.5 ? COL.gold : "#fff", add: true, drag: 5 }); }
      break;
    }
    case "ring": { // Hammer-Schuss: Schockwelle und Funkenkegel in Schussrichtung
      const ang = o.ang || 0;
      P({ type: "ring", x, y, life: 0.32, max: 0.32, size: 14, grow: 260, col: o.col || "#fff", add: true, w: 9 });
      P({ type: "ring", x, y, life: 0.2, max: 0.2, size: 6, grow: 140, col: "#fff", add: true, w: 6 });
      for (let i = 0; i < n(22); i++) { const a = ang + Math.PI + rand(-0.6, 0.6), sp = rand(400, 1100); P({ type: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.15, 0.35), size: rand(2.5, 5), col: o.col || "#fff", add: true, drag: 6 }); }
      for (let i = 0; i < n(10); i++) { const a = ang + rand(-0.25, 0.25), sp = rand(700, 1500); P({ type: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.08, 0.18), size: rand(2, 3.5), col: COL.gold, add: true, drag: 8 }); }
      break;
    }
    case "head":
      P({ type: "ring", x, y, life: 0.22, max: 0.22, size: 6, grow: 90, col: "#fff", add: true, w: 4 });
      for (let i = 0; i < n(5); i++) { const a = rand(0, TAU); P({ type: "star", x, y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200 - 60, life: 0.4, size: rand(4, 7), col: COL.gold, vr: rand(-8, 8), drag: 3 }); }
      break;
    case "goal": {
      if (o.fx) { goalFx(x, y, o.fx, n, o); break; }
      const cols = [o.col || COL.gold, "#fff", COL.gold, "#ff4fd8", "#3ddc84"];
      for (let i = 0; i < n(150); i++) P({ type: "conf", x: x + rand(-40, 40), y: y + rand(-40, 40), vx: rand(-750, 750), vy: rand(-1150, -200), life: rand(1.4, 2.6), size: rand(6, 12), col: cols[i % cols.length], g: 1400, rot: rand(0, TAU), vr: rand(-14, 14), drag: 1.6 });
      for (let i = 0; i < 3; i++) P({ type: "ring", x, y, life: 0.6 + i * 0.15, max: 0.6 + i * 0.15, size: 20, grow: 900, col: o.col || "#fff", add: true, w: 10 });
      break;
    }
    case "pu":
      for (let i = 0; i < n(18); i++) { const a = i / 18 * TAU; P({ type: "spark", x, y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, life: 0.4, size: 3, col: o.col, add: true, drag: 3 }); }
      P({ type: "ring", x, y, life: 0.4, max: 0.4, size: 20, grow: 300, col: o.col, add: true, w: 6 });
      break;
    case "super":
      for (let i = 0; i < n(30); i++) { const a = rand(0, TAU), sp = rand(300, 900); P({ type: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.25, 0.5), size: rand(3, 6), col: o.col, add: true, drag: 3 }); }
      P({ type: "ring", x, y, life: 0.5, max: 0.5, size: 30, grow: 700, col: o.col, add: true, w: 14 });
      P({ type: "flash", x, y, life: 0.12, max: 0.12, size: 90, col: o.col, add: true });
      break;
    case "stomp":
      for (let i = 0; i < n(8); i++) { const a = rand(Math.PI, TAU); P({ type: "star", x, y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, life: 0.5, size: rand(6, 10), col: "#fff", vr: 6, drag: 3 }); }
      break;
    case "freeze":
      for (let i = 0; i < n(16); i++) { const a = rand(0, TAU); P({ type: "shard", x, y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, life: 0.6, size: rand(5, 10), col: "#bdf3ff", rot: a, vr: 5, g: 600, drag: 2 }); }
      break;
    case "quake":
      for (let i = 0; i < n(30); i++) P({ type: "rock", x: x + rand(-60, 60), y, vx: rand(-500, 500), vy: rand(-900, -300), life: rand(0.6, 1.1), size: rand(5, 11), col: "#7a5a40", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) });
      P({ type: "ring", x, y, life: 0.5, max: 0.5, size: 20, grow: 900, col: "#ffb366", add: true, w: 16, flat: true });
      break;
    case "zap": bolt(x, y, o.col || COL.gold); break;
    case "geyser": // Ausbruch: Lava-Spritzer und Dampf
      for (let i = 0; i < n(18); i++) P({ type: "rock", x: x + rand(-20, 20), y: y - 6, vx: rand(-260, 260), vy: rand(-1100, -600), life: rand(0.6, 1), size: rand(4, 8), col: i % 2 ? "#ff8a2a" : "#ffd04a", g: 1800, rot: rand(0, TAU), vr: rand(-8, 8) });
      for (let i = 0; i < n(10); i++) P({ type: "smoke", x: x + rand(-24, 24), y: y - 10, vx: rand(-60, 60), vy: rand(-260, -120), life: rand(0.6, 1), size: rand(10, 18), col: "rgba(255,230,210,.45)", drag: 1.5 });
      break;
    case "noclip": // Ball „fällt durch die Wand“: Pixel-Fetzen an der Tür
      for (let i = 0; i < n(16); i++) P({ type: "spark", x: x + rand(-18, 18), y: y + rand(-50, 50), vx: rand(-160, 160), vy: rand(-160, 160), life: rand(0.2, 0.4), size: rand(3, 6), col: i % 3 ? "#5effe0" : "#fffbe0", add: true, drag: 5 });
      P({ type: "flash", x, y, life: 0.1, max: 0.1, size: 70, col: "#5effe0", add: true });
      break;
    case "post":
      for (let i = 0; i < n(12); i++) { const a = rand(0, TAU); P({ type: "spark", x, y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, life: 0.25, size: 3, col: "#fff", add: true, drag: 4 }); }
      P({ type: "flash", x, y, life: 0.08, max: 0.08, size: 40, col: "#fff", add: true });
      break;
    case "text": P({ type: "text", x, y, vy: -80, life: 0.9, max: 0.9, text: o.text, col: o.col || "#fff", size: o.size || 26 }); break;
  }
}
function bolt(x, y, col) {
  const pts = []; let px = x, py = y - 160;
  for (let i = 0; i < 7; i++) { pts.push([px, py]); px += rand(-30, 30); py += 30; }
  P({ type: "bolt", x, y, pts, life: 0.18, max: 0.18, col, add: true });
}

function tickParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy += p.g * dt; if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.type === "conf" && p.y > G - 4) { p.y = G - 4; p.vy *= -0.2; p.vx *= 0.6; p.vr *= 0.5; }
    if (p.type === "rock" && p.y > G) { p.y = G; p.vy *= -0.3; p.vx *= 0.6; }
    if ((p.type === "emoji" || p.type === "glyph") && !p.float && p.y > G - p.size * 0.45 && p.vy > 0) { p.y = G - p.size * 0.45; p.vy *= -0.45; p.vx *= 0.7; p.vr *= 0.6; }
  }
  for (let i = 0; i < 2; i++) if (react[i] && (react[i].t += dt) > REACT_DUR) react[i] = null;
  for (let i = swoosh.length - 1; i >= 0; i--) { swoosh[i].t += dt; if (swoosh[i].t > 0.16) swoosh.splice(i, 1); }
  for (let i = 0; i < 2; i++) { headSq[i] = Math.max(0, headSq[i] - dt); barWob[i] += dt; netHit[i].t += dt; }
  ballSq.t += dt;
}
function drawParts(addPass) {
  for (const p of parts) {
    if (!!p.add !== addPass) continue;
    const a = clamp(p.max ? p.life / p.max : p.life, 0, 1);
    ctx.globalAlpha = Math.min(1, a * 1.4);
    switch (p.type) {
      case "smoke": ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (2 - a), 0, TAU); ctx.fill(); break;
      case "spark": ctx.strokeStyle = p.col; ctx.lineWidth = p.size; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke(); break;
      case "dot": ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a, 0, TAU); ctx.fill(); break;
      case "flash": { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size); g.addColorStop(0, p.col); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill(); break; }
      case "ring": ctx.strokeStyle = p.col; ctx.lineWidth = (p.w || 5) * a; ctx.beginPath(); if (p.flat) ctx.ellipse(p.x, p.y, p.size + (1 - a) * p.grow, (p.size + (1 - a) * p.grow) * 0.18, 0, 0, TAU); else ctx.arc(p.x, p.y, p.size + (1 - a) * p.grow, 0, TAU); ctx.stroke(); break;
      case "star": starShape(p.x, p.y, p.size, p.rot); ctx.fillStyle = p.col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); break;
      case "heart": heartShape(p.x, p.y, p.size); ctx.fillStyle = p.col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); break;
      case "conf": ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.rot * 1.7)); ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore(); break;
      case "shard": case "rock": ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.6, p.size * 0.5); ctx.lineTo(-p.size * 0.6, p.size * 0.5); ctx.closePath(); ctx.fillStyle = p.col; ctx.fill(); if (p.type === "shard") { ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.restore(); break;
      case "flame": { const r = p.size * (0.4 + a * 0.8); const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, "rgba(255,240,180,.95)"); g.addColorStop(0.4, p.col); g.addColorStop(1, "rgba(255,60,0,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); break; }
      case "bolt": ctx.strokeStyle = p.col; ctx.lineWidth = 5; ctx.beginPath(); p.pts.forEach(([x, y], n) => n ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); break;
      // Zeichen als Zwischenbild: gedrehte Farb-Emoji in ständig anderer Größe sind als Schrift sehr langsam
      case "glyph": ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.size / 50, p.size / 50); blit(ctx, ebene(`gl-${p.text}${p.col}`, -40, -40, 40, 40, c => { c.font = `50px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 8; c.strokeStyle = INK; c.strokeText(p.text, 0, 0); c.fillStyle = p.col; c.fillText(p.text, 0, 0); })); ctx.restore(); break;
      case "emoji": ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); drawEmoji(ctx, p.text, p.size); ctx.restore(); break;
      case "pix": ctx.fillStyle = p.col; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); break;
      case "text": ctx.font = `${p.size}px ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeText(p.text, p.x, p.y); ctx.fillStyle = p.col; ctx.fillText(p.text, p.x, p.y); break;
    }
  }
  ctx.globalAlpha = 1;
}
function starShape(x, y, r, rot) {
  ctx.beginPath();
  for (let k = 0; k < 8; k++) { const a = rot + k * Math.PI / 4, rr = k % 2 ? r * 0.4 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath();
}

// ---------- Hintergründe ----------
let seedN = 1;
const srand = () => { seedN = (seedN * 16807) % 2147483647; return seedN / 2147483647; };
const persp = x => W / 2 + (x - W / 2) * 0.82; // x an der hinteren Feldkante
const VY = G - (G - FT) / 0.18;                  // Fluchtpunkt von Boden, Feldlinien und Toren

/** Was die Kulisse vom Bild wissen muss: Oberkante des Bilds und Unterkante der Anzeige, in Basiskoordinaten */
const sicht = () => ({ oben: -base.oy / base.s, tafel: hudY() + 56 });
let stimmung = null, stimmungName = "";          // Wetter und Tageszeit (stimmung.js), null = heutige Stimmung
let bgR = null, linien = null;                   // Fläche des Hintergrunds, Farbe seiner Feldlinien
/** false: Fenster ohne Fläche (eingeklappt), es gibt nichts zu zeichnen */
function buildBg(arena) {
  if (W !== lastW) { lastW = W; resize(); } // Feldbreite hat sich geändert: Kamera neu ausrichten
  if (!(base.s > 0)) return false;
  const key = arena + "|" + stimmungName + "|" + W + "|" + cw + "x" + ch + "|" + dpr + "|" + base.s + "|" + base.oy + "|" + lang() + (document.fonts ? document.fonts.status : "");   // Sprache, Schrift: Ebenen mit Text
  if (key === bgKey && bgCanvas) return true;
  bgKey = key;
  const pad = 60;
  bgCanvas = bgCanvas || document.createElement("canvas");
  bgCanvas.width = Math.round((cw + pad * 2) * dpr); bgCanvas.height = Math.round((ch + pad * 2) * dpr);
  // deckend (alpha: false): leere Stellen sind schwarz, und das Aufkopieren je Bild braucht kein Überblenden (render
  // löscht deshalb nicht erst, das Bild deckt die Fläche samt Wackeln immer ab)
  const b = bgCanvas.getContext("2d", { alpha: false });
  b.setTransform(dpr * base.s, 0, 0, dpr * base.s, (base.ox + pad) * dpr, (base.oy + pad) * dpr);
  const R = { x0: (-base.ox - pad) / base.s, x1: (cw - base.ox + pad) / base.s, y0: (-base.oy - pad) / base.s, y1: (ch - base.oy + pad) / base.s, ...sicht(), ohne: stimmung?.ohne || [] };
  seedN = 12345;
  setLayerScale(dpr * base.s); freeLayers();   // Zwischenbilder der vorigen Arena oder Größe sofort freigeben
  bgR = R; linien = null; stimmungFreigeben();
  ARENA_BG[arena](b, R, stimmung?.himmel);
  if (stimmung) stimmungGrund(b, R, stimmung);
  if (quality !== "high") stillLife(b, arena, R, null, stimmung);
  if (stimmung) stimmungBoden(b, R, stimmung, linien && (() => fieldLines(b, linien, R)));
  // Publikum als eigene Ebene (hüpft bei Toren als Ganzes)
  crowdCanvas = null; crowdRect = null;
  const cr = CROWD[arena];
  if (cr) {
    crowdRect = { x0: R.x0, x1: R.x1, y0: cr.top - 20, y1: cr.bot + 4 };
    const c = document.createElement("canvas");
    const sc = base.s * dpr;
    c.width = Math.max(1, Math.round((crowdRect.x1 - crowdRect.x0) * sc)); c.height = Math.max(1, Math.round((crowdRect.y1 - crowdRect.y0) * sc));
    const x = c.getContext("2d"); x.setTransform(sc, 0, 0, sc, -crowdRect.x0 * sc, -crowdRect.y0 * sc);
    seedN = 777; paintCrowd(x, crowdRect, cr);
    crowdCanvas = c;
  }
  return true;
}

/** Kulisse der Arenen mit eigenem Leben (PLUS) ruhend mit in den Hintergrund (Grafik „Schnell“, Vorschaubilder) */
function stillLife(b, arena, R, st = null, v = null) {
  if (PLUS[arena]) paintDirect(() => { b.save(); PLUS[arena].mid(b, { st, el: 0, t: 2, x0: R.x0, x1: R.x1, y0: R.y0, ohne: v?.ohne || [], zwischen: v?.zwischen || {}, goalT: 9, goalI: 0, calm: true, still: true }); b.restore(); });
}

function paintCrowd(b, R, cr) {
  const rows = cr.rows, h = (cr.bot - cr.top) / rows;
  for (let r = 0; r < rows; r++) {
    const y = cr.top + r * h + h * 0.62, s = 0.8 + r * 0.05;
    for (let x = R.x0 + (r % 2) * 10; x < R.x1; x += 17 * s + srand() * 5) {
      if (srand() < cr.gaps) continue;
      const side = x < W / 2 ? 0 : 1, t = srand();
      const shirt = t < 0.42 ? shade(TEAM[side], -0.25 - srand() * 0.2) : t < 0.6 ? cr.alt : shade(cr.base, srand() * 0.25);
      const yy = y + srand() * 3;
      b.fillStyle = shirt; b.beginPath(); b.ellipse(x, yy + 6 * s, 7.5 * s, 7 * s, 0, Math.PI, TAU); b.fill();
      b.fillRect(x - 7.5 * s, yy + 6 * s, 15 * s, 6 * s);
      b.fillStyle = cr.skin[Math.floor(srand() * cr.skin.length)]; b.beginPath(); b.arc(x, yy - 3 * s, 5 * s, 0, TAU); b.fill();
      if (srand() < 0.07) { b.fillStyle = TEAM[side]; b.fillRect(x - 1, yy - 22 * s, 2, 16 * s); b.fillRect(x - 1, yy - 22 * s, 14 * s * (side ? -1 : 1), 8 * s); }
    }
    // Reihen-Schatten für Tiefe
    b.fillStyle = "rgba(0,0,20,.18)"; b.fillRect(R.x0, cr.top + r * h + h - 3, R.x1 - R.x0, 3);
  }
  const g = b.createLinearGradient(0, cr.top, 0, cr.bot);
  g.addColorStop(0, "rgba(4,8,26,.55)"); g.addColorStop(1, "rgba(4,8,26,.12)");
  b.fillStyle = g; b.fillRect(R.x0, cr.top - 20, R.x1 - R.x0, cr.bot - cr.top + 24);
}

const SKIN = ["#e9b98f", "#c98b5e", "#8d5a3b", "#f3d2b3", "#a86f4a"];
const CROWD = {
  eis: { top: 112, bot: FT - 52, rows: 6, gaps: 0.1, base: "#24485e", alt: "#e9f7ff", skin: SKIN },
};

function pitch(b, R, c1, c2, lines = "rgba(255,255,255,.6)") {
  // Mähstreifen in Perspektive
  // Boden läuft vorne bis zum Bildrand durch (das Feld geht unter dem Bild weiter)
  const n = 16, kb = (R.y1 - VY) / (G - VY), at = (x, k) => W / 2 + (x - W / 2) * k;
  for (let i = -8; i < n + 8; i++) {
    const xa = i * W / n, xb = (i + 1) * W / n;
    b.beginPath(); b.moveTo(persp(xa), FT); b.lineTo(persp(xb), FT); b.lineTo(at(xb, kb), R.y1); b.lineTo(at(xa, kb), R.y1); b.closePath();
    b.fillStyle = i % 2 ? c1 : c2; b.fill();
  }
  // Licht von oben, hinten dunkler
  const g = b.createLinearGradient(0, FT, 0, G);
  g.addColorStop(0, "rgba(0,10,30,.38)"); g.addColorStop(0.4, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(255,255,255,.05)");
  b.fillStyle = g; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);   // unter G bleibt der helle Ton, sonst Kante
  const rg = b.createRadialGradient(W / 2, FT + 60, 40, W / 2, FT + 60, W * 0.6);
  rg.addColorStop(0, "rgba(255,255,230,.10)"); rg.addColorStop(1, "rgba(255,255,230,0)");
  b.fillStyle = rg; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);   // bis zum Bildrand, sonst Kante an der Bodenlinie
  if (!lines) return;
  fieldLines(b, lines, R);
}
// Feldlinien in echter Perspektive und echten Maßen. Man sieht das Feld von der Seitenlinie: die Spielebene (vorne, wo
// Spieler und Tore stehen) ist die Längsachse durch beide Tormitten, die vordere Hälfte liegt außerhalb des Bilds.
// Strafraum, Torraum, Elfmeterpunkt und Mittelkreis liegen deshalb um die Tore herum, hinten die Seitenlinie; nach vorne
// laufen die Linien unter dem Bildrand weiter.
function fieldLines(b, col, R) {
  const yb = FT + 14, ks = (yb - VY) / (G - VY);        // hintere Seitenlinie
  const gz = 1 / GK - 1;                                // Tortiefe (in c·z)
  const m = (W - 2 * GOAL_W) / 105;                     // Einheiten pro Meter: 105 m zwischen den Torlinien
  const c = (1 / ks - 1 - gz / 2) / (34 * m);           // Seitenlinie 34 m hinter der Achse
  const za = gz / 2 / c;                                // Achse durch die Tormitten
  const proj = (x, z) => { const k = 1 / (1 + c * (za + z)); return [W / 2 + (x - W / 2) * k, VY + (G - VY) * k]; };
  const path = pts => { b.beginPath(); pts.forEach(([x, z], i) => b[i ? "lineTo" : "moveTo"](...proj(x, z))); b.stroke(); };
  const arc = (cx, cz, r, a0, a1, n = 48) => { const pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } path(pts); };
  const spot = (x, z) => { const [sx, sy] = proj(x, z); b.beginPath(); b.ellipse(sx, sy, 6, 2.6, 0, 0, TAU); b.fill(); };
  const kb = (R.y1 + 20 - VY) / (G - VY), near = (1 / kb - 1) / c - za;   // near: unterer Bildrand (Linien laufen durch)
  const L = GOAL_W, Rr = W - GOAL_W, back = 34 * m;
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  b.strokeStyle = col; b.fillStyle = col; b.lineWidth = 3.5; b.lineJoin = "round"; b.lineCap = "round"; linien = col;
  path([[L, near], [L, back], [Rr, back], [Rr, near]]);               // Torlinien und Seitenlinie
  path([[W / 2, near], [W / 2, back]]);                              // Mittellinie
  arc(W / 2, 0, 9.15 * m, 0, TAU, 96); spot(W / 2, 0);            // Mittelkreis (vorne läuft er unter dem Bildrand weiter)
  [[L, 1], [Rr, -1]].forEach(([gx, d]) => {
    const pb = gx + d * 16.5 * m, ga = gx + d * 5.5 * m, ps = gx + d * 11 * m;
    path([[gx, 20.16 * m], [pb, 20.16 * m], [pb, -20.16 * m], [gx, -20.16 * m]]);   // Strafraum
    path([[gx, 9.16 * m], [ga, 9.16 * m], [ga, -9.16 * m], [gx, -9.16 * m]]);       // Torraum
    spot(ps, 0);                                                       // Elfmeterpunkt
    const t = Math.acos(5.5 / 9.15);                                   // Teilkreis vor dem Strafraum
    arc(ps, 0, 9.15 * m, d > 0 ? -t : Math.PI - t, d > 0 ? t : Math.PI + t, 24);
  });
  b.restore();
}
function front(b, R, turfCol, boardCol, glow, open = false) {
  if (open) {
    // Feld läuft durch: nach unten nur sanft dunkler, damit die Steuerung auf dem Handy lesbar bleibt
    const g = b.createLinearGradient(0, G + 8, 0, R.y1);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, boardCol + "a6");
    b.fillStyle = g; b.fillRect(R.x0, G + 8, R.x1 - R.x0, R.y1 - G - 8);
    return;
  }
  // Vordere Kante des Felds und Bande unten (dort liegt auf dem Handy die Steuerung)
  b.fillStyle = turfCol; b.fillRect(R.x0, G, R.x1 - R.x0, 34);
  b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(R.x0, G - 1, R.x1 - R.x0, 3);
  const g = b.createLinearGradient(0, G + 34, 0, R.y1);
  g.addColorStop(0, shade(boardCol, 0.1)); g.addColorStop(1, shade(boardCol, -0.5));
  b.fillStyle = g; b.fillRect(R.x0, G + 34, R.x1 - R.x0, R.y1 - G - 34);
  b.fillStyle = glow; b.fillRect(R.x0, G + 34, R.x1 - R.x0, 2);
}
function standsBlock(b, R, top, c1, c2) {
  const h = FT - 40 - top;
  const g = b.createLinearGradient(0, top, 0, FT - 40); g.addColorStop(0, c1); g.addColorStop(1, c2);
  b.fillStyle = g; b.fillRect(R.x0, top, R.x1 - R.x0, h);
  // Stufen
  for (let i = 1; i < 7; i++) { b.fillStyle = "rgba(0,0,0,.12)"; b.fillRect(R.x0, top + h * i / 7, R.x1 - R.x0, 2); }
  // Bande hinter dem Feld
  b.fillStyle = "#08102a"; b.fillRect(R.x0, FT - 40, R.x1 - R.x0, 40);
}

// Der Himmel steht für sich: bg nimmt auch einen anderen (stimmung.js)
function neonhimmel(b, R) {
  const sky = b.createLinearGradient(0, R.y0, 0, FT);
  sky.addColorStop(0, "#06011a"); sky.addColorStop(0.6, "#250a49"); sky.addColorStop(1, "#4c1068");
  b.fillStyle = sky; b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  b.fillStyle = "rgba(255,79,216,.16)"; b.beginPath(); b.arc(W * 0.72, 150, 96, 0, TAU); b.fill();
  b.fillStyle = "#ff8be8"; b.beginPath(); b.arc(W * 0.72, 150, 56, 0, TAU); b.fill();
}
function bgNeon(b, R, himmel = neonhimmel) {
  himmel(b, R);
  [[0.55, "#170935", 230], [1, "#0d0524", 130]].forEach(([depth, col, hy]) => {
    let x = R.x0;
    while (x < R.x1) {
      const w = 44 + srand() * 90, h = hy + srand() * 190 * depth;
      b.fillStyle = col; b.fillRect(x, FT - 40 - h, w, h + 40);
      for (let yy = FT - 30 - h; yy < FT - 50; yy += 16) for (let xx = x + 6; xx < x + w - 8; xx += 12) if (srand() > 0.65) { b.fillStyle = srand() > 0.5 ? "rgba(255,79,216,.6)" : "rgba(34,211,238,.5)"; b.fillRect(xx, yy, 5, 7); }
      x += w + 6;
    }
  });
  b.font = `34px ${displayFont()}`; b.textAlign = "center";
  [["HEAD", 260, 200, "#22d3ee"], ["STARS", W - 260, 180, "#ff4fd8"]].forEach(([t, x, y, c]) => { b.shadowColor = c; b.shadowBlur = 24; b.fillStyle = c; b.fillText(t, x, y); });
  b.shadowBlur = 0;
  b.fillStyle = "#120828"; b.fillRect(R.x0, FT - 10, R.x1 - R.x0, G - FT + 10);
  b.strokeStyle = "rgba(255,79,216,.45)"; b.lineWidth = 2;
  for (let i = 0; i < 9; i++) { const t = i / 8, y = FT + (G - FT) * t * t; b.beginPath(); b.moveTo(R.x0, y); b.lineTo(R.x1, y); b.stroke(); }
  for (let i = -24; i <= 24; i++) { b.beginPath(); b.moveTo(W / 2 + i * 44, FT); b.lineTo(W / 2 + i * 150, G); b.stroke(); }
  b.strokeStyle = "#22d3ee"; b.lineWidth = 4; b.shadowColor = "#22d3ee"; b.shadowBlur = 12;
  b.beginPath(); b.moveTo(W / 2, FT); b.lineTo(W / 2, G); b.stroke(); b.shadowBlur = 0;
  front(b, R, "#1c0c3a", "#0b0420", "rgba(255,79,216,.6)");
}
function bgEis(b, R) {
  const sky = b.createLinearGradient(0, R.y0, 0, FT);
  sky.addColorStop(0, "#03101b"); sky.addColorStop(1, "#0e2f42");
  b.fillStyle = sky; b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  b.strokeStyle = "#0a2433"; b.lineWidth = 10;
  for (let x = R.x0; x < R.x1; x += 150) { b.beginPath(); b.moveTo(x, R.y0); b.lineTo(x + 75, 100); b.lineTo(x + 150, R.y0); b.stroke(); }
  standsBlock(b, R, 104, "#11293a", "#17394f");
  b.fillStyle = "#dff3fb"; b.fillRect(R.x0, FT - 40, R.x1 - R.x0, 34);
  b.fillStyle = "#22d3ee"; b.fillRect(R.x0, FT - 8, R.x1 - R.x0, 3);
  const ice = b.createLinearGradient(0, FT, 0, G); ice.addColorStop(0, "#8fcfe6"); ice.addColorStop(1, "#e3f8ff");
  b.fillStyle = ice; b.fillRect(R.x0, FT - 5, R.x1 - R.x0, G - FT + 5);
  b.strokeStyle = "rgba(255,255,255,.6)"; b.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const x = R.x0 + srand() * (R.x1 - R.x0), y = FT + srand() * (G - FT); b.beginPath(); b.moveTo(x, y); b.lineTo(x + 40 + srand() * 60, y + srand() * 8); b.stroke(); }
  b.strokeStyle = "rgba(220,40,60,.65)"; b.lineWidth = 6; b.beginPath(); b.moveTo(W / 2, FT); b.lineTo(W / 2, G); b.stroke();
  b.strokeStyle = "rgba(34,120,220,.55)"; [W * 0.3, W * 0.7].forEach(x => { b.beginPath(); b.moveTo(persp(x), FT); b.lineTo(x, G); b.stroke(); });
  b.strokeStyle = "rgba(220,40,60,.65)"; b.lineWidth = 4; b.beginPath(); b.ellipse(W / 2, (FT + G) / 2, 120, 44, 0, 0, TAU); b.stroke();
  front(b, R, "#cdeefa", "#0d2b3c", "rgba(34,211,238,.5)");
}
function mondhimmel(b, R) {
  b.fillStyle = "#03030a"; b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 40);
  for (let i = 0; i < 260; i++) { const s = srand() * 2.5 + 0.5; b.fillStyle = `rgba(255,255,255,${0.3 + srand() * 0.7})`; b.fillRect(R.x0 + srand() * (R.x1 - R.x0), R.y0 + srand() * (FT - R.y0), s, s); }
}
function erde(b, ex, ey) {
  const eg = b.createRadialGradient(ex - 30, ey - 30, 10, ex, ey, 90); eg.addColorStop(0, "#5ab0ff"); eg.addColorStop(1, "#103a8a");
  b.fillStyle = "rgba(90,176,255,.18)"; b.beginPath(); b.arc(ex, ey, 104, 0, TAU); b.fill();
  b.fillStyle = eg; b.beginPath(); b.arc(ex, ey, 88, 0, TAU); b.fill();
  b.fillStyle = "#3ddc84"; [[-30, -20, 30], [25, 20, 26], [-5, 45, 16]].forEach(([dx, dy, r]) => { b.beginPath(); b.ellipse(ex + dx, ey + dy, r, r * 0.6, dx, 0, TAU); b.fill(); });
  b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(ex + 10, ey - 40, 40, 8, 0.2, 0, TAU); b.fill();
}
function bgMond(b, R, himmel = mondhimmel) {
  himmel(b, R);
  if (!R.ohne?.includes("erde")) erde(b, W * 0.76, 190);
  b.fillStyle = "#353745"; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 60) b.lineTo(x, FT - 30 - Math.abs(Math.sin(x * 0.007)) * 80); b.lineTo(R.x1, FT); b.fill();
  const gr = b.createLinearGradient(0, FT, 0, G); gr.addColorStop(0, "#6a6c7c"); gr.addColorStop(1, "#a5a7b4");
  b.fillStyle = gr; b.fillRect(R.x0, FT - 4, R.x1 - R.x0, G - FT + 4);
  for (let i = 0; i < 26; i++) { const x = R.x0 + srand() * (R.x1 - R.x0), y = FT + 20 + srand() * (G - FT - 30), r = 10 + srand() * 34; b.fillStyle = "rgba(0,0,0,.16)"; b.beginPath(); b.ellipse(x, y, r, r * 0.3, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(255,255,255,.12)"; b.beginPath(); b.ellipse(x, y + 3, r * 0.8, r * 0.2, 0, 0, Math.PI); b.fill(); }
  b.strokeStyle = "rgba(255,255,255,.4)"; b.lineWidth = 3; b.setLineDash([10, 10]); b.beginPath(); b.moveTo(W / 2, FT); b.lineTo(W / 2, G); b.stroke(); b.setLineDash([]);
  b.fillStyle = "#ddd"; b.fillRect(W / 2 - 2, FT - 110, 4, 110); b.fillStyle = COL.p1; b.fillRect(W / 2 + 2, FT - 110, 50, 16); b.fillStyle = COL.p2; b.fillRect(W / 2 + 2, FT - 94, 50, 16);
  front(b, R, "#8a8c99", "#1d1e28", "rgba(255,255,255,.25)");
}
const ART = makeArenaArt({ srand, FT, front, pitch });   // Vulkan, Skatepark, Tiefsee, Backrooms
const PLUS = { ...makeArenaPlus({ pitch, fieldLines, front }), ...makeArenaWelten({ pitch, fieldLines, front }) }; // mit eigenem Leben hinter dem Feld
const ARENA_BG = { stadion: PLUS.stadion.bg, strand: PLUS.strand.bg, neon: bgNeon, eis: bgEis, mond: bgMond, ...ART.bg, zug: PLUS.zug.bg, tisch: PLUS.tisch.bg, tempel: PLUS.tempel.bg };

function drawCrowd(ar, t, dt) {
  if (!crowdCanvas) return;
  const hype = crowdHype, cr = CROWD[ar], calm = reducedMotion();
  // ganze Tribüne hüpft leicht im Takt
  const j = quality === "high" && !calm ? -Math.abs(Math.sin(t * (4 + hype * 8))) * (0.6 + hype * 5) : 0;
  ctx.drawImage(crowdCanvas, crowdRect.x0, crowdRect.y0 + j, crowdRect.x1 - crowdRect.x0, crowdRect.y1 - crowdRect.y0);
  if (hype > 0.3 && quality === "high") {
    // Arme hoch: helle Punkte zucken über die Tribüne
    ctx.fillStyle = `rgba(255,255,255,${hype * 0.25})`;
    for (let i = 0; i < 40; i++) { const x = ((i * 97.3 + t * 40) % (W + 200)) - 100, y = cr.top + ((i * 37) % (cr.bot - cr.top)); ctx.fillRect(x, y - Math.abs(Math.sin(t * 9 + i)) * 6, 3, 8); }
  }
  // Kamerablitze
  if (!calm && Math.random() < (0.05 + hype * 0.5) * dt * 60) flashes.push({ x: rand(-200, W + 200), y: rand(crowdRect.y0 + 20, crowdRect.y1 - 10), t: 0.1 });
  ctx.globalCompositeOperation = "lighter";
  for (let i = flashes.length - 1; i >= 0; i--) {
    const f = flashes[i]; f.t -= dt; if (f.t <= 0) { flashes.splice(i, 1); continue; }
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 18); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(f.x - 18, f.y - 18, 36, 36);
  }
  ctx.globalCompositeOperation = "source-over";
}

function boards(st, t) {
  if (st.arena !== "eis") return;
  const y = FT - 38, h = 28;
  ctx.save(); ctx.beginPath(); ctx.rect(-900, y, W + 1800, h); ctx.clip();
  ctx.fillStyle = "#0b2533"; ctx.fillRect(-900, y, W + 1800, h);
  ctx.font = `17px ${displayFont()}`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  const msg = "HEADSTARS  •  ", /* i18n-ok: Marke */ sp = ctx.measureText(msg).width + 24, off = (t * 50) % sp;
  ctx.fillStyle = "rgba(140,220,255,.7)";
  for (let i = -9; i < 18; i++) ctx.fillText(msg, i * sp - off, y + h / 2 + 1);
  ctx.restore();
}

function lights(st, t) {
  if (quality !== "high") return;
  if (st.arena === "neon") {
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createLinearGradient(0, FT - 60, 0, G); g.addColorStop(0, "rgba(255,79,216,0)"); g.addColorStop(1, `rgba(255,79,216,${0.07 + Math.sin(t * 2) * 0.03})`);
    ctx.fillStyle = g; ctx.fillRect(-900, FT - 60, W + 1800, G - FT + 60);
    ctx.globalCompositeOperation = "source-over";
  }
}

/** Leben hinter dem Feld: eigene Kulisse (PLUS), sonst Publikum, Bande und Licht; view: gezeigter Stand (Wiederholung) */
function scenery(st, view, t, dt, x0, x1, y0, warm) {
  const plus = PLUS[st.arena], s = { st, view, el: view.el ?? st.el, t, x0: x0 - 60, x1: x1 + 60, y0: y0 - 60, goalT: cheer.t, goalI: cheer.i, calm: reducedMotion(), warm: !!warm, ohne: stimmung?.ohne || [], zwischen: stimmung?.zwischen || {}, ...sicht(), top: warm ? (warm.bar - base.oy) / base.s : hudY() + 56 };
  if (plus) { ctx.save(); plus[quality === "high" ? "mid" : "lite"](ctx, s); ctx.restore(); } else { drawCrowd(st.arena, t, dt); boards(st, t); lights(st, t); }
  if (stimmung) stimmungMalen(ctx, { ...s, hi: quality === "high", ball: view.b }, bgR, stimmung);
}

// ---------- Tore ----------
// Räumlich: vorderer Rahmen (Pfosten an der Torlinie, obere Stange) liegt dort, wo die Physik ihn hat. Dahinter, nach oben
// und leicht zur Mitte versetzt wie der Boden in der Perspektive (pitch), der hintere Rahmen. Rückwand, hinteres
// Seitennetz und Dach liegen hinter dem Ball, das vordere Seitennetz und die Querlatte davor: Der Ball fliegt sichtbar ins Tor.
const GZ = 46, GK = 1 - 0.18 * GZ / (G - FT);   // Tiefe des Tors auf dem Bildschirm, Verkleinerung nach hinten
const far = (x, y) => [W / 2 + (x - W / 2) * GK, y - GZ];
function netOffset(side, x, y) {
  // Netz beult sich am Einschlagpunkt nach außen und schwingt aus
  const nh = netHit[side];
  if (nh.t > 1.4) return 0;
  const d = Math.abs(y - nh.y);
  return Math.max(0, Math.sin(nh.t * 16 + 0.6) * Math.exp(-nh.t * 3.5)) * 26 * nh.p * Math.exp(-(d * d) / 9000) * x;
}
/** Rohr mit Kontur, Grundfarbe, Glanz- und Schattenkante */
function tube(x1, y1, x2, y2, w, dim = 0) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  ctx.lineCap = "round";
  ctx.strokeStyle = INK; ctx.lineWidth = w + 3.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = dim ? shade("#e8eef8", -dim) : "#e8eef8"; ctx.lineWidth = w; ctx.stroke();
  const o = w * 0.22;
  ctx.strokeStyle = "rgba(20,30,70,.22)"; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.moveTo(x1 - nx * o, y1 - ny * o); ctx.lineTo(x2 - nx * o, y2 - ny * o); ctx.stroke();
  ctx.strokeStyle = dim ? "rgba(255,255,255,.55)" : "#fff"; ctx.lineWidth = w * 0.28; ctx.beginPath(); ctx.moveTo(x1 + nx * o, y1 + ny * o); ctx.lineTo(x2 + nx * o, y2 + ny * o); ctx.stroke();
}
/** Rautennetz über einem Viereck (a oben vorn, b oben hinten, c unten hinten, e unten vorn); bulge(u, y) verschiebt waagerecht.
 *  Alle Linien einer Richtung in einem Pfad (zwei Striche je Fläche statt einer je Linie): Linien einer Richtung kreuzen
 *  sich nicht, die Kreuzungen der beiden Richtungen bleiben doppelt so hell */
function netQuad(A, B, Cc, E, n, alpha, bulge) {
  ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.lineWidth = 1.3;
  const m = n * 2, steps = 14;
  for (const dir of NET_DIRS) {
    ctx.beginPath();
    for (let k = -m; k <= m; k++) {
      let on = false;
      for (let i = 0; i <= steps; i++) {
        const v = i / steps, u = (k / m) + dir * v * (n / m) * 1.6;
        if (u < 0 || u > 1) { on = false; continue; }
        const tx = A[0] + (B[0] - A[0]) * u, ty = A[1] + (B[1] - A[1]) * u, bx = E[0] + (Cc[0] - E[0]) * u, by2 = E[1] + (Cc[1] - E[1]) * u;
        const x0 = tx + (bx - tx) * v, y = ty + (by2 - ty) * v, x = x0 + (bulge ? bulge(u, y) : 0);
        if (!on) { ctx.moveTo(x, y); on = true; } else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }
}
const NET_DIRS = [1, -1];
function goalGeom(st, side) {
  const by = barY(st, side) + PX.goalLift(st, side), d = side ? -1 : 1, gl = side ? W - GOAL_W : GOAL_W, xb = side ? W - 8 : 8;
  return { by, d, gl, xb, fGlT: far(gl, by), fGlB: far(gl, G), fXbT: far(xb, by), fXbB: far(xb, G) };
}
function goalBack(st, side, t) {
  const g = goalGeom(st, side);
  // ruhig (kein Netzeinschlag, kein Riesentor): aus dem Zwischenbild
  if (goalSprite(0, side, g.by, netHit[side].t > 1.4 && !(st.bigGoal[side] > 0), () => goalBackDraw(st, side, t, g))) return;
  goalBackDraw(st, side, t, g);
}
function goalBackDraw(st, side, t, g) {
  const { by, d, gl, xb } = g;
  ctx.save(); ctx.lineJoin = "round";
  // Schatten des Tors auf dem Boden und dunkler Innenraum
  ctx.fillStyle = "rgba(0,0,20,.28)";
  ctx.beginPath(); ctx.moveTo(gl, G); ctx.lineTo(xb, G); ctx.lineTo(...g.fXbB); ctx.lineTo(...g.fGlB); ctx.closePath(); ctx.fill();
  const inner = ctx.createLinearGradient(gl, 0, xb, 0); inner.addColorStop(0, "rgba(0,0,20,.10)"); inner.addColorStop(1, "rgba(0,0,20,.32)");
  ctx.fillStyle = inner; ctx.beginPath(); ctx.moveTo(...g.fGlT); ctx.lineTo(...g.fXbT); ctx.lineTo(...g.fXbB); ctx.lineTo(...g.fGlB); ctx.closePath(); ctx.fill();
  PX.drawBigGoal(ctx, st, side, g, t);   // Riesentor: Leuchten auf der Netzfläche, die Netzlinien liegen darüber
  const bul = (u, y) => -d * netOffset(side, u, y);
  // Rückwand (zwischen hinterer Stütze vorn und hinten), hinteres Seitennetz, Dach
  netQuad([xb, by], g.fXbT, g.fXbB, [xb, G], 3, 0.35);
  netQuad(g.fGlT, g.fXbT, g.fXbB, g.fGlB, 6, 0.38, bul);
  netQuad([gl, by], [xb, by], g.fXbT, g.fGlT, 6, 0.3);
  // hinterer Rahmen, etwas dunkler (weiter weg)
  tube(...g.fGlB, ...g.fGlT, 7, 0.12); tube(...g.fGlT, ...g.fXbT, 6, 0.12); tube(...g.fXbT, ...g.fXbB, 5, 0.14);
  tube(...g.fXbB, ...g.fGlB, 4, 0.16); tube(xb, G, ...g.fXbB, 4, 0.16); tube(xb, by, ...g.fXbT, 4, 0.14);
  ctx.restore();
}
function goalFront(st, side, t) {
  const g = goalGeom(st, side);
  const big = st.bigGoal[side] > 0;
  // ruhig (Latte schwingt nicht, kein Netzeinschlag, kein Riesentor): aus dem Zwischenbild; die Torwand kommt danach
  if (!goalSprite(1, side, g.by, barWob[side] >= 0.6 && netHit[side].t > 1.4 && !big, () => goalFrontDraw(st, side, t, g, false))) goalFrontDraw(st, side, t, g, big);
  PX.drawWall(ctx, st, side, g.by, t);
}
function goalFrontDraw(st, side, t, g, big) {
  const { by, d, gl, xb } = g;
  const w = barWob[side] < 0.6 ? Math.sin(barWob[side] * 60) * Math.exp(-barWob[side] * 8) * 4 : 0;
  ctx.save(); ctx.lineJoin = "round";
  // vorderes Seitennetz: fein, der Ball dahinter bleibt gut zu sehen
  netQuad([gl, by + w], [xb, by], [xb, G], [gl, G], 6, 0.26, (u, y) => -d * netOffset(side, u, y) * 0.6);
  // Querlatte (von vorn nach hinten), hintere Stütze vorn, Bodenstange vorn
  tube(gl, by + w, g.fGlT[0], g.fGlT[1], 8, 0.04);
  tube(xb, by, xb, G, 5, 0.06);
  tube(gl, G, xb, G, 4, 0.08);
  // obere Stange (Physik: Latte) und Pfosten an der Torlinie
  tube(gl, by + w, xb, by, 9);
  tube(gl, by + w, gl, G, 10);
  // Pfostenfuß
  ctx.fillStyle = "rgba(0,0,20,.25)"; ctx.beginPath(); ctx.ellipse(gl, G + 2, 12, 3.5, 0, 0, TAU); ctx.fill();
  if (big) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(255,79,216,${(0.25 + Math.sin(t * 10) * 0.12) * PX.puEndFade()})`; ctx.fillRect(Math.min(gl, xb), by - 8, GOAL_W, 16); ctx.globalCompositeOperation = "source-over"; }
  ctx.restore();
}
// Zwischenbild eines ruhenden Tors (hinten bzw. vorne, je Seite): Netz und Rohre sind gut 100 Striche je Tor und Bild.
// Nur bei ruhender Kamera (Zoom 1, Wackeln unter einem halben Pixel): dann liegt das Tor in Gerätepixeln fest, das Bild
// wird mit derselben Abbildung gezeichnet (Nachkommaanteil der Lage eingerechnet) und ganzzahlig aufkopiert, also
// pixelgleich bis auf Rundung. Getroffene Tore und die Wiederholung zeichnet das Tor direkt.
let camRest = false, camLive = false, camA = 1, camE = 0, camF = 0, camW = 0, camKey = "";
const goalCache = [null, null, null, null];
function goalSprite(layer, side, by, still, draw) {
  if (!still || (!camRest && !camLive)) return false;
  const x0 = side ? W - GOAL_W - 44 : -14, x1 = side ? W + 14 : GOAL_W + 44, y0 = by - 74, y1 = G + 14;
  const key = by + "|" + camKey;
  let c = goalCache[layer * 2 + side];
  // Wackeln und Kamerafahrt im Spiel: dasselbe Bild in Weltkoordinaten (fährt und wackelt mit, spart zwei Drittel der Striche)
  if (!camRest) {
    if (!c || c.key !== key) return false;
    ctx.drawImage(c.cv, (c.px - camE) / camA, (c.py - camF) / camA, c.cv.width / camA, c.cv.height / camA); return true;
  }
  if (!c || c.key !== key) {
    const px = Math.floor(camA * x0 + camE), py = Math.floor(camA * y0 + camF);
    const cv2 = (c && c.cv) || document.createElement("canvas");
    cv2.width = Math.ceil(camA * (x1 - x0)) + 2; cv2.height = Math.ceil(camA * (y1 - y0)) + 2;
    c = goalCache[layer * 2 + side] = { cv: cv2, key, px, py };
    const main = ctx;
    ctx = cv2.getContext("2d");
    ctx.setTransform(camA, 0, 0, camA, camE - px, camF - py);
    ctx.lineCap = "round";   // das Netz erbt die Linienenden; im Spiel stehen sie nach den ersten Funken auf "round"
    try { draw(); } finally { ctx = main; }
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c.cv, c.px, c.py); ctx.restore();
  return true;
}

// ---------- Spieler ----------
function drawPlayerBase(p) {
  const r = pr(p), col = TEAM[p.i];
  const foot = p.y + (FOOT + SR) * p.sc;
  const sh = clamp(1 - (G - foot) / 420, 0.25, 1);
  ctx.fillStyle = `rgba(0,0,20,${0.32 * sh})`; ctx.beginPath(); ctx.ellipse(p.x, G + 3, r * 0.95 * sh, 9 * sh, 0, 0, TAU); ctx.fill();
  // dünner Team-Ring am Boden
  ctx.strokeStyle = col; ctx.globalAlpha = 0.75 * sh; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(p.x, G + 3, r * 1.05, 11, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
}
// Kosmetik der beiden Spieler ({ shoes, goalfx }) und stummgeschaltete Emotes, gesetzt zum Anpfiff
let matchCos = [{}, {}], muted = [false, false];
export function setMatchCos(cos, mute = [false, false]) { matchCos = [cos?.[0] || {}, cos?.[1] || {}]; muted = mute; }
export const setMuted = m => { muted = m; };
/** Sprechblase von Spieler i erst nach ms zeichnen: so lange fliegt das Emote aus der Leiste zu ihm (ui/emotes.js) */
const bubbleFrom = [0, 0];
export function holdBubble(i, ms) { bubbleFrom[i] = performance.now() + ms; }
const BUBBLE_PX = 40;   // Mindesthöhe am Handy
/** Mitte und Maßstab der Sprechblase (Breite w). Am Handy größer: sie wächst von der Spitze aus nach oben und bleibt im Bild */
export function bubbleAt(p, w = 68) {
  const k = band > 0 ? Math.max(1, BUBBLE_PX / (48 * base.s)) : 1, half = w / 2 * k + 6;
  const x = p.x + p.dir * (pr(p) * 0.7 + 16 * (k - 1)), y = p.y - pr(p) - 62 - 36 * (k - 1);
  return k === 1 ? { x, y, k } : { x: clamp(x, half - base.ox / base.s, (cw - base.ox) / base.s - half), y: Math.max(y, visTop() + 26 * k + 6), k };
}
// Figur-Emotes (nach Meme-Trends, schlichte Grafik): Bewegung des Kopfes (dx, dy, rot, sc, dir) und Zeichnungen
// dahinter (back), auf dem Gesicht (face, gleiche Koordinaten wie der Kopf) und davor (front). e = ein/aus geblendet 0..1
function shades(x, y, r, dir) {
  const cx = x + dir * r * 0.14, ey = y - r * 0.02, es = r * 0.22;
  ctx.fillStyle = INK;
  for (const s of [-1, 1]) { const ex = cx + s * r * 0.27; roundRect(ex - es * 1.05, ey - es * 0.75, es * 2.1, es * 1.4, es * 0.5); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(cx - r * 0.1, ey - es * 0.3); ctx.lineTo(cx + r * 0.1, ey - es * 0.3); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = r * 0.05;
  for (const s of [-1, 1]) { const ex = cx + s * r * 0.27; ctx.beginPath(); ctx.moveTo(ex - es * 0.6, ey - es * 0.35); ctx.lineTo(ex - es * 0.15, ey - es * 0.35); ctx.stroke(); }
}
const EMOTE_FX = {
  "67": (p, r, k, e) => { const w = Math.sin(k * 9); return { rot: w * 0.22 * e, dx: w * 7 * e, dy: -Math.abs(Math.cos(k * 9)) * 6 * e }; },
  crash: (p, r, k, e) => ({
    dx: Math.sin(k * 38) * 3 * e, rot: Math.sin(k * 31) * 0.05 * e,
    face: () => { ctx.globalAlpha = 0.35 * e; ctx.fillStyle = "#ff3b30"; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; },
    front: () => {
      for (let j = 0; j < 3; j++) {
        const ph = (k * 1.6 + j / 3) % 1;
        ctx.globalAlpha = (1 - ph) * e * 0.85; ctx.fillStyle = "#fff"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x + (j - 1) * r * 0.55 + Math.sin(ph * 8) * 4, p.y - r - ph * 42, 5 + ph * 9, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  }),
  lockin: (p, r, k, e) => ({
    sc: 1 + 0.08 * e, mood: "angry",
    front: () => {
      // Speedlines zur Seite, Schloss über dem Kopf schnappt zu
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3; ctx.lineCap = "round";
      for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + k * 0.6, d0 = r * 1.35, d1 = d0 + 14 + 10 * Math.sin(k * 20 + j); ctx.globalAlpha = 0.7 * e; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * d0, p.y + Math.sin(a) * d0); ctx.lineTo(p.x + Math.cos(a) * d1, p.y + Math.sin(a) * d1); ctx.stroke(); }
      ctx.globalAlpha = e;
      const lx = p.x - p.dir * r * 1.2, ly = p.y - r * 1.1, shut = Math.min(1, Math.max(0, (k - 0.25) * 5)), up = (1 - shut) * 8;
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(lx, ly - 6 - up, 8, Math.PI, 0); ctx.lineTo(lx + 8, ly - up + (shut ? 0 : -2)); ctx.moveTo(lx - 8, ly - 6 - up); ctx.lineTo(lx - 8, ly); ctx.stroke();
      ctx.fillStyle = COL.gold; ctx.lineWidth = 3; roundRect(lx - 12, ly - 2, 24, 20, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(lx, ly + 7, 3, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    },
  }),
  peak: (p, r, k, e) => {
    const h = 46 * (1 - (1 - e) ** 3), w = r * 1.9, pw = r * 0.75, gy = Math.max(G, p.y + r), top = gy - h;
    return {
      dy: -h, feet: true,
      back: () => {
        if (h < 1) return;
        ctx.lineJoin = "round"; ctx.strokeStyle = INK;
        // Berg mit kleinem Plateau (darauf stehen Kopf und Schuh), Schneekappe
        ctx.beginPath(); ctx.moveTo(p.x - w, gy); ctx.lineTo(p.x - pw, top); ctx.lineTo(p.x + pw, top); ctx.lineTo(p.x + w, gy); ctx.closePath();
        const g = ctx.createLinearGradient(0, top, 0, gy); g.addColorStop(0, "#9aa7c4"); g.addColorStop(1, "#4b5670");
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
        const sy = top + h * 0.4, sx = pw + (w - pw) * 0.4;
        ctx.beginPath(); ctx.moveTo(p.x - pw, top); ctx.lineTo(p.x + pw, top); ctx.lineTo(p.x + sx, sy);
        for (let j = 1; j < 6; j++) ctx.lineTo(p.x + sx - sx * 2 * j / 6, sy + (j % 2 ? -6 : 2));
        ctx.lineTo(p.x - sx, sy); ctx.closePath(); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
        // Fahne am Hang hinter dem Kopf
        const off = r * 1.3, qx = p.x - p.dir * off, qb = top + (off - pw) / (w - pw) * h, ph = r * 2.9 * e, wv = Math.sin(k * 10) * 4;
        ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(qx, qb); ctx.lineTo(qx, qb - ph); ctx.stroke();
        ctx.fillStyle = TEAM[p.i]; ctx.beginPath(); ctx.moveTo(qx, qb - ph); ctx.quadraticCurveTo(qx - p.dir * 14, qb - ph - 3 + wv, qx - p.dir * 28, qb - ph + 2 + wv * 0.5); ctx.lineTo(qx - p.dir * 28, qb - ph + 18 + wv * 0.5); ctx.quadraticCurveTo(qx - p.dir * 14, qb - ph + 15 + wv, qx, qb - ph + 18); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
      },
    };
  },
  bait: (p, r, k, e) => ({
    front: () => {
      const bx = p.x + p.dir * r * 0.6, by = p.y - r * 0.1, tx = bx + p.dir * r * 1.9 * e, ty = by - r * 1.5 * e;
      ctx.lineCap = "round";
      for (const [w, c] of [[8, INK], [4.5, "#9a5f2c"]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke(); }
      ctx.fillStyle = "#c9ced8"; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bx + (tx - bx) * 0.18, by + (ty - by) * 0.18 + 6, 6, 0, TAU); ctx.fill(); ctx.stroke();
      const hx = tx + Math.sin(k * 3) * 6, hy = ty + 46 * e + Math.sin(k * 5) * 5;
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.fillStyle = "#ff8fb1"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(hx, hy + 6, 4, 8, Math.sin(k * 9) * 0.5, 0, TAU); ctx.fill(); ctx.stroke();
    },
  }),
  unbothered: (p, r, k, e) => ({ dir: -p.dir, rot: -p.dir * 0.1 * e, face: () => shades(p.x, p.y, r, -p.dir) }),
  mog: (p, r, k, e) => ({
    sc: 1 + 0.35 * e, dy: -4 * e,
    back: () => { ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(p.x + p.dir * r * 2.2 * e, G - 3, r * 2.2 * e + 1, 9, 0, 0, TAU); ctx.fill(); },
  }),
  aura: (p, r, k, e, t) => ({
    dy: -(10 + Math.sin(k * 4) * 3) * e,
    back: () => {
      ctx.globalCompositeOperation = "lighter";
      const rr = r * (1.9 + Math.sin(t * 6) * 0.1), y = p.y - 10 * e;
      const g = ctx.createRadialGradient(p.x, y, r * 0.6, p.x, y, rr);
      g.addColorStop(0, `rgba(255,216,74,${0.8 * e})`); g.addColorStop(1, "rgba(255,216,74,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, y, rr, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    },
    face: () => shades(p.x, p.y, r, p.dir),
    front: () => {
      for (let j = 0; j < 5; j++) {
        const a = t * 2 + j * TAU / 5, d = r * 1.45;
        starShape(p.x + Math.cos(a) * d, p.y - 10 * e + Math.sin(a) * d * 0.8, 6 + 2 * Math.sin(t * 8 + j), a);
        ctx.globalAlpha = e; ctx.fillStyle = COL.gold; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1;
      }
    },
  }),
};
// Kopf-Reaktion nach einer Torexplosion des Gegners (oder eigene, z. B. Sonnenbrille)
function reactAnim(p, r) {
  const rc = react[p.i]; if (!rc || rc.t < 0 || !REACT[rc.kind]) return null;
  return REACT[rc.kind](p, r, rc.t, clamp(Math.min(rc.t * 6, (REACT_DUR - rc.t) * 3), 0, 1));
}
function mergeFx(a, b) {
  if (!a || !b) return a || b;
  const both = k => (a[k] && b[k] ? c => { a[k](c); b[k](c); } : a[k] || b[k]);
  return { dx: (a.dx || 0) + (b.dx || 0), dy: (a.dy || 0) + (b.dy || 0), rot: (a.rot || 0) + (b.rot || 0), sc: (a.sc || 1) * (b.sc || 1), dir: a.dir || b.dir, mood: a.mood || b.mood, feet: a.feet || b.feet, back: both("back"), face: both("face"), front: both("front") };
}
function emoteAnim(p, r, t) {
  if (!p.emo || !p.emo.startsWith("emote:") || p.emoT <= 0 || muted[p.i]) return null;
  const c = cosById(p.emo), f = c && EMOTE_FX[c.fx]; if (!f) return null;
  const k = 2.2 - p.emoT, e = Math.min(1, k * 5, p.emoT * 4);
  return f(p, r, k, e, t);
}
/** Kurz vor dem Anpfiff: großer Pfeil über der eigenen Figur, auch auf dem Handy gut zu sehen */
function startMark(p, text, t) {
  const fs = Math.max(34, 20 / base.s), y = p.y - pr(p) - 22 + Math.sin(t * 9) * 5, h = fs * 0.5;
  ctx.save(); ctx.fillStyle = TEAM[p.i]; ctx.strokeStyle = INK; ctx.lineJoin = "round"; ctx.lineWidth = fs * 0.14;
  ctx.beginPath(); ctx.moveTo(p.x - h * 1.1, y - h); ctx.lineTo(p.x + h * 1.1, y - h); ctx.lineTo(p.x, y); ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.font = `${fs}px ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.lineWidth = fs * 0.26;
  ctx.strokeText(text, p.x, y - h - fs * 0.22); ctx.fillText(text, p.x, y - h - fs * 0.22);
  ctx.restore();
}
function drawPlayer(st, p, t, label) {
  const c = charById(p.ch), r = pr(p), col = TEAM[p.i];
  const s = shoePos(p);
  // Super bereit: Aura hinter dem Kopf (Feuerschuss-Power-up: brennender Schuh, powerup-fx.js)
  if (p.armed > 0) {
    const sc = SUPERS[c.super].col;
    ctx.globalCompositeOperation = "lighter";
    const rr = r * (1.55 + Math.sin(t * 10) * 0.08);
    const g = ctx.createRadialGradient(p.x, p.y, r * 0.8, p.x, p.y, rr);
    g.addColorStop(0, sc + "cc"); g.addColorStop(1, sc + "00");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, TAU); ctx.fill();
    for (let k = 0; k < 6; k++) { const a = t * 3 + k * TAU / 6; ctx.fillStyle = sc; ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * r * 1.25, p.y + Math.sin(a) * r * 1.25, 3.5, 0, TAU); ctx.fill(); }
    ctx.globalCompositeOperation = "source-over";
  }
  // Kopf staucht sich bei Kopfball / Landung
  const hq = headSq[p.i] > 0 ? Math.sin((1 - headSq[p.i] / 0.18) * Math.PI) * 0.16 : 0;
  const lq = p.land > 0 ? p.land * 0.9 : 0;
  let sqY = 1 - Math.max(hq, lq), sqX = 1 + Math.max(hq, lq) * 0.7;
  // Lebendiger: im Steigen strecken, beim Laufen in die Richtung lehnen, Grätsche nach hinten kippen, Bombe gestreckt
  let rot = 0, dy = 0;
  if (p.bomb) { sqY *= 1.14; sqX *= 0.88; rot = Math.sin(t * 40) * 0.05; }
  else if (p.slide > 0) { rot = -p.slideDir * 0.34; dy = 9 * p.sc; sqY *= 0.94; sqX *= 1.04; }
  else if (!p.onG) { const k = clamp(-p.vy / 1000, -0.6, 1); sqY *= 1 + k * 0.08; sqX *= 1 - k * 0.05; rot = clamp(p.vx / 700, -1, 1) * 0.06; }
  else rot = clamp(p.vx / 600, -1, 1) * 0.09;
  // Riesenkopf und Mini federn beim Wachsen bzw. Schrumpfen
  const wob = PX.headWobble(p); sqX *= 1 + wob; sqY *= 1 - wob;
  // Grätsche: Spur am Boden
  if (p.slide > 0) {
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = "rgba(255,255,255,.55)";
    for (let k = 1; k <= 3; k++) { const lx = p.x - p.slideDir * (r * 0.6 + k * 22); ctx.beginPath(); ctx.ellipse(lx, G - 4, 18 - k * 3, 3, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // Arschbombe: Speedlines über dem Kopf
  if (p.bomb) {
    ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (let k = -2; k <= 2; k++) { const lx = p.x + k * r * 0.35, len = r * (0.8 + 0.3 * Math.abs(Math.sin(t * 30 + k))); ctx.beginPath(); ctx.moveTo(lx, p.y - r - 10); ctx.lineTo(lx, p.y - r - 10 - len); ctx.stroke(); }
    ctx.restore();
  }
  // Emote / Reaktion: Hintergrund zuerst (z. B. Berg unter Kopf und Schuh)
  const ea = mergeFx(emoteAnim(p, r, t), reactAnim(p, r));
  if (ea?.back) { ctx.save(); ea.back(ctx); ctx.restore(); }
  const fy = ea?.feet ? ea.dy || 0 : 0; // Schuh geht mit (Berg)
  const mc = matchCos[p.i] || {};
  // Schuh: liegt über dem Kopf (nach dem Kopf gezeichnet), Lage und Drehung aus der Physik (shoe.js)
  const shoe = () => {
    const g = shoeGeo(p), sr = SR * SHOE.size * p.sc * PX.bootScale(p);   // Riesenschuh: wie die Kapsel (shoeDims)
    drawWornShoe(ctx, mc.shoes, g.x - g.ux * sr * 0.35, g.y - g.uy * sr * 0.35 + fy, sr, g.dir, col, -g.dir * g.tilt, t);
  };
  let dx = 0;
  if (ea) { dx = ea.dx || 0; dy += ea.dy || 0; rot += ea.rot || 0; sqX *= ea.sc || 1; sqY *= ea.sc || 1; }
  ctx.save();
  ctx.translate(p.x + dx, p.y + r + dy); ctx.rotate(rot); ctx.scale(sqX, sqY); ctx.translate(-p.x, -p.y - r);
  const b = st.b;
  const look = Math.atan2(b.y - p.y, b.x - p.x);
  const blink = Math.sin(t * 1.3 + p.i * 2) > 0.985;
  drawHead(ctx, p.ch, p.x, p.y, r, { dir: ea?.dir || p.dir, look, mood: p.stun > 0 ? "sad" : ea?.mood || p.mood, blink, effort: p.lgS === 1, frozen: p.frz > 0, t: t + p.i * 3 });
  if (ea?.face) { ctx.save(); ea.face(ctx); ctx.restore(); }
  ctx.restore();
  shoe();
  PX.drawPuPlayer(ctx, st, p, t);
  if (ea?.front) { ctx.save(); ctx.translate(dx, dy); ea.front(ctx); ctx.restore(); }
  if (p.frz > 0) drawIce(p, r, s, t);
  if (p.yarnT > 0) drawYarn(p, r, t);
  if (p.sadT > 0) drawCloud(p.x, p.y - r * 1.45, r * 0.42, t);
  if (p.charmT > 0) {
    const ex = p.x + p.dir * r * 0.14;
    [-1, 1].forEach(k => { heartShape(ex + k * r * 0.27, p.y - r * 0.02, r * 0.2); ctx.fillStyle = "#ff4f9a"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); });
    if (Math.random() < 0.08) P({ type: "heart", x: p.x + rand(-20, 20), y: p.y - r, vy: -50, life: 0.9, max: 0.9, size: 7, col: "#ff4f9a" });
  }
  if (p.confT > 0) {
    ctx.save(); ctx.strokeStyle = "#b28cff"; ctx.lineWidth = 3;
    for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let n = 0; n < 24; n++) { const a = t * 8 + k * Math.PI + n * 0.3, rr = 4 + n * 0.6; ctx.lineTo(p.x + (k ? 18 : -18) + Math.cos(a) * rr, p.y - r * 1.2 + Math.sin(a) * rr * 0.6); } ctx.stroke(); }
    ctx.restore();
  }
  if (p.stun > 0) {
    for (let k = 0; k < 3; k++) { const a = t * 6 + k * TAU / 3; starShape(p.x + Math.cos(a) * r * 0.8, p.y - r * 1.15 + Math.sin(a) * 8, 8, a); ctx.fillStyle = COL.gold; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  PX.drawPuBadges(ctx, st, p, t);
  // Marker nur am Anfang (main blendet ihn aus)
  if (label && label.a > 0) {
    const fs = label.big ? Math.max(20, 11 / base.s) : 15, my = p.y - r - (label.big ? 44 : 30) - (p.stun > 0 ? 14 : 0);   // big: auch auf kleinen Bildschirmen lesbar
    ctx.save(); ctx.globalAlpha = label.a;
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(p.x - 9, my + 6); ctx.lineTo(p.x + 9, my + 6); ctx.lineTo(p.x, my + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `${fs}px ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.lineWidth = fs / 3; ctx.strokeText(label.t, p.x, my + 2); ctx.fillText(label.t, p.x, my + 2);
    ctx.restore();
  }
}
/** Sprechblase, vor den Figuren gezeichnet: so verdeckt sie nie eine Figur oder den Ball */
function drawBubble(p) {
  if (!p.emo || !(p.emoT > 0) || muted[p.i] || performance.now() < bubbleFrom[p.i]) return;
  const a = Math.min(1, p.emoT * 3), pop = 1 + Math.max(0, p.emoT - 1.9) * 2;
  const ec = cosById(p.emo), txt = ec?.kind === "emote" ? ec.label : null;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = txt || p.emo.length > 2 ? `22px ${displayFont()}` : "30px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji'";
  const bw = txt ? Math.max(68, ctx.measureText(txt).width + 28) : 68;
  const { x, y, k } = bubbleAt(p, bw);
  ctx.translate(x, y); ctx.scale(pop * k, pop * k);
  ctx.fillStyle = "#fff"; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = "round";
  roundRect(-bw / 2, -26, bw, 48, 18); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-p.dir * 4, 21); ctx.lineTo(-p.dir * 16, 36); ctx.lineTo(p.dir * 8, 21); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.fillRect(-p.dir * 6 - 6, 17, 16, 6);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = INK;
  if (txt && /^\p{Extended_Pictographic}/u.test(txt)) ctx.font = "30px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji'";
  const glyph = ec ? ec.glyph : p.emo;
  // Einzelnes Emoji als Bild: Farbschrift bei fahrender Kamera jedes Bild in neuer Größe zu rastern ist teuer
  if (!txt && glyph.length <= 4 && !/^[ -~]+$/.test(glyph)) blit(ctx, ebene("emo-" + glyph, -24, -24, 24, 24, c2 => { c2.font = ctx.font; c2.textAlign = "center"; c2.textBaseline = "middle"; c2.fillStyle = INK; c2.fillText(glyph, 0, 0); }, 1.4 * k));
  else ctx.fillText(txt || glyph, 0, 0);
  ctx.restore();
}
// Eisschale um Kopf und Fuß: Kristall-Facetten, Glanz, Eiszapfen, Risse kurz vorm Auftauen
const ICE_CRACK = [[[0.1, -1.2], [0.25, -0.5], [0.05, 0]], [[1.1, 0.1], [0.45, 0.2], [0.2, 0.55]], [[-1.1, 0.5], [-0.5, 0.25], [-0.3, -0.3]]];
const ICE_SHAPE = [0, 1].map(i => { seedN = 4242 + i * 99; return Array.from({ length: 11 }, (_, k) => ({ a: k / 11 * TAU + (srand() - 0.5) * 0.35, r: 1.16 + srand() * 0.22 })); });
function drawIce(p, r, s, _t) {
  const pts = ICE_SHAPE[p.i], cy = p.y + r * 0.18, a = clamp(p.frz / 0.25, 0, 1), jit = PX.iceJit(p.i);
  ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * a; ctx.lineJoin = "round";
  if (jit) ctx.translate(rand(-jit, jit), rand(-jit * 0.5, jit * 0.5));
  ctx.beginPath(); pts.forEach((q, n) => { const x = p.x + Math.cos(q.a) * r * q.r, y = cy + Math.sin(q.a) * r * q.r * 1.12; n ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
  const g = ctx.createLinearGradient(p.x - r, cy - r, p.x + r, cy + r);
  g.addColorStop(0, "rgba(225,248,255,.72)"); g.addColorStop(0.5, "rgba(150,215,245,.45)"); g.addColorStop(1, "rgba(90,170,230,.6)");
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "rgba(40,110,170,.55)"; ctx.lineWidth = 1.5; ctx.stroke();
  // Facetten
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.6; ctx.beginPath();
  for (let k = 0; k < pts.length; k += 2) { const q = pts[k]; ctx.moveTo(p.x + Math.cos(q.a) * r * q.r, cy + Math.sin(q.a) * r * q.r * 1.12); ctx.lineTo(p.x + Math.cos(q.a + 0.4) * r * 0.45, cy + Math.sin(q.a + 0.4) * r * 0.5); }
  ctx.stroke();
  // Glanzstreifen
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.beginPath(); ctx.ellipse(p.x - r * 0.55, cy - r * 0.7, r * 0.12, r * 0.42, 0.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(p.x - r * 0.3, cy - r * 0.95, r * 0.06, r * 0.16, 0.6, 0, TAU); ctx.fill();
  // Eiszapfen
  ctx.fillStyle = "rgba(200,240,255,.85)"; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.5;
  [-0.45, -0.1, 0.3].forEach((k, n) => { const x = p.x + k * r * 1.6, y = cy + r * 1.08; ctx.beginPath(); ctx.moveTo(x - 7, y - 4); ctx.lineTo(x + 7, y - 4); ctx.lineTo(x + 1, y + 14 + n * 5); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  // Fuß im Eisklotz
  ctx.fillStyle = "rgba(190,235,255,.6)"; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(s.x, s.y + 2, SR * p.sc * 2.1, SR * p.sc * 1.4, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // Eisblock (Power-up): jede Stufe Freihämmern ein Riss mehr
  const ice = PX.iceLeft(p);
  if (ice > 0) {
    const n = (ice < 1.25 ? 1 : 0) + (ice < 0.95 ? 1 : 0) + (ice < 0.65 ? 1 : 0);
    ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 2.5;
    for (let k = 0; k < n; k++) { ctx.beginPath(); ICE_CRACK[k].forEach(([u, v], j) => ctx[j ? "lineTo" : "moveTo"](p.x + u * r, cy + v * r)); ctx.stroke(); }
  }
  // Risse kurz vorm Auftauen
  if (p.frz < 0.45) {
    ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(p.x - r * 0.1, cy - r * 1.1); ctx.lineTo(p.x + r * 0.1, cy - r * 0.5); ctx.lineTo(p.x - r * 0.15, cy - r * 0.1); ctx.lineTo(p.x + r * 0.2, cy + r * 0.4);
    ctx.moveTo(p.x + r * 0.1, cy - r * 0.5); ctx.lineTo(p.x + r * 0.6, cy - r * 0.6);
    ctx.stroke();
    if (Math.random() < 0.3) P({ type: "shard", x: p.x + rand(-r, r), y: cy + rand(-r, r), vx: rand(-60, 60), vy: rand(-80, 20), life: 0.4, size: 4, col: "#dff6ff", g: 600, rot: rand(0, 6), vr: 5 });
  }
  ctx.restore();
}
function drawSwooshes() {
  for (const w of swoosh) {
    const k = w.t / 0.16, a = 1 - k;
    ctx.save(); ctx.translate(w.x, w.y); ctx.scale(w.dir, 1);
    ctx.globalAlpha = a * 0.9; ctx.strokeStyle = w.pow > 1.5 ? COL.gold : "#fff"; ctx.lineCap = "round";
    ctx.lineWidth = 6 + 6 * (w.pow - 1);
    const r = 40 + 30 * (w.pow - 1);
    ctx.beginPath(); ctx.arc(-6, -r * 0.55, r, Math.PI * (0.25 + k * 0.2), Math.PI * (0.75 - k * 0.1)); ctx.stroke();
    ctx.globalAlpha = a * 0.4; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-6, -r * 0.55, r + 10, Math.PI * 0.3, Math.PI * 0.7); ctx.stroke();
    ctx.restore();
  }
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// ---------- Ball ----------
function drawBallShadow(b) {
  const h = clamp((G - b.y - b.r) / 450, 0, 1);
  ctx.fillStyle = `rgba(0,0,20,${0.3 * (1 - h) * (b.alpha ?? 1)})`;
  ctx.beginPath(); ctx.ellipse(b.x, G + 3, b.r * (1.1 - h * 0.5), 6 * (1 - h * 0.6), 0, 0, TAU); ctx.fill();
}
/** Bahn des Balls fortschreiben: feste Rate (60/s), damit die Spur bei 120 Hz gleich aussieht. Liefert sie neueste zuerst
 *  mit Alter in s; vorn steht der Ball selbst */
function ballPath(b, t, replay) {
  const sp = Math.hypot(b.vx || 0, b.vy || 0), a = b.alpha ?? 1;
  if (!replay) {
    let last = trail[trail.length - 1];
    // Ball springt (Noclip-Tür, Meteor, Anstoß): Spur neu anfangen statt einen Strich quer übers Feld zu ziehen
    if (last && Math.hypot(b.x - last.x, b.y - last.y) > 160) { trail.length = 0; last = null; }
    if (!last || t - last.t0 >= 1 / 61 || t < last.t0) trail.push({ x: b.x, y: b.y, r: b.r, fx: b.fx, sp, a, id: trailId++, t0: t });
    while (trail.length > 32) trail.shift();
  }
  const all = replay || trail, pts = [];
  for (let i = all.length - 1; i >= 0; i--) { const age = replay ? (all.length - 1 - i) / 60 : t - all[i].t0; if (age >= 0) pts.push({ ...all[i], age }); }
  if (!replay && pts[0] && pts[0].age > 0) pts.unshift({ x: b.x, y: b.y, r: b.r, fx: b.fx, sp, a, id: trailId, age: 0 });
  return pts;
}
function drawBallFx(st, b, t, skin, replay, path) {
  const sp = Math.hypot(b.vx || 0, b.vy || 0);
  const col = b.fx ? SUPERS[b.fx].col : "#fff";
  const tr = (replay || trail).slice(-12);
  // Spur des Ball-Skins (neueste zuerst); beim Super-Schuss gedämpft, damit dessen Effekt lesbar bleibt
  const pts = [];
  for (const p of path) if (p.age <= TRAIL && !p.fx) pts.push({ x: p.x, y: p.y, id: p.id, age: p.age, k: clamp((p.sp - 650) / 500, 0, 1) });
  ctx.globalAlpha = b.alpha ?? 1; drawBallTrail(ctx, skin, pts, b.r, t); ctx.globalAlpha = 1;
  // Hammer: glühender Schweif mit Funken, solange der Ball noch richtig Druck hat
  if ((b.pw || 0) > 0 && !b.fx && tr.length > 2) {
    const a = clamp(b.pw / 0.55, 0, 1) * clamp((sp - 900) / 900, 0, 1);
    if (a > 0.02) {
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      for (let i = 1; i < tr.length; i++) { const p0 = tr[i - 1], p1 = tr[i], k = i / tr.length; ctx.globalAlpha = a * k * 0.9; ctx.strokeStyle = sp > 2300 ? "#ffd23f" : "#ffb36b"; ctx.lineWidth = p1.r * 1.9 * k; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke(); }
      ctx.restore();
      if (!replay && Math.random() < 0.8) P({ type: "spark", x: b.x + rand(-b.r, b.r) * 0.6, y: b.y + rand(-b.r, b.r) * 0.6, vx: -b.vx * 0.15 + rand(-80, 80), vy: -b.vy * 0.15 + rand(-80, 80), life: 0.25, size: 3.5, col: "#ffd23f", add: true });
    }
  }
  const bst = { t, vx: b.vx, vy: b.vy, hit: replay ? 9 : ballSq.t, floor: G - b.y };
  if (b.fx === "clone" || b.fx === "copypaste") {
    const amp = 95 * Math.sin(Math.min(1, b.fxT / 0.35) * Math.PI / 2);
    const d = Math.hypot(b.fxDX, b.fxDY) || 1, px = -b.fxDY / d, py = b.fxDX / d;
    [-1, 0, 1].forEach(k => { if (k === b.fxK) return; drawBall(ctx, skin, b.fxBX + px * amp * k, b.fxBY + py * amp * k, b.r, b.a, 0.95, null, bst); });
  }
  if (b.fx === "aimbot") {
    const tg = superTarget(st, b.fxO), s = 30 - Math.min(1, b.fxT / 0.3) * 12;
    ctx.save(); ctx.strokeStyle = "rgba(255,61,110,.9)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tg.x, tg.y, s, 0, TAU); ctx.stroke();
    ctx.beginPath(); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([u, v]) => { ctx.moveTo(tg.x + u * (s - 8), tg.y + v * (s - 8)); ctx.lineTo(tg.x + u * (s + 8), tg.y + v * (s + 8)); }); ctx.stroke();
    ctx.setLineDash([6, 6]); ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(tg.x, tg.y); ctx.stroke();
    ctx.restore();
  }
  if (b.fx === "bassdrop" && b.fxP === 1) {
    ctx.save(); ctx.strokeStyle = "#5effc8"; ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) { const ph = (t * 2.2 + k / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1.3 + ph * 2.6), 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  if (b.fx === "sad") drawCloud(b.x, b.y - b.r - 26, 20, t);
  // Ziel-Warnung, damit man Meteor, Steinschlag und Rakete abwehren kann
  if ((b.fx === "stone" && b.fxP === 0) || (b.fx === "meteor" && b.fxP !== 2) || (b.fx === "rocket" && b.fxP === 0)) {
    const tx = b.fx === "stone" ? b.fxTX - (b.fxO ? -1 : 1) * 160 : b.fxTX, ty = b.fx === "rocket" ? b.fxTY : G - 6, pulse = 0.6 + Math.sin(t * 22) * 0.4;
    ctx.save(); ctx.strokeStyle = `rgba(255,70,70,${pulse})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    if (b.fx !== "rocket") { ctx.beginPath(); ctx.ellipse(tx, ty, 70, 14, 0, 0, TAU); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(tx, ty, 26, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  // Ball über dem Bildrand: Pfeil mit Höhe
  const top = visTop();
  if (b.y < top - 6) {
    const ay = top + 26;
    ctx.save(); ctx.globalAlpha = 0.95;
    ctx.fillStyle = col === "#fff" ? COL.gold : col; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(b.x, ay - 18); ctx.lineTo(b.x + 15, ay + 6); ctx.lineTo(b.x - 15, ay + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // Dehnen in Flugrichtung, Stauchen beim Aufprall
  let stretch = null;
  if (ballSq.t < 0.12 && !replay) {
    const k = Math.sin((ballSq.t / 0.12) * Math.PI);
    stretch = { ang: ballSq.ang, k: 1 - 0.32 * ballSq.p * k };
  } else if (sp > 800) stretch = { ang: Math.atan2(b.vy, b.vx), k: 1 + Math.min(0.22, (sp - 800) / 3500) };
  drawBall(ctx, skin, b.x, b.y, b.r, b.a, b.alpha ?? 1, stretch, bst);
  if (b.fx === "stone" || b.fx === "crypto" || b.fx === "flex") ballSkinFx(b);
  if (BALL_KLEID[b.fx]) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.fx === "spike" && b.fxP === 1 ? 0.2 : b.x * 0.02); BALL_KLEID[b.fx](ctx, b.r * 1.12); ctx.restore(); }
}
// ---------- Hindernisse (Stil passend zur Arena) ----------
const OBS_STYLE = {
  stadion: { plat: "#22305f", edge: "#3ddc84", block: "#2a3d6e", bump: "#ff5a5a" },
  strand:  { plat: "#ff8a3d", edge: "#fff3c4", block: "#e2b36b", bump: "#ff5ca8" },
  neon:    { plat: "#1b0c3a", edge: "#ff4fd8", block: "#241047", bump: "#22d3ee" },
  eis:     { plat: "#3aa6dc", edge: "#ffffff", block: "#9fdcf5", bump: "#e9f7ff" },
  mond:    { plat: "#6c6e7e", edge: "#b8bac6", block: "#5d5f6e", bump: "#8d8f9e" },
  ...ART.style, ...WELTEN_STYLE,
};
function drawObstacles(st, view, t) {
  const obs = st.obs; if (!obs || !obs.length) return;
  const S = OBS_STYLE[st.arena] || OBS_STYLE.stadion, ar = st.arena;
  const pos = view.obsP || obs;
  // Schatten auf dem Boden
  ctx.fillStyle = "rgba(0,0,0,.16)";
  obs.forEach((o, i) => { const q = pos[i] || o; if (o.block || (o.t !== "plat" && o.t !== "bump")) return; const w = o.t === "plat" ? o.w * 0.5 : o.r; const a = clamp(1 - (G - q.y) / 600, 0.25, 0.9); ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(q.x, G - 3, w, 6, 0, 0, TAU); ctx.fill(); });
  ctx.globalAlpha = 1;
  obs.forEach((o, i) => {
    const q = pos[i] || o, x = q.x, y = q.y;
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (o.t === "wind") { ctx.restore(); return; }   // zeigen Windsäcke und Luftstreifen der Kulisse
    if (PLUS[ar] && PLUS[ar].obs && PLUS[ar].obs(ctx, o, q, t, view.el ?? st.el, { goalT: cheer.t, calm: reducedMotion() })) { ctx.restore(); return; }
    if (ART.draw(ctx, o, q, t, view.el ?? st.el, ar, quality === "high")) { ctx.restore(); return; }
    if (o.t === "plat" && o.block) {
      const x0 = x - o.w / 2, w = o.w, h = G - y;
      if (ar === "mond") { ctx.fillStyle = S.block; ctx.beginPath(); ctx.moveTo(x0 - 10, G); ctx.quadraticCurveTo(x0, y - 6, x, y - 4); ctx.quadraticCurveTo(x0 + w, y - 6, x0 + w + 10, G); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.ellipse(x - w * 0.15, y + h * 0.35, w * 0.12, 5, 0, 0, TAU); ctx.fill(); }
      else {
        const g = ctx.createLinearGradient(0, y, 0, G); g.addColorStop(0, ar === "eis" ? "#e6f8ff" : shade(S.block, 0.25)); g.addColorStop(1, S.block);
        ctx.fillStyle = g; roundRect(x0, y, w, h + 6, 10); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = S.edge; ctx.globalAlpha = ar === "neon" ? 0.9 : 0.75; roundRect(x0 + 4, y + 3, w - 8, 6, 3); ctx.fill(); ctx.globalAlpha = 1;
        if (ar === "eis") { ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + w * 0.2, y + 16); ctx.lineTo(x0 + w * 0.32, y + h * 0.6); ctx.moveTo(x0 + w * 0.7, y + 20); ctx.lineTo(x0 + w * 0.62, y + h * 0.5); ctx.stroke(); }
        if (ar === "stadion") { ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.font = `15px ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("KD", x, y + h * 0.55); }
      }
    } else if (o.t === "plat") {
      const x0 = x - o.w / 2, w = o.w, h = o.h;
      if (ar === "stadion") { // hängende Werbebande
        ctx.strokeStyle = "rgba(200,210,240,.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 14, y); ctx.lineTo(x0 + 30, -300); ctx.moveTo(x0 + w - 14, y); ctx.lineTo(x0 + w - 30, -300); ctx.stroke();
        // hell, damit sie vor der dunklen Tribüne nicht untergeht
        const gb = ctx.createLinearGradient(0, y, 0, y + h); gb.addColorStop(0, "#ffe66a"); gb.addColorStop(1, "#ffb21a");
        ctx.fillStyle = gb; roundRect(x0, y, w, h, 5); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
        // Lauflichter statt Text (der wäre auf schmalen Banden doppelt)
        for (let k = 0, n = Math.floor((w - 12) / 14); k < n; k++) { const on = (k + Math.floor(t * 6)) % 3 === 0; ctx.fillStyle = on ? "#fff" : "rgba(26,42,92,.55)"; ctx.beginPath(); ctx.arc(x0 + 6 + 7 + k * 14 + ((w - 12) - n * 14) / 2, y + h / 2, on ? 3.2 : 2.6, 0, TAU); ctx.fill(); }
      } else if (ar === "strand") { // Surfbrett
        ctx.fillStyle = S.plat; ctx.beginPath(); ctx.ellipse(x, y + h / 2, w / 2, h / 2 + 2, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = S.edge; ctx.fillRect(x - w * 0.36, y + h / 2 - 2, w * 0.72, 4); ctx.fillStyle = "#2a7fc0"; ctx.fillRect(x - 4, y + 2, 8, h - 4);
      } else if (ar === "neon") { // Laserbalken
        // Leuchten als Verlauf statt shadowBlur (shadowBlur kostet auf dem Handy pro Frame ein Vielfaches)
        ctx.globalCompositeOperation = "lighter";
        if (quality === "high") { const gl = ctx.createLinearGradient(0, y - 14, 0, y + h + 14); gl.addColorStop(0, "rgba(255,79,216,0)"); gl.addColorStop(0.5, "rgba(255,79,216,.45)"); gl.addColorStop(1, "rgba(255,79,216,0)"); ctx.fillStyle = gl; ctx.fillRect(x0 - 12, y - 14, w + 24, h + 28); }
        ctx.fillStyle = S.edge; roundRect(x0, y + h * 0.25, w, h * 0.5, h * 0.25); ctx.fill();
        ctx.fillStyle = "#fff"; roundRect(x0 + 6, y + h * 0.42, w - 12, h * 0.16, 2); ctx.fill();
        ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = INK; ctx.fillRect(x0 - 4, y, 10, h); ctx.fillRect(x0 + w - 6, y, 10, h);
      } else if (ar === "eis") { // Eisplatte mit Zapfen
        ctx.fillStyle = S.plat; roundRect(x0, y, w, h, 6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        if (o.icicle) { ctx.fillStyle = "#e9f7ff"; for (let k = 0; k < Math.floor(w / 22); k++) { const ix = x0 + 10 + k * 22, il = 12 + ((k * 7) % 11); ctx.beginPath(); ctx.moveTo(ix - 6, y + h); ctx.lineTo(ix, y + h + il); ctx.lineTo(ix + 6, y + h); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
        ctx.fillStyle = "rgba(255,255,255,.75)"; roundRect(x0 + 6, y + 3, w * 0.4, 4, 2); ctx.fill();
      } else { // Fels
        ctx.fillStyle = S.plat; ctx.beginPath(); ctx.moveTo(x0, y + h); ctx.lineTo(x0 + 8, y); ctx.lineTo(x0 + w - 12, y - 2); ctx.lineTo(x0 + w, y + h); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      }
    } else { // Bumper
      const r = o.r, flash = clamp(1 - (t - (o.hitT || -9)) / 0.25, 0, 1), rr = r * (1 + 0.12 * flash);
      if (ar === "neon") {
        ctx.globalCompositeOperation = "lighter";
        if (quality === "high") { const gr = ctx.createRadialGradient(x, y, rr * 0.6, x, y, rr + 18 + 14 * flash); gr.addColorStop(0, "rgba(34,211,238,.55)"); gr.addColorStop(1, "rgba(34,211,238,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, rr + 18 + 14 * flash, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = S.bump; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, rr - 3, 0, TAU); ctx.stroke();
        ctx.fillStyle = flash > 0 ? "#fff" : "#ff4fd8"; ctx.beginPath(); ctx.arc(x, y, rr * 0.35, 0, TAU); ctx.fill();
        ctx.globalCompositeOperation = "source-over";
      } else if (ar === "strand") { // Wasserball
        const cols = ["#ff5ca8", "#ffd02b", "#2ad3f5", "#3ed46f", "#ffffff", "#ff8a3d"];
        for (let k = 0; k < 6; k++) { ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, rr, t * 0.6 + k * TAU / 6, t * 0.6 + (k + 1) * TAU / 6); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, rr * 0.18, 0, TAU); ctx.fill();
      } else if (ar === "mond") { // Asteroid
        ctx.fillStyle = S.bump; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, rk = rr * (0.88 + 0.12 * Math.sin(k * 2.7)); ctx.lineTo(x + Math.cos(a) * rk, y + Math.sin(a) * rk); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.arc(x - rr * 0.3, y - rr * 0.2, rr * 0.22, 0, TAU); ctx.arc(x + rr * 0.35, y + rr * 0.3, rr * 0.14, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = S.bump; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, rr * 0.5, 0, TAU); ctx.fill(); ctx.fillStyle = S.bump; ctx.beginPath(); ctx.arc(x, y, rr * 0.25, 0, TAU); ctx.fill();
      }
      if (flash > 0) { ctx.globalAlpha = flash * 0.6; ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r + 10 + 14 * (1 - flash), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    }
    ctx.restore();
  });
}

// Kleine Vorschau eines Layouts (für Setup und Lobby)
export function layoutPreview(arena, obsList, w, h) {
  const c = document.createElement("canvas"), r = Math.min(2, devicePixelRatio || 1);
  c.width = w * r; c.height = h * r; c.style.width = w + "px"; c.style.height = h + "px";
  const x = c.getContext("2d"); x.scale(r, r);
  const S = OBS_STYLE[arena] || OBS_STYLE.stadion, k = w / W, oy = h - G * k * 1.0;
  x.fillStyle = "#1f8a46"; x.fillRect(0, 0, w, h); x.fillStyle = "#26a352"; x.fillRect(0, oy + 520 * k, w, h);
  x.strokeStyle = "#fff"; x.lineWidth = 2; x.strokeRect(1, oy + (G - GOAL_H) * k, GOAL_W * k, GOAL_H * k); x.strokeRect(w - 1 - GOAL_W * k, oy + (G - GOAL_H) * k, GOAL_W * k, GOAL_H * k);
  x.beginPath(); x.moveTo(w / 2, oy + 520 * k); x.lineTo(w / 2, h); x.stroke();
  for (const o of obsList) {
    if (o.t === "ramp") { x.fillStyle = "#d9b37a"; x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.moveTo((o.x - o.top / 2 - o.L) * k, oy + G * k); x.lineTo((o.x - o.top / 2) * k, oy + (G - o.h) * k); x.lineTo((o.x + o.top / 2) * k, oy + (G - o.h) * k); x.lineTo((o.x + o.top / 2 + o.R) * k, oy + G * k); x.closePath(); x.fill(); x.stroke(); continue; }
    if (o.t === "geyser" || o.t === "bubbles") { x.fillStyle = o.t === "geyser" ? "rgba(255,120,40,.7)" : "rgba(170,235,255,.7)"; x.fillRect((o.x - o.w / 2) * k, oy + o.top * k, o.w * k, (G - o.top) * k); continue; }
    if (o.t === "wind") { // Pfeile in beide Richtungen
      x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 2;
      for (const [d, y] of [[1, 220], [-1, 320]]) { const a = w / 2 - d * w * 0.24, e = w / 2 + d * w * 0.24, yy = oy + y * k; x.beginPath(); x.moveTo(a, yy); x.lineTo(e, yy); x.moveTo(e - d * 6, yy - 4); x.lineTo(e, yy); x.lineTo(e - d * 6, yy + 4); x.stroke(); }
      continue;
    }
    if (o.t === "jelly") { shape(x, box((o.x - o.w / 2) * k, oy + (G - o.h) * k, o.w * k, o.h * k, [o.h * k * 0.5, o.h * k * 0.5, 0, 0]), "#86dd3c", INK, 1.5); continue; }
    if (o.t === "pend") {
      const py = o.low - o.len; x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 1.5; x.setLineDash([3, 3]); x.beginPath(); x.arc(o.cx * k, oy + py * k, o.len * k, Math.PI / 2 - o.amp, Math.PI / 2 + o.amp); x.stroke(); x.setLineDash([]);
      x.strokeStyle = "#e6c374"; x.lineWidth = 2; x.beginPath(); x.moveTo(o.cx * k, oy + py * k); x.lineTo(o.x * k, oy + o.y * k); x.stroke();
      shape(x, ell(o.x * k, oy + o.y * k, Math.max(3, o.r * k)), "#b5ad88", INK, 1.5); continue;
    }
    if (o.t === "portal") { x.fillStyle = "#2a2410"; x.strokeStyle = "#e8d982"; x.lineWidth = 1.5; x.fillRect((o.x - o.w / 2) * k, oy + o.y * k, o.w * k, o.h * k); x.strokeRect((o.x - o.w / 2) * k, oy + o.y * k, o.w * k, o.h * k); continue; }
    x.fillStyle = o.t === "bump" ? S.bump : o.block ? S.block : S.edge;
    x.strokeStyle = INK; x.lineWidth = 1.5;
    if (o.t === "bump") { x.beginPath(); x.arc(o.x * k, oy + o.y * k, Math.max(3, o.r * k), 0, TAU); x.fill(); x.stroke(); if (o.mv) { x.setLineDash([3, 3]); x.strokeStyle = "rgba(255,255,255,.6)"; x.beginPath(); x.ellipse(o.cx * k, oy + o.cy * k, (o.mv.orbit || 0) * k, (o.mv.orbit || 0) * 0.45 * k, 0, 0, TAU); x.stroke(); x.setLineDash([]); } }
    else { x.fillRect((o.x - o.w / 2) * k, oy + o.y * k, o.w * k, Math.max(3, (o.block ? G - o.y : o.h) * k)); x.strokeRect((o.x - o.w / 2) * k, oy + o.y * k, o.w * k, Math.max(3, (o.block ? G - o.y : o.h) * k));
      if (o.mv) { x.strokeStyle = "rgba(255,255,255,.8)"; x.setLineDash([3, 3]); x.beginPath(); if (o.mv.ay) { x.moveTo(o.x * k, oy + (o.cy - o.mv.ay) * k); x.lineTo(o.x * k, oy + (o.cy + o.mv.ay + o.h) * k); } else { x.moveTo((o.cx - Math.abs(o.mv.ax)) * k, oy + (o.cy + o.h / 2) * k); x.lineTo((o.cx + Math.abs(o.mv.ax)) * k, oy + (o.cy + o.h / 2) * k); } x.stroke(); x.setLineDash([]); } }
  }
  return c;
}

// ---------- HUD ----------
const avCache = new Map();
function avatar(chId, size, mood) {
  const k = chId + size + mood + dpr + base.s;
  if (avCache.has(k)) return avCache.get(k);
  const c = document.createElement("canvas"); const px = Math.max(40, Math.round(size * base.s * dpr * 1.2));
  c.width = c.height = px; const x = c.getContext("2d");
  drawHead(x, chId, px / 2, px * 0.56, px * 0.3, { mood });
  avCache.set(k, c); return c;
}
/** Oberkante des HUD in Basiskoordinaten: mittig auf Höhe von Pause- und Emote-Knopf (46 px, 8 px vom Rand) */
const hudY = () => (safeTop + Math.max(8, 31 - 56 * base.s / 2) - base.oy) / base.s;
function pill(x, y, w, h, r, fill) { roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
/** Aktive Power-ups als Abzeichen unter der Leiste (eigene, fremde und Feldwirkungen dieser Seite) */
function badges(st, p, i, t, by, maxB) {
  const cx = W / 2, Wd = 600, d = i ? 1 : -1;
  const buffs = [];
  const on = (k, v) => { if (v > 0) buffs.push([k, v]); };
  on("fire", p.fireT > 0 ? p.fireT : p.fireNext ? 10 : 0); on("boot", p.bootT); on("spin", p.spinT); on("wings", p.wingT);
  on("head", p.bigT); on("magnet", p.magT); on("bubble", p.shieldT); on("mini", p.miniT); on("ice", PX.iceLeft(p));
  on("wall", st.wall[i]); on("goal", st.bigGoal[i]); on("clone", st.clone ? st.clone[i].t : 0); on("time", st.slow2 ? st.slow2[i] : 0);
  on("float", st.floatT || 0); on("portal", st.portal && st.portal.i === i ? st.portal.t : 0);
  if (st.wind && st.wind.t > 0 && st.wind.dir === p.dir) on("wind", st.wind.t);
  // höchstens maxB Abzeichen je Seite; mehr: die ersten und ein „+n“
  const show = buffs.length > maxB ? buffs.slice(0, maxB - 1) : buffs;
  ctx.globalAlpha = PX.puEndFade();
  show.forEach(([k, v], n) => drawBadge(ctx, k, cx + d * (Wd / 2 - 24 - n * 36), by, 13, v / (POWERUPS[k].dur || 1), t, v < 1));
  if (show.length < buffs.length) {
    const bx = cx + d * (Wd / 2 - 24 - show.length * 36);
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, TAU); ctx.fillStyle = "rgba(8,14,40,.88)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.stroke();
    ctx.font = `13px ${displayFont()}`; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText("+" + (buffs.length - show.length), bx, by + 1);
  }
  ctx.globalAlpha = 1;
}
function hud(st, t, names, opts) {
  // Oben am Bildschirm angedockt, mittig auf Höhe von Pause- und Emote-Knopf (46 px, 8 px vom Rand), nie enger als 8 px
  const cx = W / 2, Wd = 600, Hh = 56;
  const y = hudY();
  ctx.save();
  ctx.textBaseline = "middle";
  // Zeile unter dem Spielstand (Serie, Modus): die Abzeichen bleiben links und rechts davon, nie über der Mitte
  const sub = [opts.series, st.mod && opts.modName ? "⚡ " + opts.modName : ""].filter(Boolean).join("   ");
  ctx.font = "800 15px Nunito, sans-serif";
  const inner = Math.max(70, sub ? ctx.measureText(sub).width / 2 + 12 : 0);
  const maxB = clamp(Math.floor((Wd / 2 - 24 - 13 - inner) / 36) + 1, 1, 5);
  // Hauptleiste
  ctx.globalAlpha = 0.35; pill(cx - Wd / 2 + 3, y + 5, Wd, Hh, 16, "#000"); ctx.globalAlpha = 1;
  pill(cx - Wd / 2, y, Wd, Hh, 16, "rgba(8,14,40,.92)");
  [0, 1].forEach(i => {
    const d = i ? 1 : -1, p = st.p[i];
    // Team-Kante
    ctx.save(); roundRect(cx - Wd / 2, y, Wd, Hh, 16); ctx.clip();
    ctx.fillStyle = TEAM[i]; ctx.fillRect(i ? cx + Wd / 2 - 8 : cx - Wd / 2, y, 8, Hh);
    const g = ctx.createLinearGradient(cx + d * Wd / 2, 0, cx + d * 60, 0); g.addColorStop(0, TEAM[i] + "40"); g.addColorStop(1, TEAM[i] + "00");
    ctx.fillStyle = g; ctx.fillRect(i ? cx + 60 : cx - Wd / 2, y, Wd / 2 - 60, Hh);
    ctx.restore();
    // Avatar
    const ax = cx + d * (Wd / 2 - 40);
    ctx.drawImage(avatar(p.ch, 50, ""), ax - 27, y + 1, 54, 54);
    // Name
    ctx.font = "900 18px Nunito, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = i ? "right" : "left";
    ctx.fillText((names[i] || "").toUpperCase().slice(0, 12), cx + d * (Wd / 2 - 76), y + 19);
    // Super-Leiste
    if (st.rules && !st.rules.supers) { /* Spezialschüsse aus */ } else {
    const mw = 150, mx = i ? cx + Wd / 2 - 76 - mw : cx - Wd / 2 + 76, my = y + 35;
    // volle Leiste wird etwas höher und trägt die Beschriftung selbst (daneben läge sie auf dem Spielstand)
    const full = p.full || p.armed > 0, bh = full ? 14 : 9, bY = my + 4.5 - bh / 2;
    pill(mx, bY, mw, bh, bh / 2, "rgba(255,255,255,.14)");
    const fill = p.armed > 0 ? 1 : p.meter / 100;
    if (fill > 0) {
      const fw = Math.max(bh, mw * fill);
      pill(i ? mx + mw - fw : mx, bY, fw, bh, bh / 2, full ? (Math.sin(t * 12) > 0 ? COL.gold : "#fff8c0") : TEAM[i]);
    }
    if (full) {
      ctx.font = `12px ${displayFont()}`; ctx.textAlign = "center"; ctx.fillStyle = INK;
      ctx.fillText(p.armed > 0 ? trn("hud.ready") : trn("hud.super"), mx + mw / 2, bY + bh / 2 + 1);
    }
    }
    badges(st, p, i, t, y + Hh + 21, maxB);
  });
  // Spielstand und Zeit
  ctx.textAlign = "center";
  pill(cx - 70, y + 4, 140, Hh - 8, 12, "rgba(255,255,255,.06)");
  ctx.font = `34px ${displayFont()}`;
  ctx.fillStyle = COL.p1; ctx.fillText(st.s[0], cx - 40, y + 25);
  ctx.fillStyle = COL.p2; ctx.fillText(st.s[1], cx + 40, y + 25);
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.font = `22px ${displayFont()}`; ctx.fillText("–", cx, y + 23);
  let tt;
  if (st.gold) { tt = trn("hud.golden"); ctx.fillStyle = Math.sin(t * 6) > 0 ? COL.gold : "#fff"; ctx.font = `11px ${displayFont()}`; }
  else if (st.train) { tt = trn("mode.train.name").toUpperCase(); ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = `13px ${displayFont()}`; }
  else if (st.rules && st.rules.win) { tt = trn("home.upTo", { n: st.rules.win }).toUpperCase(); ctx.fillStyle = COL.gold; ctx.font = `15px ${displayFont()}`; }
  else { const sec = Math.ceil(st.t); tt = Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); ctx.fillStyle = sec <= 10 && st.ph === "play" ? (Math.sin(t * 10) > 0 ? "#ff6a6a" : "#fff") : "rgba(255,255,255,.85)"; ctx.font = `15px ${displayFont()}`; }
  ctx.fillText(tt, cx, y + 44);
  if (sub) { ctx.font = "800 15px Nunito, sans-serif"; ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillText(sub, cx, y + Hh + 16); }
  ctx.restore();
}

function drawCallouts(dt, under) {
  for (let i = callouts.length - 1; i >= 0; i--) {
    const c = callouts[i]; c.t += dt;
    if (c.t > c.dur) { callouts.splice(i, 1); continue; }
    const k = c.t / c.dur;
    const pop = c.t < 0.16 ? 0.4 + (c.t / 0.16) * 0.8 : c.t < 0.28 ? 1.2 - (c.t - 0.16) / 0.12 * 0.2 : 1;
    const a = k > 0.8 ? (1 - k) / 0.2 : 1;
    const y = visTop() + 190 + under;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(pop * c.size, pop * c.size); ctx.transform(1, 0, -0.18, 1, 0, 0);
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.font = `88px ${displayFont()}`;
    ctx.lineWidth = 24; ctx.strokeStyle = "#fff"; ctx.strokeText(c.text, 0, 0);
    ctx.lineWidth = 13; ctx.strokeStyle = INK; ctx.strokeText(c.text, 0, 0);
    ctx.fillStyle = INK; ctx.fillText(c.text, 6, 6);
    ctx.fillStyle = c.col; ctx.fillText(c.text, 0, 0);
    if (c.sub) { ctx.font = `30px ${displayFont()}`; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeText(c.sub, 0, 74); ctx.fillStyle = "#fff"; ctx.fillText(c.sub, 0, 74); }
    ctx.restore();
  }
}

function vsIntro(st, names, e) {
  const slide = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const out = clamp((e - 0.8) / 0.3, 0, 1);
  const y = visTop() + 170;
  [0, 1].forEach(i => {
    const k = slide(e / 0.3) - out * 1.3, d = i ? 1 : -1;
    const x = W / 2 + d * (250 + (1 - k) * 900);
    ctx.save(); ctx.globalAlpha = clamp(1 - out, 0, 1);
    ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -0.18, 1, 0, 0);
    ctx.fillStyle = "#fff"; ctx.fillRect(-186, -46, 372, 92);
    const g = ctx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, shade(TEAM[i], 0.15)); g.addColorStop(1, shade(TEAM[i], -0.3));
    ctx.fillStyle = g; ctx.fillRect(-180, -40, 360, 80);
    ctx.font = `34px ${displayFont()}`; ctx.textAlign = i ? "left" : "right"; ctx.textBaseline = "middle"; ctx.fillStyle = INK;
    ctx.fillText((names[i] || "").toUpperCase().slice(0, 10), i ? -100 : 100, 3);
    ctx.restore();
    ctx.drawImage(avatar(st.p[i].ch, 90, ""), x + (i ? 70 : -190), y - 64, 116, 116);
    ctx.restore();
  });
  const vk = clamp((e - 0.2) / 0.2, 0, 1) * (1 - out);
  if (vk > 0) {
    ctx.save(); ctx.translate(W / 2, y + 4); ctx.scale(0.6 + vk * 0.4, 0.6 + vk * 0.4); ctx.globalAlpha = vk;
    ctx.font = `76px ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.lineWidth = 22; ctx.strokeStyle = "#fff"; ctx.strokeText("VS", 0, 0); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeText("VS", 0, 0);
    ctx.fillStyle = COL.gold; ctx.fillText("VS", 0, 0); ctx.restore();
  }
}
function weather(st, live, t, x0, x1) {
  if (quality !== "high") return;
  const plus = PLUS[st.arena];
  if (plus && plus.air) { ctx.save(); plus.air(ctx, { st: live, el: st.el ?? live.el, t, x0, x1, calm: reducedMotion() }); ctx.restore(); return; }
  if (ART.weather(ctx, st.arena, t)) return;
  if (st.arena === "eis") {
    ctx.fillStyle = "rgba(255,255,255,.75)";
    for (let i = 0; i < 70; i++) {
      const [sx, sy] = streu(i + 1), sp = 30 + (i % 7) * 9;
      const x = -200 + sx * (W + 400) + Math.sin(t * 0.8 + i) * 24, y = ((sy * (H + 80) + t * sp) % (H + 80)) - 40;
      ctx.beginPath(); ctx.arc(x, y, 1.5 + (i % 3), 0, TAU); ctx.fill();
    }
  } else if (st.arena === "neon") {
    ctx.strokeStyle = "rgba(180,140,255,.22)"; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 60; i++) {
      const [sx, sy] = streu(i + 1);
      const x = -200 + sx * (W + 400) - ((t * 120) % 200), y = ((sy * (H + 80) + t * 900) % (H + 80)) - 40;
      ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 22);
    }
    ctx.stroke();
  } else if (st.arena === "mond") {
    for (let i = 0; i < 18; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * (1 + i % 4) + i)); ctx.fillStyle = `rgba(255,255,255,${a})`; const x = (i * 211) % W, y = 40 + (i * 97) % 300; ctx.fillRect(x, y, 3, 3); }
  }
}

// ---------- Vignette ----------
// Bildschirmweiter Verlauf zum Rand. Ohne Farbrand ändert er sich nur mit der Größe: einmal in eine Zeichenfläche in
// voller Auflösung und je Bild 1:1 aufkopiert (der Verlauf über die ganze Fläche ist teuer, besonders
// auf dem Handy). Mit Farbrand nach dem Einsammeln (0,4 s) wird er direkt gezeichnet.
let vigCanvas = null, vigKey = "";
function vignette(c, outer) {
  const vg = c.createRadialGradient(cw / 2, ch * 0.55, Math.min(cw, ch) * 0.5, cw / 2, ch * 0.55, Math.max(cw, ch) * 0.8);
  vg.addColorStop(0, "rgba(0,0,20,0)"); vg.addColorStop(1, outer);
  c.fillStyle = vg; c.fillRect(0, 0, cw, ch);
}
function vigImage() {
  const key = cv.width + "x" + cv.height + "|" + cw + "x" + ch + "|" + dpr;
  if (key !== vigKey || !vigCanvas) {
    vigKey = key; vigCanvas = vigCanvas || document.createElement("canvas");
    vigCanvas.width = cv.width; vigCanvas.height = cv.height;
    const c = vigCanvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    vignette(c, "rgba(0,0,20,.32)");
  }
  return vigCanvas;
}

// ---------- Unschärfe hinter den Menüs ----------
// Die Menüs zeigen das Standbild der Arena unscharf (CSS-Filter auf #cv, style.css). Der Browser rechnet diesen Filter
// bei jedem Bild neu, solange etwas im Menü animiert ist, obwohl sich das Standbild nicht ändert. Deshalb wird die
// Unschärfe einmal ins Standbild gerechnet (gleiche Filterkette, Radius in Pixeln der Zeichenfläche) und der CSS-Filter
// über die Klasse cvbaked abgeschaltet; die Vergrößerung (scale 1.05, versteckt den Rand) bleibt. Ohne ctx.filter
// (ältere Safari) bleibt alles beim CSS-Filter.
const CAN_FILTER = typeof CanvasRenderingContext2D !== "undefined" && "filter" in CanvasRenderingContext2D.prototype;
let baked = false, blurCv = null;
function setBaked(v) { if (v !== baked) { baked = v; document.body.classList.toggle("cvbaked", v); } }
function bakeBlur() {
  if (!CAN_FILTER) return false;
  // in halber Auflösung unscharf rechnen (etwa 4× billiger, wichtig beim Ziehen am Fenster), dann hochskaliert zurück:
  // nach 7 px Unschärfe ist kein Unterschied zu sehen
  blurCv = blurCv || document.createElement("canvas");
  const w2 = Math.max(1, cv.width >> 1), h2 = Math.max(1, cv.height >> 1), b = blurCv.getContext("2d");
  blurCv.width = w2; blurCv.height = h2;
  b.filter = `blur(${3.5 * dpr}px) brightness(.62) saturate(1.3)`;
  b.drawImage(cv, 0, 0, w2, h2);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(blurCv, 0, 0, cv.width, cv.height);
  ctx.restore();
  blurCv.width = blurCv.height = 0;   // Speicher gleich wieder frei
  return true;
}

/** Vignette aufkopieren, ohne den Innenkreis (dort ist sie ganz durchsichtig, Radius = innerer Verlaufsradius, 2 px
 *  Rand): Streifen links und rechts davon, ganzzahlig 1:1, also dieselben Pixel wie ein Aufkopieren der ganzen Fläche */
function vigBlit(img) {
  const Wd = img.width, Hd = img.height, cx = cw / 2 * dpr, cy = ch * 0.55 * dpr, r = Math.min(cw, ch) * 0.5 * dpr - 2;
  const part = (x0, y0, x1, y1) => { if (x1 > x0 && y1 > y0) ctx.drawImage(img, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); };
  const top = clamp(Math.ceil(cy - r), 0, Hd), bot = clamp(Math.floor(cy + r), top, Hd);
  part(0, 0, Wd, top); part(0, bot, Wd, Hd);
  const n = 10;
  for (let i = 0; i < n; i++) {
    const a = Math.floor(top + (bot - top) * i / n), b = i === n - 1 ? bot : Math.floor(top + (bot - top) * (i + 1) / n);
    const dy = Math.max(Math.abs(a - cy), Math.abs(b - cy)), hw = dy < r ? Math.sqrt(r * r - dy * dy) : 0;
    const l = clamp(Math.ceil(cx - hw), 0, Wd), rr = clamp(Math.floor(cx + hw), l, Wd);
    if (rr <= l) part(0, a, Wd, b); else { part(0, a, l, b); part(rr, a, Wd, b); }
  }
}

// ---------- Haupt-Zeichnung ----------
/** Angaben für die großen Einblendungen (moments.js) */
function momentView(V, under, warm) {
  return { V, w: cw, h: ch, k: Math.min(1, Math.min(cw / 1280, ch / 600) / base.s), top: (hudY() + 56 + under) * base.s + base.oy, eng: warm, hi: quality === "high", calm: reducedMotion(),
    screen(fn) { ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); fn(); ctx.restore(); } };
}
// opts: { stimmung (Name einer Variante, sonst die heutige Stimmung), names, labels [{t,a}|null], ballSkin, dt, replay, replayFrac, series, modName, noHud, canSkip }
export function render(st, t, opts) {
  const dt = opts.dt || 1 / 60;
  if (!opts.still) setBaked(false);
  stimmung = stimmungVon(st.arena, opts.stimmung); stimmungName = stimmung ? opts.stimmung : "";
  if (!buildBg(st.arena)) return;
  tickParts(dt);
  tickScenes(opts.frozen ? 0 : dt, st, !!(opts.replay && opts.replay.length > 2)); ballSkin = opts.ballSkin || "klassik";
  PX.puTick(opts.frozen ? 0 : dt, opts.replay && opts.replay.length > 2 ? null : st, !!(opts.replay && opts.replay.length > 2));
  crowdHype = Math.max(0, crowdHype - dt * 0.35);
  if (cheer.t < JUBEL && !opts.frozen) cheer.t += dt;
  let view = st, rep = null;
  if (opts.replay && opts.replay.length > 2) {
    const idx = clamp(Math.floor(opts.replayFrac * (opts.replay.length - 1)), 0, opts.replay.length - 1);
    view = opts.replay[idx]; const from = Math.max(0, idx - 27);
    rep = opts.replay.slice(from, idx + 1).map((s, j) => ({ x: s.b.x, y: s.b.y, r: s.b.r, fx: s.b.fx, a: s.b.alpha ?? 1, sp: Math.hypot(s.b.vx, s.b.vy), id: from + j }));
  }
  view = shownAt(view);   // Zusammenstöße ohne Ruck
  // Standbild hinter den Menüs: nur Arena und Tore, ohne Spieler, Ball und Effekte, Kamera in Ruhe
  if (opts.still) { cam.z = 1; cam.x = W / 2; cam.y = H / 2; cam.punch = 0; cam.shake = 0; cheer.t = 9; }
  let tz = 1, tx = W / 2, ty = H / 2;
  if (rep) {
    const top = Math.min(view.b.y, view.p[0].y - 90, view.p[1].y - 90) - 70, bot = G + 50;
    tz = clamp((H * 0.62) / (bot - top), 1, 1.5); tx = view.b.x; ty = (top + bot) / 2;
  } else if (st.ph === "goal" && st.pt > 3.0 && !reducedMotion()) { tz = 1.1; tx = st.b.x; ty = Math.min(st.b.y, G - 160); }
  const k = Math.min(1, dt * (rep ? 6 : 3));
  cam.punch = Math.max(0, cam.punch - dt * 0.5);
  cam.shake *= Math.max(0, 1 - dt * 11);
  cam.sx = (Math.random() - 0.5) * cam.shake; cam.sy = (Math.random() - 0.5) * cam.shake;
  MO.tickMoments(opts.frozen ? 0 : dt, st, !!rep);
  const view0 = { x0: -base.ox / base.s, x1: (cw - base.ox) / base.s, y0: -base.oy / base.s, y1: (ch - base.oy) / base.s }, mc = MO.momentCam(view, view0, reducedMotion(), cam);
  if (mc) Object.assign(cam, mc);
  else { cam.z += (tz - cam.z) * k; cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; }
  const z = cam.z + cam.punch;
  const s = base.s * z;
  const ox0 = base.ox + W / 2 * base.s, oy0 = base.oy + H / 2 * base.s;
  const { x0: X1a, x1: X1b, y0: Y1a, y1: Y1b } = view0;
  const cx = z > 1.001 ? clamp(cam.x, X1a + ox0 / s, X1b - (cw - ox0) / s) : W / 2;
  const cy = z > 1.001 ? clamp(cam.y, Y1a + oy0 / s, Y1b - (ch - oy0) / s) : H / 2;
  const ox = ox0 - cx * s + cam.sx, oy = oy0 - cy * s + cam.sy;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // kein Löschen: der deckende Hintergrund (60 px Rand, Zoom >= 1, Kamera am Feldrand begrenzt) füllt die Fläche ganz
  const pad = 60;
  ctx.save();
  ctx.translate(ox0 + cam.sx, oy0 + cam.sy); ctx.scale(z, z); ctx.translate(-(cx - W / 2) * base.s - ox0, -(cy - H / 2) * base.s - oy0);
  ctx.drawImage(bgCanvas, -pad, -pad, cw + pad * 2, ch + pad * 2);
  ctx.restore();
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
  // Kamera in Ruhe? Dann dürfen ruhende Tore aus dem Zwischenbild kommen (goalSprite)
  camRest = !rep && Math.abs(z - 1) < 1e-5 && !cam.sx && !cam.sy;
  camLive = !rep;   // Wiederholung (lange und nah): Tore scharf und direkt
  if (camA !== dpr * base.s || camE !== dpr * base.ox || camF !== dpr * base.oy || camW !== W) { camA = dpr * base.s; camE = dpr * base.ox; camF = dpr * base.oy; camW = W; camKey = camA + "|" + camE + "|" + camF + "|" + W; }
  scenery(st, view, t, dt, X1a, X1b, Y1a, opts.warm);
  if (!opts.still) PX.drawPuSky(ctx, view, t, { x0: X1a, x1: X1b, y0: Y1a }, FT);
  // Aufwärmen: statt des Spielstands steht dort die Tafel mit der Suche (ui/warmhud.js), alle Einblendungen rücken darunter
  const below = px => (px - base.oy) / base.s, under = opts.warm ? Math.max(0, below(opts.warm.under) - hudY() - 56) : 0;
  const ms = MO.momentOn() && !opts.still ? momentView(view0, under, !!opts.warm) : null;
  if (ms) MO.momentBehind(ctx, view, ms);
  // Platz der Torexplosionen unter dem Band des Tor-Moments: Schriftzüge fest im Bild auf der Seite des Tors, Bilder so
  // groß, dass sie zwischen Rasen und Band passen (hoch = Höhe der Zeichnung)
  if (scenes.length) {
    const m = Math.min(cw / 1280, ch / 600), y = bandMitte(under);
    for (const q of scenes) { q.schrift = { x: (cw * (0.5 - 0.27 * q.dir) - ox) / s, y: (y + 140 * m - oy) / s, k: m / s }; q.gr = sceneSize(q.def, oy, s, under); }
  }
  goalBack(view, 0, t); goalBack(view, 1, t);
  drawObstacles(st, view, t);
  if (opts.still) { goalFront(view, 0, t); goalFront(view, 1, t); setBaked(!!opts.blur && bakeBlur()); return; }
  PX.drawPuOrbs(ctx, view, t);
  drawScenes("back");
  PX.drawPuFieldBack(ctx, view, t);
  view.p.forEach(p => drawPlayerBase(p));
  const ballWeg = scenes.some(q => q.def.ball);   // die Szene zeichnet ihn selbst
  if (!ballWeg) drawBallShadow(view.b);
  const path = ballPath(view.b, t, rep);
  if (!ballWeg) drawSuperTrail(ctx, view.b, path, t, quality === "high", reducedMotion());
  const labels = opts.labels || [];
  view.p.forEach(drawBubble);
  view.p.forEach(p => { const lb = rep ? null : labels[p.i]; drawPlayer(view, p, t, lb && lb.mark ? null : lb); if (lb && lb.mark) startMark(p, lb.t, t); });
  drawParts(false);
  weather(view, st, t, X1a, X1b);
  if (!ballWeg) drawBallFx(view, view.b, t, opts.ballSkin || "klassik", rep, path);
  if (!rep) drawSwooshes();
  PX.drawPuFieldFront(ctx, view, t);
  goalFront(view, 0, t); goalFront(view, 1, t);
  PX.drawPuWorldTop(ctx, view, t);
  ctx.globalCompositeOperation = "lighter"; drawParts(true); ctx.globalCompositeOperation = "source-over";
  if (ms) MO.momentFront(ctx, ms);
  drawScenes("front");
  // Overlays in Basiskoordinaten
  ctx.setTransform(dpr * base.s, 0, 0, dpr * base.s, dpr * base.ox, dpr * base.oy);
  if (!opts.noHud && !rep) {
    if (opts.warm) { ctx.save(); ctx.textBaseline = "middle"; st.p.forEach((p, i) => badges(st, p, i, t, below(opts.warm.bar) + 21, 5)); ctx.restore(); } else hud(st, t, opts.names || ["", ""], opts);
    PX.drawPuBanner(ctx, hudY() + 56 + 44 + under);
  }
  if ((st.ph === "cd" || st.ph === "ko") && !opts.noHud && !opts.warm) {
    // am Spielbeginn stehen erst die Namen da (vsIntro), dann zählt es ab 2
    const intro = st.ph === "cd" && !st.gold && st.s[0] + st.s[1] === 0, n = st.ph === "ko" ? "" : intro && st.pt > 1.9 ? "" : st.pt > 2 ? "3" : st.pt > 1 ? "2" : st.pt > 0.25 ? "1" : "";
    const lab = st.ph === "ko" ? (st.s[0] + st.s[1] ? trn("hud.go") : "") : st.gold && st.pt > 0.25 ? trn("hud.golden") : n;
    if (lab) {
      const f = st.ph === "ko" ? 1 : (st.pt % 1);
      ctx.save(); ctx.translate(W / 2, visTop() + 220); const sc = 0.8 + f * 0.45; ctx.scale(sc, sc); ctx.transform(1, 0, -0.15, 1, 0, 0);
      ctx.font = (lab.length > 2 ? 66 : 130) + `px ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      ctx.lineWidth = 26; ctx.strokeStyle = "#fff"; ctx.strokeText(lab, 0, 0); ctx.lineWidth = 15; ctx.strokeStyle = INK; ctx.strokeText(lab, 0, 0);
      ctx.fillStyle = st.gold ? COL.gold : "#fff"; ctx.fillText(lab, 0, 0);
      if (st.gold && st.ph === "cd") { ctx.font = `28px ${displayFont()}`; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeText(trn("hud.nextGoalWins"), 0, 66); ctx.fillStyle = "#fff"; ctx.fillText(trn("hud.nextGoalWins"), 0, 66); }
      ctx.restore();
    }
  }
  if (!rep) drawCallouts(dt, under);
  if (st.ph === "cd" && !st.gold && st.s[0] + st.s[1] === 0 && st.pt > 1.9 && !opts.noHud) vsIntro(st, opts.names || ["", ""], 3 - st.pt);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (rep) {
    const bar = Math.min(cw, ch) * 0.07;
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, cw, bar); ctx.fillRect(0, ch - bar, cw, bar);
    ctx.font = `${Math.round(bar * 0.42)}px ${displayFont()}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillStyle = Math.sin(t * 6) > 0 ? "#ff3b30" : "#661010"; ctx.beginPath(); ctx.arc(24 + bar * 0.2, bar / 2, bar * 0.16, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(trn("fx.replay"), 30 + bar * 0.45, bar / 2 + 1);
    ctx.textAlign = "right"; ctx.font = `800 ${Math.round(bar * 0.36)}px Nunito, sans-serif`; ctx.fillStyle = "rgba(255,255,255,.7)";
    if (opts.canSkip) ctx.fillText(trn("hud.tapToSkip"), cw - 20, ch - bar / 2);
  }
  // Vignette; der Rand in Familienfarbe nach dem Einsammeln ist darin eingerechnet (keine zweite Fläche)
  const tintCol = rep ? null : PX.puTintOver(0.32);
  if (quality === "high") {
    if (tintCol) vignette(ctx, tintCol);
    else { ctx.setTransform(1, 0, 0, 1, 0, 0); vigBlit(vigImage()); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  } else if (tintCol) PX.drawPuTint(ctx, cw, ch);
  if (scenes.length) { ctx.setTransform(1, 0, 0, 1, 0, 0); drawScenes("screen"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  if (cam.flash > 0) { ctx.globalAlpha = cam.flash; ctx.fillStyle = cam.flashCol; ctx.fillRect(0, 0, cw, ch); ctx.globalAlpha = 1; cam.flash = Math.max(0, cam.flash - dt * 2.5); }
}

// Vorschaubild einer Arena (für Menüs)
const thumbCache = new Map();
export function arenaThumb(arena, w, h) {
  const k = arena + w + "x" + h + "|" + W;
  const copy = c => { const d = document.createElement("canvas"); d.width = c.width; d.height = c.height; d.getContext("2d").drawImage(c, 0, 0); return d; };
  if (thumbCache.has(k)) return copy(thumbCache.get(k));
  const c = document.createElement("canvas"), r = Math.min(2, window.devicePixelRatio || 1);
  c.width = w * r; c.height = h * r;
  const b = c.getContext("2d");
  const s = (w * r) / (W * 0.9), ox = -(W * 0.05) * s, oy = (h * r) - (H - 10) * s;
  b.setTransform(s, 0, 0, s, ox, oy);
  seedN = 12345;
  const R = { x0: -ox / s, x1: (w * r - ox) / s, y0: -oy / s, y1: (h * r - oy) / s };
  ARENA_BG[arena](b, R);
  const cr = CROWD[arena];
  if (cr) { seedN = 777; paintCrowd(b, R, cr); }
  stillLife(b, arena, R, { s: [0, 0], p: [{ ch: "kalle" }, { ch: "nala" }] });
  // Tore wie im Spiel, vereinfacht: vorderer und hinterer Rahmen
  b.lineCap = "round"; b.lineJoin = "round";
  for (const side of [0, 1]) {
    const gl = side ? W - GOAL_W : GOAL_W, xb = side ? W - 8 : 8, by = G - GOAL_H, fa = far(gl, by), fb = far(gl, G), fq = far(xb, by);
    b.fillStyle = "rgba(0,0,20,.25)"; b.beginPath(); b.moveTo(...fa); b.lineTo(...fq); b.lineTo(fq[0], fb[1]); b.lineTo(...fb); b.closePath(); b.fill();
    b.strokeStyle = "#cfd8e8"; b.lineWidth = 6; b.beginPath(); b.moveTo(...fb); b.lineTo(...fa); b.lineTo(...fq); b.stroke();
    b.strokeStyle = "#fff"; b.lineWidth = 10; b.beginPath(); b.moveTo(gl, G); b.lineTo(gl, by); b.lineTo(xb, by); b.moveTo(gl, by); b.lineTo(...fa); b.stroke();
  }
  thumbCache.set(k, c);
  return copy(c);
}

export function toWorld(x, y) { return { x: (x - base.ox) / base.s, y: (y - base.oy) / base.s }; }

// ---------- Meme-Supers: kleine Zeichen-Helfer ----------
function heartShape(x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.45, y - s, x, y - s * 0.42);
  ctx.bezierCurveTo(x + s * 0.45, y - s, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
}
/** Eingewickelt (Super Strickmuster): Wollfaden um den Kopf, lockert sich kurz vor dem Ende */
function drawYarn(p, r, t) {
  const k = Math.min(1, p.yarnT / 0.3); ctx.save(); ctx.lineCap = "round"; ctx.globalAlpha = k;
  for (const [y, a] of [[0.2, 0.12], [0.5, -0.1], [0.76, 0.08]]) for (const [lw, col] of [[r * 0.2, INK], [r * 0.12, "#ff5c9a"], [r * 0.03, "#ffc2da"]]) {
    const w = r * Math.sqrt(1 - y * y) * (1.04 + (1 - k) * 0.3); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.ellipse(p.x, p.y + y * r, w, r * 0.14, a, 0.1 + Math.sin(t * 5) * 0.04, Math.PI - 0.1); ctx.stroke();
  }
  ctx.restore();
}
/** Regenwolke (Sad-Ball und traurige Spieler) */
function drawCloud(x, y, s, t) {
  ctx.save();
  ctx.fillStyle = "#6b7590"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x - s * 0.5, y, s * 0.45, 0, TAU); ctx.arc(x, y - s * 0.25, s * 0.55, 0, TAU); ctx.arc(x + s * 0.55, y, s * 0.42, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#7fd0ff";
  for (let k = 0; k < 5; k++) { const ox = x - s * 0.7 + k * s * 0.35, oy = y + s * 0.4 + ((t * 120 + k * 17) % (s * 1.2)); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox - 2, oy + 7); ctx.stroke(); }
  ctx.restore();
}
/** Steinschlag als Stein, Kryptoball als Münze, Flex-Ball in Gold: über den normalen Ball gelegt */
function ballSkinFx(b) {
  const r = b.r;
  ctx.save(); ctx.globalAlpha = b.alpha ?? 1; ctx.translate(b.x, b.y); ctx.rotate(b.a || 0);
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  if (b.fx === "stone") { g.addColorStop(0, "#c2c5bb"); g.addColorStop(1, "#6e716a"); }
  else { g.addColorStop(0, "#fff3a0"); g.addColorStop(1, b.fx === "crypto" ? "#f7931a" : "#e0a800"); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = Math.max(1.5, r * 0.1);
  if (b.fx === "stone") { ctx.strokeStyle = "#4b4e48"; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.2); ctx.lineTo(-r * 0.1, 0); ctx.lineTo(r * 0.2, -r * 0.5); ctx.moveTo(-r * 0.1, 0); ctx.lineTo(r * 0.1, r * 0.6); ctx.stroke(); }
  else if (b.fx === "crypto") { ctx.strokeStyle = "#a35a00"; ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, TAU); ctx.moveTo(0, r * 0.4); ctx.lineTo(0, -r * 0.42); ctx.moveTo(-r * 0.25, -r * 0.12); ctx.lineTo(0, -r * 0.42); ctx.lineTo(r * 0.25, -r * 0.12); ctx.stroke(); }
  else { ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.2, r * 0.45, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke(); }
  ctx.restore();
}
