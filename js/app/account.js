// Server-Konto: Wenn ein Spiel-Server eingesteckt ist, gilt sein Stand für alles, was zählt (Münzen, Juwelen,
// Level, Besitz). Das Spiel rechnet weiter lokal vor (sofortige Anzeige) und übernimmt danach die Zahlen vom Server.
// Ohne Server passiert hier nichts, das Spiel läuft lokal wie bisher.
import { applyChestItems, buyCosLocal, craftLocal, openChestLocal, owns, S, save, setHooks } from "./profile.js";
import { PAYMENTS } from "../content/config.js";
import { slotOk } from "./cosmetics.js";
import { capCoins, cleanEquip, cosOffer, TASKS, today, weekOf } from "../core/economy.js";
import { GOALFX_NONE, GOALFX_RANDOM, OWN_KINDS } from "../content/cosmetics.js";
import { auth, has, server } from "./services.js";
import { t, lang } from "../content/i18n.js";
import { CAREER } from "../content/career.js";
import { toast } from "../ui/dom.js";
import { askedHere, confirmWaiting, onConfirm } from "../ui/captcha.js";
import { refused } from "./netcode.js";

const KINDS = { chars: "head", balls: "ball", arenas: "arena" };
export const itemId = (kind, id) => KINDS[kind] + ":" + id;
export const online = () => has("server");
let last = null;
let netDown = false;   // letzter Server-Aufruf kam nicht durch (offline)
const listeners = [];
const newsFns = [];
/** Vom Server neu gebucht, was das Spiel nicht vorhersagt: { tasks, weekly, achs } (Aufgaben, Erfolge) */
export const onNews = fn => { newsFns.push(fn); };
/** Wird nach jedem neuen Server-Stand aufgerufen (Anzeige auffrischen) */
export const onSync = fn => { listeners.push(fn); };
/** Server gerade erreichbar? (Käufe gehen nur dann) */
export const reachable = () => online() && !netDown && globalThis.navigator?.onLine !== false;
const statusFns = [];
let status = "none";
/** "none" (ohne Server), "syncing" (noch kein Server-Stand), "ok", "offline" */
export const syncStatus = () => status;
export const onSyncStatus = fn => { statusFns.push(fn); };
function setStatus() {
  const s = !online() ? "none" : netDown ? "offline" : last ? "ok" : "syncing";
  if (s === status) return;
  status = s;
  statusFns.forEach(fn => { try { fn(s); } catch (_) { /* Anzeige */ } });
}
const setNet = down => { netDown = down; setStatus(); };
// Karriere: höchste Sterne aus beiden Ständen (solange noch Offline-Spiele unterwegs sind)
const maxMerge = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b || {})) o[k] = Math.max(o[k] || 0, v); return o; };

let friendsOk = null;   // bucht der Server Freunde-Spiele? null = noch kein Stand
export const friendGames = () => friendsOk !== false;
let capDay = "";        // Tag, für den last.cpuCoinsToday gilt
/** Münzen, die der Server für ein Spiel gegen den Computer oder mit Freunden heute noch bucht (Tagesdeckel) */
export const coinsToday = coins => (online() ? capCoins(coins, capDay === today() && last ? last.cpuCoinsToday || 0 : 0) : coins);
/** Gemeldetes Spiel vormerken, bis der nächste Stand kommt */
export function countCoins(coins) { if (last) { last.cpuCoinsToday = (capDay === today() ? last.cpuCoinsToday || 0 : 0) + coins; capDay = today(); } }
/** Warten noch Spielmeldungen, fehlen sie im Server-Stand: was das Ergebnis schon zeigt, bleibt bis zum Abgleich stehen */
export const unsent = () => waitingReports();
const waitingReports = () => !!(server.pending && server.pending() > 0);
/** Was st gegenüber dem letzten Stand neu gebucht hat (null beim ersten und bei einem anderen Konto) */
function newsOf(st) {
  if (!last || (st.id && last.id && st.id !== last.id)) return null;
  const fresh = (now, was) => { const had = new Set((was || []).filter(x => x.done).map(x => x.id)); return (Array.isArray(now) ? now : []).filter(x => x.done && !had.has(x.id)); };
  const wk = st.weekly && last.weekly && st.weekly.week === last.weekly.week;
  return { tasks: fresh(st.tasks, last.tasks).filter(knownTask), weekly: wk ? fresh(st.weekly.list, last.weekly.list) : [], achs: st.achievements && last.achievements ? Object.keys(st.achievements).filter(id => !(id in last.achievements)) : [] };
}
const knownTask = x => TASKS.some(k => k.id === x.id);
function tell(n) {
  if (!n || !(n.tasks.length + n.weekly.length + n.achs.length)) return;
  newsFns.forEach(fn => { try { fn(n); } catch (_) { /* Anzeige */ } });
}
/** Erfolge aus der Antwort auf eine Spielmeldung (der kurze Stand enthält sie nicht) */
function gotAchs(ids) {
  const had = (last && last.achievements) || {}, achs = (ids || []).filter(id => !(id in had) && !S.ach[id]);
  if (!achs.length) return;
  for (const id of achs) S.ach[id] = Date.now();
  if (last) last.achievements = { ...had, ...Object.fromEntries(achs.map(id => [id, true])) };
  save(); tell({ tasks: [], weekly: [], achs });
}

let stateSeq = 0;      // zählt übernommene Server-Stände (Kauf-Rückdrehen nur, wenn seitdem keiner kam)
let importing = null;  // Übernahme des alten lokalen Spielstands läuft
let importDropped = false;   // währenddessen kam ein Stand (nicht übernommen): danach nachholen
const REQ = Symbol.for("headstars.request");   // Anfrage-Nummer am Stand (adapters/server/supabase.js)
let appliedReq = 0, refetchT = 0;
// Endgültige Antworten auf die Übernahme: dann gilt der Server-Stand. Alles andere (5xx, 429, offline): später nochmal.
const IMPORT_FINAL = ["already_imported", "import_too_late", "too_large"];
/** Stand bald frisch holen (verspätete Antwort verworfen, Übernahme fertig) */
function refetchSoon() {
  if (refetchT) return;
  refetchT = setTimeout(() => { refetchT = 0; server.state().then(applyState).catch(() => { setNet(true); }); }, 0);
}
/** Server-Stand ins Profil übernehmen (voll oder kurz, je nachdem was kam). Hat der Server den alten lokalen
 *  Spielstand noch nicht übernommen und gibt es hier welchen, erst übernehmen lassen (einmal, mit Sperre), statt
 *  ihn zu überschreiben: sonst ginge er verloren, wenn der erste Stand nicht über syncOnStart kommt. */
export function applyState(st) {
  if (!st) return;
  setNet(false);
  if (Array.isArray(st.items)) friendsOk = friendsOk || st.friendGames === true;
  // ältere Anfrage als der zuletzt übernommene Stand: verwerfen; hat sie etwas geändert, frischen Stand holen
  const rq = st[REQ];
  if (rq && rq.n < appliedReq) { if (!rq.read) refetchSoon(); return; }
  if (st.imported !== true && !S.serverSynced && hasLocalProgress()) { importOnce(st); return; }   // auch kurze Stände (ohne imported)
  apply(st);
}
function importOnce(st) {
  if (importing) { importDropped = true; return importing; }
  importDropped = false;
  importing = server.importLocal(S)
    .then(r => { apply(r || st); if (importDropped || !r) refetchSoon(); })
    .catch(e => {
      if (e && e.status === 400 && IMPORT_FINAL.includes(e.code)) {
        apply(st);
        if (importDropped || !Array.isArray(st.items)) refetchSoon();   // kurzer Stand (ohne Besitz) oder inzwischen Neueres
      } else setNet(true);   // Server gestört oder offline: lokaler Stand bleibt, beim nächsten Stand nochmal
    })
    .finally(() => { importing = null; });
  return importing;
}
let equipT = 0;
/** Ausrüstung im Konto sichern, damit sie auf jedem Gerät gilt. Kommt es nicht durch, holt es der nächste Stand nach */
export function sendEquip() {
  clearTimeout(equipT); equipT = 0;
  if (!last || !server.setPrefs) return Promise.resolve();
  const prefs = { ...last.prefs, equip: S.equip };
  return server.setPrefs(prefs).then(() => { if (last) last.prefs = prefs; }, () => {});
}
function equipChanged() {
  const who = auth.user()?.id;
  clearTimeout(equipT); equipT = setTimeout(() => { if (auth.user()?.id === who) sendEquip(); }, 2500);   // mehrere Tipps, eine Anfrage
}
/** Noch nicht gesicherte Änderung sofort senden (vor dem Abmelden) */
export const flushEquip = () => (equipT ? sendEquip() : Promise.resolve());
/** Ausrüstung hier und im Konto: die spätere Änderung gilt */
function syncEquip(st) {
  if (!st.prefs || typeof st.prefs !== "object") return;   // kurzer Stand
  const theirs = cleanEquip(st.prefs.equip);
  if (theirs.at > S.equip.at) S.equip = theirs;
  else if (theirs.at < S.equip.at) equipChanged();
}
function apply(st) {
  const rq = st[REQ];
  if (rq && rq.n > appliedReq) appliedReq = rq.n;
  stateSeq++;
  const held = waitingReports(), fresh = newsOf(st), due = rebook(st);
  last = { ...(last || {}), ...st };
  if (typeof st.cpuCoinsToday === "number") capDay = today();
  setStatus();
  if (typeof st.gems === "number") S.gems = st.gems;
  if (typeof st.coins === "number") { const c = Math.max(0, st.coins - due); S.coins = held ? Math.max(S.coins, c) : c; }
  if (typeof st.level === "number" && !(held && (S.level > st.level || (S.level === st.level && S.xp > st.xp)))) { S.level = st.level; if (typeof st.xp === "number") S.xp = st.xp; }
  if (!held && Array.isArray(st.tasks) && st.tasks.length) S.tasks = { date: today(), list: st.tasks.filter(knownTask).map(({ id, n, prog, done, reward }) => ({ id, n, prog, done, reward })) };
  if (!held && typeof st.challengeDone === "boolean" && st.challengeDone !== (S.chDone === today())) S.chDone = st.challengeDone ? today() : "";
  if (st.achievements && typeof st.achievements === "object") S.ach = { ...st.achievements };
  if (st.stats && typeof st.stats === "object") S.srvStats = { ...st.stats };
  if (Array.isArray(st.items)) for (const [kind, pre] of Object.entries(KINDS)) {
    const mine = st.items.filter(i => i.startsWith(pre + ":")).map(i => i.slice(pre.length + 1));
    for (const b of queued) if (b.kind === kind) mine.push(b.id);
    S[kind] = mine;
    const sel = { chars: "char", balls: "ball", arenas: "arena" }[kind];
    if (mine.length && !owns(kind, S[sel])) S[sel] = mine[0];   // freie Arenen stehen nicht im Besitz auf dem Server
  }
  syncEquip(st);
  if (Array.isArray(st.items)) {
    S.cos = st.items.filter(i => OWN_KINDS.includes(i.split(":")[0]));
    // Ausgerüstetes, das man nicht (mehr) hat, ablegen
    for (const k of ["shoes", "goalfx", "title", "frame"]) if (S.equip[k] && S.equip[k] !== GOALFX_RANDOM && !S.cos.includes(S.equip[k])) S.equip[k] = null;
    for (const [h, v] of Object.entries(S.equip.heads)) if (![GOALFX_RANDOM, GOALFX_NONE].includes(v.goalfx) && !S.cos.includes(v.goalfx)) delete S.equip.heads[h];
    S.equip.emotes = S.equip.emotes.map(e => (slotOk(e) ? e : null));
  }
  if (Array.isArray(st.chests)) S.chests = st.chests.map(c => ({ id: c.id, tier: c.tier, source: c.source, ref: c.ref, sure: c.sure || null }));
  if (typeof st.shards === "number") S.shards = st.shards;
  if (st.weekly && st.weekly.week && Array.isArray(st.weekly.list)) S.weekly = { week: st.weekly.week, list: st.weekly.list, heads: st.weekly.heads || [] };
  if (st.pity && typeof st.pity === "object") S.pity = st.pity;
  if (st.heads) S.heads = Object.fromEntries(Object.entries(st.heads).map(([k, v]) => [k.replace(/^head:/, ""), v]));
  if (st.name) S.name = st.name;
  // vor den ersten Punkten hat der volle Stand noch keinen Pass-Eintrag
  if (typeof st.passPoints === "number" && last.season) last.season.pass = { premium: false, free: 0, premiumClaimed: 0, ...last.season.pass, points: st.passPoints };
  if (typeof st.guest === "boolean") S.guest = st.guest;
  // Karriere: der Server zählt. Warten noch Offline-Spiele, bleibt lokal Erspieltes bis zum Abgleich sichtbar
  if (st.career && typeof st.career === "object") S.career = server.pending && server.pending() ? maxMerge(st.career, S.career) : { ...st.career };
  S.serverSynced = true;   // ab jetzt gilt der Server, lokaler Stand wird nie wieder übernommen
  save();
  watchSeason();
  listeners.forEach(fn => { try { fn(); } catch (_) { /* Anzeige */ } });
  tell(fresh);
}
export const serverState = () => last;
/** Bringt ein Cup-Sieg jetzt den Tagesbonus? Mit Server nur, wenn er ihn zahlt (cupClosed) und erreichbar ist */
export const cupBonusOpen = () => (online() ? reachable() && !!last && last.cupClosed !== undefined && !(last.cupClosed >= today()) : S.cupDay !== today());

const SEASON_DELAY = 5000 + Math.random() * 60000;   // je Tab anders: am Saisonwechsel fragen nicht alle gleichzeitig
const MAX_TIMEOUT = 2 ** 31 - 1;   // längere Wartezeiten (über 24,8 Tage) liefen in setTimeout sofort ab
let seasonT = 0, seasonDone = null;
/** Offener Tab am Saisonwechsel: ist die gezeigte Saison vorbei, den vollen Stand neu holen (einmal je Saison).
 *  Scheitert der Abruf, holt ihn der nächste Anlass nach (wieder online, Tab wieder sichtbar, neuer Stand). */
function watchSeason() {
  clearTimeout(seasonT);
  const s = last && last.season;
  if (!s || !s.endsAt || s.id === seasonDone) return;
  const wait = new Date(s.endsAt).getTime() + SEASON_DELAY - Date.now();
  seasonT = setTimeout(() => {
    if (wait > MAX_TIMEOUT) { watchSeason(); return; }
    seasonDone = s.id;
    server.state().then(applyState).catch(() => { seasonDone = null; setNet(true); });
  }, Math.min(Math.max(wait, 0), MAX_TIMEOUT));
}

/** Einstecken (main.js, nach provide): Käufe und Tagesbonus laufen dann über den Server */
export function initAccount() {
  if (!online()) return;
  if (!S.serverSynced && !hasLocalProgress()) { S.serverSynced = true; save(); }   // frisches Profil: nichts zu übernehmen
  setStatus();
  // Saison für neue Arenen (Pass zuerst, danach Shop): 0 = Stand noch nicht geladen, null = keine Saison
  setHooks({ buy: confirmBuy, canBuy, equip: equipChanged, serverDaily: true, serverChests: true, season: () => (last ? (last.season ? last.season.id : null) : 0) });
  globalThis.addEventListener?.("online", () => { setNet(false); syncPending(); watchSeason(); });
  // Gast -> Konto (Code eingegeben oder woanders per Link bestätigt): Stand neu holen, schaltet Ranked und Co. frei
  let wasGuest = !auth.user() || auth.user().guest;
  onConfirm(() => { if (spending && confirmWaiting()) askConfirm(); });
  auth.onChange(u => { if (wasGuest && u && !u.guest) server.state().then(applyState).catch(() => {}); wasGuest = !u || u.guest; });
  globalThis.document?.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (netDown) retryState(); else watchSeason(); syncPending(); } });
}

let retrying = null;
/** Letzter Abruf (z. B. beim Start) ging schief: nochmal versuchen, beim Zurückkommen in die App und im Shop.
 *  Danach gehen Käufe wieder (reachable); fehlte der Start ganz, holt das auch die Übernahme des lokalen Stands nach. */
export function retryState() {
  if (!online() || !netDown || retrying) return retrying || Promise.resolve(null);
  retrying = (last ? server.state().then(st => { applyState(st); return st; }) : syncOnStart())
    .catch(() => null).finally(() => { retrying = null; });
  return retrying;
}

/** Hier wartet jemand auf den Klick im Kästchen */
function askConfirm() { askedHere(); toast(t("confirm.human"), "i-user"); }

/** Ohne Verbindung und ohne den Klick im Kästchen keine Münz-Käufe: der Server würde sie später zurückdrehen */
function canBuy() {
  if (confirmWaiting()) { askConfirm(); return false; }
  if (reachable()) return true;
  retryState();   // für den nächsten Versuch
  toast(t("sync.buyOffline"), "i-lock");
  return false;
}

/** Liga-Bonus aus einer Server-Antwort anzeigen */
export function careerNotice(res) {
  const b = res && res.career && res.career.bonus;
  if (!b) return;
  const lg = CAREER.find(l => l.id === b.league);
  toast(t(b.gems ? "career.bonusGems" : "career.bonus", { name: lg ? lg.name : b.league, coins: b.coins, gems: b.gems }), "i-trophy", true);
}

let flushing = null, retryT = 0;
/** Offline Gespieltes der Reihe nach nachschicken. Meldet Liga-Boni und nicht gewertete Spiele. */
export function syncPending() {
  if (!online() || flushing || !server.pending || !server.pending()) return flushing || Promise.resolve(null);
  flushing = server.flush().then(async out => {
    if (out.sent || out.rejected) { try { applyState(await server.state()); } catch (_) { setNet(true); } }
    out.results.forEach(careerNotice);
    if (out.rejected) toast(t("sync.rejected", { n: out.rejected }), "i-clock");
    else if (out.sent > 1) toast(t("sync.sent", { n: out.sent }), "i-check", true);
    clearTimeout(retryT);
    if (out.left) retryT = setTimeout(syncPending, 30000);   // Netz weg oder zu schnell: gleich nochmal
    return out;
  }).catch(() => null).finally(() => { flushing = null; });
  return flushing;
}

/** Beim Start: Stand holen, einmalig den alten lokalen Spielstand übernehmen, liegengebliebene Meldungen senden */
export function syncOnStart() {
  if (!online()) return Promise.resolve(null);
  starting = firstSync().finally(() => { starting = null; });
  return starting;
}
let starting = null;
async function firstSync() {
  let st;
  try { st = await server.state(); } catch (e) { setNet(true); throw e; }
  applyState(st);
  if (importing) await importing;
  syncPending();
  return st;
}
const hasLocalProgress = () => S.coins > 150 || S.level > 1 || S.chars.length > 3 || S.balls.length > 1 || S.arenas.length > 2 || Object.keys(S.career || {}).length > 0;

/** Was vor einem Kauf beim Server sein muss, sonst fehlen ihm Münzen und Level daraus: der erste Stand und die gespielten
 *  Spiele. null = nichts offen */
function settled() {
  if (!starting && !importing && !waitingReports()) return null;
  return (async () => {
    if (starting) await starting.catch(() => {});
    if (importing) await importing;
    if (waitingReports()) await syncPending();
  })();
}
// Hier schon gebucht, aber noch nicht abgeschickt (settled): kein Server-Stand kennt diese Käufe
const queued = new Set();
/** Neuer Stand st: noch nicht abgeschickte Käufe darin wieder abziehen. Ergibt ihren Preis */
function rebook(st) {
  let due = 0;
  for (const b of queued) {
    if (Array.isArray(st.items) && st.items.includes(b.item)) { queued.delete(b); b.done = true; continue; }   // mit dem alten Spielstand übernommen
    b.seq = stateSeq; due += b.price;
  }
  return due;
}
const BUY_ERR = { confirm: "confirm.human", offline: "sync.buyOffline", unknown_item: "shop.gone" };
/** Text, wenn der Server beim Kaufen, Herstellen oder Öffnen nein sagt; fallback: Textschlüssel für alles Übrige */
export const buyErrText = (e, fallback = "shop.buyFailed") => t(BUY_ERR[e && e.code] || fallback);

let spending = 0;   // Anfragen, auf die der Spieler gerade wartet
/** job gibt etwas aus: erst, wenn der Server alles Gespielte kennt */
async function spend(job) {
  if (confirmWaiting()) askedHere();
  if (confirmWaiting() || !reachable()) { const code = confirmWaiting() ? "confirm" : "offline"; throw Object.assign(new Error(code), { code }); }
  spending++;
  try { await settled(); return await job(); } finally { spending--; }
}

/** Kaufen mit Münzen: lokal schon gebucht (sofortige Anzeige), Server bestätigt oder es wird zurückgedreht */
export function confirmBuy(kind, id, undo, price = 0) {
  if (!online()) return;
  const b = { kind, id, item: itemId(kind, id), price, seq: stateSeq, done: false }, wait = settled();
  const send = () => { queued.delete(b); return b.done ? null : server.buy(b.item, "coins"); };
  if (wait) queued.add(b);
  spending++;
  (wait ? wait.then(send) : send() || Promise.resolve(null)).then(r => { if (r) applyState(r.state); })
    .catch(e => {
      // zurückdrehen nur, wenn seit dem Kauf kein Server-Stand kam (der hat Münzen und Besitz schon richtig gesetzt)
      if (stateSeq === b.seq) undo();
      if (!(e && e.status)) setNet(true);
      if (!e || e.code !== "already_owned") toast(buyErrText(e), "i-close");
      server.state().then(applyState).catch(() => {});
    }).finally(() => { spending--; });
}

/** Tagesbonus vom Server; null = heute schon abgeholt oder offline */
export async function claimDaily() {
  try { const d = await server.claimDaily(); if (!d) return null; applyState(d.state); return { amount: d.amount, streak: d.streak }; }
  catch (_) { return null; }
}

/** Spiel gegen den Computer, zu zweit oder mit Freunden melden. Gibt die Server-Antwort zurück (oder null, wenn offline). */
export async function reportMatch(r) {
  if (!online() || !r.mode) return null;
  const waiting = server.pending && server.pending() > 0;
  const sent = server.reportMatch(r);
  if (waiting) syncPending();   // die wartenden gehen vorher raus: ihre Liga-Boni und Absagen melden
  try { const res = await sent; applyState(res.state); gotAchs(res.achievements); return res; }
  catch (e) {
    if (!(e && e.status)) setNet(true);
    else if (refused(e)) server.state().then(applyState).catch(() => {});   // abgelehnt: Anzeige wieder wie auf dem Server
    return null;
  }   // bleibt gespeichert und geht später raus (syncPending)
}

/** Lokaler Modus -> Server-Modus. Spiele der Gegnersuche meldet matchmaking.js. */
export const serverMode = mode => ({ cpu: "cpu", cup: "cpu", career: "career", endless: "endless", daily: "daily", local: "local", train: "train", host: "friend", guest: "friend" })[mode] || null;

// ---------- Juwelen und Echtgeld ----------
/** Kopf mit Juwelen kaufen. Gibt true zurück, wenn der Server gebucht hat. */
export async function buyWithGems(kind, id) {
  const r = await spend(() => server.buy(itemId(kind, id), "gems"));
  applyState(r.state);
  if (!S[kind].includes(id)) S[kind].push(id);
  save();
  return true;
}
/** Wochenangebot Kosmetik: mit Server die Liste des Servers, sonst lokal */
export const cosOfferNow = () => (online() && last && Array.isArray(last.offer) ? last.offer : cosOffer(weekOf()));
/** Kosmetik aus dem Wochenangebot kaufen (Münzen oder Juwelen) */
export async function buyCos(id, currency = "coins") {
  if (!online()) { if (currency !== "coins" || !buyCosLocal(id)) throw new Error("buy"); return true; }
  let r;
  try { r = await spend(() => server.buy(id, currency)); }
  catch (e) {
    // Angebot hat sich geändert (neue Woche, oder der Server kennt die Schuhe im Shop noch nicht): Stand neu holen
    if (e && e.code === "not_in_offer") { try { applyState(await server.state()); } catch (_) { /* bleibt beim alten Angebot */ } }
    throw e;
  }
  if (!S.cos.includes(id)) S.cos.push(id);
  applyState(r.state); save();
  return true;
}
/** Echtgeld-Produkte vom Server (mit "buyable" für diesen Spieler) */
export const shopProducts = () => server.shop();
/** Zur Bezahlseite (Stripe). Kommt mit ?kauf=ok oder ?kauf=abgebrochen zurück. */
export async function startCheckout(product) { if (!PAYMENTS) throw new Error("payments off"); location.href = await server.checkout(product, lang() === "de" ? "de" : "en"); }   // Kasse kennt nur de/en
/** Nach der Rückkehr von der Bezahlseite: ein paar Mal nachsehen, bis die Juwelen da sind */
export async function awaitPurchase(before, tries = 10) {
  for (let i = 0; i < tries; i++) {
    await new Promise(r => { setTimeout(r, 1500); });
    try { const st = await server.state(); applyState(st); if (st.gems > before) return st.gems - before; } catch (_) {}
  }
  return 0;
}

// ---------- Kopf-Level ----------
// wie auf dem Server (game.config: head_xp_per_level, head_coins_per_level, head_gems_per_10xp)
export const HEAD_COST = { xp: 100, coins: 300, gemsPer10xp: 1, shardXp: 2 };
/** Was kostet der nächste Level? null = Höchststufe oder kein Server-Kopf */
export function upgradeCost(id, maxLevel) {
  const h = S.heads && S.heads[id]; if (!h || h.level >= maxLevel) return null;
  const need = HEAD_COST.xp * h.level, missing = Math.max(0, need - h.xp);
  return { level: h.level, xp: h.xp, need, missing, coins: HEAD_COST.coins * h.level, gems: Math.ceil(missing / 10) * HEAD_COST.gemsPer10xp };
}
/** Fehlende Kopf-XP bis zum nächsten Level mit Splittern füllen (so weit sie reichen). { shards, xp } */
export async function shardsToHeadXp(id) {
  const r = await spend(() => server.shardsToHeadXp("head:" + id));
  applyState(r.state);
  return r;
}
export async function upgradeHead(id, withGems) {
  const r = await spend(() => server.upgradeHead("head:" + id, withGems));
  applyState(r.state);
  return r;
}

// ---------- Saison-Pass ----------
const bit = (mask, i) => Math.floor((mask || 0) / 2 ** i) % 2 === 1;
/** Pass der laufenden Saison für die Anzeige: Stufen mit Status, oder null (keine Saison / kein Server) */
export function passView() {
  const s = last && last.season; if (!s || !Array.isArray(s.tiers)) return null;
  const pp = s.pass || { points: 0, premium: false, free: 0, premiumClaimed: 0 };
  // Vor dem ersten gewerteten Spiel hat der Server keinen Eintrag und lehnt auch die Stufe mit 0 Punkten ab (not_reached)
  const tiers = s.tiers.map((x, i) => ({ i, points: x.points, free: x.free, premium: x.premium, reached: !!s.pass && pp.points >= x.points,
    freeClaimed: bit(pp.free, i), premiumClaimed: bit(pp.premiumClaimed, i) }));
  const claimable = tiers.filter(x => x.reached && (!x.freeClaimed || (pp.premium && !x.premiumClaimed))).length;
  return { season: s.id, endsAt: s.endsAt, started: !!s.pass, points: pp.points || 0, premium: !!pp.premium, tiers, claimable };
}
export async function claimPass(tier, premium) { applyState(await server.claimPass(tier, premium)); }
export async function buyPassWithGems() { applyState(await server.buyPassWithGems()); }
export const PASS_GEMS = 500;   // wie api.buy_pass_with_gems

// ---------- Name, Bestenlisten, Freunde ----------
const NAME_ERR = ["name_taken", "name_length", "name_chars", "name_blocked", "rate_limited"];
/** Name auf dem Server setzen (für Bestenlisten und Freunde). Gibt eine Fehlermeldung zurück oder "" */
export async function setServerName(name) {
  try { applyState(await server.setName(name)); return ""; } catch (e) { return NAME_ERR.includes(e && e.code) ? t("err.name." + e.code) : t("err.name.other"); }
}
/** Endlos-Rekord melden (der Server prüft gegen die gemeldeten Siege) */
export function submitEndless(streak) { if (online() && streak > 0) server.submitScore("endless", streak).catch(() => {}); }
export const boards = {
  endless: async () => ({ top: await server.leaderboard("endless", 50), me: await server.myRank("endless").catch(() => null) }),
  ranked: async () => ({ top: await server.rankedBoard(50), me: await server.myRankedRank().catch(() => null) }),
};
export const friendsList = () => server.friends();
const FR_ERR = ["unknown_player", "too_many_friends", "rate_limited"];
export async function addFriend(name) {
  try { const r = await server.friendRequest(name); return { ok: true, accepted: r.status === "accepted" }; }
  catch (e) { return { ok: false, msg: FR_ERR.includes(e && e.code) ? t("err.friend." + e.code) : t("err.tryAgain") }; }
}
export const removeFriend = name => server.friendRemove(name);
/** Konto mit allen Spielerdaten löschen (Käufe bleiben ohne Personenbezug für die Buchhaltung) */
export const deleteAccount = () => server.deleteAccount();

// ---------- Kisten ----------
/** Kiste öffnen: mit Server würfelt der Server, sonst lokal. Ergebnis: { tier, coins, gems, shards, items } */
export async function openChest(id) {
  if (!online()) return openChestLocal(id);
  const r = await spend(() => server.openChest(id));
  applyChestItems(r.result.items || []);
  applyState(r.state);
  S.chests = S.chests.filter(c => c.id !== id);
  save();
  return r.result;
}
/** Kosmetik mit Splittern herstellen */
export async function craft(id) {
  if (!online()) return craftLocal(id);
  const r = await spend(() => server.craftItem(id));
  if (!S.cos.includes(id)) S.cos.push(id);
  applyState(r.state); save();
  return true;
}
