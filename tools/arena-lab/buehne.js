// Bühne des Labors: echtes Spiel (Physik und Zeichencode), Entwürfe über die Einhängepunkte aus engine.js
import { G, W, GOAL_W, COL, SUPERS } from "/js/content/config.js";
import { setLang } from "/js/content/i18n.js";
import { newMatch, tick, fireSuper } from "/js/core/physics.js";
import { buildObstacles } from "/js/content/layouts.js";
import { hooks, loadEngine } from "./engine.js";
import { clearLayers, layerPixels, setLab } from "./kit.js";
import "./koepfe.js";
import { NEU } from "./arenen-neu.js";
import { PLUS } from "./arenen-plus.js";
import * as MO from "./momente.js";

setLang("de");
const E = await loadEngine(), { LAB, fx } = E;
setLab(LAB);
// Neue Arenen und die aufgewerteten (Kennung "stadion+") neben die vorhandenen stellen
export const LOOKS = { ...NEU, ...Object.fromEntries(Object.entries(PLUS).map(([k, v]) => [k + "+", v])) };
for (const [id, a] of Object.entries(LOOKS)) LAB.ARENA_BG[id] = (b, R) => a.bg(b, R, LAB);

export const stage = { st: null, t: 0, goalT: 9, goalI: 0, arena: "stadion", neu: true, opts: {} };
const S = (st, t, dt) => ({ st, t, dt: dt || 0, V: LAB.view(), goalT: stage.goalT, goalI: stage.goalI });
const look = st => LOOKS[st.arena];
hooks.mid = (c, st, t, dt) => { const a = look(st); if (!a) return false; c.save(); a.mid(c, S(st, t, dt)); c.restore(); return true; };
hooks.obs = (c, o, q, t, st) => { const a = look(st); return !!a?.obs?.(c, o, q, t); };
hooks.back = (c, st, t, dt) => { const a = look(st); if (a?.back) { c.save(); a.back(c, S(st, t, dt)); c.restore(); } c.save(); MO.hinten(c, st); c.restore(); };
hooks.weather = (c, st, t) => { const a = look(st); if (!a) return false; if (a.air) { c.save(); a.air(c, S(st, t)); c.restore(); } return true; };
hooks.near = (c, st, t) => { const a = look(st); if (a?.near) { c.save(); a.near(c, S(st, t)); c.restore(); } };
hooks.over = (c, st) => { c.save(); MO.vorne(c, st, LAB.view()); c.restore(); };
hooks.screen = (c, w, h) => { c.save(); MO.schirm(c, w, h, stage.st); c.restore(); };
hooks.vorTor = (c, st) => { c.save(); MO.hinterTor(c, st); c.restore(); };
hooks.cam = (cam, st, dt) => { MO.kamera(cam, st, dt); hooks.ohneSchweif = MO.flammt(st); };

export function open(arena, chars = ["kalle", "nala"], bots = false) {
  const st = newMatch({ chars, arena: arena.replace("+", ""), dur: 90, pus: false, seed: 7, bots: bots ? [2, 2] : undefined });
  st.arena = arena; st.ph = "play"; st.pt = 0; st.obs = LOOKS[arena]?.make?.() ?? (LOOKS[arena] || arena === "leer" ? [] : buildObstacles(arena, 0));
  fx.clear(); MO.stop(); Object.assign(stage, { st, arena, goalT: 9 }); const cam = LAB.cam(); Object.assign(cam, { z: 1, x: W / 2, y: H2, shake: 0, flash: 0, punch: 0 });
  return st;
}
const H2 = 360;
/** Ein Bild: draw = nur zeichnen, sonst 1/60 s Spiel dazu */
export function frame(run = true) {
  const { st } = stage; stage.t += 1 / 60; stage.goalT += 1 / 60;
  const ar = st.arena, obs = st.obs; if (run) { st.arena = ar.replace("+", ""); st.obs = LOOKS[ar] ? [] : obs; tick(st, [{}, {}]); st.arena = ar; st.obs = obs; st.el = stage.t; }
  for (const e of st.ev.splice(0)) ereignis(e);
  E.render(st, stage.t, { dt: 1 / 60, names: ["Du", "Gegner"], labels: [], ballSkin: "klassik", replay: null, ...stage.opts });
}
// Dieselben Effekte wie js/app/effects.js (heutiger Look); im neuen Look übernimmt momente.js die großen Momente
function ereignis(e) {
  if (e.t === "goal") tor(e.i, e.y);
  if (e.t === "super") superSchuss(e);
}
export function tor(i, y = 520) {
  const x = i ? GOAL_W / 2 : W - GOAL_W / 2; stage.goalT = 0; stage.goalI = i;
  if (stage.neu) { fx.net(i ? 0 : 1, y, 2.2); fx.shake(26); MO.start("goal", { i, x, y, text: "TOR!" }); } // i18n-ok
  else { fx.burst("goal", x, Math.min(y, G - 60), { col: [COL.p1, COL.p2][i], i }); fx.net(i ? 0 : 1, y, 1.4); fx.shake(24); fx.flash([COL.p1, COL.p2][i], 0.45); fx.callout("TOR!", [COL.p1, COL.p2][i], "FÜHRUNG!", 1.9); } // i18n-ok
  fx.hype(1);
}
function superSchuss(e) {
  const col = SUPERS[e.k].col, name = SUPERS[e.k].name.toUpperCase();
  if (stage.neu) { fx.shake(18); fx.burst("super", e.x, e.y, { col }); MO.start("super", { i: e.i, x: e.x, y: e.y, k: e.k, text: name }); }
  else { fx.burst("super", e.x, e.y, { col }); fx.shake(12); fx.flash(col, 0.35); fx.callout(name, col, "", 1, 0.6); }
}
export function superStart(i = 0, k = "fire") { const { st } = stage, p = st.p[i]; Object.assign(st.b, { x: p.x + p.dir * 88, y: 548, vx: 0, vy: 0 }); fireSuper(st, p, k); superSchuss({ i, k, x: st.b.x, y: st.b.y }); st.ev = st.ev.filter(e => e.t !== "super"); }
export { E, LAB, fx, clearLayers, layerPixels, MO, W, G };
