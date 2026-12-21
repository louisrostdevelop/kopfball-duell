// Captcha-Brücke für die Browser-Erweiterung (captcha.html): eine Elternseite auf einer anderen Herkunft bettet die
// Brücke ein und fragt per postMessage. Erlaubte Herkunft bekommt das Token, fremde gar nichts.
// Echter Turnstile mit dem Test-Site-Key von Cloudflare (besteht immer, Token XXXX.DUMMY.TOKEN.XXXX): braucht Netz.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { start, closeAll } from "./lib.mjs";

// Test-Site-Keys: 1x…AA besteht ohne Klick, 3x…FF verlangt immer einen Klick, 2x…AB scheitert immer
const PASS = "1x00000000000000000000AA", CLICK = "3x00000000000000000000FF", FAIL = "2x00000000000000000000AB", DUMMY = "XXXX.DUMMY.TOKEN.XXXX";
let env, allowed, foreign;

// Elternseite auf eigenem Port = eigene Herkunft (echter lokaler Server: Chrome sperrt Rahmen von außen auf localhost)
const parentServer = () => new Promise(ok => {
  const s = createServer((req, res) => {
    const key = new URL(req.url, "http://x").searchParams.get("key") || PASS;
    const src = `${env.url}/captcha.html?sitekey=${key}&allow=${encodeURIComponent(allowed.origin)}`;
    res.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><script>window.early = []; addEventListener("message", e => early.push(e.data));</script><iframe id="bridge" src="${src}" width="340" height="80"></iframe>`);
  });
  s.listen(0, "127.0.0.1", () => ok({ s, origin: `http://127.0.0.1:${s.address().port}` }));
});

before(async () => { env = await start(); allowed = await parentServer(); foreign = await parentServer(); });
afterEach(t => closeAll(env, t));
after(async () => { allowed.s.close(); foreign.s.close(); await env.close(); });

async function parentPage(origin, key = PASS) {
  const ctx = await env.browser.newContext();
  env.ctxs.push(ctx);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push("Seitenfehler: " + e.message));
  page.on("console", m => { if (m.type() === "error") errors.push("Konsole: " + m.text()); });
  await page.goto(origin + "/parent.html?key=" + key);   // wartet auch auf das iframe (Brücken-Skript läuft schon)
  const bridge = page.frames().find(f => f.url().startsWith(env.url + "/captcha.html"));
  assert.ok(bridge, "Brücke geladen: " + page.frames().map(f => f.url()));
  return { page, errors, bridge };
}

// Fragt die Brücke und sammelt alle Nachrichten an die Elternseite, bis Token/Fehler kommt oder ms um sind
const ask = (page, data, ms) => page.evaluate(([msg, wait]) => new Promise(ok => {
  const got = [];
  window.addEventListener("message", e => {
    got.push({ origin: e.origin, data: e.data });
    if (/^captcha-(token|error)$/.test(e.data && e.data.t)) ok(got);
  });
  document.getElementById("bridge").contentWindow.postMessage(msg, "*");
  setTimeout(() => ok(got), wait);
}), [data, ms]);

test("Captcha-Brücke: erlaubte Herkunft bekommt das Token, fremde nichts", async () => {
  const ok = await parentPage(allowed.origin), bad = await parentPage(foreign.origin);
  await ok.page.waitForFunction(() => window.early.length > 0, null, { timeout: 5000 });
  assert.deepEqual(await ok.page.evaluate(() => window.early), [{ t: "captcha-ready" }], "Brücke meldet sich beim Start");
  const [mine, theirs] = await Promise.all([ask(ok.page, { t: "captcha", nonce: "n1" }, 30000), ask(bad.page, { t: "captcha", nonce: "x1" }, 8000)]);

  const last = mine.at(-1);
  assert.deepEqual(last && last.data, { t: "captcha-token", token: DUMMY, nonce: "n1" }, "Token für die erlaubte Herkunft: " + JSON.stringify(mine));
  assert.ok(mine.every(m => m.origin === env.url), "Antworten kommen von der Brücke");
  assert.deepEqual(theirs, [], "fremde Herkunft bekommt keine Antwort");
  assert.deepEqual(await bad.page.evaluate(() => window.early), [], "fremde Herkunft bekommt auch kein captcha-ready");
  assert.equal(bad.bridge.childFrames().length, 0, "für die fremde Herkunft startet kein Turnstile");

  // jede Anfrage ein eigenes Token mit ihrer nonce; falsche Nachrichten bleiben unbeantwortet
  assert.deepEqual(await ask(ok.page, { t: "captcha" }, 1500), [], "ohne nonce keine Antwort");
  assert.deepEqual(await ask(ok.page, { t: "andere", nonce: "z" }, 1500), [], "fremder Typ keine Antwort");
  const again = await ask(ok.page, { t: "captcha", nonce: 7 }, 30000);
  assert.deepEqual(again.at(-1) && again.at(-1).data, { t: "captcha-token", token: DUMMY, nonce: 7 }, JSON.stringify(again));

  for (const e of [...ok.errors, ...bad.errors]) assert.doesNotMatch(e, /Content Security Policy|Seitenfehler/, e);
});

test("Captcha-Brücke: braucht Turnstile einen Klick, meldet sie captcha-show, danach captcha-hide und das Token", async () => {
  const { page, errors } = await parentPage(allowed.origin, CLICK);
  await page.evaluate(() => {
    window.got = [];
    window.addEventListener("message", e => window.got.push(e.data));
    document.getElementById("bridge").contentWindow.postMessage({ t: "captcha", nonce: "k1" }, "*");
  });
  await page.waitForFunction(() => window.got.length > 0, null, { timeout: 30000 });
  assert.deepEqual(await page.evaluate(() => window.got), [{ t: "captcha-show" }], "erst nur captcha-show");
  // Kästchen anklicken: liegt links im Turnstile-Rahmen (geschlossenes Shadow-DOM, darum per Mausposition)
  const ts = page.frames().find(f => f.url().startsWith("https://challenges.cloudflare.com/"));
  const bb = await (await ts.frameElement()).boundingBox();
  await page.waitForTimeout(1000);
  await page.mouse.click(bb.x + 21, bb.y + bb.height / 2);
  await page.waitForFunction(() => window.got.length >= 3, null, { timeout: 30000 });
  assert.deepEqual(await page.evaluate(() => window.got), [{ t: "captcha-show" }, { t: "captcha-hide" }, { t: "captcha-token", token: DUMMY, nonce: "k1" }]);
  for (const e of errors) assert.doesNotMatch(e, /Content Security Policy|Seitenfehler/, e);
});

test("Captcha-Brücke: nach einem Fehler versucht die nächste Anfrage sofort neu (keine Pause)", async () => {
  const { page, errors } = await parentPage(allowed.origin, FAIL);
  const first = await ask(page, { t: "captcha", nonce: "f1" }, 60000);
  assert.equal(first.at(-1) && first.at(-1).data.t, "captcha-error", JSON.stringify(first));
  assert.equal(first.at(-1).data.nonce, "f1");
  const second = await ask(page, { t: "captcha", nonce: "f2" }, 60000);
  assert.equal(second.at(-1) && second.at(-1).data.t, "captcha-error", JSON.stringify(second));
  assert.notEqual(second.at(-1).data.code, "captcha_backoff", "keine Pause nach dem ersten Fehler");
  assert.equal(second.at(-1).data.code, first.at(-1).data.code, "zweite Anfrage scheitert wie die erste, also neu versucht");
  assert.ok(page.frames().some(f => f.url().startsWith("https://challenges.cloudflare.com/")), "Turnstile lief erneut");
  for (const e of errors) assert.doesNotMatch(e, /Content Security Policy|Seitenfehler/, e);
});
