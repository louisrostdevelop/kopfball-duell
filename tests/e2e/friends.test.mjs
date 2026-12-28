// Freunde: zwei Gäste merken sich nach einem Spiel, sehen sich online, laden ein, nehmen an, spielen, Bilanz. Dazu Link für
// Neue, Einladung mitten im Spiel, ablehnen, alter Server. Läuft gegen tools/dev-backend.mjs auf lokalem Postgres; ohne übersprungen.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, readdirSync, chmodSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { start, openPage, closeAll } from "./lib.mjs";

const hasPg = existsSync("/usr/lib/postgresql") && readdirSync("/usr/lib/postgresql").length > 0;
const DB_SCRIPT = new URL("../../supabase/local/start-db.sh", import.meta.url).pathname;
const MOCK = { path: fileURLToPath(new URL("./mockpeer.js", import.meta.url)) };
const VIEW = { viewport: { width: 1100, height: 620 } };
const skip = { skip: !hasPg && "kein Postgres" };
let env, be, dir, q;

before(async () => {
  if (!hasPg) return;
  dir = mkdtempSync(join(tmpdir(), "kd-fr-")); chmodSync(dir, 0o777);
  const dbUrl = execFileSync("bash", [DB_SCRIPT, dir, "55447"], { encoding: "utf8" }).trim().split("\n").pop();
  const { startDevBackend } = await import("../../tools/dev-backend.mjs");
  be = await startDevBackend({ dbUrl, port: 0 });
  await be.pool.query(`update game.config set value = '{"busy": 3, "near": 3, "far": 3, "alone": 3, "game": 3, "hidden": 3}' where key = 'friends_poll'`);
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
const sees = (p, sel, re, ms = 12000) => p.waitForFunction(([s, r, f]) => { const e = document.querySelector(s); return e && e.getClientRects().length && new RegExp(r, f).test(e.innerText); }, [sel, re.source, re.flags], { timeout: ms }).catch(async () => { throw new Error(`${sel} zeigt nicht ${re}: ${await p.locator(sel).first().innerText({ timeout: 500 }).catch(() => "(fehlt)")}`); });
const gone = (p, sel, ms = 12000) => p.waitForFunction(s => { const e = document.querySelector(s); return !e || !e.getClientRects().length; }, sel, { timeout: ms });
const setName = (p, name) => p.evaluate(async n => { (await import("/js/app/profile.js")).S.name = n; await (await import("/js/app/friends.js")).syncFriends(true); }, name);
const F = p => p.evaluate(async () => JSON.parse(JSON.stringify((await import("/js/app/friends.js")).F)));
const ready = p => p.waitForFunction(async () => (await import("/js/app/friends.js")).F.loaded, null, { timeout: 10000 });
const calm = async p => { for (let i = 0; i < 3; i++) { await p.waitForTimeout(400); if (await p.locator("#modalOk").isVisible()) await p.click("#modalOk"); } };
async function two() {
  const a = await openPage(env, VIEW, { init: [MOCK], query: q });
  const B = await a.ctx.newPage(), errors = a.errors;
  B.on("pageerror", e => errors.push("B: " + e.message));
  await B.goto(env.url + "/index.html" + q + "&as=b"); await B.waitForSelector("#loading.done", { state: "attached" });
  await ready(a.page); await ready(B); await calm(a.page); await calm(B);
  await setName(a.page, "Tim"); await setName(B, "Оля");
  return { A: a.page, B, errors, ctx: a.ctx };
}
// Spiel beenden: Stand als Korrektur, die beide Seiten übernehmen
async function finish(A, B, s) {
  for (const p of [A, B]) await p.waitForFunction(() => window.__kd.rb && window.__kd.rb.peer.frame > 20 && window.__kd.st.ph === "play", null, { timeout: 20000 });
  for (const p of [A, B]) await p.evaluate(() => { window.__kd.testTrustFix = true; });
  await A.evaluate(async x => (await import("/js/app/rbnet.js")).rbForce(st => { st.s = x; st.t = 0.3; }), s);
  for (const p of [A, B]) await p.waitForFunction(() => window.__kd.screen === "end", null, { timeout: 20000 });
}
const befriend = () => db("insert into game.friends (player_id, friend_id, status) select x.player_id, y.player_id, 'accepted' from game.social x, game.social y where x.player_id <> y.player_id on conflict (player_id, friend_id) do update set status = 'accepted'");
const fresh = () => db("delete from auth.users");
const home = p => p.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("home", true));

test("merken, bestätigen, neu laden, online sehen, einladen, annehmen, spielen, Bilanz", skip, async () => {
  await fresh();
  const { A, B, errors, ctx } = await two();
  const refused = []; ctx.on("response", async r => { if (r.status() === 400) refused.push(r.url().split("/").pop()); });
  await A.click("#navFriends");
  await sees(A, "#frList", /Als Freund merken/);
  // Raum mit Code wie bisher
  await A.click("#btnHost");
  await A.waitForFunction(() => /^[A-Z0-9]{4}$/.test(document.getElementById("lobbyCode").textContent));
  const code = await A.textContent("#lobbyCode");
  await B.click("#navFriends"); await B.fill("#codeIn", code); await B.click("#btnJoin");
  await sees(A, "#lobbyFriend button", /Als Freund merken/); await sees(B, "#lobbyFriend button", /Als Freund merken/);
  await A.click("#btnLobbyStart"); await finish(A, B, [3, 1]);

  // Ergebnis: A merkt sich B, B sieht es sofort und bestätigt
  await sees(A, "#endFriend button", /Als Freund merken/);
  await A.click("#endFriend button"); await sees(A, "#endFriend", /Anfrage an Оля gesendet/);
  await sees(B, "#endFriend button", /Tim als Freund bestätigen/, 2500);
  await B.click("#endFriend button");
  // das Spiel davor zählt schon
  await sees(B, "#endFriend", /Bilanz gegen Tim\s*0 : 1/); await sees(A, "#endFriend", /Bilanz gegen Оля\s*1 : 0/);

  // neu laden: alles noch da
  // Geht der Gast, ist der Gastgeber von selbst in der Lobby (sein Knopf auf dem Ergebnis ist dann weg)
  await B.click("#btnEndMenu"); await sees(A, "#scr-lobby", /Lobby/); await A.click("#btnLobbyLeave");
  for (const p of [A, B]) { await p.reload(); await p.waitForSelector("#loading.done", { state: "attached" }); await ready(p); await calm(p); }
  await setName(A, "Tim"); await setName(B, "Оля");
  await A.click("#navFriends");
  await sees(A, "#frList li", /Оля\s*online\s*1 : 0\s*Einladen/);
  assert.equal(await A.locator("#frList li").getAttribute("data-st"), "on");

  // einladen: B ist im Menü irgendwo anders
  await B.click("#navTasks");
  await A.click("#frList [data-act=invite]");
  await sees(A, "#lobbyNote", /Оля ist eingeladen\. Noch \d:\d\d/);
  await sees(B, "#ivTxt", /Tim lädt dich ein/);
  await B.click("#ivYes");
  await sees(B, "#scr-lobby", /Lobby/); await sees(B, "#lobbyFriend", /Bilanz gegen Tim\s*0 : 1/); await sees(A, "#lobbyFriend", /Bilanz gegen Оля\s*1 : 0/);
  await gone(B, "#inviteBar");
  assert.equal((await db("select count(*)::int n from game.friend_invites where status = 'open'"))[0].n, 0, "Einladung erledigt");

  await A.click("#btnLobbyStart"); await finish(A, B, [0, 2]);
  await sees(A, "#endFriend", /1 : 1/); await sees(B, "#endFriend", /1 : 1/);
  assert.deepEqual((await F(A)).friends[0].rec, { w: 1, l: 1, d: 0, last: [[0, 2], [3, 1]] });
  assert.deepEqual(refused.filter(x => x.startsWith("friend_")), [], "keine Freunde-Anfrage abgelehnt (die Spielmeldung schon: Spiel in Sekunden beendet)");
  assert.deepEqual(errors.filter(e => !/status of 400/.test(e)), []);
});

test("ohne Namen: überall „Gast 616A“ wie in der Liste; neuer Freund steht sofort da", skip, async () => {
  await fresh();
  const { A, B, errors } = await two(); await setName(A, ""); await setName(B, "");
  const tag = async p => "Gast " + (await F(p)).me.id.slice(-4).toUpperCase(), a = await tag(A), b = await tag(B);
  await A.click("#navFriends"); await A.click("#btnHost"); await A.waitForFunction(() => /^[A-Z0-9]{4}$/.test(document.getElementById("lobbyCode").textContent));
  await B.click("#navFriends"); await B.fill("#codeIn", await A.textContent("#lobbyCode")); await B.click("#btnJoin");
  await sees(A, "#vsName1", new RegExp(`^${b}$`)); await sees(B, "#vsName0", new RegExp(`^${a}$`));
  assert.deepEqual([await A.textContent("#vsName0"), await B.textContent("#vsName1")], ["Du", "Du"]);
  await sees(A, "#toasts", new RegExp(`${b} ist da`)); await sees(B, "#lobbyNote", new RegExp(`Warte, bis ${a} anpfeift`));
  await A.click("#btnLobbyStart"); await finish(A, B, [1, 0]);
  assert.deepEqual([await A.evaluate(() => window.__kd.names), await B.evaluate(() => window.__kd.names)], [["Du", b], [a, "Du"]]);
  await A.click("#endFriend button"); await sees(B, "#endFriend button", new RegExp(`${a} als Freund bestätigen`));
  // B bestätigt und geht zur Liste, während der Server für die nächste Abfrage lange braucht
  await B.waitForTimeout(1000); await slow(B, "friend_sync", 12000);
  await B.click("#endFriend button"); await sees(B, "#toasts", new RegExp(`${a} und du seid jetzt Freunde`)); await sees(B, "#endFriend", new RegExp(a));
  await A.click("#btnEndMenu"); await B.waitForFunction(() => window.__kd.screen === "lobby"); await B.click("#btnLobbyLeave");
  await sees(B, "#frList li", new RegExp(`${a}\\s*online[^]*Einladen`), 6000);
  await B.unroute("**/rpc/friend_sync"); await A.click("#btnLobbyLeave"); await sees(A, "#frList li", new RegExp(`${b}\\s*online`), 2500);
  assert.deepEqual(errors.filter(e => !/status of 400/.test(e)), []);
});

test("Einladen: der Bildschirm sagt es sofort, zweimal tippen lädt nur einmal ein", skip, async () => {
  await fresh();
  const { A, B, errors } = await two(); await befriend(); let n = 0, antworte; const halten = new Promise(ok => { antworte = ok; });
  await A.route("**/rpc/friend_invite", async r => { n++; await halten; await r.continue().catch(() => {}); });   // der Server antwortet erst, wenn der Bildschirm es sagt
  await A.click("#navFriends"); await sees(A, "#frList li", /Einladen/);
  await A.locator("#frList [data-act=invite]").dblclick();   // wartet, bis der Knopf still steht: die Liste rückt noch, wenn der Online-Status kommt
  await sees(A, "#lobbyNote", /Lade Оля ein/); antworte(); await sees(A, "#lobbyNote", /Оля ist eingeladen/); await sees(B, "#ivTxt", /Tim lädt dich ein/);
  assert.equal(n, 1); assert.deepEqual(errors, []);
});

test("Einladung mitten im Spiel wartet bis zum Ende; „Später“ und Ablauf sieht der Einladende", skip, async () => {
  await fresh();
  const { A, B, errors } = await two();
  await befriend();
  await B.click("#btnPlay"); await B.click("#btnKickoff");
  await A.click("#navFriends"); await sees(A, "#frList li", /im Spiel/);
  await A.click("#frList [data-act=invite]"); await sees(A, "#lobbyNote", /spielt gerade/);
  await B.waitForFunction(async () => (await import("/js/app/friends.js")).F.inv.length === 1, null, { timeout: 10000 });
  assert.equal(await B.locator("#inviteBar").isVisible(), false, "stört im Spiel nicht");
  await B.evaluate(async () => (await import("/js/app/game.js")).pause(true)); await B.waitForTimeout(1200);
  assert.equal(await B.locator("#inviteBar").isVisible(), false, "auch nicht in der Pause");
  await B.click("#btnQuit"); await sees(B, "#ivTxt", /Tim lädt dich ein/, 3000);
  await B.click("#ivNo"); await gone(B, "#inviteBar", 1000);
  await sees(A, "#lobbyNote", /kann gerade nicht/);
  await A.click("#lobbyFriend button"); await sees(B, "#ivTxt", /Tim lädt dich ein/);
  await db("update game.friend_invites set expires_at = now()");
  await sees(A, "#lobbyNote", /Keine Antwort/); await gone(B, "#inviteBar");
  // Lobby zu: nichts bleibt offen
  await A.click("#lobbyFriend button"); await sees(B, "#ivTxt", /Tim/); await A.click("#btnLobbyLeave"); await gone(B, "#inviteBar");
  assert.deepEqual(errors, []);
});

test("beim Aufwärmen annehmen: Suche endet, ab in die Lobby", skip, async () => {
  await fresh();
  const { A, B, errors } = await two();
  await befriend(); await db("update game.players set level = 3");
  await B.evaluate(async () => { await (await import("/js/app/matchmaking.js")).findMatch("casual"); });
  await B.bringToFront(); await B.waitForFunction(() => window.__kd.mode === "warm", null, { timeout: 12000 });
  await A.evaluate(async () => { const f = await import("/js/app/friends.js"); await f.syncFriends(true); (await import("/js/ui/nav.js")).showScreen("online"); f.invite(f.F.friends[0].id); });
  await sees(B, "#ivTxt", /Tim lädt dich ein/); await B.click("#ivYes");
  await sees(B, "#lobbyFriend", /Tim und du seid Freunde/);
  assert.equal((await db("select count(*)::int n from game.match_queue"))[0].n, 0, "nicht mehr in der Suche");
  assert.equal(await B.evaluate(() => window.__kd.mm), null);
  assert.deepEqual(errors, []);
});

// Dritter Spieler (Fremder in der Suche oder noch ein Freund)
async function third(ctx, name = "Eva") {
  const C = await ctx.newPage();
  await C.goto(env.url + "/index.html" + q + "&as=c"); await C.waitForSelector("#loading.done", { state: "attached" });
  await ready(C); await calm(C); await setName(C, name);
  return C;
}
const slow = (p, fn, ms) => p.route("**/rpc/" + fn, async r => { await new Promise(ok => { setTimeout(ok, ms); }); await r.continue().catch(() => {}); });
const kd = p => p.evaluate(() => { const k = window.__kd; return { screen: k.screen, mode: k.mode, mm: k.mm && k.mm.state }; });
const search = p => p.evaluate(async () => { (await import("/js/app/matchmaking.js")).findMatch("casual"); });
const invite = (p, name) => p.evaluate(async n => { const f = await import("/js/app/friends.js"); await f.syncFriends(true); (await import("/js/ui/nav.js")).showScreen("online"); f.invite(f.F.friends.find(x => x.name === n).id); }, name);
const queued = async () => (await db("select count(*)::int n from game.match_queue where match_id is null"))[0].n;

test("annehmen, während die Suche sich anmeldet oder gerade paart: niemand bleibt in der Suche hängen", skip, async () => {
  await fresh();
  const { A, B, errors, ctx } = await two(), C = await third(ctx);
  await befriend(); await db("update game.players set level = 3");
  await invite(A, "Оля"); await sees(B, "#ivTxt", /Tim lädt dich ein/);
  // Anmeldung noch unterwegs
  await slow(B, "queue_join", 2500); await search(B); await B.click("#ivYes");
  await sees(B, "#lobbyFriend", /Tim und du seid Freunde/); await B.waitForTimeout(3500);
  assert.deepEqual(await kd(B), { screen: "lobby", mode: "demo", mm: null }, "die Suche holt ihn nicht zurück");
  assert.equal(await queued(), 0, "wieder ausgetragen");
  await B.click("#btnLobbyLeave"); await A.click("#btnLobbyLeave"); await B.unroute("**/rpc/queue_join");
  // ein Fremder sucht, während die Antwort auf „Annehmen“ unterwegs ist
  await invite(A, "Оля"); await search(B); await B.waitForFunction(() => window.__kd.mm);
  await sees(B, "#ivTxt", /Tim lädt dich ein/);
  await slow(B, "friend_answer", 4000); await B.click("#ivYes"); await search(C);
  await sees(B, "#lobbyFriend", /Tim und du seid Freunde/);
  assert.equal((await kd(C)).mm, "search", "der Fremde sucht weiter, statt auf jemanden zu warten, der nicht kommt");
  assert.equal((await db("select count(*)::int n from game.matches"))[0].n, 0);
  assert.deepEqual(errors, []);
});

test("annehmen bei der neuen Suche hinter einer hängenden Anmeldung und beim Hinweis „Weitersuchen“", skip, async () => {
  await fresh();
  const { A, B, errors } = await two();
  await befriend(); await db("update game.players set level = 3");
  // erste Anmeldung hängt, abgebrochen, gleich neu gesucht: die Suche ist schon zu sehen
  await slow(B, "queue_join", 2500); await search(B); await B.waitForTimeout(200);
  await B.evaluate(async () => { (await import("/js/app/matchmaking.js")).cancelSearch(); }); await search(B); await B.waitForFunction(() => window.__kd.mm && window.__kd.mm.rejoin);
  await invite(A, "Оля"); await sees(B, "#ivTxt", /Tim lädt dich ein/); await B.click("#ivYes");
  await sees(B, "#lobbyFriend", /Tim und du seid Freunde/); await B.waitForTimeout(5500);
  assert.deepEqual(await kd(B), { screen: "lobby", mode: "demo", mm: null }); assert.equal(await queued(), 0, "beide Anmeldungen ausgetragen");
  await B.click("#btnLobbyLeave"); await A.click("#btnLobbyLeave"); await B.unroute("**/rpc/queue_join");
  // neu geladen während der Suche: die Einladung liegt über dem Hinweis, er geht mit dem Annehmen zu
  await search(B); await B.waitForFunction(() => window.__kd.mm && !window.__kd.mm.rejoin);
  await B.reload(); await B.waitForSelector("#loading.done", { state: "attached" }); await ready(B);
  await sees(B, "#modalCard", /Suche beendet[^]*Weitersuchen/);
  await setName(B, "Оля");
  await invite(A, "Оля"); await sees(B, "#ivTxt", /Tim lädt dich ein/); await B.click("#ivYes");
  await sees(B, "#lobbyFriend", /Tim und du seid Freunde/); await B.waitForTimeout(500);
  assert.equal(await B.isVisible("#modal"), false); assert.deepEqual(await kd(B), { screen: "lobby", mode: "demo", mm: null }); assert.equal(await queued(), 0);
  assert.deepEqual(errors, []);
});

test("Einladung beim Fund: verschwindet mit „Gegner gefunden“ und stört das Spiel nicht; auf der Karte „Gegner hat verlassen“ annehmen", skip, async () => {
  await fresh();
  const { A, B, errors, ctx } = await two(), C = await third(ctx);
  await befriend(); await db("update game.players set level = 3");
  await search(B); await B.bringToFront(); await B.waitForFunction(() => window.__kd.mode === "warm", null, { timeout: 12000 });
  await invite(A, "Оля"); await sees(B, "#ivTxt", /Tim lädt dich ein/);
  await B.evaluate(() => { window.__iv = []; setInterval(() => { const k = window.__kd; if (k.mm && k.mm.match && k.screen !== "end") window.__iv.push([Date.now(), document.querySelector("#inviteBar").checkVisibility()]); }, 50); });
  await search(C); await B.waitForFunction(() => window.__kd.mm && window.__kd.mm.match, null, { timeout: 15000 });
  const id = (await F(B)).friends.find(x => x.name === "Tim").id;
  await B.evaluate(async x => (await import("/js/app/friends.js")).acceptInvite(x), id);   // Tipp genau jetzt: das Spiel geht vor
  await B.waitForFunction(() => window.__kd.rb && window.__kd.rb.peer.frame > 60, null, { timeout: 20000 });
  const iv = await B.evaluate(() => window.__iv);
  assert.deepEqual(iv.filter(([t, on]) => on && t - iv[0][0] > 1100), [], "höchstens bis zum nächsten Takt zu sehen");
  assert.equal((await F(B)).inv.length, 1, "sie bleibt für danach");
  // Gegner geht: die Karte steht, die Einladung ist wieder da
  await db("update game.matches set created_at = now() - interval '60 seconds', p1_started_at = now() - interval '55 seconds', p2_started_at = now() - interval '55 seconds'");
  for (const p of [B, C]) await p.evaluate(() => { window.__kd.t0 = Date.now() - 60000; });
  await C.evaluate(async () => (await import("/js/app/online.js")).leaveMatch());
  await sees(B, "#endTitle", /Gegner hat verlassen/i); await sees(B, "#ivTxt", /Tim lädt dich ein/, 3000);
  await B.click("#ivYes"); await sees(B, "#lobbyFriend", /Tim und du seid Freunde/); await sees(A, "#lobbyFriend", /Оля und du seid Freunde/);
  await B.waitForTimeout(1500); assert.deepEqual(await kd(B), { screen: "lobby", mode: "demo", mm: null }); assert.equal(await queued(), 0);
  assert.equal((await db("select count(*)::int n from game.matches where report1 is not null or report2 is not null"))[0].n, 1, "der Abgang ist gemeldet");
  assert.deepEqual(errors, []);
});

test("Einladung ist beim Annehmen schon weg: die Suche läuft weiter", skip, async () => {
  await fresh();
  const { A, B, errors } = await two();
  await befriend(); await db("update game.players set level = 3");
  await invite(A, "Оля"); await search(B); await sees(B, "#ivTxt", /Tim lädt dich ein/);
  // die nächste Abfrage nähme die Einladung schon vor dem Tipp vom Bildschirm
  await B.evaluate(async () => (await import("/js/app/friends.js")).syncFriends()); await slow(B, "friend_sync", 15000);
  await db("delete from game.friend_invites"); await B.click("#ivYes");
  await sees(B, "#toasts", /Einladung ist abgelaufen/); await B.waitForFunction(() => window.__kd.mm && window.__kd.mm.state === "search");
  await B.waitForTimeout(500); assert.equal(await queued(), 1);
  assert.deepEqual(errors.filter(e => !/status of 400/.test(e)), []);
});

test("Spiel beginnt, während die Antwort auf „Annehmen“ unterwegs ist: es läuft weiter, der Freund erfährt es", skip, async () => {
  await fresh();
  const { A, B, errors } = await two();
  await befriend();
  await invite(A, "Оля"); await sees(B, "#ivTxt", /Tim lädt dich ein/);
  await slow(B, "friend_answer", 2500); await B.click("#ivYes");
  await B.evaluate(async () => { const g = await import("/js/app/game.js"); g.beginMatch({ mode: "cpu", chars: ["kalle", "yuki"], arena: "stadion", rules: {}, golden: true, diff: 0, names: ["a", "b"], labels: [null, null] }); });
  await sees(A, "#lobbyNote", /kann gerade nicht/, 20000);
  assert.deepEqual(await kd(B), { screen: null, mode: "cpu", mm: null });
  assert.deepEqual(errors, []);
});

test("„Nächster Gegner“ getippt und dann die Einladung angenommen: ab in die Lobby, keine Suche", skip, async () => {
  await fresh();
  const { A, B, errors, ctx } = await two();
  await db("update game.players set level = 3");
  for (const p of [A, B]) await search(p);
  await A.waitForFunction(() => window.__kd.rb, null, { timeout: 25000 });
  const [host, guest] = await A.evaluate(() => window.__kd.mode) === "host" ? [A, B] : [B, A];
  await finish(host, guest, [2, 0]);
  const C = await third(ctx); await befriend(); await setName(C, "Eva");
  const name = await B.evaluate(async () => (await import("/js/app/profile.js")).S.name);
  await invite(C, name); await sees(B, "#ivTxt", /Eva lädt dich ein/);
  await slow(B, "queue_join", 2000);
  await B.click("#btnEndAgain"); await B.click("#ivYes");
  await sees(B, "#lobbyFriend", /Eva und du seid Freunde/); await B.waitForTimeout(3000);
  assert.deepEqual(await kd(B), { screen: "lobby", mode: "demo", mm: null }); assert.equal(await queued(), 0);
  assert.deepEqual(errors.filter(e => !/status of 400/.test(e)), []);
});

test("aus der eigenen Lobby annehmen: eigene Einladung endet, sofort „Verbinde…“ mit gesperrten Knöpfen", skip, async () => {
  await fresh();
  const { A, B, errors, ctx } = await two(), C = await third(ctx);
  await befriend();
  await invite(B, "Eva"); await sees(C, "#ivTxt", /Оля lädt dich ein/);
  await invite(A, "Оля"); await sees(B, "#ivTxt", /Tim lädt dich ein/);
  await B.evaluate(() => { window.__mockNet = { lat: 2500, jit: 0 }; });   // „welcome“ braucht
  await B.click("#ivYes"); await sees(B, "#lobbyNote", /^Verbinde…$/, 1500);
  const look = () => B.evaluate(() => ({ code: document.getElementById("inviteBox").getClientRects().length > 0, start: document.getElementById("btnLobbyStart").getClientRects().length > 0, open: [...document.querySelectorAll("#btnLobbyHead, #lobbyOpts button")].filter(b => !b.disabled).length }));
  assert.deepEqual(await look(), { code: false, start: false, open: 0 });
  assert.equal((await F(B)).out, null); await gone(C, "#inviteBar");
  await sees(B, "#lobbyNote", /Warte, bis Tim anpfeift/);
  assert.equal(await B.locator("#btnLobbyHead").isDisabled(), false);
  assert.deepEqual(errors, []);
});

test("angenommen, aber nicht gekommen: nach 30 s „Nochmal einladen“", skip, async () => {
  await fresh();
  const { A, B, errors } = await two();
  await befriend();
  await invite(A, "Оля"); await sees(A, "#lobbyNote", /eingeladen/);
  await db("update game.friend_invites set status = 'accepted'"); await sees(A, "#lobbyNote", /Оля kommt/);
  const left = await A.evaluate(async () => { const o = (await import("/js/app/friends.js")).F.out, ms = o.until - Date.now(); o.until = Date.now(); return ms; });
  assert.ok(left > 20000 && left <= 30000, "Frist: " + left);
  await sees(A, "#lobbyNote", /Keine Antwort von Оля/); await A.click("#lobbyFriend button");
  await sees(B, "#ivTxt", /Tim lädt dich ein/);
  assert.deepEqual(errors, []);
});

test("zweiter Tab zu oder Lobby neu geladen: Einladung und Online-Status bleiben", skip, async () => {
  await fresh();
  const { A, B, errors, ctx } = await two();
  await befriend(); await B.click("#navFriends");
  await invite(A, "Оля"); await sees(B, "#ivTxt", /Tim lädt dich ein/);
  const A2 = await ctx.newPage(); await A2.goto(env.url + "/index.html" + q); await A2.waitForSelector("#loading.done", { state: "attached" }); await ready(A2);
  await A2.close({ runBeforeUnload: true }); await B.waitForTimeout(4000);
  const state = async () => { const f = await F(B); return [f.friends[0].st, f.inv.length]; };
  assert.deepEqual(await state(), ["on", 1], "zweiter Tab zu");
  const code = await A.textContent("#lobbyCode");
  await A.reload(); await A.waitForSelector("#loading.done", { state: "attached" }); await ready(A);
  await sees(A, "#lobbyNote", /Оля ist eingeladen/); assert.equal(await A.textContent("#lobbyCode"), code);
  await B.waitForTimeout(4000); assert.deepEqual(await state(), ["on", 1], "neu geladen");
  await B.click("#ivYes"); await sees(B, "#lobbyFriend", /und du seid Freunde/);
  await A.click("#btnLobbyLeave"); await A.close({ runBeforeUnload: true });
  await B.evaluate(async () => { (await import("/js/ui/nav.js")).showScreen("online"); });   // nur dort holt die Seite die Liste laufend neu
  await B.waitForFunction(async () => (await import("/js/app/friends.js")).F.friends[0].st === "today", null, { timeout: 12000 });
  assert.deepEqual(errors, []);
});

test("Anfrage: auf dem Freunde-Bildschirm nur die Zeile in der Liste, kein Hinweis darüber", skip, async () => {
  await fresh();
  const { A, B, errors } = await two(), id = (await F(B)).me.id, ask = () => A.evaluate(async x => (await import("/js/app/friends.js")).askFriend(x, "Оля"), id);
  await ask(); await sees(B, "#toasts", /Tim möchte dein Freund sein/);
  await B.click("#navFriends"); await sees(B, "#frList", /Tim[\s\S]*Annehmen/);
  assert.doesNotMatch(await B.textContent("#toasts"), /möchte/, "Hinweis von der Startseite liegt nicht mehr darüber");
  await db("delete from game.friends"); await gone(B, "#frList [data-act=yes]");
  await ask(); await sees(B, "#frList", /Tim[\s\S]*Annehmen/); await B.waitForTimeout(500);
  assert.doesNotMatch(await B.textContent("#toasts"), /möchte/);
  assert.deepEqual(errors, []);
});

test("nach einem Casual-Spiel merken; Ranked bietet es nicht an", skip, async () => {
  await fresh();
  const { A, B, errors } = await two();
  await db("update game.players set level = 3");
  for (const p of [A, B]) p.evaluate(async () => { await (await import("/js/app/matchmaking.js")).findMatch("casual"); });
  await A.waitForFunction(() => window.__kd.rb, null, { timeout: 25000 });
  const side = await A.evaluate(() => window.__kd.mode), [host, guest] = side === "host" ? [A, B] : [B, A];
  await finish(host, guest, [2, 0]);
  await sees(A, "#endFriend button", /Als Freund merken/); await A.click("#endFriend button");
  await sees(B, "#endFriend button", /als Freund bestätigen/); await B.click("#endFriend button");
  await sees(A, "#endFriend", /seid Freunde/);
  assert.equal((await db("select count(*)::int n from game.friend_reports"))[0].n, 0, "Bilanz nur aus Freunde-Spielen");
  await A.evaluate(async () => { window.__kd.mm.mode = "ranked"; (await import("/js/ui/screens/friends.js")).endFriends(); });
  assert.equal(await A.locator("#endFriend").isVisible(), false);
  assert.deepEqual(errors.filter(e => !/status of 400/.test(e)), []);   // Spiel in Sekunden beendet: die Wertung lehnt der Server ab
});

test("Anfrage ablehnen, blockieren, entfernen; Zahl auf der Startseite; Status verbergen", skip, async () => {
  await fresh();
  const { A, B, errors } = await two();
  const id = (await F(B)).me.id;
  await A.evaluate(async x => (await import("/js/app/friends.js")).askFriend(x, "Оля"), id);
  await sees(B, "#friendBadge", /1/); await sees(B, "#toasts", /Tim möchte dein Freund sein/);
  await B.click("#navFriends"); await B.click("#frList [data-act=no]"); await sees(B, "#frList", /Hier siehst du dann/);
  await A.click("#navFriends"); await sees(A, "#frList", /wartet auf Antwort/);
  await befriend(); await sees(A, "#frList li", /online/);
  await B.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("settings")); await B.click("#tglVisible");
  await A.waitForFunction(() => { const e = document.querySelector("#frList li"); return e && e.dataset.st === ""; });
  await A.click("#frList [data-act=open]"); await sees(A, "#modalCard", /Noch kein Spiel gegeneinander/);
  await A.click("#modalCard [data-act=block]"); await sees(A, "#modalCard", /Wirklich blockieren/); await A.click("#modalCard [data-act=block]");
  await sees(A, "#frBlocked", /Blockiert \(1\)/);
  assert.equal((await db("select count(*)::int n from game.friends where status = 'accepted'"))[0].n, 0);
  await A.click("#frBlocked"); await A.click("#modalCard [data-id]"); await gone(A, "#frBlocked");
  assert.deepEqual(errors, []);
});

test("Freundes-Link holt einen Neuen ins Spiel; Name unbekannt und Server ohne Freunde", skip, async () => {
  await fresh();
  const a = await openPage(env, VIEW, { init: [MOCK, () => { delete Navigator.prototype.share; }], query: q });
  const A = a.page; await ready(A); await calm(A); await setName(A, "Tim");
  await A.click("#navFriends");
  await A.fill("#frName", "gibtsnicht"); await A.click("#frAdd [type=submit]"); await sees(A, "#frMsg", /Keinen Spieler/);
  const link = await A.evaluate(async () => { const f = await import("/js/app/friends.js"); return f.friendLink("https://headstars.app/"); });
  const token = new URL(link).searchParams.get("friend");
  await A.evaluate(async () => (await import("/js/app/friends.js")).syncFriends());
  const N = await a.ctx.newPage();
  await N.goto(env.url + "/index.html" + q + "&as=neu&friend=" + token); await N.waitForSelector("#loading.done", { state: "attached" });
  await sees(N, "#modalCard", /Freunde werden\?[\s\S]*Tim möchte mit dir spielen/);
  assert.doesNotMatch(N.url(), /friend=/, "Adresse aufgeräumt");
  await N.click("#modalOk"); await sees(N, "#frList li", /Tim\s*online/); await sees(A, "#frList li", /Gast [0-9A-F]{4}/);

  // Server kennt die Funktionen noch nicht: Seite wie bisher
  const old = await openPage(env, VIEW, { init: [MOCK] , query: q + "&as=alt" });
  await old.ctx.route("**/rpc/friend_*", r => r.fulfill({ status: 404, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"code":"PGRST202","message":"x"}' }));
  await old.page.reload(); await old.page.waitForSelector("#loading.done", { state: "attached" }); await calm(old.page);
  await gone(old.page, "#navFriends"); assert.ok(await old.page.locator("#navAch").isVisible());
  await old.page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("online"));
  assert.equal(await old.page.locator("#frPanel").isVisible(), false); assert.ok(await old.page.locator("#btnHost").isVisible());
  await home(old.page);
  assert.deepEqual([...a.errors.filter(e => !/status of 400/.test(e)), ...old.errors.filter(e => !/status of (400|404)/.test(e))], []);
});
