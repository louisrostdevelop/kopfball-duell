// Kosmetik und Kisten.
// Schuhe sind echte Skins (SHOES, gezeichnet in js/inhalte/schuhe/<id>/bild.js), Emotes und Torexplosionen nach Meme-Trends
// (js/inhalte). Rahmen und Meisterschafts-Inhalte sind schlicht gezeichnet; andere Inhalte ersetzen nur
// die Listen (gleiche Felder). Kisten-Tabellen gelten auch auf dem Server (supabase/catalog.sql).
import { imSpiel, jeder, TESTFASSUNG } from "./bestand.js";
import { t } from "./i18n.js";
import { CHARS, SUPERS } from "./config.js";

/** Arten in Reihenfolge der Sammlung (aus Kisten); OWN_KINDS: alles, was man besitzen kann (dazu Titel, Rahmen) */
export const COS_KINDS = ["shoes", "goalfx", "emote", "emoji"];
export const OWN_KINDS = [...COS_KINDS, "title", "frame"];

// Alles kommt aus js/inhalte/<art>/<id>/daten.js (Anleitung: docs/inhalte.md). id auf dem Server und bei gekauften:
// "art:<nr>" bei den ersten Gegenständen (nr ändert sich nie), "art:<id>" bei allen späteren
const ART = { shoes: "schuhe", goalfx: "tore", emote: "emotes", emoji: "emojis" };
const TEXT = { shoes: "shoe", goalfx: "goalfx", emote: "emote", emoji: "emojis" };
/** Animationen der Meister-Emotes: fest die ersten, sonst änderten sich verdiente mit jedem neuen Emote */
const MEISTER_EMOTES = jeder("emotes").filter(d => d.nr).map(d => ({ fx: d.id, label: d.label, ic: d.ic, still: d.still }));
/** Torexplosionen (Szene: bild.js in js/inhalte/tore/<id>) */
export const GOALFX_DEFS = imSpiel("tore").map(d => ({ fx: d.id, ic: d.ic, rarity: d.rarity }));
/** Statt einer id wählbar: jedes Tor eine andere (aus allen eigenen), oder keine (nur je Kopf: trotz gemeinsamer Wahl) */
export const GOALFX_RANDOM = "goalfx:random", GOALFX_NONE = "goalfx:none";
/** Schuh-Skins: skin = Zeichnung, col = Kartenfarbe */
export const SHOES = imSpiel("schuhe").map(d => ({ skin: d.id, rarity: d.rarity, col: d.col }));
// Preise im Shop (Münzen / Juwelen), Freischalt-Level im Shop
export const COS_PRICE = { selten: { coins: 150, gems: 60 }, episch: { coins: 400, gems: 150 }, legend: { coins: 900, gems: 350 } };

function make(kind) {
  return jeder(ART[kind]).map((d, i) => {
    const n = d.nr ?? d.platz ?? i + 1, o = { id: `${kind}:${d.nr ?? d.id}`, kind, n, rarity: d.rarity, col: d.col, v: i };
    if (kind === "emoji") Object.assign(o, { glyph: d.glyph }, d.gezeichnet ? { bild: d.id } : {});
    if (kind === "shoes") o.skin = d.id;
    if (kind === "emote") Object.assign(o, { fx: d.id, label: d.label, ic: d.ic, still: d.still });
    if (kind === "goalfx") Object.assign(o, { fx: d.id, ic: d.ic });
    if (d.status === "vorrat") o.vorrat = true;
    Object.defineProperty(o, "name", { get: () => (kind === "emoji" && !d.gezeichnet ? t("cos.kind.emoji") + " " + o.glyph : t(`${TEXT[kind]}.${d.id}`)), enumerable: true });
    return o;
  });
}
const ALLE_COS = COS_KINDS.flatMap(make);

/** Alle Kosmetik-Gegenstände aus Kisten und Herstellen. id gleich auf dem Server */
export const COSMETICS = ALLE_COS.filter(c => TESTFASSUNG || !c.vorrat);

// ---------- Meisterschaft pro Kopf: 5 Stufen, Belohnungen nur hier (nicht aus Kisten, nicht herstellbar) ----------
// need: Spiele / Siege / Tore / Super-Tore / Siege mit diesem Kopf. Belohnung: Gegenstand und/oder Kiste.
export const MASTERY = [
  { stat: "games", n: 5, item: "title:fan" },
  { stat: "wins", n: 10, item: "frame" },
  { stat: "goals", n: 30, item: "emote", chest: "silver" },
  { stat: "supers", n: 10, item: "goalfx" },
  { stat: "wins", n: 50, item: "title:master", chest: "gold" },
];
const masteryId = (kind, head) => (kind === "title:fan" ? `title:fan-${head}` : kind === "title:master" ? `title:master-${head}` : `${kind}:m-${head}`);
/** Belohnungen der Meisterschaft (schlichte Grafik in der Farbe des Kopfes) */
export const MASTERY_ITEMS = CHARS.flatMap((c, hi) => MASTERY.map((m, si) => {
  const id = masteryId(m.item, c.id), kind = id.split(":")[0];
  const o = { id, kind, head: c.id, stage: si + 1, rarity: "legend", col: c.acc, v: hi, n: "M", mastery: true };
  if (kind === "emote") { Object.assign(o, MEISTER_EMOTES[hi % MEISTER_EMOTES.length], { ic: "★" }); Object.defineProperty(o, "label", { get: () => c.name.toUpperCase(), enumerable: true }); }
  if (kind === "goalfx") Object.assign(o, { fx: "mastery", ic: "★" }); // Szene pro Kopf: goalfx.js HEAD_FX
  // Meister-Rahmen: Ring in der Kopffarbe, Edelstein in der Farbe seines Supers (js/ui/render/frames.js)
  if (kind === "frame") Object.assign(o, { style: "mastery", badge: SUPERS[c.super].col });
  Object.defineProperty(o, "name", { get: () => (kind === "title" ? t(m.item === "title:fan" ? "mastery.titleFan" : "mastery.titleMaster", { name: c.name }) : t("mastery.item." + kind, { name: c.name })), enumerable: true });
  return o;
}));
export const masteryReward = (head, stage) => masteryId(MASTERY[stage - 1].item, head);

// ---------- Rahmen aus Erfolgen, Pass und Liga: nicht aus Kisten, nicht herstellbar ----------
// style = Rahmen, dessen bild.js gilt (js/inhalte/rahmen, ohne Angabe der eigene). src: ach = Siege-Erfolge (ACHIEVEMENTS.item), pass = Pass-Stufe
// (game.new_season), league = Ranked-Saisonende nach Liga (game.maintenance)
export const LEAGUE_IDS = ["bronze", "silver", "gold", "platinum", "diamond", "legend"];
const ALLE_RAHMEN = jeder("rahmen").map(d => {
  const o = { ...Object.fromEntries(Object.entries(d).filter(([k]) => !["status", "platz", "nr"].includes(k))), id: "frame:" + d.id, style: d.style || d.id, kind: "frame", ...(d.status === "vorrat" ? { vorrat: true } : {}) };
  Object.defineProperty(o, "name", { get: () => t("frame." + d.id), enumerable: true });
  return o;
});
export const FRAMES = ALLE_RAHMEN.filter(f => TESTFASSUNG || !f.vorrat);
const ALL = new Map([...ALLE_COS, ...MASTERY_ITEMS, ...ALLE_RAHMEN].map(c => [c.id, c]));
export const cosById = id => ALL.get(id);

// ---------- Kisten ----------
// coins: [von, bis]; cos: Chance auf einen Kosmetik-Gegenstand und Verteilung der Seltenheit;
// head: Chance je Seltenheit auf einen Kopf (doppelter Kopf = Kopf-XP); sure: sicher ein Kopf
export const CHESTS = {
  bronze: { coins: [20, 40], gems: 0, cos: { p: 0.21, rar: { selten: 1 } }, head: { selten: 0.05, episch: 0.01, legend: 0.002 }, c1: "#e0a36a", c2: "#9a5b2c" },
  silver: { coins: [50, 80], gems: 0, cos: { p: 0.42, rar: { selten: 0.7, episch: 0.3 } }, head: { selten: 0.12, episch: 0.05, legend: 0.01 }, c1: "#e4ecf5", c2: "#8a99ad" },
  gold: { coins: [125, 125], gems: 0, cos: { p: 0.6, rar: { episch: 0.8, legend: 0.2 } }, head: { selten: 0.25, episch: 0.18, legend: 0.06 }, c1: "#ffe27a", c2: "#d89400" },
  legend: { coins: [0, 0], gems: 30, cos: { p: 0.6, rar: { legend: 1 } }, head: { episch: 0.5, legend: 0.5 }, sure: true, c1: "#d6b4ff", c2: "#7a3fe0" },
};
export const CHEST_TIERS = ["bronze", "silver", "gold", "legend"];

/** Garantien: spätestens nach so vielen Kisten */
export const PITY = { epic: 10, legend: 40, head: 50, legendHead: 90 };
/** Doppelte Kosmetik -> Splitter; Herstellen kostet Splitter. Doppelter Kopf -> Kopf-XP (auf Level 10: Splitter) */
export const SHARDS = { dup: { selten: 10, episch: 30, legend: 80 }, craft: { selten: 50, episch: 150, legend: 400 } };
export const HEAD_DUP_XP = { selten: 40, episch: 100, legend: 250 };

/** Kiste für ein Level-Up; Level 2 und 5 bringen sicher einen Kopf dieser Seltenheit */
export const levelChest = lvl => (lvl % 25 === 0 ? "legend" : lvl % 10 === 0 ? "gold" : lvl % 5 === 0 ? "silver" : "bronze");
export const LEVEL_SURE_HEAD = { 2: "selten", 5: "episch" };
/** XP für das nächste Level: wächst bis Level 50, danach gleich */
export const xpForLevel = lvl => 120 + (Math.min(lvl, 50) - 1) * 60;
/** Münzen fürs Level-Up (ab Level 50 fest), alle 5 Level Juwelen */
export const levelCoins = lvl => 25 + Math.min(lvl, 50) * 5;
export const LEVEL_GEMS = 20;
