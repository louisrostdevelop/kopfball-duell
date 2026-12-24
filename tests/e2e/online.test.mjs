// Online-Spiel mit zwei Tabs (PeerJS durch einen lokalen Ersatz ersetzt): Lobby, Regeln, Hindernisse, Gast-Eingaben, Revanche, Verlassen.
// Rollback im Einzelnen (schlechtes Netz, Einfrieren, Prüfsummen) prüfen rollback.test.mjs und rbresume.test.mjs.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { start, openPage, closeAll, pickMode, merkeWarten } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const VIEW = { viewport: { width: 1100, height: 620 } };
const MOCK = { path: fileURLToPath(new URL("./mockpeer.js", import.meta.url)) };
// Stand und Restzeit beim Host ändern: als Korrektur, die beide Seiten übernehmen (der Gast g prüft sie sonst und lehnt
// so einen Sprung als unplausibel ab)
const force = async (p, g, s, t) => { await g.evaluate(() => { window.__kd.testTrustFix = true; }); await p.evaluate(async ([s2, t2]) => (await import("/js/app/rbnet.js")).rbForce(st => { st.s = s2; st.t = t2; }), [s, t]); };

const pingOf = p => p.evaluate(() => { const e = document.getElementById("netPing"); return { vis: !e.hidden && !!e.offsetParent, bars: +e.dataset.bars || 0, ms: document.getElementById("netPingMs").textContent }; });
test("Online: Lobby bis Revanche", async t => {
  const a = await openPage(env, VIEW, { init: [MOCK] });
  const A = a.page;
  // Host trägt Schuhe und eine Torexplosion
  await A.evaluate(async () => { const p = await import("/js/app/profile.js"); p.S.cos = ["shoes:2", "goalfx:3", "emoji:5"]; p.S.equip = { shoes: "shoes:2", goalfx: "goalfx:3", title: null, frame: null, emotes: ["emoji:5", null, null, null] }; });
  await A.click("#modeCard"); await A.waitForTimeout(200); await pickMode(A, "online"); await A.waitForTimeout(200); await A.click("#btnPlay"); await A.waitForTimeout(200);
  await A.evaluate(async () => { const p = await import("/js/app/profile.js"); p.S.name = "Stuermer"; }); await A.click("#btnHost"); await A.waitForTimeout(500);
  const code = (await A.textContent("#lobbyCode")).trim();
  assert.match(code, /^[A-Z0-9]{4}$/);

  const B = await a.ctx.newPage(); const bErr = [];
  B.on("pageerror", e => bErr.push("Gast: " + e.message));
  await B.goto(env.url + "/index.html?join=" + code); await B.waitForTimeout(2500);
  if (await B.locator("#modalOk").isVisible()) await B.click("#modalOk");

  await t.test("Gast sieht die Regeln des Hosts", async () => {
    await A.click("#btnLobbyRules"); await A.waitForTimeout(200); await A.click("#rulePresets .preset:nth-child(2)"); await A.waitForTimeout(100); await A.click("#btnRulesDone"); await A.waitForTimeout(400);
    await B.waitForFunction(r => JSON.stringify(window.__kd.netCfg.rules) === r, await A.evaluate(() => JSON.stringify(window.__kd.netCfg.rules)), { timeout: 5000 }).catch(() => {});
    const [ra, rb] = await Promise.all([A, B].map(p => p.evaluate(() => JSON.stringify(window.__kd.netCfg.rules))));
    assert.equal(rb, ra);
  });
  await A.click("#segLobbyArena button:nth-child(2)"); await A.waitForTimeout(150); await A.click("#segLobbyObs button:nth-child(2)"); await A.waitForTimeout(300);
  await A.click("#btnLobbyStart"); await A.waitForTimeout(3500);

  await t.test("beide haben dieselben Hindernisse", async () => {
    const [oa, ob] = await Promise.all([A, B].map(p => p.evaluate(() => window.__kd.st.obs.length)));
    assert.ok(oa > 0); assert.equal(ob, oa);
  });
  await t.test("Grätsche und Bombe des Gasts kommen beim Host an", async () => {
    await B.bringToFront(); for (const p of [A, B]) await p.waitForFunction(() => window.__kd.st.ph === "play");   // im Countdown ist die Steuerung gesperrt
    for (let n = 0; n < 8; n++) { const k = ["ArrowLeft", "ArrowRight"][n % 2]; await B.keyboard.down(k); await B.waitForTimeout(100); await B.keyboard.up(k); }
    // Auf einem langsamen Kern kann ein kurzer Druck zwischen zwei Bildern verloren gehen: noch einmal drücken
    const zahl = k => A.evaluate(x => window.__kd.st.stats[1][x], k);
    for (let n = 0; n < 6 && !await zahl("slides"); n++) { await B.keyboard.down("ArrowDown"); await B.waitForTimeout(150); await B.keyboard.up("ArrowDown"); await B.waitForTimeout(700); }
    // Bombe erst oben im Sprung (beim Host gesehen). Kommt die Taste auf einem langsamen Kern erst nach der Landung an, wird
    // daraus eine Grätsche: dann der nächste Sprung
    for (let n = 0; n < 6 && !await zahl("bombs"); n++) {
      await B.keyboard.down("ArrowUp");
      await A.waitForFunction(() => { const p = window.__kd.st.p[1]; return !p.onG && p.vy > -250; }, null, { timeout: 4000 }).catch(() => {});
      await B.keyboard.down("ArrowDown"); await B.waitForTimeout(150); await B.keyboard.up("ArrowDown"); await B.keyboard.up("ArrowUp"); await B.waitForTimeout(600);
    }
    await A.waitForFunction(() => window.__kd.st.stats[1].slides >= 1 && window.__kd.st.stats[1].bombs >= 1, null, { timeout: 5000 }).catch(() => {});
    const s = await A.evaluate(() => window.__kd.st.stats[1]);
    assert.ok(s.slides >= 1, "Grätschen " + s.slides); assert.ok(s.bombs >= 1, "Bomben " + s.bombs);
  });
  await t.test("Kosmetik: Gast sieht Schuhe und Torexplosion des Hosts, Emotes kommen an (höchstens eins in 3 s)", async () => {
    assert.deepEqual(await B.evaluate(() => [window.__kd.cfg.cos[0].shoes, window.__kd.cfg.cos[0].goalfx]), ["shoes:2", "goalfx:3"]);
    // (🔥 wäre auch der Torjubel, deshalb GG als zweites Emote)
    await B.evaluate(async () => { const g = await import("/js/app/game.js"); g.sendEmote("😂"); g.sendEmote("GG"); });
    // Fein abtasten und alles Gesehene sammeln: Fällt gerade ein Tor, kann der automatische Torjubel (🔥) das Emote kurz danach überschreiben
    const seen = new Set();
    for (let i = 0; i < 100 && !seen.has("😂"); i++) { await A.waitForTimeout(20); seen.add(await A.evaluate(() => window.__kd.st.p[1].emo)); }
    assert.ok(seen.has("😂"), "Emote kam nicht an: " + [...seen].join(" "));
    await A.waitForTimeout(400);
    assert.notEqual(await A.evaluate(() => window.__kd.st.p[1].emo), "GG", "zweites Emote innerhalb von 3 s verworfen");
    await A.evaluate(async () => { (await import("/js/app/game.js")).sendEmote("emoji:5"); });
    await B.waitForFunction(() => window.__kd.st.p[0].emo === "emoji:5", null, { timeout: 3000 });   // Host-Emote beim Gast
  });
  await t.test("Gast rechnet dasselbe Spiel mit (Rollback)", async () => {
    const [ra, rb] = await Promise.all([A, B].map(p => p.evaluate(() => ({ mode: window.__kd.mode, ep: window.__kd.rb && window.__kd.rb.ep }))));
    assert.equal(rb.mode, "guest"); assert.ok(ra.ep && ra.ep === rb.ep, "dieselbe Sitzung");
  });
  await t.test("Ping-Balken auf beiden Seiten", async () => {
    // Nur Anzeige und Wert: auf einer ausgelasteten CPU (CI auf einem Kern) misst der Ping die Last mit (bis 150 ms bei
    // 60 ms Netz), die Balkenzahl hängt dann am Rechner. Die Grenzen prüft tests/sim/netcode.test.mjs.
    for (const p of [A, B]) { const x = await pingOf(p); assert.ok(x.vis, "sichtbar"); assert.ok(x.bars >= 1 && /^\d+ ms$/.test(x.ms), `Balken ${x.bars} (${x.ms})`); }
  });
  await t.test("Abpfiff und Revanche", async () => {
    await force(A, B, [2, 1], 0.5);
    await Promise.all([A, B].map(p => p.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 20000 })));
    for (const p of [A, B]) if (await p.locator("#modal").isVisible()) await p.click("#modalOk");
    assert.match(await B.textContent("#endNote"), /Tipp auf Revanche, dann fragen wir den Gastgeber/);
    await B.click("#btnEndAgain");
    // Host sieht dauerhaft, dass der Gast Revanche will
    await A.waitForFunction(() => /will eine Revanche/.test(document.getElementById("endNote").textContent), null, { timeout: 8000 }); await A.waitForTimeout(400);
    assert.match(await A.textContent("#endNote"), /will eine Revanche/);
    assert.ok(await A.evaluate(() => document.getElementById("btnEndAgain").classList.contains("wants")), "Knopf hervorgehoben");
    await A.click("#btnEndAgain");
    for (const [p, mode] of [[A, "host"], [B, "guest"]]) await p.waitForFunction(m => window.__kd.mode === m && window.__kd.screen === null && ["cd", "play"].includes(window.__kd.st.ph), mode, { timeout: 8000 });
  });
  await t.test("Host verlässt: beide zurück", async () => {
    await A.click("#btnPause"); await A.waitForTimeout(200); await A.click("#btnQuit");
    assert.match(await A.textContent("#modalCard"), /zählt nicht. Ihr kommt zurück in die Lobby/);
    await A.click("#modalCancel");
    for (const p of [A, B]) await p.waitForFunction(() => window.__kd.screen === "lobby", null, { timeout: 8000 });
  });
  assert.deepEqual([...a.errors.filter(e => !e.includes("TUNNEL")), ...bErr], []);
});

// Netz reißt mitten im Spiel ab: Spiel steht, der Gast tritt demselben Raum wieder bei, Spielstand bleibt erhalten.
// Kommt er nicht zurück, geht der Host nach 10 s in die Lobby.
async function friendMatch(view = VIEW) {
  const a = await openPage(env, view, { init: [MOCK] });
  const A = a.page;
  await A.click("#modeCard"); await A.waitForTimeout(200); await pickMode(A, "online"); await A.waitForTimeout(200); await A.click("#btnPlay"); await A.waitForTimeout(200);
  await A.click("#btnHost"); await A.waitForTimeout(500);
  const code = (await A.textContent("#lobbyCode")).trim();
  const B = await a.ctx.newPage();
  await B.goto(env.url + "/index.html?join=" + code); await B.waitForTimeout(2500);
  if (await B.locator("#modalOk").isVisible()) await B.click("#modalOk");
  await A.click("#btnLobbyStart");
  // bis der Anstoß-Countdown durch ist (auf langsamer CPU dauert er länger als 3 s)
  await A.waitForFunction(() => window.__kd.st && window.__kd.st.ph === "play", null, { timeout: 20000 });
  return { a, A, B };
}
test("Online: Verbindung reißt ab und kommt zurück", async () => {
  const { a, A, B } = await friendMatch();
  await force(A, B, [1, 0], 60);
  await A.waitForTimeout(500);
  // im Host mitschreiben (das Wiederverbinden kann schneller sein als eine Abfrage von außen): Spielzeit beim Warten
  await A.evaluate(() => { window.__w = []; const tick = () => { const K = window.__kd; if (K.netWait) window.__w.push(K.st.t); if (window.__w.length < 2000) setTimeout(tick, 5); }; tick(); });
  await B.evaluate(() => window.__mockDrop());
  await A.waitForTimeout(3500);
  const w = await A.evaluate(() => window.__w);
  assert.ok(w.length > 0, "Host hat gewartet");
  assert.equal(Math.min(...w), Math.max(...w), "Spielzeit lief beim Warten nicht weiter");
  assert.equal(await A.evaluate(() => window.__kd.netWait), null, "wieder verbunden");
  assert.deepEqual(await B.evaluate(() => [window.__kd.mode, window.__kd.st.s, !!window.__kd.rb]), ["guest", [1, 0], true]);
  assert.deepEqual(await A.evaluate(() => [window.__kd.mode, window.__kd.st.ph]), ["host", "play"]);
  assert.deepEqual(a.errors.filter(e => !e.includes("TUNNEL")), []);
});
test("Online: Gast kommt nicht zurück", async () => {
  const { a, A, B } = await friendMatch();
  await B.evaluate(() => window.__mockDrop()); await B.close();
  await A.waitForTimeout(800);
  assert.ok(await A.evaluate(() => !!window.__kd.netWait), "Host wartet");
  assert.match(await A.textContent("#netWaitBox"), /Warte auf Gast[^]*oder gehst du, endet das Spiel und zählt nicht/);
  // Wartet lange genug für einen App-Neustart des Gastes (RECONNECT_MS), „Verlassen“ beendet sofort
  await A.waitForTimeout(10500);
  assert.ok(await A.evaluate(() => !!window.__kd.netWait), "Host wartet nach 10 s noch");
  await A.click("#netWaitLeave"); await A.waitForTimeout(400);
  assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.netWait]), ["lobby", null]);
  assert.deepEqual(a.errors.filter(e => !e.includes("TUNNEL")), []);
});

test("Online: Namen aus der eigenen Sicht: „Du“ bin immer ich", async () => {
  const { A, B } = await friendMatch();
  const names = p => p.evaluate(() => window.__kd.names);
  assert.deepEqual(await names(A), ["Du", "Gast"]);
  assert.deepEqual(await names(B), ["Gastgeber", "Du"]);
  await force(A, B, [2, 3], 0.5);
  for (const p of [A, B]) await p.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 20000 });
  assert.deepEqual([await B.textContent("#endN0"), await B.textContent("#endN1")], ["Gastgeber", "Du"]);
  // mit Namen: beide sehen beide
  for (const [p, n] of [[A, "Mara"], [B, "Tim"]]) await p.evaluate(async x => { (await import("/js/app/profile.js")).S.name = x; }, n);
  await B.evaluate(async () => { (await import("/js/app/services.js")).net.send((await import("/js/app/online.js")).hello()); });
  await A.waitForFunction(() => window.__kd.opp && window.__kd.opp.name === "Tim");
  await A.evaluate(async () => (await import("/js/app/online.js")).hostStart());
  await B.waitForFunction(() => window.__kd.screen === null && window.__kd.names[0] === "Mara", null, { timeout: 10000 });
  assert.deepEqual([await names(A), await names(B)], [["Mara", "Tim"], ["Mara", "Tim"]]);
});

test("Online: Gastgeber geht: der Gast liest, wer gegangen ist, und öffnet mit einem Tipp selbst einen Raum", async () => {
  const { A, B } = await friendMatch();
  await force(A, B, [2, 1], 0.5);
  for (const p of [A, B]) await p.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 20000 });
  await A.evaluate(async () => (await import("/js/app/game.js")).quitToMenu());
  await B.waitForFunction(() => /Raum geschlossen/.test(document.getElementById("modalCard").textContent) && !document.getElementById("modal").hidden, null, { timeout: 8000 });
  assert.match(await B.textContent("#modalCard"), /Gastgeber hat den Raum verlassen/);
  await B.click("#modalOk");
  await B.waitForFunction(() => window.__kd.screen === "lobby" && /^[A-Z0-9]{4}$/.test(document.getElementById("lobbyCode").textContent.trim()), null, { timeout: 8000 });
});

test("Online: der Gast verlässt das Spiel nach Rückfrage, der Gastgeber ist gleich in der Lobby", async () => {
  const { A, B } = await friendMatch();
  await B.bringToFront(); await B.click("#btnPause"); await B.click("#btnQuit");
  assert.match(await B.textContent("#modalCard"), /Du verlässt auch den Raum/);
  assert.equal(await B.evaluate(() => window.__kd.mode), "guest", "noch im Spiel");
  // mit dem Controller: erst nach unten auf „Spiel verlassen“, dann A
  await B.evaluate(async () => { const { onPad } = await import("/js/ui/controls.js"); document.getElementById("modalOk").focus(); onPad(13); onPad(0); });
  await A.waitForFunction(() => window.__kd.screen === "lobby", null, { timeout: 3000 });
  assert.equal(await B.evaluate(() => window.__kd.screen), "home");
});

test("Online: vor dem Anpfiff ist auf beiden Geräten die eigene Figur etwa 1,5 s groß markiert, danach nicht mehr", async () => {
  const { A, B } = await friendMatch();
  for (const p of [A, B]) await p.evaluate(() => { window.__mark = 0; let was = performance.now(); const f = now => { if (window.__kd.mark) window.__mark += now - was; was = now; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await A.evaluate(async () => (await import("/js/app/online.js")).hostStart());
  for (const p of [A, B]) {
    await p.waitForFunction(() => window.__mark > 0, null, { timeout: 8000 });
    await p.waitForFunction(() => window.__kd.st.ph === "play", null, { timeout: 8000 });
    const ms = await p.evaluate(() => window.__mark); assert.ok(ms > 900 && ms < 2300, Math.round(ms) + " ms");
    assert.equal(await p.evaluate(() => window.__kd.mark), false);
  }
  assert.deepEqual([await A.evaluate(() => window.__kd.labels[0]), await B.evaluate(() => window.__kd.labels[1])], ["DU", "DU"]);
});

for (const reducedMotion of ["reduce", "no-preference"]) test(`Online-Tor (${reducedMotion}): „Überspringen“ steht nur beim Gastgeber, der Emote-Hinweis kommt erst nach dem Anstoß`, async () => {
  const { A, B } = await friendMatch({ ...VIEW, reducedMotion });
  for (const p of [A, B]) await p.evaluate(() => {
    window.__skip = 0; window.__tips = [];
    const draw = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (s, ...r) { if (/Überspringen/.test(s)) window.__skip++; return draw.call(this, s, ...r); };
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (/Emote/.test(n.textContent)) window.__tips.push(window.__kd.st.ph); }))).observe(document.getElementById("toasts"), { childList: true });
  });
  await B.evaluate(() => { window.__kd.testTrustFix = true; });
  await A.evaluate(async () => (await import("/js/app/rbnet.js")).rbForce(st => { st.p[0].x = 1000; st.p[1].x = 1150; Object.assign(st.b, { x: 750, y: 560, vx: -800, vy: 0, last: 1 }); }));   // rollt frei ins Tor, Treffer für den Gast
  for (const p of [A, B]) await p.waitForFunction(() => window.__kd.st.s[1] === 1 && window.__kd.st.ph === "play", null, { timeout: 15000 });
  await B.waitForTimeout(300);
  assert.ok(await A.evaluate(() => window.__skip) > 0, "Gastgeber kann überspringen"); assert.equal(await B.evaluate(() => window.__skip), 0, "Gast nicht");
  assert.deepEqual([await A.evaluate(() => window.__tips), await B.evaluate(() => window.__tips)], [[], ["play"]]);
});

// Nach einem Update hat oft eine Seite noch die alte Version offen (eigene Zahl in state.js, sonst alles gleich)
for (const [who, hostV, guestV] of [["Gast alt", 0, -1], ["Gast neu", -1, 0]]) test(`Verschiedene Spielversionen (${who}): beide bekommen Bescheid, keiner hängt, der Raum bleibt offen`, async () => {
  const old = d => p => (d ? p.route("**/js/app/state.js", async r => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace(/VERSION = (\d+)/, (_, n) => "VERSION = " + (+n + d)) }); }) : null);
  const a = await openPage(env, VIEW, { init: [MOCK] }), A = a.page;
  await old(hostV)(A); await A.reload(); await A.waitForSelector("#loading.done", { state: "attached" }); await A.waitForTimeout(400);
  await A.click("#modeCard"); await A.waitForTimeout(200); await pickMode(A, "online"); await A.click("#btnPlay"); await A.waitForTimeout(200); await A.click("#btnHost"); await A.waitForTimeout(500);
  const code = (await A.textContent("#lobbyCode")).trim();
  const join = async d => { const B = await a.ctx.newPage(); await old(d)(B); await B.goto(env.url + "/index.html?join=" + code); return B; };
  const B = await join(guestV);
  await B.waitForFunction(() => /verschiedene Spielversionen/.test(document.body.innerText), null, { timeout: 8000 });
  assert.equal(await B.evaluate(() => window.__kd.screen), "online", "Gast zurück in der Online-Auswahl");
  await A.waitForFunction(() => !window.__kd.opp, null, { timeout: 5000 });
  assert.equal(await A.evaluate(() => window.__kd.screen), "lobby", "Host wartet weiter in seiner Lobby");
  assert.ok(await A.locator("#btnLobbyStart").isDisabled(), "ohne Gegner kein Anpfiff");
  // gleiche Version: derselbe Code geht weiter
  await B.close();
  const C = await join(hostV);
  await A.waitForFunction(() => !!window.__kd.opp, null, { timeout: 8000 });
  await C.waitForFunction(() => window.__kd.screen === "lobby", null, { timeout: 8000 });
});

test("Online: öffnet einer die Pause, liest der andere es, bis er zurück ist; das Spiel rechnet unverändert weiter", async () => {
  const { a, A, B } = await friendMatch();
  const chip = p => p.locator("#oppMenu"), text = (p, re) => p.waitForFunction(r => { const e = document.getElementById("oppMenu"); return !e.hidden && new RegExp(r).test(e.innerText); }, re, { timeout: 4000 });
  const away = p => p.waitForFunction(() => document.getElementById("oppMenu").hidden, null, { timeout: 4000 });
  const pause = (p, on) => p.evaluate(async x => (await import("/js/app/game.js")).pause(x), on);
  await pause(B, true); await text(A, "Gast ist im Menü"); assert.equal(await chip(B).isVisible(), false, "nicht bei dem, der selbst im Menü ist");
  assert.deepEqual([await B.textContent("#pauseTitle"), await B.locator("#pauseWarm").innerText()], ["Menü", "Das Spiel läuft weiter!"]);
  // Verbindung reißt dabei ab: danach steht es wieder da
  const gewartet = await merkeWarten(A); await B.evaluate(() => window.__mockDrop()); await gewartet(); await A.waitForFunction(() => !window.__kd.netWait, null, { timeout: 8000 }); await text(A, "Gast ist im Menü");
  await pause(B, false); await away(A);
  await pause(A, true); await text(B, "Gastgeber ist im Menü"); await pause(A, false); await away(B);
  // im Menü geblieben bis zum Abpfiff: weg, auch bei der Revanche
  await pause(B, true); await text(A, "Gast"); await force(A, B, [2, 1], 0.5);
  for (const p of [A, B]) await p.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 20000 });
  await away(A); await A.evaluate(async () => (await import("/js/app/online.js")).hostStart());
  await A.waitForFunction(() => window.__kd.rb && window.__kd.rb.peer.frame > 30, null, { timeout: 8000 }); await away(A);
  assert.equal(await A.evaluate(() => window.__kd.rb.peer.metrics.resyncs + window.__kd.rb.peer.metrics.badFixes), 0);
  assert.deepEqual(a.errors.filter(e => !e.includes("TUNNEL")), []);
});

test("Online: beendet einer das laufende Spiel, liest der andere, wer es war", async () => {
  const { A, B } = await friendMatch();
  const toast = (p, re) => p.waitForFunction(r => new RegExp(r).test(document.getElementById("toasts").innerText), re, { timeout: 5000 });
  await A.evaluate(async () => (await import("/js/app/online.js")).leaveMatch());
  await toast(B, "Gastgeber hat das Spiel beendet"); assert.equal(await B.evaluate(() => window.__kd.screen), "lobby");
  await A.evaluate(async () => (await import("/js/app/online.js")).hostStart()); await B.waitForFunction(() => window.__kd.rb, null, { timeout: 8000 });
  await B.evaluate(async () => (await import("/js/app/online.js")).leaveMatch());
  await toast(A, "Gast hat das Spiel beendet"); assert.doesNotMatch(await A.textContent("#toasts"), /Verbindung verloren/);
});

test("Lobby verlassen: Code und „Verbinde mit …“ sind weg; ohne Namen steht dort „Du“", async () => {
  const { A, B } = await friendMatch();
  await A.evaluate(async () => (await import("/js/app/online.js")).leaveMatch()); await B.waitForFunction(() => window.__kd.screen === "lobby");
  assert.deepEqual([await A.textContent("#vsName0"), await B.textContent("#vsName1"), await B.textContent("#vsName0")], ["Du", "Du", "Gastgeber"]);
  await B.click("#btnLobbyLeave");
  assert.equal(await B.inputValue("#codeIn"), ""); assert.match(await B.textContent("#netNote"), /Link geschickt/);
  // noch beim Verbinden gegangen
  await B.evaluate(async () => { (await import("/js/ui/screens/online.js")).lobbyUI("guest"); (await import("/js/ui/nav.js")).showScreen("lobby"); (await import("/js/app/online.js")).tryJoin("zzzz"); });
  assert.match(await B.textContent("#netNote"), /Verbinde mit ZZZZ/);
  await B.click("#btnLobbyLeave"); assert.match(await B.textContent("#netNote"), /Link geschickt/);
});

test("Toranimation je Kopf: Kopfwechsel in der Lobby und vor der Revanche nimmt die richtige mit, beide sehen dieselbe", async () => {
  const fx = (p, i) => p.evaluate(n => { const c = window.__kd.cfg.cos[n]; return c.goalfxs || c.goalfx; }, i);
  const a = await openPage(env, VIEW, { init: [MOCK], save: { name: "Eins", chars: ["kalle", "yuki", "bolt"], cos: ["goalfx:1", "goalfx:14", "goalfx:3"], equip: { goalfx: "goalfx:1", heads: { yuki: { goalfx: "goalfx:14" }, bolt: { goalfx: "goalfx:random" } } } } }), A = a.page;
  await A.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("online")); await A.click("#btnHost"); await A.waitForTimeout(500);
  const B = await a.ctx.newPage(); await B.goto(env.url + "/index.html?join=" + (await A.textContent("#lobbyCode")).trim()); await B.waitForTimeout(2500);
  if (await B.locator("#modalOk").isVisible()) await B.click("#modalOk");
  const kopf = async (p, id) => { await p.bringToFront(); await p.click("#btnLobbyHead"); await p.waitForTimeout(200); await p.click(`#charGrid [data-id="${id}"]`); await p.click("#btnSelOk"); await p.waitForTimeout(300); };
  const anpfiff = async () => { await A.bringToFront(); await A.click("#btnLobbyStart"); await A.waitForTimeout(1500); };
  // Host wechselt auf Yuki, der Gast (gleicher Spielstand) auf Bolt mit „Jedes Tor eine andere“
  await kopf(A, "yuki"); await kopf(B, "bolt"); await anpfiff();
  assert.equal(await fx(A, 0), "goalfx:14"); const reihe = await fx(A, 1); assert.deepEqual([...reihe].sort(), ["goalfx:1", "goalfx:14", "goalfx:3"]);
  assert.deepEqual([await fx(B, 0), await fx(B, 1)], ["goalfx:14", reihe], "beim Gast dasselbe");
  // zurück in die Lobby, anderer Kopf, Revanche
  await A.evaluate(async () => (await import("/js/app/online.js")).leaveMatch()); await B.waitForFunction(() => window.__kd.screen === "lobby");
  await kopf(A, "kalle"); await anpfiff(); assert.deepEqual([await fx(A, 0), await fx(B, 0)], ["goalfx:1", "goalfx:1"]);
  assert.deepEqual(a.errors, []);
});

test("Online: angetippter Kopf des Gasts gilt schon beim Anpfiff, gespeichert wird er erst mit „Übernehmen“", async () => {
  const a = await openPage(env, VIEW, { init: [MOCK], save: { chars: ["kalle", "yuki", "bolt"] } }), A = a.page;
  await A.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("online")); await A.click("#btnHost"); await A.waitForFunction(() => /^[A-Z0-9]{4}$/.test(document.getElementById("lobbyCode").textContent.trim()));
  const B = await a.ctx.newPage(); await B.goto(env.url + "/index.html?join=" + (await A.textContent("#lobbyCode")).trim()); await B.waitForFunction(() => window.__kd?.opp && window.__kd.screen === "lobby");
  if (await B.locator("#modalOk").isVisible()) await B.click("#modalOk");
  const beimHost = id => A.waitForFunction(x => window.__kd.opp.ch === x, id, { timeout: 4000 }), tippe = id => B.click(`#charGrid [data-id="${id}"]`), eigen = () => B.evaluate(async () => (await import("/js/app/profile.js")).S.char);
  await B.bringToFront(); await B.click("#btnLobbyHead"); await tippe("yuki"); await beimHost("yuki");
  assert.deepEqual(await B.evaluate(() => [[...document.querySelectorAll("#charGrid .ccard:has(.check)")].map(c => c.dataset.id), document.getElementById("btnSelOk").textContent]), [["yuki"], "Fertig"]);
  await B.click('#charGrid .locked'); await B.waitForTimeout(200); await beimHost("yuki"); assert.equal(await eigen(), "kalle");
  // Zurück: der alte Kopf gilt wieder
  await B.click("#scr-select [data-back]"); await beimHost("kalle"); assert.match(await B.textContent("#vsCh1"), /Kalle/);
  await B.click("#btnLobbyHead"); await tippe("yuki"); await B.click("#btnSelOk"); await beimHost("yuki"); assert.equal(await eigen(), "yuki");
  // Anpfiff mitten in der Auswahl, danach zeigt die Lobby auf beiden Seiten denselben Kopf
  await B.click("#btnLobbyHead"); await tippe("bolt"); await beimHost("bolt"); await A.evaluate(async () => (await import("/js/app/online.js")).hostStart());
  await B.waitForFunction(() => window.__kd.mode === "guest"); assert.deepEqual(await B.evaluate(() => window.__kd.cfg.chars), ["kalle", "bolt"]); assert.equal(await eigen(), "yuki");
  await A.evaluate(async () => (await import("/js/app/online.js")).leaveMatch()); await B.waitForFunction(() => window.__kd.screen === "lobby");
  assert.deepEqual(await Promise.all([A, B].map(p => p.textContent("#vsCh1"))), Array(2).fill(await A.textContent("#vsCh1"))); assert.match(await B.textContent("#vsCh1"), /Bolt/);
  assert.deepEqual(a.errors.filter(e => !e.includes("TUNNEL")), []);
});

test("Lobby: gesperrte Arena zeigt ein Schloss, ein Tipp sagt Preis oder Level und wählt nichts", async () => {
  const { page, errors } = await openPage(env, VIEW, { init: [MOCK], save: { level: 12 } });
  await page.evaluate(async () => (await import("/js/ui/screens/online.js")).openOnline()); await page.click("#btnHost"); await page.waitForTimeout(300);
  const zu = page.locator('#segLobbyArena [aria-disabled="true"]'), n = await zu.count(); assert.ok(n > 1); assert.equal(await page.locator("#segLobbyArena svg").count(), n);
  const arena = await page.evaluate(() => window.__kd.netCfg.arena), soll = await page.evaluate(async () => { const { ARENAS } = await import("/js/content/config.js"), { arenaLock } = await import("/js/ui/screens/setup.js"); return ARENAS.map(arenaLock).filter(Boolean); });
  assert.ok(soll.some(x => /Münzen/.test(x)) && soll.some(x => /Level/.test(x)), soll.join(", "));
  for (const re of [/Münzen/, /Level/]) { const i = soll.findIndex(x => re.test(x)); await zu.nth(i).click({ force: true }); assert.ok((await zu.nth(i).textContent()).endsWith(" · " + soll[i])); }
  assert.equal(await page.evaluate(() => window.__kd.netCfg.arena), arena);
  assert.deepEqual(errors.filter(e => !e.includes("TUNNEL")), []);
});
