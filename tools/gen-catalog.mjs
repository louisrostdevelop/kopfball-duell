// Erzeugt supabase/catalog.sql aus den Spielinhalten (js/inhalte, js/content, js/core/economy.js), ohne den Vorrat.
// Gegenstände heißen auf dem Server "art:id" (head:kalle, ball:neon, arena:neon), damit gleiche Namen nicht kollidieren.
// So gibt es nur EINE Quelle für Köpfe, Bälle, Arenen, Preise, Aufgaben, Erfolge und die Karriere.
//   node tools/gen-catalog.mjs          schreibt die Datei
// tests/sim/catalog.test.mjs prüft, dass sie aktuell ist.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CHARS, BALLS, ARENAS, ACHIEVEMENTS, rarityOf, GEM_PRICE, SHOP_LEVEL, PAYMENTS } from "../js/content/config.js";
import { TASKS, WEEKLY } from "../js/core/economy.js";
import { CAREER } from "../js/content/career.js";
import { CHESTS, CHEST_TIERS, COSMETICS, COS_PRICE, FRAMES, HEAD_DUP_XP, MASTERY, MASTERY_ITEMS, PITY, SHARDS } from "../js/content/cosmetics.js";

// Echtgeld-Produkte (Startwerte)
export const PRODUCTS = [
  { id: "gems_100", gems: 100, price: 99 },
  { id: "gems_550", gems: 550, price: 499 },
  { id: "gems_1200", gems: 1200, price: 999 },
  { id: "gems_2600", gems: 2600, price: 1999 },
  { id: "premium_pass", gems: 0, items: ["premium_pass"], price: 499 },
  { id: "starter", gems: 300, price: 299, once: true },
];

const q = v => v === null || v === undefined ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const arr = a => "array[" + a.map(q).join(", ") + "]::text[]";

export function catalogSql() {
  const items = [
    ...CHARS.map(c => ({ id: "head:" + c.id, kind: "head", rarity: rarityOf(c), coins: c.price, gems: GEM_PRICE[rarityOf(c)], meta: { name: c.name, super: c.super } })),
    ...BALLS.map(b => ({ id: "ball:" + b.id, kind: "ball", rarity: rarityOf(b), coins: b.price, gems: null, meta: { name: b.name } })),
    // Arenen: ab Level frei (nicht käuflich), neue erst im Saison-Pass, danach im Shop (Server prüft meta.season)
    ...ARENAS.map(a => ({ id: "arena:" + a.id, kind: "arena", rarity: rarityOf(a), coins: a.level ? null : a.price, gems: null, meta: { name: a.name, ...(a.level ? { level: a.level } : {}), ...(a.season ? { season: a.season } : {}) } })),
    // Kosmetik: (noch) nicht im Shop, nur aus Kisten und zum Herstellen
    // Kosmetik: aus Kisten, herstellbar, im Shop Schuhe immer, alles andere nur im Wochenangebot (game.cos_offer)
    ...COSMETICS.map(c => ({ id: c.id, kind: c.kind, rarity: c.rarity, coins: COS_PRICE[c.rarity].coins, gems: COS_PRICE[c.rarity].gems, meta: { n: c.n, ...(c.fx ? { fx: c.fx } : {}), ...(c.glyph ? { glyph: c.glyph } : {}) } })),
    // Meisterschaft: nur über die Kopf-Stufen (nicht aus Kisten, nicht herstellbar)
    ...MASTERY_ITEMS.map(c => ({ id: c.id, kind: c.kind, rarity: c.rarity, coins: null, gems: null, meta: { src: "mastery", head: c.head, stage: c.stage } })),
    // Rahmen aus Erfolgen, Pass und Liga: nicht aus Kisten, nicht herstellbar
    ...FRAMES.map(c => ({ id: c.id, kind: c.kind, rarity: c.rarity, coins: null, gems: null, meta: { src: c.src } })),
  ];
  const ids = new Set();
  for (const it of items) { if (ids.has(it.id)) throw new Error("doppelte ID im Katalog: " + it.id); ids.add(it.id); }
  const L = ["-- ERZEUGT von tools/gen-catalog.mjs aus js/content und js/core/economy.js. Nicht von Hand ändern.",
    "-- Idempotent: kann beliebig oft eingespielt werden (fügt hinzu und aktualisiert, löscht nichts).", "begin;"];
  L.push("insert into game.items (id, kind, rarity, price_coins, price_gems, meta) values");
  L.push(items.map(i => `  (${q(i.id)}, ${q(i.kind)}, ${q(i.rarity)}, ${q(i.coins)}, ${q(i.gems)}, ${q(JSON.stringify(i.meta))}::jsonb)`).join(",\n"));
  L.push("on conflict (id) do update set kind = excluded.kind, rarity = excluded.rarity, price_coins = excluded.price_coins, price_gems = excluded.price_gems, meta = excluded.meta, active = true;");
  // Was es nicht mehr gibt (z. B. entfernte Kosmetik): nicht löschen (Besitz bleibt), aber nicht mehr aus Kisten oder Shop
  L.push(`update game.items set active = false where id not in (\n${items.map(i => "  " + q(i.id)).join(",\n")}\n);`);
  L.push(`-- Echtgeld ${PAYMENTS ? "an" : "aus"} (PAYMENTS in js/content/config.js)`);
  L.push("insert into game.products (id, gems, items, price_cents, once_per_player, active) values");
  L.push(PRODUCTS.map(p => `  (${q(p.id)}, ${p.gems}, ${arr(p.items || [])}, ${p.price}, ${p.once ? "true" : "false"}, ${PAYMENTS ? "true" : "false"})`).join(",\n"));
  L.push("on conflict (id) do update set gems = excluded.gems, items = excluded.items, price_cents = excluded.price_cents, once_per_player = excluded.once_per_player, active = excluded.active;");
  L.push("insert into game.task_defs (id, goals, reward) values");
  L.push(TASKS.map(t => `  (${q(t.id)}, array[${t.n.join(", ")}], ${t.reward})`).join(",\n"));
  L.push("on conflict (id) do update set goals = excluded.goals, reward = excluded.reward, active = true;");
  L.push("insert into game.achievement_defs (id, reward, stat, goal, chest, item) values");
  L.push(ACHIEVEMENTS.map(a => `  (${q(a.id)}, ${a.reward}, ${q(a.stat || null)}, ${q(a.goal || null)}, ${q(a.chest || null)}, ${q(a.item || null)})`).join(",\n"));
  L.push("on conflict (id) do update set reward = excluded.reward, stat = excluded.stat, goal = excluded.goal, chest = excluded.chest, item = excluded.item;");
  L.push("insert into game.chest_defs (tier, ord, coins_min, coins_max, gems, cos_p, cos_rar, head, sure) values");
  L.push(CHEST_TIERS.map((k, i) => { const c = CHESTS[k]; return `  (${q(k)}, ${i}, ${c.coins[0]}, ${c.coins[1]}, ${c.gems || 0}, ${c.cos.p}, ${q(JSON.stringify(c.cos.rar))}::jsonb, ${q(JSON.stringify(c.head))}::jsonb, ${c.sure ? "true" : "false"})`; }).join(",\n"));
  L.push("on conflict (tier) do update set ord = excluded.ord, coins_min = excluded.coins_min, coins_max = excluded.coins_max, gems = excluded.gems, cos_p = excluded.cos_p, cos_rar = excluded.cos_rar, head = excluded.head, sure = excluded.sure;");
  L.push("insert into game.config (key, value) values");
  L.push([["chest_pity", PITY], ["chest_shards", SHARDS], ["head_dup_xp", HEAD_DUP_XP], ["weekly_defs", WEEKLY], ["mastery", MASTERY], ["shop_level", SHOP_LEVEL]].map(([k, v]) => `  (${q(k)}, ${q(JSON.stringify(v))}::jsonb)`).join(",\n"));
  L.push("on conflict (key) do update set value = excluded.value;");
  L.push("insert into game.career_leagues (id, ord, coins, gems, chest) values");
  L.push(CAREER.map((l, i) => `  (${q(l.id)}, ${i}, ${l.bonus.coins}, ${l.bonus.gems}, ${q(l.chest)})`).join(",\n"));
  L.push("on conflict (id) do update set ord = excluded.ord, coins = excluded.coins, gems = excluded.gems, chest = excluded.chest;");
  L.push("insert into game.career_stages (id, league, idx, diff) values");
  L.push(CAREER.flatMap(l => l.games.map((g, i) => `  (${q(l.id + "." + i)}, ${q(l.id)}, ${i}, ${g.diff})`)).join(",\n"));
  L.push("on conflict (id) do update set league = excluded.league, idx = excluded.idx, diff = excluded.diff;");
  L.push("commit;", "");
  return L.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const f = new URL("../supabase/catalog.sql", import.meta.url), neu = catalogSql(), alt = existsSync(f) ? readFileSync(f, "utf8") : "";
  if (process.argv.includes("--pruefen")) { if (neu !== alt) { console.error("Nicht aktuell (npm run inhalte): supabase/catalog.sql"); process.exit(1); } }
  else { if (neu !== alt) writeFileSync(f, neu); console.log(neu !== alt ? "supabase/catalog.sql geschrieben" : "supabase/catalog.sql war aktuell"); }
}
