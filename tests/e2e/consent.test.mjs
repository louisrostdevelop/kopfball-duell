// Hinweis und Zustimmung vor der ersten Übertragung (Plattform mit consentBeforeData, die Chrome-Erweiterung): Bis zum
// Klick auf „Spielen“ verlässt keine Anfrage die Seite, danach Konto, Abgleich und Statistik. Die Webseite verbindet
// wie immer schon beim Laden. Die Plattform ist gefälscht (web.js mit anderem Wert), Server wie in server.test.mjs;
// ?src=chrome-extension steht für die Herkunft, die in der Erweiterung aus der Adresse kommt.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, readdirSync, chmodSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { start, openPage, click, VIEW, closeAll } from "./lib.mjs";

const hasPg = existsSync("/usr/lib/postgresql") && readdirSync("/usr/lib/postgresql").length > 0;
const skip = !hasPg && "kein Postgres";
const DB_SCRIPT = new URL("../../supabase/local/start-db.sh", import.meta.url).pathname;
const WEB = readFileSync(new URL("../../js/adapters/platform/web.js", import.meta.url), "utf8");
const SESSION = "kopfball-duell-session-dev";
let env, be, dir, q;

before(async () => {
  if (!hasPg) return;
  dir = mkdtempSync(join(tmpdir(), "kd-e2e-consent-")); chmodSync(dir, 0o777);
  const dbUrl = execFileSync("bash", [DB_SCRIPT, dir, "55447"], { encoding: "utf8" }).trim().split("\n").pop();
  const { startDevBackend } = await import("../../tools/dev-backend.mjs");
  be = await startDevBackend({ dbUrl, port: 0 });
  env = await start();
  q = `?backend=${be.url.replace("127.0.0.1", "localhost")}&key=dev`;
});
afterEach(t => closeAll(env, t));
after(async () => {
  if (!hasPg) return;
  await env.close(); await be.close();
  execFileSync("bash", [DB_SCRIPT, "stop", dir]); rmSync(dir, { recursive: true, force: true });
});

const db = async (sql, args = []) => (await be.pool.query(sql, args)).rows;
const until = async (fn, ms = 6000) => { const t = Date.now(); for (;;) { const v = await fn(); if (v) return v; if (Date.now() - t > ms) return v; await new Promise(r => { setTimeout(r, 100); }); } };
const players = async () => (await db("select count(*)::int as n from auth.users"))[0].n;
const session = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) || "null"), SESSION);

/** Seite mit gefälschter Plattform; line: Ersatz für die Zeile consentBeforeData. out: jede Anfrage nach außen, jeder PeerJS-Aufruf */
async function open(line, { view = VIEW.desktop, query = q + "&src=chrome-extension", ...o } = {}) {
  assert.ok(WEB.includes("consentBeforeData: false,"));
  const out = [], bare = env.browser.newContext.bind(env.browser);
  // Mithören und Fälschen vor dem ersten Laden: am Kontext, den openPage anlegt
  env.browser.newContext = async c => {
    const ctx = await bare(c);
    ctx.on("request", r => { if (!r.url().startsWith(env.url) && !/^(data|blob):/.test(r.url())) out.push(r.method() + " " + r.url()); });
    ctx.on("page", p => p.on("websocket", w => out.push("WS " + w.url())));
    await ctx.exposeFunction("__peer", () => { out.push("PeerJS"); });
    await ctx.addInitScript(() => { window.Peer = class { constructor() { window.__peer(); } on() {} destroy() {} }; });
    if (line !== null) await ctx.route("**/js/adapters/platform/web.js", r => r.fulfill({ body: WEB.replace("consentBeforeData: false,", line), contentType: "text/javascript" }));
    return ctx;
  };
  try { return { ...await openPage(env, view, { query, ...o }), out }; } finally { delete env.browser.newContext; }
}

test("vor dem Klick auf „Spielen“ geht nichts raus, danach Konto, Abgleich und Kennzeichen", { skip }, async () => {
  const n0 = await players();
  const { page, errors, out } = await open("consentBeforeData: true,");
  assert.match(await page.locator("#scr-home .legalnote").innerText(), /Server.*IP-Adresse.*„Spielen“ stimmst du/s, "Hinweis unter dem Knopf");
  // überall umsehen und ein Spiel ohne „Spielen“ (Tages-Challenge) anfangen: wie ohne Server
  assert.equal(await page.locator("#homeGems").isVisible(), false, "Kopfzeile wie ohne Server");
  for (const [nav, scr] of [["#navShop", "shop"], ["#navTasks", "tasks"], ["#navChests", "chests"], ["#navAch", "ach"], ["#navHeads", "select"], ["#btnProfile", "profile"], ["#btnSettings", "settings"], ["#modeCard", "modes"]]) {
    await click(page, nav, 150);
    await click(page, `#scr-${scr} [data-back]`, 150);
  }
  await page.evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("online")); });
  await click(page, "#hsDaily"); await page.click("#modalOk"); await page.waitForTimeout(800);
  assert.equal(await page.evaluate(() => window.__kd.mode), "daily", "Tages-Challenge läuft lokal");
  await click(page, "#btnPause"); await click(page, "#btnQuit", 1500);
  assert.deepEqual(out, [], "keine Anfrage nach außen");
  assert.equal(await session(page), null); assert.equal(await players(), n0, "kein Konto");
  assert.equal(await page.locator("iframe").count(), 0, "kein Captcha-Rahmen");
  // neu laden ohne Klick: bleibt still
  await page.reload(); await page.waitForSelector("#loading.done", { state: "attached" }); await page.waitForTimeout(800);
  assert.deepEqual(out, []);

  await click(page, "#btnPlay", 200);
  assert.ok(await page.locator("#btnKickoff").isVisible(), "derselbe Klick öffnet das Spiel");
  const sess = await until(() => session(page));
  assert.ok(sess, "Konto nach dem Klick"); const id = sess.user.id;
  const flag = async () => (await db("select used_extension as f from game.players where id = $1", [id]))[0]?.f;
  assert.ok(await until(flag), "als Spieler der Erweiterung gekennzeichnet");
  assert.ok(await until(async () => (await db("select 1 from game.events where player_id = $1 and kind = 'visit'", [id])).length), "Statistik läuft");
  assert.equal(await players(), n0 + 1, "genau ein Konto");
  // Tagesbonus (nur vom Server) beim nächsten Weg ins Menü
  await click(page, "#scr-setup [data-back]", 200);
  assert.ok(await until(async () => (await db("select 1 from game.ledger where player_id = $1 and reason = 'daily'", [id])).length), "Tagesbonus vom Server");
  assert.ok(await page.locator("#homeGems").isVisible(), "Kopfzeile mit Server");

  // Zustimmung ist gemerkt: nächster Start verbindet ohne Klick und meldet die Erweiterung erneut (Server zählt nur einmal)
  await db("update game.players set used_extension = false where id = $1", [id]);
  await page.reload(); await page.waitForSelector("#loading.done", { state: "attached" });
  assert.ok(await until(flag), "Kennzeichen bei jedem Start");
  assert.equal((await db("select count(*)::int as n from game.events where player_id = $1 and kind = 'first_visit'", [id]))[0].n, 1);
  assert.equal((await session(page)).user.id, id);

  // Konto gelöscht: wieder fragen, kein neues Konto von selbst
  await page.waitForTimeout(700); if (await page.locator("#modal").isVisible()) await click(page, "#modalOk");
  page.on("dialog", d => d.accept());
  await click(page, "#btnProfile");
  await Promise.all([page.waitForNavigation(), page.evaluate(() => document.querySelector("#accDelete").click())]);
  await page.waitForSelector("#loading.done", { state: "attached" }); await page.waitForTimeout(1000);
  assert.equal(await session(page), null, "nach dem Löschen kein neues Konto ohne Klick");
  assert.deepEqual(errors.filter(e => !/status of 400/.test(e)), [], "nur der schon abgeholte Tagesbonus (400) im Log");
});

test("Meldung der Erweiterung scheitert: beim nächsten Stand vom Server nochmal", { skip }, async () => {
  const { page, ctx } = await open("consentBeforeData: true,");
  let lost = 0;
  await ctx.route("**/rest/v1/rpc/track", r => { if (r.request().method() === "POST" && r.request().postDataJSON().kind === "first_visit" && !lost) { lost++; return r.abort(); } return r.fallback(); });
  await click(page, "#btnPlay", 200);
  const id = (await until(() => session(page))).user.id;
  await until(() => lost); await page.waitForTimeout(300);
  await page.evaluate(async () => { const a = await import("/js/app/account.js"), s = await import("/js/app/services.js"); a.applyState(await s.server.state()); });
  assert.ok(await until(async () => (await db("select used_extension as f from game.players where id = $1", [id]))[0]?.f));
});

test("Plattform ohne Angabe fragt auch; Einladungslink wartet auf den Klick", { skip }, async () => {
  const { page, out } = await open("", { query: q + "&join=ABCD" });
  await page.waitForTimeout(1200);
  assert.deepEqual(out, [], "nichts, auch kein PeerJS");
  assert.equal(await page.evaluate(() => window.__kd.screen), "home");
  await click(page, "#btnPlay", 1200);
  assert.ok(out.includes("PeerJS"), "tritt nach dem Klick bei"); assert.ok(await until(() => session(page)));
});

test("Webseite: Konto schon beim Laden, ohne Klick", { skip }, async () => {
  const { page, out } = await open(null, { query: q });
  const sess = await until(() => session(page));
  assert.ok(sess && out.length, "verbindet beim Laden");
  assert.ok(await until(async () => (await db("select 1 from game.events where player_id = $1 and kind = 'first_visit'", [sess.user.id])).length));
  assert.equal((await db("select used_extension as f from game.players where id = $1", [sess.user.id]))[0].f, false);
});
