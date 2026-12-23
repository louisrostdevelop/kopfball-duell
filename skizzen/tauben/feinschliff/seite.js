import { COL, GOAL_W, W } from "/js/content/config.js";
import { setLang, t as trn } from "/js/content/i18n.js";
import { newMatch, tick } from "/js/core/physics.js";
import { GFX, REACT } from "/js/ui/render/goalfx.js";
import { fx, initRender, render, setQuality } from "/js/ui/render/render.js";
setLang("de"); await Promise.all(["20px 'Lilita One'", "800 20px Nunito"].map(f => document.fonts.load(f)));
initRender(document.getElementById("cv"));
let st, t = 0;
window.start = async o => {
  let name = o.name;
  if (o.modul) { const m = await import(o.modul); name = "probe"; GFX.probe = m.default; Object.assign(REACT, m.react || {}); }
  setQuality(o.niedrig ? "low" : "high");
  const i = o.seite, dir = i ? 1 : -1, x = i ? GOAL_W / 2 : W - GOAL_W / 2, h = o.koepfe;
  fx.clear(); st = newMatch({ chars: i ? [h[1], h[0]] : h, arena: o.arena, dur: 90, pus: false, seed: 7 }); st.obs = []; t = 0;
  Object.assign(st, { ph: "play" }); for (let k = 0; k < 20; k++) { t += 1 / 60; render(st, t, opt(1 / 60)); }
  Object.assign(st, { ph: "goal", pt: 3.7, slow: 0.9, s: i ? [0, 1] : [1, 0] });
  Object.assign(st.p[i], { x: x + dir * o.pos[0], mood: "happy" }); Object.assign(st.p[1 - i], { x: x + dir * o.pos[1], mood: "sad", vx: dir * 420, bigT: 9, sc: 1.5 });
  Object.assign(st.b, { x, y: 520, vx: -dir * 80, vy: 0 });
  const da = fx.scene(name, x, 520, { i, col: [COL.p1, COL.p2][i], p: st.p, head: st.p[i].ch });
  if (!da) throw new Error("Szene fehlt: " + name);
  fx.net(1 - i, 520, 2.2); fx.shake(26); fx.hype(1); fx.cheer(i);
  fx.goal({ i, x, y: 520, text: trn("goal.goal"), sub: trn("goal.lead"), ch: st.p[i].ch, mood: "happy", fx: true });
};
const opt = dt => ({ dt, names: ["Du", "Gegner"], labels: [], ballSkin: "klassik", replay: null });
// n Schritte zu 1/60 s; gibt die Zeichenzeit je Bild zurück
window.weiter = n => { const z = []; for (let k = 0; k < n; k++) { t += 1 / 60; tick(st, [{}, {}]); st.ev.length = 0; const a = performance.now(); render(st, t, opt(1 / 60)); z.push(performance.now() - a); } return z; };
window.bereit = true;
