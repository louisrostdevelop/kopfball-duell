// Online-Spiel nach einem App-Neustart fortsetzen (Seite geschlossen und neu geöffnet): Gast, Host, Lobby,
// bewusst verlassen, „Verlassen“ in der Warte-Leiste. PeerJS ist durch einen lokalen Ersatz ersetzt.
// Neustart mitten im Spiel (Gast, Host, nach dem Abpfiff) mit Prüfsummen: rbresume.test.mjs.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { start, openPage, closeAll, goSilent, pickMode, setHidden } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const VIEW = { viewport: { width: 1100, height: 620 } };
const MOCK = { path: fileURLToPath(new URL("./mockpeer.js", import.meta.url)) };
const kd = (p, f) => p.evaluate(f);

async function lobby() {
  const a = await openPage(env, VIEW, { init: [MOCK] });
  const A = a.page;
  await A.click("#modeCard"); await A.waitForTimeout(200); await pickMode(A, "online"); await A.waitForTimeout(200); await A.click("#btnPlay"); await A.waitForTimeout(200);
  await A.click("#btnHost"); await A.waitForTimeout(500);
  const code = (await A.textContent("#lobbyCode")).trim();
  const B = await a.ctx.newPage(); const bErr = []; B.on("pageerror", e => bErr.push("Gast: " + e.message));
  await B.goto(env.url + "/index.html?join=" + code); await B.waitForTimeout(2500);
  if (await B.locator("#modalOk").isVisible()) await B.click("#modalOk");
  return { a, A, B, code, bErr };
}
async function match() {
  const l = await lobby();
  await l.A.click("#btnLobbyStart");
  await l.A.waitForFunction(() => window.__kd.st && window.__kd.st.ph === "play", null, { timeout: 20000 });
  await l.B.waitForFunction(() => window.__kd.mode === "guest" && window.__kd.rb && window.__kd.rb.peer.frame > 20, null, { timeout: 10000 });
  return l;
}
// neue Seite im selben Browser (gleicher Gerätespeicher) = App neu geöffnet
async function reopen(ctx) {
  const P = await ctx.newPage(); const err = []; P.on("pageerror", e => err.push(e.message));
  await P.goto(env.url + "/index.html"); return { P, err };
}

test("Lobby: Host startet die App neu, derselbe Raum ist wieder offen und der Gast bleibt drin", async () => {
  const { a, A, B, code, bErr } = await lobby();
  assert.equal(await kd(B, () => window.__kd.screen), "lobby");
  await A.waitForTimeout(1200);
  await kd(A, () => window.__mockDrop()); await A.close();   // Verbindung bricht ab wie beim Schließen
  const { P: D, err } = await reopen(a.ctx);
  await D.waitForFunction(c => document.getElementById("lobbyCode").textContent.trim() === c, code, { timeout: 15000 });
  await D.waitForFunction(() => window.__kd.opp && window.__kd.opp.name, null, { timeout: 25000 });
  await B.waitForFunction(() => window.__kd.netWait === null, null, { timeout: 10000 });
  assert.equal(await kd(B, () => window.__kd.screen), "lobby", "Gast ist wieder in der Lobby");
  await B.waitForSelector("#netWaitBox", { state: "hidden", timeout: 3000 });
  assert.deepEqual([...err, ...bErr], []);
});

test("Bewusst verlassen: beim nächsten Start kein Zurückverbinden, die andere Seite wartet nicht", async () => {
  const { a, A, B } = await match();
  await kd(B, async () => (await import("/js/app/game.js")).quitToMenu());
  await A.waitForTimeout(1500);
  assert.deepEqual(await kd(A, () => [window.__kd.screen, window.__kd.netWait]), ["lobby", null], "Host sofort in der Lobby");
  await B.close();
  const { P: C, err } = await reopen(a.ctx);
  await C.waitForTimeout(3000);
  assert.deepEqual(await kd(C, () => [window.__kd.screen, window.__kd.mode, window.__kd.netWait]), ["home", "demo", null]);
  assert.deepEqual(err, []);
});

test("Warte-Leiste: „Verlassen“ beendet das Warten (Host zurück in die Lobby)", async () => {
  const { a, A, B } = await match();
  await kd(B, () => window.__mockDrop()); await B.close();
  await A.waitForSelector("#netWaitBox", { state: "visible", timeout: 12000 });
  await A.click("#netWaitLeave"); await A.waitForTimeout(500);
  assert.deepEqual(await kd(A, () => [window.__kd.screen, window.__kd.netWait]), ["lobby", null]);
  await A.waitForSelector("#netWaitBox", { state: "hidden", timeout: 3000 });
  assert.deepEqual(a.errors.filter(e => !e.includes("TUNNEL")), []);
});

test("Pausemenü offen: Gast startet neu, der Host wartet und das Spiel geht weiter", async () => {
  const { a, A, B } = await match();
  await A.click("#btnPause"); await A.waitForTimeout(300);
  assert.equal(await kd(A, () => window.__kd.screen), "pause");
  await B.close();
  const { P: C, err } = await reopen(a.ctx);
  await C.waitForFunction(() => window.__kd.mode === "guest" && !window.__kd.netWait && !!window.__kd.rb, null, { timeout: 25000 });
  assert.deepEqual(await kd(A, () => [window.__kd.mode, window.__kd.st.ph]), ["host", "play"], "Host nicht in die Lobby geflogen");
  assert.deepEqual([...a.errors.filter(e => !e.includes("TUNNEL")), ...err], []);
});

test("Zweiter Tab, während das Spiel im ersten (im Hintergrund) läuft: kein Übernehmen", async () => {
  const { a, A, B } = await match();
  // erster Tab (Gast) geht in den Hintergrund
  await kd(B, () => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await A.waitForTimeout(600);
  const { P: D, err } = await reopen(a.ctx);
  await D.waitForTimeout(3000);
  assert.deepEqual(await kd(D, () => [window.__kd.mode, window.__kd.netWait]), ["demo", null], "neuer Tab startet normal");
  assert.deepEqual(await kd(B, () => [window.__kd.mode, window.__kd.netWait]), ["guest", null], "erster Tab spielt weiter");
  assert.equal(await kd(A, () => window.__kd.netWait), null, "Host merkt nichts");
  assert.deepEqual(err, []);
});

test("Nach dem Abpfiff: Host startet neu und landet in derselben Lobby, nicht im beendeten Spiel", async () => {
  const { a, A, B, code } = await match();
  await B.evaluate(() => { window.__kd.testTrustFix = true; });   // Bast nimmt die vorgegebene Korrektur an (sonst unplausibel)
  await kd(A, async () => (await import("/js/app/rbnet.js")).rbForce(st => { st.s = [1, 0]; st.t = 0.3; }));
  await A.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 15000 });
  await B.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 15000 });
  const games = await kd(A, async () => (await import("/js/app/profile.js")).S.stats.games);
  await A.waitForTimeout(1200);
  await A.close();
  const { P: D, err } = await reopen(a.ctx);
  await D.waitForFunction(c => window.__kd.screen === "lobby" && document.getElementById("lobbyCode").textContent.trim() === c, code, { timeout: 15000 });
  await D.waitForFunction(() => window.__kd.opp && window.__kd.opp.name, null, { timeout: 25000 });
  await B.waitForFunction(() => window.__kd.screen === "lobby" && window.__kd.netWait === null, null, { timeout: 10000 });
  assert.equal(await kd(D, () => window.__kd.mode), "demo", "kein Spiel fortgesetzt");
  assert.equal(await kd(D, async () => (await import("/js/app/profile.js")).S.stats.games), games, "Spiel nicht doppelt gezählt");
  assert.deepEqual(err, []);
});

test("Nach „Verlassen“ bleibt der Raum offen: ein neuer Gast kommt mit demselben Code rein", async () => {
  const { a, A, B, code } = await match();
  await kd(B, () => window.__mockDrop()); await B.close();
  await A.waitForSelector("#netWaitBox", { state: "visible", timeout: 12000 });
  await A.click("#netWaitLeave");
  await A.waitForFunction(() => window.__kd.screen === "lobby", null, { timeout: 3000 });
  await A.waitForTimeout(1500);
  const E = await a.ctx.newPage(); const err = []; E.on("pageerror", e => err.push(e.message));
  await E.goto(env.url + "/index.html?join=" + code.toUpperCase());
  await A.waitForFunction(() => window.__kd.opp && window.__kd.opp.name, null, { timeout: 15000 });
  await E.waitForFunction(() => window.__kd.screen === "lobby" && window.__kd.opp, null, { timeout: 5000 });
  assert.deepEqual([...a.errors.filter(e => !e.includes("TUNNEL")), ...err], []);
});

test("Einladungslink in einen anderen Raum geht vor dem Zurückverbinden", async () => {
  const { a, B } = await match();
  await B.close();
  const C = await a.ctx.newPage(); const err = []; C.on("pageerror", e => err.push(e.message));
  await C.goto(env.url + "/index.html?join=ZZZZ"); await C.waitForTimeout(2500);
  assert.equal(await C.inputValue("#codeIn"), "ZZZZ");
  assert.equal(await kd(C, () => localStorage.getItem("headstars-net-guest")), null, "alte Sitzung verworfen");
  assert.deepEqual(err, []);
});

test("18 s im Hintergrund-Tab (Gast, dann Host): die andere Seite wartet, danach geht dasselbe Spiel weiter", async () => {
  const { a, A, B, bErr } = await match();
  for (const [away, there, name] of [[B, A, "Gast"], [A, B, "Host"]]) {
    const ep = await kd(there, () => window.__kd.rb.ep);
    await setHidden(away, true);
    await there.waitForTimeout(18000);
    assert.ok(await kd(there, () => !!window.__kd.netWait), name + " verdeckt: die andere Seite wartet");
    const f = await kd(there, () => window.__kd.rb.peer.frame);
    await setHidden(away, false);
    for (const p of [A, B]) await p.waitForFunction(x => !window.__kd.netWait && window.__kd.rb && window.__kd.rb.peer.frame > x + 60 && !window.__kd.dropTried, f, { timeout: 15000 });
    assert.deepEqual(await Promise.all([A, B].map(p => kd(p, () => [window.__kd.mode, window.__kd.rb.ep]))), [["host", ep], ["guest", ep]], name + " zurück: dieselbe Sitzung");
  }
  assert.deepEqual([...a.errors.filter(e => !e.includes("TUNNEL")), ...bErr], []);
});

test("Lobby: Absturz ohne sauberes Schließen fällt nach etwa 8 s auf; ein verdeckter Tab gilt als da", async () => {
  const { A, B } = await lobby();
  await setHidden(B, true); await A.waitForTimeout(11000);
  assert.ok(await kd(A, () => !!window.__kd.opp), "Gast nur verdeckt: noch da");
  await setHidden(B, false);
  await setHidden(A, true); await B.waitForTimeout(11000);
  assert.equal(await kd(B, () => window.__kd.netWait), null, "Host nur verdeckt: noch da");
  await setHidden(A, false);
  await goSilent(B);
  await A.waitForFunction(() => !window.__kd.opp, null, { timeout: 12000 });
  assert.match(await A.textContent("#lobbyNote"), /weg|verlassen|wartet|Freund|Kumpel/i);
});

test("Lobby: Host stürzt ab und kommt wieder, der Gast merkt es und tritt von selbst wieder bei", async () => {
  const { a, A, B, code } = await lobby();
  await A.waitForTimeout(1200);
  await goSilent(A); await A.close();
  const { P: D } = await reopen(a.ctx);
  await D.waitForFunction(c => document.getElementById("lobbyCode").textContent.trim() === c, code, { timeout: 15000 });
  await D.waitForFunction(() => window.__kd.opp && window.__kd.opp.name, null, { timeout: 25000 });
  assert.equal(await kd(B, () => window.__kd.screen), "lobby");
});

test("Ergebnis: Host stürzt ab, der Gast merkt es", async () => {
  const { A, B } = await match();
  await B.evaluate(() => { window.__kd.testTrustFix = true; });
  await kd(A, async () => (await import("/js/app/rbnet.js")).rbForce(st => { st.s = [1, 0]; st.t = 0.3; }));
  for (const p of [A, B]) await p.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 15000 });
  await goSilent(A);
  await B.waitForFunction(() => !!window.__kd.netWait, null, { timeout: 12000 });
});

test("Host lädt zwischen Abpfiff und Ergebnis neu: der Gast landet in der Lobby, nicht im Menü", async () => {
  const { A, B } = await match();
  await B.evaluate(() => {
    window.__kd.testTrustFix = true; window.__seen = [];
    setInterval(() => { const s = window.__kd.screen; if (window.__seen.at(-1) !== s) window.__seen.push(s); }, 10);
  });
  await kd(A, async () => {
    const R = await import("/js/app/rbnet.js");
    const iv = setInterval(() => { if (window.__kd.rb && window.__kd.rb.ended && R.rbRemoteDone()) { clearInterval(iv); location.reload(); } }, 5);
    R.rbForce(st => { st.s = [1, 0]; st.t = 0.3; });
  });
  await B.waitForFunction(() => window.__kd.screen === "lobby" && !window.__kd.netWait, null, { timeout: 25000 });
  assert.ok(!(await kd(B, () => window.__seen)).includes("home"), "nie im Menü: " + JSON.stringify(await kd(B, () => window.__seen)));
});

// Nur der Gast kommt wieder: der Gastgeber hat seinen Tab zu (hier derselbe Browser, darum seine Sitzung löschen).
// change: gesicherte Sitzung des Gasts vor dem Neustart ändern
async function onlyGuestBack({ a, A, B }, change = {}) {
  await A.close(); await B.close();
  const X = await a.ctx.newPage(); await X.goto(env.url + "/404.html");
  await X.evaluate(c => {
    localStorage.removeItem("headstars-net-host");
    const k = "headstars-net-guest"; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), ...c }));
  }, change);
  const r = await reopen(a.ctx); await X.close(); return r;
}
const guestSession = p => kd(p, () => localStorage.getItem("headstars-net-guest"));

test("Spiel vorbei, Gastgeber weg: der Gast startet neu und hat ein freies Menü, der Versuch endet still", async () => {
  const m = await match(), { A, B } = m;
  await B.evaluate(() => { window.__kd.testTrustFix = true; });
  await kd(A, async () => (await import("/js/app/rbnet.js")).rbForce(st => { st.s = [1, 0]; st.t = 0.3; }));
  for (const p of [A, B]) await p.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 15000 });
  await B.waitForFunction(() => JSON.parse(localStorage.getItem("headstars-net-guest")).phase === "lobby", null, { timeout: 5000 });
  const { P: C, err } = await onlyGuestBack(m);
  await C.waitForFunction(() => !!window.__kd.netWait, null, { timeout: 10000 });
  await kd(C, () => { window.__toasts = []; new MutationObserver(l => l.forEach(x => x.addedNodes.forEach(n => window.__toasts.push(n.textContent)))).observe(document.getElementById("toasts"), { childList: true }); });
  await C.waitForTimeout(500);
  assert.deepEqual(await kd(C, () => ["netWaitBox", "netWaitShade"].map(id => document.getElementById(id).hidden)), [true, true], "Menü nicht gesperrt");
  await C.waitForFunction(() => !window.__kd.netWait, null, { timeout: 13000 });
  await C.waitForTimeout(500);
  assert.deepEqual(await kd(C, () => [window.__kd.screen, window.__kd.mode, window.__toasts]), ["home", "demo", []]);
  assert.equal(await guestSession(C), null, "beim nächsten Start kein neuer Versuch");
  assert.deepEqual(err, []);
});

test("Lobby: Gast startet neu und ist wieder drin, ohne Sperre", async () => {
  const { a, A, B } = await lobby();
  await B.close();
  const { P: C, err } = await reopen(a.ctx);
  await C.waitForFunction(() => window.__kd.screen === "lobby" && window.__kd.opp && !window.__kd.netWait, null, { timeout: 12000 });
  assert.equal(await kd(A, () => !!window.__kd.opp), true, "Gastgeber sieht ihn");
  await C.waitForTimeout(11000);
  assert.equal(await kd(C, () => window.__kd.screen), "lobby", "bleibt drin, auch nach Ablauf des Versuchs");
  assert.deepEqual(err, []);
});

test("Stiller Wiederbeitritt endet, sobald der Gast etwas anderes beginnt: eigener Raum bleibt offen", async () => {
  const { P: C, err } = await onlyGuestBack(await lobby());
  await C.waitForFunction(() => !!window.__kd.netWait, null, { timeout: 10000 });
  await C.click("#btnPlay"); await C.waitForFunction(() => window.__kd.screen === "online" && !window.__kd.netWait, null, { timeout: 3000 });
  assert.equal(await guestSession(C), null);
  await C.click("#btnHost");
  await C.waitForFunction(() => /^[A-Z0-9]{4}$/.test(document.getElementById("lobbyCode").textContent.trim()), null, { timeout: 5000 });
  await C.waitForTimeout(11000);
  assert.deepEqual(await kd(C, async () => [window.__kd.screen, (await import("/js/app/services.js")).net.role()]), ["lobby", "host"]);
  assert.deepEqual(err, []);
});

test("Mitten im Spiel neu gestartet: gewartet wird nur, solange die andere Seite noch wartet", async () => {
  const { P: C, err } = await onlyGuestBack(await match(), { t: Date.now() - 25000, closing: true, gone: 0 });
  await C.waitForSelector("#netWaitBox", { state: "visible", timeout: 8000 });
  assert.ok(await kd(C, () => window.__kd.netWait.until - performance.now()) <= 10000, "Rest von 35 s ab dem Schließen");
  assert.match(await C.textContent("#netWaitTxt"), /Verbinde neu/, "man selbst war weg");
  await C.waitForFunction(() => !window.__kd.netWait, null, { timeout: 11000 });
  assert.deepEqual(await kd(C, () => [window.__kd.screen, window.__kd.resumePending]), ["home", false]);
  assert.deepEqual(err, []);
});
