// Spielwelt, Charaktere, Arenen, Bälle, Power-ups, Erfolge
// Feldbreite ist pro Spiel einstellbar (Regel "Feldgröße"). W ist eine Live-Bindung, alle Module sehen den aktuellen Wert.
import { imSpiel, jeder } from "./bestand.js";
import { has, localize, localizeKeys, money, t } from "./i18n.js";
// Bezugsgröße: Auf diese Feldbreite sind die festen Abstände abgestimmt (Bot, Power-ups, Hindernisse). Sie wachsen
// über fw() mit dem Feld mit. Körper, Ball, Sprung, Tempo und Supers bleiben absolut (Reaktionszeit, Spielgefühl).
export const FIELD_REF = 1520, GOAL_REF = 205;
// Standardgröße (Regeln „Feldgröße: Normal“, „Tore: Normal“) als Faktor auf die Bezugsgröße
export const STD_FIELD = 1.16, STD_GOAL = 1.1;   // Feld 16 % breiter, Tore 10 % höher als die Bezugsgröße
export const W0 = Math.round(FIELD_REF * STD_FIELD);
export let W = W0;
export function setFieldW(w) { W = Math.round(w); }
/** Abstand, der mit der Feldbreite mitwächst (Wert gilt für die Bezugsbreite FIELD_REF) */
export const fw = v => v * W / FIELD_REF;
export const H = 720, G = 640;
export const GOAL_W = 112, GOAL_H = Math.round(GOAL_REF * STD_GOAL), BAR_T = 12;
export const HR = 54, BR = 24, SR = 16, FOOT = 55;
export const STEP = 1 / 120;
/** x und y einer Figur, die nicht mitspielt (parke in core/modi.js) */
export const PARKPLATZ = -4000;

export const COL = {
  night: "#0d1b3e", ink: "#0a1230", chalk: "#f7f5ef", p1: "#ff6b1a", p2: "#22d3ee", gold: "#ffe14d", turf: "#1fa84f",
};

// Köpfe, Supers, Arenen und Bälle kommen aus js/inhalte/<art>/<id>/daten.js (Anleitung: docs/inhalte.md). Die Listen hier
// enthalten, was im Spiel auftaucht; charById und arenaById kennen auch den Vorrat, Unbekanntes wird zum ersten Eintrag.
const VERWALTUNG = new Set(["status", "platz", "nr"]);
/** Daten ohne die Felder der Verwaltung; weg: was an anderer Stelle gebraucht wird */
const ohne = (d, ...weg) => Object.fromEntries(Object.entries(d).filter(([k]) => !VERWALTUNG.has(k) && !weg.includes(k)));

/** Alle Köpfe, die diese Fassung kennt, auch auf Vorrat (Auswahl: CHARS) */
export const KOEPFE = jeder("koepfe").map(d => ohne(d, "superCol", "jubel", "torfx", "labor"));
/** Spezialschüsse: Farbe und Texte. Jeder Kopf bringt seinen eigenen mit (super, ohne Angabe wie der Kopf) */
for (const c of KOEPFE) c.super ||= c.id;
export const SUPERS = Object.fromEntries(jeder("koepfe").map(d => [d.super || d.id, { col: d.superCol }]));

const imKopf = new Set(imSpiel("koepfe").map(d => d.id));
export const CHARS = KOEPFE.filter(c => imKopf.has(c.id));
const KOPF = new Map(KOEPFE.map(c => [c.id, c]));
export const charById = id => KOPF.get(id) || CHARS[0];
/** Emoji, mit dem der Kopf sein Tor bejubelt */
export const CELEB = Object.fromEntries(jeder("koepfe").map(d => [d.id, d.jubel]));

// Arenen: g = Schwerkraft-Faktor, bounce = Ballabprall am Boden, grip = Beschleunigung der Spieler, vDrag = Bremsen des Balls
// nach oben/unten (Wasser). Freischalten: level = kostenlos ab Spieler-Level; season = neue Arena, die in der n-ten Saison
// im Pass steckt und danach im Shop zu kaufen ist (price, Level-Sperre nach rarity). Ohne beides: von Anfang an da.
const ALLE_ARENEN = jeder("arenen").map(d => ohne(d, "layouts", "labor"));
/** Spielmodi, Minispiele und Bosse (js/inhalte/modi): jeder ist zugleich eine Bühne, arenaById kennt sie wie eine Arena */
export const MODUS_BUEHNEN = jeder("modi").map(d => ohne(d));
const imArena = new Set(imSpiel("arenen").map(d => d.id));
export const ARENAS = ALLE_ARENEN.filter(a => imArena.has(a.id));
/** Arena ist frei: von Anfang an oder ab dem Spieler-Level. Mit Preis gibt es sie nur im Shop */
export const arenaFree = (a, level) => !a.season && !a.price && (!a.level || level >= a.level);
const ARENA = new Map([...MODUS_BUEHNEN, ...ALLE_ARENEN].map(a => [a.id, a]));
export const arenaById = id => ARENA.get(id) || ARENAS[0];
/** Kennt diese Fassung die Arena oder den Kopf (auch auf Vorrat)? */
export const kennt = (art, id) => (art === "arenen" ? ARENA : KOPF).has(id);

// Bälle: reine Optik (js/inhalte/baelle). Preis nach Seltenheit (BALL_PRICE), Level-Sperre wie alles im Shop
// (SHOP_LEVEL). Nur Shop und Saison-Pass, nicht aus Kisten.
export const BALL_PRICE = { basis: 0, selten: 500, episch: 1200, legend: 2500 };
export const BALLS = imSpiel("baelle").map(({ id, rarity }) => ({ id, rarity, price: BALL_PRICE[rarity] }));

// Power-ups (tag: Wirkung, wenn man es selbst einsammelt; tagOp: wenn der Gegner es hat): Familie (Farbe, Ton), Wirkdauer in s (0 = sofort), im
// Ranked-Topf, selten (Gold, jedes zehnte Erscheinen), Betroffener ("me" Sammler, "op" Gegner, "field" Feld)
export const PU_FAM = { atk: "#ff6a2b", def: "#3fb8ff", mov: "#3ddc84", chaos: "#b07cff", gold: "#ffc21a" };
const pu = (fam, dur, ranked, to, rare = false) => ({ icon: "", col: PU_FAM[fam], fam, dur, ranked, rare, to });
export const POWERUPS = {
  fire:   pu("atk", 10, true, "me"),
  boot:   pu("atk", 6, true, "me"),
  spin:   pu("atk", 10, true, "me"),
  goal:   pu("atk", 6, true, "op"),
  wall:   pu("def", 5, true, "me"),
  bubble: pu("def", 10, true, "me"),
  clone:  pu("def", 6, false, "me"),
  time:   pu("def", 3, false, "me"),
  wings:  pu("mov", 7, true, "me"),
  head:   pu("mov", 6, true, "me"),
  magnet: pu("mov", 10, true, "me"),
  mini:   pu("chaos", 8, true, "op"),
  ice:    pu("chaos", 2.2, false, "op"),
  quake:  pu("chaos", 0, false, "op"),
  float:  pu("chaos", 5, false, "field"),
  wind:   pu("chaos", 5, false, "field"),
  super:  pu("gold", 0, false, "me", true),
  portal: pu("gold", 6, false, "field", true),
};
for (const k of Object.keys(POWERUPS)) POWERUPS[k].icon = k;
export const PU_KEYS = Object.keys(POWERUPS);
/** Topf je Spielart: normal alle außer Gold (16), Ranked nur die Ranked-Spalte (10) */
export const PU_POT = PU_KEYS.filter(k => !POWERUPS[k].rare);
export const PU_RANKED = PU_KEYS.filter(k => POWERUPS[k].ranked);

export const MODS = [
  { id: "bigball" },
  { id: "minihead" },
  { id: "turbo" },
  { id: "lowgrav" },
  { id: "pu2" },
  { id: "superfast" },
];

export const DIFFS = [
  { id: 0, coins: 1 },
  { id: 1, coins: 1.3 },
  { id: 2, coins: 1.7 },
  { id: 3, coins: 2.4 },
];

export const ACHIEVEMENTS = [
  { id: "firstwin",  reward: 50 },
  { id: "hattrick",  reward: 80 },
  { id: "cleansheet",reward: 80 },
  { id: "header10",  reward: 120, goal: 10, stat: "headGoals", series: "header", tier: 1, chest: "bronze" },
  { id: "supergoal", reward: 60 },
  { id: "lastsec",   reward: 100 },
  { id: "longshot",  reward: 80 },
  { id: "comeback",  reward: 150 },
  { id: "cup",       reward: 200 },
  { id: "legend",    reward: 250 },
  { id: "online",    reward: 100 },
  { id: "collector", reward: 150 },
  { id: "powerups",  reward: 100, goal: 25, stat: "pus", series: "pus", tier: 1, chest: "bronze" },
  { id: "goals50",   reward: 200, goal: 50, stat: "goals", series: "goals", tier: 1, chest: "bronze" },
  { id: "stomp",     reward: 80, goal: 10, stat: "stomps", series: "stomp", tier: 1, chest: "bronze" },
  { id: "wins25",    reward: 300, goal: 25, stat: "wins", series: "wins", tier: 1, chest: "bronze", item: "frame:medal-bronze" },
  // Stufen 2 und 3 (Kiste je Stufe)
  { id: "header100", reward: 250, goal: 100, stat: "headGoals", series: "header", tier: 2, chest: "silver" },
  { id: "header500", reward: 500, goal: 500, stat: "headGoals", series: "header", tier: 3, chest: "gold" },
  { id: "pus150",    reward: 200, goal: 150, stat: "pus", series: "pus", tier: 2, chest: "silver" },
  { id: "pus500",    reward: 400, goal: 500, stat: "pus", series: "pus", tier: 3, chest: "gold" },
  { id: "goals500",  reward: 400, goal: 500, stat: "goals", series: "goals", tier: 2, chest: "silver" },
  { id: "goals2000", reward: 800, goal: 2000, stat: "goals", series: "goals", tier: 3, chest: "gold" },
  { id: "stomp50",   reward: 200, goal: 50, stat: "stomps", series: "stomp", tier: 2, chest: "silver" },
  { id: "stomp200",  reward: 400, goal: 200, stat: "stomps", series: "stomp", tier: 3, chest: "gold" },
  { id: "wins250",   reward: 600, goal: 250, stat: "wins", series: "wins", tier: 2, chest: "silver", item: "frame:medal-silver" },
  { id: "wins1000",  reward: 1000, goal: 1000, stat: "wins", series: "wins", tier: 3, chest: "gold", item: "frame:medal-gold" },
];

export const EMOTES = ["😂", "🔥", "😤", "😎", "🤡", "GG"];
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const rand = (a, b) => a + Math.random() * (b - a);

// Seltenheit: Köpfe fest (rarity), Bälle und Arenen nach Preis
export const RARITY = localizeKeys({ basis: 0, selten: 0, episch: 0, legend: 0 }, "rarity");
export const rarityOf = c => c.rarity || (!c.price ? "basis" : c.price <= 300 ? "selten" : c.price <= 500 ? "episch" : "legend");
/** Shop: ab welchem Level eine Seltenheit kaufbar ist (Kisten sind nicht gesperrt) */
export const SHOP_LEVEL = { basis: 1, selten: 1, episch: 5, legend: 10 };
// Juwelen-Preis von Köpfen nach Seltenheit (Basis-Köpfe gibt es nur für Münzen). Gilt auch auf dem Server (catalog.sql).
// Kopf-Level 1 bis 10 (Server: head_max_level). Stufe 10 = +25 % Schusskraft, +25 % schnellere Super-Ladung, +5 % Tempo.
// Sprung bleibt gleich (höhere Sprünge verändern das Timing, das hilft kaum und fühlt sich fremd an).
// Messung: tools/balance/levels.mjs
export const HEAD_MAX_LEVEL = 10;
export const headBonus = lvl => Math.max(0, Math.min(1, ((lvl || 1) - 1) / (HEAD_MAX_LEVEL - 1))) * 0.25;
export function leveledStats(c, lvl) {
  const b = headBonus(lvl);
  return b ? { ...c, pow: c.pow * (1 + b), spd: c.spd * (1 + b * 0.2) } : c;
}
export const GEM_PRICE = { basis: null, selten: 450, episch: 700, legend: 900 };
export const gemPrice = c => GEM_PRICE[rarityOf(c)];
// Echtgeld-Käufe (Juwelen-Pakete, Starter-Paket, Premium-Pass für Euro). Aus: kein Juwelen-Tab, keine Euro-Preise,
// der Server-Katalog (tools/gen-catalog.mjs) stellt alle Produkte auf inaktiv, dann lehnt auch create-checkout ab.
// Juwelen gibt es weiter im Spiel (Pass, Erfolge, Kisten), der Premium-Pass bleibt für Juwelen kaufbar.
// Standardmäßig aus; einschalten: hier true, Katalog neu erzeugen und einspielen.
export const PAYMENTS = false;
// Euro-Wert von Juwelen, bei Echtgeld immer neben Juwelen-Preisen angezeigt (Basis: kleinstes Paket, 100 Juwelen = 0,99 €)
export const gemsInEuro = n => money(Math.round(n * 0.99));

// Spielmodi (Reihenfolge = Reihenfolge der Karten)
// Modus-Wahl: side = Reiter (on = Online, off = Offline), group = Abschnitt (nur hochkant beschriftet).
// Je Reiter ist der erste Modus die große Kachel. Reihenfolge = Reihenfolge auf dem Bildschirm.
export const MODES = [
  // nur mit Server (Gegnersuche): mit Liga und Wertung / zufälliger Gegner ohne Wertung
  { id: "ranked",  icon: "i-crown",  side: "on",  c1: "#ffd84a", c2: "#d97706", server: true },
  { id: "casual",  icon: "i-globe",  side: "on",  c1: "#5fd0ff", c2: "#1773d6", server: true },
  { id: "online",  icon: "i-users",  side: "on",  c1: "#b28cff", c2: "#5f33dc" },
  { id: "career",  icon: "i-star",   side: "off", group: "prog", c1: "#6b9bff", c2: "#2348d6" },
  { id: "daily",   icon: "i-cal",    side: "off", group: "prog", c1: "#ff7f8f", c2: "#d61f5a" },
  { id: "cup",     icon: "i-trophy", side: "off", group: "prog", c1: "#ffd84a", c2: "#e08a00" },
  { id: "endless", icon: "i-inf",    side: "off", group: "prog", c1: "#b28cff", c2: "#6a3ae0" },
  { id: "quick",   icon: "i-play",   side: "off", group: "free", c1: "#ffa06b", c2: "#e04d00" },
  { id: "local",   icon: "i-users",  side: "off", group: "free", c1: "#6ff094", c2: "#179b45" },
  { id: "train",   icon: "i-target", side: "off", group: "free", c1: "#5fe3e8", c2: "#0b8fa6" },
];

// Eigene Regeln: wenige Einstellungen mit klaren Stufen. "more" = unter „Mehr“ eingeklappt
export const RULE_OPTS = [
  { k: "kick",   opts: [[0.8], [1], [1.2], [1.45]] },
  { k: "bounce", opts: [[0.7], [1], [1.2], [1.4]] },
  { k: "ball",   opts: [[0.75], [1], [1.35], [1.8]] },
  { k: "goal",   opts: [[0.8], [1], [1.25], [1.5]] },
  { k: "speed",  opts: [[0.85], [1], [1.25]] },
  { k: "len",    opts: [[60], [90], [120], ["w3"], ["w5"]] },
  { k: "field",  opts: [[0.82], [1], [1.18]], more: true },
  { k: "grav",   opts: [[0.55], [1], [1.35]], more: true },
  { k: "floor",  opts: [["normal"], ["ice"]], more: true },
  { k: "pu",     opts: [["off"], ["normal"], ["many"]], more: true },
  { k: "supers", opts: [[true], [false]], more: true },
];
export const RULE_KEYS = RULE_OPTS.map(o => o.k);
// Schnellwahl (max. 3). Die Spiellänge bleibt beim Anwenden, wie sie ist.
export const RULE_PRESETS = [
  { id: "chaos", c1: "#ff8cc2", c2: "#d9267a", rules: { kick: 1.2, bounce: 1.2, ball: 1.35, pu: "many" } },
  { id: "moon",  c1: "#9aa0c0", c2: "#4b4f78", rules: { grav: 0.55, bounce: 1.2 } },
  { id: "ice",   c1: "#7eeaff", c2: "#0a95c4", rules: { floor: "ice", speed: 1.25 } },
];
// Feste Regelsätze für die Tages-Challenge (dürfen mehr als der Editor)
export const CHALLENGE_SETS = [
  { id: "chaos",  rules: { kick: 1.2, bounce: 1.2, ball: 1.35, pu: "many" } },
  { id: "moon",   rules: { grav: 0.55, bounce: 1.2 } },
  { id: "ice",    rules: { floor: "ice", speed: 1.25 } },
  { id: "giants", rules: { head: 1.3, goal: 1.25 } },
  { id: "mini",   rules: { goal: 0.8, ball: 0.75 } },
  { id: "heavy",  rules: { weight: "heavy", goal: 1.25, ball: 1.35 } },
  { id: "brutal", rules: { kick: 1.45, bounce: 1.2 } },
  { id: "pure",   rules: { pu: "off", supers: false } },
];

// ---------- Texte: kommen aus js/content/i18n/<sprache>.js (Schlüssel = Präfix.id.Feld) ----------
localize(Object.entries(SUPERS).map(([id, o]) => Object.assign(o, { id })), "super", ["name", "desc"]);
localize(ALLE_ARENEN, "arena", ["name", "desc"]);
localize(MODUS_BUEHNEN, "modus", ["name", "desc"]);
// Köpfe heißen überall gleich (name in daten.js), außer ihre Texte bringen je Sprache einen Namen mit
localize(KOEPFE.filter(c => has(`kopf.${c.id}.name`)), "kopf", ["name"]);
localize(BALLS, "ball", ["name"]);
localize(Object.entries(POWERUPS).map(([id, o]) => Object.assign(o, { id })), "pu", ["name", "tag", "tagOp"]);
localize(MODS, "mod", ["name"]);
localize(DIFFS, "diff", ["name"]);
localize(ACHIEVEMENTS, "ach", ["name", "desc"]);
localize(MODES, "mode", ["name", "desc"]);
for (const m of MODES) Object.defineProperty(m, "tags", { enumerable: true, get: () => { const out = []; for (let i = 0; has(`mode.${m.id}.tags.${i}`); i++) out.push(t(`mode.${m.id}.tags.${i}`)); return out; } });
localize(RULE_OPTS, "rule", ["name"], "k");
for (const r of RULE_OPTS) r.opts.forEach((o, i) => Object.defineProperty(o, 1, { enumerable: true, get: () => t(`rule.${r.k}.opt.${i}`) }));
localize(RULE_PRESETS, "preset", ["name", "desc"]);
localize(CHALLENGE_SETS, "chset", ["name"]);
