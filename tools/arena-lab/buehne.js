// Bühne des Labors: echtes Spiel (Physik und Zeichencode), Entwürfe über die Einhängepunkte aus engine.js
import { G, W, GOAL_W, SUPERS } from "/js/content/config.js";
import { setLang, t as trn } from "/js/content/i18n.js";
import { newMatch, tick, fireSuper } from "/js/core/physics.js";
import { buildObstacles } from "/js/content/layouts.js";
import { hooks, loadEngine } from "./engine.js";
import { clearLayers, layerPixels, setLab } from "./kit.js";
import "./koepfe.js";
import { NEU } from "./arenen-neu.js";

setLang("de");
const E = await loadEngine(), { LAB, fx } = E;
setLab(LAB);
// Neue Arenen neben die vorhandenen stellen
export const LOOKS = NEU;
for (const [id, a] of Object.entries(LOOKS)) LAB.ARENA_BG[id] = (b, R) => a.bg(b, R, LAB);

export const stage = { st: null, t: 0, goalT: 9, goalI: 0, arena: "stadion", opts: {} };
const S = (st, t, dt) => ({ st, t, dt: dt || 0, V: LAB.view(), goalT: stage.goalT, goalI: stage.goalI });
const look = st => LOOKS[st.arena];
hooks.mid = (c, st, t, dt) => { const a = look(st); if (!a) return false; c.save(); a.mid(c, S(st, t, dt)); c.restore(); return true; };
hooks.obs = (c, o, q, t, st) => { const a = look(st); return !!a?.obs?.(c, o, q, t); };
hooks.back = (c, st, t, dt) => { const a = look(st); if (a?.back) { c.save(); a.back(c, S(st, t, dt)); c.restore(); } };
hooks.weather = (c, st, t) => { const a = look(st); if (!a) return false; if (a.air) { c.save(); a.air(c, S(st, t)); c.restore(); } return true; };
hooks.near = (c, st, t) => { const a = look(st); if (a?.near) { c.save(); a.near(c, S(st, t)); c.restore(); } };

export function open(arena, chars = ["kalle", "nala"], bots = false) {
  const st = newMatch({ chars, arena, dur: 90, pus: false, seed: 7, bots: bots ? [2, 2] : undefined });
  st.arena = arena; st.ph = "play"; st.pt = 0; st.obs = LOOKS[arena]?.make?.() ?? (LOOKS[arena] || arena === "leer" ? [] : buildObstacles(arena, 0));
  fx.clear(); Object.assign(stage, { st, arena, goalT: 9 }); const cam = LAB.cam(); Object.assign(cam, { z: 1, x: W / 2, y: H2, shake: 0, flash: 0, punch: 0 });
  return st;
}
const H2 = 360;
/** Ein Bild: draw = nur zeichnen, sonst 1/60 s Spiel dazu */
export function frame(run = true) {
  const { st } = stage; stage.t += 1 / 60; stage.goalT += 1 / 60;
  const ar = st.arena, obs = st.obs; if (run) { st.obs = LOOKS[ar] ? [] : obs; tick(st, [{}, {}]); st.arena = ar; st.obs = obs; st.el = stage.t; }
  for (const e of st.ev.splice(0)) ereignis(e);
  E.render(st, stage.t, { dt: 1 / 60, names: ["Du", "Gegner"], labels: [], ballSkin: "klassik", replay: null, ...stage.opts });
}
// Dieselben Aufrufe wie js/app/effects.js
function ereignis(e) {
  if (e.t === "goal") tor(e.i, e.y);
  if (e.t === "super") superSchuss(e);
}
export function tor(i, y = 520) {
  stage.goalT = 0; stage.goalI = i;
  fx.net(i ? 0 : 1, y, 2.2); fx.shake(26); fx.hype(1); fx.cheer(i);
  fx.goal({ i, x: i ? GOAL_W / 2 : W - GOAL_W / 2, y: Math.min(y, G - 60), text: trn("goal.goal"), sub: trn("goal.lead"), ch: stage.st.p[i].ch, mood: "happy" });
}
function superSchuss(e) { fx.burst("super", e.x, e.y, { col: SUPERS[e.k].col }); fx.shake(18); fx.super({ i: e.i, k: e.k, x: e.x, y: e.y }); }
export function superStart(i = 0, k = "fire") { const { st } = stage, p = st.p[i]; Object.assign(st.b, { x: p.x + p.dir * 88, y: 548, vx: 0, vy: 0 }); fireSuper(st, p, k); superSchuss({ i, k, x: st.b.x, y: st.b.y }); st.ev = st.ev.filter(e => e.t !== "super"); }
export { E, LAB, fx, clearLayers, layerPixels, W, G };
