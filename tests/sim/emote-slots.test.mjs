// Emote-Plätze: jede Änderung betrifft nur die Plätze, um die es geht
import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { S } = await import("../../js/app/profile.js"), { emoteSlots, equip, isEquipped } = await import("../../js/app/cosmetics.js"), { cleanEquip } = await import("../../js/core/economy.js");
const A = "emote:1", B = "emote:2", D = "emoji:3", E = "emoji:4", F = "emoji:5";
const start = emotes => { S.cos = [A, B, D, E, F]; S.equip.emotes = emotes; };
/** Platz s wählen, Karte id antippen */
const tipp = (id, s, soll, text) => { equip(id, s); assert.deepEqual(emoteSlots(), soll, text); };

test("anderer belegter Platz: beide tauschen, in jeder Richtung, der Rest bleibt", () => {
  for (let von = 0; von < 4; von++) for (let nach = 0; nach < 4; nach++) if (von !== nach) {
    const l = [A, B, D, E], soll = [...l]; [soll[von], soll[nach]] = [soll[nach], soll[von]];
    start(l); tipp(l[von], nach, soll, `${von} nach ${nach}`); tipp(l[von], von, l, "und zurück");
  }
});

test("freie Plätze: das Standard-Gesicht tauscht mit, keines rückt um oder kommt dazu", () => {
  start([null, null, null, null]);
  tipp(A, 0, [A, "🔥", "😤", "😎"], "ersetzt nur das Gesicht auf Platz 1");
  tipp(A, 2, ["😤", "🔥", A, "😎"], "tauscht mit dem Gesicht");
  tipp(B, 1, ["😤", B, A, "😎"], "neues Emote auf ein Gesicht"); tipp(A, 1, ["😤", A, B, "😎"], "zwei Eigene daneben"); tipp(D, 1, ["😤", D, B, "😎"], "neues auf ein eigenes: nur dieser Platz");
  assert.deepEqual([isEquipped(A), isEquipped(B), isEquipped(D)], [false, true, true]);
});

test("noch einmal antippen nimmt es weg: nur dieser Platz bekommt ein Gesicht, keines doppelt", () => {
  start([null, A, null, B]); const vor = emoteSlots(); assert.deepEqual(vor, ["😂", A, "🔥", B], "Stand der bisherigen Fassung sieht gleich aus");
  equip(A, 1); const l = emoteSlots(); assert.deepEqual([l[0], l[2], l[3]], ["😂", "🔥", B]); assert.equal(new Set(l).size, 4); assert.ok(!l.includes(A));
});

test("gespeichert und neu geladen bleibt die Reihenfolge; nicht mehr Eigenes wird ein Gesicht", () => {
  start([null, A, null, null]); equip(A, 3); const l = emoteSlots();
  S.equip = cleanEquip(JSON.parse(JSON.stringify(S.equip))); assert.deepEqual(emoteSlots(), l);
  S.cos = []; const ohne = emoteSlots(); assert.deepEqual(ohne.slice(0, 3), l.slice(0, 3)); assert.equal(new Set(ohne).size, 4);
});
