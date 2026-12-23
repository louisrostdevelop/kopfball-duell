// Skizzenlabor: echter Zeichencode, eine Skizze ersetzt Kulisse und Hindernisse. ?s=<datei ohne .js> oder ?ref=<arena>
import { G, W } from "/js/content/config.js";
import { setLang } from "/js/content/i18n.js";
import { newMatch, tick } from "/js/core/physics.js";
import { buildObstacles } from "/js/content/layouts.js";
const q = new URLSearchParams(location.search), H = location.origin;
setLang("de");
let src = (await (await fetch("/js/ui/render/render.js")).text()).replace(/\r\n/g, "\n");
src = src.replace(/from "\.\//g, `from "${H}/js/ui/render/`).replace(/from "(?:\.\.\/){2}/g, `from "${H}/js/`) + "\nexport const LAB = { PLUS, ARENA_BG, OBS_STYLE, pitch, fieldLines, front };";
const E = await import(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
await Promise.all(["20px 'Lilita One'", "900 20px Nunito"].map(f => document.fonts.load(f)));
E.initRender(document.getElementById("cv"));
const m = q.get("s") ? await import(`./${q.get("s")}.js`) : null, id = m ? "skizze" : q.get("ref") || "stadion";
if (m) { const a = m.arena(E.LAB); E.LAB.PLUS[id] = a; E.LAB.ARENA_BG[id] = a.bg; E.LAB.OBS_STYLE[id] = m.style || E.LAB.OBS_STYLE.stadion; }
let st, t = 0;
/** o: { t, layout, a:{}, b:{}, ball:{}, bots, chars, st:{} (freie Zustände für die Skizze), grafik, tor:0|1 } */
window.open_ = o => {
  st = newMatch({ chars: o.chars || ["kalle", "nala"], arena: m ? "stadion" : id, dur: 90, pus: false, seed: 7, bots: o.bots ? [2, 2] : undefined });
  st.arena = id; st.ph = "play"; st.pt = 0; st.obs = m ? (m.make ? m.make(o.layout || 0, { W, G }) : []) : buildObstacles(id, o.layout || 0);
  Object.assign(st, o.st || {}); Object.assign(st.p[0], { x: 560, y: 586, dir: 1 }, o.a); Object.assign(st.p[1], { x: 1230, y: 586, dir: -1 }, o.b); Object.assign(st.b, { x: 860, y: 400, vx: 200, vy: -60 }, o.ball);
  t = o.t ?? 4; E.fx.clear(); E.setQuality(o.grafik || "high");
  if (o.tor !== undefined) { E.fx.cheer(o.tor); }
};
/** n Bilder; lauf=true rechnet das Spiel mit (ohne eigene Mechanik der Skizze, die gehört in m.schritt(st, dt)) */
window.bilder_ = (n, lauf) => { for (let i = 0; i < n; i++) { t += 1 / 60;
  if (lauf) { const ob = st.obs; st.arena = "stadion"; st.obs = []; tick(st, [{}, {}]); st.arena = id; st.obs = ob; m?.schritt?.(st, 1 / 60); st.ev.length = 0; }
  st.el = t; E.render(st, t, { dt: 1 / 60, names: ["Du", "Gegner"], labels: [], ballSkin: "klassik", replay: null }); } };
window.szenen_ = m?.szenen || { ruhe: {} };
window.bereit = true;
