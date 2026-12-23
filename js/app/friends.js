// Freunde: Liste, wer online ist, Anfragen, Einladungen, Bilanz (nur mit Server, supabase/migrations/20261227120000_friends.sql).
// Alles kommt über eine kleine Abfrage (friend_sync), die zugleich das Lebenszeichen ist. Wie oft, sagt der Server (next).
// Spieler im selben Raum tauschen ihre Kennung direkt aus (Nachricht „fr“): so weiß jede Seite, wen sie merken kann, und
// der andere sieht Anfrage und Bilanz sofort. Seiten ohne Freunde überlesen die Nachricht.
import { S } from "./profile.js";
import { online as serverOn, onSync, reachable } from "./account.js";
import { remoteReady } from "./rbnet.js";
import { quitToMenu } from "./game.js";
import { hostGame, tagOpp, tryJoin } from "./online.js";
import { searchAgain, stopSearch } from "./matchmaking.js";
import { refused } from "./netcode.js";
import { clearSession } from "./session.js";
import { flagTitle, hidden, onPresence } from "./presence.js";
import { App, PLAY_MODES } from "./state.js";
import { audio as A, auth, net as Net, server } from "./services.js";
import { t } from "../content/i18n.js";
import { closeModal, toast } from "../ui/dom.js";
import { showScreen } from "../ui/nav.js";
import { lobbyUI } from "../ui/screens/online.js";

/**
 * Stand für die Anzeige. ok: der Server kennt Freunde; loaded: Liste ist da; stale: letzte Abfrage kam nicht durch.
 * out: eigene Einladung { id, name, head, st: "sending"|"open"|"accepted"|"later"|"gone"|"failed", fst, until }
 */
export const F = { ok: false, loaded: false, stale: false, me: null, friends: [], in: [], asked: [], blocked: [], on: 0, req: 0, inv: [], out: null };

const subs = [];
/** Nach jeder Änderung (und jede Sekunde, solange eine Einladung läuft) */
export const onFriends = fn => { subs.push(fn); };
/** Gibt es Freunde hier? Ja, bis der Server sagt, dass er sie nicht kennt (dann bis zum Neuladen nicht) */
export const friendsOn = () => serverOn() && !off;
const emit = () => subs.forEach(fn => { try { fn(); } catch (e) { console.error("friends", e); } });   // i18n-ok: Konsole

const HIDDEN_MAX = 15 * 60 * 1000;   // so lange fragt ein verdeckter Tab noch
const RETRY = [15, 30, 60, 120];     // Sekunden nach Fehlern
const COME_MS = 30 * 1000;           // angenommen, aber so lange nicht da: kommt nicht mehr
// Dieser Tab: Kennung (übersteht ein Neuladen) und dieses Laden. Meldet sich eine Seite ab („off“), gilt das nur für sie:
// ein zweiter Tab und die eben neu geladene Seite bleiben online, und ihre Einladung bleibt offen
const TAB = (() => {
  const rnd = n => Array.from({ length: n }, () => Math.floor(Math.random() * 36).toString(36)).join(""), key = "headstars-tab";
  let id = rnd(8);
  try { const old = sessionStorage.getItem(key); if (/^[a-z0-9]{8}$/.test(old || "")) id = old; else sessionStorage.setItem(key, id); } catch (_) { /* gesperrt: Kennung nur für dieses Laden */ }
  return id + "-" + rnd(4);
})();
const call = (fn, args, o) => server.friend(fn, args, o);
/** Echtes Spiel (auch pausiert): dort stört nichts. Aufwärmen zählt nicht */
export const playing = () => PLAY_MODES.includes(App.mode) && App.mode !== "warm" && (App.screen === null || App.screen === "pause");
const stateNow = () => (playing() ? "game" : hidden() ? "hidden" : "menu");
/** Anzeigename: wer keinen gewählt hat, ist an der Kennung zu unterscheiden */
export const nameOf = x => (x && x.name) || t("fr.guest", { id: String((x && x.id) || "").slice(-4).toUpperCase() });
export const friendOf = id => F.friends.find(x => x.id === id) || null;
/** Offene Anfragen und Einladungen, für die Zahl auf der Startseite */
export const openCount = () => (F.ok ? F.req + F.inv.length : 0);

// ---------- Abfrage ----------
let timer = 0, running = null, again = false, sig = null, last = "", lastAt = 0, fails = 0, hidAt = 0, off = false, known = null;

/** Jetzt fragen. list: mit Liste (sonst nur, wenn sie sich geändert hat oder offen ist) */
export function syncFriends(list = false) {
  if (off || !serverOn()) return Promise.resolve();
  if (running) { again = again || list; return running; }
  clearTimeout(timer);
  running = ask(list).finally(() => { running = null; if (again) { again = false; return syncFriends(true); } });   // wer wartet, bekommt den Stand danach
  return running;
}
async function ask(list) {
  last = stateNow(); lastAt = Date.now();
  let wait = 60;
  const args = { st: last, head: S.char, nick: S.name || null, tab: TAB };
  try {
    let r = await call("sync", { ...args, list: list || !F.loaded || App.screen === "online" });
    if (!r.friends && r.sig !== sig) r = await call("sync", { ...args, list: true });
    fails = 0; F.ok = true; F.stale = false; wait = Math.min(600, Math.max(3, Number(r.next) || 60));
    take(r);
    flushResults();
  } catch (e) {
    if (e && e.status === 404) { off = true; F.ok = false; emit(); return; }   // Server noch ohne Freunde: bis zum Neuladen aus
    wait = RETRY[Math.min(fails++, RETRY.length - 1)]; F.stale = true;
  }
  timer = setTimeout(tickSync, wait * 1000);
  emit();
}
function tickSync() { if (!(hidden() && hidAt && Date.now() - hidAt > HIDDEN_MAX)) syncFriends(); }

function take(r) {
  const now = Date.now();
  F.on = r.on || 0; F.req = r.req || 0;
  F.inv = (r.inv || []).map(x => ({ ...x, until: now + x.left * 1000 }));
  if (r.friends) {
    r.friends = r.friends.filter(Boolean); keepNew(r.friends);
    const asked = F.asked, first = !F.loaded, had = new Set(F.friends.map(x => x.id));
    sig = r.sig;
    const rows = l => (l || []).filter(Boolean);
    Object.assign(F, { me: r.me, friends: rows(r.friends), in: rows(r.in), asked: rows(r.asked), blocked: rows(r.blocked), loaded: true });
    if (first) sayHi();   // die Verbindung stand schon, bevor die eigene Kennung da war
    else for (const x of asked) if (!had.has(x.id) && friendOf(x.id)) news(() => { toast(t("fr.nowFriends", { name: nameOf(friendOf(x.id)) }), "i-users", true); A.sfx("coin"); });
    // neue Anfragen: beim Start zeigt sie die Zahl am Knopf, danach auch ein Hinweis
    const ids = F.in.map(x => x.id);
    if (known) for (const x of F.in) if (!known.has(x.id)) news(() => { if (!F.in.some(y => y.id === x.id)) return; A.sfx("emote"); if (!onView(x.id)) toast(t("fr.wants", { name: nameOf(x) }), "i-users").classList.add("fr-wants"); });
    if (F.blocked.some(x => !barred.has(x.id))) myLink = null;   // auch in einem anderen Tab blockiert
    barred = new Set(F.blocked.map(x => x.id));
    known = new Set(ids);
  }
  takeOut(r.out);
}
let made = null;   // gerade befreundet: { row, until }
/** Neuer Freund sofort in die Liste; eine Antwort, die noch von vorher ist, nimmt ihn nicht wieder heraus */
function addNew(x) {
  if (friendOf(x.id)) return;
  made = { row: { st: "on", ...x }, until: Date.now() + 5000 };
  F.friends = [...F.friends, made.row]; F.asked = F.asked.filter(y => y.id !== x.id); F.in = F.in.filter(y => y.id !== x.id);
}
function keepNew(list) { if (made && made.until > Date.now() && !list.some(x => x.id === made.row.id)) list.push(made.row); else made = null; }
/** Steht die Anfrage schon auf dem Bildschirm? Dann ohne Hinweis */
const onView = id => App.screen === "online" || (["end", "lobby"].includes(App.screen) && !!peer && peer.id === id);
let barred = new Set();
const later = [];   // Hinweise, die im Spiel gewartet haben
function news(fn) { if (playing()) later.push(fn); else fn(); }

// ---------- Eigene Einladung ----------
function takeOut(o) {
  // neu geladen: die Einladung in den wieder geöffneten Raum läuft noch
  if (!F.out && o && o.st === "open" && App.screen === "lobby" && Net.role() === "host" && !App.opp && o.room === App.roomCode) {
    const f = friendOf(o.id);
    if (f) F.out = { id: f.id, name: f.name, head: f.head, st: "open", fst: null, until: Date.now() + o.left * 1000 };
  }
  const x = F.out;
  if (!x || !o || o.id !== x.id || x.st === o.st) return;
  // angenommen und doch verhindert: „later“ kommt dann noch nach
  if (x.st !== "open" && !(x.st === "accepted" && o.st === "later")) return;
  x.st = o.st; x.until = Date.now() + (o.st === "accepted" ? COME_MS : (o.left || 0) * 1000);
  if (o.st === "later") { toast(t("fr.inviteLater", { name: nameOf(x) }), "i-clock"); A.sfx("emote"); }
}
/** Freund einladen: Raum öffnen (oder den offenen nehmen), dann Bescheid geben. Hat er selbst eingeladen, dorthin */
export function invite(id) {
  const f = friendOf(id); if (!f) return;
  if (F.inv.some(x => x.id === id)) { acceptInvite(id); return; }
  F.out = { id, name: f.name, head: f.head, st: "sending", fst: null, until: 0 };
  if (App.screen === "lobby" && Net.role() === "host" && !App.opp && App.roomCode && document.getElementById("lobbyLink").textContent) sendInvite(App.roomCode);
  else hostGame();
  emit();
}
/** Raum ist offen (online.js): wartende Einladung mit dem Code verschicken */
export function roomReady(code) { if (F.out && F.out.st === "sending") sendInvite(code); emit(); }
async function sendInvite(room) {
  const x = F.out; x.st = "sending"; emit();
  try {
    const r = await call("invite", { friend: x.id, room, tab: TAB });
    if (F.out !== x) { if (!F.out) takeBack(); return; }   // inzwischen gegangen
    if (r.status === "join") { F.out = null; await enter(x.id, r.room); return; }
    Object.assign(x, { st: "open", fst: r.st || null, until: Date.now() + r.left * 1000 });
    syncFriends();
  } catch (e) {
    if (F.out !== x) return;
    x.st = "failed"; x.why = e && e.code === "rate_limited" ? "err.friend.rate_limited" : "";
  }
  emit();
}
const takeBack = () => { call("invite_end", { tab: TAB }).catch(() => {}); };
/** Einladung zurücknehmen: jemand ist da oder die Lobby ist zu */
export function endInvite() {
  const x = F.out; if (!x) return;
  F.out = null;
  if (x.st !== "sending") takeBack();
  emit();
}

// ---------- Einladung bekommen ----------
/** Darf man hier weg? Nicht im Spiel und nicht, während eine Paarung oder Wiederverbindung läuft */
const free = () => !(playing() || App.netWait || (App.mm && App.mm.state !== "search" && App.screen === "search"));
/** Einladung, die jetzt gezeigt werden darf */
export function shownInvite() { return (free() && F.inv.find(x => x.until > Date.now())) || null; }
let entering = false;
export async function acceptInvite(id) {
  if (entering) return;
  if (!shownInvite()) { emit(); return; }   // gerade gepaart oder angepfiffen: die Einladung bleibt für danach
  entering = true; emit();
  // Suche schon vor der Antwort beenden: sonst paart sie währenddessen einen Fremden, der dann umsonst wartet
  const mode = stopSearch(), at = App.screen;
  try {
    const r = await call("answer", { friend: id, yes: true });
    F.inv = F.inv.filter(x => x.id !== id);
    endInvite();   // die eigene Einladung: man ist jetzt dort (der Server hat sie auch beendet)
    await enter(id, r.room);
  } catch (e) {
    if (e && e.code === "invite_gone") { F.inv = F.inv.filter(x => x.id !== id); toast(t("fr.inviteOver"), "i-clock"); }
    else toast(t("err.tryAgain"), "i-close");
    if (mode && App.screen === at && free()) searchAgain(mode);   // daraus wurde nichts: weitersuchen
  } finally { entering = false; emit(); }
}
export const isEntering = () => entering;
export function laterInvite(id) {
  F.inv = F.inv.filter(x => x.id !== id);
  call("answer", { friend: id, yes: false }).catch(() => {});
  emit();
}
/** Alles Laufende verlassen und in den Raum von id gehen: Lobby sofort zeigen („Verbinde…“), der Rest steht dort */
async function enter(id, room) {
  if (App.screen === "end" && (App.mode === "host" || App.mode === "guest")) await remoteReady();   // die Gegenseite braucht noch den Abpfiff
  // inzwischen spielt man schon oder ist gepaart: das geht vor, der Freund erfährt es
  if (!free()) { call("answer", { friend: id, yes: false }).catch(() => {}); return; }
  stopSearch();   // in der Zwischenzeit neu gestartet („Nächster Gegner“)
  closeModal();
  if (App.mode !== "demo") quitToMenu();   // Ergebnis: Verbindung und Spiel beenden
  else if (Net.role()) { Net.send({ t: "bye" }); Net.close(250); clearSession(); }
  App.opp = null; App.netCfg = null; F.out = null;
  App.stack = ["home"]; lobbyUI("guest"); showScreen("lobby");
  tryJoin(room);
}

// ---------- Mitspieler im selben Raum ----------
let peer = null;   // { id, room }
const fits = () => !(App.mm && App.mm.mode === "ranked");
const sayHi = (o = {}) => { if (F.me && Net.isOpen() && fits()) Net.send({ t: "fr", c: F.me.id, ...o }); };
/** Jede Nachricht der Gegenseite (online.js); true = nur für hier bestimmt */
export function peerSaid(d) {
  if (d.t === "hello") { peer = null; sayHi(); return false; }   // neuer Gast (oder derselbe nach einem Neustart)
  if (d.t !== "fr") return false;
  if (!fits() || typeof d.c !== "string" || !/^[0-9a-f]{12}$/.test(d.c) || (F.me && d.c === F.me.id)) return true;
  peer = { id: d.c, room: App.roomCode }; tagOpp();
  if (!d.r) sayHi({ r: 1 });
  // gebremst: die Gegenseite darf hier nicht beliebig viele Abfragen auslösen
  if (d.p && F.ok && !poked) { poked = setTimeout(() => { poked = 0; }, 1500); syncFriends(true); } else if (d.p && F.ok) pokedAgain();
  emit();
  return true;
}
/** Kennung der Gegenseite in diesem Raum, sonst null */
export const peerId = () => (peer && peer.room === App.roomCode && fits() ? peer.id : null);
let poked = 0, waiting = 0;
function pokedAgain() { waiting ||= setTimeout(() => { waiting = 0; syncFriends(true); }, 1500); }
const poke = () => sayHi({ r: 1, p: 1 });
/** Mitspieler (Lobby, Ergebnis): { id, name, rel: "none"|"asked"|"in"|"friend", rec } oder null, wenn er sich nicht merken lässt */
export function mate() {
  if (!F.ok || !F.loaded || !peer || peer.room !== App.roomCode || !fits()) return null;
  const f = friendOf(peer.id), name = (f && nameOf(f)) || (App.opp && App.opp.name);
  if (f) return { id: f.id, name, rel: "friend", rec: f.rec || null };
  if (!App.opp || F.blocked.some(x => x.id === peer.id)) return null;
  return { id: peer.id, name, rel: F.in.some(x => x.id === peer.id) ? "in" : F.asked.some(x => x.id === peer.id) ? "asked" : "none", rec: null };
}

// ---------- Hinzufügen, entfernen ----------
const FR_ERR = ["unknown_player", "too_many_friends", "rate_limited"];
export const errText = e => (e && FR_ERR.includes(e.code) ? t("err.friend." + e.code) : !(e && e.status) ? t("fr.offline") : t("err.tryAgain"));
/** Anfragen oder bestätigen. Wirft nicht: true = hat geklappt */
export async function askFriend(id, name) {
  try {
    const r = await call("ask", { friend: id, label: name || null });
    // gleich zeigen, die Liste kommt hinterher
    const from = F.in.find(x => x.id === id);
    if (r.status !== "accepted" && !F.asked.some(x => x.id === id)) F.asked.unshift({ id, name });
    F.in = F.in.filter(x => x.id !== id);
    if (r.status === "accepted") { addNew({ id, name: from ? from.name : App.opp && App.opp.anon ? null : name, head: from ? from.head : App.opp && App.opp.ch }); emit(); toast(t("fr.nowFriends", { name: name || t("fr.guest", { id: id.slice(-4).toUpperCase() }) }), "i-users", true); A.sfx("coin"); }
    if (peer && peer.id === id) poke();
    await syncFriends(true);
    return true;
  } catch (e) { toast(errText(e), "i-close"); return false; }
}
/** Über den Namen: "" = Anfrage ist raus, sonst die Meldung */
export async function askByName(name) {
  try { await call("request", { friend_name: name }); await syncFriends(true); return ""; } catch (e) { return errText(e); }
}
/** how: remove, decline, block, unblock */
export async function dropFriend(id, how) {
  try { await call("drop", { friend: id, how }); made = null; if (how === "block") myLink = null; await syncFriends(true); return true; } catch (e) { toast(errText(e), "i-close"); return false; }
}
let myLink = null;   // { link, at }; Blockieren macht ihn ungültig
/** Der eigene Link, wenn er schon da ist (eine Stunde lang) */
export const readyLink = () => (myLink && Date.now() - myLink.at < 3600 * 1000 ? myLink.link : null);
export async function friendLink(base) { const r = await call("link", {}); myLink = { link: base + "?friend=" + r.link, at: Date.now() }; return myLink.link; }
export const peekLink = link => call("link_use", { link });
export async function useLink(link) { const r = await call("link_use", { link, confirm: true }); await syncFriends(true); return r; }
/** Online-Status zeigen? Erst merken, wenn der Server zugestimmt hat */
export async function setVisible(on) { const r = await call("visible", { show: on }); if (F.me) F.me.visible = r.visible; emit(); }

// ---------- Bilanz ----------
// Ergebnisse, die nicht ankamen (Netz weg), warten je Konto im Browser. Nach einem Tag nimmt der Server sie nicht mehr an
const DAY = 24 * 3600 * 1000, KEEP = 20;
const box = () => "headstars-friend-results-" + ((auth.user() && auth.user().id) || "");
const read = () => { try { const l = JSON.parse(localStorage.getItem(box()) || "[]"); return Array.isArray(l) ? l.filter(x => x && x.key && Date.now() - x.at < DAY) : []; } catch (_) { return []; } };
const write = l => { try { if (l.length) localStorage.setItem(box(), JSON.stringify(l.slice(-KEEP))); else localStorage.removeItem(box()); } catch (_) { /* gesperrt: dann ohne Nachreichen */ } };
/** Spiel mit Freunden ist endgültig vorbei (results.js): melden. Zählt, sobald die Gegenseite dasselbe meldet */
export function friendGameOver(key, mine, theirs) {
  if (App.mm || off || !serverOn() || !peer || peer.room !== App.roomCode || !key) return;
  const job = { friend: peer.id, key, mine, theirs, at: Date.now() };
  write([...read(), job]);
  report(job);
}
const sending = new Set();
async function report(job) {
  if (sending.has(job.key)) return;
  sending.add(job.key);
  const { friend, key, mine, theirs } = job;
  try {
    const r = await call("result", { friend, key, mine, theirs });
    write(read().filter(x => x.key !== key));
    const f = friendOf(friend);
    if (f && r.rec) f.rec = r.rec;
    if (r.status === "counted") poke();   // der andere hat zuerst gemeldet und kennt den neuen Stand noch nicht
    emit();
  } catch (e) { if (refused(e)) write(read().filter(x => x.key !== key)); }   // sonst mit der nächsten Abfrage
  finally { sending.delete(key); }
}
function flushResults() { read().forEach(report); }

// ---------- Takt ----------
let ticker = 0;
function tick() {
  if (!F.ok) return;
  if (stateNow() !== last && !running && Date.now() - lastAt > 1000) syncFriends();
  if (!playing() && later.length) later.splice(0).forEach((f, n) => setTimeout(f, 600 + n * 1300));
  if (F.out && (App.opp || (App.screen !== "lobby" && Net.role() !== "host"))) endInvite();
  const o = F.out;
  if (o && ["open", "accepted"].includes(o.st) && o.until <= Date.now()) o.st = "gone";
  const n = F.inv.length; F.inv = F.inv.filter(x => x.until > Date.now());
  if (n || F.out) emit();
  // Ton einmal je Einladung, erst wenn sie zu sehen ist
  const inv = shownInvite();
  if (!F.inv.some(x => x.id === rung)) rung = "";
  if (inv && rung !== inv.id) { rung = inv.id; A.alert("found"); flagTitle(t("fr.invites", { name: nameOf(inv) })); }
}
let rung = "";

/** Einmal beim Start (main.js). Fragt erst, wenn der Server-Stand da ist: sonst legte die Abfrage selbst einen Gast an */
export function initFriends() {
  onSync(() => {
    if (ticker || off) return;
    ticker = setInterval(tick, 1000);
    syncFriends(true);
  });
  onPresence(() => { hidAt = hidden() ? Date.now() : 0; if (!hidden() && ticker) syncFriends(); });
  globalThis.addEventListener?.("online", () => { if (ticker) syncFriends(true); });
  // Seite zu: sofort offline statt erst nach Ablauf des Lebenszeichens
  globalThis.addEventListener?.("pagehide", () => { if (F.ok && reachable()) call("sync", { st: "off", tab: TAB }, { keepalive: true }).catch(() => {}); });
}
