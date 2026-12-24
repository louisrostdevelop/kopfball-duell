// Gemeinsames der beiden Dateien zur Gegnersuche (matchmaking, matchmaking2): Datenbank, Server, zwei Spieler, vorgegebene Stände.
// Läuft gegen tools/dev-backend.mjs auf lokalem Postgres; ohne Postgres übersprungen.
import { before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, readdirSync, chmodSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { start, openPage, closeAll } from "./lib.mjs";

export const hasPg = existsSync("/usr/lib/postgresql") && readdirSync("/usr/lib/postgresql").length > 0;
export const MOCK = { path: fileURLToPath(new URL("./mockpeer.js", import.meta.url)) };
export const VIEW = { viewport: { width: 1100, height: 620 } };
const DB_SCRIPT = new URL("../../supabase/local/start-db.sh", import.meta.url).pathname;
export let env, be;
let dir;

/** Server und Browser für alle Tests einer Datei */
export function aufbau() {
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
}

export const db = async (sql, args = []) => (await be.pool.query(sql, args)).rows;
export const until = async (fn, ms = 8000) => { const t = Date.now(); for (;;) { const v = await fn(); if (v) return v; if (Date.now() - t > ms) return v; await new Promise(r => { setTimeout(r, 150); }); } };
export const userId = page => until(() => page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k) || "null"); return s && s.user && s.user.id; }, page.__key));
export async function closeModal(p) { for (let i = 0; i < 3; i++) { await p.waitForTimeout(400); if (await p.locator("#modalOk").isVisible()) await p.click("#modalOk"); } }
// Server-Stand neu holen (nach Änderungen direkt in der Datenbank)
export const resync = p => p.evaluate(async () => { const a = await import("/js/app/account.js"); const s = await import("/js/app/services.js"); a.applyState(await s.server.state()); });
// Spielstand (und Restzeit) beim Host ändern: als Korrektur, die beide Seiten übernehmen. Die Gegnersuche kennt keine
// Korrektur (das Spiel würde ungültig), deshalb erst auf beiden Seiten die Test-Umgehung; ohne new Function (CSP).
// Dabei kommt das Spiel zur Ruhe: Es läuft nebenher weiter, und im Zug und auf dem Jahrmarkt fiele sonst in jedem dritten Spiel ohne
// jede Eingabe ein echtes Tor. Hindernisse und Kugeln weg, der Ball liegt in der Mitte und wird nicht hochgeworfen (st.lie)
export const trust = (...ps) => Promise.all(ps.map(p => p.evaluate(() => { window.__kd.testTrustFix = true; })));
export const setState = async (p, g, s, t) => {
  await trust(p, g);
  await p.evaluate(async ([s2, t2]) => (await import("/js/app/rbnet.js")).rbForce(st => {
    const b = st.b, x = (st.p[0].x + st.p[1].x) / 2, y = 640 - b.r;
    st.s = s2; if (t2 !== null) st.t = t2;
    if (st.ph === "goal" || st.ph === "ko") { st.ph = "play"; st.pt = 0; }
    Object.assign(st, { obs: [], pu: [], puT: 999, lie: -999, lieX: x, lieY: y }); Object.assign(b, { x, y, vx: 0, vy: 0 });
  }), [s, t ?? null]);
};
// Funkloch einer Seite (dead): window.__netOff schneidet die Spielverbindung ab, ohne dass sie sauber schließt
export const DEAD = { content: `(() => { const B = window.BroadcastChannel; window.BroadcastChannel = class extends B {
  postMessage(m) { if (!window.__netOff) super.postMessage(m); }
  set onmessage(f) { super.onmessage = e => { if (!window.__netOff) f(e); }; } }; })();` };
// ganzes Netz einer Seite aus und wieder an (Spielverbindung und Server; der Browser meldet offline/online wie in echt)
export async function network(p, on) {
  const cdp = p.__cdp || (p.__cdp = await p.context().newCDPSession(p));
  await p.evaluate(off => { window.__netOff = off; }, !on);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: !on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
}
// Zwei Seiten mit frischen Konten (as=tag), Level 6; Ranked: verknüpft und eingestuft
export async function twoPlayers(tag, mode = "casual") {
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
export async function pairUp(tag, prep = null, mode = "casual", crash = null) {   // crash: diese Seite „stürzt“ mit dem Anpfiff ab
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
export const status = async id => (await db("select status, report1, report2 from game.matches where id = $1", [id]))[0];
// Stand vorgeben (Testhilfe), durchlaufen lassen, danach prüfen beide wieder wie im echten Spiel
export async function score(host, guest, s) {
  await setState(host, guest, s);
  assert.ok(await until(() => guest.evaluate(s2 => window.__kd.st.s.join() === s2.join(), s), 5000), "Stand vorgegeben");
  await guest.waitForTimeout(2500);
  for (const p of [host, guest]) await p.evaluate(() => { window.__kd.testTrustFix = false; });
  await guest.waitForTimeout(1500);
}
export const toasts = p => p.textContent("#toasts");
export const age = (id, s) => db("update game.matches set created_at = created_at - make_interval(secs => $2), p1_started_at = p1_started_at - make_interval(secs => $2), p2_started_at = p2_started_at - make_interval(secs => $2) where id = $1", [id, s]);
// Wartezeit für einseitige Meldungen vorspulen, dann wertet die Wartung
export async function lateSettle(id) {
  await db("update game.matches set report1 = jsonb_set(report1, '{at}', to_jsonb(now() - interval '10 minutes')) where id = $1 and report1 is not null", [id]);
  await db("update game.matches set report2 = jsonb_set(report2, '{at}', to_jsonb(now() - interval '10 minutes')) where id = $1 and report2 is not null", [id]);
  await db("select game.maintenance()");
}
export const ratings = async m => { const r = await db("select player_id, mmr from game.ratings where season_id = 1 and player_id in ($1, $2)", [m.p1, m.p2]); return [m.p1, m.p2].map(p => r.find(x => x.player_id === p).mmr); };
export const waits = p => until(() => p.evaluate(() => !!window.__kd.netWait), 20000);
export const kicked = p => p.evaluate(() => ["host", "guest"].includes(window.__kd.mode) && !!window.__kd.rb);
// sucht (beim Server angemeldet): auf dem Suchbildschirm oder schon beim Aufwärmen
export const searching = p => p.evaluate(() => (window.__kd.screen === "search" || window.__kd.mode === "warm") && window.__kd.mm && window.__kd.mm.state === "search" && !window.__kd.mm.rejoin);
export const warm = p => p.evaluate(() => window.__kd.mode === "warm" && window.__kd.screen === null);
/** Laufende Sitzung einer Seite: Nummer, endgültiger Takt, schon zurückgedreht? */
export const session = p => p.evaluate(() => { const k = window.__kd, r = k.rb; return r && !k.netWait && k.mm ? { ep: r.ep, sync: r.peer.session.sync, rewound: !!k.mm.rewound } : null; });
