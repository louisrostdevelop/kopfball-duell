// Szenen fürs Messen (messen.mjs, tests/e2e/motion.test.mjs): Arena, Tor, Super, Power-up, Hindernis, Emote. Alles läuft im echten Spiel.
import { openPage } from "../../tests/e2e/lib.mjs";
import { auswerten } from "./blitz.mjs";

const RASTER = [64, 30];   // Felder, auf die jedes Bild verkleinert wird
/** Spielseite mit angehaltener Uhr; ruhig: Einstellung „Weniger Bewegung“ */
export async function oeffne(env, ruhig, view = { viewport: { width: 844, height: 390 } }, init = []) {
  const { page, errors } = await openPage(env, { ...view, reducedMotion: ruhig ? "reduce" : "no-preference" }, { save: { emoteTip: true, coachDone: true }, init });
  await page.clock.install(); await page.clock.pauseAt(Date.now() + 5000);
  await page.evaluate(async ([w, h]) => {
    let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // gleicher Lauf, gleiches Ergebnis
    const klein = document.createElement("canvas"), mitte = document.createElement("canvas"), cv = document.getElementById("cv");
    klein.width = w; klein.height = h; mitte.width = w * 4; mitte.height = h * 4;
    const k = klein.getContext("2d", { willReadFrequently: true }), m = mitte.getContext("2d");
    k.imageSmoothingQuality = m.imageSmoothingQuality = "high";
    window.__bilder = null;
    const nimm = () => { requestAnimationFrame(nimm); if (!window.__bilder) return; m.drawImage(cv, 0, 0, w * 4, h * 4); k.drawImage(mitte, 0, 0, w, h); window.__bilder.push(k.getImageData(0, 0, w, h).data); };
    requestAnimationFrame(nimm);
  }, RASTER);
  page.fehler = errors;
  return page;
}

export async function alleSzenen(env) {
  const { page, ctx } = await openPage(env, {});
  const l = await page.evaluate(async () => {
    const c = await import("/js/content/config.js"), k = await import("/js/content/cosmetics.js"), o = await import("/js/content/layouts.js");
    return [
      ...c.ARENAS.flatMap(a => [`arena:${a.id}`, `jubel:${a.id}`]),
      "tor:normal", ...k.COSMETICS.filter(x => x.kind === "goalfx").map(x => `tor:${x.fx}`), ...c.CHARS.map(x => `meister:${x.id}`),
      ...c.CHARS.map(x => `super:${x.super}`), ...c.PU_KEYS.map(x => `power:${x}`),
      ...c.ARENAS.flatMap(a => o.layoutsFor(a.id).map((_, i) => `hindernis:${a.id}/${i}`)),
      ...k.COSMETICS.filter(x => x.kind === "emote").map(x => x.id),
    ];
  });
  await ctx.close();
  return l;
}

/** Szene aufbauen; gibt die Dauer in ms zurück. seite: 1 = rechter Spieler handelt */
export const aufbauen = (page, name, { seite = 0, koepfe } = {}) => page.evaluate(async ([art, id, i, paar]) => {
  const imp = p => import("/js/" + p), [g, k, c, o, su, pu] = await Promise.all(["app/game.js", "content/cosmetics.js", "content/config.js", "content/layouts.js", "core/sim/supers.js", "core/sim/powerups.js"].map(imp));
  const [ort, lay] = id.split("/"), meister = art === "meister", held = meister ? id : art === "super" ? c.CHARS.find(x => x.super === id).id : "kalle";
  const chars = paar || (i ? ["nala", held] : [held, held === "nala" ? "kalle" : "nala"]);
  const fx = art === "tor" ? k.COSMETICS.find(x => x.fx === id && x.kind === "goalfx")?.id : meister ? `goalfx:m-${id}` : null;
  g.beginMatch({ mode: "cpu", chars, arena: ["arena", "jubel", "hindernis"].includes(art) ? ort : "stadion", dur: 90, rules: {}, golden: false, diff: 1, names: ["Du", "Gegner"], labels: [null, null], cos: [{ goalfx: fx }, { goalfx: fx }] });
  const st = window.__kd.st; Object.assign(st, { ph: "play", pt: 0, bot: undefined, obs: [], spawnT: 99 });
  st.ev.length = 0;
  Object.assign(st.b, { x: 880, y: 300, vx: 0, vy: 0 });
  const tor = () => { Object.assign(st.b, { x: i ? 150 : 1620, y: 520, vx: i ? -900 : 900, vy: 0, lt: i, ltk: "kick" }); return 4200; };
  if (["tor", "meister", "jubel"].includes(art)) return tor();
  if (art === "super") { su.fireSuper(st, st.p[i], id); return 3000; }
  if (art === "power") { pu.applyPu(st, i, id, st.p[i].x, 400); return 9000; }
  if (art === "hindernis") { st.obs = o.buildObstacles(ort, +lay); return 6000; }
  if (art === "emote") { st.p[i].emo = "emote:" + id; st.p[i].emoT = 2.2; return 2200; }
  return 5000;
}, [...name.split(/:(.*)/s).slice(0, 2), seite, koepfe]);

/** Szene abspielen und auswerten */
export async function messe(page, name, o) {
  const ms = await aufbauen(page, name, o);
  await page.clock.runFor(["arena", "hindernis"].includes(name.split(":")[0]) ? 200 : 16);   // Umbau der Szene nicht mitzählen
  await page.evaluate(() => { window.__bilder = []; });
  await page.clock.runFor(ms);
  const roh = await page.evaluate(() => { const l = window.__bilder; window.__bilder = null; const n = l[0].length, a = new Uint8Array(n * l.length); l.forEach((b, i) => a.set(b, i * n)); let s = ""; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return { n, s: btoa(s) }; });
  const a = Buffer.from(roh.s, "base64"), bilder = [];
  for (let i = 0; i < a.length; i += roh.n) bilder.push(a.subarray(i, i + roh.n));
  return auswerten(bilder, RASTER[0], 1000 / 16);
}
