// Toranimation: gemeinsame Wahl, eigene Wahl je Kopf, Zufall, Speicherformat (app/cosmetics.js, core/economy.js)
import test from "node:test";
import assert from "node:assert/strict";
import { cleanCos, equip, goalfxAt, goalfxOf, headGoalfx, isEquipped, myCos, setGoalfx } from "../../js/app/cosmetics.js";
import { initProfile, reset, S } from "../../js/app/profile.js";
import { GOALFX_NONE, GOALFX_RANDOM } from "../../js/content/cosmetics.js";
import { cleanEquip, migrateProfile } from "../../js/core/economy.js";

const mit = async (cos, e = {}, o = {}) => { let raw = { cos, equip: e, ...o }; await initProfile({ load: () => raw, save: p => { raw = JSON.parse(JSON.stringify(p)); } }); return () => raw; };

test("eigene Wahl geht vor, sonst gilt die gemeinsame", async () => {
  const gespeichert = await mit(["goalfx:1", "goalfx:2"], { goalfx: "goalfx:1" });
  assert.equal(goalfxOf("kalle"), "goalfx:1");
  assert.ok(setGoalfx("goalfx:2", "kalle"));
  assert.deepEqual([goalfxOf("kalle"), goalfxOf("yuki"), goalfxOf(null)], ["goalfx:2", "goalfx:1", "goalfx:1"]);
  assert.deepEqual([myCos("kalle").goalfx, myCos("yuki").goalfx], ["goalfx:2", "goalfx:1"]);
  setGoalfx(GOALFX_NONE, "kalle"); assert.equal(goalfxOf("kalle"), null); assert.equal(myCos("kalle").goalfx, null, "trotz gemeinsamer: normales Tor");
  assert.equal(gespeichert().equip.heads.kalle.goalfx, GOALFX_NONE);
  setGoalfx(null, "kalle"); assert.equal(goalfxOf("kalle"), "goalfx:1"); assert.deepEqual(gespeichert().equip.heads, {});
  setGoalfx(GOALFX_NONE); assert.equal(goalfxOf("yuki"), null);
});

test("nicht (mehr) im Besitz: gemeinsame, sonst normales Tor", async () => {
  await mit(["goalfx:1"], { goalfx: "goalfx:1", heads: { kalle: { goalfx: "goalfx:9" } } });
  assert.equal(headGoalfx("kalle"), null); assert.equal(goalfxOf("kalle"), "goalfx:1");
  assert.equal(setGoalfx("goalfx:9", "yuki"), false); assert.equal(setGoalfx("goalfx:9"), false); assert.equal(goalfxOf(null), "goalfx:1");
  await mit([], { goalfx: "goalfx:1", heads: { kalle: { goalfx: GOALFX_RANDOM } } });
  assert.deepEqual([goalfxOf("kalle"), goalfxOf(null), myCos("kalle").goalfx], [null, null, null]);
});

test("Jedes Tor eine andere: Reihenfolge reist mit, beide Seiten lesen dieselbe, alte Seiten die erste", async () => {
  const alle = Array.from({ length: 18 }, (_, i) => `goalfx:${i + 1}`);
  await mit([...alle, "shoes:1"], { goalfx: GOALFX_RANDOM });
  const ich = myCos("kalle"), er = cleanCos(JSON.parse(JSON.stringify(ich)));
  assert.equal(ich.goalfxs.length, 12); assert.equal(new Set(ich.goalfxs).size, 12); assert.equal(ich.goalfx, ich.goalfxs[0]);
  for (let n = 1; n <= 30; n++) { assert.equal(goalfxAt(ich, n).id, goalfxAt(er, n).id); assert.notEqual(goalfxAt(ich, n).id, goalfxAt(ich, n + 1).id); }
  // neuere Animation, die diese Seite nicht kennt: Lücke, die übrigen verrutschen nicht
  const neu = cleanCos({ goalfx: "goalfx:999", goalfxs: ["goalfx:999", "goalfx:2", "shoes:1"] });
  assert.deepEqual([1, 2, 3, 4, 5].map(n => goalfxAt(neu, n)?.id ?? null), [null, "goalfx:2", null, null, "goalfx:2"]);
  for (const x of [undefined, null, {}, { goalfxs: [] }, { goalfx: "shoes:1" }]) assert.equal(goalfxAt(x, 1), null);
  assert.equal(cleanCos({ goalfxs: "x" }).goalfxs, undefined); assert.equal(cleanCos({ goalfxs: Array(99).fill("goalfx:1") }).goalfxs.length, 12);
});

test("Tragen im Shop wirkt da, wo es für den gewählten Kopf gilt", async () => {
  await mit(["goalfx:1", "goalfx:2"], { goalfx: "goalfx:1", heads: { yuki: { goalfx: "goalfx:2" } } }, { char: "yuki" });
  assert.ok(isEquipped("goalfx:2")); assert.ok(!isEquipped("goalfx:1"));
  equip("goalfx:1"); assert.deepEqual([S.equip.goalfx, S.equip.heads.yuki.goalfx], ["goalfx:1", "goalfx:1"]);
  S.char = "kalle"; equip("goalfx:2"); assert.equal(S.equip.goalfx, "goalfx:2"); equip("goalfx:2"); assert.equal(S.equip.goalfx, null, "nochmal: abgelegt");
});

test("Spielstand: alte Fassung, kaputte Werte, spätere Änderung immer jünger, Zurücksetzen", async () => {
  const alt = migrateProfile({ equip: { shoes: "shoes:2", goalfx: "goalfx:3", emotes: ["emoji:5", null, null, null] } }).equip;
  assert.deepEqual([alt.goalfx, alt.heads, alt.at, alt.emotes[0]], ["goalfx:3", {}, 1, "emoji:5"]);
  assert.equal(migrateProfile({}).equip.at, 0);
  for (const x of [null, 5, "x", [], { heads: 7, emotes: "abc", goalfx: {}, at: "morgen" }, { heads: { kalle: null, yuki: "goalfx:1", bolt: { goalfx: 7 } }, at: -3 }]) { const e = cleanEquip(x); assert.deepEqual([e.goalfx, e.heads, e.emotes, e.at], [null, {}, [null, null, null, null], 0]); }
  assert.deepEqual(cleanEquip({ heads: { neu: { goalfx: "goalfx:777" } }, at: 9 }).heads, { neu: { goalfx: "goalfx:777" } }, "Unbekanntes einer neueren Fassung bleibt");
  await mit(["goalfx:1"], { at: Date.now() + 1e9 }); const vorher = S.equip.at; setGoalfx("goalfx:1"); assert.ok(S.equip.at > vorher, "auch bei falsch gehender Uhr");
  S.motion = "on"; await reset({ tutorial: true }); assert.deepEqual([S.equip.goalfx, S.equip.heads, S.equip.at, S.motion], [null, {}, 0, "on"]);
});
