// Lädt den echten Zeichencode des Spiels (js/ui/render/render.js) und hängt Einhängepunkte für Entwürfe hinein, ohne die
// Datei im Spiel zu ändern: Der Quelltext wird beim Laden ergänzt. Passt eine Stelle nicht mehr, bricht das Labor laut ab.
const HOST = location.origin;

/** Einhängepunkte, die der Vertrag der Arenen nicht hat: hinter den Spielern (back) und ganz vorn (near) */
export const hooks = { back() {}, near() {} };
globalThis.__labHooks = hooks;

const PATCH = [
  ["  drawScenes(\"back\");", "  drawScenes(\"back\"); __labHooks.back(ctx, view, t);"],
  ["  PX.drawPuWorldTop(ctx, view, t);", "  PX.drawPuWorldTop(ctx, view, t); __labHooks.near(ctx, view, t);"],
];
// ARENEN: id -> Zeichnung (js/inhalte/arenen/<id>/bild.js); Entwürfe tragen sich dort ein
const EXPORTS = `
export const LAB = { ARENEN, VY, pitch, fieldLines, front, cam: () => cam,
  scale: () => base.s * dpr,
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
