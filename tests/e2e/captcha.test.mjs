// Captcha-Brücke für die Browser-Erweiterung (captcha.html): eine Elternseite auf einer anderen Herkunft bettet die
// Brücke ein und fragt per postMessage. Erlaubte Herkunft bekommt das Token, fremde gar nichts.
// Darunter das Kästchen im Spiel selbst (js/ui/captcha.js) mit nachgebautem Turnstile.
// Brücke: echter Turnstile mit dem Test-Site-Key von Cloudflare (besteht immer, Token XXXX.DUMMY.TOKEN.XXXX): braucht Netz.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { start, closeAll, click, openPage, VIEW } from "./lib.mjs";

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

// ---------- Kästchen im Spiel ----------
// Nachgebaut: verlangt immer einen Klick, das Kästchen ist so groß wie das echte. Klick = gelöst
const FAKE = `window.turnstile = { render(b, o) {
  const d = document.createElement("div"); d.id = "fakeTs"; d.style.cssText = "background:#fff;width:100%;height:" + (o.size === "compact" ? 140 : 65) + "px"; b.append(d);
  setTimeout(() => o["before-interactive-callback"](), 30); d.onclick = () => o.callback("TEST-TOKEN"); return d;
}, remove(d) { d.remove(); } };`;
const NOWHERE = "http://127.0.0.1:9";
const SIZES = { pc: VIEW.desktop, quer844: { ...VIEW.phone, viewport: { width: 844, height: 390 } }, quer568: { ...VIEW.phone, viewport: { width: 568, height: 320 } }, hoch: VIEW.portrait };

async function openGame(view, save = {}, query = "") {
  const bare = env.browser.newContext.bind(env.browser), tokens = [], codes = [];
  env.browser.newContext = async c => {
    const ctx = await bare(c);
    await ctx.route("https://challenges.cloudflare.com/**", r => r.fulfill({ body: FAKE, contentType: "text/javascript" }));
    await ctx.route(NOWHERE + "/**", r => {
      if (r.request().url().includes("/otp") && r.request().method() === "POST") { codes.push(r.request().postDataJSON().gotrue_meta_security.captcha_token); return r.fulfill({ json: {}, headers: { "access-control-allow-origin": "*" } }); }
      if (!r.request().url().includes("/signup") || r.request().method() !== "POST") return r.abort();
      tokens.push(r.request().postDataJSON().gotrue_meta_security.captcha_token);
      return r.fulfill({ json: { access_token: "a", refresh_token: "r", expires_in: 3600, user: { id: "00000000-0000-4000-8000-000000000001", is_anonymous: true } }, headers: { "access-control-allow-origin": "*" } });
    });
    await ctx.addInitScript(() => {
      window.__said = [];
      new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.closest && n.closest("#toasts")) window.__said.push(n.textContent); }))).observe(document, { childList: true, subtree: true });
    });
    return ctx;
  };
  try { return { tokens, codes, ...await openPage(env, view, { save: { level: 6, coins: 900, ...save }, query: `?backend=${NOWHERE}&key=dev&captcha=test${query}` }) }; } finally { delete env.browser.newContext; }
}
/** Kästchen: null = nicht zu sehen, sonst die Knöpfe und Felder, die es verdeckt */
const covers = page => page.evaluate(() => {
  const ts = document.getElementById("fakeTs"), b = ts && ts.checkVisibility({ visibilityProperty: true }) && ts.getBoundingClientRect();
  if (!b) return null;
  if (b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight) return ["ragt aus dem Bild"];
  const hit = r => r.width && r.left < b.right - 1 && r.right > b.left + 1 && r.top < b.bottom - 1 && r.bottom > b.top + 1;
  return [...document.querySelectorAll(`#scr-${window.__kd.screen} :is(button, input, a)`)].filter(e => e.checkVisibility({ visibilityProperty: true }) && hit(e.getBoundingClientRect())).map(e => e.id || e.textContent.trim());
});
const shown = page => page.waitForFunction(() => { const e = document.getElementById("fakeTs"); return e && e.checkVisibility({ visibilityProperty: true }); }, null, { timeout: 5000 });
const gone = async (page, what) => { for (let i = 0; i < 8; i++) { assert.equal(await covers(page), null, what); await page.waitForTimeout(100); } };
/** ans Ende gescrollt: dort muss jeder Knopf neben dem Kästchen liegen */
const toEnd = page => page.evaluate(() => document.querySelectorAll(`#scr-${window.__kd.screen}, #scr-${window.__kd.screen} *`).forEach(e => { e.scrollTop = e.scrollHeight; }));
const ASK = /Bestätige kurz, dass du ein Mensch bist/;

for (const [name, view] of Object.entries(SIZES)) test(`Kästchen im Menü lösbar, ohne Knöpfe zu verdecken; im Spiel nie zu sehen (${name})`, async () => {
  const { page, errors, tokens } = await openGame(view);
  await shown(page);
  assert.deepEqual(await covers(page), [], "Startseite");
  // Freunde: Hinweis statt „Lädt…“, das Kästchen steht daneben
  await click(page, "#navFriends"); await shown(page); await page.waitForTimeout(300);
  assert.match(await page.locator("#frList").innerText(), ASK);
  assert.doesNotMatch(await page.locator("#frPanel").innerText(), /Lädt|Keine Verbindung/);
  assert.deepEqual(await covers(page), [], "Freunde");
  await click(page, "#scr-online [data-back]"); await shown(page);

  await click(page, "#btnPlay"); await click(page, "#btnKickoff", 0);
  await gone(page, "Anpfiff");
  if (name === "hoch") return;   // hochkant steht „Handy drehen“ über Spiel und Ergebnis
  await page.waitForTimeout(3000);
  assert.equal(await page.evaluate(() => window.__kd.mode + window.__kd.screen), "cpunull");
  await gone(page, "Spiel");
  await page.evaluate(() => { window.__kd.st.ph = "goal"; window.__kd.st.pt = 0; });
  await gone(page, "Tor und Wiederholung");
  await page.evaluate(async () => (await import("/js/app/game.js")).pause(true));
  await gone(page, "Pause");
  await page.evaluate(async () => (await import("/js/app/game.js")).pause(false));
  await page.evaluate(() => { const A = window.__kd; A.t0 = Date.now() - 60000; A.st.ph = "play"; A.st.s = [3, 0]; A.st.stats[0].goals = 3; A.st.rules.win = 0; A.st.t = 0.2; });
  await page.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  assert.match(await page.locator("#endNote").innerText(), ASK);
  assert.doesNotMatch(await page.locator("#endNote").innerText(), /online bist/);
  const end = await covers(page);
  assert.ok(end === null || end.length === 0, "Ergebnis: " + end);
  await click(page, "#btnEndMenu"); await shown(page); await page.waitForTimeout(300);
  assert.deepEqual(await covers(page), [], "wieder auf der Startseite");
  assert.deepEqual(tokens, [], "ohne Klick keine Anmeldung");
  await page.click("#fakeTs");
  for (let i = 0; i < 30 && !tokens.length; i++) await page.waitForTimeout(100);
  assert.deepEqual(tokens, ["TEST-TOKEN"], "gelöst: Anmeldung mit dem Token");
  assert.equal(await covers(page), null);
  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
});

test("Wer etwas antippt, das den Klick braucht, bekommt das Kästchen dort: Konto neben dem Hinweis, Modus-Wahl mit eigenem Platz", async () => {
  for (const view of [SIZES.quer844, SIZES.quer568, SIZES.hoch]) {
    const { page, tokens } = await openGame(view);
    await shown(page);
    await click(page, "#btnProfile", 500);
    assert.equal(await covers(page), null, "von selbst kommt es hier nicht");
    await page.fill("#accMail", "kind@example.com");
    await page.click("#accLink"); await shown(page); await page.waitForTimeout(400);
    assert.match(await page.locator("#accMsg").innerText(), ASK);
    assert.deepEqual(await covers(page), [], "Konto");
    await page.click("#scr-profile [data-back]"); await shown(page); await page.waitForTimeout(300);
    assert.deepEqual(await covers(page), [], "zurück auf der Startseite");
    await click(page, "#modeCard", 400);
    assert.equal(await covers(page), null);
    if (await page.isVisible("#modeTabs [data-tab=on]")) await page.click("#modeTabs [data-tab=on]");
    await page.click("#modeGrid [data-mode=ranked]"); await shown(page); await page.waitForTimeout(400);
    await page.evaluate(() => document.querySelectorAll("#scr-modes, #scr-modes *").forEach(e => { e.scrollTop = e.scrollHeight; }));
    assert.deepEqual(await covers(page), [], "Modus-Wahl");
    await page.click("#fakeTs");
    for (let i = 0; i < 30 && !tokens.length; i++) await page.waitForTimeout(100);
    assert.deepEqual(tokens, ["TEST-TOKEN"]);
    assert.equal(await page.evaluate(() => document.body.classList.contains("confirmroom")), false);
  }
});

test("Hinweis in jeder Spielsprache", async () => {
  const { LANGS } = await import("../../js/content/i18n.js");
  for (const lang of Object.keys(LANGS)) {
    const { page } = await openGame(SIZES.quer568, { lang });
    await shown(page); await click(page, "#navFriends"); await shown(page); await page.waitForTimeout(300);
    assert.ok((await page.locator("#frList").innerText()).includes(LANGS[lang]["confirm.human"]), lang);
    assert.deepEqual(await covers(page), [], lang);
    await page.context().close();
  }
});

const said = page => page.evaluate(() => window.__said.join(" | "));

test("Freundes-Link auf sehr kleinen Handys: Hinweis und Kästchen auf der Startseite, frei neben den Knöpfen; gelöst geht es weiter", async () => {
  for (const [width, height] of [[320, 568], [320, 454], [480, 320], [568, 256], [390, 664], [844, 390]]) {
    const what = `${width}x${height}`, { page, tokens } = await openGame({ ...VIEW.phone, viewport: { width, height } }, { tutorial: false, level: 1, coins: 0 }, "&friend=abc");
    await shown(page).catch(() => assert.fail(what + ": kein Kästchen")); await page.waitForTimeout(400);
    assert.match(await said(page), ASK, what);
    await toEnd(page); await page.waitForTimeout(100);
    assert.deepEqual(await covers(page), [], what);
    await page.click("#fakeTs");
    for (let i = 0; i < 30 && !tokens.length; i++) await page.waitForTimeout(100);
    assert.deepEqual(tokens, ["TEST-TOKEN"], what);
    // der Server fehlt hier: die Frage selbst kommt nicht, ihr Hinweis schon
    await page.waitForFunction(() => window.__said.length > 1, null, { timeout: 5000 });
    await page.context().close();
  }
});

test("Aufwärm-Pause: Karte und Kästchen stehen still", async () => {
  const { page } = await openGame(VIEW.desktop);
  await shown(page);
  await page.evaluate(async () => {
    const g = await import("/js/app/game.js"), { S } = await import("/js/app/profile.js");
    g.beginMatch({ mode: "warm", train: true, chars: [S.char, "yuki"], arena: "stadion", rules: {}, golden: false, diff: 0, names: ["", ""], labels: [null, null], ball: S.ball });
    window.__kd.st.ph = "ko"; window.__kd.st.pt = 0.1; g.pause(true);
  });
  for (const [width, height] of [[1280, 720], [1366, 750], [1536, 730], [1024, 768], [844, 390]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(700);
    const seen = await page.evaluate(async () => {
      const out = new Set();
      for (let i = 0; i < 20; i++) { await new Promise(r => { setTimeout(r, 85); }); out.add([document.querySelector(".pausecard"), document.getElementById("fakeTs")].map(e => Math.round(e.getBoundingClientRect().top)).join("/")); }
      return [...out];
    });
    assert.equal(seen.length, 1, `${width}x${height}: ${seen}`);
    await toEnd(page); await page.waitForTimeout(100);
    assert.deepEqual(await covers(page), [], `${width}x${height}`);
  }
  const room = () => page.evaluate(() => document.body.classList.contains("confirmroom"));
  await page.setViewportSize({ width: 1280, height: 720 }); await page.waitForTimeout(400);
  assert.equal(await room(), true);
  await page.setViewportSize({ width: 1366, height: 900 }); await page.waitForTimeout(400);
  assert.equal(await room(), false, "großes Fenster: die Karte rückt zurück");
  const writes = await page.evaluate(async () => {
    let n = 0; const o = new MutationObserver(l => { n += l.length; });
    o.observe(document.getElementById("rotate"), { attributes: true });
    await new Promise(r => { setTimeout(r, 1000); }); o.disconnect(); return n;
  });
  assert.equal(writes, 0, "„Handy drehen“ wird nur bei Änderung geschrieben");
  await page.evaluate(async () => (await import("/js/app/game.js")).pause(false));
  assert.equal(await room(), false, "im Spiel kein Platz dafür");
});

test("Kaufen, solange der Klick fehlt: Hinweis und Kästchen statt einer Buchung, die später still verschwindet", async () => {
  const { page } = await openGame(VIEW.desktop, { balls: ["klassik"] });
  await shown(page);
  await click(page, "#navShop", 300); await page.click('#shopTabs [data-tab="balls"]'); await page.waitForTimeout(200);
  assert.equal(await covers(page), null, "von selbst kommt es hier nicht");
  const have = () => page.evaluate(async () => { const { S } = await import("/js/app/profile.js"); return [S.coins, S.balls.join()]; }), was = await have();
  await page.locator("#shopGrid .btn.yellow:not([disabled])").first().click(); await page.waitForTimeout(500); await page.click("#modalOk"); await shown(page);
  assert.match(await said(page), ASK);
  assert.deepEqual(await have(), was, "nichts gebucht");
});

test("Code schicken bei offener Gast-Anmeldung: ein Kästchen, ein Klick", async () => {
  const { page, tokens, codes } = await openGame(SIZES.quer844);
  await shown(page);
  await click(page, "#btnProfile", 400); await page.click("#accToLogin");
  await page.fill("#accMail", "kind@example.com"); await page.click("#accSend"); await shown(page); await page.waitForTimeout(400);
  assert.equal(await page.locator("#fakeTs").count(), 1);
  assert.deepEqual(await covers(page), []);
  await page.click("#fakeTs"); await page.waitForSelector("#accLogin", { timeout: 5000 });
  assert.deepEqual([codes, tokens], [["TEST-TOKEN"], []], "der Klick gilt dem Code");
  await gone(page, "danach drängt sich keins auf");
});
