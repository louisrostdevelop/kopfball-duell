// Tor-Labor: alle Torexplosionen im echten Tor-Moment ansehen, auch solche, die noch nicht im Katalog stehen.
// node tools/serve.mjs, dann /tools/goal-lab/. „Weniger Bewegung“ folgt der Einstellung des Systems.
import { COL, GOAL_W, W } from "/js/content/config.js";
import { setLang, t as trn } from "/js/content/i18n.js";
import { newMatch, tick } from "/js/core/physics.js";
import { GFX } from "/js/ui/render/goalfx.js";
import { fx, initRender, render, setQuality } from "/js/ui/render/render.js";

setLang("de");
await Promise.all(["20px 'Lilita One'", "800 20px Nunito"].map(f => document.fonts.load(f)));
initRender(document.getElementById("cv"));
let st, t = 0, seite = 0, niedrig = false, tempo = 1, dran = Object.keys(GFX)[0];
const ALLE = Object.keys(GFX);

function tor(name) {
  dran = name; const i = seite, dir = i ? 1 : -1, x = i ? GOAL_W / 2 : W - GOAL_W / 2;
  fx.clear(); st = newMatch({ chars: ["kalle", "nala"], arena: "stadion", dur: 90, pus: false, seed: 7 }); st.obs = [];
  Object.assign(st, { ph: "goal", pt: 3.7, slow: 0.9, s: i ? [0, 1] : [1, 0] });
  Object.assign(st.p[i], { x: x + dir * 460, mood: "happy" }); Object.assign(st.p[1 - i], { x: x + dir * 700, mood: "sad" });
  Object.assign(st.b, { x, y: 520, vx: -dir * 80, vy: 0 });
  fx.scene(name, x, 520, { i, col: [COL.p1, COL.p2][i], p: st.p, head: st.p[i].ch });
  fx.net(1 - i, 520, 2.2); fx.shake(26); fx.hype(1); fx.cheer(i);
  fx.goal({ i, x, y: 520, text: trn("goal.goal"), sub: trn("goal.lead"), ch: st.p[i].ch, mood: "happy", fx: true });
  for (const b of document.querySelectorAll("[data-fx]")) b.setAttribute("aria-pressed", String(b.dataset.fx === name));
}
const knopf = (text, fn, name) => { const b = document.createElement("button"); b.textContent = text; if (name) b.dataset.fx = name; b.onclick = () => fn(b); document.getElementById("leiste").append(b); };
ALLE.forEach(n => knopf(n, () => tor(n), n));
const schalter = (text, fn) => knopf(text, b => { b.setAttribute("aria-pressed", String(fn())); tor(dran); });
schalter("Tor links", () => (seite = 1 - seite) === 1);
schalter("Grafik niedrig", () => { niedrig = !niedrig; setQuality(niedrig ? "low" : "high"); return niedrig; });
schalter("Zeitlupe", () => (tempo = tempo === 1 ? 0.25 : 1) < 1);

tor(dran);
let vor = performance.now(), rest = 0;
const bild = jetzt => {
  const dt = Math.min(0.05, (jetzt - vor) / 1000) * tempo; vor = jetzt; t += dt; rest += dt;
  for (; rest >= 1 / 60; rest -= 1 / 60) { tick(st, [{}, {}]); st.ev.length = 0; }
  if (st.ph !== "goal" || st.pt < 2.4) tor(dran);
  render(st, t, { dt, names: ["Du", "Gegner"], labels: [], ballSkin: "klassik", replay: null });
  requestAnimationFrame(bild);
};
requestAnimationFrame(bild);
