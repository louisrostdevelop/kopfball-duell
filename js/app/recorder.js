// Aufnahme für die Tor-Wiederholung: 60 Bilder je Sekunde Spielzeit, egal wie oft der Bildschirm zeichnet
import { STEP } from "../content/config.js";
import { TICK } from "../core/physics.js";
import { clone } from "../core/rollback.js";

/** So viele Bilder hält die Aufnahme, so viele zeigt die Wiederholung */
const KEEP = 200, SHOW = 160;
const STEPS = Math.round(TICK / STEP);   // Physikschritte je Bild
let n = 0;

/** Bild für die Wiederholung: was die Darstellung zeichnet, inklusive Feldwirkungen der Power-ups (Kopien, das Spiel läuft weiter) */
export function snap(st) {
  return { obsP: (st.obs || []).map(o => (o.z ? { x: o.x, y: o.y, z: clone(o.z) } : { x: o.x, y: o.y })), ...(st.ix ? { ix: clone(st.ix) } : {}), arena: st.arena, s: st.s, t: st.t, el: st.el, ph: st.ph, gold: st.gold, mod: st.mod, rules: st.rules,
    wind: { ...st.wind }, wall: [...st.wall], wallHp: [...st.wallHp], bigGoal: [...st.bigGoal], clone: st.clone.map(c => ({ ...c })), slow2: [...st.slow2],
    floatT: st.floatT, portal: st.portal && { ...st.portal }, pu: st.pu.map(u => ({ ...u })),
    b: { ...st.b, stick: st.b.stick && { ...st.b.stick } }, p: st.p.map(p => ({ ...p })) };
}

/** Ein Bild aufnehmen (online: je Takt) */
export function recordFrame(rec, st) {
  if (st.ph !== "play") return;
  rec.push(snap(st));
  if (rec.length > KEEP) rec.shift();
}
/** Nach jedem Physikschritt aufrufen (offline) */
export function recordStep(rec, st) { if (n++ % STEPS === 0) recordFrame(rec, st); }

export const replayOf = rec => rec.slice(-SHOW);
