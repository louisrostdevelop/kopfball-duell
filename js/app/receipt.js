// Abrechnung eines Spiels: Stand vor dem Spiel merken und mit dem gebuchten Stand vergleichen. So zeigt das Ergebnis genau,
// was dazugekommen ist, egal ob das Spiel selbst oder der Server gebucht hat.
import { arenaFree, ARENAS } from "../content/config.js";
import { cosById, levelChest, masteryReward } from "../content/cosmetics.js";
import { headStat, S, tasks, weekly, xpFor } from "./profile.js";
import { passView } from "./account.js";

const TASK_ROWS = 3;   // mehr passt am Handy quer nicht neben Level und Pass

/** head: Kopf, mit dem gespielt wurde (null: zu zweit an einem Gerät) */
export function snapshot(head) {
  const v = passView(), h = head && headStat(head);
  return { gems: S.gems || 0, level: S.level, chests: S.chests.map(c => c.id), tasks: tasks(), weekly: weekly(), pass: v && { season: v.season, points: v.points }, head, mastery: h ? h.mastery : 0, headXp: h ? h.xp : 0 };
}

/** Offene Aufgaben, die in diesem Spiel weitergekommen sind (gleicher Tag, gleiche Woche); geschaffte stehen bei den Münzen */
const moved = (now, was) => now.filter(x => { const o = was.find(y => y.id === x.id && y.n === x.n); return o && !x.done && x.prog > o.prog; });

/** Unterschied zum gemerkten Stand */
export function gainedSince(b) {
  const v = passView(), next = v && v.tiers.find(x => x.points > v.points), wk = weekly(), h = b.head && headStat(b.head);
  const levels = Array.from({ length: Math.max(0, S.level - b.level) }, (_, i) => b.level + 1 + i);
  const chests = S.chests.filter(c => !b.chests.includes(c.id));
  return {
    levels, chests: chests.map(c => c.tier), levelChest: chests.some(c => c.source === "level"),
    gems: Math.max(0, (S.gems || 0) - b.gems), headXp: h ? Math.max(0, h.xp - b.headXp) : 0,
    level: { n: S.level, xp: S.xp, need: xpFor(S.level), chest: levelChest(S.level + 1) },
    pass: v && b.pass && v.season === b.pass.season && next ? { gain: Math.max(0, v.points - b.pass.points), points: v.points, next: next.points, open: v.claimable } : null,
    tasks: [...moved(tasks(), b.tasks), ...(wk.week === b.weekly.week ? moved(wk.list, b.weekly.list) : [])].slice(0, TASK_ROWS),
    items: [
      ...(h ? Array.from({ length: Math.max(0, h.mastery - b.mastery) }, (_, i) => cosById(masteryReward(b.head, b.mastery + 1 + i)).name) : []),
      ...ARENAS.filter(a => a.level && !arenaFree(a, b.level) && arenaFree(a, S.level)).map(a => a.name),
    ],
  };
}
