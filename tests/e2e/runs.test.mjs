// Läufe und Wertung: Endlos-Rekord, Cup-Bonus, Tag der Tages-Challenge, Verlassen kurz nach dem Abpfiff, Einführung
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, click, quickMatch, VIEW, SAVE_KEY, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

// Erfolge schon geholt und hohes Level mit viel Luft: sonst mischen sich deren Münzen und Kisten dazwischen
const SAVE = { level: 5, ach: Object.fromEntries(["firstwin", "hattrick", "cleansheet", "cup", "legend", "collector", "supergoal", "lastsec", "longshot", "comeback"].map(k => [k, 1])) };
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), SAVE_KEY);
/** Spiel mit diesem Stand abpfeifen */
const whistle = async (page, a, b) => {
  await page.evaluate(([x, y]) => { const st = window.__kd.st; st.bot = undefined; st.s[0] = x; st.s[1] = y; st.ph = "goal"; st.gold = true; st.pt = 0.05; }, [a, b]);
  await page.waitForFunction(() => window.__kd.st.ph === "end");
};
const finish = async (page, a, b) => { await whistle(page, a, b); await page.waitForFunction(() => window.__kd.screen === "end"); };
const open = async (page, mode) => { await click(page, "#modeCard", 200); await click(page, `#modeGrid [data-mode=${mode}]`, 250); await click(page, "#btnPlay", 400); };
/** Nachgebauter Server: merkt sich nur die Spielmeldungen */
const fakeServer = page => page.evaluate(async () => {
  window.__sent = [];
  const no = () => Promise.resolve(null);
  (await import("/js/app/services.js")).provide({ server: new Proxy({}, { get: (_, k) => (k === "reportMatch" ? r => { window.__sent.push(r); return no(); } : k === "pending" ? () => 0 : no) }) });
});
/** Uhr der Seite verstellen */
const setDate = (page, iso) => page.evaluate(v => {
  const O = window.__OD || (window.__OD = Date), off = new O(v).getTime() - O.now();
  window.Date = class extends O { constructor(...a) { if (a.length) super(...a); else super(O.now() + off); } static now() { return O.now() + off; } };
}, iso);

test("Endlos: jeder Sieg zählt als Rekord, auch wenn man danach aufhört", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: SAVE });
  await fakeServer(page);
  await open(page, "endless");
  for (let k = 0; k < 2; k++) { await click(page, "#btnRunNext", 300); await finish(page, 3, 0); await click(page, "#btnEndAgain", 400); }
  await page.click("#scr-run [data-back]"); await page.waitForTimeout(200);
  assert.equal((await saved(page)).endlessBest, 2);
  await open(page, "endless");
  assert.match(await page.locator("#bracket .round").first().innerText(), /0[\s\S]*Rekord: 2/i, "neuer Lauf, Rekord bleibt");
  await click(page, "#btnRunNext", 300); await finish(page, 0, 3);
  assert.deepEqual((await page.evaluate(() => window.__sent)).map(r => [r.won, r.run]), [[true, 0], [true, 1], [false, 0]], "Server erfährt die Stelle im Lauf");
  await page.waitForTimeout(1200);
  assert.doesNotMatch(await page.locator("#endRewards").innerText(), /Rekord/i, "kein neuer Rekord");
  assert.deepEqual(errors, []);
});

test("Endlos: neuer Rekord wird am Ende des Laufs gemeldet", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: { ...SAVE, endlessBest: 0 } });
  await open(page, "endless");
  await click(page, "#btnRunNext", 300); await finish(page, 3, 0); await click(page, "#btnEndAgain", 400);
  await click(page, "#btnRunNext", 300); await finish(page, 0, 3);
  assert.match(await page.locator("#endRewards").innerText(), /Rekord/i);
  assert.deepEqual(errors, []);
});

const trophy = page => page.locator("#bracket .trophy").innerText();
const cupLineShown = async page => /\+300\s*Pokal/.test(await page.locator("#endRewards").innerText());
/** Ganzen Cup gewinnen, endet auf dem Endbildschirm des Finales */
const winCup = async page => { for (let k = 0; k < 3; k++) { await click(page, "#btnRunNext", 300); await finish(page, 3, 1); if (k < 2) await click(page, "#btnEndAgain", 400); } };

test("Erster Cup-Sieg des Tages zahlt die angezeigten 300 Münzen, der zweite nicht mehr", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: SAVE });
  await open(page, "cup");
  assert.match(await page.locator("#bracket .trophy").innerText(), /\+300/);
  for (let k = 0; k < 3; k++) {
    const c0 = (await saved(page)).coins;
    await click(page, "#btnRunNext", 300); await finish(page, 3, 1);
    const lines = await page.locator("#endRewards .rw-line b").allInnerTexts(), sum = lines.reduce((n, x) => n + Number(x.replace("+", "")), 0);
    assert.equal(lines.includes("+300"), k === 2, `Runde ${k + 1}: ${lines}`);
    assert.equal((await saved(page)).coins - c0, sum, "gutgeschrieben wie angezeigt, mit Aufgaben");
    if (k < 2) await click(page, "#btnEndAgain", 400);
  }
  assert.ok(await cupLineShown(page));
  await click(page, "#btnEndAgain", 400); if (await page.locator("#modal").isVisible()) await click(page, "#modalOk");
  assert.doesNotMatch(await trophy(page), /300/, "heute geholt");
  await click(page, "#btnRunNext", 400);
  assert.equal(await page.locator("#mcSub").innerText(), "Pokal", "Startseite ohne +300");
  await open(page, "cup"); assert.doesNotMatch(await trophy(page), /300/);
  await winCup(page);
  assert.equal(await cupLineShown(page), false, "zweiter Cup am selben Tag");
  await click(page, "#btnEndMenu", 400);
  if (await page.locator("#scr-run").isVisible()) await page.click("#scr-run [data-back]");
  await setDate(page, new Date(Date.now() + 864e5).toISOString());
  await open(page, "cup"); assert.match(await trophy(page), /\+300/, "am nächsten Tag wieder");
  assert.deepEqual(errors, []);
});

test("Cup mit Server: „+300“ nur, solange der Server den Bonus zahlt", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: { ...SAVE, serverSynced: true } });
  const day = new Date().toISOString().slice(0, 10);
  // Antwort auf jede Meldung: window.__res (null = Netz weg)
  await page.evaluate(async () => {
    window.__res = { cupBonus: 0, state: {} };
    const server = { reportMatch: () => (window.__res ? Promise.resolve(window.__res) : Promise.reject(new Error("offline"))), pending: () => 0, state: () => new Promise(() => {}), submitScore: () => Promise.resolve() };
    (await import("/js/app/services.js")).provide({ server });
  });
  const state = st => page.evaluate(async x => (await import("/js/app/account.js")).applyState(x), st);
  await open(page, "cup");
  assert.doesNotMatch(await trophy(page), /300/, "noch kein Server-Stand");
  await state({ coins: 500 }); assert.doesNotMatch(await trophy(page), /300/, "Server kennt den Bonus nicht");
  await state({ cupClosed: null }); assert.match(await trophy(page), /\+300/, "offen");
  await state({ cupClosed: day }); assert.doesNotMatch(await trophy(page), /300/, "geholt oder Tagesgrenze erreicht");
  await winCup(page);
  assert.equal(await cupLineShown(page), false, "geschlossen: keine 300 in der Endabrechnung");

  // Offen: die Zeile kommt sofort. Der Server zahlt (Zeile bleibt einmal) oder zahlt nicht (Zeile verschwindet)
  for (const cupBonus of [300, 0]) {
    await click(page, "#btnEndMenu", 400); if (await page.locator("#scr-run").isVisible()) await page.click("#scr-run [data-back]");
    await state({ cupClosed: null }); await open(page, "cup");
    await page.evaluate(() => { window.__res = { cupBonus: 0, state: {} }; });
    for (let k = 0; k < 2; k++) { await click(page, "#btnRunNext", 300); await finish(page, 3, 1); await click(page, "#btnEndAgain", 400); }
    await click(page, "#btnRunNext", 300);
    await page.evaluate(() => { window.__res = new Promise(r => { window.__go = r; }); });
    await finish(page, 3, 1);
    assert.ok(await cupLineShown(page), "sofort angezeigt");
    await page.evaluate(n => window.__go({ cupBonus: n, state: {} }), cupBonus); await page.waitForTimeout(100);
    assert.equal(await page.locator("#endRewards [data-cup]").count(), cupBonus ? 1 : 0, "Server zahlt " + cupBonus);
  }

  // Netz weg: nichts versprechen; zahlt der Server doch, erscheint die Zeile
  await click(page, "#btnEndMenu", 400); if (await page.locator("#scr-run").isVisible()) await page.click("#scr-run [data-back]");
  await open(page, "cup"); assert.match(await trophy(page), /\+300/);
  await page.evaluate(() => { window.__res = null; });
  for (let k = 0; k < 2; k++) { await click(page, "#btnRunNext", 300); await finish(page, 3, 1); await click(page, "#btnEndAgain", 400); }
  assert.doesNotMatch(await trophy(page), /300/, "offline");
  await click(page, "#btnRunNext", 300);
  await page.evaluate(() => { window.__res = new Promise(r => { window.__go = r; }); });
  await finish(page, 3, 1); assert.equal(await cupLineShown(page), false);
  await page.evaluate(() => window.__go({ cupBonus: 300, state: {} })); await page.waitForTimeout(100);
  assert.ok(await cupLineShown(page), "nachgetragen");
  assert.deepEqual(errors, []);
});

test("Tages-Challenge über Mitternacht zählt für den Tag, an dem sie begann", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: SAVE });
  await fakeServer(page);
  await setDate(page, "2026-12-20T23:59:30Z");
  await open(page, "daily"); await click(page, "#modalOk", 300);
  await setDate(page, "2026-12-21T00:00:30Z");
  await finish(page, 3, 0);
  assert.equal((await saved(page)).chDone, "2026-12-20");
  assert.equal((await page.evaluate(() => window.__sent[0])).day, "2026-12-20", "Server erfährt den Starttag");
  assert.equal(await page.evaluate(async () => (await import("/js/app/profile.js")).challenge().done), false, "die neue Challenge ist noch offen");
  assert.deepEqual(errors, []);
});

test("Kurz nach dem Abpfiff beendet oder neu gestartet: das Spiel zählt", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: SAVE });
  const leave = async btn => { await whistle(page, 3, 0); await page.evaluate(id => { document.getElementById("btnPause").click(); document.getElementById(id).click(); }, btn); await page.waitForTimeout(1200); };
  await quickMatch(page);
  await leave("btnRestart");
  assert.deepEqual([(await saved(page)).stats.games, (await saved(page)).stats.wins], [1, 1], "Neu starten");
  assert.equal(await page.evaluate(() => window.__kd.screen), null, "neues Spiel läuft");
  await leave("btnQuit");
  assert.deepEqual([(await saved(page)).stats.games, (await saved(page)).stats.wins], [2, 2], "Beenden");
  assert.equal(await page.evaluate(() => window.__kd.screen), "home");
  await open(page, "cup"); await click(page, "#btnRunNext", 300);
  await whistle(page, 3, 0); await page.evaluate(() => { for (const id of ["btnPause", "btnQuit", "modalCancel"]) document.getElementById(id).click(); }); await page.waitForTimeout(1200);
  assert.equal((await saved(page)).stats.games, 3, "Cup verlassen");
  assert.deepEqual(await page.evaluate(() => [window.__kd.screen, window.__kd.run.round, window.__kd.run.done]), ["run", 1, true], "Runde gewonnen, Cup beendet");
  assert.deepEqual(errors, []);
});

test("Cup aufgeben fragt nach und sagt, dass man ausscheidet; Endlos fragt nicht", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: SAVE });
  const at = () => page.evaluate(() => [window.__kd.screen, !!window.__kd.run?.done, !document.getElementById("modal").hidden]);
  await open(page, "cup"); await click(page, "#btnRunNext", 300);
  await page.click("#btnPause"); await page.locator("#btnQuit").dblclick();
  assert.deepEqual(await at(), ["pause", false, true], "Doppelklick gibt nicht auf"); assert.match(await page.innerText("#modalCard"), /Cup aufgeben\?[^]*scheidest du aus/i);
  await page.keyboard.press("Escape"); assert.deepEqual(await at(), ["pause", false, false], "zurück in der Pause");
  await page.click("#btnQuit"); await page.waitForTimeout(400); await page.click("#modalOk"); assert.deepEqual(await at(), [null, false, false], "weiterspielen");
  await page.click("#btnPause"); await page.click("#btnQuit");
  await page.evaluate(async () => { const { onPad } = await import("/js/ui/controls.js"); document.getElementById("modalOk").focus(); onPad(13); onPad(0); });
  assert.deepEqual(await at(), ["run", true, false], "ausgeschieden");
  await page.click("#scr-run [data-back]"); await page.waitForTimeout(200);
  await open(page, "endless"); await click(page, "#btnRunNext", 300); await page.click("#btnPause"); await page.click("#btnQuit");
  assert.deepEqual(await at(), ["run", true, false], "Endlos wie bisher");
  assert.deepEqual(errors, []);
});
