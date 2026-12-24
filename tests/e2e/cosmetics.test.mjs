// Ausrüstung (ohne Server): tragen, herstellen, Emote-Plätze, im Spiel sichtbar, Emote-Pause, Stummschalten, Torexplosion
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, click, VIEW, closeAll, aktiv } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });
const S = page => page.evaluate(async () => JSON.parse(JSON.stringify((await import("/js/app/profile.js")).S)));

for (const [name, view] of [["Desktop", VIEW.desktop], ["Handy quer", VIEW.phone]]) test(`Ausrüstung (${name})`, async () => {
  const { page, errors } = await openPage(env, view, { save: { shards: 60, cos: ["shoes:1", "shoes:3", "goalfx:7", "emoji:3"] } });
  await click(page, "#navChests", 300); await click(page, "#btnLocker", 400);
  assert.equal(await page.locator("#lockerGrid .lcard").count(), aktiv("schuhe"), "alle Paar Schuhe");
  assert.equal(await page.locator('#lockerTabs [data-tab="hat"]').count(), 0, "keine Hüte");
  await click(page, '#lockerGrid [data-id="shoes:3"]');
  assert.equal((await S(page)).equip.shoes, "shoes:3");
  // Herstellen: Schuhe 2 (selten, 50 Splitter)
  await click(page, '#lockerGrid [data-id="shoes:2"]', 200);
  assert.equal((await S(page)).shards, 60, "erst fragen"); await page.waitForTimeout(400); await page.locator("#modalCard button", { hasText: "Herstellen" }).click(); await page.waitForTimeout(300);
  let s = await S(page);
  assert.ok(s.cos.includes("shoes:2")); assert.equal(s.shards, 10); assert.equal(s.equip.shoes, "shoes:2", "gleich getragen");
  // zu wenig Splitter
  await click(page, '#lockerGrid [data-id="shoes:10"]', 300);
  assert.match(await page.textContent("#toasts"), /Mit Münzen erst ab Level 10\..*400 Splitter/, "nennt die Level-Grenze");
  await page.locator("#lockerTabs").scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  assert.ok(await page.evaluate(() => document.querySelector("#toasts .toast").getBoundingClientRect().top > document.querySelector("#lockerTabs").getBoundingClientRect().bottom), "Meldung liegt nicht auf den Reitern");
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
  // Alle Figur-Emotes zeichnen (auch das der Meisterschaft)
  for (const id of ["emote:1", "emote:2", "emote:3", "emote:4", "emote:5", "emote:6", "emote:7", "emote:8", "emote:m-kalle"]) {
    await page.evaluate(e => { const p = window.__kd.st.p[0]; p.emo = e; p.emoT = 1.5; }, id);
    await page.waitForTimeout(120);
  }
  assert.deepEqual(errors, []);
});

// Echtes Tor von Spieler i mit dieser Torexplosion; own: Eigentor des anderen
const tor = (page, i, goalfx, o = {}) => page.evaluate(async ([side, id, opt]) => {
  const g = await import("/js/app/game.js"), R = await import("/js/ui/render/render.js"), M = await import("/js/ui/render/moments.js");
  g.beginMatch({ mode: "cpu", chars: ["kalle", "nala"], arena: "stadion", dur: 90, rules: opt.rules || {}, golden: false, diff: 1, names: ["Du", "Gegner"], labels: [null, null], cos: [{ goalfx: id }, { goalfx: id }] });
  const st = window.__kd.st; Object.assign(st, { ph: "play", pt: 0, bot: undefined, obs: [] });
  Object.assign(st.b, { x: side ? 150 : 1620, y: 520, vx: side ? -900 : 900, vy: 0, lt: opt.own ? 1 - side : side, ltk: "kick" });
  const warte = async (f, ms) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < ms) await new Promise(ok => { requestAnimationFrame(ok); }); return f(); };
  await warte(() => M.momentInfo().goal, 3000); const da = R.sceneInfo().map(s => s.fx), kauf = M.momentInfo().goal?.fx;
  if (opt.kurz) await new Promise(ok => { setTimeout(ok, opt.kurz); }); else { await warte(() => st.pt < 2.7, 20000); await new Promise(ok => { requestAnimationFrame(() => requestAnimationFrame(ok)); }); }
  if (opt.zurueck) { st.ph = "play"; Object.assign(st.b, { x: 880, y: 300, vx: 0, vy: 0 }); await new Promise(ok => { setTimeout(ok, 80); }); }
  const nach = R.sceneInfo().length; if (opt.ende) await warte(() => st.ph === "end", 6000);
  return { da, kauf, nach, ph: st.ph };
}, [i, goalfx, o]);

for (const [name, view] of [["volle Bewegung", { ...VIEW.desktop, reducedMotion: "no-preference" }], ["Weniger Bewegung, Handy, niedrig", VIEW.phone]]) test(`Torexplosionen: jede Zeichnung an beiden Toren, mit der Wiederholung vorbei (${name})`, async () => {
  const { page, errors } = await openPage(env, view, { save: { emoteTip: true, quality: view === VIEW.phone ? "low" : "high" } });
  const alle = await page.evaluate(async () => { const { GFX } = await import("/js/ui/render/goalfx.js"); window.__erste = GFX["67"]; return Object.keys(GFX); });
  for (const [k, fx] of alle.entries()) {
    // auch Zeichnungen, die (noch) nicht im Katalog stehen: an die Stelle der ersten gesetzt
    await page.evaluate(async n => { const { GFX } = await import("/js/ui/render/goalfx.js"); GFX["67"] = n === "67" ? window.__erste : GFX[n]; }, fx);
    for (const i of k % 2 ? [1, 0] : [0, 1]) { const r = await tor(page, i, "goalfx:1", i === k % 2 ? {} : { kurz: 500 }); assert.deepEqual(r.da, ["67"], fx); if (i === k % 2) assert.equal(r.nach, 0, fx + ": weg mit der Wiederholung"); }
  }
  assert.deepEqual(errors, []);
});

test("Torexplosion: unbekannte id, Eigentor, zurückgenommenes Tor, Abpfiff durch Tor", async () => {
  const { page, errors } = await openPage(env, { ...VIEW.desktop, reducedMotion: "no-preference" }, { save: { emoteTip: true } });
  for (const id of ["goalfx:999", "shoes:1", "x", null]) assert.deepEqual(await tor(page, 0, id, { kurz: 100 }), { da: [], kauf: false, nach: 0, ph: "goal" }, "normales Tor: " + id);
  assert.deepEqual(await page.evaluate(async () => (await import("/js/app/cosmetics.js")).cleanCos({ goalfx: "goalfx:999" }).goalfx), null);
  assert.equal(await page.evaluate(async () => (await import("/js/ui/screens/chests.js")).itemName("goalfx:999")), "Torexplosion");
  assert.deepEqual((await tor(page, 0, "goalfx:1", { own: true, kurz: 100 })).da, [], "Eigentor");
  const r = await tor(page, 1, "goalfx:7", { kurz: 200, zurueck: true }); assert.deepEqual(r.da, ["aura"]); assert.equal(r.nach, 0, "Tor zurückgenommen");
  assert.equal((await tor(page, 0, "goalfx:6", { rules: { win: 1 }, ende: true })).ph, "end");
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
  await page.evaluate(() => { const K = window.__kd; K.st.s = [2, 0]; K.st.stats[0].goals = 2; K.st.rules.win = 0; K.st.t = 0.2; });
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
  await click(page, "#shopGrid .sitem .buy2 .btn.yellow", 400); assert.ok(!(await S(page)).cos.includes(first), "erst fragen"); await click(page, "#modalOk", 400);
  assert.ok((await S(page)).cos.includes(first), "gekauft: " + first);
  assert.deepEqual(errors, []);
});

test("Schuh-Shop (ohne Server): alle immer da, Level-Sperre, kaufen trägt gleich, Tragen wechselt", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: { coins: 500, level: 4, cos: ["shoes:3"] } });
  await click(page, "#navShop", 400); await click(page, '#shopTabs [data-tab="shoes"]', 400);
  assert.equal(await page.locator("#shopGrid .sitem.shoe").count(), aktiv("schuhe"));
  assert.equal(await page.locator("#shopGrid canvas.shoeprev").count(), aktiv("schuhe"), "große Vorschau");
  assert.match(await page.textContent('#shopGrid [data-id="shoes:6"]'), /ab Level 5/);
  assert.match(await page.textContent('#shopGrid [data-id="shoes:10"]'), /ab Level 10/);
  assert.equal(await page.locator('#shopGrid [data-id="shoes:1"] .btn.pink').count(), 0, "ohne Server keine Juwelen");
  await click(page, '#shopGrid [data-id="shoes:2"] .buy2 .btn.yellow', 400); await click(page, "#modalOk", 400);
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

test("Kosmetik-Shop: Torexplosion ist gekauft gleich getragen, ein Emote bekommt in der Ausrüstung seinen Platz", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { save: { coins: 9000, level: 12, cos: ["goalfx:1"] } });
  await page.clock.setFixedTime(new Date("2026-11-11T12:00:00Z"));   // Woche mit Torexplosion und Emote im Angebot
  await click(page, "#navShop", 400); await click(page, '#shopTabs [data-tab="cos"]', 400);
  const ids = await page.locator("#shopGrid [data-id]").evaluateAll(l => l.map(e => e.dataset.id)), fx = ids.find(x => x.startsWith("goalfx:") && x !== "goalfx:1"), emo = ids.find(x => x.startsWith("emo"));
  const karte = id => `#shopGrid [data-id="${id}"]`, kauf = async id => { await click(page, karte(id) + " .btn.yellow", 400); await click(page, "#modalOk", 400); };
  await kauf(fx); assert.equal((await S(page)).equip.goalfx, fx, "gleich getragen"); assert.match(await page.textContent(karte(fx)), /Getragen/);
  await kauf(emo); assert.ok(!((await S(page)).equip.emotes || []).includes(emo), "kein Platz ungefragt belegt"); assert.match(await page.textContent(karte(emo)), /Tragen/);
  await click(page, karte(emo) + " .btn.green", 300); assert.equal(await page.getAttribute("#lockerTabs .on", "data-tab"), "emotes");
  assert.equal((await S(page)).equip.emotes[0], emo, "liegt gleich auf dem ersten freien Platz"); assert.equal(await page.locator("#lockerSlots .eslot:nth-child(1).on").count(), 1, "Platz hervorgehoben"); assert.match(await page.textContent(`#lockerGrid [data-id="${emo}"]`), /Getragen/);
  assert.ok(await page.evaluate(id => { const [r, g] = [`#lockerGrid [data-id="${id}"]`, "#lockerGrid"].map(q => document.querySelector(q).getBoundingClientRect()); return r.top >= g.top - 1 && r.bottom <= g.bottom + 1; }, emo), "Karte im Bild");
  await click(page, "#lockerSlots .eslot:nth-child(3)"); await click(page, `#lockerGrid [data-id="${emo}"]`); assert.equal((await S(page)).equip.emotes[2], emo, "anderer Platz"); assert.equal(await page.locator("#lockerSlots .eslot:nth-child(1) .stdemo").count(), 1, "getauscht mit dem Gesicht");
  await click(page, "#scr-locker [data-back]", 400); assert.match(await page.textContent(karte(emo)), /Getragen/); assert.deepEqual(errors, []);
});

test("Figur-Emotes: jede Karte zeigt die Figur, keine sieht aus wie eine andere", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop);
  const r = await page.evaluate(async () => {
    const { COSMETICS } = await import("/js/content/cosmetics.js"), { cosIcon } = await import("/js/ui/screens/chests.js"), l = COSMETICS.filter(c => c.kind === "emote").map(c => [c.id, cosIcon(c.id, 64).querySelector("canvas")?.toDataURL()]);
    return { n: l.length, ohne: l.filter(x => !x[1]).map(x => x[0]), bilder: new Set(l.map(x => x[1])).size };
  });
  assert.deepEqual([r.ohne, r.bilder], [[], r.n]); assert.ok(r.n >= 8); assert.deepEqual(errors, []);
});

test("Emote-Leiste im Spiel: Figur-Emotes zeigen dieselbe Figur wie ihre Karte, gezeichnet nur zum Anpfiff", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { save: { cos: ["emote:7", "emoji:3", "emote:m-kalle"], equip: { emotes: ["emote:7", "emoji:3", "emote:m-kalle", null] } } });
  const r = await page.evaluate(async () => {
    const g = await import("/js/app/game.js"), { emoteCanvas } = await import("/js/ui/render/art.js"), { cosById } = await import("/js/content/cosmetics.js");
    g.beginMatch({ mode: "cpu", chars: ["yuki", "nala"], arena: "stadion", dur: 90, rules: {}, golden: false, diff: 1, names: ["Du", "Gegner"], labels: [null, null] });
    const cv = [...document.querySelectorAll("#emoteBar button canvas")], url = () => cv.map(c => c.toDataURL()), soll = id => { const c = document.createElement("canvas"); c.width = c.height = cv[0].width; c.getContext("2d").drawImage(emoteCanvas(cosById(id), 64, "yuki"), 0, 0, c.width, c.height); return c.toDataURL(); };
    const a = url(); let neu = 0; for (const c of cv) { const x = c.getContext("2d"), f = x.drawImage; x.drawImage = function (...v) { neu++; return f.apply(this, v); }; }
    for (let i = 0; i < 10; i++) await new Promise(ok => { requestAnimationFrame(ok); });
    return { mog: a[0] === soll("emote:7"), meister: a[2] === soll("emote:m-kalle"), n: new Set(a).size, neu };
  });
  assert.deepEqual(r, { mog: true, meister: true, n: 4, neu: 0 }); assert.deepEqual(errors, []);
});

test("Startseite: getragener Rahmen am Profilbild, die Kopfleiste verschiebt sich nicht", async () => {
  for (const view of [{ ...VIEW.phone, viewport: { width: 568, height: 320 } }, VIEW.portrait, VIEW.desktop]) {
    const { page, errors } = await openPage(env, view, { save: { name: "Jo", cos: ["frame:medal-gold"] } });
    const lage = () => page.evaluate(() => [...document.querySelectorAll(".hud-top > *, #pfAv, #pfName, #lvlNum")].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); }));
    const bild = () => page.evaluate(() => { const c = document.querySelector("#pfAv canvas"), r = c.getBoundingClientRect(); return { gross: Math.round(r.width), links: r.left >= 0, url: c.toDataURL() }; });
    const vor = await lage(), ohne = await bild();
    await page.evaluate(async () => { (await import("/js/app/cosmetics.js")).equip("frame:medal-gold"); const N = await import("/js/ui/nav.js"); N.showScreen("shop"); N.showScreen("home", true); });
    const mit = await bild(); assert.deepEqual(await lage(), vor); assert.notEqual(mit.url, ohne.url); assert.ok(mit.gross > ohne.gross && mit.links, "Rahmen hat Platz: " + mit.gross);
    assert.deepEqual(errors, []);
  }
});

const asking = page => page.evaluate(() => !document.getElementById("modal").hidden && document.getElementById("modalCard").classList.contains("askcost"));

test("Shop: jeder Reiter fragt vor dem Kauf; Doppelklick kauft nicht, Escape bricht ab, die Tastatur kauft einmal", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: { coins: 30000, level: 10 } });
  await click(page, "#navShop", 400);
  const buyable = "#shopGrid .btn.yellow:not(:disabled)";
  for (const tab of ["chars", "balls", "arenas", "shoes", "cos"]) {
    await click(page, `#shopTabs [data-tab="${tab}"]`, 300);
    const { coins } = await S(page), btn = page.locator(buyable).first(), price = +(await btn.innerText());
    await btn.dblclick();
    assert.ok(await asking(page), tab + ": Frage bleibt nach dem Doppelklick stehen"); assert.equal((await S(page)).coins, coins, tab + ": noch nichts bezahlt");
    assert.equal(await page.locator(".askprev > *").count(), 1, tab + ": Vorschau");
    assert.match(await page.innerText("#modalOk"), new RegExp("Kaufen ·\\s*" + price)); assert.match(await page.innerText("#modalCancel"), /Abbrechen/);
    await page.keyboard.press("Escape"); assert.equal(await asking(page), false); assert.equal((await S(page)).coins, coins, tab + ": Escape kauft nicht");
    await btn.focus(); await page.keyboard.press("Enter"); await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.id), "modalOk"); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
    assert.equal((await S(page)).coins, coins - price, tab + ": einmal bezahlt"); assert.equal(await asking(page), false);
  }
  assert.deepEqual(errors, []);
});

test("Shop: Tagesangebot am Handy, Doppeltipp auf „Kaufen“ zahlt einmal; Controller kann abbrechen und kaufen", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { save: { coins: 30000, level: 10 } });
  await click(page, "#navShop", 400);
  const tap = async (sel, n = 1) => { const b = await page.locator(sel).first().boundingBox(); for (let i = 0; i < n; i++) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const { coins } = await S(page), price = +(await page.innerText("#dealBox .btn.yellow"));
  await tap("#dealBox .btn.yellow", 2); assert.ok(await asking(page)); await page.waitForTimeout(450);
  await page.touchscreen.tap(8, 180); assert.equal(await asking(page), false, "daneben getippt"); assert.equal((await S(page)).coins, coins);
  await tap("#dealBox .btn.yellow"); await page.waitForTimeout(450); await tap("#modalOk", 2); await page.waitForTimeout(400);
  assert.equal((await S(page)).coins, coins - price);
  if (await page.locator("#modal").isVisible()) await click(page, "#modalOk");
  await click(page, '#shopTabs [data-tab="shoes"]', 300);
  const pad = (...b) => page.evaluate(async l => { const { onPad } = await import("/js/ui/controls.js"); l.forEach(x => onPad(x)); }, b);
  const buyBtn = () => page.locator("#shopGrid .btn.yellow:not(:disabled)").first(), shoe = +(await buyBtn().innerText()), had = (await S(page)).coins;
  await buyBtn().focus(); await pad(0); assert.ok(await asking(page)); await pad(1); assert.equal(await asking(page), false, "B bricht ab");
  await pad(0); await page.focus("#modalOk"); await pad(13, 0); assert.equal(await asking(page), false, "„Abbrechen“ mit A"); assert.equal((await S(page)).coins, had);
  await pad(0, 0); await page.waitForTimeout(300); assert.equal((await S(page)).coins, had - shoe);
  assert.deepEqual(errors, []);
});

test("Ausrüstung, Bälle: auswählen, kaufen mit Rückfrage, Grund bei Gesperrtem; Shop zeigt dasselbe, Neuladen behält es", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { save: { coins: 700, level: 4, balls: ["klassik", "beach"] } });
  const show = scr => page.evaluate(async s => (await import("/js/ui/nav.js")).showScreen(s), scr), ball = id => `#lockerGrid [data-id="ball:${id}"]`;
  await show("locker"); await click(page, '#lockerTabs [data-tab="balls"]');
  assert.equal(await page.locator("#lockerGrid .lcard").count(), aktiv("baelle")); assert.match(await page.innerText(ball("klassik")), /Ausgewählt/); assert.match(await page.innerText(ball("beach")), /Auswählen/);
  await click(page, ball("beach")); assert.equal((await S(page)).ball, "beach"); assert.match(await page.innerText(ball("beach")), /Ausgewählt/); assert.equal(await page.locator("#lockerGrid .lcard.on").count(), 1);
  assert.match(await page.textContent("#lockerTitle"), new RegExp((await page.locator(ball("beach") + " b").innerText()).trim()), "Name unter der Vorschau");
  // zu niedriges Level
  await click(page, ball("planet")); assert.match(await page.textContent("#toasts"), /ab Level 5/); assert.equal(await asking(page), false);
  // kaufen: erst abbrechen, dann mit der Tastatur; der Fokus bleibt auf der Karte
  await click(page, ball("retro"), 400); assert.ok(await asking(page)); await page.click("#modalCancel"); assert.equal((await S(page)).coins, 700);
  await page.focus(ball("retro")); await page.keyboard.press("Enter"); await page.keyboard.press("Tab"); await page.keyboard.press("Enter"); await page.waitForTimeout(200);
  let s = await S(page); assert.deepEqual([s.coins, s.ball, s.balls.includes("retro")], [200, "retro", true]);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.id), "ball:retro");
  await click(page, ball("neon")); assert.match(await page.textContent("#toasts"), /Dafür brauchst du 500 Münzen/); assert.equal(await asking(page), false);
  await page.reload(); await page.waitForSelector("#loading.done", { state: "attached" }); await page.waitForTimeout(300);
  await show("shop"); await click(page, '#shopTabs [data-tab="balls"]');
  assert.equal(await page.locator("#shopGrid .sitem.eq").count(), 1); const own = page.locator("#shopGrid .sitem", { has: page.locator(".btn.green") }); assert.equal(await own.count(), 2, "zwei weitere eigene");
  await own.first().locator(".btn.green").click(); assert.equal((await S(page)).ball, "klassik", "im Shop gewählt");
  await show("locker"); await click(page, '#lockerTabs [data-tab="balls"]'); assert.match(await page.innerText(ball("klassik")), /Ausgewählt/); assert.match(await page.innerText(ball("retro")), /Auswählen/);
  s = await S(page); assert.equal(s.coins, 200); assert.deepEqual(errors, []);
});

test("Ausrüstung: Reiter mit dem Controller wechseln", async () => {
  const { page, errors } = await openPage(env, VIEW.phone);
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("locker")); await page.focus('#lockerTabs [data-tab="shoes"]');
  const on = [];
  for (let n = 0; n < 5; n++) { await page.evaluate(async () => { const { onPad } = await import("/js/ui/controls.js"); onPad(15); onPad(0); }); on.push(await page.getAttribute("#lockerTabs .on", "data-tab")); }
  assert.deepEqual(on, ["balls", "goalfx", "emotes", "title", "frame"]); assert.deepEqual(errors, []);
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

test("Torexplosion je Kopf: für alle oder nur für einen, Vorschau läuft, gilt im Spiel für den gespielten Kopf", async () => {
  for (const view of [VIEW.desktop, { ...VIEW.phone, viewport: { width: 568, height: 320 } }]) {
    const { page, errors } = await openPage(env, { ...view, reducedMotion: "no-preference" }, { save: { cos: ["goalfx:1", "goalfx:14"], chars: ["kalle", "yuki", "bolt"], equip: { goalfx: "goalfx:1" } } });
    await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("locker")); await click(page, '#lockerTabs [data-tab="goalfx"]', 300);
    assert.equal(await page.locator("#lockerScope button.on").textContent(), "Für alle Köpfe"); assert.equal(await page.locator("#lockerOwn").isVisible(), false);
    // Vorschau bewegt sich
    const bild = () => page.evaluate(() => document.querySelector("#lockerPreview canvas").toDataURL()); const a = await bild(); await page.waitForTimeout(250); assert.notEqual(await bild(), a);
    await click(page, '#lockerTabs [data-tab="shoes"]'); await click(page, '#lockerTabs [data-tab="goalfx"]', 200); const wieder = await bild(); await page.waitForTimeout(250); assert.notEqual(await bild(), wieder, "läuft nach dem Zurückkommen weiter");
    // nur für Kalle, dann für Yuki über die Kopf-Auswahl
    await click(page, "#lockerScope button:nth-child(2)"); assert.equal(await page.getAttribute("#lockerGrid .lcard.on", "data-id"), "same");
    await click(page, '#lockerGrid [data-id="goalfx:14"]'); assert.match(await page.textContent("#lockerTitle"), /Drache/);
    await page.click("#btnLockerHead"); await page.click('.fxheads [data-head="yuki"]'); await page.waitForTimeout(250);
    assert.equal(await page.locator("#lockerScope button.on").textContent(), "Nur für Yuki"); await click(page, '#lockerGrid [data-id="goalfx:none"]');
    assert.deepEqual(await page.locator("#lockerOwn button").evaluateAll(l => l.map(b => b.dataset.head)), ["kalle", "yuki"]);
    let e = (await S(page)).equip; assert.deepEqual([e.goalfx, e.heads], ["goalfx:1", { kalle: { goalfx: "goalfx:14" }, yuki: { goalfx: "goalfx:none" } }]); assert.equal((await S(page)).char, "kalle", "gespielter Kopf bleibt");
    // aus der Kopf-Auswahl: der angetippte Kopf ist angeboten, auch ohne „Auswählen“
    await click(page, "#scr-locker [data-back]"); await click(page, "#navHeads", 300); await click(page, '#charGrid [data-id="bolt"]'); await click(page, "#btnSelLocker", 300);
    assert.equal(await page.textContent("#lockerScope button:nth-child(2)"), "Nur für Bolt"); assert.equal(await page.locator("#lockerScope button.on").textContent(), "Für alle Köpfe");
    // Kopf-Auswahl behält ihren Zweck, auch wenn man in der Ausrüstung den Kopf gewechselt hat
    await page.click("#btnLockerHead"); await page.click('.fxheads [data-head="yuki"]'); await page.waitForTimeout(200); await click(page, "#scr-locker [data-back]", 300); await click(page, "#btnSelOk", 300);
    assert.deepEqual([(await S(page)).char, await page.evaluate(() => window.__kd.screen)], ["bolt", "home"]); await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("locker")); await page.waitForTimeout(200);
    await click(page, '#lockerOwn [data-head="yuki"]');
    // wieder wie alle
    await click(page, '#lockerGrid [data-id="same"]'); await click(page, "#lockerScope button:nth-child(1)"); await click(page, '#lockerGrid [data-id="goalfx:random"]');
    e = (await S(page)).equip; assert.deepEqual([e.goalfx, e.heads], ["goalfx:random", { kalle: { goalfx: "goalfx:14" } }]);
    const cfg = head => page.evaluate(async h => { const g = await import("/js/app/game.js"); g.beginMatch({ mode: "local", chars: [h, "bolt"], arena: "stadion", dur: 90, rules: {}, names: ["", ""], labels: [null, null] }); return window.__kd.cfg.cos; }, head);
    assert.equal((await cfg("kalle"))[0].goalfx, "goalfx:14"); const z = await cfg("bolt"); assert.deepEqual([...z[0].goalfxs].sort(), ["goalfx:1", "goalfx:14"]); assert.deepEqual(z[1], {}, "Spieler 2 und Computer ohne");
    assert.deepEqual(errors, []);
  }
});

test("Gesperrte Torexplosion antippen: Szene und Name auf der Bühne, der Hinweis bleibt, gewählt wird nichts", async () => {
  for (const view of [{ ...VIEW.phone, viewport: { width: 568, height: 320 } }, VIEW.portrait]) {
    const { page, errors } = await openPage(env, view, { save: { coins: 0, cos: ["goalfx:1"], equip: { goalfx: "goalfx:1" } } });   // ohne Münzen: sonst fragt eine aus dem Wochenangebot nach dem Kauf
    await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("locker")); await click(page, '#lockerTabs [data-tab="goalfx"]', 300);
    const bild = () => page.evaluate(() => document.querySelector("#lockerPreview canvas").toDataURL()), titel = () => page.textContent("#lockerTitle"), name = await titel(), bilder = new Set([await bild()]);
    for (const id of ["goalfx:14", "goalfx:9"]) {
      await click(page, `#lockerGrid [data-id="${id}"]`, 200); bilder.add(await bild());
      assert.equal(await titel(), await page.textContent(`#lockerGrid [data-id="${id}"] > b`)); assert.match(await page.textContent("#toasts .toast:last-child"), /Splitter/);
      assert.ok(await page.evaluate(() => document.querySelector("#toasts .toast").getBoundingClientRect().top >= document.getElementById("lockerTitle").getBoundingClientRect().bottom), "Hinweis lässt den Namen frei");
    }
    assert.equal(bilder.size, 3, "jede zeigt ihr eigenes Bild"); assert.equal((await S(page)).equip.goalfx, "goalfx:1"); assert.equal(await page.getAttribute("#lockerGrid .lcard.on", "data-id"), "goalfx:1");
    await click(page, '#lockerTabs [data-tab="shoes"]'); await click(page, '#lockerTabs [data-tab="goalfx"]', 200); assert.equal(await titel(), name, "wieder die gewählte");
    assert.deepEqual(errors, []);
  }
});

test("Ausrüstung: nur die Karten scrollen, nach dem Antippen bleibt die Stelle, ein anderer Reiter beginnt oben; Münzen und Splitter oben", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { save: { coins: 700, shards: 1230 } });
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("locker")); await click(page, '#lockerTabs [data-tab="balls"]');
  assert.match(await page.innerText("#scr-locker .bar"), /1\.230\s*Splitter\s*700/);
  const oben = () => page.evaluate(() => document.getElementById("lockerGrid").scrollTop);
  await page.locator("#lockerGrid .lcard").last().scrollIntoViewIfNeeded(); const y = await oben(); assert.ok(y > 100, "gescrollt: " + y);
  await page.locator("#lockerGrid .lcard").last().click(); assert.equal(await oben(), y);
  await click(page, '#lockerTabs [data-tab="emotes"]'); assert.equal(await oben(), 0); assert.deepEqual(errors, []);
});

test("Vorschau der Torexplosion: eigener Ausschnitt einer Szene, danach wieder genau das übliche Bild", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop);
  const r = await page.evaluate(async () => {
    const { goalPreview } = await import("/js/ui/render/goalfx-preview.js"), { GFX } = await import("/js/ui/render/goalfx.js");
    const bild = async (p, id) => { p.zeige([id], "kalle", null); document.body.append(p.cv); for (let i = 0; i < 4; i++) await new Promise(ok => { requestAnimationFrame(ok); }); return p.cv.toDataURL(); };
    const p = goalPreview(260, 168), sonst = await bild(p, "goalfx:14"), ohne = await bild(p, "goalfx:9"); GFX.ente.vorschau = [340, 1400];
    const q = goalPreview(260, 168), mit = await bild(q, "goalfx:9"), wieder = await bild(q, "goalfx:14"); p.cv.remove(); q.cv.remove();
    return { ente: (await import("/js/content/cosmetics.js")).cosById("goalfx:9").fx, anders: mit !== ohne, gleich: wieder === sonst };
  });
  assert.deepEqual(r, { ente: "ente", anders: true, gleich: true }); assert.deepEqual(errors, []);
});

test("Jedes Tor eine andere: zweites Tor zeigt eine andere als das erste", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: { emoteTip: true, cos: ["goalfx:1", "goalfx:3"], equip: { goalfx: "goalfx:random" } } });
  const da = await page.evaluate(async () => {
    const g = await import("/js/app/game.js"), E = await import("/js/app/effects.js"), R = await import("/js/ui/render/render.js"), aus = [];
    g.beginMatch({ mode: "cpu", chars: ["kalle", "nala"], arena: "stadion", dur: 90, rules: {}, golden: false, diff: 1, names: ["Du", "Gegner"], labels: [null, null] });
    for (let n = 1; n <= 3; n++) { const st = window.__kd.st; st.ph = "goal"; st.pt = 3.7; st.slow = 0.9; E.onGoal({ i: 0, y: 500, kind: "kick", s: [n, 0] }); aus.push(R.sceneInfo().at(-1).fx); }
    return aus;
  });
  assert.notEqual(da[0], da[1]); assert.equal(da[0], da[2]); assert.deepEqual([...new Set(da)].sort(), ["67", "peak"]);
  assert.deepEqual(errors, []);
});
