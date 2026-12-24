// Belohnungen verständlich: die Ergebniskarte nennt jede gebuchte Münze, Pass vor dem ersten Spiel, Fragen vor dem Ausgeben,
// Steuerung in der Pause, Wiederholung ohne Spielknöpfe. Mit echtem Server (wie server.test.mjs) und ohne.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, readdirSync, chmodSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { start, openPage, click, VIEW, closeAll } from "./lib.mjs";

const hasPg = existsSync("/usr/lib/postgresql") && readdirSync("/usr/lib/postgresql").length > 0, skip = !hasPg && "kein Postgres";
const DB_SCRIPT = new URL("../../supabase/local/start-db.sh", import.meta.url).pathname;
let env, be, dir;
before(async () => {
  env = await start();
  if (!hasPg) return;
  dir = mkdtempSync(join(tmpdir(), "kd-rw-")); chmodSync(dir, 0o777);
  const dbUrl = execFileSync("bash", [DB_SCRIPT, dir, "55449"], { encoding: "utf8" }).trim().split("\n").pop();
  be = await (await import("../../tools/dev-backend.mjs")).startDevBackend({ dbUrl, port: 0 });
});
afterEach(t => closeAll(env, t));
after(async () => {
  await env.close();
  if (!hasPg) return;
  await be.close(); execFileSync("bash", [DB_SCRIPT, "stop", dir]); rmSync(dir, { recursive: true, force: true });
});

const db = async (sql, args = []) => (await be.pool.query(sql, args)).rows;
const until = async (fn, ms = 6000) => { const t = Date.now(); for (;;) { const v = await fn(); if (v || Date.now() - t > ms) return v; await new Promise(r => { setTimeout(r, 100); }); } };
const S = page => page.evaluate(async () => JSON.parse(JSON.stringify((await import("/js/app/profile.js")).S)));
const show = (page, id) => page.evaluate(async x => (await import("/js/ui/nav.js")).showScreen(x), id);
const total = async page => Number((await page.textContent("#endRewards .rw-sum strong")).slice(1));
const sources = page => page.locator("#endRewards .rw-line b").allInnerTexts().then(l => l.reduce((n, x) => n + Number(x), 0));
/** Neuer Gast auf dem Server, Tagesbonus abgeholt */
async function guest(view = VIEW.desktop) {
  const o = await openPage(env, view, { query: `?backend=${be.url.replace("127.0.0.1", "localhost")}&key=dev` }), { page } = o;
  const id = (await until(() => page.evaluate(() => JSON.parse(localStorage.getItem("kopfball-duell-session-dev") || "null"))))?.user?.id;
  const coins = async () => Number((await db("select coins from game.wallets where player_id = $1", [id]))[0].coins);
  await until(async () => (await db("select 1 from game.ledger where player_id = $1 and reason = 'daily'", [id])).length);
  await until(async () => (await S(page)).coins === await coins());
  await page.waitForTimeout(700); if (await page.locator("#modal").isVisible()) await click(page, "#modalOk");
  return { ...o, id, coins };
}
/** Schnelles Spiel bis zum Abpfiff mit diesem Stand und dieser Statistik */
async function match(page, score, stats) {
  await click(page, "#btnPlay", 200); await click(page, "#btnKickoff", 300);
  await page.waitForFunction(() => window.__kd.st && window.__kd.st.ph === "play" && window.__kd.screen === null, null, { timeout: 15000 });
  await page.evaluate(([s, x]) => { const K = window.__kd, st = K.st; K.t0 = Date.now() - 80000; st.bot = undefined; st.s = [...s]; Object.assign(st.stats[0], x); st.ph = "goal"; st.gold = true; st.pt = 0.05; }, [score, stats]);
}
const ended = page => page.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 12000 });
const GREAT = { goals: 4, headGoals: 2, supers: 5, superGoals: 1, longGoals: 1, pus: 3, stomps: 2 };

test("Neuer Gast: Pass erst nach dem ersten Spiel, das Ergebnis nennt jede gebuchte Münze", { skip }, async () => {
  const { page, id, coins, errors } = await guest();
  await show(page, "tasks"); assert.equal(await page.locator("#passBadge").isVisible(), false, "nichts abzuholen");
  await click(page, "#btnPass", 300);
  assert.equal(await page.locator("#passTrack .btn.yellow").count(), 0, "kein Knopf, den der Server ablehnt");
  assert.match(await page.textContent("#passTop"), /Spiel ein Spiel/);
  await click(page, "#scr-pass [data-back]"); await click(page, "#scr-tasks [data-back]");
  const c0 = await coins();
  await match(page, [4, 0], GREAT); await ended(page);
  await until(async () => /Saison-Pass \+10/.test(await page.textContent("#endRewards")));
  const text = await page.textContent("#endRewards");
  for (const x of ["Sieg", "4 Tore", "Zu null", "Erster Sieg", "Hattrick", "Level 2", "10/60"]) assert.ok(text.includes(x), `${x} fehlt: ${text}`);
  assert.equal(await total(page), await coins() - c0, "Summe = Buchungen auf dem Server");
  assert.equal(await sources(page), await total(page), "jede Münze mit Herkunft");
  assert.equal((await S(page)).coins, await coins());
  await page.waitForTimeout(2500);
  assert.equal(await page.locator("#modal").isVisible(), false, "Knöpfe bleiben frei"); assert.equal(await page.locator("#toasts .toast").count(), 0, "nichts doppelt gemeldet");
  await click(page, "#btnEndMenu", 400); await show(page, "tasks"); assert.equal(await page.textContent("#passBadge"), "1");
  await click(page, "#btnPass", 300); await click(page, ".ptier:nth-child(1) .free .btn.yellow", 500);
  assert.equal((await db("select claimed_free from game.pass_progress where player_id = $1", [id]))[0].claimed_free, "1");
  assert.deepEqual(errors, []);
});

test("Netz weg: Münzen ausstehend mit Hinweis; abgelehnt: nichts versprochen", { skip }, async () => {
  const { page, ctx, coins, errors } = await guest(), url = be.url.replace("127.0.0.1", "localhost") + "/rest/v1/rpc/report_cpu_match";
  await ctx.route(url, r => r.abort());
  await match(page, [1, 3], { goals: 1 }); await ended(page);
  assert.ok(await until(() => page.evaluate(() => document.getElementById("endRewards").classList.contains("pending"))));
  assert.match(await page.textContent("#endNote"), /sobald du wieder online/);
  await ctx.unroute(url); await click(page, "#btnEndMenu", 300);
  await page.evaluate(async () => (await import("/js/app/account.js")).syncPending()); assert.ok(await until(async () => (await S(page)).coins === await coins()));
  await ctx.route(url, r => r.fulfill({ status: 400, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ code: "P0001", message: "implausible" }) }));
  await match(page, [1, 3], { goals: 1 }); await ended(page);
  assert.ok(await until(async () => await page.textContent("#endRewards") === ""), "Karte ohne Belohnung");
  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
});

test("Ohne Server: Aufgaben, Erfolge und Level stehen mit in der Summe; sofort gegangen kommen sie als Hinweis", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { save: { xp: 100 } });
  const c0 = (await S(page)).coins;
  await match(page, [4, 0], GREAT); await ended(page);
  assert.equal(await total(page), (await S(page)).coins - c0); assert.equal(await sources(page), await total(page));
  assert.equal(await page.locator("#btnEndChest").count(), 1, "Kiste vom Level-Up gleich öffnen");
  await click(page, "#btnEndMenu", 300);
  // Beim Verlassen gewertet: die Karte war nie zu sehen
  await page.evaluate(async () => { const { S: P } = await import("/js/app/profile.js"); P.ach = {}; });
  // in der Seite: Zwischen Abpfiff und Karte liegen nur 0,9 s, ein Umweg über den Test wäre auf langsamen Rechnern zu spät
  await page.evaluate(() => {
    window.__hinweise = []; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) window.__hinweise.push(n.textContent); }).observe(document.getElementById("toasts"), { childList: true });
    const gehen = () => { if (window.__kd.st.ph !== "end") { requestAnimationFrame(gehen); return; } document.getElementById("btnPause").click(); document.getElementById("btnQuit").click(); };
    const warte = () => (window.__kd.st.ph === "end" ? requestAnimationFrame(warte) : gehen()); warte();
  });
  await match(page, [4, 0], GREAT);
  await page.waitForFunction(() => window.__hinweise.some(x => /Erster Sieg/.test(x)), null, { timeout: 8000 });
  assert.deepEqual(errors, []);
});

test("Eigentore des Gegners: eigene Zeile, Summe gleich, Mehrzahl in allen Sprachen", async () => {
  const { page, errors } = await openPage(env, VIEW.phone);
  /** Zeilen mit Toren nach einem Spiel mit so vielen Toren, davon geschenkt */
  const goals = async (n, gifted) => {
    const c0 = (await S(page)).coins;
    await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("home"));
    await match(page, [n, n + 1], { goals: n - gifted, ownGoals: 0 });
    await page.evaluate(g => { window.__kd.st.stats[1].ownGoals = g; }, gifted); await ended(page);
    assert.equal(await total(page), (await S(page)).coins - c0, "Summe = Buchung"); assert.equal(await sources(page), await total(page), "jede Münze mit Herkunft");
    return (await page.locator("#endRewards .rw-line").allInnerTexts()).map(x => x.replace(/\s+/g, " ").trim()).filter(x => /Tore?|Eigentore?/.test(x) && !/Schieß|Aufgabe/.test(x));
  };
  assert.deepEqual(await goals(2, 1), ["+5 1 Tor", "+5 1 Eigentor vom Gegner"]);
  assert.deepEqual(await goals(2, 2), ["+10 2 Eigentore vom Gegner"], "nur geschenkte: keine Zeile mit 0 Toren");
  assert.deepEqual(await goals(3, 0), ["+15 3 Tore"]);
  const all = await page.evaluate(async () => { const i = await import("/js/content/i18n.js"); return Object.fromEntries(Object.keys(i.LANGS).map(l => { i.setLang(l); return [l, [1, 2, 5].map(n => i.t("rw.ownGoals", { n }))]; })); });
  assert.deepEqual(all, {
    de: ["1 Eigentor vom Gegner", "2 Eigentore vom Gegner", "5 Eigentore vom Gegner"], en: ["1 own goal by opponent", "2 own goals by opponent", "5 own goals by opponent"],
    es: ["1 gol en propia del rival", "2 goles en propia del rival", "5 goles en propia del rival"], pt: ["1 gol contra do rival", "2 gols contra do rival", "5 gols contra do rival"],
    uk: ["1 автогол суперника", "2 автоголи суперника", "5 автоголів суперника"], ru: ["1 автогол соперника", "2 автогола соперника", "5 автоголов соперника"],
  });
  assert.deepEqual(errors, []);
});

test("Volles Ergebnis passt aufs Handy, Knöpfe im Bild (alle Sprachen)", async () => {
  const bad = [];
  for (const [w, h] of [[844, 390], [667, 375], [568, 320], [390, 844], [1280, 720]]) for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) {
    const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: h < 500 || w < 500, hasTouch: true }, { save: { lang } });
    const m = await page.evaluate(async () => {
      const { App } = await import("/js/app/state.js"), { t } = await import("/js/content/i18n.js"), { ACHIEVEMENTS } = await import("/js/content/config.js"); (await import("/js/app/modes.js")).startCareer(0, 0);
      for (const s of App.st.stats) Object.assign(s, { shots: 16, heads: 21, supers: 2, pus: 13, stomps: 4 });
      const task = (k, prog, n) => ({ text: t(k, { n }), prog, n, done: prog >= n });
      (await import("/js/ui/screens/end.js")).showEnd({ win: true, me: 0, runInfo: null, rewards: { gems: 20, headXp: 60, chests: ["bronze", "silver", "silver"], levelChest: true, levels: [5], level: { n: 5, xp: 120, need: 360, chest: "bronze" }, pass: { gain: 10, points: 130, next: 140, open: 0 }, items: [t("career.newStars", { n: 3 }), t("mastery.titleFan", { name: "Kalle" })],
        lines: [{ text: t("rw.win"), coins: 24 }, { text: t("rw.goals", { n: 2 }), coins: 10 }, { text: t("rw.ownGoals", { n: 2 }), coins: 10 }, { text: t("rw.cleanSheet"), coins: 12 }, { text: t("task.supers", { n: 5 }), coins: 50, icon: "i-tasks" }, { text: t("rw.achs", { n: 4, list: ACHIEVEMENTS.slice(0, 4).map(a => a.name).join(", ") }), coins: 330, icon: "i-star", wide: true }, { text: t("level.title", { n: 5 }), coins: 50, icon: "i-crown" }],
        tasks: [task("task.goals", 5, 8), task("task.headGoals", 1, 3), task("week.heads", 2, 3)] } });
      await new Promise(r => { setTimeout(r, 250); });
      const box = s => document.querySelector(s).getBoundingClientRect(), rw = document.getElementById("endRewards"), card = box(".endcard"), b = rw.getBoundingClientRect();
      return { btns: ["#btnEndMenu", "#btnEndShare", "#btnEndAgain"].filter(s => { const r = box(s); return r.top < 0 || r.bottom > innerHeight || r.left < card.left || r.right > card.right; }), over: [rw.scrollWidth - rw.clientWidth, rw.scrollHeight - rw.clientHeight, Math.round(b.bottom - card.bottom)], card: Math.round(card.bottom - innerHeight) };
    });
    if (m.btns.length || m.over.some(x => x > 1) || (h > 320 && w > h && m.card > 0)) bad.push(`${w}x${h} ${lang}: ${JSON.stringify(m)}`);
    if (process.env.BILDER) await page.screenshot({ path: `${process.env.BILDER}/voll-${w}x${h}-${lang}.png` });
    assert.deepEqual(errors, []); await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test("Pause zeigt die Steuerung zum Gerät; die Wiederholung blendet die Spielknöpfe aus", async () => {
  for (const [view, re, not] of [[VIEW.desktop, /Springen\s*W/, /links ziehen/], [VIEW.phone, /Laufen\s*links ziehen/, /Leer/]]) {
    const { page, errors } = await openPage(env, { ...view, reducedMotion: "no-preference" });
    await click(page, "#btnPlay", 200); await click(page, "#btnKickoff", 300);
    await page.waitForFunction(() => window.__kd.st.ph === "play", null, { timeout: 15000 });
    await page.evaluate(() => { window.__kd.st.bot = undefined; document.getElementById("btnPause").click(); });
    await click(page, "#btnPauseCtl", 100);
    assert.match(await page.textContent("#pauseKeys"), re); assert.doesNotMatch(await page.textContent("#pauseKeys"), not);
    await page.keyboard.press("Escape"); assert.ok(await page.locator("#pauseMain").isVisible(), "Escape geht eine Seite zurück");
    await click(page, "#btnResume", 1200);
    await page.evaluate(() => { const b = window.__kd.st.b; b.x = 1278; b.y = 560; b.vx = 900; b.vy = 0; });
    await page.waitForFunction(() => document.body.classList.contains("replay"), null, { timeout: 8000 });
    await page.waitForFunction(() => getComputedStyle(document.getElementById("btnPause")).opacity === "0", null, { timeout: 1500 });
    await page.waitForFunction(() => !document.body.classList.contains("replay"), null, { timeout: 8000 });
    await page.waitForFunction(() => getComputedStyle(document.getElementById("btnPause")).opacity === "1", null, { timeout: 1500 });
    assert.deepEqual(errors, []);
  }
});

test("Kisten, Ausrüstung und Profil sagen, wie es weitergeht", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { save: { xp: 59, level: 6, coins: 200, stats: { games: 4, wins: 3, goals: 10, headGoals: 2, pus: 1, stomps: 6, supers: 5 }, heads: { kalle: { level: 1, xp: 0, games: 4, wins: 3, goals: 10, supers: 5, mastery: 0 } } } });
  await show(page, "home"); await show(page, "tasks"); await show(page, "chests");
  assert.equal(await page.evaluate(() => { const l = [...document.querySelectorAll("linearGradient")].map(e => e.id); return l.length - new Set(l).size; }), 0, "Farbverläufe der Kisten eindeutig, sonst sind sie farblos");
  assert.match(await page.textContent("#chestWays"), /Level 7\s*59\/420 XP/);
  await show(page, "locker"); await click(page, '#lockerTabs [data-tab="title"]'); assert.match(await page.textContent("#lockerGrid"), /Kalle-Fan.*4\/5/s);
  await click(page, '#lockerTabs [data-tab="shoes"]'); assert.match(await page.textContent('#lockerGrid [data-id="shoes:1"]'), /150\s*50/);
  await click(page, '#lockerGrid [data-id="shoes:1"]', 200); assert.equal((await S(page)).coins, 200, "erst fragen");
  await page.waitForTimeout(400); await page.click("#modalOk"); await page.waitForTimeout(200);
  const s = await S(page); assert.deepEqual([s.coins, s.equip.shoes], [50, "shoes:1"]);
  await show(page, "profile"); assert.match(await page.textContent("#profStats"), /75\s?%.*Kalle.*2,5/s);
  assert.deepEqual(errors, []);
});
