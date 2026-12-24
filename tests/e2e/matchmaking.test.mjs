// Gegnersuche über den Server: zwei Spieler suchen Ranked, werden gepaart, verbinden sich (PeerJS-Ersatz),
// spielen, melden beide dasselbe Ergebnis, der Server wertet (Elo). Dazu: Ranked ohne Konto gesperrt.
// Läuft gegen tools/dev-backend.mjs auf lokalem Postgres; ohne Postgres übersprungen.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, readdirSync, chmodSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { start, openPage, closeAll, pickMode, setHidden } from "./lib.mjs";

const hasPg = existsSync("/usr/lib/postgresql") && readdirSync("/usr/lib/postgresql").length > 0;
const DB_SCRIPT = new URL("../../supabase/local/start-db.sh", import.meta.url).pathname;
const MOCK = { path: fileURLToPath(new URL("./mockpeer.js", import.meta.url)) };
const VIEW = { viewport: { width: 1100, height: 620 } };
let env, be, dir;

before(async () => {
  if (!hasPg) return;
  dir = mkdtempSync(join(tmpdir(), "kd-mm-")); chmodSync(dir, 0o777);
  const dbUrl = execFileSync("bash", [DB_SCRIPT, dir, "55443"], { encoding: "utf8" }).trim().split("\n").pop();
  const { startDevBackend } = await import("../../tools/dev-backend.mjs");
  be = await startDevBackend({ dbUrl, port: 0 });
  env = await start();
});
afterEach(t => closeAll(env, t));
after(async () => {
  if (!hasPg) return;
  await env.close(); await be.close();
  execFileSync("bash", [DB_SCRIPT, "stop", dir]); rmSync(dir, { recursive: true, force: true });
});

const db = async (sql, args = []) => (await be.pool.query(sql, args)).rows;
const until = async (fn, ms = 8000) => { const t = Date.now(); for (;;) { const v = await fn(); if (v) return v; if (Date.now() - t > ms) return v; await new Promise(r => { setTimeout(r, 150); }); } };
const userId = page => until(() => page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k) || "null"); return s && s.user && s.user.id; }, page.__key));
async function closeModal(p) { for (let i = 0; i < 3; i++) { await p.waitForTimeout(400); if (await p.locator("#modalOk").isVisible()) await p.click("#modalOk"); } }
// Server-Stand neu holen (nach Änderungen direkt in der Datenbank)
const resync = p => p.evaluate(async () => { const a = await import("/js/app/account.js"); const s = await import("/js/app/services.js"); a.applyState(await s.server.state()); });

// Spielstand (und Restzeit) beim Host ändern: als Korrektur, die beide Seiten übernehmen. Die Gegnersuche kennt keine
// Korrektur (das Spiel würde ungültig), deshalb erst auf beiden Seiten die Test-Umgehung; ohne new Function (CSP).
// Dabei kommt das Spiel zur Ruhe: Es läuft nebenher weiter, und im Zug und auf dem Jahrmarkt fiele sonst in jedem dritten Spiel ohne
// jede Eingabe ein echtes Tor. Hindernisse und Kugeln weg, der Ball liegt in der Mitte und wird nicht hochgeworfen (st.lie)
const trust = (...ps) => Promise.all(ps.map(p => p.evaluate(() => { window.__kd.testTrustFix = true; })));
const setState = async (p, g, s, t) => {
  await trust(p, g);
  await p.evaluate(async ([s2, t2]) => (await import("/js/app/rbnet.js")).rbForce(st => {
    const b = st.b, x = (st.p[0].x + st.p[1].x) / 2, y = 640 - b.r;
    st.s = s2; if (t2 !== null) st.t = t2;
    if (st.ph === "goal" || st.ph === "ko") { st.ph = "play"; st.pt = 0; }
    Object.assign(st, { obs: [], pu: [], puT: 999, lie: -999, lieX: x, lieY: y }); Object.assign(b, { x, y, vx: 0, vy: 0 });
  }), [s, t ?? null]);
};
const inGame = () => window.__kd.mode === "guest" && !window.__kd.netWait && window.__kd.rb && window.__kd.rb.peer.frame > 20 && window.__kd.mm && window.__kd.mm.match;

test("Ranked: suchen, gepaart, spielen, gewertet", { skip: !hasPg && "kein Postgres" }, async () => {
  const q = `?backend=${be.url.replace("127.0.0.1", "localhost")}&key=dev`;
  const a = await openPage(env, VIEW, { init: [MOCK], query: q });
  const A = a.page; A.__key = "kopfball-duell-session-dev";
  const ida = await userId(A);
  const B = await a.ctx.newPage(); B.__key = "kopfball-duell-session-dev-b";
  const errs = [...a.errors]; B.on("pageerror", e => errs.push("B: " + e.message));
  await B.goto(env.url + "/index.html" + q + "&as=b"); await B.waitForSelector("#loading.done", { state: "attached" });
  const idb = await userId(B);
  assert.ok(ida && idb && ida !== idb, "zwei verschiedene Konten");
  await closeModal(A); await closeModal(B);

  // Gast: Ranked gesperrt
  const rankedCard = p => p.textContent("#modeGrid [data-mode=ranked]");
  const openModes = async p => { await p.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("modes")); await p.waitForTimeout(300); };
  await openModes(A);
  assert.match(await rankedCard(A), /Level 5|Konto nötig/);

  // Beide: Konto (verknüpft) und Level 6
  await db("update auth.users set is_anonymous = false, email = id::text || '@test' where id in ($1, $2)", [ida, idb]);
  await db("update game.players set level = 6 where id in ($1, $2)", [ida, idb]);
  await db("insert into game.ratings (player_id, season_id, mmr, games, wins) select x, 1, 1000, 10, 5 from unnest(array[$1, $2]::uuid[]) x", [ida, idb]);   // schon eingestuft
  // A besitzt (auf dem Server) Schuhe 4 und trägt sie, dazu eine Torexplosion, die A gar nicht hat: der Server lässt nur Echtes durch
  await db("insert into game.inventory (player_id, item_id, source) values ($1, 'shoes:4', 'test')", [ida]);
  for (const p of [A, B]) { await resync(p); await openModes(p); }
  await A.evaluate(async () => { const p = await import("/js/app/profile.js"); p.S.equip.shoes = "shoes:4"; p.S.equip.goalfx = "goalfx:8"; p.S.cos.push("goalfx:8"); });
  assert.match(await rankedCard(A), /Bronze · 1000/);
  assert.match(await until(async () => { const x = await rankedCard(A); return /online|ruhig|im Spiel|sucht|suchen/.test(x) && x; }), /online|ruhig|im Spiel|sucht|suchen/, "Aktivität in der Modus-Wahl");
  // Ranked wählen und spielen: startet direkt die Suche
  await pickMode(A, "ranked"); await A.waitForTimeout(200); await A.click("#btnPlay"); await A.waitForTimeout(300);
  assert.equal(await A.evaluate(() => window.__kd.screen), "search");
  // allein in der Suche: Hinweis, dass sonst niemand sucht (Zahl kommt vom Server)
  assert.match(await until(async () => (await A.textContent("#srOpp")) || false), /sucht sonst niemand/);
  await B.bringToFront(); await pickMode(B, "ranked"); await B.waitForTimeout(200); await B.click("#btnPlay");
  // gepaart und verbunden: beide im Spiel
  const playing = await until(async () => (await Promise.all([A, B].map(p => p.evaluate(() => ["host", "guest"].includes(window.__kd.mode) && window.__kd.screen === null)))).every(Boolean), 20000);
  assert.ok(playing, "beide im Spiel: " + JSON.stringify(await Promise.all([A, B].map(p => p.evaluate(() => [window.__kd.mode, window.__kd.screen, window.__kd.mm && window.__kd.mm.state])))));
  const m = (await db("select id, p1, p2, mode, status from game.matches where p1 in ($1, $2) order by created_at desc limit 1", [ida, idb]))[0];
  assert.equal(m.mode, "ranked");
  const host = m.p1 === ida ? A : B;
  let guest = host === A ? B : A;
  assert.equal(await host.evaluate(() => window.__kd.mode), "host");
  // Anpfiff beim Server gemeldet: ab jetzt lässt sich das Spiel nicht mehr per Abbruch ungültig machen
  assert.ok(await until(async () => (await db("select started_at from game.matches where id = $1", [m.id]))[0].started_at), "Anpfiff gemeldet");
  const abort = await guest.evaluate(async id => { try { await (await import("/js/app/services.js")).server.matchAbort(id); return "ok"; } catch (e) { return String(e.message || e); } }, m.id);
  assert.match(abort, /too_late/, "kein Abbruch nach dem Anpfiff");
  // Kosmetik vom Server geprüft: Schuhe ja, Torexplosion (nicht besessen) nein; beide sehen dasselbe
  const ia = m.p1 === ida ? 0 : 1;
  for (const p of [A, B]) assert.deepEqual(await p.evaluate(i => [window.__kd.cfg.cos[i].shoes, window.__kd.cfg.cos[i].goalfx], ia), ["shoes:4", null]);

  // Gast schließt die App mitten im gewerteten Spiel und öffnet sie wieder: zurück im selben Spiel, keine Aufgabe gemeldet
  await setState(host, guest, [1, 0]);
  // der vorgegebene Stand muss beim Gast angekommen und älter sein als alles, was er beim Schließen sichert, sonst
  // lehnt der Host die Rückkehr zu Recht ab (eine feste Wartezeit sichert das unter Last nicht)
  const saved = () => guest.evaluate(() => { const r = window.__kd.rb, s = r.peer.session, at = s.stateAt(s.sync - 60); return !!at && at.s.join() === "1,0"; });
  assert.ok(await until(saved, 15000), "Stand beim Gast gesichert");
  const gq = q + (guest === B ? "&as=b" : "");
  await guest.close();
  guest = await a.ctx.newPage(); guest.on("pageerror", e => errs.push("Gast neu: " + e.message));
  await guest.goto(env.url + "/index.html" + gq);
  assert.ok(await until(() => guest.evaluate(inGame), 25000), "Gast wieder im Spiel: " + JSON.stringify([await status(m.id), await toasts(guest), await toasts(host), await guest.evaluate(() => [window.__kd.mode, window.__kd.screen, !!window.__kd.netWait])]));
  assert.equal(await guest.evaluate(() => !!window.__kd.rb), true, "mit Rollback");
  assert.deepEqual(await guest.evaluate(() => window.__kd.st.s), [1, 0]);
  assert.equal((await db("select status from game.matches where id = $1", [m.id]))[0].status, "open", "nicht als Aufgabe gewertet");

  // Host gewinnt 2:0, Abpfiff. Der Server wertet nur Spiele, die wirklich so lange liefen: Start zurückdatieren
  await db("update game.matches set created_at = now() - interval '2 minutes' where id = $1", [m.id]);
  await host.bringToFront();
  await host.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await setState(host, guest, [2, 0], 0.5);
  await guest.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  const settled = await until(async () => (await db("select status, result from game.matches where id = $1", [m.id]))[0].status === "settled", 20000);
  assert.ok(settled, "gewertet: " + JSON.stringify(await db("select status, report1, report2 from game.matches where id = $1", [m.id])));
  const r = await db("select player_id, mmr from game.ratings where season_id = 1 and player_id in ($1, $2) order by mmr desc", [m.p1, m.p2]);
  assert.deepEqual(r.map(x => x.player_id), [m.p1, m.p2], "Sieger vorne");
  assert.equal(r[0].mmr + r[1].mmr, 2000, "Elo: was einer gewinnt, verliert der andere");
  assert.match(await until(async () => { const t = await host.textContent("#endNote"); return /Wertung \+/.test(t) && t; }), /Wertung \+16/);

  // Nächster Gegner: wieder in der Suche
  const queued = async () => (await db("select count(*)::int n from game.match_queue where player_id = $1", [m.p1]))[0].n;
  await host.click("#btnEndAgain");
  assert.ok(await until(() => host.evaluate(() => window.__kd.screen === "search")), "wieder in der Suche: " + await host.evaluate(() => window.__kd.screen));
  assert.equal(await queued(), 1, "in der Warteschlange");
  await host.click("#srCancel");
  assert.ok(await until(async () => await queued() === 0), "aus der Warteschlange raus");
  assert.deepEqual(errs.filter(e => !/status of 400/.test(e)), []);
});

test("Ranked: Gast schließt, danach läuft noch ein Bild und die Geräteuhr springt zurück → dieselbe Sitzung geht weiter", { skip: !hasPg && "kein Postgres" }, async () => {
  const { a, host, guest, m, errs } = await pairUp("uhr", null, "ranked");
  const ep = await guest.evaluate(() => window.__kd.rb.ep), url = guest.url();
  // zwischen „pagehide“ und dem Ende des Tabs laufen Bilder weiter
  await guest.evaluate(() => { dispatchEvent(new PageTransitionEvent("pagehide")); });
  await guest.waitForTimeout(1300);
  assert.equal(await guest.evaluate(() => JSON.parse(localStorage.getItem("headstars-net-guest")).closing), true, "bleibt als schließend gesichert");
  await guest.close();
  const back = await a.ctx.newPage(); back.on("pageerror", e => errs.push("Gast neu: " + e.message));
  // Uhr der neuen Seite: beim Laden 1,3 s vor dem gesicherten Zeitpunkt
  await back.addInitScript(() => { const s = JSON.parse(localStorage.getItem("headstars-net-guest") || "null"), now = Date.now.bind(Date), off = s ? now() - s.t + 1300 : 0; Date.now = () => now() - off; });
  await back.goto(url);
  assert.ok(await until(() => back.evaluate(inGame), 25000), "Gast wieder im Spiel: " + JSON.stringify(await status(m.id)));
  assert.equal(await back.evaluate(() => window.__kd.rb.ep), ep, "ohne neuen Stand");
  assert.equal(await host.evaluate(() => window.__kd.rb.ep), ep);
  assert.equal((await status(m.id)).status, "open", "nicht als Aufgabe gewertet");
  assert.deepEqual(errs.filter(e => !/status of 400/.test(e)), []);
});

test("Manipulierter Start: Gast lehnt ab, Spiel beim Server ungültig, nichts hängt", { skip: !hasPg && "kein Postgres" }, async () => {
  const q = `?backend=${be.url.replace("127.0.0.1", "localhost")}&key=dev`;
  const a = await openPage(env, VIEW, { init: [MOCK], query: q });
  const A = a.page; A.__key = "kopfball-duell-session-dev";
  const ida = await userId(A);
  const B = await a.ctx.newPage(); B.__key = "kopfball-duell-session-dev-d";
  const errs = [...a.errors]; B.on("pageerror", e => errs.push("B: " + e.message));
  await B.goto(env.url + "/index.html" + q + "&as=d"); await B.waitForSelector("#loading.done", { state: "attached" });
  const idb = await userId(B);
  await closeModal(A); await closeModal(B);
  await db("update game.players set level = 6 where id in ($1, $2)", [ida, idb]);
  for (const p of [A, B]) {
    await resync(p);
    // Host (wer es wird, entscheidet der Server) schiebt sich die volle Super-Leiste in den Startzustand
    await p.evaluate(() => { window.__kd.testPatch = st => { st.p[0].meter = 100; st.p[0].full = true; }; });
  }
  for (const p of [A, B]) { await p.bringToFront(); await p.evaluate(async () => (await import("/js/app/matchmaking.js")).findMatch("casual")); }
  const m = await until(async () => (await db("select id, p1, p2, status from game.matches where p1 in ($1, $2) order by created_at desc limit 1", [ida, idb]))[0], 15000);
  assert.ok(m, "gepaart");
  const guest = m.p1 === ida ? B : A;
  // Gast: abgebrochen mit Hinweis, nicht im Spiel; Server: Spiel ungültig (nicht offen bis zur Wartung)
  assert.ok(await until(() => guest.evaluate(() => !window.__kd.mm && window.__kd.screen === "online"), 30000), "Gast bricht ab: " + JSON.stringify(await guest.evaluate(() => [window.__kd.mode, window.__kd.screen, window.__kd.mm && window.__kd.mm.state])));
  assert.match(await guest.textContent("#netNote"), /konnte nicht starten/);
  assert.equal(await guest.evaluate(() => window.__kd.rb), null, "keine Sitzung beim Gast");
  assert.equal(await until(async () => (await db("select status from game.matches where id = $1", [m.id]))[0].status === "void" && "void"), "void", "Spiel ungültig");
  const row = (await db("select report1, report2, p2_started_at from game.matches where id = $1", [m.id]))[0];
  assert.deepEqual([row.report1, row.report2, row.p2_started_at], [null, null, null], "keine Meldung, Gast nie angepfiffen");
  assert.deepEqual(errs.filter(e => !/status of 400/.test(e)), []);
});

// Funkloch einer Seite (dead): window.__netOff schneidet die Spielverbindung ab, ohne dass sie sauber schließt
const DEAD = { content: `(() => { const B = window.BroadcastChannel; window.BroadcastChannel = class extends B {
  postMessage(m) { if (!window.__netOff) super.postMessage(m); }
  set onmessage(f) { super.onmessage = e => { if (!window.__netOff) f(e); }; } }; })();` };
// ganzes Netz einer Seite aus und wieder an (Spielverbindung und Server; der Browser meldet offline/online wie in echt)
async function network(p, on) {
  const cdp = p.__cdp || (p.__cdp = await p.context().newCDPSession(p));
  await p.evaluate(off => { window.__netOff = off; }, !on);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: !on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
}
// Zwei Seiten mit frischen Konten (as=tag), Level 6; Ranked: verknüpft und eingestuft
async function twoPlayers(tag, mode = "casual") {
  const q = `?backend=${be.url.replace("127.0.0.1", "localhost")}&key=dev`;
  const a = await openPage(env, VIEW, { init: [DEAD, MOCK], query: q });
  const A = a.page; A.__key = "kopfball-duell-session-dev-" + tag + "1";
  await A.goto(env.url + "/index.html" + q + "&as=" + tag + "1"); await A.waitForSelector("#loading.done", { state: "attached" });
  const ida = await userId(A);
  const B = await a.ctx.newPage(); B.__key = "kopfball-duell-session-dev-" + tag + "2";
  const errs = [...a.errors]; B.on("pageerror", e => errs.push("B: " + e.message));
  await B.goto(env.url + "/index.html" + q + "&as=" + tag + "2"); await B.waitForSelector("#loading.done", { state: "attached" });
  const idb = await userId(B);
  await closeModal(A); await closeModal(B);
  await db("update game.players set level = 6 where id in ($1, $2)", [ida, idb]);
  if (mode === "ranked") {
    await db("update auth.users set is_anonymous = false, email = id::text || '@test' where id in ($1, $2)", [ida, idb]);
    await db("insert into game.ratings (player_id, season_id, mmr, games, wins) select x, 1, 1000, 10, 5 from unnest(array[$1, $2]::uuid[]) x", [ida, idb]);   // schon eingestuft
  }
  for (const p of [A, B]) await resync(p);
  await db("delete from game.match_queue");   // wer in einem früheren Test noch suchte, ist weg
  return { a, A, B, ida, idb, errs, q };
}
// Beide gepaart, im Spiel und beim Server angepfiffen. prep(A, B): vor der Suche; der manipulierte Start (h2) und
// Paarungen ohne Anpfiff (x1 bis x6) kommen dann nicht ins Spiel
async function pairUp(tag, prep = null, mode = "casual", crash = null) {   // crash: diese Seite „stürzt“ mit dem Anpfiff ab
  const { a, A, B, ida, idb, errs, q } = await twoPlayers(tag, mode);
  if (prep) await prep(A, B);
  for (const p of [A, B]) { await p.bringToFront(); await p.evaluate(async md => (await import("/js/app/matchmaking.js")).findMatch(md), mode); }
  const m = await until(async () => (await db("select id, p1, p2 from game.matches where p1 in ($1, $2) order by created_at desc limit 1", [ida, idb]))[0], 15000);
  assert.ok(m, "gepaart");
  const host = m.p1 === ida ? A : B, guest = host === A ? B : A;
  if (crash) { await (crash === "host" ? host : guest).evaluate(() => { location.hash = "#crash"; }); return { a, host, guest, m, errs, q }; }
  if (["h2", "x1", "x2", "x3", "x4", "x5", "x6", "x7"].includes(tag)) return { a, host, guest, m, errs, q };
  assert.ok(await until(() => guest.evaluate(() => window.__kd.mode === "guest" && window.__kd.rb && window.__kd.rb.peer.frame > 60), 30000), "im Spiel");
  assert.ok(await until(async () => { const r = (await db("select p1_started_at, p2_started_at from game.matches where id = $1", [m.id]))[0]; return r.p1_started_at && r.p2_started_at; }), "beide angepfiffen");
  return { a, host, guest, m, errs, q };
}
const status = async id => (await db("select status, report1, report2 from game.matches where id = $1", [id]))[0];
const isVoid = id => until(async () => (await status(id)).status === "void", 15000);
// Ungültig durch den Gast (p2): beide melden desync, oder der manipulierte Host schweigt (bye nicht angekommen, Seite
// unter Last zu langsam) und die Wartung lässt die einseitige Meldung verfallen. Nie: Aufgabe oder Wertung
async function guestVoids(id) {
  const r = await until(async () => { const x = await status(id); return (x.status === "void" || (x.report2 && x.report2.desync)) && x; }, 20000);
  assert.ok(r, "Gast meldet desync: " + JSON.stringify(await status(id)));
  if (r.status === "open" && !(await until(async () => (await status(id)).status !== "open", 5000))) {
    await db("update game.matches set report2 = jsonb_set(report2, '{at}', to_jsonb(now() - interval '10 minutes')) where id = $1 and status = 'open' and report1 is null", [id]);
    await db("select game.maintenance()");
  }
  return isVoid(id);
}

test("Gegnersuche: Host gibt per Korrektur einen Stand vor → Spiel nicht synchron, beim Server ungültig", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m, errs } = await pairUp("v");
  await host.evaluate(async () => (await import("/js/app/rbnet.js")).rbForce(st => { st.s = [3, 0]; st.t = 0.5; }));
  assert.ok(await until(() => guest.evaluate(() => !window.__kd.mm && window.__kd.mode === "demo")), "Gast verlässt das Spiel");
  assert.match(await guest.textContent("#toasts"), /schiefgelaufen, es zählt nicht/);
  assert.ok(await until(() => host.evaluate(() => !window.__kd.mm && window.__kd.mode === "demo")), "Host auch (bye mit Grund)");
  assert.ok(await isVoid(m.id), "ungültig: " + JSON.stringify(await status(m.id)));
  const r = await status(m.id);
  assert.ok(r.report1.desync && r.report2.desync, "beide melden desync: " + JSON.stringify(r));
  assert.deepEqual(errs.filter(e => !/status of 400/.test(e)), []);
});

test("Gegnersuche: Host pfeift mitten im Spiel neu an bzw. schickt einen kaputten Start → ungültig statt Aufgabe", { skip: !hasPg && "kein Postgres" }, async () => {
  for (const [tag, attack] of [["n", "restart"], ["k", "broken"]]) {
    const { host, guest, m } = await pairUp(tag);
    await host.evaluate(async how => {
      if (how === "restart") (await import("/js/app/online.js")).hostStart();   // neue Spiel-Nr., ehrlicher 0:0-Start
      else (await import("/js/app/services.js")).net.send({ t: "start", resume: true, mid: window.__kd.mid, cfg: {} });
    }, attack);
    assert.ok(await until(() => guest.evaluate(() => !window.__kd.mm && window.__kd.mode === "demo")), attack + ": Gast verlässt das Spiel");
    assert.ok(await guestVoids(m.id), attack + ": ungültig, keine Aufgabe: " + JSON.stringify(await status(m.id)));
    assert.equal((await status(m.id)).report2 && (await status(m.id)).report2.forfeit, undefined, "keine Aufgabe gemeldet");
  }
});

test("Gegnersuche: Host trennt und antwortet auf die Wiederaufnahme mit einem eigenen Stand (Ball rast ins Tor) → ungültig", { skip: !hasPg && "kein Postgres" }, async () => {
  // ohne Prüfung fiele so ein Tor nach dem anderen
  const { host, guest, m } = await pairUp("r");
  await host.evaluate(async () => {
    const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js"), rb = await import("/js/app/rbnet.js");
    const send = msg => {
      if (msg && msg.t === "start" && msg.resume) {
        const st = rb.netState(rb.rbBestState()); st.b.vx = -1e6; st.b.vy = 0;
        const ep = (Date.now() % 1e9) + 7;
        msg = { ...msg, rb: { ep, st, d: 3, from: msg.rb && msg.rb.from } };
        rb.startRb({ ep, st: rb.netState(st), delay: 3 });
        sv.provide({ net: peer });   // nur einmal
      }
      peer.send(msg);
    };
    sv.provide({ net: { ...peer, send } });
    peer.drop();
  });
  assert.ok(await until(() => guest.evaluate(() => !window.__kd.mm && window.__kd.mode === "demo"), 20000), "Gast verlässt das Spiel");
  assert.ok(await isVoid(m.id), "ungültig: " + JSON.stringify(await status(m.id)));
});

// Stand vorgeben (Testhilfe), durchlaufen lassen, danach prüfen beide wieder wie im echten Spiel
async function score(host, guest, s) {
  await setState(host, guest, s);
  assert.ok(await until(() => guest.evaluate(s2 => window.__kd.st.s.join() === s2.join(), s), 5000), "Stand vorgegeben");
  await guest.waitForTimeout(2500);
  for (const p of [host, guest]) await p.evaluate(() => { window.__kd.testTrustFix = false; });
  await guest.waitForTimeout(1500);
}

test("Gegnersuche: Host trennt und dreht per Wiederaufnahme 2 s zurück (vor ein Tor des Gasts) → ungültig", { skip: !hasPg && "kein Postgres" }, async () => {
  // ein Stand, den der Gast exakt so hat, nur 2 s alt (noch im Ring von 256 Takten)
  const { host, guest, m } = await pairUp("z");
  await score(host, guest, [0, 2]);
  await host.evaluate(async () => {
    const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js"), rb = await import("/js/app/rbnet.js");
    const A = window.__kd, oldEp = A.rb.ep, f = A.rb.peer.session.sync - 120;
    const send = msg => {
      if (msg && msg.t === "start" && msg.resume) {
        const st = rb.netState(A.rb.peer.session.stateAt(f)), ep = (Date.now() % 1e9) + 7;
        msg = { ...msg, rb: { ep, st, d: 3, from: { ep: oldEp, f } } };
        rb.startRb({ ep, st: rb.netState(st), delay: 3 });
        sv.provide({ net: peer });
      }
      peer.send(msg);
    };
    sv.provide({ net: { ...peer, send } });
    peer.drop();
  });
  assert.ok(await until(() => guest.evaluate(() => !window.__kd.mm && window.__kd.mode === "demo"), 20000), "Gast verlässt das Spiel");
  assert.ok(await isVoid(m.id), "ungültig: " + JSON.stringify(await status(m.id)));
});

// Tor vorgeben (Testhilfe), dann prüfen beide wieder wie im echten Spiel; liefert den Takt davor
async function goal(host, guest, s) {
  await trust(host, guest);
  const F = await host.evaluate(async s2 => { const f0 = window.__kd.rb.peer.session.sync; (await import("/js/app/rbnet.js")).rbForce(st => { st.s = s2; }); return f0; }, s);
  assert.ok(await until(() => guest.evaluate(s2 => window.__kd.st.s.join() === s2.join(), s), 5000), "Tor angekommen");
  for (const p of [host, guest]) await p.evaluate(() => { window.__kd.testTrustFix = false; });
  return F;
}

test("Gegnersuche: Host trennt nach einem Tor des Gasts und dreht knapp davor zurück → ungültig", { skip: !hasPg && "kein Postgres" }, async () => {
  // innerhalb einer kurzen Rückschau-Grenze, aber vor dem Tor
  const { host, guest, m } = await pairUp("c");
  await guest.waitForTimeout(1500);
  const F = await goal(host, guest, [0, 1]);
  await host.evaluate(async F2 => {
    const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js"), rb = await import("/js/app/rbnet.js");
    const A = window.__kd;
    const send = msg => {
      if (msg && msg.t === "start" && msg.resume) {
        const oldEp = A.rb.ep, f = Math.max(F2 - 3, A.rb.peer.session.sync - 40);
        const st = rb.netState(A.rb.peer.session.stateAt(f)), ep = (Date.now() % 1e9) + 7;
        msg = { ...msg, rb: { ep, st, d: 3, from: { ep: oldEp, f } } };
        rb.startRb({ ep, st: rb.netState(st), delay: 3 });
        sv.provide({ net: peer });
      }
      peer.send(msg);
    };
    sv.provide({ net: { ...peer, send } });
    peer.drop();
  }, F);
  assert.ok(await until(() => guest.evaluate(() => !window.__kd.mm && window.__kd.mode === "demo"), 20000), "Gast verlässt das Spiel");
  assert.ok(await guestVoids(m.id), "ungültig: " + JSON.stringify(await status(m.id)));
});

test("Gegnersuche: Gast trennt nach einem Tor des Hosts und verlangt einen Stand knapp davor → ungültig", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("d");
  await guest.waitForTimeout(1500);
  const F = await goal(host, guest, [1, 0]);
  await guest.evaluate(async F2 => {
    const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js"), A = window.__kd;
    const send = msg => {
      if (msg && msg.t === "hello" && msg.resume) {
        msg = { ...msg, at: { ep: A.rb.ep, fs: [Math.max(F2 - 3, A.rb.peer.session.sync - 38)] } }; delete msg.rb;
        sv.provide({ net: peer });
      }
      peer.send(msg);
    };
    sv.provide({ net: { ...peer, send } });
    peer.drop();
  }, F);
  assert.ok(await until(() => host.evaluate(() => !window.__kd.mm && window.__kd.mode === "demo"), 20000), "Host verlässt das Spiel");
  assert.ok(await isVoid(m.id), "ungültig: " + JSON.stringify(await status(m.id)));
  assert.equal((await status(m.id)).report1.desync, "self", "Host hat es selbst erkannt");
});

test("Gegnersuche: Gast verlangt einen alten Stand (ohne Abriss bzw. nach eigenem Abriss) → abgelehnt bzw. ungültig", { skip: !hasPg && "kein Postgres" }, async () => {
  // Anfrage über die laufende Verbindung (mehrfach) bleibt unbeantwortet, das Spiel läuft weiter
  const { host, guest, m } = await pairUp("y");
  await score(host, guest, [2, 0]);
  const ep0 = await host.evaluate(() => window.__kd.rb.ep);
  for (let k = 0; k < 5; k++) {
    await guest.evaluate(async () => {
      const on = await import("/js/app/online.js"), peer = await import("/js/adapters/net/peerjs.js"), A = window.__kd;
      A.mm.ask = { mid: A.mid, at: performance.now() };
      peer.send(on.hello({ resume: A.mid, lv: 1, at: { ep: A.rb.ep, fs: [A.rb.peer.session.sync - 100] } }));
    });
    await guest.waitForTimeout(600);
  }
  await guest.waitForTimeout(1500);
  const h = await host.evaluate(() => ({ mm: !!window.__kd.mm, ep: window.__kd.rb && window.__kd.rb.ep, s: window.__kd.st.s }));
  assert.deepEqual(h, { mm: true, ep: ep0, s: [2, 0] }, "Host: keine neue Sitzung, Stand bleibt");
  assert.ok(await guest.evaluate(() => !!window.__kd.mm && window.__kd.rb.ep), "Gast spielt weiter");
  assert.equal((await status(m.id)).status, "open", "Spiel läuft weiter");
  // nach einem eigenen Abriss (neue Verbindung): ein Stand weit hinter dem endgültigen Takt des Hosts → ungültig
  await guest.evaluate(async () => {
    const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js"), A = window.__kd;
    const send = msg => {
      if (msg && msg.t === "hello" && msg.resume) {
        msg = { ...msg, at: { ep: A.rb.ep, fs: [A.rb.peer.session.sync - 100] } }; delete msg.rb;
        sv.provide({ net: peer });
      }
      peer.send(msg);
    };
    sv.provide({ net: { ...peer, send } });
    peer.drop();
  });
  assert.ok(await until(() => host.evaluate(() => !window.__kd.mm && window.__kd.mode === "demo"), 20000), "Host verlässt das Spiel");
  assert.ok(await isVoid(m.id), "ungültig: " + JSON.stringify(await status(m.id)));
  const r = await status(m.id);
  assert.equal(r.report1 && r.report1.desync, "self", "Host (p1) erkennt es selbst: " + JSON.stringify(r));
});

test("Gegnersuche: Gast startet die App neu, der Host setzt mit genau dem gesicherten Stand fort (ehrlich)", { skip: !hasPg && "kein Postgres" }, async () => {
  const { a, guest, m, errs, q } = await pairUp("g");
  await guest.waitForTimeout(2500);   // Gast sichert alle 0,25 s
  const gq = q + "&as=g" + (guest.__key.endsWith("1") ? "1" : "2"), key = guest.__key;
  await guest.close();
  const g2 = await a.ctx.newPage(); g2.__key = key; g2.on("pageerror", e => errs.push("Gast neu: " + e.message));
  await g2.goto(env.url + "/index.html" + gq);
  assert.ok(await until(() => g2.evaluate(inGame), 30000), "Gast wieder im Spiel: " + JSON.stringify(await g2.evaluate(() => [!!window.__kd.mm, window.__kd.mode, window.__kd.screen])));
  await g2.waitForTimeout(1500);
  assert.equal((await status(m.id)).status, "open", "Spiel läuft weiter");
  assert.deepEqual(errs.filter(e => !/status of 400/.test(e)), []);
});

test("Gegnersuche: Host startet die App neu, der Gast prüft den Stand und spielt weiter (ehrlich)", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m, errs } = await pairUp("w");
  await setState(host, guest, [1, 1]);
  await guest.waitForTimeout(3000);   // Korrektur auf beiden Seiten durch (danach gleiche Prüfsummen)
  // ab hier prüfen beide wie im echten Spiel
  for (const p of [host, guest]) await p.evaluate(() => { window.__kd.testTrustFix = false; });
  await guest.waitForTimeout(2000);
  const url = host.url(), ctx = host.context();
  await host.close();
  const h2 = await ctx.newPage(); h2.on("pageerror", e => errs.push("Host neu: " + e.message)); await h2.goto(url);
  // Dieselbe Sitzung geht weiter, wenn der Browser das Schließen noch meldet (sauber gesichert), sonst eine neue ab dem
  // gesicherten Stand. Wichtig ist, dass beide in derselben weiterspielen
  const ok = await until(async () => {
    const [h, g] = [await session(h2), await session(guest)];
    if (!h || !g || h.ep !== g.ep) return false;
    await guest.waitForTimeout(1000);
    const g1 = await session(guest);
    return !!g1 && g1.ep === g.ep && g1.sync > g.sync + 20;
  }, 40000);
  assert.ok(ok, "spielt weiter: " + JSON.stringify(await guest.evaluate(() => [!!window.__kd.mm, window.__kd.mode, window.__kd.screen])));
  for (const p of [h2, guest]) assert.deepEqual(await p.evaluate(() => window.__kd.st.s), [1, 1], "Stand auf beiden Seiten erhalten");
  assert.equal((await status(m.id)).status, "open", "Spiel läuft weiter");
  assert.deepEqual(errs.filter(e => !/status of 400/.test(e)), []);
});

const toasts = p => p.textContent("#toasts");
const age = (id, s) => db("update game.matches set created_at = created_at - make_interval(secs => $2), p1_started_at = p1_started_at - make_interval(secs => $2), p2_started_at = p2_started_at - make_interval(secs => $2) where id = $1", [id, s]);

test("Gegnersuche: nur die Spielverbindung reißt ab, beide melden „Gegner weg“ → ungültig, der Hinweis verspricht keinen Sieg", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("k1");
  await age(m.id, 60);
  await Promise.all([host, guest].map(p => p.evaluate(async () => {
    const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js");
    sv.provide({ net: { ...peer, join() {}, host() {} } });   // Direktverbindung gesperrt, Server erreichbar
  })));
  // erst trennen, wenn beide gesperrt sind: sonst verbindet sich eine Seite vorher neu
  await host.evaluate(async () => (await import("/js/adapters/net/peerjs.js")).drop());
  for (const p of [host, guest]) {
    assert.ok(await until(() => p.evaluate(() => !document.getElementById("netWaitBox").hidden)), "wartet auf den Gegner");
    await p.evaluate(() => document.getElementById("netWaitLeave").click());
    assert.match(await p.textContent("#endNote"), /Den Sieg bekommst wahrscheinlich du|wird nicht gewertet/);
  }
  for (const p of [host, guest]) {
    assert.ok(await until(async () => /nicht gewertet/.test(await p.textContent("#endNote")), 20000), "Ausgang wird gezeigt");
    assert.equal(await p.textContent("#endRewards"), "", "keine Münzen");
  }
  const r = await status(m.id);
  assert.deepEqual([r.status, r.report1.forfeit, r.report2.forfeit], ["void", true, true]);
});

// Wartezeit für einseitige Meldungen vorspulen, dann wertet die Wartung
async function lateSettle(id) {
  await db("update game.matches set report1 = jsonb_set(report1, '{at}', to_jsonb(now() - interval '10 minutes')) where id = $1 and report1 is not null", [id]);
  await db("update game.matches set report2 = jsonb_set(report2, '{at}', to_jsonb(now() - interval '10 minutes')) where id = $1 and report2 is not null", [id]);
  await db("select game.maintenance()");
}
const ratings = async m => { const r = await db("select player_id, mmr from game.ratings where season_id = 1 and player_id in ($1, $2)", [m.p1, m.p2]); return [m.p1, m.p2].map(p => r.find(x => x.player_id === p).mmr); };
const waits = p => until(() => p.evaluate(() => !!window.__kd.netWait), 20000);

test("Ranked: Gast hat kein Netz und drückt „Verlassen“, Netz wieder an → keine Meldung von ihm, der Host gewinnt 3:0 (+16/-16)", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("f1", null, "ranked");
  await score(host, guest, [3, 0]);
  await age(m.id, 60);
  await network(guest, false);
  assert.ok(await waits(guest), "Gast wartet"); assert.ok(await waits(host), "Host wartet");
  await guest.evaluate(() => document.getElementById("netWaitLeave").click());
  assert.ok(await until(async () => /Du warst offline/.test(await toasts(guest))), "Hinweis: " + await toasts(guest));
  await network(guest, true);
  await resync(guest); await guest.waitForTimeout(3000);   // Zeit zum Nachreichen: es gibt nichts
  assert.equal((await status(m.id)).report2, null, "Gast meldet den Host nicht als weg");
  await host.evaluate(() => document.getElementById("netWaitLeave").click());
  assert.ok(await until(async () => (await status(m.id)).report1), "Host meldet");
  await lateSettle(m.id);
  assert.equal((await status(m.id)).status, "settled"); assert.deepEqual(await ratings(m), [1016, 984]);
});

test("Ranked: 60 s Funkloch beim Gast ohne Eingriff → der Host gewinnt 3:0 (+16/-16)", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("f2", null, "ranked");
  await score(host, guest, [3, 0]);
  await age(m.id, 60);
  const t0 = Date.now();
  await network(guest, false);
  assert.ok(await until(() => guest.evaluate(() => !window.__kd.mm || window.__kd.mode === "demo"), 55000), "Gast gibt nach der Wartezeit auf");
  await guest.waitForTimeout(Math.max(0, 60000 - (Date.now() - t0)));
  await network(guest, true);
  await resync(guest); await guest.waitForTimeout(3000);
  const r = await until(async () => { const x = await status(m.id); return x.report1 && x; });
  assert.ok(r && r.report1.forfeit, "Host meldet „Gegner weg“"); assert.equal(r.report2, null, "Gast nicht");
  await lateSettle(m.id);
  assert.equal((await status(m.id)).status, "settled"); assert.deepEqual(await ratings(m), [1016, 984]);
});

// Eigene Unterbrechung, Netz (oder Tab) wieder da, die Spielverbindung noch nicht (__netOff): „Verlassen“ meldet nichts.
// how: „net“ Netz weg, bis die Warte-Leiste kommt · „off“ Verlassen noch ohne Netz · „tab“ 10 s in einem anderen Tab
async function cutAndQuit(p, other, how) {
  if (how === "tab") {
    await setHidden(p, true); await p.waitForTimeout(10000);
    await p.evaluate(() => { window.__netOff = true; }); await setHidden(p, false);
  } else await network(p, false);
  assert.ok(await waits(p), "wartet"); if (other) assert.ok(await waits(other), "Gegenseite wartet");
  const serverBack = () => p.__cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  if (how === "net") { await serverBack(); await until(() => p.evaluate(() => navigator.onLine)); await p.waitForTimeout(400); }
  await p.evaluate(() => document.getElementById("netWaitLeave").click());
  if (how === "off") await serverBack();
  await resync(p); await p.waitForTimeout(3000);
  assert.deepEqual(await p.evaluate(() => [window.__kd.mode, window.__kd.netWait]), ["demo", null], "zurück im Menü");
}
for (const [tag, who, how, what] of [["u1", "guest", "net", "Gast ohne Netz, Verlassen nach der Rückkehr"], ["u2", "host", "net", "Host ohne Netz, Verlassen nach der Rückkehr"],
  ["u3", "host", "off", "Host ohne Netz, Verlassen noch offline"], ["u4", "guest", "tab", "Gast 10 s in einem anderen Tab, dann Verlassen"]]) {
  test(`Ranked, 0:3 hinten: ${what} → er meldet nichts, der Wartende gewinnt (+16/-16)`, { skip: !hasPg && "kein Postgres" }, async () => {
    const { host, guest, m } = await pairUp(tag, null, "ranked"), p = who === "host" ? host : guest, other = p === host ? guest : host;
    await score(host, guest, who === "host" ? [0, 3] : [3, 0]);
    await age(m.id, 60);
    await cutAndQuit(p, other, how);
    const r = await status(m.id);
    assert.deepEqual([r.report1, r.report2], [null, null], "keine Meldung „Gegner weg“ von ihm");
    await other.evaluate(() => document.getElementById("netWaitLeave").click());
    assert.ok(await until(async () => { const x = await status(m.id); return who === "host" ? x.report2 : x.report1; }), "der Wartende meldet");
    await lateSettle(m.id);
    assert.equal((await status(m.id)).status, "settled"); assert.deepEqual(await ratings(m), who === "host" ? [984, 1016] : [1016, 984]);
  });
}
test("Ranked: beide hatten selbst kein Netz und gehen → keiner meldet, beide können neu suchen, das Spiel verfällt ohne Wertung", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("u5", null, "ranked");
  await score(host, guest, [3, 0]);
  await age(m.id, 60);
  await network(host, false);
  await cutAndQuit(guest, host, "net");
  await cutAndQuit(host, null, "net");
  const r = await status(m.id);
  assert.deepEqual([r.status, r.report1, r.report2], ["open", null, null]);
  await guest.evaluate(async () => (await import("/js/app/matchmaking.js")).findMatch("ranked"));
  assert.ok(await searching(guest), "neue Suche geht sofort");
  await age(m.id, 1800); await db("select game.maintenance()");
  assert.equal((await status(m.id)).status, "void"); assert.deepEqual(await ratings(m), [1000, 1000]);
  assert.deepEqual((await db("select game.match_strike(x, 1) a, game.match_strike(x, 2) b from game.matches x where id = $1", [m.id]))[0], { a: null, b: null }, "zählt nicht für die Ranked-Pause");
});

test("Nachgereichtes Ergebnis zählt nicht: Hinweis nur kurz nach dem Spiel, nicht Stunden später", { skip: !hasPg && "kein Postgres" }, async () => {
  const q = `?backend=${be.url.replace("127.0.0.1", "localhost")}&key=dev&as=t1`;
  const a = await openPage(env, VIEW, { query: q });
  const p = a.page; p.__key = "kopfball-duell-session-dev-t1";
  const id = await userId(p);
  const [{ id: other }] = await db("insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id");
  for (const [ago, shown] of [[6 * 3600e3, false], [20e3, true]]) {
    const [{ id: match }] = await db("insert into game.matches (mode, p1, p2, heads, status) values ('ranked', $1, $2, '{}', 'void') returning id", [id, other]);
    await p.evaluate(j => localStorage.setItem("kopfball-duell-pending-online-" + j.u, JSON.stringify([j])),
      { match, r: { score: [2, 0], duration: 90 }, info: { mode: "ranked", role: "host" }, u: id, t: Date.now() - ago });
    await resync(p); await p.evaluate(() => window.dispatchEvent(new Event("online")));
    assert.ok(await until(() => p.evaluate(u => localStorage.getItem("kopfball-duell-pending-online-" + u) === null, id)), "nachgereicht");
    const seen = await until(async () => /nicht gewertet/.test(await toasts(p)), shown ? 5000 : 2000);
    assert.equal(seen, shown, ago / 1000 + " s nach dem Spiel: " + await toasts(p));
  }
});

test("Gegnersuche: Gegner friert das Spiel ein (Pakete ohne Eingaben) → gilt als weg, wer bleibt, meldet es", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("h1");
  await age(m.id, 60);
  await guest.evaluate(async () => {
    const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js");
    sv.provide({ net: { ...peer, sendFast: d => peer.sendFast(d && d.t === "ri" ? { ...d, v: [] } : d) } });
  });
  assert.ok(await until(async () => /Verbindung hakt/.test(await toasts(host)), 8000), "Hinweis: " + await toasts(host));
  const r = await until(async () => { const x = await status(m.id); return x.report1 && x; }, 30000);
  assert.ok(r && r.report1.forfeit, "Host meldet „Gegner weg“: " + JSON.stringify(await status(m.id)));
  assert.equal(await host.evaluate(() => window.__kd.screen), "end");
});

test("Gegnersuche: Host behauptet den Anpfiff, pfeift aber nie an → Gast bricht rechtzeitig ab und verliert nichts", { skip: !hasPg && "kein Postgres" }, async () => {
  const { guest, m } = await pairUp("h2", async (A, B) => {
    for (const p of [A, B]) await p.evaluate(async () => {
      const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js");
      sv.provide({ net: { ...peer, send: d => { if (d.t !== "start") peer.send(d); } } });
    });
  });
  assert.ok(await until(async () => (await db("select p1_started_at from game.matches where id = $1", [m.id]))[0].p1_started_at), "Host meldet den Anpfiff");
  assert.ok(await until(() => guest.evaluate(id => window.__kd.mm && window.__kd.mm.state === "search" && window.__kd.mm.match !== id, m.id), 20000), "Gast gibt auf und sucht weiter");
  assert.ok(await isVoid(m.id), JSON.stringify(await status(m.id)));
});

test("Gegnersuche: Abbruch kommt erst beim dritten Versuch durch → die Suche läuft schon weiter, danach kein weiterer Abbruch", { skip: !hasPg && "kein Postgres" }, async () => {
  const sent = [];
  const { guest, m } = await pairUp("x5", async (A, B) => {
    for (const p of [A, B]) {
      await p.route("**/rpc/match_abort", r => { sent.push(r.request().postDataJSON()); return sent.length < 3 ? r.abort() : r.continue(); });
      await p.evaluate(async () => {
        const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js");
        sv.provide({ net: { ...peer, send: d => { if (d.t !== "start") peer.send(d); } } });
      });
    }
  });
  assert.ok(await until(() => sent.length > 0, 25000), "Gast bricht ab");
  assert.ok(await until(() => searching(guest), 2000), "sucht weiter, obwohl der Abbruch noch nicht ankam");
  // das neue Anmelden macht das alte Spiel schon ungültig (20261225120000_rejoin.sql), auch ohne den Abbruch
  assert.equal((await status(m.id)).status, "void"); assert.ok(sent.length < 3, "Abbruch noch unterwegs: " + sent.length);
  await guest.waitForTimeout(6000);   // länger als der größte Abstand der Versuche
  assert.deepEqual(sent, Array(3).fill({ match: m.id, why: "gone" }), "nur die nötigen Versuche, mit Grund (der Host trennt nach 8 s ohne Eingaben)");
  assert.ok(await searching(guest), "die neue Suche bleibt unberührt");
});

test("Gegnersuche: keine Verbindung und der Abbruch ist langsam → erst abbrechen, dann suchen, sonst liefen die zwei sofort wieder ineinander", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("x7", async (A, B) => {
    for (const p of [A, B]) {
      await p.route("**/rpc/match_abort", async r => { await new Promise(ok => { setTimeout(ok, 1000); }); await r.continue(); });
      await p.evaluate(async () => { const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js"); sv.provide({ net: { ...peer, host() {}, join() {} } }); });
    }
  });
  assert.ok(await until(async () => (await status(m.id)).status === "void", 35000), "abgebrochen");
  for (const p of [host, guest]) assert.ok(await until(() => searching(p), 8000), "sucht weiter");
  assert.equal(await avoided(m), 1, "die zwei werden eine Minute nicht gepaart");
  assert.equal((await db("select count(*)::int n from game.matches where p1 in ($1, $2)", [m.p1, m.p2]))[0].n, 1, "nicht gleich wieder gepaart");
});

test("Ranked: Verbindung zu schlecht und der Abbruch kommt nicht gleich durch → wird wiederholt, beide suchen weiter", { skip: !hasPg && "kein Postgres" }, async () => {
  const sent = [];
  const { host, guest, m } = await pairUp("x6", async (A, B) => {
    for (const p of [A, B]) {
      let n = 0;   // je Seite scheitern die ersten zwei Versuche
      await p.route("**/rpc/match_abort", r => { sent.push(r.request().postDataJSON()); return ++n < 3 ? r.abort() : r.continue(); });
      await p.evaluate(async () => { const { NET_CHECK } = await import("/js/app/netcode.js"); NET_CHECK.badMs = -1; NET_CHECK.rounds = 1; });
    }
  }, "ranked");
  assert.ok(await until(() => sent.length >= 2, 15000), "abgebrochen");
  assert.ok(await isVoid(m.id), JSON.stringify(await status(m.id)));
  assert.equal(await avoided(m), 1, "die zwei werden eine Weile nicht gepaart");
  for (const p of [host, guest]) assert.ok(await until(() => searching(p), 5000), "sucht weiter");
  assert.ok(sent.every(x => x.match === m.id && x.why === "ping"), JSON.stringify(sent));
});

test("Gegnersuche: Netz weg beim Melden → Ergebnis wird nach dem Neuladen nachgereicht und gewertet", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("m5");
  const block = r => r.abort();
  await host.route("**/rpc/report_match", block);
  await age(m.id, 120);
  for (const p of [host, guest]) await p.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await setState(host, guest, [2, 0], 0.5);
  assert.ok(await until(async () => /wird nachgereicht/.test(await host.textContent("#endNote")), 20000), "Hinweis: " + await host.textContent("#endNote"));
  assert.ok(await until(async () => (await status(m.id)).report2, 10000), "Gast hat gemeldet");
  assert.equal((await status(m.id)).status, "open");
  await host.reload(); await host.waitForSelector("#loading.done", { state: "attached" });
  await host.unroute("**/rpc/report_match", block);
  assert.ok(await until(async () => (await status(m.id)).status === "settled", 20000), "nachgereicht: " + JSON.stringify(await status(m.id)));
  assert.ok(await until(async () => /Ergebnis nachgereicht/.test(await toasts(host))), await toasts(host));
});

test("Gegnersuche: Name kommt vom Server, nicht vom Gegner; „Will Revanche“ mitten im Spiel bleibt ohne Wirkung", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("s3", async (A, B) => {
    for (const p of [A, B]) await p.evaluate(async () => {
      const sv = await import("/js/app/services.js"), peer = await import("/js/adapters/net/peerjs.js");
      sv.provide({ net: { ...peer, send: d => peer.send(d.t === "hello" || d.t === "welcome" ? { ...d, name: "ADMIN Team" } : d) } });
    });
  });
  for (const p of [host, guest]) {
    const [shown, srv] = await p.evaluate(() => [window.__kd.opp.name, window.__kd.mm.opp.name]);
    assert.equal(shown, srv.slice(0, 12)); assert.notEqual(shown, "ADMIN Team");
    assert.ok(!(await p.evaluate(() => window.__kd.names)).includes("ADMIN Team"), "Spielanzeige");
  }
  await host.waitForTimeout(3500);   // Hinweise vom Anpfiff weg
  await guest.evaluate(async () => { const peer = await import("/js/adapters/net/peerjs.js"); for (let i = 0; i < 50; i++) peer.send({ t: "rematch" }); });
  await host.waitForTimeout(600);
  assert.doesNotMatch(await toasts(host), /Revanche/);
  assert.equal(await host.evaluate(() => !!window.__kd.rematchWanted), false);
  assert.equal((await status(m.id)).status, "open");
});

const kicked = p => p.evaluate(() => ["host", "guest"].includes(window.__kd.mode) && !!window.__kd.rb);
// sucht (beim Server angemeldet): auf dem Suchbildschirm oder schon beim Aufwärmen
const searching = p => p.evaluate(() => (window.__kd.screen === "search" || window.__kd.mode === "warm") && window.__kd.mm && window.__kd.mm.state === "search" && !window.__kd.mm.rejoin);
// die Suche ist zu sehen, auch wenn die Anmeldung noch aussteht
const searchShown = p => p.evaluate(() => window.__kd.screen === "search" && !!window.__kd.mm && window.__kd.mm.state === "search");
const avoided = async m => (await db("select count(*)::int n from game.mm_avoid where a = least($1::uuid, $2::uuid) and b = greatest($1::uuid, $2::uuid) and until > now()", [m.p1, m.p2]))[0].n;

test("Gegnersuche: gefunden, während der Tab verdeckt ist → Tab-Titel meldet es, Anpfiff erst nach der Rückkehr", { skip: !hasPg && "kein Postgres" }, async () => {
  for (const [tag, who] of [["x1", "host"], ["x2", "guest"]]) {
    // beide verdeckt, dann kommt einer zurück: der andere fehlt noch
    const { host, guest, m } = await pairUp(tag, async (A, B) => { await setHidden(A, true); await setHidden(B, true); });
    for (const p of [host, guest]) assert.ok(await until(async () => /Gegner gefunden/.test(await p.title()), 5000), "Titel: " + await p.title());
    const late = who === "host" ? host : guest, there = late === host ? guest : host;
    await setHidden(there, false);
    assert.doesNotMatch(await there.title(), /gefunden/, "Titel wieder normal");
    await there.waitForTimeout(6000);
    assert.deepEqual([await kicked(host), await kicked(guest)], [false, false], "kein Anpfiff ohne Publikum");
    await setHidden(late, false);
    assert.ok(await until(async () => await kicked(host) && await kicked(guest), 12000), "Anpfiff, sobald beide da sind");
    assert.equal((await status(m.id)).status, "open");
    await closeAll(env);
  }
});

test("Gegnersuche: verdeckt und nicht zurück → vor dem Anpfiff abgebrochen, ohne Strafe; der andere sucht weiter", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("x3", async (A, B) => { await setHidden(A, true); await setHidden(B, true); });
  await setHidden(guest, false);
  assert.ok(await until(async () => (await status(m.id)).status === "void", 20000), "ungültig");
  assert.ok(await until(() => searching(guest), 5000), "Gast sucht weiter");
  assert.deepEqual(await host.evaluate(() => [window.__kd.screen, window.__kd.mm]), ["home", null], "der Verdeckte sucht nicht weiter");
  const strikes = (await db("select game.match_strike(x, 1) a, game.match_strike(x, 2) b, p1_started_at s from game.matches x where id = $1", [m.id]))[0];
  assert.deepEqual([strikes.a, strikes.b, strikes.s, await avoided(m)], [null, null, null, 0], "zählt für niemanden, keine Sperre");
  await setHidden(host, false);
  assert.match(await toasts(host), /du warst nicht da/);
});

test("Gegnersuche: Gegner schließt die Seite genau beim Paaren → der andere sucht gleich weiter, keine Sperre", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("x4", async (A, B) => { await setHidden(A, true); await setHidden(B, true); });   // hält die Paarung vor dem Anpfiff an
  await setHidden(guest, false);
  const t0 = Date.now();
  await host.close();
  assert.ok(await until(() => searching(guest), 9000), "sucht weiter: " + JSON.stringify(await guest.evaluate(() => [window.__kd.screen, window.__kd.mm && window.__kd.mm.state])));
  assert.ok(Date.now() - t0 < 9000, "nicht erst nach 25 s");
  assert.match(await toasts(guest), /Suche läuft weiter/);
  assert.deepEqual([(await status(m.id)).status, await avoided(m)], ["void", 0]);
});

test("Gegnersuche: Vermittlungsserver beim Paaren kurz weg → wird überbrückt, das Spiel kommt zustande", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest } = await pairUp("b8", async (A, B) => {
    for (const p of [A, B]) await p.evaluate(() => {
      const Real = window.Peer; window.__brokerErrs = 0;
      // wie PeerJS ohne Verbindung zum Server: Fehler „network“, Peer zerstört
      window.Peer = function (...a) {
        window.__t0 ??= performance.now();
        if (performance.now() - window.__t0 > 6000) return new Real(...a);
        const h = {}; setTimeout(() => { window.__brokerErrs++; (h.error || []).forEach(f => f({ type: "network" })); }, 100);
        return { on(e, f) { (h[e] ||= []).push(f); }, destroy() {}, reconnect() {}, destroyed: true };
      };
    });
  });
  for (const p of [host, guest]) assert.ok(await p.evaluate(() => window.__brokerErrs) >= 2, "Ausfall erlebt");
});

test("Gegnersuche: selbst lange verdeckt und die Gegenseite wartet nicht mehr → keine Aufgabe des Gegners melden", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("l1");
  await age(m.id, 60);
  await setHidden(guest, true);
  assert.ok(await until(() => host.evaluate(() => !!window.__kd.netWait), 15000), "Host wartet");
  await host.evaluate(() => document.getElementById("netWaitLeave").click());   // gibt auf (wie nach Ablauf seiner Wartezeit)
  assert.ok(await until(async () => (await status(m.id)).report1, 8000), "Host meldet");
  await guest.waitForTimeout(1500);
  await guest.evaluate(() => { const now = Date.now; Date.now = () => now() + 60000; });   // eine Minute weg
  await setHidden(guest, false);
  assert.ok(await until(() => guest.evaluate(() => window.__kd.mode === "demo"), 20000), "zurück im Menü");
  assert.match(await toasts(guest), /leider vorbei/);
  const r = await status(m.id);
  assert.deepEqual([r.status, r.report1.forfeit, r.report2], ["open", true, null], "die Meldung des Wartenden gilt");
});

// ---------- Aufwärmen während der Suche (js/app/warmup.js) ----------
const search = (p, mode = "casual") => p.evaluate(async m => (await import("/js/app/matchmaking.js")).findMatch(m), mode);
const warm = p => p.evaluate(() => window.__kd.mode === "warm" && window.__kd.screen === null);
const queued = async id => (await db("select count(*)::int n from game.match_queue where player_id = $1", [id]))[0].n;
/** Serveraufrufe einer Seite mitschreiben: { fn, body } */
const calls = p => { const l = []; p.on("request", r => { const m = /\/rpc\/(\w+)/.exec(r.url()); if (m) l.push({ fn: m[1], body: r.postDataJSON() }); }); return l; };
const events = l => l.filter(x => x.fn === "track").map(x => x.body);
/** Tor für Seite 0 erzwingen */
const shoot = p => p.evaluate(async () => { const { G, W } = await import("/js/content/config.js"); Object.assign(window.__kd.st.b, { x: W - 60, y: G - 60, vx: 900, vy: 0 }); });

test("Aufwärmen: startet nach 3 s, Tore ohne Folgen, Pause hält nur das Spiel an, Abbrechen trägt aus", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, ida, errs } = await twoPlayers("w1", "ranked");
  const own = () => A.evaluate(async () => { const { S } = await import("/js/app/profile.js"); const { coins, xp, level, gems, stats, ach, weekly, tasks, daily, heads, mode } = S; return JSON.stringify({ coins, xp, level, gems, stats, ach, weekly, tasks, daily, heads, mode }); });
  const progress = async () => JSON.stringify([await db("select p.level, p.xp, w.coins, w.gems from game.players p join game.wallets w on w.player_id = p.id where p.id = $1", [ida]), await db("select * from game.progress where player_id = $1", [ida])]);
  await A.bringToFront();
  const mine = await own(), server = await progress(), log = calls(A);
  await search(A, "ranked");
  await A.waitForTimeout(2000);
  assert.deepEqual(await A.evaluate(() => [window.__kd.mode === "warm", window.__kd.screen]), [false, "search"], "erst der Suchbildschirm");
  assert.ok(await until(() => warm(A), 3000), "nach etwa 3 s Aufwärmen");
  assert.match(await A.locator("#warmBar").innerText(), /AUFWÄRMEN\s+Zählt nicht\s+Gegner wird gesucht 0:0[2-6]\s+Abbrechen/);
  // Tor: es geht weiter; keine Uhr, kein Sieger
  await until(() => A.evaluate(() => window.__kd.st.ph === "play"));
  const t = await A.evaluate(() => window.__kd.st.t);
  await A.evaluate(() => { window.__kd.st.s = [20, 0]; });
  await shoot(A);
  assert.ok(await until(() => A.evaluate(() => window.__kd.st.s[0] === 21)), "Tor");
  assert.ok(await until(() => A.evaluate(() => window.__kd.st.ph === "play"), 9000), "danach geht es weiter");
  assert.equal(await A.evaluate(() => window.__kd.st.t), t, "die Uhr steht");
  // Pause: Spiel steht, Suche läuft
  await A.keyboard.press("Escape");
  assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.paused, document.querySelector("#btnRestart").hidden]), ["pause", true, true]);
  assert.equal(await A.innerText("#btnQuit"), "Suche abbrechen");
  const at = await A.evaluate(() => window.__kd.st.el), polls = log.filter(x => x.fn === "queue_poll").length, bar = await A.innerText("#warmTxt");
  await A.waitForTimeout(4500);
  assert.equal(await A.evaluate(() => window.__kd.st.el), at, "Spiel steht");
  assert.ok(log.filter(x => x.fn === "queue_poll").length >= polls + 2, "Suche fragt weiter: " + [...new Set(log.map(x => x.fn))]);
  assert.notEqual(await A.innerText("#warmTxt"), bar, "Suchzeit läuft");
  assert.equal(await queued(ida), 1);
  await A.keyboard.press("Escape");
  assert.ok(await warm(A), "weiter");
  // Abbrechen in der Tafel, auch doppelt getippt: zurück ins Menü, aus der Warteschlange
  const cb = await A.locator("#warmCancel").boundingBox(); await A.mouse.dblclick(cb.x + cb.width / 2, cb.y + cb.height / 2);
  assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.mm, window.__kd.mode, document.querySelector("#warmBar").hidden, document.body.className.includes("warm")]), ["home", null, "demo", true, false]);
  assert.ok(await until(async () => await queued(ida) === 0), "ausgetragen");
  // Belohnung, Aufgaben, Statistik, Wertung: nichts
  await A.waitForTimeout(500);
  assert.equal(await own(), mine); assert.equal(await progress(), server);
  assert.deepEqual(events(log).map(x => x.kind).filter(k => k.startsWith("match_")), [], "kein Spiel in der Statistik");
  assert.deepEqual(log.filter(x => /report|claim/.test(x.fn)), [], "nichts gemeldet");
  await A.waitForTimeout(3500);
  assert.equal(await A.evaluate(() => window.__kd.mode), "demo", "startet nach dem Abbrechen nicht nach");
  // Abbrechen im Pausenmenü
  await search(A, "ranked"); assert.ok(await until(() => warm(A), 6000));
  await A.click("#btnPause"); await A.click("#btnQuit");
  assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.mm, window.__kd.mode]), ["home", null, "demo"]);
  assert.ok(await until(async () => await queued(ida) === 0), "ausgetragen");
  assert.deepEqual(errs, []);
});

test("Aufwärmen: Gegner kommt mitten im Spiel bzw. in der Pause → Gegnerkarte, dann der echte Anpfiff bei 0:0", { skip: !hasPg && "kein Postgres" }, async () => {
  for (const [tag, paused] of [["w2", false], ["w3", true]]) {
    const { A, B, errs } = await twoPlayers(tag);
    const log = calls(A);
    // jeden Wechsel mitschreiben: Meldung, solange der Suchbildschirm steht
    await A.evaluate(() => { window.__seen = []; setInterval(() => { const k = window.__kd, x = [k.mode, k.screen, k.mm && k.mm.state, k.screen === "search" ? document.querySelector("#srState").textContent : ""].join("|"); if (window.__seen.at(-1) !== x) window.__seen.push(x); }, 20); });
    await A.bringToFront(); await search(A);
    assert.ok(await until(() => warm(A), 6000), "A wärmt sich auf");
    await A.evaluate(() => { window.__kd.st.s = [3, 1]; });
    if (paused) await A.keyboard.press("Escape");
    await B.bringToFront(); await search(B);
    assert.ok(await until(async () => await kicked(A) && await kicked(B), 20000), "Anpfiff: " + JSON.stringify(await A.evaluate(() => window.__seen)));
    const seen = await A.evaluate(() => window.__seen);
    assert.ok(seen.includes("demo|search|connect|Gegner gefunden! Verbinde…"), "Gegner gefunden, Aufwärmen vorbei: " + JSON.stringify(seen));
    assert.ok(!seen.some(x => /^warm\|.*\|(connect|check|play)\|/.test(x)), "kein Bild Aufwärmen nach dem Fund: " + JSON.stringify(seen));
    assert.deepEqual(await A.evaluate(() => [window.__kd.st.s, window.__kd.paused, window.__kd.screen, document.querySelector("#warmBar").hidden, document.body.classList.contains("warm"), document.querySelector("#btnPause").checkVisibility()]), [[0, 0], false, null, true, false, true]);
    assert.ok(await until(() => A.evaluate(() => window.__kd.rb.peer.frame > 60)), "es läuft");
    assert.deepEqual(await A.evaluate(() => ["#warmFound", "#warmFrame", "#warmSay", "#warmHint"].filter(x => document.querySelector(x)?.checkVisibility())), [], "nichts vom Aufwärmen übrig");
    assert.ok(await until(() => A.evaluate(() => window.__kd.st.ph === "play" && !window.__kd.mm.warmed)), "Anpfiff mit „Jetzt zählt’s“");
    assert.equal(events(log).filter(x => x.kind === "match_start").length, 1, "nur das echte Spiel zählt");
    assert.deepEqual(errs, []);
    await closeAll(env);
  }
});

test("Aufwärmen und Ton: Regler in der Pause neben „Suche abbrechen“, beim Fund kommt der Hinweiston und das Publikum verstummt", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, B, errs } = await twoPlayers("w6");
  await A.bringToFront(); await A.mouse.click(5, 5);   // Ton freigeben
  await A.evaluate(async () => { const sv = await import("/js/app/services.js"), au = await import("/js/adapters/audio/webaudio.js"); window.__al = []; sv.provide({ audio: { ...au, alert: k => { window.__al.push([k, window.__kd.screen, window.__kd.mode]); au.alert(k); } } }); });
  await search(A); assert.ok(await until(() => warm(A), 6000));
  assert.ok(await until(() => A.evaluate(() => !window.__kdAudio().loop), 4000), "Aufwärmen: keine Menü-Musik");
  await A.keyboard.press("Escape");
  for (const s of ["#btnPauseSound", "#btnQuit"]) assert.ok(await A.locator(s).isVisible(), s);
  assert.match(await A.textContent("#btnQuit"), /Suche abbrechen/); assert.equal(await A.locator("#btnRestart").isVisible(), false);
  await A.click("#btnPauseSound"); await A.fill("#pauseVol-game", "50");
  await until(() => A.evaluate(() => window.__kdAudio().vol.game[0] < 0.4));
  assert.ok(await A.evaluate(() => window.__kdAudio().vol.game[0] < 0.4 && window.__kd.mm.state === "search"), "Regler wirkt, die Suche läuft weiter");
  // Tor kurz vor dem Fund: der Jubel darf nicht ins Menü hinein murmeln
  const off = await A.evaluate(async () => { const au = await import("/js/adapters/audio/webaudio.js"); au.sfx("goal", 1); await new Promise(r => { setTimeout(r, 300); }); const loud = window.__kdAudio().crowd; au.crowdOff(); await new Promise(r => { setTimeout(r, 3500); }); return [loud, window.__kdAudio().crowd]; });
  assert.ok(off[0] > 0.1 && off[1] < 0.01, "Publikum aus, auch mitten im Jubel: " + off);
  await B.bringToFront(); await search(B);
  assert.ok(await until(() => A.evaluate(() => window.__al.length > 0), 15000), "gefunden");
  assert.deepEqual(await A.evaluate(() => window.__al), [["found", "search", "demo"]], "ein Hinweiston, Aufwärmen und Pause sind da schon zu");
  assert.ok(await until(() => A.evaluate(() => window.__kd.screen === "search" ? window.__kdAudio().loop : window.__kd.mode !== "demo")), "Menü-Musik wie auf dem Suchbildschirm");
  assert.ok(await until(async () => await kicked(A) && await kicked(B), 20000), "Anpfiff");
  await A.keyboard.press("Escape");
  assert.ok(await A.locator("#pauseMain").isVisible() && !(await A.locator("#pauseSound").isVisible()), "Pause beginnt wieder mit den Knöpfen");
  assert.deepEqual(errs, []);
});

test("Aufwärmen: Gegner geht vor dem Anpfiff → Suche und Aufwärmen laufen wieder", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, B, errs } = await twoPlayers("w4");
  await A.bringToFront(); await search(A);
  assert.ok(await until(() => warm(A), 6000));
  await setHidden(B, true); await search(B);   // hält die Paarung vor dem Anpfiff an
  assert.ok(await until(() => A.evaluate(() => window.__kd.screen === "search" && window.__kd.mm.state !== "search" && window.__kd.mode === "demo"), 10000), "gefunden");
  await B.close();
  assert.ok(await until(() => searching(A), 9000), "sucht weiter");
  assert.match(await toasts(A), /Suche läuft weiter/);
  assert.ok(await until(() => warm(A), 6000), "Aufwärmen wieder da");
  assert.match(await A.innerText("#warmTxt"), /Gegner wird gesucht 0:0/, "neue Suchzeit");
  await A.waitForTimeout(500); assert.equal(await A.isVisible("#warmSay"), false, "große Einblendung nicht noch einmal");
  assert.deepEqual(errs, []);
});

test("Gegnersuche: Gegner geht vor dem Anpfiff und das Netz ist langsam → sofort „Suche läuft“ mit Abbrechen, danach nicht mehr angemeldet", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, B, ida, errs } = await twoPlayers("w8");
  const log = calls(A);
  await A.bringToFront(); await search(A);
  await setHidden(B, true); await search(B);   // hält die Paarung vor dem Anpfiff an
  assert.ok(await until(() => A.isVisible("#srThem"), 15000), "Gegnerkarte");
  let release, joins = 0; const held = new Promise(r => { release = r; });
  await A.route("**/rpc/queue_join", async r => { joins++; await held; await r.continue(); });
  await B.close();
  assert.ok(await until(() => joins > 0, 15000), "meldet sich neu an");
  const view = () => A.evaluate(() => ({ vis: ["#srThem", "#srCancel", "#scr-search .iconback"].map(s => document.querySelector(s).checkVisibility({ visibilityProperty: true })), state: document.querySelector("#srState").textContent, opp: document.querySelector("#srOpp").textContent }));
  await until(async () => (await view()).vis[2], 1000);
  assert.deepEqual(await view(), { vis: [false, true, true], state: "Suche Gegner…", opp: "" });
  await A.click("#srCancel");
  assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.mm]), ["home", null]);
  const leaves = () => log.filter(x => x.fn === "queue_leave").length, n = leaves();
  release();
  assert.ok(await until(() => leaves() > n), "die verspätete Anmeldung wird zurückgenommen");
  assert.ok(await until(async () => await queued(ida) === 0), "ausgetragen");
  assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.mm]), ["home", null], "bleibt draußen");
  assert.deepEqual(events(log).map(x => x.kind).filter(k => k.startsWith("search_")), ["search_start", "search_end"], "eine Suche in der Statistik");
  assert.deepEqual(errs, []);
});

test("Aufwärmen: Gegner geht zweimal hintereinander, danach andere Suche → große Einblendung nur zu Beginn einer eigenen Suche", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, B, errs, q } = await twoPlayers("w7");
  await A.evaluate(() => { window.__says = 0; let was = true; setInterval(() => { const h = document.querySelector("#warmSay").hidden; if (was && !h) window.__says++; was = h; }, 20); });
  await A.bringToFront(); await search(A); assert.ok(await until(() => warm(A), 6000));
  let C = B;
  for (const n of [1, 2]) {
    await setHidden(C, true); await search(C);
    assert.ok(await until(() => A.evaluate(() => window.__kd.mm.state !== "search"), 15000), "gefunden " + n);
    await C.close();
    assert.ok(await until(() => searching(A), 9000), "sucht weiter " + n); assert.match(await toasts(A), /Suche läuft weiter/);
    await A.bringToFront(); assert.ok(await until(() => warm(A), 6000), "Aufwärmen wieder da " + n);
    if (n === 1) { C = await A.context().newPage(); await C.goto(env.url + "/index.html" + q + "&as=w72"); await loaded(C); await closeModal(C); }
  }
  await A.waitForTimeout(600); assert.equal(await A.evaluate(() => window.__says), 1);
  await A.click("#warmCancel"); await A.waitForTimeout(500);
  await search(A); assert.ok(await until(() => warm(A), 6000)); await A.waitForTimeout(600);
  assert.equal(await A.evaluate(() => window.__says), 2, "eigene neue Suche: wieder mit Einblendung");
  assert.deepEqual(errs, []);
});

test("Aufwärmen: „Abbrechen“ genau beim Fund → sauber draußen, der andere sucht weiter; Server weg → sagt es und fängt sich", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, B, ida, errs } = await twoPlayers("w8");
  let hold = null, down = false;
  await A.route("**/rpc/queue_poll", async r => {
    if (down) { await r.abort(); return; }
    const res = await r.fetch(), body = await res.text();
    if (hold && /"matched":\s*true/.test(body)) { hold(); await new Promise(f => { setTimeout(f, 1500); }); }
    await r.fulfill({ response: res, body }).catch(() => {});
  });
  await A.bringToFront(); await search(A); assert.ok(await until(() => warm(A), 6000));
  down = true;
  assert.ok(await until(async () => await A.innerText(".wtxt small") === "Keine Verbindung", 12000), "Server weg: keine laufende Suche vorspielen");
  down = false;
  assert.ok(await until(async () => /Gegner wird gesucht/.test(await A.innerText(".wtxt small")), 6000), "wieder da");
  const paired = new Promise(f => { hold = f; });
  await B.bringToFront(); await search(B); await A.bringToFront(); await paired;   // gepaart, A weiß es noch nicht
  await A.click("#warmCancel"); await A.waitForTimeout(3000);
  assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.mm, window.__kd.mode]), ["home", null, "demo"], "kein Spiel trotz Abbruch");
  const m = (await db("select status from game.matches where $1 in (p1, p2) order by created_at desc limit 1", [ida]))[0];
  assert.equal(m.status, "void", "zählt für niemanden");
  assert.ok(await until(() => searching(B), 9000), "der andere sucht weiter");
  assert.deepEqual(errs.filter(e => !/ERR_FAILED/.test(e)), []);
});

test("Aufwärmen: verdeckt wartet es bzw. pausiert, neu geladen kein altes Spiel", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, ida } = await twoPlayers("w5");
  await A.bringToFront(); await search(A); await setHidden(A, true);
  await A.waitForTimeout(4500);
  assert.equal(await A.evaluate(() => window.__kd.mode), "demo", "verdeckt: kein Aufwärmen");
  assert.equal(await queued(ida), 1, "Suche läuft");
  await setHidden(A, false);
  assert.ok(await until(() => warm(A), 2000), "zurück: los");
  await setHidden(A, true);
  assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.mm.state]), ["pause", "search"]);
  await setHidden(A, false);
  await A.reload(); await A.waitForSelector("#loading.done", { state: "attached" }); await A.waitForTimeout(500);
  assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.mode, window.__kd.mm]), ["home", "demo", null]);
  await search(A); assert.ok(await until(() => warm(A), 6000));
  await A.close({ runBeforeUnload: false });
  assert.ok(await until(async () => await queued(ida) === 0), "beim Schließen ausgetragen");
});

// ---------- Neuladen ----------
// Zwei Tabs wie zwei Geräte: Online-Sitzung und Web-Sperren je Konto (?as=) getrennt, sonst greifen beim gleichzeitigen
// Neuladen beide Tabs nach derselben Sitzung
const TWO = { content: `(() => {
  const as = new URLSearchParams(location.search).get("as") || "", mine = k => (/^headstars-net-/.test(k) ? k + "@" + as : k);
  for (const f of ["getItem", "setItem", "removeItem"]) { const o = Storage.prototype[f]; Storage.prototype[f] = function (k, ...a) { return o.call(this, mine(k), ...a); }; }
  const L = navigator.locks, req = L.request.bind(L), q = L.query.bind(L);
  L.request = (n, ...a) => req(mine(n), ...a);
  L.query = async () => ({ held: (await q()).held.filter(l => !/^headstars-net-/.test(l.name) || l.name.endsWith("@" + as)).map(l => ({ ...l, name: l.name.replace(/@.*$/, "") })) });
})();` };
const loaded = p => p.waitForSelector("#loading.done", { state: "attached" });

test("Neu laden während der Suche: der Eintrag ist gleich weg, wer danach sucht, hängt nicht an ihm fest", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, B, ida, errs } = await twoPlayers("n1");
  await A.bringToFront(); await search(A);
  assert.ok(await until(async () => await queued(ida) === 1), "in der Schlange");
  await A.waitForTimeout(1200);
  await A.reload(); await loaded(A);
  assert.ok(await until(async () => await queued(ida) === 0, 3000), "nach dem Neuladen ausgetragen");
  // auch wer mit dem alten Eintrag noch gepaart wird, sucht gleich weiter
  await search(A); await B.bringToFront(); await A.waitForTimeout(1200);
  await A.reload({ waitUntil: "commit" }); await search(B);
  await loaded(A);
  assert.ok(await until(() => searching(B), 6000), "B sucht");
  await B.waitForTimeout(3500);
  assert.ok(await searching(B), "und bleibt dabei: " + JSON.stringify(await B.evaluate(() => window.__kd.mm && window.__kd.mm.state)));
  assert.deepEqual(errs, []);
});

test("Neu laden während der Suche und gleich wieder suchen: beide finden sich und spielen", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, B, ida, idb } = await twoPlayers("n2");
  await A.bringToFront(); await search(A); await A.waitForTimeout(1200);
  // ohne den Merker des Browsers: der Server allein muss die alte Paarung auflösen (alte Seite, gesperrter Speicher)
  await A.addInitScript(() => { sessionStorage.removeItem("headstars-left-queue"); });
  await A.reload(); await loaded(A);
  await search(B);
  const m = await until(async () => (await db("select id from game.matches where p1 = $1 and p2 = $2", [ida, idb]))[0], 6000);
  assert.ok(m, "B hängt am alten Eintrag");
  await A.bringToFront(); await search(A);
  assert.equal((await status(m.id)).status, "void", "alte Paarung aufgelöst");
  assert.ok(await until(async () => await kicked(A) && await kicked(B), 20000), "beide im Spiel: " + JSON.stringify(await Promise.all([A, B].map(p => p.evaluate(() => window.__kd.mm && window.__kd.mm.state)))));
});

/** Laufende Sitzung einer Seite: Nummer, endgültiger Takt, schon zurückgedreht? */
const session = p => p.evaluate(() => { const k = window.__kd, r = k.rb; return r && !k.netWait && k.mm ? { ep: r.ep, sync: r.peer.session.sync, rewound: !!k.mm.rewound } : null; });
/** Beide spielen dieselbe Sitzung weiter, ohne dass jemand hinter den Takt davor zurückfällt */
async function goesOn(host, guest, was, m, what) {
  const ok = await until(async () => { const [h, g] = [await session(host), await session(guest)]; return h && g && h.ep === g.ep && Math.min(h.sync, g.sync) > was.sync + 130 && [h, g]; }, 30000);
  assert.ok(ok, what + ": " + JSON.stringify([was, await session(host), await session(guest), await status(m.id)]));
  assert.deepEqual([ok[0].ep, ok[0].rewound, ok[1].rewound], [was.ep, false, false], what + ": dieselbe Sitzung, niemand dreht zurück");
  assert.equal((await status(m.id)).status, "open", what);
}
// etwas Betrieb, damit Eingaben unterwegs sind
const fidget = p => p.evaluate(() => { setInterval(() => window.dispatchEvent(new KeyboardEvent(Math.random() < 0.6 ? "keydown" : "keyup", { code: ["ArrowLeft", "ArrowRight", "ArrowUp"][Math.floor(Math.random() * 3)] })), 60); });

test("Ranked: mehrmals und gleichzeitig neu geladen → dasselbe Spiel geht ohne Zurückdrehen weiter", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("n3", async (A, B) => { for (const p of [A, B]) { await p.addInitScript(TWO); await p.reload(); await loaded(p); } }, "ranked");
  const rounds = [["Gast", [guest]], ["Gast noch einmal", [guest]], ["Host", [host]], ["Host noch einmal", [host]], ["beide zugleich", [host, guest]], ["Gast, gleich danach Host", [guest, host], 300]];
  for (const [what, who, gap] of rounds) {
    await fidget(host); await fidget(guest); await host.waitForTimeout(700);
    const was = await session(host);
    assert.ok(was, what + ": läuft vorher");
    const jobs = [];
    for (const p of who) { jobs.push(p.reload()); if (gap) await host.waitForTimeout(gap); }
    await Promise.all(jobs);
    await goesOn(host, guest, was, m, what);
  }
});

test("Ranked: Absturz gleich nach dem Anpfiff → das Spiel geht weiter, statt ungültig zu werden", { skip: !hasPg && "kein Postgres" }, async () => {
  // nur die erste Sicherung kommt in den Speicher, danach steht die Seite (wie abgestürzt) und schließt nichts sauber
  const CRASH = { content: `(() => { const raf = window.requestAnimationFrame, set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (window.__dead && /headstars-net/.test(k)) return; set.call(this, k, v);
      if (location.hash === "#crash" && /headstars-net/.test(k) && JSON.parse(v).phase === "play") { window.__dead = true; window.requestAnimationFrame = () => 0; } }; })();` };
  for (const [tag, role] of [["c1", "guest"], ["c2", "host"]]) {
    const { a, host, guest, m } = await pairUp("x0" + tag, async (A, B) => { for (const p of [A, B]) { await p.addInitScript(CRASH); await p.reload(); await loaded(p); } }, "ranked", role);
    const [gone, stays] = role === "host" ? [host, guest] : [guest, host];
    assert.ok(await until(() => gone.evaluate(() => window.__dead), 20000), "Anpfiff");
    const url = gone.url().replace("#crash", ""), ep = (await stays.evaluate(() => window.__kd.rb && window.__kd.rb.ep));
    await gone.close();
    const back = await a.ctx.newPage(); await back.goto(url);
    const ok = await until(async () => { const [x, y] = [await session(stays), await session(back)]; return x && y && x.ep === y.ep && x.sync > 60 && y.sync > 60 && x; }, 30000);
    assert.ok(ok, `${role}: ` + JSON.stringify([ep, ok, await status(m.id), await toasts(stays)]));
    assert.equal((await status(m.id)).status, "open");
    await closeAll(env);
  }
});

test("Ranked: genau beim Abpfiff neu geladen → das Ergebnis zählt trotzdem, niemand entkommt einer Niederlage", { skip: !hasPg && "kein Postgres" }, async () => {
  // wer lädt neu, wie lange nach seinem Abpfiff (ms). Bis 0,9 s danach ist das Ergebnis noch nicht gemeldet
  for (const [tag, who, ms] of [["e1", ["host", "guest"], 0], ["e2", ["host", "guest"], 400], ["e3", ["guest"], 0], ["e4", ["host"], 0]]) {
    const { host, guest, m } = await pairUp(tag, async (A, B) => { for (const p of [A, B]) { await p.addInitScript(TWO); await p.reload(); await loaded(p); } }, "ranked");
    await age(m.id, 120);
    await setState(host, guest, [2, 1], 2.5);
    for (const [role, p] of [["host", host], ["guest", guest]]) await p.evaluate(([go, wait]) => {
      setTimeout(() => { window.__kd.testTrustFix = false; }, 1000);
      const look = () => { if (window.__kd.rb && window.__kd.rb.ended) setTimeout(() => location.reload(), wait); else setTimeout(look, 2); };
      if (go) look();
    }, [who.includes(role), ms]);
    const r = await until(async () => { const x = await status(m.id); return x.status !== "open" && x; }, 25000) || await status(m.id);
    assert.equal(r.status, "settled", `${who} nach ${ms} ms: ` + JSON.stringify(r));
    assert.deepEqual([r.report1.score, r.report2.score], [[2, 1], [2, 1]]);
    assert.deepEqual(await ratings(m), [1016, 984]);
    await closeAll(env);
  }
});

test("Ranked: Absturz oder kaputte Sicherung → weiter ab einem gesicherten Stand, den beide exakt haben", { skip: !hasPg && "kein Postgres" }, async () => {
  for (const [tag, role, what] of [["n4", "guest", "Absturz"], ["n7", "host", "kaputt"], ["n8", "guest", "kaputt"]]) {
    const { a, host, guest, m } = await pairUp(tag, null, "ranked");
    await guest.waitForTimeout(1500);
    const [gone, stays] = role === "host" ? [host, guest] : [guest, host], was = await session(stays), url = gone.url();
    await gone.close();
    // Absturz: nichts beim Schließen gesichert. Kaputt: die gesicherte Sitzung passt nicht zu ihrer Prüfsumme
    await stays.evaluate(([r, w]) => { const k = "headstars-net-" + r, s = JSON.parse(localStorage.getItem(k)); if (w === "Absturz") s.closing = false; else s.run = s.run.replace(/"h":"\w+"/, '"h":"0"'); localStorage.setItem(k, JSON.stringify(s)); }, [role, what]);
    const back = await a.ctx.newPage(); await back.goto(url);
    const ok = await until(async () => { const [x, y] = [await session(stays), await session(back)]; return x && y && x.ep === y.ep && x.sync > 60 && y.sync > 60 && x; }, 30000);
    assert.ok(ok && ok.ep !== was.ep, what + ", neue Sitzung: " + JSON.stringify([was, ok, await status(m.id)]));
    assert.equal((await status(m.id)).status, "open");
    await closeAll(env);
  }
});

test("Ranked: zweites Spiel gegen denselben Gegner → halbe Punkte, das Ergebnis sagt warum", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("n5", null, "ranked");
  await db("insert into game.matches (mode, season_id, p1, p2, status, created_at) values ('ranked', 1, $1, $2, 'settled', now() - interval '1 hour')", [m.p2, m.p1]);
  await age(m.id, 120);
  for (const p of [host, guest]) await p.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await setState(host, guest, [2, 0], 0.5);
  const note = p => until(async () => { const x = await p.textContent("#endNote"); return /Wertung [+-]/.test(x) && x; }, 20000);
  assert.match(await note(host), /Wertung \+8 \(50 % der Punkte, .*schon gegen diesen Gegner/);
  assert.match(await note(guest), /Wertung -8 \(50 % der Punkte/);
});

test("Suche im lange verdeckten Tab: fragt weiter alle 2 s; stand sie doch still, sagt sie es bei der Rückkehr", { skip: !hasPg && "kein Postgres" }, async () => {
  // Drosselung nach 5 min im Hintergrund nachgestellt: Timer der Seite nur noch jede Minute, der Worker läuft normal
  const slow = () => { const real = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...x) => real(f, window.__slow ? Math.max(60000, ms || 0) : ms, ...x); };
  const { A, ida } = await twoPlayers("n6");
  await A.addInitScript(slow); await A.reload(); await loaded(A);
  await A.evaluate(() => { window.__slow = true; });
  const log = calls(A);
  await A.evaluate(async () => { (await import("/js/app/matchmaking.js")).findMatch("casual"); });
  await setHidden(A, true); await A.waitForTimeout(9000);
  assert.ok(log.filter(x => x.fn === "queue_poll").length >= 3, "fragt weiter: " + log.map(x => x.fn));
  assert.equal(await queued(ida), 1);
  // eingefroren (Handy gesperrt): eine Minute verging, ohne dass etwas lief
  await A.evaluate(() => { const now = Date.now; Date.now = () => now() + 60000; });
  await A.waitForTimeout(3000);
  assert.doesNotMatch(await toasts(A), /pausiert/, "verdeckt: sieht noch niemand");
  await setHidden(A, false);
  assert.match(await toasts(A), /Suche war pausiert/);
  assert.ok(await searching(A), "läuft weiter");
});

test("Name, Freunde und Bestenliste", { skip: !hasPg && "kein Postgres" }, async () => {
  const q = `?backend=${be.url.replace("127.0.0.1", "localhost")}&key=dev`;
  const a = await openPage(env, VIEW, { query: q });
  const A = a.page; A.__key = "kopfball-duell-session-dev";
  const ida = await userId(A);
  const B = await a.ctx.newPage(); B.__key = "kopfball-duell-session-dev-c";
  await B.goto(env.url + "/index.html" + q + "&as=c"); await B.waitForSelector("#loading.done", { state: "attached" });
  const idb = await userId(B);
  await closeModal(A); await closeModal(B);
  // Namen über die Einstellungen (landen auf dem Server)
  for (const [p, n] of [[A, "Stuermer"], [B, "Kumpel"]]) {
    await p.bringToFront(); await p.click("#btnProfile"); await p.click("#pcEdit"); await p.fill("#pcNameIn", n); await p.press("#pcNameIn", "Enter"); await p.waitForTimeout(600);
    await p.click("#scr-profile [data-back]");
  }
  assert.deepEqual((await db("select name from game.players where id in ($1, $2) order by name", [ida, idb])).map(r => r.name), ["Kumpel", "Stuermer"]);
  // Bestenliste Endlos: Rekord melden (Server prüft gegen die Siegesserie, die er selbst gezählt hat)
  await db("update game.progress set endless_best = 7 where player_id = $1", [ida]);
  await A.evaluate(async () => (await import("/js/app/account.js")).submitEndless(7)); await A.waitForTimeout(500);
  await A.evaluate(async () => (await import("/js/app/account.js")).submitEndless(99)); await A.waitForTimeout(500);
  assert.equal((await db("select score from game.scores where player_id = $1 and board = 'endless' and period = 'all'", [ida]))[0].score, 7, "zu hoher Rekord abgelehnt");
  await A.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("board")); await A.waitForTimeout(800);
  assert.match(await A.textContent("#boardList"), /Stuermer\s*7 Siege/);
  assert.match(await A.textContent("#boardMe"), /Dein Platz\s*1/);
  await A.click("#boardTabs [data-board=ranked]"); await A.waitForTimeout(600);
  assert.match(await A.textContent("#boardMe"), /Noch kein Ranked-Spiel/);
  assert.deepEqual(a.errors.filter(e => !/status of 400/.test(e)), []);
});

const prof = p => p.evaluate(async () => { const { S } = await import("/js/app/profile.js"); return { coins: S.coins, level: S.level, xp: S.xp, ach: Object.keys(S.ach).sort() }; });
const booked = async id => { const r = (await db("select w.coins, p.level, p.xp, pr.achievements from game.players p join game.wallets w on w.player_id = p.id join game.progress pr on pr.player_id = p.id where p.id = $1", [id]))[0]; return { coins: Number(r.coins), level: r.level, xp: r.xp, ach: Object.keys(r.achievements).sort() }; };
const set = (ids, level, xp) => db("update game.players set level = $2, xp = $3 where id = any($1)", [ids, level, xp]);

test("Casual: das Ergebnis verspricht nichts, was der Server nicht bucht; bis dahin sind die Münzen ausstehend", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("p1", async (A, B) => {
    for (const p of [A, B]) { await set([await userId(p)], 2, 100); await resync(p); }
  });
  await age(m.id, 120);
  for (const p of [host, guest]) await p.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  const block = r => r.abort();
  await guest.route("**/rpc/report_match", block);   // der andere meldet erst später
  const c0 = (await prof(host)).coins;
  await setState(host, guest, [2, 0], 0.5);
  assert.ok(await until(() => host.evaluate(() => window.__kd.screen === "end"), 20000));
  assert.match(await host.textContent("#endRewards"), /\+42/);
  assert.ok(await host.evaluate(() => document.getElementById("endRewards").classList.contains("pending")), "als ausstehend erkennbar");
  assert.equal((await prof(host)).coins, c0, "noch nicht im Kontostand");
  await guest.unroute("**/rpc/report_match", block);
  assert.ok(await until(() => host.evaluate(() => !document.getElementById("endRewards").classList.contains("pending")), 20000), "gebucht");
  await host.waitForTimeout(2500);   // früher kam jetzt ein Level-Dialog mit Münzen, die es nie gab
  assert.deepEqual(await prof(host), await booked(m.p1));
  assert.deepEqual((await prof(host)).level, 2);
  assert.match(await host.textContent("#endRewards"), /\+42/);
  assert.equal((await prof(host)).coins - c0, Number((await host.textContent("#endRewards .rw-sum strong")).slice(1)), "Summe wie gebucht, mit Aufgaben und Erfolgen");
});

// Raum über die echten Funktionen öffnen, beitreten, anpfeifen
async function friendGame(A, B) {
  await A.bringToFront(); await A.evaluate(async () => (await import("/js/app/online.js")).hostGame());
  const code = await until(async () => { const c = (await A.textContent("#lobbyCode")).trim(); return /^[A-Z0-9]{4}$/.test(c) && c; });
  await B.bringToFront(); await B.evaluate(async c => (await import("/js/app/online.js")).tryJoin(c), code);
  assert.ok(await until(() => A.evaluate(() => !!window.__kd.opp), 15000), "Gast da");
  await A.evaluate(async () => (await import("/js/app/online.js")).hostStart());
  assert.ok(await until(() => B.evaluate(() => window.__kd.mode === "guest" && window.__kd.rb && window.__kd.rb.peer.frame > 60), 30000), "im Spiel");
  for (const p of [A, B]) await p.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await trust(A, B);
  await A.evaluate(async () => (await import("/js/app/rbnet.js")).rbForce(st => { st.s = [2, 0]; st.stats[0].goals = 2; st.t = 0.5; }));
  for (const p of [A, B]) assert.ok(await until(() => p.evaluate(() => window.__kd.screen === "end"), 20000), "Ergebnis");
}

test("Mit Freunden: das Ergebnis wird gebucht wie angezeigt, auch wenn das Netz beim Melden weg ist", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, B, ida, idb, errs } = await twoPlayers("p2");
  await set([ida, idb], 1, 80);
  for (const p of [A, B]) await resync(p);
  const block = r => r.abort();
  await B.route("**/rpc/*", block);
  const b0 = (await prof(B)).coins;
  await friendGame(A, B);
  assert.match(await A.textContent("#endRewards"), /\+42/); assert.match(await B.textContent("#endRewards"), /\+15/);
  const paid = id => until(async () => (await db("select delta from game.ledger where player_id = $1 and reason = 'match_friend'", [id]))[0]);
  assert.equal((await paid(ida))?.delta, 42);
  await A.waitForTimeout(2500);
  const a1 = await prof(A);
  assert.deepEqual(a1, await booked(ida)); assert.deepEqual([a1.level, a1.xp], [2, 0]);
  assert.ok(a1.ach.includes("online"), "Erfolge: " + a1.ach);
  // Gast ohne Netz: Anzeige steht, das Spiel wartet; mit Netz kommt es an
  const b1 = await prof(B); assert.deepEqual([b1.coins, b1.level], [b0 + 15 + 35, 2]);
  await B.unroute("**/rpc/*", block);
  await B.evaluate(() => { window.dispatchEvent(new Event("online")); });
  assert.equal((await paid(idb))?.delta, 15, "nachgereicht");
  assert.ok(await until(async () => JSON.stringify(await prof(B)) === JSON.stringify(await booked(idb))), JSON.stringify([await prof(B), await booked(idb)]));
  assert.ok((await prof(B)).coins >= b1.coins, "nichts verschwindet");
  assert.equal((await db("select count(*)::int n from game.ratings where player_id = any($1)", [[ida, idb]]))[0].n, 0, "keine Wertung");
  assert.deepEqual(errs.filter(e => !/status of 400|Failed to load|ERR_FAILED/.test(e)), []);
});

// ---------- Ende eines Online-Spiels ----------
/** Welche Bildschirme zeigt die Seite ab jetzt? (jeden Wechsel mitschreiben) */
const watchScreens = p => p.evaluate(() => { window.__scr = []; const f = () => { const s = window.__kd.screen; if (window.__scr.at(-1) !== s) window.__scr.push(s); if (window.__scr.length < 50) setTimeout(f, 10); }; f(); });
/** „Spiel verlassen“ im Pausenmenü */
async function quitMatch(p) {
  await p.bringToFront(); await p.click("#btnPause"); await p.click("#btnQuit"); await p.click(".leaveask #modalCancel");
}

for (const [tag, mode] of [["e1", "ranked"], ["e2", "casual"]]) {
  test(`${mode}: der Host verlässt das Spiel → gleich im Menü, nie in der Freundes-Lobby; der Gast erfährt es sofort`, { skip: !hasPg && "kein Postgres" }, async () => {
    const { host, guest, m, errs } = await pairUp(tag, null, mode);
    await age(m.id, 60);
    for (const p of [host, guest]) await p.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
    await watchScreens(host);
    await quitMatch(host);
    const t0 = Date.now();
    assert.ok(await until(async () => (await status(m.id)).report2, 4000), "Gast meldet „Gegner weg“ ohne Wartezeit");
    assert.ok(Date.now() - t0 < 4000);
    await host.waitForTimeout(500);
    assert.deepEqual((await host.evaluate(() => window.__scr)).filter(s => s && s !== "pause"), ["home"]);
    assert.equal((await status(m.id)).report1, null, "wer geht, meldet nichts");
    await lateSettle(m.id);
    assert.equal((await status(m.id)).status, "settled");
    if (mode === "ranked") assert.deepEqual(await ratings(m), [984, 1016], "wer geht, verliert");
    assert.deepEqual(errs, []);
  });
}

/** Der Server nimmt „Gegner weg“ erst 10 s nach dem Anpfiff an: wer im Countdown geht, verliert trotzdem */
for (const [tag, who] of [["e3", "host"], ["e4", "guest"]]) {
  test(`Ranked: ${who} geht im Countdown → der andere erfährt es sofort, und wer ging, verliert`, { skip: !hasPg && "kein Postgres" }, async () => {
    const { host, guest, m } = await pairUp(tag, null, "ranked"), p = who === "host" ? host : guest, other = p === host ? guest : host;
    await quitMatch(p);
    assert.ok(await until(() => other.evaluate(() => window.__kd.screen !== null && window.__kd.screen !== "pause"), 3000), "kein Warten auf die Verbindung");
    assert.ok(await until(async () => (await status(m.id))[who === "host" ? "report2" : "report1"], 15000), "Meldung kommt an: " + JSON.stringify(await status(m.id)));
    await lateSettle(m.id);
    assert.equal((await status(m.id)).status, "settled"); assert.deepEqual(await ratings(m), who === "host" ? [984, 1016] : [1016, 984]);
  });
}

test("Gegnersuche: ältere Seite verlässt als Host das Spiel („lobby“, Verbindung bleibt offen) → der Gast wartet nicht", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("e5");
  await age(m.id, 60); await guest.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await host.evaluate(async () => { (await import("/js/app/services.js")).net.send({ t: "lobby" }); });
  assert.ok(await until(async () => (await status(m.id)).report2, 3000), "Gast meldet „Gegner weg“");
});

test("Ranked: „Verlassen“ genau beim Abpfiff → das Ergebnis zählt für beide, keine Aufgabe", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("e6", null, "ranked");
  await age(m.id, 120);
  for (const p of [host, guest]) await p.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await guest.bringToFront(); await guest.click("#btnPause");
  await guest.evaluate(() => { const f = () => { if (window.__kd.st.ph === "end") document.getElementById("btnQuit").click(); else setTimeout(f, 4); }; f(); });
  await setState(host, guest, [0, 2], 0.5);
  assert.ok(await until(async () => (await status(m.id)).status === "settled", 20000), JSON.stringify(await status(m.id)));
  assert.deepEqual(await ratings(m), [984, 1016]);
  assert.equal(await guest.evaluate(() => window.__kd.screen), "end", "sieht das Ergebnis");
});

const asking = p => p.evaluate(() => !document.getElementById("modal").hidden && document.getElementById("modalCard").classList.contains("leaveask") && document.getElementById("modalCard").innerText);
test("Verlassen fragt nach: Ranked nennt die Niederlage, Escape und ein Tipp daneben brechen ab, das Ende des Spiels schließt die Frage", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("e7", null, "ranked");
  await host.bringToFront(); await host.click("#btnPause"); await host.click("#btnQuit");
  assert.match(await asking(host), /Zählt als Niederlage[^]*Weiterspielen[^]*Spiel verlassen/);
  await host.keyboard.press("Escape");
  assert.deepEqual([await asking(host), await host.evaluate(() => window.__kd.screen)], [false, "pause"], "Escape");
  await host.click("#btnQuit"); await host.mouse.click(12, 300);
  assert.deepEqual([await asking(host), await host.evaluate(() => window.__kd.screen)], [false, "pause"], "daneben");
  await host.click("#btnQuit"); await host.click("#modalOk");
  assert.deepEqual([await asking(host), await host.evaluate(() => [window.__kd.screen, window.__kd.mode])], [false, [null, "host"]], "weiter im Spiel");
  assert.deepEqual([(await status(m.id)).report1, (await status(m.id)).report2], [null, null]);
  // Abpfiff, während gefragt wird
  await age(m.id, 120);
  for (const p of [host, guest]) await p.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await host.click("#btnPause"); await host.click("#btnQuit"); assert.ok(await asking(host));
  await setState(host, guest, [0, 1], 0.5);
  assert.ok(await until(() => host.evaluate(() => window.__kd.screen === "end"), 20000));
  assert.equal(await asking(host), false, "Frage erledigt"); assert.equal(await host.evaluate(() => document.getElementById("ui").inert), false);
  assert.ok(await until(async () => (await status(m.id)).status === "settled", 20000)); assert.deepEqual(await ratings(m), [984, 1016]);
});

const card = p => p.evaluate(() => ({ screen: window.__kd.screen, title: document.getElementById("endTitle").textContent, score: ["endS0", "endS1"].map(x => +document.getElementById(x).textContent), note: document.getElementById("endNote").textContent,
  coins: document.getElementById("endRewards").textContent, pending: document.getElementById("endRewards").classList.contains("pending"), again: document.getElementById("btnEndAgain").textContent }));
test("Ranked: Gegner geht mitten im Spiel → Ergebniskarte mit Stand; die Entscheidung kommt später im Menü, auch nach einem Neuladen", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m, errs } = await pairUp("e8", null, "ranked");
  await score(host, guest, [1, 2]);
  await age(m.id, 60); await host.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await quitMatch(guest);
  assert.ok(await until(() => host.evaluate(() => window.__kd.screen === "end"), 4000));
  const c = await card(host);
  assert.deepEqual([c.title, c.score, c.pending, c.again], ["Gegner hat verlassen", [1, 2], true, "Nächster Gegner"]);
  assert.match(c.note, /wahrscheinlich du[^]*Wertung und Belohnung/); assert.match(c.coins, /\+42/);
  assert.ok(await until(async () => (await status(m.id)).report1));
  await host.waitForTimeout(1500); assert.equal(await host.evaluate(() => window.__kd.screen), "end", "die Karte bleibt");
  await host.bringToFront(); await host.reload(); await host.waitForSelector("#loading.done", { state: "attached" });
  await lateSettle(m.id);
  assert.ok(await until(async () => /gewertet: Sieg! Wertung \+16/.test(await toasts(host)), 30000), "im Menü: " + await toasts(host));
  assert.deepEqual(await ratings(m), [1016, 984], "zurückgelegen und trotzdem gewonnen");
  assert.equal(await host.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("headstars-open-results")).length), 0, "erledigt");
  assert.deepEqual(errs, []);
});

test("Casual: Gegner geht → noch auf der Karte entschieden: Belohnung gebucht; „Nächster Gegner“ sucht weiter", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("e9");
  await age(m.id, 60); await guest.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await quitMatch(host);
  assert.ok(await until(() => guest.evaluate(() => window.__kd.screen === "end"), 4000));
  assert.match((await card(guest)).note, /Belohnung kommt/);
  assert.ok(await until(async () => (await status(m.id)).report2));
  await lateSettle(m.id);
  assert.ok(await until(async () => /gewertet: Sieg!/.test((await card(guest)).note), 8000), JSON.stringify(await card(guest)));
  assert.equal((await card(guest)).pending, false);
  await guest.bringToFront(); await guest.click("#btnEndAgain");
  assert.ok(await until(() => searching(guest), 5000));
});

test("Ranked: beide gehen gleichzeitig → niemand hängt, niemand meldet eine Aufgabe des anderen", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("e10", null, "ranked");
  await age(m.id, 60);
  await Promise.all([host, guest].map(p => p.evaluate(async () => { (await import("/js/app/online.js")).leaveMatch(); })));
  await host.waitForTimeout(1500);
  for (const p of [host, guest]) assert.deepEqual(await p.evaluate(() => [window.__kd.screen, window.__kd.mode, window.__kd.mm, window.__kd.netWait]), ["home", "demo", null, null]);
  const r = await status(m.id); assert.deepEqual([r.status, r.report1, r.report2], ["open", null, null]);
});

test("Gegnersuche: Verlassen beim Torjubel, dann gleich neu geladen → kein Weg zurück, der andere sieht den Stand mit dem Tor", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("e11");
  await age(m.id, 60); for (const p of [host, guest]) await p.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await guest.bringToFront();
  await setState(host, guest, [0, 0]);
  await host.evaluate(async () => (await import("/js/app/rbnet.js")).rbForce(st => { st.ph = "play"; st.b.x = 60; st.b.y = 480; st.b.vx = -900; st.b.vy = 0; }));
  const stand = await until(() => guest.evaluate(() => window.__kd.st.ph === "goal" && window.__kd.st.s), 8000);
  assert.ok(stand, "Tor gefallen"); await guest.waitForTimeout(400);
  await quitMatch(guest); await guest.reload(); await loaded(guest); await guest.waitForTimeout(800);
  assert.deepEqual(await guest.evaluate(() => [window.__kd.screen, window.__kd.netWait]), ["home", null]);
  assert.ok(await until(() => host.evaluate(() => window.__kd.screen === "end"), 4000));
  assert.deepEqual((await card(host)).score, stand);
  assert.ok(await until(async () => (await status(m.id)).report1));
});

test("Verbindung weg: die Leiste sagt beiden, wer fehlt und was Warten und Gehen bedeuten", { skip: !hasPg && "kein Postgres" }, async () => {
  const { host, guest, m } = await pairUp("e12", null, "ranked");
  await age(m.id, 60);
  await network(guest, false);
  assert.ok(await waits(guest)); assert.ok(await waits(host));
  const bar = p => p.evaluate(() => new Promise(ok => { setTimeout(() => ok(document.getElementById("netWaitTxt").textContent + " | " + document.getElementById("netWaitSub").textContent), 100); }));
  await host.bringToFront(); assert.match(await bar(host), /^Warte auf .+ … \d+ s \| Kommt dein Gegner nicht zurück, gewinnst du meistens/);
  await guest.bringToFront(); assert.match(await bar(guest), /^Verbinde neu … \d+ s \| Deine Verbindung war weg.+Niederlage/);
  await network(guest, true);
});

test("Neu geladen während der Suche: Hinweis, „Weitersuchen“ sucht im selben Modus weiter; ohne Suche kein Hinweis", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, ida, errs } = await twoPlayers("e13", "ranked");
  const asked = () => A.evaluate(() => !document.getElementById("modal").hidden && document.getElementById("modalCard").innerText);
  await A.bringToFront(); await search(A, "ranked"); assert.ok(await until(async () => await queued(ida) === 1));
  await A.reload(); await loaded(A);
  assert.match(await until(asked, 4000) || "", /Suche beendet[^]*Weitersuchen/);
  await A.click("#modalOk");
  assert.ok(await until(() => searching(A), 6000), "sucht wieder"); assert.equal(await A.evaluate(() => window.__kd.mm.mode), "ranked");
  assert.ok(await until(async () => await queued(ida) === 1));
  // selbst abgebrochen, dann neu geladen: nichts zu sagen
  await A.evaluate(async () => (await import("/js/app/matchmaking.js")).cancelSearch());
  await A.reload(); await loaded(A); await A.waitForTimeout(1200);
  assert.equal(await asked(), false);
  assert.deepEqual(errs, []);
});

test("Suche abgebrochen, während die Anmeldung hängt, und neu gesucht: sofort zu sehen, genau ein Eintrag, auch der zweite Abbruch wirkt", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, ida, errs } = await twoPlayers("e14", "ranked");
  await A.bringToFront();
  let held = [];
  await A.route("**/rpc/queue_join", r => { if (held) held.push(r); else r.continue(); });
  const go = async mode => { await A.evaluate(m => { import("/js/app/matchmaking.js").then(x => x.findMatch(m)); }, mode); };
  const cancel = () => A.evaluate(async () => { (await import("/js/app/matchmaking.js")).cancelSearch(); (await import("/js/ui/nav.js")).showScreen("home", true); });
  const release = () => { const l = held; held = null; l.forEach(r => r.continue()); };
  await go("ranked"); assert.ok(await until(() => held.length === 1)); await cancel();
  await go("casual");
  assert.ok(await until(() => searchShown(A), 1000), "neue Suche ist da"); assert.equal(await A.isVisible("#srCancel"), true);
  release();
  const mode = async () => (await db("select mode from game.match_queue where player_id = $1", [ida])).map(x => x.mode).join();
  assert.ok(await until(async () => await mode() === "casual"), "angemeldet: " + await mode());
  await A.waitForTimeout(2500); assert.equal(await mode(), "casual", "und bleibt es"); assert.ok(await searching(A));
  // noch einmal hängend, diesmal auch die neue Suche abbrechen: kein Eintrag bleibt
  await cancel(); assert.ok(await until(async () => await mode() === ""));
  held = []; await go("ranked"); assert.ok(await until(() => held.length === 1)); await cancel(); await go("casual"); assert.ok(await until(() => searchShown(A), 1000)); await cancel();
  release(); await A.waitForTimeout(2000);
  assert.equal(await mode(), ""); assert.deepEqual(await A.evaluate(() => [window.__kd.screen, window.__kd.mm]), ["home", null]);
  assert.deepEqual(errs, []);
});

test("Abgebrochene Anmeldung schlägt später fehl → die neue Suche läuft weiter, ohne Fehlermeldung", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, B, errs } = await twoPlayers("e15");
  await A.bringToFront(); await search(A);
  await setHidden(B, true); await search(B);
  assert.ok(await until(() => A.isVisible("#srThem"), 15000), "Gegnerkarte");
  const held = [];
  await A.route("**/rpc/queue_join", r => { if (held.length) r.continue(); else held.push(r); });   // nur die erste hängt
  await B.close();
  assert.ok(await until(() => held.length === 1, 15000), "meldet sich neu an");
  await A.click("#srCancel");
  await A.evaluate(() => { import("/js/app/matchmaking.js").then(x => x.findMatch("casual")); });
  assert.ok(await until(() => searchShown(A), 1000), "neue Suche ist da");
  await held[0].fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ code: "P0001", message: "rate_limited" }) });
  assert.ok(await until(() => searching(A), 6000), "neue Suche angemeldet: " + await toasts(A));
  await A.waitForTimeout(1000); assert.ok(await searching(A));
  // dasselbe mit einer selbst gestarteten Suche
  held.length = 0;
  const drop = () => A.evaluate(async () => { (await import("/js/app/matchmaking.js")).cancelSearch(); (await import("/js/ui/nav.js")).showScreen("home", true); });
  const go = () => A.evaluate(() => { import("/js/app/modes.js").then(x => x.startMode("casual")); });
  await A.evaluate(() => { document.getElementById("toasts").replaceChildren(); });
  await drop(); await go(); assert.ok(await until(() => held.length === 1)); await drop(); await go();
  await held[0].fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ code: "P0001", message: "rate_limited" }) });
  assert.ok(await until(() => searching(A), 6000), "angemeldet"); await A.waitForTimeout(500);
  assert.equal(await toasts(A), "", "keine Meldung der abgebrochenen Suche");
  assert.deepEqual(errs.filter(e => !/status of 400/.test(e)), []);
});

test("Suche abgebrochen, während die Anmeldung hängt, dann neu geladen: abgemeldet, aber kein „Suche beendet“", { skip: !hasPg && "kein Postgres" }, async () => {
  const { A, ida, errs } = await twoPlayers("e16");
  await A.bringToFront();
  const held = []; await A.route("**/rpc/queue_join", r => { held.push(r); });
  await A.evaluate(() => { import("/js/app/matchmaking.js").then(x => x.findMatch("casual")); });
  assert.ok(await until(() => held.length === 1));
  await A.evaluate(async () => { (await import("/js/app/matchmaking.js")).cancelSearch(); });
  // im Browser kommt pagehide vor dem Abbruch der Anfragen, die angehaltene bricht hier schon vorher ab
  await A.evaluate(() => { dispatchEvent(new PageTransitionEvent("pagehide")); });
  const log = calls(A);
  await A.reload(); await loaded(A);
  assert.ok(await until(() => log.some(x => x.fn === "queue_leave")), "Abmeldung nachgeholt");
  await A.waitForTimeout(1200);
  assert.equal(await A.evaluate(() => document.getElementById("modal").hidden), true, "kein Hinweis");
  assert.equal(await queued(ida), 0);
  assert.deepEqual(errs, []);
});

test("Gegner hat verlassen, neue Suche abgebrochen, dann Raum für Freunde: der Gast bleibt verbunden", { skip: !hasPg && "kein Postgres" }, async () => {
  const { a, host, guest, m, q } = await pairUp("e17");
  await age(m.id, 60); await host.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await quitMatch(guest);
  assert.ok(await until(() => host.evaluate(() => window.__kd.screen === "end"), 4000));
  await host.bringToFront(); await host.click("#btnEndAgain");
  assert.ok(await until(() => searching(host), 5000)); await host.click("#srCancel");
  await host.evaluate(async () => {
    const peer = await import("/js/adapters/net/peerjs.js"); window.__drops = 0;
    (await import("/js/app/services.js")).provide({ net: { ...peer, drop: () => { window.__drops++; peer.drop(); } } });
    (await import("/js/app/online.js")).hostGame();
  });
  const code = await until(async () => { const c = (await host.textContent("#lobbyCode")).trim(); return /^[A-Z0-9]{3,}$/i.test(c) && c; });
  assert.ok(code, "Raum offen");
  await guest.close();
  const C = await a.ctx.newPage(); await C.goto(env.url + "/index.html" + q + "&as=e173&join=" + code); await loaded(C);
  await host.bringToFront();
  assert.ok(await until(() => host.evaluate(() => !!window.__kd.opp), 15000), "Gast ist da");
  await host.waitForTimeout(10000);
  assert.equal(await host.evaluate(() => window.__drops), 0, "nicht getrennt");
  assert.ok(await host.evaluate(() => !!window.__kd.opp));
});
