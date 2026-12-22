// Freunde im Client (js/app/friends.js): wie oft gefragt wird, wann die Liste mitkommt, Kennung zwischen Mitspielern,
// Einladungen im Spiel, Ergebnisse nachreichen, alter Server.
import { test, after } from "node:test";
import assert from "node:assert/strict";
const store = new Map();
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); } };
const waits = [], realTimeout = globalThis.setTimeout, realInterval = globalThis.setInterval;
globalThis.setTimeout = (f, ms, ...a) => { if (ms >= 1000) { waits.push(ms / 1000); return 0; } return realTimeout(f, ms, ...a); };   // lange Fristen nur festhalten
globalThis.setInterval = (f, ms) => { const t = realInterval(f, ms); t.unref(); return t; };
after(() => { globalThis.setTimeout = realTimeout; });
const svc = await import("../../js/app/services.js");
const { App } = await import("../../js/app/state.js");
const acc = await import("../../js/app/account.js");
const fr = await import("../../js/app/friends.js");
const { F } = fr;

const ME = "0123456789ab", TIM = "aaaaaaaaaaaa", EVA = "bbbbbbbbbbbb";
const calls = [], sent = [];
const answer = {};
let fail = null;
const list = o => ({ me: { id: ME, visible: true }, friends: [], in: [], asked: [], blocked: [], ...o });
const server = { friend: async (fn, args) => { calls.push([fn, args]); if (fail && (!fail.fn || fail.fn === fn)) throw fail.e; const a = answer[fn]; return typeof a === "function" ? a(args) : a || {}; }, state: async () => ({}), pending: () => 0 };
const err = (status, code = "x") => Object.assign(new Error(code), { status, code });
svc.provide({ server, auth: { user: () => ({ id: "u1", guest: true }), onChange() {} }, net: { isOpen: () => true, send: m => { sent.push(m); }, role: () => "host" }, audio: { sfx() {}, alert() {} } });
const only = fn => calls.filter(c => c[0] === fn).map(c => c[1]);
const reset = () => { calls.length = 0; sent.length = 0; waits.length = 0; };

test("fragt erst nach dem ersten Server-Stand, danach so oft, wie der Server sagt (3 s bis 10 min)", async () => {
  fr.initFriends(); assert.equal(calls.length, 0, "vorher legte die Abfrage selbst einen Gast an");
  App.screen = "home";
  answer.sync = { sig: "a", on: 0, req: 0, next: 30, ...list() };
  acc.applyState({ coins: 1, imported: true, items: [] }); await fr.syncFriends();
  assert.equal(only("sync").length, 1); assert.equal(only("sync")[0].list, true, "beim Start mit Liste"); assert.deepEqual(waits, [30]);
  for (const [next, want] of [[0.1, 3], [99999, 600], ["kaputt", 60]]) { reset(); answer.sync = { sig: "a", next }; await fr.syncFriends(); assert.deepEqual(waits, [want]); }
});

test("Liste nur, wenn sich etwas geändert hat oder der Bildschirm offen ist", async () => {
  reset(); answer.sync = { sig: "a", next: 30 }; await fr.syncFriends();
  assert.deepEqual(only("sync").map(a => a.list), [false]);
  reset(); answer.sync = a => ({ sig: "b", next: 12, on: 1, ...(a.list ? list({ friends: [{ id: TIM, name: "Tim", st: "on" }] }) : {}) }); await fr.syncFriends();
  assert.deepEqual(only("sync").map(a => a.list), [false, true]); assert.equal(F.friends[0].name, "Tim");
  reset(); App.screen = "online"; await fr.syncFriends(); assert.deepEqual(only("sync").map(a => a.list), [true]); App.screen = "home";
});

test("Netz weg: Liste bleibt, seltener fragen; danach wieder normal", async () => {
  fail = { e: err(0) }; reset();
  for (let i = 0; i < 5; i++) await fr.syncFriends();
  assert.deepEqual(waits, [15, 30, 60, 120, 120]); assert.equal(F.stale, true); assert.equal(F.friends.length, 1);
  fail = null; await fr.syncFriends(); assert.equal(F.stale, false);
});

test("Kennung geht nur zwischen Mitspielern hin und her, ohne Pingpong, nie in Ranked", () => {
  reset(); App.roomCode = "abcd"; App.opp = { name: "Eva" };
  assert.equal(fr.peerSaid({ t: "hello" }), false, "hello verarbeitet online.js weiter"); assert.deepEqual(sent, [{ t: "fr", c: ME }]);
  assert.equal(fr.mate(), null, "noch keine Kennung");
  sent.length = 0; assert.equal(fr.peerSaid({ t: "fr", c: EVA, r: 1 }), true); assert.deepEqual(sent, []);
  assert.deepEqual(fr.mate(), { id: EVA, name: "Eva", rel: "none", rec: null });
  fr.peerSaid({ t: "fr", c: EVA }); assert.deepEqual(sent, [{ t: "fr", c: ME, r: 1 }]);
  for (const c of [ME, "zu kurz", null, { x: 1 }, "<b>aaaaaaaaa"]) { fr.peerSaid({ t: "hello" }); fr.peerSaid({ t: "fr", c, r: 1 }); assert.equal(fr.mate(), null, String(c)); }
  fr.peerSaid({ t: "fr", c: TIM, r: 1 }); assert.equal(fr.mate().rel, "friend");
  App.roomCode = "wxyz"; assert.equal(fr.mate(), null, "anderer Raum"); App.roomCode = "abcd";
  sent.length = 0; App.mm = { mode: "ranked" }; fr.peerSaid({ t: "hello" }); fr.peerSaid({ t: "fr", c: EVA }); assert.deepEqual(sent, []); assert.equal(fr.mate(), null); App.mm = null;
  assert.equal(fr.peerSaid({ t: "start" }), false);
});

test("Einladung: im Spiel und in der Pause verdeckt, im Menü und beim Aufwärmen da, nicht während einer Paarung", async () => {
  answer.sync = { sig: "b", next: 12, inv: [{ id: TIM, name: "Tim", left: 90 }] }; await fr.syncFriends();
  const at = (mode, screen, mm = null) => { Object.assign(App, { mode, screen, mm }); return !!fr.shownInvite(); };
  assert.equal(at("cpu", null), false); assert.equal(at("cpu", "pause"), false); assert.equal(at("host", null), false);
  assert.equal(at("cpu", "end"), true); assert.equal(at("demo", "home"), true); assert.equal(at("warm", null, { state: "search" }), true);
  assert.equal(at("demo", "search", { state: "connect" }), false);
  Object.assign(App, { mode: "demo", screen: "home", mm: null }); assert.equal(fr.openCount(), 1);
  F.inv[0].until = Date.now() - 1; assert.equal(fr.shownInvite(), null, "abgelaufen");
});

test("Bilanz: Ergebnis wartet bei Netzausfall und geht später raus, ein Nein des Servers wird nicht wiederholt", async () => {
  const box = () => JSON.parse(store.get("headstars-friend-results-u1") || "[]").map(x => x.key), wait = () => new Promise(r => { realTimeout(r, 10); });
  answer.sync = { sig: "b", next: 12 }; fr.peerSaid({ t: "fr", c: TIM, r: 1 });
  fail = { fn: "result", e: err(0) }; fr.friendGameOver("spiel0001", 3, 1); await wait(); assert.deepEqual(box(), ["spiel0001"]);
  fail = null; reset(); sent.length = 0; answer.result = { status: "counted", rec: { w: 1, l: 0, d: 0, last: [[3, 1]] } };
  await fr.syncFriends(); await wait();
  assert.deepEqual(only("result"), [{ friend: TIM, key: "spiel0001", mine: 3, theirs: 1 }]); assert.deepEqual(box(), []);
  assert.equal(fr.friendOf(TIM).rec.w, 1); assert.deepEqual(sent, [{ t: "fr", c: ME, r: 1, p: 1 }], "Gegenseite holt den neuen Stand");
  fail = { fn: "result", e: err(400) }; fr.friendGameOver("spiel0002", 1, 0); await wait(); assert.deepEqual(box(), [], "abgelehnt: weg"); fail = null;
  reset(); App.mm = { mode: "casual" }; fr.friendGameOver("spiel0003", 1, 0); App.mm = null; assert.equal(only("result").length, 0, "Gegnersuche zählt nicht");
});

test("Freundes-Link ist gemerkt, bis jemand blockiert wird (hier oder in einem anderen Tab)", async () => {
  const withBlocked = blocked => { answer.sync = a => ({ sig: "c" + blocked.length, next: 12, ...(a.list ? list({ blocked }) : {}) }); };
  withBlocked([]); answer.link = { link: "eins" }; await fr.syncFriends(true);
  assert.equal(await fr.friendLink("https://x/"), "https://x/?friend=eins"); assert.equal(fr.readyLink(), "https://x/?friend=eins");
  fail = { fn: "sync", e: err(0) }; await fr.dropFriend(EVA, "block"); assert.equal(fr.readyLink(), null, "gleich, auch ohne neue Liste"); fail = null;
  await fr.friendLink("https://x/"); withBlocked([{ id: EVA }]); await fr.syncFriends(true); assert.equal(fr.readyLink(), null, "anderer Tab");
  await fr.friendLink("https://x/"); await fr.syncFriends(true); assert.ok(fr.readyLink(), "schon bekannte Blockierte ändern nichts");
});

test("Jede Meldung nennt den Tab, damit „Seite zu“ nur für ihn gilt", async () => {
  reset(); await fr.syncFriends(); const { tab } = only("sync")[0]; assert.match(tab, /^[a-z0-9]{8}-[a-z0-9]{4}$/);
  await fr.syncFriends(); assert.ok(only("sync").every(a => a.tab === tab));
});

test("Server kennt Freunde noch nicht (404): Funktion aus, keine weiteren Abfragen", async () => {
  fail = { e: err(404, "PGRST202") }; await fr.syncFriends(); assert.equal(fr.friendsOn(), false); assert.equal(fr.mate(), null);
  reset(); fail = null; await fr.syncFriends(true); assert.equal(calls.length, 0);
});
