// Tore
import { W } from "../../content/config.js";
import { addMeter, ev, keepSuper } from "./base.js";
import { endFx } from "./supers.js";

// ---------- Tore ----------
/** So lange dauert der Torjubel (Sekunden) */
export const GOAL_S = 3.7;
export function goal(st, i) {
  const b = st.b, other = 1 - i;
  st.s[i]++;
  // abgefälscht (b.shk, ball.js): der Ball wäre auch ohne die Berührung drin gewesen, das Tor gehört dem Schützen
  const deflected = b.lt === other && !!b.shk, own = b.lt === other && !deflected;
  const k = deflected ? b.shk : b.ltk, x = deflected ? b.shx : b.ltx;
  const kind = own ? "own" : k === "super" || b.fx ? "super" : ["head", "bomb", "slide"].includes(k) ? k : "kick";
  const long = !own && b.lt >= 0 && (i === 0 ? x < W / 2 - 40 : x > W / 2 + 40);
  const lastSec = !st.gold && st.t < 3;
  const S = st.stats[i];
  // geschenkte Tore zählen für den Spielstand, aber nicht als eigene (Hattrick, Aufgaben)
  if (own) st.stats[other].ownGoals++; else S.goals++;
  if (kind === "head") S.headGoals++;
  if (kind === "super") S.superGoals++;
  if (long) S.longGoals++;
  if (lastSec) S.lastSecGoals++;
  st.lastGoal = { i, kind, long, lastSec, gold: st.gold, x: b.x, y: b.y, s: [...st.s] };
  st.p[i].mood = "happy"; st.p[i].moodT = 3; st.p[other].mood = "sad"; st.p[other].moodT = 3;
  st.p.forEach(keepSuper);
  addMeter(st, st.p[other], 15);
  endFx(st); b.alpha = 1; b.spin = 0; b.stick = null;
  st.ph = "goal"; st.pt = GOAL_S; st.slow = 0.9;
  ev(st, { t: "goal", i, kind, long, lastSec, gold: st.gold, x: b.x, y: b.y, s: [...st.s] });
}
