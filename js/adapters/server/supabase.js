// Spiel-Server über Supabase: ruft die Funktionen aus supabase/migrations (Schema api) auf.
// Jede Anfrage, die etwas ändert, trägt einen Schlüssel: wiederholt (Netz weg, Tab zu) wird sie nur einmal gebucht.
// Spielmeldungen, die nicht ankommen (offline gespielt), warten im Browser (bis zu 60) und gehen der Reihe nach raus.
import { safeStorage } from "../storage/safe.js";
const PENDING = "kopfball-duell-pending";
const MAX_PENDING = 60;
// Ergebnisse aus der Gegnersuche warten getrennt: ihre Reihenfolge ist egal, und der Server nimmt sie nur begrenzte Zeit
const ONLINE = "kopfball-duell-pending-online", ONLINE_MAX = 10, ONLINE_TTL = 24 * 3600 * 1000;
// Fortlaufende Nummer je Anfrage, vergeben beim Absenden und am Ergebnis (und an dessen .state) vermerkt: app/account.js
// übernimmt einen Stand nur, wenn er nicht älter ist als der zuletzt übernommene (sonst überschreibt eine verspätete
// Antwort einen neueren Stand). read: reine Abfrage (me), ein verworfener Stand muss dann nicht nachgeholt werden.
export const REQ = Symbol.for("headstars.request");
let reqNo = 0;
const stamp = (r, info) => {
  for (const o of [r, r && r.state]) if (o && typeof o === "object" && !Array.isArray(o) && !(REQ in o)) Object.defineProperty(o, REQ, { value: info });
  return r;
};
const key = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12));

/** @returns {import("../../ports/server.js").GameServer} */
export function supabaseServer(client, storage = safeStorage()) {
  // PENDING: vor der Anmeldung gespielt (oder aus einer alten Version), sonst je Konto ein eigener Eintrag (wie box unten)
  const boxes = () => (uid() ? [PENDING, PENDING + "-" + uid()] : [PENDING]);
  const read = b => { try { return JSON.parse(storage.getItem(b) || "[]"); } catch (_) { return []; } };
  const write = (b, l) => { try { storage.setItem(b, JSON.stringify(l.slice(-MAX_PENDING))); } catch (_) {} };
  const load = () => boxes().flatMap(read);
  const add = job => { const b = boxes().pop(); write(b, [...read(b), job]); };
  const drop = k => boxes().forEach(b => { const l = read(b); if (l.some(x => x.k === k)) write(b, l.filter(x => x.k !== k)); });
  // Server sagt nein: nicht wiederholen. Zu viele Anfragen (429) ist kein Nein, nur ein „später“.
  const rpc = (fn, args, o) => { const info = { n: ++reqNo, read: fn === "me" }; return client.rpc(fn, args, o).then(r => stamp(r, info)); };
  // Freunde: ein Nein, das zur Begrenzung zählt, kommt als { error } (ein Fehler nähme das Zählen in der Datenbank zurück)
  const orRefused = r => { if (r && r.error) throw Object.assign(new Error(r.error), { status: 400, code: r.error }); return r; };
  const final = e => e && e.status >= 400 && e.status < 500 && e.status !== 429 && !["rate_limited", "over_request_rate_limit"].includes(e.code);

  async function send(job) {
    try { const r = await rpc("report_cpu_match", { r: job.r, request_key: job.k }); drop(job.k); return r; }
    catch (e) { if (final(e)) drop(job.k); throw e; }
  }

  // je Konto ein eigener Eintrag: zwei Konten im selben Browser melden am Spielende gleichzeitig und überschrieben sich sonst
  const box = () => ONLINE + "-" + (uid() || "");
  const readOnline = () => { try { const l = JSON.parse(storage.getItem(box()) || "[]"); return Array.isArray(l) ? l.filter(x => x && x.match && Date.now() - x.t < ONLINE_TTL) : []; } catch (_) { return []; } };
  const writeOnline = l => { try { if (l.length) storage.setItem(box(), JSON.stringify(l.slice(-ONLINE_MAX))); else storage.removeItem(box()); } catch (_) {} };
  const uid = () => { const u = client.user && client.user(); return (u && u.id) || null; };
  const sending = new Set();   // gerade unterwegs: nicht doppelt schicken
  const waiting = () => readOnline().filter(x => x.u === uid() && !sending.has(x.match));   // nur die dieses Kontos
  const early = job => Math.max(0, ((job.info && job.info.from) || 0) - Date.now());   // info.from: vorher lehnt der Server ab
  // „Gegner weg“ (forfeit) wartet nie auf besseres Netz: scheitert das Senden am eigenen, war man selbst weg, und es zählt,
  // was die Gegenseite meldet. Gemerkt wird es nur, wenn der Server erreichbar war (gestört, zu viele Anfragen).
  async function sendOnline(job) {
    const others = () => readOnline().filter(x => x.match !== job.match || x.u !== job.u), done = () => writeOnline(others());
    sending.add(job.match);
    try { const r = await rpc("report_match", { match: job.match, r: job.r }); done(); return r; }
    catch (e) {
      if (e && e.code === "already_reported") { done(); return { status: "waiting" }; }   // kam doch an, nur die Antwort ging verloren
      if (final(e) || (job.r.forfeit && !(e && e.status))) done();
      else if (job.r.forfeit) writeOnline([...others(), job]);
      throw e;
    } finally { sending.delete(job.match); }
  }

  // Alle wartenden Meldungen der Reihe nach, nie zwei gleichzeitig (Karriere: Spiel 2 erst nach Spiel 1; Endlos und Cup
  // zählen am Server in dieser Reihenfolge). Netz weg oder zu schnell: aufhören, später weiter.
  // fresh: gerade gemeldete Spiele, deren Aufrufer auf die Antwort wartet; das Ergebnis zählt nur die übrigen.
  const fresh = new Map();
  let running = null;
  function drain() {
    if (running) return running;
    running = (async () => {
      await null;
      const out = { sent: 0, rejected: 0, results: [], left: 0 }, tried = new Set(), open = x => !tried.has(x.k);
      const settle = (k, how, v) => { const w = fresh.get(k); fresh.delete(k); if (w) w[how](v); return !!w; };
      for (;;) {
        const job = load().find(open) || [...fresh.values()].map(w => w.job).find(open);   // zweites: Speicher voll oder gesperrt
        if (!job) break;
        tried.add(job.k);
        try { const r = await send(job); if (!settle(job.k, "ok", r)) { out.results.push(r); out.sent++; } }
        catch (e) {
          if (!final(e)) { for (const k of [...fresh.keys()]) settle(k, "no", e); break; }
          if (!settle(job.k, "no", e)) out.rejected++;
        }
      }
      out.left = load().length;
      running = null;
      return out;
    })();
    return running;
  }
  return {
    state: () => rpc("me"),
    reportMatch(r) {
      const job = { k: key(), r };
      add(job);
      return new Promise((ok, no) => { fresh.set(job.k, { job, ok, no }); drain(); });
    },
    pending: () => load().length,
    flush: drain,
    buy: (item, currency) => rpc("buy_item", { item, currency, request_key: key() }),
    upgradeHead: (head, gems) => rpc("upgrade_head", { head, fill_with_gems: !!gems, request_key: key() }),
    async claimDaily() {
      try { return await rpc("claim_daily"); } catch (e) { if (e.code === "already_claimed") return null; throw e; }
    },
    importLocal: profile => rpc("import_local", { local: profile }),
    setPrefs: prefs => rpc("set_prefs", { new_prefs: prefs }),
    setName: name => rpc("set_name", { new_name: name }),
    shop: () => rpc("shop"),
    deleteAccount: () => rpc("delete_account", { confirm: "DELETE" }),
    claimPass: (tier, premium) => rpc("claim_pass", { tier, premium }),
    buyPassWithGems: () => rpc("buy_pass_with_gems", { request_key: key() }),
    openChest: chest => rpc("open_chest", { chest }),
    craftItem: item => rpc("craft_item", { item, request_key: key() }),
    shardsToHeadXp: head => rpc("shards_to_head_xp", { head, request_key: key() }),
    // Online mit Warteschlange (Casual / Ranked)
    async queueJoin(mode, head, cos, version) {
      const args = { queue_mode: mode, head, cos: cos || null };
      if (version == null) return rpc("queue_join", args);
      try { return await rpc("queue_join", { ...args, client_version: version }); } catch (e) {
        // Server noch ohne client_version (PostgREST PGRST202 = 404, Funktion unbekannt): einmal ohne Version
        if (!e || e.status !== 404) throw e;
        return rpc("queue_join", args);
      }
    },
    queuePoll: () => rpc("queue_poll"),
    queueLeave: ({ closing = false } = {}) => rpc("queue_leave", {}, { keepalive: closing }),
    activity: () => rpc("activity"),
    amAdmin: () => client.rpc("am_admin"),
    async matchAbort(match, why = null) {
      if (!why) return rpc("match_abort", { match });
      try { return await rpc("match_abort", { match, why }); } catch (e) {
        if (!e || e.status !== 404) throw e;   // Server noch ohne Grund (Funktion unbekannt): ohne
        return rpc("match_abort", { match });
      }
    },
    matchStarted: match => rpc("match_started", { match }),
    // erst merken, dann schicken: kommt es nicht durch, geht es mit flushOnline später raus (auch nach einem Neuladen)
    async reportOnline(match, r, info = {}) {
      const job = { match, r, info, u: uid(), t: Date.now() }, ms = early(job);
      if (!r.forfeit || ms) writeOnline([...readOnline(), job]);
      if (ms) { sending.add(match); await new Promise(ok => { setTimeout(ok, ms); }); }
      return sendOnline(job);
    },
    pendingOnline: () => waiting().length,
    async flushOnline() {
      const out = [];
      for (const job of waiting().filter(x => !early(x))) {
        const { match, info, t } = job;
        try { out.push({ match, info, t, res: await sendOnline(job) }); }
        catch (e) { if (!final(e)) break; out.push({ match, info, t, res: { status: "error" } }); }
      }
      return out;
    },
    matchStatus: match => rpc("match_status", { match }),
    rankedBoard: (n = 50) => rpc("ranked_board", { lim: n, offs: 0 }),
    myRankedRank: () => rpc("my_ranked_rank"),
    leaderboard: (board, n = 50) => rpc("leaderboard", { board, period: "all", lim: n, offs: 0 }),
    myRank: board => rpc("my_rank", { board, period: "all" }),
    around: (board, n = 3) => rpc("leaderboard_around", { board, period: "all", n }),
    submitScore: (board, score) => rpc("submit_score", { board, score }),
    friends: () => rpc("friends"),
    friendRequest: name => rpc("friend_request", { friend_name: name }).then(orRefused),
    friendRemove: name => rpc("friend_remove", { friend_name: name }),
    friend: (fn, args = {}, o = undefined) => rpc("friend_" + fn, args, o).then(orRefused),
    track: (kind, data) => client.rpc("track", { kind, data: data || {} }),
    turn() { return client.fn("turn", {}); },
    async checkout(product, lang) { const r = await client.fn("create-checkout", { product, lang }); return r.url; },
  };
}
