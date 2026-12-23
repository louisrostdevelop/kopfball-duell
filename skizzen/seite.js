import { COL, GOAL_W, W } from "/js/content/config.js";
import { setLang, t as trn } from "/js/content/i18n.js";
import { newMatch, tick } from "/js/core/physics.js";
import { GFX, REACT } from "/js/ui/render/goalfx.js";
import { fx, initRender, render, setQuality } from "/js/ui/render/render.js";
setLang("de");
await Promise.all(["20px 'Lilita One'", "800 20px Nunito"].map(f => document.fonts.load(f)));
initRender(document.getElementById("cv"));
const seed = n => { Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647; };
let st, t = 0;
const bild = (dt = 1 / 60) => { t += dt; tick(st, [{}, {}]); st.ev.length = 0; render(st, t, { dt, names: ["Du", "Gegner"], labels: [], ballSkin: window.S.ball, replay: null }); };
window.S = {
  ball: "klassik", GFX,
  async laden(pfad) { if (GFX[pfad]) return pfad; const m = (await import(pfad)).default; if (m.reaktionen) Object.assign(REACT, m.reaktionen); GFX[pfad] = m; return pfad; },
  qualitaet: setQuality,
  /** o: { seite 0 = links schießt (Tor rechts), 1; chars, arena, pos [Schütze, Gegner] Abstand vom Tor, y Ballhöhe } */
  tor(name, o = {}) {
    seed(42); const i = o.seite || 0, dir = i ? 1 : -1, x = i ? GOAL_W / 2 : W - GOAL_W / 2, y = o.y || 520, pos = o.pos || [460, 700];
    fx.clear(); st = newMatch({ chars: o.chars || ["kalle", "nala"], arena: o.arena || "stadion", dur: 90, pus: false, seed: 7 }); st.obs = [];
    for (let k = 0; k < 40; k++) render(st, t += 1 / 60, { dt: 1 / 60, names: ["Du", "Gegner"], labels: [], ballSkin: "klassik", replay: null });
    Object.assign(st, { ph: "goal", pt: 3.7, slow: 0.9, s: i ? [0, 1] : [1, 0] });
    Object.assign(st.p[i], { x: x + dir * pos[0], mood: "happy" }); Object.assign(st.p[1 - i], { x: x + dir * pos[1], mood: "sad" });
    Object.assign(st.b, { x, y, vx: -dir * 80, vy: 0 });
    seed(42); fx.scene(name, x, y, { i, col: [COL.p1, COL.p2][i], p: st.p, head: st.p[i].ch });
    fx.net(1 - i, y, 2.2); fx.shake(26); fx.hype(1); fx.cheer(i);
    fx.goal({ i, x, y, text: trn("goal.goal"), sub: trn("goal.lead"), ch: st.p[i].ch, mood: "happy", fx: true });
  },
  bis(n) { for (let k = 0; k < n; k++) bild(); },
  messen(name, o) {
    const cv = document.getElementById("cv"), p = document.createElement("canvas"); p.width = p.height = 1; const px = p.getContext("2d", { willReadFrequently: true });
    const fertig = () => { px.drawImage(cv, 0, 0, 1, 1, 0, 0, 1, 1); px.getImageData(0, 0, 1, 1); };
    S.tor(name, o); fertig(); const a = performance.now(); for (let k = 0; k < 90; k++) { bild(); if (k % 10 === 9) fertig(); } return (performance.now() - a) / 90;
  },
};
