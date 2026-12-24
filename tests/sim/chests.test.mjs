// Kisten (lokal, gleiche Regeln wie auf dem Server): Chancen, Garantien, doppelte, sichere Köpfe, Level-Kisten
import { test } from "node:test";
import assert from "node:assert/strict";
import { inhalte } from "../../tools/inhalte/lesen.mjs";
const { rollChest } = await import("../../js/core/chests.js");
const K = await import("../../js/content/cosmetics.js");
const C = await import("../../js/content/config.js");

const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const base = () => ({ owned: new Set(["head:kalle", "head:yuki", "head:bolt"]), heads: {}, pity: {} });

test("Inhalte: alle freigegebenen Gegenstände, IDs eindeutig, Kisten-Chancen gültig", async () => {
  const frei = inhalte().filter(x => x.status === "aktiv" && ["schuhe", "tore", "emotes", "emojis"].includes(x.art)).length;
  assert.equal(K.COSMETICS.length, frei); assert.ok(frei >= 44, "nie weniger als einmal freigegeben");
  assert.equal(new Set(K.COSMETICS.map(c => c.id)).size, frei);
  assert.ok(!K.COSMETICS.some(c => c.kind === "hat"));
  assert.ok(K.COSMETICS.filter(c => c.kind === "shoes").every(c => c.skin));
  // Trend-Emotes: jede Figur-Emote hat Animation und Symbol (Text freiwillig); Emoji eindeutig und nicht schon frei
  const em = K.COSMETICS.filter(c => c.kind === "emote"), ej = K.COSMETICS.filter(c => c.kind === "emoji");
  assert.ok(em.every(c => c.fx && c.ic) && new Set(em.map(c => c.fx)).size === em.length);
  assert.equal(new Set(ej.map(c => c.glyph)).size, ej.length);
  assert.ok(!ej.some(c => C.EMOTES.includes(c.glyph)), "Emoji nicht doppelt zu den freien");
  assert.ok(K.MASTERY_ITEMS.filter(c => c.kind === "emote").every(c => c.fx && c.label));
  // Torexplosionen: jede hat eine Szene, Reaktionen gibt es oder bringt sie mit
  const { GFX, REACT } = await import("../../js/ui/render/goalfx.js");
  const gx = K.COSMETICS.filter(c => c.kind === "goalfx");
  assert.ok(gx.every(c => GFX[c.fx] && GFX[c.fx].dur > 0 && c.ic) && new Set(gx.map(c => c.fx)).size === gx.length);
  for (const g of Object.values(GFX)) for (const k of Object.values(g.react || {}).map(r => [r].flat()[0])) assert.ok(typeof k === "function" || REACT[k], k);
  for (const [k, g] of Object.entries(GFX)) assert.ok(g.back || g.front, k);
  // Ausschnitt in der Ausrüstung: beide Spieler (430 und 730) ganz im Bild, nicht über das Feld hinaus
  for (const [k, { vorschau: v }] of Object.entries(GFX)) if (v) assert.ok(v.length === 2 && v[0] >= 0 && v[0] <= 430 - C.HR && v[1] >= 730 + C.HR && v[1] <= C.W, k + ": vorschau");
  // Ids sind gekauft und auf dem Server: Platz, Zeichnung und Seltenheit bleiben für immer
  assert.deepEqual(gx.slice(0, 18).map(c => `${c.id} ${c.fx} ${c.rarity}`), ["67 selten", "crash selten", "peak selten", "brainrot episch", "dank episch", "ko episch", "aura legend", "glitch legend", "ente selten", "katze selten", "netz selten", "achterbahn episch", "welle episch", "drache legend", "choreo selten", "tresor episch", "denkmal episch", "ufo legend"].map((x, i) => `goalfx:${i + 1} ${x}`));
  // Meisterschaft: jeder Kopf hat eine eigene Torexplosion
  const { HEAD_FX } = await import("../../js/ui/render/goalfx.js");
  assert.deepEqual(C.CHARS.filter(c => !HEAD_FX[c.id]).map(c => c.id), [], "jeder Kopf hat ein Motiv");
  assert.ok(K.MASTERY_ITEMS.filter(c => c.kind === "goalfx").every(c => c.fx === "mastery" && GFX.mastery));
  for (const k of K.CHEST_TIERS) {
    const c = K.CHESTS[k], s = Object.values(c.cos.rar).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(s - 1) < 1e-9, k + ": Seltenheiten der Kosmetik = 100 %");
    assert.ok(Object.values(c.head).reduce((a, b) => a + b, 0) <= 1 + 1e-9);
  }
  assert.deepEqual([1, 2, 5, 10, 25, 50].map(K.levelChest), ["bronze", "bronze", "silver", "gold", "legend", "legend"]);
  assert.equal(K.xpForLevel(50), K.xpForLevel(80), "ab Level 50 gleich");
});

test("Chancen stimmen über viele Kisten (Bronze)", () => {
  const r = rng(1); let cos = 0, heads = 0; const n = 20000;
  for (let i = 0; i < n; i++) { const o = rollChest("bronze", { ...base(), owned: new Set() }, r); if (o.items.some(x => x.kind !== "head")) cos++; if (o.items.some(x => x.kind === "head")) heads++; }
  assert.ok(Math.abs(cos / n - 0.21) < 0.02, "Kosmetik ~21 %: " + cos / n);
  assert.ok(Math.abs(heads / n - 0.062) < 0.01, "Kopf ~6,2 %: " + heads / n);
});

test("Garantien: Episch, Legendär, neuer Kopf, legendärer Kopf", () => {
  const r = rng(2);
  let o = rollChest("bronze", { ...base(), pity: { epic: 9 } }, r);
  assert.ok(o.items.some(x => ["episch", "legend"].includes(x.rarity)) && o.pity.epic === 0);
  o = rollChest("bronze", { ...base(), pity: { legend: 39 } }, r);
  assert.ok(o.items.some(x => x.kind !== "head" && x.rarity === "legend") && o.pity.legend === 0);
  o = rollChest("bronze", { ...base(), pity: { head: 49 } }, r);
  assert.ok(o.items.some(x => x.kind === "head" && !x.dup) && o.pity.head === 0);
  o = rollChest("bronze", { ...base(), pity: { legendHead: 89 } }, r);
  assert.ok(o.items.some(x => x.kind === "head" && x.rarity === "legend" && !x.dup));
  // Zähler laufen hoch
  o = rollChest("bronze", { ...base(), pity: { epic: 3 } }, () => 0.99);
  assert.equal(o.pity.epic, 4); assert.equal(o.items.length, 0);
});

test("Sicher ein neuer Kopf (Level 2 / 5), Legendär-Kiste immer mit Kopf", () => {
  for (let s = 0; s < 50; s++) {
    const o = rollChest("bronze", base(), rng(s), "selten");
    const h = o.items.find(x => x.kind === "head");
    assert.ok(h && !h.dup && h.rarity === "selten");
    const l = rollChest("legend", base(), rng(s + 100));
    assert.ok(l.items.some(x => x.kind === "head") && l.gems === 30);
  }
});

test("Doppelt: Kosmetik -> Splitter, Kopf -> Kopf-XP, Kopf auf Level 10 -> Splitter", () => {
  const all = new Set([...K.COSMETICS.map(c => c.id), ...C.CHARS.map(c => "head:" + c.id)]);
  let shards = 0, xp = 0;
  for (let s = 0; s < 300; s++) { const o = rollChest("gold", { owned: all, heads: {}, pity: {} }, rng(s)); shards += o.shards; xp += o.items.reduce((a, x) => a + (x.headXp || 0), 0); assert.ok(o.items.every(x => x.dup)); }
  assert.ok(shards > 0 && xp > 0);
  const maxed = Object.fromEntries(C.CHARS.map(c => [c.id, 10]));
  for (let s = 0; s < 100; s++) { const o = rollChest("gold", { owned: all, heads: maxed, pity: {} }, rng(s)); assert.ok(o.items.every(x => !x.headXp)); }
});

test("Wochenaufgaben: ISO-Woche, 5 feste Aufgaben pro Woche, Erfolgs-Stufen haben Kisten", async () => {
  const E = await import("../../js/core/economy.js");
  assert.equal(E.weekOf(new Date("2026-11-06T12:00:00Z")), "2026-W45");
  assert.equal(E.weekOf(new Date("2027-01-01T12:00:00Z")), "2026-W53");
  assert.equal(E.weekOf(new Date("2026-11-09T00:30:00Z")), "2026-W46", "Montag beginnt die neue Woche");
  const a = E.weeklyList("2026-W45"), b = E.weeklyList("2026-W45");
  assert.equal(a.length, 5); assert.deepEqual(a, b); assert.equal(new Set(a.map(x => x.id)).size, 5);
  const series = {};
  for (const x of C.ACHIEVEMENTS.filter(y => y.series)) (series[x.series] = series[x.series] || []).push(x);
  for (const [k, l] of Object.entries(series)) {
    assert.deepEqual(l.map(x => x.tier).sort(), [1, 2, 3], k);
    assert.deepEqual(l.sort((p, q) => p.tier - q.tier).map(x => x.chest), ["bronze", "silver", "gold"], k);
    assert.ok(l[0].goal < l[1].goal && l[1].goal < l[2].goal, k + ": Ziele steigen");
  }
});

test("Kosmetik-Wochenangebot: 6 verschiedene, nie Schuhe (die sind immer im Shop), wie game.cos_offer", async () => {
  const E = await import("../../js/core/economy.js");
  for (let w = 1; w <= 52; w++) {
    const o = E.cosOffer(`2027-W${String(w).padStart(2, "0")}`);
    assert.equal(o.length, 6); assert.equal(new Set(o).size, 6);
    assert.ok(o.every(id => ["goalfx", "emote", "emoji"].includes(id.split(":")[0])), o.join());
  }
});
