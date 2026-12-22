// Ausrüstung (ohne Server): tragen, herstellen, Emote-Plätze, im Spiel sichtbar, Emote-Pause, Stummschalten, Torexplosion
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, click, VIEW, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });
const S = page => page.evaluate(async () => JSON.parse(JSON.stringify((await import("/js/app/profile.js")).S)));

for (const [name, view] of [["Desktop", VIEW.desktop], ["Handy quer", VIEW.phone]]) test(`Ausrüstung (${name})`, async () => {
  const { page, errors } = await openPage(env, view, { save: { shards: 60, cos: ["shoes:1", "shoes:3", "goalfx:7", "emoji:3"] } });
  await click(page, "#navChests", 300); await click(page, "#btnLocker", 400);
  assert.equal(await page.locator("#lockerGrid .lcard").count(), 10, "10 Paar Schuhe");
  assert.equal(await page.locator('#lockerTabs [data-tab="hat"]').count(), 0, "keine Hüte");
  await click(page, '#lockerGrid [data-id="shoes:3"]');
  assert.equal((await S(page)).equip.shoes, "shoes:3");
  // Herstellen: Schuhe 2 (selten, 50 Splitter)
  await click(page, '#lockerGrid [data-id="shoes:2"]', 200);
  assert.equal((await S(page)).shards, 60, "erst fragen"); await page.locator("#modalCard button", { hasText: "Herstellen" }).click(); await page.waitForTimeout(300);
  let s = await S(page);
  assert.ok(s.cos.includes("shoes:2")); assert.equal(s.shards, 10); assert.equal(s.equip.shoes, "shoes:2", "gleich getragen");
  // zu wenig Splitter
  await click(page, '#lockerGrid [data-id="shoes:10"]', 300);
  assert.match(await page.textContent("#toasts"), /Splitter/);
  // Torexplosion, Emote in Platz 2
  await click(page, '#lockerTabs [data-tab="goalfx"]'); await click(page, '#lockerGrid [data-id="goalfx:7"]');
  await click(page, '#lockerTabs [data-tab="emotes"]'); await click(page, "#lockerSlots .eslot:nth-child(2)"); await click(page, '#lockerGrid [data-id="emoji:3"]');
  s = await S(page);
  assert.deepEqual([s.equip.shoes, s.equip.goalfx, s.equip.emotes[1]], ["shoes:2", "goalfx:7", "emoji:3"]);

  // Im Spiel: Kosmetik dabei, Emote-Leiste mit 4 Plätzen + Stumm, höchstens ein Emote in 3 s
  await page.evaluate(async () => { (await import("/js/app/modes.js")).startMode("quick"); });
  if (await page.locator("#btnKickoff").isVisible()) await click(page, "#btnKickoff", 3400);
  assert.deepEqual(await page.evaluate(() => window.__kd.cfg.cos[0].shoes), "shoes:2");
  assert.equal(await page.locator("#emoteBar button").count(), 5);
  await page.evaluate(async () => { const g = await import("/js/app/game.js"); g.sendEmote("emoji:3"); g.sendEmote("GG"); });
  assert.equal(await page.evaluate(() => window.__kd.st.p[0].emo), "emoji:3");
  await click(page, "#btnEmote"); await click(page, "#emoteBar .mute");
  assert.equal((await S(page)).muteOpp, true);
  // Torexplosion zeichnen (alle Platzhalter-Varianten)
  await page.evaluate(async () => { const r = await import("/js/ui/render/render.js"); for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) r.fx.burst("goal", 600, 300, { fx: "goalfx:" + n }); });
  await page.waitForTimeout(400);
  // Alle Figur-Emotes zeichnen (auch das der Meisterschaft)
  for (const id of ["emote:1", "emote:2", "emote:3", "emote:4", "emote:5", "emote:6", "emote:7", "emote:8", "emote:m-kalle"]) {
    await page.evaluate(e => { const p = window.__kd.st.p[0]; p.emo = e; p.emoT = 1.5; }, id);
    await page.waitForTimeout(120);
  }
  assert.deepEqual(errors, []);
});

test("Meisterschaft und Kosmetik-Shop (ohne Server)", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: { coins: 3000, level: 12, heads: { kalle: { level: 1, xp: 0, games: 4, wins: 9, goals: 0, supers: 0, mastery: 0 } } } });
  // Köpfe: Meisterschaft sichtbar, Stufe 1 fehlt ein Spiel
  await click(page, "#navHeads", 400);
  assert.match(await page.textContent("#ciMastery"), /4\/5.*Spiele mit Kalle/s);
  await click(page, "#scr-select [data-back]");
  // Ein Sieg mit Kalle: Stufe 1 (5 Spiele) und 2 (10 Siege) auf einmal
  await page.evaluate(async () => { (await import("/js/app/modes.js")).startMode("quick"); });
  if (await page.locator("#btnKickoff").isVisible()) await click(page, "#btnKickoff", 3400);
  await page.evaluate(() => { const K = window.__kd; K.st.s = [2, 0]; K.st.stats[0].goals = 2; K.st.t = 0.2; });
  await page.waitForTimeout(4200);
  const s = await S(page);
  assert.equal(s.heads.kalle.mastery, 2);
  assert.ok(s.cos.includes("title:fan-kalle") && s.cos.includes("frame:m-kalle"));
  // Titel tragen
  await page.evaluate(async () => { (await import("/js/ui/nav.js")).showScreen("locker"); });
  await page.waitForTimeout(300);
  await click(page, '#lockerTabs [data-tab="title"]'); await click(page, '#lockerGrid [data-id="title:fan-kalle"]');
  assert.match(await page.textContent("#lockerTitle"), /Kalle-Fan/);
  // Shop: Kosmetik-Wochenangebot, kaufen mit Münzen
  await page.evaluate(async () => { (await import("/js/ui/nav.js")).showScreen("shop"); (await import("/js/ui/screens/shop.js")).setShopTab("cos"); });
  await page.waitForTimeout(300);
  assert.equal(await page.locator("#shopGrid .sitem:not(.sinfo)").count(), 6);
  assert.equal(await page.locator('#shopGrid [data-id^="shoes:"]').count(), 0, "Schuhe nicht im Wochenangebot");
  const first = await page.getAttribute("#shopGrid .sitem .buy2 .btn.yellow >> xpath=../..", "data-id");
  await click(page, "#shopGrid .sitem .buy2 .btn.yellow", 400);
  assert.ok((await S(page)).cos.includes(first), "gekauft: " + first);
  assert.deepEqual(errors, []);
});

test("Schuh-Shop (ohne Server): alle 10 immer da, Level-Sperre, kaufen trägt gleich, Tragen wechselt", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: { coins: 500, level: 4, cos: ["shoes:3"] } });
  await click(page, "#navShop", 400); await click(page, '#shopTabs [data-tab="shoes"]', 400);
  assert.equal(await page.locator("#shopGrid .sitem.shoe").count(), 10);
  assert.equal(await page.locator("#shopGrid canvas.shoeprev").count(), 10, "große Vorschau");
  assert.match(await page.textContent('#shopGrid [data-id="shoes:6"]'), /ab Level 5/);
  assert.match(await page.textContent('#shopGrid [data-id="shoes:10"]'), /ab Level 10/);
  assert.equal(await page.locator('#shopGrid [data-id="shoes:1"] .btn.pink').count(), 0, "ohne Server keine Juwelen");
  await click(page, '#shopGrid [data-id="shoes:2"] .buy2 .btn.yellow', 400);
  let s = await S(page);
  assert.ok(s.cos.includes("shoes:2")); assert.equal(s.coins, 350); assert.equal(s.equip.shoes, "shoes:2", "gleich getragen");
  assert.match(await page.textContent('#shopGrid [data-id="shoes:2"]'), /Getragen/);
  await click(page, '#shopGrid [data-id="shoes:3"] .btn.green', 300);
  s = await S(page);
  assert.equal(s.equip.shoes, "shoes:3");
  // Wochenangebot: keine Schuhe
  assert.ok(!(await page.evaluate(async () => (await import("/js/core/economy.js")).cosOffer("2026-W46"))).some(x => x.startsWith("shoes:")));
  assert.deepEqual(errors, []);
});

test("Schuh-Vorschau: wippt nur, solange der Shop zu sehen ist", async () => {
  const { page, errors } = await openPage(env, { ...VIEW.desktop, reducedMotion: "no-preference" }, { save: { coins: 500, level: 4 } });
  const info = () => page.evaluate(async () => (await import("/js/ui/render/art.js")).showcaseInfo());
  await click(page, "#navShop", 400); await click(page, '#shopTabs [data-tab="shoes"]', 400);
  const a = await info(); await page.waitForTimeout(300); const b = await info();
  assert.ok(a.on && b.frames > a.frames, "läuft im Shop: " + JSON.stringify([a, b]));
  // Gemalt wird nur, was im Bild ist: in einem flachen Fenster nicht alle 10 Schuhe
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(200);
  const v = await info(); await page.waitForTimeout(300); const x = await info();
  const per = (x.paints - v.paints) / (x.frames - v.frames); assert.ok(per >= 1 && per <= 6.5, "Schuhe je Bild: " + per);
  // Shop weg (wie beim Anpfiff): Schleife hält an, nichts wird mehr gemalt
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen(null));
  await page.waitForTimeout(800); const c = await info(); await page.waitForTimeout(400); const d = await info();
  assert.equal(c.on, false, "angehalten"); assert.equal(d.frames, c.frames, "nichts mehr gemalt");
  // wieder in den Shop: läuft wieder; zurück zum Start: hält an
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("shop")); await page.waitForTimeout(300);
  assert.equal((await info()).on, true, "läuft wieder");
  await click(page, "#scr-shop [data-back]", 900);
  assert.equal((await info()).on, false, "Startseite: angehalten");
  assert.deepEqual(errors, []);
});

test("Shop: Seltenes erst ab Level (Episch 5, Legendär 10)", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: { coins: 9000, level: 4 } });
  await click(page, "#navShop", 400);
  const txt = await page.textContent("#shopGrid");
  assert.match(txt, /ab Level 5/); assert.match(txt, /ab Level 10/);
  assert.equal(await page.evaluate(async () => (await import("/js/app/profile.js")).buy("chars", "phantom", 2800)), false);
  assert.equal(await page.evaluate(async () => (await import("/js/app/profile.js")).buy("chars", "rocco", 1600)), true);
  assert.deepEqual(errors, []);
});

test("Ausrüstung: mehrfach schnell auf „Herstellen“ kostet einmal und meldet keinen Fehler", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { save: { shards: 999 } });
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("locker"));
  await page.evaluate(() => { document.querySelector("#lockerGrid .lcard").click(); const b = [...document.querySelectorAll("#modalCard button")].find(x => /Herstellen/.test(x.textContent)); b.click(); b.click(); b.click(); }); await page.waitForTimeout(300);
  assert.equal((await S(page)).shards, 949);
  assert.equal(await page.locator("#toasts .toast").count(), 1); assert.match(await page.textContent("#toasts"), /hergestellt/);
  assert.deepEqual(errors, []);
});
