// Ausrüstung im Konto (js/app/account.js): gilt auf jedem Gerät, die spätere Änderung gewinnt, Kontowechsel mischt nichts
import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const svc = await import("../../js/app/services.js"), prof = await import("../../js/app/profile.js"), acc = await import("../../js/app/account.js"), cos = await import("../../js/app/cosmetics.js");
let wer = "a", antwort = () => Promise.resolve({ ok: true }); const gesendet = [];
svc.provide({ server: { state: async () => ({}), pending: () => 0, setPrefs: p => { gesendet.push(JSON.parse(JSON.stringify(p))); return antwort(); } }, auth: { user: () => ({ id: wer, guest: false }), onChange() {}, init: async () => {} } });
acc.initAccount();
const items = ["head:kalle", "goalfx:1", "goalfx:2", "shoes:1"], stand = (equip, o = {}) => ({ imported: true, items, prefs: equip ? { anderes: 1, equip } : {}, ...o });

test("Stand vom anderen Gerät ist jünger: übernommen; älter: der eigene geht hoch, fremde Einstellungen bleiben", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  acc.applyState(stand({ goalfx: "goalfx:1", heads: { kalle: { goalfx: "goalfx:2" } }, at: 100 }));
  assert.deepEqual([prof.S.equip.goalfx, cos.goalfxOf("kalle"), prof.S.equip.at], ["goalfx:1", "goalfx:2", 100]);
  t.mock.timers.tick(5000); assert.equal(gesendet.length, 0, "nichts zu senden");
  cos.setGoalfx("goalfx:1", "kalle"); cos.setGoalfx("goalfx:2"); t.mock.timers.tick(2000); assert.equal(gesendet.length, 0, "sammelt");
  t.mock.timers.tick(1000); assert.equal(gesendet.length, 1, "mehrere Tipps, eine Anfrage");
  assert.equal(gesendet[0].anderes, 1); assert.deepEqual([gesendet[0].equip.goalfx, gesendet[0].equip.heads.kalle.goalfx], ["goalfx:2", "goalfx:1"]);
  acc.applyState(stand({ goalfx: "goalfx:1", at: 100 })); assert.equal(prof.S.equip.goalfx, "goalfx:2", "verspäteter alter Stand");
  acc.applyState({ coins: 5 }); assert.equal(prof.S.equip.goalfx, "goalfx:2", "kurzer Stand ohne Einstellungen");
  t.mock.timers.tick(3000); assert.equal(gesendet.length, 2, "der alte Stand im Konto wird ersetzt");
});

test("Senden scheitert: Wahl bleibt, der nächste Stand schickt sie nach", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  gesendet.length = 0; antwort = () => Promise.reject(new Error("offline"));
  cos.setGoalfx("goalfx:1"); t.mock.timers.tick(3000); assert.equal(gesendet.length, 1); assert.equal(prof.S.equip.goalfx, "goalfx:1");
  antwort = () => Promise.resolve({ ok: true });
  acc.applyState(stand({ goalfx: "goalfx:2", at: 100 })); t.mock.timers.tick(3000); assert.equal(gesendet.at(-1).equip.goalfx, "goalfx:1"); assert.equal(gesendet.length, 2);
});

test("Besitz weg: eigene Wahl fällt auf die gemeinsame zurück, Zufall und „normales Tor“ bleiben", () => {
  acc.applyState(stand({ goalfx: "goalfx:random", heads: { kalle: { goalfx: "goalfx:9" }, yuki: { goalfx: "goalfx:none" }, bolt: { goalfx: "goalfx:random" } }, at: Date.now() + 1e6 }));
  assert.deepEqual(prof.S.equip.heads, { yuki: { goalfx: "goalfx:none" }, bolt: { goalfx: "goalfx:random" } }); assert.equal(prof.S.equip.goalfx, "goalfx:random");
});

test("Kontowechsel: offene Änderung geht nicht ins neue Konto; vor dem Abmelden wird sie gesendet", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  gesendet.length = 0; cos.setGoalfx("goalfx:1"); wer = "b"; t.mock.timers.tick(5000); assert.equal(gesendet.length, 0, "anderes Konto");
  wer = "a"; cos.setGoalfx("goalfx:2"); await acc.flushEquip(); assert.equal(gesendet.length, 1); await acc.flushEquip(); assert.equal(gesendet.length, 1, "nur, wenn etwas offen ist");
  await prof.reset({ tutorial: true }); acc.applyState(stand({ goalfx: "goalfx:1", at: 7 })); assert.equal(prof.S.equip.goalfx, "goalfx:1", "neues Konto bringt seine eigene mit");
});
