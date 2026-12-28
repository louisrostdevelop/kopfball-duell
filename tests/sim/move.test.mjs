// Umzug des Spielstands in die Erweiterung: Sitzung abgeben und übernehmen (supabase-rest.js), Gegenstelle in der Erweiterung
// (extension-move.js). Der ganze Weg im echten Browser: tests/e2e/extension.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "../../js/adapters/server/supabase-rest.js";
import { webPlatform } from "../../js/adapters/platform/web.js";
import { saveFetcher } from "../../js/adapters/platform/extension-move.js";

const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } }; };
const user = { id: "G1", is_anonymous: true };
function client(st, calls, status = 200) {
  return createClient({ url: "http://x", anonKey: "k", storage: st, sessionKey: "s", fetch: async u => {
    calls.push(new URL(u).pathname);
    return { ok: status === 200, status, text: async () => JSON.stringify(status === 200 ? { access_token: "a2", refresh_token: "r2", expires_in: 3600, user } : {}) };
  } });
}
const old = () => { const st = mem(); st.setItem("s", JSON.stringify({ access_token: "a1", refresh_token: "r1", expires_at: 4e9, user })); return st; };

test("Abgeben: erneuert, vergisst hier alles und meldet nicht beim Server ab; Übernehmen speichert", async () => {
  const st = old(), calls = [], c = client(st, calls), s = await c.handOver();
  assert.equal(s.refresh_token, "r2");
  c.release();
  assert.equal(st.getItem("s"), null); assert.deepEqual(calls, ["/auth/v1/token"]);
  const st2 = mem(), c2 = client(st2, []);
  assert.equal(c2.adopt(s), true);
  assert.equal(JSON.parse(st2.getItem("s")).refresh_token, "r2");
  for (const bad of [null, {}, { access_token: "a" }, "x"]) assert.equal(c2.adopt(bad), false);
  assert.equal(JSON.parse(st2.getItem("s")).refresh_token, "r2", "Unbrauchbares ändert nichts");
});

test("Abgeben ohne Verbindung: Fehler, die Sitzung bleibt", async () => {
  const st = old(), c = client(st, [], 503);
  await assert.rejects(c.handOver(), e => e.code === "offline");
  assert.equal(JSON.parse(st.getItem("s")).refresh_token, "r1");
});

test("Speicher der Erweiterung voll: Übernehmen sagt nein", () => {
  const st = mem(); st.setItem = () => { throw new Error("voll"); };
  assert.equal(client(st, []).adopt({ access_token: "a", refresh_token: "r", user }), false);
});

function extension(take = async () => true) {
  let hear; const log = [], opened = [];
  const c = { runtime: { onMessageExternal: { addListener: f => { hear = f; } } }, tabs: { create: o => opened.push(o.url), getCurrent: async () => ({ id: 1 }), update: async i => { log.push("vor " + i); }, remove: async i => { log.push("zu " + i); } } };
  const start = saveFetcher(c), go = () => start({ lang: "de", own: () => null, take: async s => { log.push("nimmt " + s); return take(); }, moved: () => log.push("neu laden") });
  const say = (msg, origin = "https://headstars.app") => new Promise(ok => { if (hear(msg, { origin, tab: { id: 9 } }, ok) !== true) setTimeout(() => ok(undefined), 0); });
  return { go, say, log, nonce: () => new URL(opened.at(-1)).searchParams.get("umzug"), opened };
}

test("Erweiterung: hört nur auf headstars.app mit der eigenen Kennung, nimmt genau einmal", async () => {
  const x = extension(); x.go(); const nonce = x.nonce();
  assert.match(x.opened[0], /^https:\/\/headstars\.app\/\?umzug=[\w-]{36}&lang=de$/);
  assert.equal(await x.say({ t: "move-ask", nonce: "geraten" }), undefined);
  assert.equal(await x.say({ t: "move", nonce, session: "s" }, "https://evil.example"), undefined);
  assert.equal(await x.say({ t: "move-done", nonce }), undefined, "nichts übergeben, also nicht fertig");
  assert.deepEqual(await x.say({ t: "move-ask", nonce }), { ok: true, own: null });
  assert.deepEqual(await x.say({ t: "move", nonce, session: "s" }), { ok: true });
  assert.deepEqual(await x.say({ t: "move", nonce, session: "s2" }), { ok: true }, "wiederholt: dieselbe Antwort");
  assert.deepEqual(await x.say({ t: "move-done", nonce }), { ok: true });
  await new Promise(r => { setTimeout(r, 5); });
  assert.deepEqual(x.log, ["nimmt s", "vor 1", "zu 9", "neu laden"]);
  assert.equal(await x.say({ t: "move-ask", nonce }), undefined, "danach verbraucht");
});

test("Erweiterung: ein zweiter Versuch macht die erste Kennung ungültig", async () => {
  const x = extension(); x.go(); const first = x.nonce(); x.go();
  assert.equal(await x.say({ t: "move-ask", nonce: first }), undefined);
  assert.deepEqual(await x.say({ t: "move-ask", nonce: x.nonce() }), { ok: true, own: null });
});

test("Erweiterung: Übernehmen klappt nicht: sagt nein und lädt neu, danach geht ein neuer Versuch", async () => {
  let ok = false;
  const x = extension(async () => ok); x.go(); const first = x.nonce();
  assert.deepEqual(await x.say({ t: "move", nonce: first, session: "s" }), { ok: false });
  assert.deepEqual(x.log, ["nimmt s", "neu laden"]);
  ok = true; x.go();
  assert.deepEqual(await x.say({ t: "move", nonce: x.nonce(), session: "t" }), { ok: true });
});

test("Erweiterung: Spielstand ist da, aber „fertig“ bleibt aus: lädt nach 5 s trotzdem neu", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const x = extension(); x.go();
  assert.deepEqual(await x.say({ t: "move", nonce: x.nonce(), session: "s" }), { ok: true });
  t.mock.timers.tick(4900); assert.ok(!x.log.includes("neu laden"));
  t.mock.timers.tick(200); for (let i = 0; i < 20; i++) await null;
  assert.deepEqual(x.log, ["nimmt s", "vor 1", "neu laden"]);
});

test("Webseite: Antwort verloren, die Erweiterung hat aber übernommen: gilt als umgezogen", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const before = globalThis.chrome; t.after(() => { globalThis.chrome = before; });
  const x = extension(); x.go(); const nonce = x.nonce();
  let lost = 1, asked = 0;
  globalThis.chrome = { runtime: { sendMessage(id, msg, cb) {
    x.say(msg).then(r => { if (msg.t === "move") { asked++; if (lost-- > 0) return; } cb(r); });
  } } };
  const run = async p => { for (let i = 0; i < 60; i++) { for (let k = 0; k < 20; k++) await null; if (i < 40) t.mock.timers.tick(100); } return p; };
  const web = webPlatform(["chrome-extension://abc"]);
  assert.deepEqual(await run(web.moveAsk(nonce)), { own: null });
  assert.equal(await run(web.moveGive(nonce, "s")), true);
  assert.deepEqual([asked, x.log.filter(l => l.startsWith("nimmt"))], [2, ["nimmt s"]], "zweimal gefragt, einmal übernommen");
  // Erweiterung ganz weg: nicht umgezogen
  globalThis.chrome.runtime.sendMessage = (id, msg, cb) => { setTimeout(() => cb(undefined), 0); };
  assert.equal(await run(web.moveGive(nonce, "s")), false);
});
