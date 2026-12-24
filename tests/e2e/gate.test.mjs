// Online geht nicht, weil das Captcha gesperrt ist (Werbeblocker): beim Start und im Spiel kein Wort davon, erst ein Tipp
// auf etwas, das online braucht, zeigt den Hinweis. Nach der Freigabe geht es ohne Neuladen weiter, und der Server
// bekommt, was bis dahin auf dem Gerät lag. Server wie in server.test.mjs, Turnstile ist nachgebaut.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, readdirSync, chmodSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { start, openPage, click, VIEW, closeAll } from "./lib.mjs";

const hasPg = existsSync("/usr/lib/postgresql") && readdirSync("/usr/lib/postgresql").length > 0;
const skip = !hasPg && "kein Postgres";
const DB_SCRIPT = new URL("../../supabase/local/start-db.sh", import.meta.url).pathname;
const TURNSTILE = `window.turnstile = { render: (box, o) => { setTimeout(() => o.callback("TEST-TOKEN"), 0); return 1; }, remove() {} };`;
/** verlangt einen Klick: gelöst mit window.__solve() */
const CLICKTS = `window.turnstile = { render: (box, o) => { window.__solve = () => o.callback("TEST-TOKEN"); setTimeout(() => o["before-interactive-callback"](), 0); return 1; }, remove() {} };`;
let env, be, dir, url;

before(async () => {
  if (!hasPg) return;
  dir = mkdtempSync(join(tmpdir(), "kd-e2e-gate-")); chmodSync(dir, 0o777);
  const dbUrl = execFileSync("bash", [DB_SCRIPT, dir, "55463"], { encoding: "utf8" }).trim().split("\n").pop();
  const { startDevBackend } = await import("../../tools/dev-backend.mjs");
  be = await startDevBackend({ dbUrl, port: 0 });
  url = be.url.replace("127.0.0.1", "localhost");
  // ein lokales Level übernimmt der Server nicht (nur gemeldete Spiele); hier geht es um den Weg in die Suche
  await be.pool.query("update game.config set value = '1' where key = 'casual_min_level'");
  env = await start();
});
afterEach(t => closeAll(env, t));
after(async () => {
  if (!hasPg) return;
  await env.close(); await be.close();
  execFileSync("bash", [DB_SCRIPT, "stop", dir]); rmSync(dir, { recursive: true, force: true });
});

const until = async (fn, ms = 8000) => { const end = Date.now() + ms; for (;;) { const v = await fn(); if (v || Date.now() > end) return v; await new Promise(r => { setTimeout(r, 100); }); } };
const db = async (sql, args = []) => (await be.pool.query(sql, args)).rows;
const userId = page => page.evaluate(() => JSON.parse(localStorage.getItem("kopfball-duell-session-dev") || "null")?.user.id);
const hint = page => page.locator("#modal .onlineblocked");
const screen = page => page.evaluate(() => window.__kd.screen);

/** Spiel mit gesperrtem Captcha. net.blocked: Werbeblocker an; net.offline: auch der Server ist nicht zu erreichen */
async function open({ view = VIEW.desktop, save = {}, query = "", blocked = true, script = TURNSTILE } = {}) {
  const net = { blocked, offline: false, tries: 0 }, bare = env.browser.newContext.bind(env.browser);
  env.browser.newContext = async c => {
    const ctx = await bare(c);
    await ctx.route("https://challenges.cloudflare.com/**", r => { net.tries++; return net.blocked || net.offline ? r.abort() : r.fulfill({ body: script, contentType: "text/javascript" }); });
    await ctx.route(url + "/**", r => (net.offline ? r.abort() : r.fallback()));
    // jeder Dialog und jeder Hinweis, auch wenn er gleich wieder verschwindet
    await ctx.addInitScript(() => {
      window.__said = [];
      new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.textContent && n.closest && n.closest("#toasts, #modalCard")) window.__said.push(n.textContent); }))).observe(document, { childList: true, subtree: true });
    });
    return ctx;
  };
  try { return { net, ...await openPage(env, view, { save, query: `?backend=${url}&key=dev&captcha=test${query}` }) }; } finally { delete env.browser.newContext; }
}

test("Start und Spiel mit Werbeblocker: kein Fenster, keine Meldung; nach der Freigabe kommt alles auf den Server", { skip }, async () => {
  const { page, net } = await open({ save: { level: 3, coins: 900, quality: "low" } });   // „Schnell“: sonst meldet ein langsamer Rechner das Umschalten
  assert.ok(await until(() => net.tries > 0), "Captcha versucht");
  await page.waitForTimeout(1500);
  await click(page, "#btnPlay", 200); await click(page, "#btnKickoff", 3400);
  assert.equal(await page.evaluate(() => window.__kd.mode), "cpu");
  assert.deepEqual(await page.evaluate(() => window.__said), [], "bis hierher nichts gemeldet");
  await page.evaluate(() => { const A = window.__kd; A.t0 = Date.now() - 60000; A.st.s = [3, 0]; A.st.stats[0].goals = 3; A.st.rules.win = 0; A.st.t = 0.5; });
  assert.ok(await until(async () => await screen(page) === "end"));
  const pending = () => page.evaluate(() => JSON.parse(localStorage.getItem("kopfball-duell-pending") || "[]").length);
  assert.equal(await pending(), 1, "Spiel wartet auf dem Gerät");
  assert.doesNotMatch((await page.evaluate(() => window.__said)).join(" "), /Werbeblocker|Online geht/);

  net.blocked = false;
  await page.reload();
  await page.waitForSelector("#loading.done", { state: "attached" });
  const id = await until(() => userId(page));
  assert.ok(id, "nach der Freigabe angemeldet");
  assert.ok(await until(async () => await pending() === 0), "Spiel nachgeschickt");
  const [w] = await db("select coins, level from game.wallets w join game.players p on p.id = w.player_id where w.player_id = $1", [id]).catch(() => db("select coins from game.wallets where player_id = $1", [id]));
  assert.ok(Number(w.coins) > 900, "Münzen von vorher und aus dem Spiel: " + JSON.stringify(w));
});

test("Casual angetippt: Hinweis; „Später“ schließt ihn, nach der Freigabe sucht „Nochmal versuchen“ weiter", { skip }, async () => {
  const { page, net, errors } = await open({ save: { level: 3, coins: 900, mode: "casual" } });
  await click(page, "#btnPlay");
  await hint(page).waitFor({ timeout: 5000 });
  assert.match(await hint(page).innerText(), /Online geht gerade nicht[\s\S]*Werbeblocker hast, schalte ihn für headstars\.app aus\.[\s\S]*Nochmal versuchen[\s\S]*Später/);
  await page.click("#modalCancel");
  assert.equal(await hint(page).isVisible(), false);
  assert.equal(await screen(page), "home");
  await click(page, "#btnPlay");
  await hint(page).waitFor({ timeout: 5000 });
  net.blocked = false;
  await page.click("#modalOk");
  assert.ok(await until(async () => await screen(page) === "search"), "sucht einen Gegner: " + JSON.stringify(await page.evaluate(() => [window.__kd.screen, window.__kd.mode, window.__said])));
  assert.ok(await userId(page));
  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
});

test("„Nochmal versuchen“ und immer noch gesperrt: Seite lädt neu, wieder ohne Fenster", { skip }, async () => {
  const { page } = await open({ save: { level: 3, coins: 900, mode: "casual" } });
  await click(page, "#btnPlay");
  await hint(page).waitFor({ timeout: 5000 });
  await page.evaluate(() => { window.__old = true; });
  await page.click("#modalOk");
  assert.ok(await until(() => page.evaluate(() => !window.__old && document.querySelector("#loading.done") !== null).catch(() => false)), "neu geladen");
  await page.waitForTimeout(1200);
  assert.equal(await page.locator("#modal").isVisible(), false);
});

test("Mit Freunden, Ranked und Konto anlegen zeigen denselben Hinweis", { skip }, async () => {
  const { page, net } = await open({ save: { level: 6, coins: 900 } });
  await click(page, "#navFriends");
  await hint(page).waitFor({ timeout: 5000 });
  await page.click("#modalCancel");
  assert.equal(await screen(page), "online", "Raum per Code geht weiter");
  await page.click("#scr-online [data-back]"); await page.waitForTimeout(200);
  await page.click("#modeCard"); await page.waitForTimeout(200);
  await page.click("#modeGrid [data-mode=ranked]");
  await hint(page).waitFor({ timeout: 5000 });
  await page.click("#modalCancel");
  await page.click("#scr-modes [data-back]"); await page.waitForTimeout(200);
  await page.click("#btnProfile");
  await page.fill("#accMail", "kind@example.com");
  await page.click("#accLink");
  await hint(page).waitFor({ timeout: 5000 });
  net.blocked = false;
  await page.click("#modalOk");
  await page.locator("#accCode").waitFor({ timeout: 8000 });
});

test("ohne Internet: Offline-Text statt Werbeblocker", { skip }, async () => {
  const { page, net } = await open({ save: { level: 3, coins: 900, mode: "casual" } });
  net.offline = true;
  await click(page, "#btnPlay");
  assert.ok(await until(() => page.evaluate(() => window.__said.some(x => /Keine Verbindung/.test(x)))));
  assert.equal(await page.locator("#modal").isVisible(), false);
});

test("Klick verlangt: im Spiel wartet alles, nach der Bestätigung im Endbild wird gutgeschrieben, Freunde laden", { skip }, async () => {
  const { page } = await open({ save: { level: 3, coins: 900 }, blocked: false, script: CLICKTS });
  await page.waitForFunction(() => window.__solve);
  await click(page, "#btnPlay", 200); await click(page, "#btnKickoff", 3400);
  await page.evaluate(() => { const A = window.__kd; A.t0 = Date.now() - 60000; A.st.s = [3, 0]; A.st.stats[0].goals = 3; A.st.rules.win = 0; A.st.t = 0.5; });
  assert.ok(await until(async () => await screen(page) === "end"));
  const note = () => page.locator("#endNote").innerText();
  assert.ok(await until(async () => /Bestätige kurz.*gutgeschrieben/.test(await note())), await note());
  await page.evaluate(() => window.__solve());
  assert.ok(await until(async () => !/Bestätige|online bist/.test(await note())), await note());
  assert.ok(await until(() => page.evaluate(() => !document.querySelector("#endRewards").classList.contains("pending"))), "Münzen gebucht");
  assert.ok(await until(() => page.evaluate(() => JSON.parse(localStorage.getItem("kopfball-duell-pending") || "[]").length === 0)), "Spiel gemeldet");
  await click(page, "#btnEndMenu");
  await click(page, "#navFriends");
  assert.ok(await until(async () => !/Lädt|Bestätige/.test(await page.locator("#frList").innerText())), "Liste da");
});
