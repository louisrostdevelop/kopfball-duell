// Abgeben des Spielstands auf headstars.app (js/app/move.js): Reihenfolge und was passiert, wenn etwas dazwischenkommt
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { provide } = await import("../../js/app/services.js");
const prof = await import("../../js/app/profile.js");
const acc = await import("../../js/app/account.js");
const { moveInfo, moveOut } = await import("../../js/app/move.js");

let log, open, openOnline, net, user, answer, give;
const offline = () => Object.assign(new Error("offline"), { code: "offline", status: 0 });
provide({
  server: {
    state: async () => { if (!net) throw offline(); return {}; },
    pending: () => open, pendingOnline: () => openOnline,
    async flush() { log.push("Spiele"); const sent = net ? open : 0; if (net) open = 0; return { sent, rejected: 0, results: [], left: open }; },
    async flushOnline() { log.push("Online-Spiele"); if (net) openOnline = 0; return []; },
    setPrefs: async () => {},
  },
  auth: { user: () => user, onChange() {}, async handOver() { log.push("Sitzung"); if (!net) throw offline(); return "S"; }, release() { log.push("vergessen"); } },
  platform: { moveAsk: async () => answer, async moveGive(n, s) { log.push("gibt " + s); return give; }, moveDone() { log.push("fertig"); } },
});
acc.initAccount();
beforeEach(() => {
  log = []; open = openOnline = 0; net = give = true; user = { id: "G", guest: true }; answer = { own: null };
  acc.applyState({ level: 7, coins: 900 }); prof.S.level = 7; prof.S.coins = 900;
});

test("Reihenfolge: erst abgeben, dann vergessen, dann fertig melden; das Profil beginnt neu", async () => {
  await moveOut("n");
  assert.deepEqual(log, ["Sitzung", "gibt S", "vergessen", "fertig"]);
  assert.deepEqual([prof.S.level, prof.S.coins, prof.S.tutorial, prof.S.extAsked], [1, 150, true, true]);
});

test("nicht gesendete Spiele gehen vorher raus", async () => {
  open = 2; openOnline = 1;
  await moveOut("n");
  assert.deepEqual(log, ["Spiele", "Online-Spiele", "Sitzung", "gibt S", "vergessen", "fertig"]);
});

test("Spiele kommen nicht durch: kein Umzug, alles bleibt", async () => {
  for (const [a, b] of [[2, 0], [0, 1]]) {
    log = []; open = a; openOnline = b; net = false;
    await assert.rejects(moveOut("n"), e => e.code === "offline");
    assert.ok(!log.includes("Sitzung") && !log.includes("vergessen"), log.join());
    assert.deepEqual([prof.S.level, prof.S.coins, open, openOnline], [7, 900, a, b]);
  }
});

test("Sitzung lässt sich nicht erneuern oder die Erweiterung nimmt sie nicht: der Spielstand bleibt", async () => {
  net = false; await assert.rejects(moveOut("n"), e => e.code === "offline"); assert.deepEqual(log, ["Sitzung"]);
  net = true; give = false; log = [];
  await assert.rejects(moveOut("n"), e => e.code === "closed"); assert.deepEqual(log, ["Sitzung", "gibt S"]);
  assert.deepEqual([prof.S.level, prof.S.coins], [7, 900]);
});

test("Vorher zeigen: Gast, Konto mit E-Mail, nichts da, kein Netz, Erweiterung wartet nicht", async () => {
  assert.deepEqual(await moveInfo("n"), { own: null, guest: true });
  answer = { own: { level: 3, coins: 5, secured: true } };
  user = { id: "K", guest: false, email: "a@b.de" };
  assert.deepEqual(await moveInfo("n"), { own: answer.own, guest: false });
  prof.S.level = 1; prof.S.stats.games = 0; prof.S.srvStats = { games: 0 };
  assert.equal((await moveInfo("n")).error, undefined, "ein Konto zieht auch ohne Fortschritt um");
  user = { id: "G", guest: true };
  assert.deepEqual(await moveInfo("n"), { error: "none" });
  net = false; await acc.syncOnStart().catch(() => {});
  assert.deepEqual(await moveInfo("n"), { error: "offline" });
  answer = null; assert.deepEqual(await moveInfo("n"), { error: "closed" });
});
