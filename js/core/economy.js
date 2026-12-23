// Fortschritt und Wirtschaft als reine Regeln (kein Speicher, kein Browser):
// Standard-Profil, Umzug alter Spielstände, Level-Kurve, Tagesaufgaben, Tages-Challenge, Angebot des Tages.
// Läuft genauso auf einem Server (z. B. in einer Supabase Edge Function), damit Belohnungen dort geprüft werden können.
import { CHARS, ARENAS, BALLS, CHALLENGE_SETS, RULE_KEYS, rarityOf, SHOP_LEVEL } from "../content/config.js";
import { COSMETICS } from "../content/cosmetics.js";
import { layoutsFor } from "../content/layouts.js";
import { t as tr } from "../content/i18n.js";
import { cleanVolume } from "./volume.js";

export const PROFILE_VERSION = 2;

export const defaultProfile = () => ({
  coins: 150, xp: 0, level: 1, earned: 0,
  chars: ["kalle", "yuki", "bolt"], arenas: ["stadion", "strand"], balls: ["klassik"],
  char: "kalle", ball: "klassik", arena: "stadion",
  name: "", diff: 0, dur: 90, pus: true, chaos: false,
  vol: cleanVolume(null), vib: true, quality: "high", motion: "auto",
  stats: { games: 0, wins: 0, goals: 0, headGoals: 0, pus: 0, stomps: 0, supers: 0 },
  ach: {}, daily: { last: "", streak: 0 }, tutorial: false, cupBest: 0, cupDay: "", seenNew: [], tasks: null, iosHint: false, mode: "quick", rules: {}, myPresets: [], chDone: "", endlessBest: 0, dealBought: "", shopSeen: "", career: {}, minis: {}, serien: [],
  // Kisten und Kosmetik: Besitz als volle IDs ("shoes:3"), ausgerüstet, ungeöffnete Kisten, Splitter, Garantie-Zähler
  // equip.heads: eigene Toranimation je Kopf { kalle: { goalfx } }, sonst gilt equip.goalfx. at: Zeit der letzten Änderung (0: nie)
  cos: [], equip: { shoes: null, goalfx: null, title: null, frame: null, emotes: [null, null, null, null], heads: {}, at: 0 }, chests: [], shards: 0, pity: {},
});

const plain = o => (o && typeof o === "object" && !Array.isArray(o) ? o : {});
/** Ausrüstung aus dem Speicher oder vom Server in das aktuelle Format bringen. Unbekannte Gegenstände bleiben stehen (eine
 *  neuere Fassung kennt sie), nur die Form muss stimmen */
export function cleanEquip(e) {
  const d = plain(e), id = v => (typeof v === "string" && v.length <= 40 ? v : null);
  const o = { shoes: id(d.shoes), goalfx: id(d.goalfx), title: id(d.title), frame: id(d.frame), emotes: [0, 1, 2, 3].map(i => id(Array.isArray(d.emotes) ? d.emotes[i] : null)) };
  const heads = Object.entries(plain(d.heads)).map(([k, v]) => [k, { ...plain(v), goalfx: id(plain(v).goalfx) }]).filter(([k, v]) => v.goalfx && k.length <= 20).slice(0, 100);
  // Stand ohne Zeit (vor dieser Fassung): zählt als allererste Änderung, wenn etwas gewählt ist
  const at = Number.isSafeInteger(d.at) && d.at > 0 ? d.at : Number(Object.values(o).flat().some(Boolean));
  return { ...d, ...o, heads: Object.fromEntries(heads), at };
}

/** Zählerwert sicher als ganze Zahl ≥ 0 (Text, NaN, Unendlich → 0) */
export const statNum = v => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(1e9, Math.floor(v))) : 0);

// Gespeicherte Daten (evtl. aus alter Version) auf das aktuelle Format bringen
export function migrateProfile(d) {
  const b = defaultProfile();
  if (!d) return b;
  const p = { ...b, ...d, stats: { ...b.stats, ...(d.stats || {}) }, daily: { ...b.daily, ...(d.daily || {}) }, equip: cleanEquip(d.equip) };
  // Statistik nur als Zahlen (ein manipulierter Gegner konnte Text unterschieben, der dann im Profil landete)
  for (const k of Object.keys(p.stats)) p.stats[k] = statNum(p.stats[k]);
  p.endlessBest = statNum(p.endlessBest);
  p.vol = cleanVolume(d.vol, d);   // die alten Schalter sfx und music zählen nur ohne vol
  p.rules = cleanRules(p.rules, p.dur);
  p.myPresets = (p.myPresets || []).map(x => ({ ...x, rules: cleanRules(x.rules) }));
  return p;
}
// alte Regeln (Ballgewicht, Kopfgröße, win, dur) in das neue Format bringen
export function cleanRules(r, dur) {
  const o = {};
  if (r) for (const k of [...RULE_KEYS, "obs"]) if (r[k] !== undefined) o[k] = r[k];
  if (o.len === undefined) { if (r && r.win >= 5) o.len = "w5"; else if (r && r.win) o.len = "w3"; else if (dur && dur !== 90) o.len = dur; }
  return o;
}

export { xpForLevel as xpFor } from "../content/cosmetics.js";   // wächst bis Level 50, dann gleich
/**
 * Aufwärmen in der Gegnersuche: Stärke des Computers (0 Locker … 3 Legende). Zuletzt gewählte Stufe, höchstens eine neben
 * der, die zum Level passt (nie umgestellt: Standard 1)
 */
export function warmupDiff(level, last) {
  const fit = level < 5 ? 0 : level < 12 ? 1 : level < 25 ? 2 : 3;
  return Math.max(0, fit - 1, Math.min(3, fit + 1, last ?? 1));
}
export const today = () => new Date().toISOString().slice(0, 10);
export const yesterday = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);
export const dailyBonus = streak => 20 + streak * 15;   // wie api.claim_daily

// Zufall aus einem Text: alle Spieler bekommen am selben Tag dieselben Aufgaben und dieselbe Challenge
export function seeded(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }

// ---------- Tagesaufgaben (alle 3 geschafft = Bronze-Kiste) ----------
export const TASKS = [
  { id: "wins", text: n => tr("task.wins", { n }), n: [2, 3], reward: 65 },
  { id: "goals", text: n => tr("task.goals", { n }), n: [5, 8], reward: 50 },
  { id: "headGoals", text: n => tr("task.headGoals", { n }), n: [2, 3], reward: 65 },
  { id: "supers", text: n => tr("task.supers", { n }), n: [3, 5], reward: 50 },
  { id: "pus", text: n => tr("task.pus", { n }), n: [3, 5], reward: 50 },
  { id: "stomps", text: n => tr("task.stomps", { n }), n: [2, 3], reward: 55 },
  { id: "online", text: n => tr("task.online", { n }), n: [1], reward: 70 },
  { id: "hard", text: n => tr("task.hard", { n }), n: [1], reward: 80 },
  { id: "cupRound", text: n => tr("task.cupRound", { n }), n: [2], reward: 65 },
];
export function dailyTaskList(date) {
  const r = seeded(date), pool = [...TASKS], list = [];
  while (list.length < 3) { const t = pool.splice(Math.floor(r() * pool.length), 1)[0]; const n = t.n[Math.floor(r() * t.n.length)]; list.push({ id: t.id, n, prog: 0, done: false, reward: t.reward }); }
  return list;
}
export const taskText = t => TASKS.find(x => x.id === t.id).text(t.n);

// ---------- Wochenaufgaben: 5 pro Woche (gleiche für alle), alle 5 = Silber-Kiste ----------
export const WEEKLY = [
  { id: "wins", n: 10, reward: 100 },
  { id: "goals", n: 25, reward: 80 },
  { id: "heads", n: 3, reward: 100 },        // mit so vielen verschiedenen Köpfen spielen
  { id: "career", n: 3, reward: 100 },       // Karriere-Spiele
  { id: "supers", n: 8, reward: 80 },
  { id: "online", n: 3, reward: 120 },       // Online-Spiele mit Gegnersuche
  { id: "clean", n: 3, reward: 100 },        // Siege zu null
  { id: "headGoals", n: 8, reward: 80 },
];
/** Woche als "2026-W45" (ISO, UTC) */
export function weekOf(d = new Date()) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())), day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return `${y}-W${String(w).padStart(2, "0")}`;
}
export function weeklyList(week) {
  const r = seeded("wk" + week), pool = [...WEEKLY], list = [];
  while (list.length < 5) { const x = pool.splice(Math.floor(r() * pool.length), 1)[0]; list.push({ id: x.id, n: x.n, prog: 0, done: false, reward: x.reward }); }
  return list;
}
export const weeklyText = w => tr("week." + w.id, { n: w.n });

// ---------- Kosmetik im Shop: 6 Angebote pro Woche (mit Server kommt die Liste vom Server) ----------
// Schuhe nicht: die sind immer im Shop (eigener Reiter), wie game.cos_offer auf dem Server
export function cosOffer(week) {
  const r = seeded("cos" + week), pool = COSMETICS.filter(c => c.kind !== "shoes"), out = [];
  while (out.length < 6 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0].id);
  return out;
}

/** Münzen für den ersten Pokal des Tages, zusätzlich zu den Münzen je Spiel (wie api.report_cpu_match) */
export const CUP_BONUS = 300;

// ---------- Belohnung je Spiel (wie api.report_cpu_match) ----------
/** Tagesdeckel für Münzen gegen den Computer und mit Freunden: bis full voll, danach anteilig, ab hard nichts */
export const DAY_CAP = { full: 360, after: 0.2, hard: 900 };
/** used: heute schon gezählte Münzen */
export function capCoins(coins, used) {
  if (used >= DAY_CAP.hard) return 0;
  const full = Math.min(coins, Math.max(0, DAY_CAP.full - used));
  return full + Math.round((coins - full) * DAY_CAP.after);
}
/** Erfahrung: full Münzen des Spiels ohne, coins mit Tagesdeckel, bonus Tages-Challenge */
export const matchXP = ({ friend = false, full, coins, bonus = 0 }) => 15 + (friend ? Math.round(25 * coins / Math.max(1, full)) : Math.round(coins * 2 + bonus * 1.2));

// ---------- Tages-Challenge ----------
export function challengeFor(d) {
  const r = seeded("ch" + d);
  const pick = a => a[Math.floor(r() * a.length)];
  const pre = pick(CHALLENGE_SETS);
  const opp = pick(CHARS).id, arena = pick(ARENAS).id;
  const diff = r() < 0.5 ? 2 : r() < 0.7 ? 1 : 3;
  const len = r() < 0.5 ? "w3" : 60, nl = layoutsFor(arena).length, obsI = r() < 0.45 && nl ? Math.floor(r() * nl) : null;
  return { date: d, opp, arena, diff, preset: pre.id, presetName: pre.name + (obsI !== null ? " + " + layoutsFor(arena)[obsI].name : ""), rules: { ...pre.rules, len, ...(obsI !== null ? { obs: obsI } : {}) }, dur: 60, reward: 150 };   // wie api.report_cpu_match (bonus 150)
}

// ---------- Angebot des Tages: 30 % auf etwas, das man noch nicht hat ----------
export function dealFor(d, owned) {
  const r = seeded("deal" + d);
  const lvl = owned.level || 1, ok = x => x.price && (SHOP_LEVEL[rarityOf(x)] || 1) <= lvl;
  const pool = [...CHARS.filter(c => ok(c) && !owned.chars.includes(c.id)).map(c => ({ kind: "chars", it: c })), ...BALLS.filter(b => ok(b) && !owned.balls.includes(b.id)).map(b => ({ kind: "balls", it: b }))];
  if (!pool.length) return null;
  const x = pool[Math.floor(r() * pool.length)];
  return { kind: x.kind, id: x.it.id, name: x.it.name, old: x.it.price, price: Math.round(x.it.price * 0.7 / 10) * 10 };
}

// ---------- Erfolge: welche sind nach diesem Spiel neu erreicht? ----------
// ctx: Fakten des Spiels, p: Profil (nach dem Spiel). Gibt die IDs zurück, Reihenfolge wie bisher.
export function earnedAchievements(ctx, p, achievements) {
  const ids = [];
  if (ctx.win) ids.push("firstwin");
  if (ctx.myGoals >= 3) ids.push("hattrick");
  if (ctx.win && ctx.conceded === 0) ids.push("cleansheet");
  if (ctx.superGoals > 0) ids.push("supergoal");
  if (ctx.lastSec > 0) ids.push("lastsec");
  if (ctx.longGoals > 0) ids.push("longshot");
  if (ctx.win && ctx.maxDeficit >= 2) ids.push("comeback");
  if (ctx.cupWon) ids.push("cup");
  if (ctx.win && ctx.diff === 3 && ctx.mode === "cpu") ids.push("legend");
  if (ctx.win && ctx.mode === "online") ids.push("online");
  if (p.chars.length >= 6) ids.push("collector");
  achievements.filter(a => a.stat).forEach(a => { if ((p.stats[a.stat] || 0) >= a.goal) ids.push(a.id); });
  return ids;
}
