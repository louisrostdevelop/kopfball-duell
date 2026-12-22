// Server-Adapter (js/adapters/server/supabase.js): Gegnersuche mit Version, auch gegen einen Server ohne client_version
import { test } from "node:test";
import assert from "node:assert/strict";
import { supabaseServer } from "../../js/adapters/server/supabase.js";
import { ServerError } from "../../js/adapters/server/supabase-rest.js";

const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
// Ersatz für den REST-Client: merkt sich die Aufrufe, antwortet über fn(args)
const fake = fn => { const calls = []; return { calls, rpc: async (name, args) => { calls.push({ name, args }); return fn(args); } }; };

test("queueJoin schickt die Version mit", async () => {
  const c = fake(() => ({ queued: true }));
  assert.deepEqual(await supabaseServer(c, mem()).queueJoin("casual", "head:kalle", null, 12), { queued: true });
  assert.deepEqual(c.calls, [{ name: "queue_join", args: { queue_mode: "casual", head: "head:kalle", cos: null, client_version: 12 } }]);
});

test("queueJoin: alter Server kennt client_version nicht (404) -> einmal ohne Version", async () => {
  const c = fake(a => { if ("client_version" in a) throw new ServerError("Could not find the function api.queue_join", 404, "PGRST202"); return { queued: true }; });
  assert.deepEqual(await supabaseServer(c, mem()).queueJoin("ranked", "head:kalle", { frame: "x" }, 12), { queued: true });
  assert.equal(c.calls.length, 2);
  assert.deepEqual(c.calls[1].args, { queue_mode: "ranked", head: "head:kalle", cos: { frame: "x" } });
});

test("queueJoin: andere Fehler nicht wiederholen", async () => {
  const c = fake(() => { throw new ServerError("level_required", 400, "2"); });
  await assert.rejects(supabaseServer(c, mem()).queueJoin("casual", "head:kalle", null, 12), e => e.code === "level_required");
  assert.equal(c.calls.length, 1);
});

test("queueJoin ohne Version: kein client_version im Aufruf", async () => {
  const c = fake(() => ({ queued: true }));
  await supabaseServer(c, mem()).queueJoin("casual", "head:kalle");
  assert.deepEqual(c.calls[0].args, { queue_mode: "casual", head: "head:kalle", cos: null });
});

test("Freunde: ein Nein, das der Server mitzählt ({ error }), kommt als Fehler mit Code an", async () => {
  const c = fake(a => (a.friend_name === "nie" ? { error: "unknown_player" } : { status: "pending" })), s = supabaseServer(c, mem());
  await assert.rejects(s.friend("request", { friend_name: "nie" }), e => e.code === "unknown_player" && e.status === 400);
  await assert.rejects(s.friendRequest("nie"), e => e.code === "unknown_player");
  assert.deepEqual(await s.friend("request", { friend_name: "da" }), { status: "pending" });
});

// Spielmeldungen: Störungen beim Token-Erneuern (429, 401 vom Gateway, 400 mit unbekanntem Code) sind kein endgültiges
// Nein des Servers. Die Meldung bleibt in der Warteschlange und geht später raus.
test("Warteschlange bleibt bei Fehlern beim Erneuern und bei 429 erhalten", async () => {
  const { createClient } = await import("../../js/adapters/server/supabase-rest.js");
  const res = (status, body) => ({ ok: status < 300, status, text: async () => JSON.stringify(body) });
  for (const [name, r] of [["429", res(429, { error_code: "over_request_rate_limit" })], ["401 Gateway", res(401, { message: "Invalid API key" })], ["400 unbekannt", res(400, { error_code: "validation_failed" })]]) {
    const st = mem();
    st.setItem("kopfball-duell-session", JSON.stringify({ access_token: "a", refresh_token: "r", expires_at: Math.floor(Date.now() / 1000) - 10, user: { id: "gast", is_anonymous: true } }));
    const client = createClient({ url: "https://x.test", anonKey: "k", storage: st, fetch: async () => r });
    const srv = supabaseServer(client, st);
    await assert.rejects(srv.reportMatch({ mode: "cpu" }));
    assert.equal(srv.pending(), 1, name + ": Meldung wartet");
    const out = await srv.flush();
    assert.deepEqual([out.rejected, out.left], [0, 1], name + ": nicht verworfen");
  }
  // 429 direkt vom Server (Rate-Limit der Funktion): ebenfalls kein Nein
  const st = mem(), srv = supabaseServer(fake(() => { throw new ServerError("over_request_rate_limit", 429); }), st);
  await assert.rejects(srv.reportMatch({ mode: "cpu" }));
  assert.equal(srv.pending(), 1);
});

// Gast anlegen scheitert (Captcha, anonyme Anmeldung aus, 403) oder trotz frischem Token nochmal 401: das ist nicht die
// Antwort der Spielmeldung. Sie bleibt liegen; flush hört beim ersten solchen Fehler auf (kein Captcha pro Spiel).
test("Warteschlange bleibt, wenn der Weg zur Sitzung scheitert; flush holt nur ein Captcha", async () => {
  const { createClient } = await import("../../js/adapters/server/supabase-rest.js");
  const res = (status, body) => ({ ok: status < 300, status, text: async () => JSON.stringify(body) });
  for (const [status, body, code] of [[400, { code: 400, error_code: "captcha_failed", msg: "captcha protection" }, "captcha_failed"],
    [422, { code: 422, error_code: "anonymous_provider_disabled" }, "offline"], [403, { message: "forbidden" }, "offline"]]) {
    const st = mem(); let caps = 0;
    const client = createClient({ url: "https://x.test", anonKey: "k", storage: st, fetch: async () => res(status, body), captcha: async () => { caps++; return "tok"; } });
    const srv = supabaseServer(client, st);
    await assert.rejects(srv.reportMatch({ mode: "cpu", n: 1 }), e => e.code === code && e.status === 0);
    await assert.rejects(srv.reportMatch({ mode: "cpu", n: 2 }));
    assert.equal(srv.pending(), 2, status + ": beide warten");
    caps = 0;
    const out = await srv.flush();
    assert.deepEqual([out.sent, out.rejected, out.left, caps], [0, 0, 2, 1], status + ": aufgehört, ein Captcha");
  }
  // zweites 401 nach dem Erneuern
  const st = mem();
  st.setItem("kopfball-duell-session", JSON.stringify({ access_token: "a", refresh_token: "r", expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: "gast", is_anonymous: true } }));
  const fetch = async u => (u.includes("/auth/v1/token") ? res(200, { access_token: "a2", refresh_token: "r2", expires_in: 3600, user: { id: "gast", is_anonymous: true } }) : res(401, { message: "Invalid API key" }));
  const srv = supabaseServer(createClient({ url: "https://x.test", anonKey: "k", storage: st, fetch }), st);
  await assert.rejects(srv.reportMatch({ mode: "cpu" }), e => e.status === 0);
  assert.equal(srv.pending(), 1, "zweites 401: Meldung wartet");
});

test("Captcha auf Knopfdruck gesperrt: captcha_failed, ohne Internet aber offline; danach klappt der nächste Versuch", async () => {
  const { createClient } = await import("../../js/adapters/server/supabase-rest.js");
  let down = false, blocked = true;
  const fetch = async u => {
    if (down) throw new Error("kein Netz");
    if (u.endsWith("/auth/v1/settings")) return { ok: true, status: 200, text: async () => "{}" };
    return { ok: true, status: 200, text: async () => JSON.stringify({ access_token: "a", refresh_token: "r", expires_in: 3600, user: { id: "g", is_anonymous: true } }) };
  };
  const client = createClient({ url: "https://x.test", anonKey: "k", storage: mem(), fetch, captcha: async () => { if (blocked) throw new Error("captcha_blocked"); return "tok"; } });
  for (const [off, code] of [[false, "captcha_failed"], [true, "offline"]]) {
    down = off;
    await assert.rejects(client.connect(), e => e.code === code && e.status === 0);
    await assert.rejects(client.sendLoginCode("a@b.de"), e => e.code === code && e.status === 0);
  }
  down = blocked = false;
  assert.equal((await client.connect()).user.id, "g");
});

test("Anfrage-Nummern: beim Absenden vergeben, am Ergebnis und an seinem Stand vermerkt", async () => {
  const { REQ } = await import("../../js/adapters/server/supabase.js");
  let release; const hold = new Promise(r => { release = r; });
  const c = { rpc: async name => { if (name === "claim_daily") await hold; return name === "me" ? { coins: 2 } : { state: { coins: 1 } }; } };
  const srv = supabaseServer(c, mem());
  const daily = srv.claimDaily();   // früher abgeschickt, kommt später an
  const me = await srv.state();
  release(); const d = await daily;
  assert.ok(d.state[REQ].n < me[REQ].n, "Tagesbonus hat die kleinere Nummer");
  assert.equal(me[REQ].read, true); assert.equal(d.state[REQ].read, false);
});

// Ergebnis der Gegnersuche: kommt es wegen Netzausfall nicht an, bleibt es im Browser und geht später raus
test("Online-Ergebnis: Netz weg → gemerkt, auch nach einem Neuladen, dann nachgereicht", async () => {
  const st = mem(), r = { score: [2, 1], duration: 90 }, info = { mode: "ranked", role: "host" };
  let net = false;
  const c = { ...fake(() => { if (!net) throw new ServerError("offline", 0); return { status: "settled", result: { winner: 1 } }; }), user: () => ({ id: "ich" }) };
  await assert.rejects(supabaseServer(c, st).reportOnline("m1", r, info));
  const srv = supabaseServer(c, st);   // neu geladen, gleicher Speicher
  assert.equal(srv.pendingOnline(), 1);
  assert.deepEqual([await srv.flushOnline(), srv.pendingOnline()], [[], 1], "weiter offline: bleibt");
  net = true;
  const [late] = await srv.flushOnline(); assert.ok(Math.abs(Date.now() - late.t) < 5000, "Zeitpunkt des Spiels"); delete late.t;
  assert.deepEqual(late, { match: "m1", info, res: { status: "settled", result: { winner: 1 } } });
  assert.deepEqual(c.calls.at(-1), { name: "report_match", args: { match: "m1", r } });
  assert.equal(srv.pendingOnline(), 0);
});

test("Online-Ergebnis: nur die Antwort ging verloren, Nein des Servers, fremdes Konto, gleich angekommen", async () => {
  const st = mem(); let me = "ich", answer = () => { throw new ServerError("offline", 0); };
  const c = { ...fake(() => answer()), user: () => ({ id: me }) }, srv = supabaseServer(c, st);
  await assert.rejects(srv.reportOnline("m1", { score: [1, 0], duration: 90 }));
  answer = () => { throw new ServerError("already_reported", 400); };
  assert.deepEqual((await srv.flushOnline()).map(x => x.res), [{ status: "waiting" }], "schon da: wie angekommen");
  assert.equal(srv.pendingOnline(), 0);
  answer = () => { throw new ServerError("rate_limited", 400); };
  await assert.rejects(srv.reportOnline("m2", { score: [1, 0], duration: 90 }));
  assert.equal(srv.pendingOnline(), 1, "zu viele Anfragen: später");
  const wait = answer;
  me = "anderer"; assert.equal(srv.pendingOnline(), 0, "anderes Konto meldet es nicht");
  answer = () => ({ status: "waiting" }); await srv.reportOnline("m2", { score: [1, 0], duration: 90 });
  me = "ich"; answer = wait; assert.equal(srv.pendingOnline(), 1, "beide im selben Browser: das eigene bleibt gemerkt");
  answer = () => { throw new ServerError("implausible", 400); };
  assert.deepEqual((await srv.flushOnline()).map(x => x.res.status), ["error"]);
  assert.equal(srv.pendingOnline(), 0, "Nein des Servers: verworfen");
  answer = () => ({ status: "waiting" });
  await srv.reportOnline("m3", { score: [1, 0], duration: 90 });
  assert.equal(srv.pendingOnline(), 0, "angekommen: nichts gemerkt");
});

test("„Gegner weg“: eigenes Netz weg → verworfen; Server gestört → nachgereicht, aber nicht über einen Netzausfall", async () => {
  const gone = { score: [0, 3], duration: 60, forfeit: true }, off = () => { throw new ServerError("offline", 0); }, busy = () => { throw new ServerError("http_503", 503); };
  let answer = off; const st = mem(), c = { ...fake(() => answer()), user: () => ({ id: "ich" }) }, srv = supabaseServer(c, st);
  await assert.rejects(srv.reportOnline("m1", gone), e => e.status === 0);
  assert.equal(srv.pendingOnline(), 0, "selbst offline: nichts gemerkt");
  // Seite geht zu, während gesendet wird: auch dann liegt nichts bereit
  answer = () => new Promise(() => {}); srv.reportOnline("m2", gone);
  assert.equal(supabaseServer(c, st).pendingOnline(), 0, "unterwegs: nicht gemerkt");
  answer = busy; await assert.rejects(srv.reportOnline("m3", gone));
  assert.equal(srv.pendingOnline(), 1, "Server gestört: später nochmal");
  answer = () => ({ status: "waiting" }); assert.equal((await srv.flushOnline()).length, 1); assert.equal(srv.pendingOnline(), 0);
  answer = busy; await assert.rejects(srv.reportOnline("m4", gone));
  answer = off; assert.deepEqual([await srv.flushOnline(), srv.pendingOnline()], [[], 0], "dann selbst offline: verworfen");
});

test("„Gegner weg“ kurz nach dem Anpfiff: wartet, bis der Server es annimmt, auch über ein Neuladen", async () => {
  const gone = { score: [0, 0], duration: 10, forfeit: true }, st = mem(), sent = [];
  const c = { ...fake(() => { sent.push(Date.now()); return { status: "waiting" }; }), user: () => ({ id: "ich" }) }, srv = supabaseServer(c, st), from = Date.now() + 120;
  const p = srv.reportOnline("m1", gone, { from });
  assert.deepEqual(await srv.flushOnline(), [], "noch nicht");
  const neu = supabaseServer(c, st);   // Seite neu geladen
  assert.equal(neu.pendingOnline(), 1, "gemerkt"); assert.deepEqual(await neu.flushOnline(), []); assert.deepEqual(sent, []);
  await p; assert.equal(sent.length, 1); assert.ok(sent[0] >= from - 2); assert.equal(srv.pendingOnline(), 0);
});

// Der Server zählt Endlos und Cup in der Reihenfolge, in der die Meldungen ankommen
test("Meldung scheitert kurz am Netz: die nächste schickt sie zuerst, zehn Endlos-Siege bleiben zehn", async () => {
  const seen = []; let streak = 0, best = 0, down = false;
  const c = { rpc: async (name, { r }) => {
    if (down) throw new ServerError("offline", 0);
    seen.push(r.run); streak = Math.min(streak, r.run) + 1; best = Math.max(best, streak);   // wie api.report_cpu_match
    return { run: r.run, state: {} };
  } };
  const srv = supabaseServer(c, mem());
  for (let run = 0; run < 10; run++) {
    down = run === 4;
    const p = srv.reportMatch({ mode: "endless", won: true, run });
    if (down) await assert.rejects(p, e => e.status === 0); else assert.equal((await p).run, run, "Antwort gehört zur eigenen Meldung");
    assert.equal(srv.pending(), down ? 1 : 0);
  }
  assert.deepEqual(seen, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); assert.equal(best, 10);
});

test("Wartende und neue Meldungen laufen nie gleichzeitig; flush nebenbei zählt nur die wartenden", async () => {
  const st = mem(), seen = []; let busy = 0;
  st.setItem("kopfball-duell-pending", JSON.stringify([{ k: "alt-1", r: { n: 1 } }, { k: "alt-2", r: { n: 2 } }, { k: "alt-3", r: { n: 3 } }]));
  const c = { rpc: async (name, { r }) => {
    assert.equal(++busy, 1, "nur eine unterwegs"); await new Promise(ok => { setTimeout(ok, 2); }); busy--;
    seen.push(r.n); if (r.n === 2) throw new ServerError("implausible", 400);
    return { n: r.n };
  } };
  const srv = supabaseServer(c, st), out = srv.flush(), a = srv.reportMatch({ n: 4 }), b = srv.reportMatch({ n: 5 });
  assert.deepEqual([(await a).n, (await b).n], [4, 5]);
  assert.deepEqual(seen, [1, 2, 3, 4, 5]);
  const o = await out;
  assert.deepEqual([o.sent, o.rejected, o.left, o.results.map(x => x.n)], [2, 1, 0, [1, 3]]);
  assert.deepEqual((await srv.flush()).sent, 0, "nichts mehr übrig");
});

test("Netz weg bei einer wartenden Meldung: die neue wartet dahinter", async () => {
  const st = mem(), c = fake(() => { throw new ServerError("offline", 0); }), srv = supabaseServer(c, st);
  await assert.rejects(srv.reportMatch({ n: 1 })); await assert.rejects(srv.reportMatch({ n: 2 }));
  assert.deepEqual(c.calls.map(x => x.args.r.n), [1, 1], "Nr. 2 geht nicht an Nr. 1 vorbei");
  assert.deepEqual(JSON.parse(st.getItem("kopfball-duell-pending")).map(x => x.r.n), [1, 2]);
});

test("Browser-Speicher voll: neue Meldungen gehen trotzdem raus", async () => {
  const c = fake(a => ({ n: a.r.n })), srv = supabaseServer(c, { ...mem(), setItem() { throw new Error("quota"); } });
  assert.equal((await srv.reportMatch({ n: 1 })).n, 1); assert.equal((await srv.reportMatch({ n: 2 })).n, 2);
  assert.equal(c.calls.length, 2);
});

test("Online-Ergebnis: zwei Konten im selben Browser überschreiben sich nicht", async () => {
  const st = mem(), c = id => ({ ...fake(() => { throw new ServerError("offline", 0); }), user: () => ({ id }) });
  const a = supabaseServer(c("a"), st);
  await assert.rejects(a.reportOnline("m1", { score: [1, 0], duration: 90 }));
  // der andere Tab kennt den Eintrag von a noch nicht (Browser gleichen den Speicher zwischen Tabs verzögert ab)
  const stale = { ...st, getItem: () => null };
  await assert.rejects(supabaseServer(c("b"), stale).reportOnline("m1", { score: [1, 0], duration: 90 }));
  assert.equal(a.pendingOnline(), 1);
});

test("matchAbort mit Grund; Server noch ohne Grund (404) -> einmal ohne", async () => {
  const c = fake(() => ({ status: "void" })), old = fake(a => { if ("why" in a) throw new ServerError("no function", 404); return { status: "void" }; });
  await supabaseServer(c, mem()).matchAbort("m1", "away");
  assert.deepEqual(c.calls.map(x => x.args), [{ match: "m1", why: "away" }]);
  assert.equal((await supabaseServer(old, mem()).matchAbort("m1", "ping")).status, "void");
  assert.deepEqual(old.calls.map(x => x.args), [{ match: "m1", why: "ping" }, { match: "m1" }]);
});

test("Zwei Konten im selben Browser: jedes schickt nur seine eigenen Spielmeldungen; vor der Anmeldung Gespieltes geht mit", async () => {
  const st = mem(), down = () => { throw new ServerError("offline", 0); };
  const on = (id, fn) => { const c = fake(fn); c.user = () => (id ? { id } : null); return { c, s: supabaseServer(c, st) }; };
  await assert.rejects(on(null, down).s.reportMatch({ n: 0 }));
  await assert.rejects(on("a", down).s.reportMatch({ n: 1 })); await assert.rejects(on("b", down).s.reportMatch({ n: 2 }));
  const a = on("a", () => ({ ok: true })), b = on("b", () => ({ ok: true }));
  assert.equal(b.s.pending(), 2);
  await a.s.flush(); assert.deepEqual(a.c.calls.map(x => x.args.r.n), [0, 1]);
  await b.s.flush(); assert.deepEqual(b.c.calls.map(x => x.args.r.n), [2]);
});
