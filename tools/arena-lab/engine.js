// Lädt den echten Zeichencode des Spiels (js/ui/render/render.js) und hängt Einhängepunkte für Entwürfe hinein, ohne die
// Datei im Spiel zu ändern: Der Quelltext wird beim Laden ergänzt. Passt eine Stelle nicht mehr, bricht das Labor laut ab.
const HOST = location.origin;

/** Einhängepunkte. Liefert ein Entwurf true, entfällt an der Stelle das Zeichnen des Spiels. */
export const hooks = { mid: () => false, obs: () => false, weather: () => false, back() {}, near() {}, over() {}, screen() {}, cam() {}, vorTor() {}, ohneSchweif: false };
globalThis.__labHooks = hooks;

const PATCH = [
  ["  drawCrowd(t);\n  boards(st, t);\n  lights(st, t);", "  if (!__labHooks.mid(ctx, st, t, dt)) { drawCrowd(t); boards(st, t); lights(st, t); }"],
  ["if (ART.draw(ctx, o,", "if (__labHooks.obs(ctx, o, q, t, st) || ART.draw(ctx, o,"],
  ["if (ART.weather(ctx, st.arena, t)) return;", "if (__labHooks.weather(ctx, st, t) || ART.weather(ctx, st.arena, t)) return;"],
  ["  const z = cam.z + cam.punch;", "  __labHooks.cam(cam, st, dt);\n  const z = cam.z + cam.punch;"],
  ["  goalBack(view, 0, t); goalBack(view, 1, t);", "  __labHooks.vorTor(ctx, st); goalBack(view, 0, t); goalBack(view, 1, t);"],
  ["      if (!p1.fx) continue;", "      if (!p1.fx || __labHooks.ohneSchweif) continue;"],
  ["  if (b.fx && !replay) {", "  if (b.fx && !replay && !__labHooks.ohneSchweif) {"],
  ["  if (b.fx) {\n    ctx.globalCompositeOperation", "  if (b.fx && !__labHooks.ohneSchweif) {\n    ctx.globalCompositeOperation"],
  ["  drawScenes(\"back\");", "  drawScenes(\"back\"); __labHooks.back(ctx, view, t, dt);"],
  ["  PX.drawPuWorldTop(ctx, view, t);", "  PX.drawPuWorldTop(ctx, view, t); __labHooks.near(ctx, view, t, dt);"],
  ["  drawScenes(\"front\");", "  drawScenes(\"front\"); __labHooks.over(ctx, view, t, dt);"],
  ["  if (cam.flash > 0) {", "  __labHooks.screen(ctx, cw, ch, t, dt);\n  if (cam.flash > 0) {"],
];
const EXPORTS = `
export const LAB = { ARENA_BG, CROWD, OBS_STYLE, FT, VY, SKIN, persp, pitch, fieldLines, front, standsBlock, paintCrowd, grassTex, palm, P, starShape, srand,
  seed: n => { seedN = n; }, hype: () => crowdHype, cam: () => cam, avatar,
  scale: () => base.s * dpr, rebuild: () => { bgKey = ""; },
  view: () => ({ x0: -base.ox / base.s, x1: (cw - base.ox) / base.s, y0: -base.oy / base.s, y1: (ch - base.oy) / base.s }) };`;

export async function loadEngine() {
  let src = (await (await fetch("/js/ui/render/render.js")).text()).replace(/\r\n/g, "\n");
  for (const [a, b] of PATCH) {
    if (src.split(a).length !== 2) throw new Error("Einhängepunkt passt nicht mehr zu render.js: " + a);
    src = src.replace(a, () => b);
  }
  src = src.replace(/from "\.\//g, `from "${HOST}/js/ui/render/`).replace(/from "(?:\.\.\/){2}/g, `from "${HOST}/js/`) + EXPORTS;
  const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
  try { return await import(url); } finally { URL.revokeObjectURL(url); }
}
