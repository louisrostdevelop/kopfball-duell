// Allererster Start: ein Gastkonto, auch mit zwei Tabs und wenn die Anmeldung lange dauert
import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "../../js/adapters/server/supabase-rest.js";

const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } }; };
const chains = new Map(), names = [];
const locks = { request(name, cb) { names.push(name); const p = (chains.get(name) || Promise.resolve()).then(() => cb({ name })); chains.set(name, p.catch(() => {})); return p; } };
const setLocks = l => Object.defineProperty(globalThis, "navigator", { value: { locks: l }, configurable: true });
const tick = async ms => { for (let i = 0; i < ms; i += 250) { mock.timers.tick(250); for (let k = 0; k < 10; k++) await null; } };
/** Server, der nach ms antwortet; bricht der Client vorher ab, ist das Konto trotzdem angelegt */
function server(ms) {
  const s = { made: 0 };
  s.fetch = (url, o) => new Promise((ok, no) => {
    const n = ++s.made;
    o.signal.addEventListener("abort", () => no(new Error("abgebrochen")));
    setTimeout(() => ok({ ok: true, status: 200, text: async () => JSON.stringify({ access_token: "a" + n, refresh_token: "r" + n, expires_in: 3600, user: { id: "G" + n, is_anonymous: true } }) }), ms);
  });
  return s;
}
const client = (st, s) => createClient({ url: "http://x", anonKey: "k", storage: st, fetch: s.fetch, sessionKey: "sitzung" });

test("zwei Tabs gleichzeitig: ein Konto, der zweite nimmt die Sitzung des ersten", async () => {
  setLocks(locks); mock.timers.enable({ apis: ["setTimeout"] });
  const st = mem(), s = server(3000), a = client(st, s).ensureSession(), b = client(st, s).ensureSession();
  await tick(8000);
  assert.deepEqual([(await a).user.id, (await b).user.id, s.made], ["G1", "G1", 1]);
  assert.deepEqual([...new Set(names)], ["sitzung-signup"]);
  mock.timers.reset();
});

test("Anmeldung dauert 20 s: kein Abbruch, kein zweites Konto; nach 45 s ist Schluss", async () => {
  setLocks(locks); mock.timers.enable({ apis: ["setTimeout"] });
  let s = server(20000), c = client(mem(), s), p = c.ensureSession();
  await tick(21000);
  assert.deepEqual([(await p).user.id, s.made], ["G1", 1]);
  s = server(60000); c = client(mem(), s); p = c.ensureSession(); let err = null; p.catch(e => { err = e; });
  await tick(44000); assert.equal(err, null); await tick(2000); assert.equal(err && err.code, "offline");
  mock.timers.reset();
});

test("ohne Web-Sperren und wenn der Browser sie verbietet: Anmeldung wie bisher", async () => {
  for (const l of [undefined, { request: () => Promise.reject(new Error("SecurityError")) }]) {
    setLocks(l); mock.timers.enable({ apis: ["setTimeout"] });
    const s = server(100), p = client(mem(), s).ensureSession();
    await tick(1000); assert.equal((await p).user.id, "G1"); mock.timers.reset();
  }
  // scheitert die Anmeldung selbst, wird sie nicht außerhalb der Sperre wiederholt
  setLocks(locks); let n = 0;
  const c = createClient({ url: "http://x", anonKey: "k", storage: mem(), sessionKey: "z", fetch: async () => { n++; throw new Error("netz"); } });
  await assert.rejects(c.ensureSession(), e => e.code === "offline"); assert.equal(n, 1);
});

test("Code schicken bei offener Gast-Anmeldung: nie zwei Captchas gleichzeitig, das erste Token bekommt der Code", async () => {
  setLocks(locks);
  const asks = [], log = [];
  let now = 0;
  const captcha = Object.assign(({ user }) => new Promise((ok, no) => { asks.push({ user, ok, no }); }), { now: () => { now++; } });
  const wait = () => new Promise(r => { setTimeout(r, 5); });
  let otp;
  const fetch = async (url, o) => {
    const path = url.split("/").pop(); log.push(path + ":" + JSON.parse(o.body).gotrue_meta_security.captcha_token);
    if (path === "otp") await new Promise(r => { otp = r; });
    return { ok: true, status: 200, text: async () => JSON.stringify(path === "otp" ? {} : { access_token: "a", refresh_token: "r", expires_in: 3600, user: { id: "G", is_anonymous: true } }) };
  };
  const c = createClient({ url: "http://x", anonKey: "k", storage: mem(), sessionKey: "eins", fetch, captcha });
  const guest = c.ensureSession(), code = c.sendLoginCode("kind@example.com");
  await wait();
  assert.deepEqual([asks.length, now], [1, 1], "ein Kästchen, und es weiß, dass jetzt jemand wartet");
  asks[0].ok("t1"); await wait();
  assert.deepEqual([log, asks.length], [["otp:t1"], 1], "die Anmeldung fragt erst wieder, wenn der Code unterwegs ist");
  otp(); await code; await wait();
  assert.equal(asks.length, 2); assert.equal(asks[1].user, false);
  asks[1].ok("t2"); assert.equal((await guest).user.id, "G");
  assert.deepEqual(log, ["otp:t1", "signup:t2"]);

  // scheitert die Prüfung aus dem Hintergrund, bekommt der Knopfdruck trotzdem einen eigenen Versuch
  asks.length = 0; log.length = 0;
  const d = createClient({ url: "http://x", anonKey: "k", storage: mem(), sessionKey: "zwei", fetch, captcha });
  const g2 = d.ensureSession(), c2 = d.sendLoginCode("kind@example.com");
  asks[0].no(new Error("captcha")); await assert.rejects(g2, e => e.code === "captcha_failed"); await wait();
  assert.equal(asks.length, 2); assert.equal(asks[1].user, true);
  asks[1].ok("t3"); await wait(); otp(); await c2;
  assert.deepEqual(log, ["otp:t3"]);
});
