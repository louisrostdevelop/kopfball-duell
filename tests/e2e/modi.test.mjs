// Spielmodi im Browser (js/inhalte/modi): Auswahl in Einstellung, Training und Karriere, Karte vor dem Anpfiff, Minispiel bis zum
// Rekord, mit Freunden Regelsatz und Serie „Bis 5 Siege“ über Neuladen, Gastwechsel und manipulierte Nachrichten hinweg.
// Genommen wird der erste Modus jeder Art; gibt es von einer Art keinen, entfällt ihr Test.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { start, openPage, closeAll, click, pickMode, VIEW } from "./lib.mjs";
import { jeder } from "../../js/content/bestand.js";
import { CAREER } from "../../js/content/career.js";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const erster = typ => jeder("modi").find(m => m.typ === typ), [REGELN, MINI, BOSS, SERIE] = ["regeln", "mini", "boss", "serie"].map(erster);
const ohne = m => (m ? false : "kein Modus dieser Art"), ALLE = "?inhalte=alle";
const kd = (p, f, x) => p.evaluate(f, x);
const bis = (p, f, x, ms = 25000) => p.waitForFunction(f, x, { timeout: ms });
const einstellung = async (page, mode) => { await click(page, "#modeCard"); await pickMode(page, mode); await click(page, "#btnPlay", 400); };
/** Was liegt in der Mitte eines Knopfs ganz oben? */
const frei = (page, sel) => kd(page, s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), o = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e.contains(o); }, sel);
const auftritt = page => kd(page, () => !!window.__kd.auftritt);

test("Normale Seite: nur freigegebene Modi, sonst bleibt alles, wie es war", { skip: jeder("modi").some(m => m.status === "aktiv") && "Modi sind freigegeben" }, async () => {
  const { page, errors } = await openPage(env, VIEW.phone);
  for (const mode of ["quick", "train"]) {
    await einstellung(page, mode);
    assert.ok(await page.locator("#arenaList").isVisible()); assert.ok(!(await page.locator("#modusReihe, #modusInfo").locator("visible=true").count()));
    await click(page, "#scr-setup [data-back]");
  }
  await kd(page, async () => { window.__kd.netCfg = { arena: "stadion", rules: {} }; (await import("/js/ui/screens/online.js")).lobbyUI("host"); });
  assert.equal(await page.locator("#lobbyOpts .opt").count(), 3, "Lobby ohne Modus und Serie");
  assert.deepEqual(errors, []);
});

for (const [name, view] of [["Desktop", VIEW.desktop], ["Handy quer", VIEW.phone]]) test(`Regelsatz im schnellen Spiel (${name})`, { skip: ohne(REGELN) }, async () => {
  const { page, errors } = await openPage(env, view, { query: ALLE });
  await einstellung(page, "quick");
  assert.equal(await page.locator("#modusReihe .atile").count(), 1 + jeder("modi").filter(m => m.typ === "regeln").length);
  assert.equal(await page.locator("#modusReihe .on").getAttribute("data-modus"), "", "vorgewählt ist das normale Spiel");
  const kachel = page.locator(`#modusReihe [data-modus="${REGELN.id}"]`);
  await kachel.click();
  assert.equal(await kachel.getAttribute("aria-pressed"), "true"); assert.ok(await page.locator("#modusInfo").isVisible()); assert.ok(!(await page.locator("#arenaList").isVisible()));
  // Karte: steht das Spiel in der Pause, liegt sie nicht über den Knöpfen
  await click(page, "#btnKickoff", 100); await page.waitForSelector("#modusKarte");
  await kd(page, () => { window.__kd.auftritt.dauer = 60; });
  assert.deepEqual(await kd(page, () => [window.__kd.st.arena, window.__kd.mode, window.__kd.st.pt]), [REGELN.id, "cpu", 3]);
  await page.keyboard.press("Escape"); assert.ok(!(await page.locator("#modusKarte").isVisible())); assert.ok(await frei(page, "#btnQuit"), "Aufgeben ist antippbar");
  await page.mouse.click(5, 5); assert.ok(await auftritt(page), "ein Tipp in der Pause überspringt nichts");
  await page.click("#btnResume"); assert.ok(await page.locator("#modusKarte").isVisible());
  // erst mit dem Anpfiff läuft die Zeit für die Buchung
  const vorher = await kd(page, () => window.__kd.t0); await bis(page, () => window.__kd.auftritt.t > 0.3);
  await page.click("#modusKarte"); assert.ok(!(await auftritt(page))); assert.equal(await page.locator("#modusKarte").count(), 0); assert.ok(await kd(page, () => window.__kd.t0) > vorher);
  await bis(page, () => window.__kd.st.ph === "play");
  // Neu starten: ohne Auftritt
  await page.keyboard.press("Escape"); await page.click("#btnRestart"); assert.deepEqual(await kd(page, () => [!!window.__kd.auftritt, window.__kd.st.ph]), [false, "cd"]);
  assert.deepEqual(errors, []);
});

test("Auftritt überspringen: Leertaste, Enter, Controller, Tipp aufs Feld", { skip: ohne(REGELN) }, async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { query: ALLE });
  for (const [was, tu] of [["Leertaste", () => page.keyboard.press("Space")], ["Enter", () => page.keyboard.press("Enter")], ["Controller", () => kd(page, async () => (await import("/js/ui/controls.js")).onPad(0))], ["Feld", () => page.mouse.click(500, 300)]]) {
    await kd(page, async id => { (await import("/js/app/modi.js")).startRegelsatz(id); window.__kd.auftritt.dauer = 60; }, REGELN.id);
    await bis(page, () => window.__kd.auftritt.t > 0.35); await tu(); await bis(page, () => !window.__kd.auftritt, null, 3000).catch(() => assert.fail(was));
  }
  assert.deepEqual(errors, []);
});

test("Minispiel im Training: bis zum Rekord, sofort noch einmal, sauber zurück", { skip: ohne(MINI) }, async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { query: ALLE });
  /** Schluss mit so vielen Punkten; das Ergebnis kommt nach 0,9 s */
  const ende = async n => { await kd(page, async punkte => { const st = window.__kd.st; st.ix.arena.punkte = punkte; (await import("/js/core/modi.js")).abpfiff(st); }, n); };
  const muenzen = await kd(page, async () => (await import("/js/app/profile.js")).S.coins);
  await einstellung(page, "train"); await click(page, `#modusReihe [data-modus="${MINI.id}"]`); await click(page, "#btnKickoff", 100);
  await bis(page, () => window.__kd.auftritt?.t > 0.3); await page.click("#modusKarte"); await bis(page, () => window.__kd.st.ph === "play");
  await ende(7); await page.waitForSelector("#scr-mini .minipkt");
  assert.deepEqual(await kd(page, async () => { const { S } = await import("/js/app/profile.js"); return [document.querySelector(".minipkt").textContent, S.minis, S.coins, getComputedStyle(document.getElementById("cv")).filter]; }), ["7", { [MINI.id]: 7 }, muenzen, "none"]);
  assert.equal(await page.textContent("#scr-mini p"), "", "das erste Ergebnis wird still gemerkt"); assert.equal(await page.textContent(".miniwas"), "Punkte");
  // sofort weiter: keine Karte, kurzer Countdown; weniger Punkte ändern den Rekord nicht
  await page.click("#miniNochmal"); assert.deepEqual(await kd(page, () => [!!window.__kd.auftritt, !!document.getElementById("modusKarte"), window.__kd.st.pt <= 1, window.__kd.st.rules.rekord]), [false, false, true, 7]);
  await bis(page, () => window.__kd.st.ph === "play", null, 5000);
  await ende(3); await page.waitForSelector("#scr-mini .minipkt"); assert.match(await page.textContent("#scr-mini p"), /Rekord 7/);
  // Neustart im Fenster zwischen Abpfiff und Ergebnis: der neue Rekord gilt schon
  await page.click("#miniNochmal"); await bis(page, () => window.__kd.st.ph === "play", null, 5000);
  await kd(page, async () => { (await import("/js/app/game.js")).pause(true); }); assert.equal(await page.locator("#btnPauseMute").isVisible(), false, "ohne Gegner keine Gegner-Emotes"); await ende(9); await page.click("#btnRestart"); assert.equal(await kd(page, () => window.__kd.st.rules.rekord), 9);
  await bis(page, () => window.__kd.st.ph === "play", null, 5000); await ende(12); await page.waitForSelector("#scr-mini .minipkt"); assert.match(await page.textContent("#scr-mini p"), /Neuer Rekord.*Bisher 9/);
  // Escape räumt das Spiel weg; der Rekord steht auf der Kachel
  await page.keyboard.press("Escape"); assert.deepEqual(await kd(page, () => [window.__kd.screen, window.__kd.mode, document.body.classList.contains("ingame")]), ["home", "demo", false]);
  await einstellung(page, "train"); assert.match(await page.textContent(`#modusReihe [data-modus="${MINI.id}"]`), /Rekord 12/);
  assert.deepEqual(errors, []);
});

test("Boss in der Karriere: eigene Bühne, Kopf und Stärke wie vorher, auch gegen den eigenen Kopf", { skip: ohne(BOSS) }, async () => {
  const [liga, n] = BOSS.stufe.split("."), li = CAREER.findIndex(l => l.id === liga), spiel = CAREER[li].games[n], career = {};
  CAREER.forEach((l, i) => l.games.forEach((_, gi) => { if (i < li || (i === li && gi < +n)) career[`${l.id}.${gi}`] = 1; }));
  const { page, errors } = await openPage(env, VIEW.phone, { query: ALLE, save: { career, char: spiel.ch } });
  await einstellung(page, "career"); assert.match(await page.textContent("#careerGrid .cstage.boss.now"), /Boss/);
  await click(page, "#btnCareerGo", 100); await bis(page, () => window.__kd.auftritt?.t > 0.35);
  assert.deepEqual(await kd(page, () => [window.__kd.st.arena, window.__kd.cfg.diff, window.__kd.st.p[1].ch, window.__kd.career]), [BOSS.id, spiel.diff, spiel.ch, { li, gi: +n }]);
  await page.keyboard.press("Space"); await bis(page, () => window.__kd.st.ph === "play");
  await page.keyboard.press("Escape"); await click(page, "#btnQuit", 300); assert.equal(await kd(page, () => window.__kd.screen), "career");
  assert.deepEqual(errors, []);
});

// ---------- Mit Freunden ----------
const MOCK = { path: fileURLToPath(new URL("./mockpeer.js", import.meta.url)) }, BREIT = { viewport: { width: 1100, height: 620 } };
/** Zweites Gerät im selben Browser (die Verbindung läuft über einen BroadcastChannel): eigener Speicher über einen Vorsatz */
const geraet = g => `(() => { const P = Storage.prototype, { getItem, setItem, removeItem } = P, k = (s, x) => (s === localStorage ? ${JSON.stringify(g)} + x : x);
  P.getItem = function (x) { return getItem.call(this, k(this, x)); }; P.setItem = function (x, v) { return setItem.call(this, k(this, x), v); }; P.removeItem = function (x) { return removeItem.call(this, k(this, x)); };
  if (localStorage.getItem("kopfball-duell-save-v2") === null) localStorage.setItem("kopfball-duell-save-v2", JSON.stringify({ tutorial: true, daily: { last: new Date().toISOString().slice(0, 10), streak: 1 } })); })()`;
async function gast(ctx, g, code, extra = "") {
  const p = await ctx.newPage(); p.fehler = []; p.on("pageerror", e => p.fehler.push(e.message));
  await p.addInitScript(geraet(g)); if (extra) await p.addInitScript(extra);
  await p.goto(`${env.url}/index.html${ALLE}&join=${code}`); await bis(p, () => window.__kd?.opp && window.__kd.screen === "lobby");
  if (await p.locator("#modal").isVisible()) await p.click("#modalOk");
  return p;
}
async function raum(extra) {
  const { page: A, ctx, errors } = await openPage(env, BREIT, { init: [MOCK], query: ALLE }); A.fehler = errors;
  await einstellung(A, "online"); await A.click("#btnHost"); await A.waitForFunction(() => /^[A-Z0-9]{4}$/.test(document.getElementById("lobbyCode").textContent.trim()));
  const code = (await A.textContent("#lobbyCode")).trim(); return { ctx, A, code, B: await gast(ctx, "B:", code, extra) };
}
const laeuft = ps => Promise.all(ps.map(p => bis(p, () => window.__kd.rb && window.__kd.rb.peer.frame > 20 && window.__kd.st.ph === "play")));
const anpfiff = async (A, B) => { await kd(A, async () => (await import("/js/app/online.js")).hostStart()); await laeuft([A, B]); };
/** Schluss mit diesem Stand (bei Gleichstand ohne Golden Goal) auf beiden Seiten, bis zum Ergebnis */
async function schluss(A, B, s) {
  // die Karte steht nur 3 s: mitzählen statt nachsehen
  for (const p of [A, B]) await kd(p, () => { window.__kd.testTrustFix = true; window.__karten = 0; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.id === "serienKarte") window.__karten++; }).observe(document.body, { childList: true }); });
  await kd(A, async x => (await import("/js/app/rbnet.js")).rbForce(st => { st.s = x; st.t = 0.2; st.golden = false; st.rules.win = 0; st.ph = "play"; }), s);
  for (const p of [A, B]) await bis(p, () => window.__kd.screen === "end").catch(async e => { throw new Error("kein Ergebnis: " + JSON.stringify(await Promise.all([A, B].map(q => kd(q, () => { const k = window.__kd, r = k.rb; return { screen: k.screen, mode: k.mode, warten: !!k.netWait, ph: k.st.ph, t: k.st.t, s: k.st.s, takt: r && [r.peer.frame, r.peer.session.sync, !!r.ended], m: r && r.peer.metrics }; })))), { cause: e }); });
}
/** Endstände der laufenden Serie, wie diese Seite sie kennt */
const stand = p => kd(p, () => window.__kd.serie && window.__kd.serie.stand.spiele.map(g => g.s.join(":")));
const lobby = async (A, ...rest) => { await kd(A, async () => (await import("/js/app/results.js")).endMenu()); for (const p of [A, ...rest]) await bis(p, () => window.__kd.screen === "lobby" && window.__kd.opp); };
/** Unter der Auswahl steht, was der Modus tut */
const satz = async (p, id) => { const e = p.locator("#lobbyModusText"); await e.waitFor(); assert.ok((await e.textContent()).includes(await kd(p, async x => (await import("/js/core/modi.js")).modusById(x).desc, id)), "Satz zum Modus"); };
const karte = p => kd(p, () => window.__karten > 0);

test("Freunde-Serie: Zwischenstand, Neuladen in Lobby und Spiel, Unentschieden, Gast wechselt und kommt zurück", { skip: ohne(SERIE), timeout: 240000 }, async () => {
  const { ctx, A, B, code } = await raum();
  await A.click("#optSerie button:nth-child(2)");
  for (const p of [A, B]) { await bis(p, () => window.__kd.netCfg.serie === true); assert.ok(!(await p.locator("#segLobbyArena").isVisible()), "Arena entscheidet die Serie"); await satz(p, SERIE.id); }
  // Gastgeber lädt in der Lobby neu: Die Wahl bleibt
  await A.waitForTimeout(300); await A.reload(); await bis(A, () => window.__kd?.opp && window.__kd.screen === "lobby"); assert.equal(await kd(A, () => window.__kd.netCfg.serie), true);
  await bis(B, () => !window.__kd.netWait);
  await anpfiff(A, B); assert.deepEqual(await kd(B, () => [window.__kd.st.arena, window.__kd.st.rules.serie]), [SERIE.id, { n: 0, a: 0, b: 0 }]);
  await schluss(A, B, [2, 1]);
  for (const p of [A, B]) { assert.ok(await karte(p), "Zwischenstand gezeigt"); assert.deepEqual(await stand(p), ["2:1"]); }
  // Tippen schließt die Karte, aber nicht der letzte Druck aus dem Spiel
  await kd(A, async () => (await import("/js/ui/screens/modi.js")).zeigeSerie(window.__kd.serie.stand));
  assert.deepEqual(await kd(A, async () => { const da = () => !!document.getElementById("serienKarte"), tipp = () => document.getElementById("serienKarte").click(), out = []; tipp(); out.push(da()); await new Promise(r => { setTimeout(r, 700); }); tipp(); out.push(da()); return out; }), [true, false]);

  // Gast lädt mitten im Spiel neu: Das Spiel zählt bei beiden
  await anpfiff(A, B); await B.reload(); await laeuft([A, B]); await schluss(A, B, [0, 1]);
  for (const p of [A, B]) { assert.ok(await karte(p), "Zwischenstand gezeigt"); assert.deepEqual(await stand(p), ["2:1", "0:1"]); assert.match(await kd(p, async () => (await import("/js/app/results.js")).seriesText()), /Serie 1:1 · bis 5/); }

  // Unentschieden zählt nicht: keine Karte, ein Satz im Ergebnis
  await anpfiff(A, B); await schluss(A, B, [1, 1]);
  for (const p of [A, B]) { assert.ok(!(await karte(p))); assert.match(await p.textContent("#endNote"), /Unentschieden zählt nicht/); assert.equal((await stand(p)).length, 2); }

  // anderer Gast im selben Raum: neue Serie; kommt der erste wieder, geht seine weiter
  await lobby(A, B); await kd(B, async () => (await import("/js/ui/nav.js")).goBack()); await bis(A, () => !window.__kd.opp);
  const C = await gast(ctx, "C:", code); assert.equal(await stand(A), null); await anpfiff(A, C); await schluss(A, C, [3, 0]);
  for (const p of [A, C]) assert.deepEqual(await stand(p), ["3:0"]);
  await lobby(A, C); await kd(C, async () => (await import("/js/ui/nav.js")).goBack()); await bis(A, () => !window.__kd.opp);
  await B.goto(`${env.url}/index.html?join=${code}`); await bis(A, () => window.__kd.opp); await bis(B, () => window.__kd?.serie);
  for (const p of [A, B]) assert.deepEqual(await stand(p), ["2:1", "0:1"]);
  assert.deepEqual([...A.fehler, ...B.fehler, ...C.fehler].filter(e => !/TUNNEL|ERR_/.test(e)), []);
});

test("Freunde-Serie: anderer Gastgeber, fünfter Sieg, danach eine neue", { skip: ohne(SERIE), timeout: 180000 }, async () => {
  const { A, B, code } = await raum(); await A.click("#optSerie button:nth-child(2)");
  await anpfiff(A, B); await schluss(A, B, [2, 0]); await lobby(A, B);
  // jetzt öffnet der Gast den Raum: Die Seiten tauschen, der Stand bleibt
  await kd(B, async () => (await import("/js/ui/nav.js")).goBack()); await kd(A, async () => (await import("/js/ui/nav.js")).goBack());
  await kd(B, async () => (await import("/js/app/online.js")).hostGame()); await bis(B, alt => /^[A-Z0-9]{4}$/.test(document.getElementById("lobbyCode").textContent.trim()) && document.getElementById("lobbyCode").textContent.trim() !== alt, code);
  await kd(A, async c => (await import("/js/app/online.js")).tryJoin(c), (await B.textContent("#lobbyCode")).trim()); await bis(B, () => window.__kd.opp); await bis(A, () => window.__kd.serie);
  for (const p of [A, B]) assert.deepEqual(await stand(p), ["0:2"]);
  // vier Siege vorgelegt, der fünfte beendet die Serie
  await kd(B, async () => { const { S } = await import("/js/app/profile.js"), s = window.__kd.serie; for (let i = 0; i < 3; i++) s.stand.spiele.push({ key: "v" + i, s: [0, 1], ch: ["kalle", "yuki"] }); S.serien = [s]; });
  await B.click("#optSerie button:nth-child(2)"); await anpfiff(B, A); assert.deepEqual(await kd(A, () => window.__kd.st.rules.serie), { n: 4, a: 0, b: 4 });
  await schluss(B, A, [1, 3]); for (const p of [A, B]) assert.equal((await stand(p)).length, 5);
  // Die Tafel gilt der Serie, das letzte Spiel steht klein
  for (const [p, titel] of [[B, "Serie verloren"], [A, "Serie gewonnen!"]]) assert.deepEqual(await kd(p, () => [document.getElementById("endTitle").textContent, document.getElementById("endS0").textContent, document.getElementById("endS1").textContent, document.querySelector("#endStats .st").textContent]), [titel, "0", "5", "1Letztes Spiel3"]);
  // ein Name für den Knopf, auf beiden Seiten
  for (const p of [A, B]) assert.equal(await p.textContent("#btnEndAgain"), "Neue Serie");
  assert.match(await A.textContent("#endNote"), /Tipp auf Neue Serie, dann fragen wir den Gastgeber/);
  await kd(A, async () => (await import("/js/app/results.js")).endAgain()); await bis(B, () => /will eine neue Serie/.test(document.getElementById("endNote").textContent));
  await anpfiff(B, A); for (const p of [A, B]) assert.deepEqual(await stand(p), []);
  assert.deepEqual([...A.fehler, ...B.fehler].filter(e => !/TUNNEL|ERR_/.test(e)), []);
});

test("Regelsatz mit Freunden; kennt der Gast ihn nicht, sagt es die Lobby, und es wird normal gespielt", { skip: ohne(REGELN), timeout: 120000 }, async () => {
  const { A, B } = await raum();
  const taste = `#optModus button:nth-child(${2 + await kd(A, async id => (await import("/js/core/modi.js")).dieseWoche().findIndex(m => m.id === id), REGELN.id)})`;
  await A.click(taste); await bis(B, id => window.__kd.netCfg.modus === id, REGELN.id);
  for (const p of [A, B]) await satz(p, REGELN.id);
  await A.click("#optModus button:first-child"); for (const p of [A, B]) await p.locator("#lobbyModusText").waitFor({ state: "hidden" });
  await A.click(taste); await bis(B, id => window.__kd.netCfg.modus === id, REGELN.id);
  await anpfiff(A, B); for (const p of [A, B]) assert.equal(await kd(p, () => window.__kd.st.arena), REGELN.id);
  for (const c of env.ctxs.splice(0)) await c.close();
  // ältere Seite: „hello“ ohne modi
  const alt = await raum(`(() => { const o = BroadcastChannel.prototype.postMessage; BroadcastChannel.prototype.postMessage = function (m) { if (m && m.payload && m.payload.t === "hello") { m = { ...m, payload: { ...m.payload } }; delete m.payload.modi; } return o.call(this, m); }; })()`);
  await kd(alt.A, async id => { window.__kd.netCfg = { ...window.__kd.netCfg, modus: id, serie: true }; (await import("/js/app/online.js")).sendNetCfg(); }, REGELN.id);
  assert.equal(await alt.A.locator("#optModus .on").textContent(), "Normal"); assert.ok(await alt.A.locator(taste).isDisabled()); assert.match(await alt.A.textContent("#lobbyNote"), /neu laden/);
  await anpfiff(alt.A, alt.B); for (const p of [alt.A, alt.B]) assert.equal(await kd(p, () => window.__kd.st.arena), "stadion");
  assert.deepEqual([...A.fehler, ...B.fehler, ...alt.A.fehler, ...alt.B.fehler].filter(e => !/TUNNEL|ERR_/.test(e)), []);
});

test("Manipulierte Nachrichten: Der Gast erfindet keine Siege, der Gastgeber keinen Minispiel-Rekord", { skip: ohne(SERIE && MINI), timeout: 120000 }, async () => {
  const { A, B } = await raum(); await A.click("#optSerie button:nth-child(2)"); await anpfiff(A, B); await schluss(A, B, [1, 0]);
  // dieselbe Serie mit fünf erfundenen Spielen, einmal mit dem echten Anfang
  await kd(B, async () => { const { S } = await import("/js/app/profile.js"), e = window.__kd.serie; for (let i = 0; i < 5; i++) e.stand.spiele.push({ key: "f" + i, s: [0, 9], ch: ["kalle", "gibtsnicht"] }); S.serien = [e]; window.__mockDrop(); });
  await bis(B, () => window.__kd.serie?.stand.spiele.length === 1); assert.deepEqual(await stand(A), ["1:0"]);
  await kd(A, async id => {
    const { net } = await import("/js/app/services.js"), M = await import("/js/core/modi.js"), P = await import("/js/core/physics.js");
    const cfg = { mode: "guest", mini: id, ...M.modusSpiel(id, { rekord: 0 }), chars: ["kalle", "yuki"], levels: [1, 1], cos: [{}, {}], names: ["a", "b"], serie: true, auftritt: true }, st = JSON.parse(JSON.stringify(P.newMatch(cfg)));
    st.ph = "end"; st.ix.arena.punkte = 999; net.send({ t: "start", mid: 99, key: "boese", cfg, rb: { ep: 5, st, d: 3, ended: true } });
    // dasselbe auf einer erlaubten Bühne
    const st2 = JSON.parse(JSON.stringify(P.newMatch({ ...cfg, arena: "stadion", rules: {} }))); net.send({ t: "start", mid: 98, key: "boese2", cfg: { ...cfg, arena: "stadion", rules: {} }, rb: { ep: 6, st: st2, d: 3 } });
  }, MINI.id);
  await bis(B, () => window.__kd.mid === 98); assert.deepEqual(await kd(B, () => [window.__kd.st.arena, window.__kd.cfg.mini, window.__kd.cfg.auftritt, window.__kd.cfg.serie]), ["stadion", undefined, undefined, ""]);
  assert.deepEqual(await kd(B, async () => (await import("/js/app/profile.js")).S.minis), {});
  assert.deepEqual([...A.fehler, ...B.fehler].filter(e => !/TUNNEL|ERR_/.test(e)), []);
});
