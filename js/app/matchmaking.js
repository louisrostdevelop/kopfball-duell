// Online über die Warteschlange (Casual ohne Wertung, Ranked mit Wertung). Der Server paart die Spieler,
// verbunden wird wie beim Freunde-Modus direkt per PeerJS: der Server bestimmt, wer Host ist, der Raumname
// kommt aus der Spiel-ID. Am Ende melden beide das Ergebnis; zählt nur, wenn beide dasselbe melden.
import { S } from "./profile.js";
import { myCos } from "./cosmetics.js";
import { applyState } from "./account.js";
import { quitToMenu } from "./game.js";
import { oppLeft, settlePending } from "./results.js";
import { abortMatch, connOpened, hello, netEnded, hostData, guestData, hostStart, knock, dropQuiet, netDropped, restoreGuest, restoreHostGame } from "./online.js";
import { clearSession } from "./session.js";
import { awayMs, flagTitle, hidden, onPresence, unflagTitle, whenVisible } from "./presence.js";
import { mmArena } from "../core/rbstart.js";
import { FORFEIT_MS, insist, NET_CHECK, netTooBad, pingStats, refused } from "./netcode.js";
import { App, inGame, VERSION } from "./state.js";
import { $, dropModal, toast } from "../ui/dom.js";
import { showScreen } from "../ui/nav.js";
import { endWarmup, planWarmup } from "./warmup.js";
import { searchActivity, searchUI } from "../ui/screens/search.js";
import { whenFree } from "../ui/screens/end.js";
import { refreshTop } from "../ui/screens/home.js";
import { activity } from "./activity.js";
import { after } from "./ticker.js";
import { audio as A, auth, has, net as Net, server } from "./services.js";
import { ensureRelay } from "./relay.js";
import { t } from "../content/i18n.js";
import { netFailed, netOpened, track } from "./track.js";

// CHECK_MS: vom Verbinden bis zum Anpfiff (Verbindungs-Check höchstens gut 3 s). Zusammen unter der Frist, in
// der der Server einen Abbruch noch annimmt (ABORT_MS). JITTER_MS: fragen zwei Suchende im selben Moment, sperren sie sich
// auf dem Server gegenseitig und werden nicht gepaart; mit festem Abstand bliebe das so
const POLL_MS = 2000, JITTER_MS = 300, CONNECT_MS = 25000, CHECK_MS = 12000;
// So lange ohne eine Abfrage stand die Suche still (Handy gesperrt, Tab eingefroren): nach 10 s paart der Server niemanden mehr
const PAUSED_MS = 12000;
// So lange nach dem Spiel darf ein nachgereichtes Ergebnis noch „nicht gewertet“ melden (später fehlt der Bezug)
const LATE_MS = 5 * 60 * 1000;
// AWAY_MS: gepaart, aber der Tab ist verdeckt: so lange auf die Rückkehr warten. KICK_MS: dasselbe nach „verbunden“ (Host;
// kürzer als CHECK_MS, sonst gibt der Gast vorher auf). PEEK_MS: beim Verbinden nachsehen, ob das Spiel noch gilt
const AWAY_MS = 15000, KICK_MS = 10000, PEEK_MS = 3000;
// So oft hintereinander darf keine Verbindung zustande kommen, bevor die Suche aufhört (dann liegt es eher am eigenen Netz)
const MISSES = 2;
// Fehler, die nicht von selbst vergehen. Alles andere (Vermittlungsserver kurz weg, Raum noch nicht offen) wird bis zum
// Ablauf von CONNECT_MS neu versucht
const HOPELESS = ["browser-incompatible", "ssl-unavailable", "invalid-id", "invalid-key"];
// wie auf dem Server (game.config: casual_min_level, ranked_min_level)
export const MIN_LEVEL = { casual: 2, ranked: 5 };
export const LEAGUES = [[2000, "legend"], [1700, "diamond"], [1450, "platinum"], [1250, "gold"], [1100, "silver"], [0, "bronze"]];
export const league = mmr => t("league." + LEAGUES.find(([m]) => mmr >= m)[1]);

const ERR = {
  account_required: 1, level_required: 1, no_season: 1, head_not_owned: 1, rate_limited: 1, offline: 1, cooldown: 1,
};
export const errText = e => t(e && ERR[e.code] ? "err.mm." + e.code : "err.tryAgain");

let timer = null, gen = 0, misses = 0;
// Alle Fristen der Suche über ticker.js: im verdeckten Tab geht sie weiter
const clear = () => { if (timer) timer(); timer = null; };
const stop = () => { clear(); gen++; endWarmup(); try { sessionStorage.removeItem(LEFT); } catch (_) { /* gesperrt */ } };

// Die Suche, die gerade läuft, von der Anmeldung bis zur Paarung (auch in der Pause nach einem Abbruch): { gen, mode }.
// joining: Anmeldung, die noch unterwegs ist (vielleicht schon überholt): { gen, done }, done ist fertig, wenn sie durch ist
let seek = null, joining = null;
const seeking = () => (seek && seek.gen === gen ? seek.mode : null);
// Beim Neuladen verwirft der Browser die Abmeldung, die leaveQueue noch abschickt (beim Schließen kommt sie an). Der Merker
// bleibt im Tab (Modus und Zeit), der nächste Start holt sie nach und bietet an weiterzusuchen
const LEFT = "headstars-left-queue";
let leaving = null;
/** Austragen. Eine neue Suche wartet darauf (enlist) */
function signOff() { const p = leaving = server.queueLeave().catch(() => {}).finally(() => { if (leaving === p) leaving = null; }); return p; }
const LEFT_MS = 10 * 60 * 1000;   // danach (Tab später wiederhergestellt) nicht mehr davon anfangen
/**
 * Nach dem Start: Abmeldung von der letzten Suche nachholen (vor einer neuen Suche, siehe findMatch). Liefert den Modus der
 * Suche, die das Neuladen gerade beendet hat, sonst ""
 */
export function leaveLate() {
  let left;
  try { left = sessionStorage.getItem(LEFT); if (!left) return ""; sessionStorage.removeItem(LEFT); } catch (_) { return ""; }
  signOff();
  const [mode, at] = left.split(" ");
  return MIN_LEVEL[mode] && Date.now() - at < LEFT_MS ? mode : "";
}
/** Anmelden, hinter einer überholten Anmeldung (before). Wer inzwischen abgebrochen hat, wird in findMatch ausgetragen */
async function enlist(mode, mine, before) {
  if (before) await before.catch(() => {});
  if (mine !== gen) return;
  // Relay-Zugangsdaten vor der Suche: nach dem Paaren wird sofort verbunden
  await ensureRelay();
  if (leaving) await Promise.race([leaving, sleep(4000)]);
  if (mine !== gen) return;
  await server.queueJoin(mode, "head:" + S.char, myCos(), VERSION);
}
/** Suche starten. Wirft bei Fehlern (z. B. Ranked ohne Konto) eine Meldung für die Oberfläche. auto: läuft von selbst weiter */
export async function findMatch(mode, auto = false) {
  if (joining && joining.gen === gen) return;   // Doppeltipp: nur eine Anmeldung
  if (!auto) misses = 0;
  dropModal("searchended");
  dropQuiet(); stop(); Net.close(); App.netBye = false;
  const mine = gen, before = joining && joining.done;
  // Eine abgebrochene Anmeldung oder Abmeldung hängt noch: die neue muss dahinter (sonst träfe die alte sie), die Suche ist
  // aber sofort zu sehen und abzubrechen. rejoin: noch nicht angemeldet (zählt nicht in der Statistik)
  const early = (before || leaving) && !(App.mm && App.mm.state === "search") ? App.mm = { mode, state: "search", t0: Date.now(), rejoin: true } : null;
  if (early) { searchUI(early); showScreen("search"); $("srOpp").textContent = ""; }
  const job = { gen: mine, done: enlist(mode, mine, before) };
  seek = { gen: mine, mode }; joining = job;
  try { await job.done; } catch (e) {
    // inzwischen abgebrochen oder neu gesucht: der Fehler geht niemanden mehr an
    if (mine === gen) {
      seek = null;
      if (early && App.mm === early) { App.mm = null; App.stack = []; showScreen("home", true); }
      throw e;
    }
  } finally { if (joining === job) joining = null; }
  // während der Anmeldung abgebrochen (oder neu gestartet): wieder austragen statt weiterzusuchen
  // (wartet schon die nächste Anmeldung, ersetzt sie den Eintrag)
  if (mine !== gen) { if (!joining) signOff(); return; }
  App.mm = { mode, state: "search", t0: Date.now(), auto };
  track("search_start", { mode });
  searchUI(App.mm); showScreen("search");
  $("srOpp").textContent = "";
  planWarmup(App.mm);
  activity(0).then(searchActivity);
  const my = gen;
  let asked = Date.now(), paused = false;
  const tick = async () => {
    if (my !== gen) return;
    if (Date.now() - asked > PAUSED_MS && !paused) { paused = true; whenVisible(() => { paused = false; if (my === gen) toast(t("search.paused"), "i-clock"); }); }
    asked = Date.now(); App.mm.askedAt ||= asked;   // seit wann eine Antwort aussteht (Anzeige, search.js)
    try {
      const r = await server.queuePoll();
      if (my !== gen) return;
      App.mm.askedAt = 0;
      if (r.matched) return matched(r);
      searchUI(App.mm);
      activity(10000).then(searchActivity);   // Zahlen für den Hinweis: alle 10 s genügt (die Paarung fragt alle 2 s)
    } catch (e) {
      if (my !== gen) return;
      if (e.code === "not_queued") {
        App.mm.askedAt = 0; await server.queueJoin(mode, "head:" + S.char, myCos(), VERSION).catch(() => {});
        if (my !== gen && !seeking()) signOff();   // währenddessen abgebrochen
      }
    }
    if (my === gen) timer = after(POLL_MS + Math.random() * JITTER_MS, tick);
  };
  timer = after(600, tick);
}

export async function cancelSearch() {
  const was = App.mm; stop(); App.mm = null; Net.close();
  if (was && was.state === "search") { searchEnd(was, "cancel"); await signOff(); }
}

/**
 * Suche beenden, egal wie weit sie ist (Anmeldung unterwegs, in der Schlange, Pause nach einem Abbruch), und austragen; hat
 * der Server gerade gepaart, macht das Austragen auch diese Paarung ungültig, und der andere sucht weiter. Der Bildschirm
 * bleibt. Liefert den Modus (für searchAgain) oder null, wenn keine Suche lief
 */
export function stopSearch() {
  const mode = seeking(), mm = App.mm;
  if (!mode) return null;
  stop(); seek = null;
  if (mm && mm.state === "search") { App.mm = null; searchEnd(mm, "cancel"); signOff(); }   // sonst trägt sich die Anmeldung selbst aus
  return mode;
}
/** Von selbst weitersuchen */
export const searchAgain = mode => { findMatch(mode, true).catch(e => fail(errText(e))); };

/** Seite wird geschlossen: austragen, solange nicht angepfiffen ist (der andere sucht dann sofort weiter) */
export function leaveQueue() {
  const mm = App.mm;
  const on = seeking() || (mm && (mm.state === "search" || (mm.match && !mm.kicked && !mm.started)) ? mm.mode : "");
  if (!on && !joining) return;
  // „-“: selbst abgebrochen, die Anmeldung hängt aber noch. Abmelden ja, weitersuchen anbieten nein
  try { sessionStorage.setItem(LEFT, `${on || "-"} ${Date.now()}`); } catch (_) { /* gesperrt: der Server vergisst nach 10 s */ }
  server.queueLeave({ closing: true }).catch(() => {});
}

const roomOf = match => "m" + match.replace(/-/g, "").slice(0, 20);
const searchEnd = (mm, outcome) => !mm.rejoin && track("search_end", { mode: mm.mode, outcome, wait_s: Math.min(3600, Math.max(0, Math.round((Date.now() - (mm.t0 || Date.now())) / 1000))) });

function matched(r) {
  const mm = App.mm; seek = null;
  searchEnd(mm, "matched");
  Object.assign(mm, { state: "connect", match: r.match, role: r.role, opp: r.opponent || {}, heads: r.heads, connT: Date.now() });
  endWarmup(true);
  searchUI(mm);
  App.opp = null; App.mid = 0;   // neue Paarung: Spielnummer neu (ein „Weiter“ vom Host gilt nur für ein hier schon begonnenes Spiel)
  // Gleiche Bedingungen für alle: Standardregeln, 90 s, bei Gleichstand Golden Goal. Arena aus der Spiel-ID.
  App.netCfg = { arena: mmArena(r.match), rules: {} };
  const my = gen, room = roomOf(r.match);
  /** noch diese Paarung, noch kein Anpfiff */
  const open = () => my === gen && App.mm === mm && !mm.kicked && !mm.started;
  A.alert("found");
  timer = after(CONNECT_MS, () => { if (open() && mm.state === "connect") noConnect(mm); });
  const onClose = lostFor(mm);
  App.netLost = onClose;   // Wächter in online.js: Gegenseite friert ein, ohne dass die Verbindung schließt
  App.mmVoid = voidFor(mm); App.mmBye = byeFor(mm);
  App.roomCode = room;
  // Verbindung weg: nach „verbunden“ ist der Gegner gegangen. Davor zählt nur, ob das Spiel noch gilt (peek)
  const closed = () => { if (open() && mm.state === "connect") mm.held = null; else netDropped(onClose); };
  let nextTry = null, tries = 0;
  const retry = (f, ms = Math.min(3000, 500 * 2 ** tries++)) => { if (nextTry) nextTry(); nextTry = after(ms, () => { if (open() && mm.state === "connect") f(); }); };
  watchTab(mm, open);
  if (r.role === "host") {
    const onData = d => {
      if (d.t === "away") { mm.oppAway = d.on === true; return; }
      const first = d.t === "hello" && open() && mm.state === "connect";
      // Verdeckter Tab: nicht antworten, bis jemand hinschaut (watchTab). Der Gast wartet so lange wie auf die Verbindung
      if (first && hidden()) { mm.held = () => { if (Net.isOpen()) onData(d); }; return; }
      hostData(d);
      if (first && App.opp) { clear(); netOpened(mm.mode); checkThenStart(mm, open); }
    };
    const host = () => Net.host({
      onKnock: knock, onConn: connOpened, onData, onClose: closed,
      onError: (type, up) => {
        if (!open()) return;   // im Spiel regelt das Warten auf den Gegner den Rest
        if (HOPELESS.includes(type)) fail(t("net.roomFailed", { type })); else if (!up) retry(host);
      },
    }, { code: room });
    host();
  } else {
    const greet = () => {
      if (open() && hidden()) { mm.held = () => { if (Net.isOpen()) greet(); }; return; }   // wie beim Host: erst, wenn jemand hinschaut
      mm.said = true; Net.send(hello({ lv: 1 }));   // Level kommt vom Server
    };
    const join = () => Net.join(room, App.joinH = {
      onConn: greet,
      onData: d => {
        guestData(d);
        if (d.t === "welcome" && App.mm && App.mm.state === "connect") { App.mm.state = "check"; clear(); netOpened(App.mm.mode); searchUI(App.mm);
          // verbunden, aber der Host pfeift nicht an: abbrechen, statt ewig zu warten (und beim Server als Schweigender zu gelten)
          timer = after(CHECK_MS, () => { if (open()) noConnect(mm); }); }
        // Anpfiff beim Server melden nur, wenn hier wirklich die Sitzung dieses Starts läuft (ungültiger Start: badStart)
        if (d.t === "start" && !d.resume && App.mm && App.rb && d.rb && App.rb.ep === d.rb.ep) started(App.mm);
        // Ergebnis des Verbindungs-Checks nur während des Checks (später würde es eine Suche neu starten oder den Zustand zurücksetzen)
        if (d.t === "net" && App.mm && App.mm.state === "check") { if (d.bad) requeue(d.ms); else { if (d.weak) toast(t("mm.weakNet", { ms: d.ms }), "i-globe"); App.mm.state = "play"; searchUI(App.mm); } }
      },
      onClose: () => { closed(); if (open() && mm.state === "connect") retry(join); },
      onError: (type, wasOk) => {
        if (wasOk || !open() || mm.state !== "connect") return;
        if (HOPELESS.includes(type)) fail(t("mm.connectFailed", { type })); else if (type === "peer-unavailable") retry(join, 1500); else retry(join);
      },
    });
    after(800, () => { if (open()) join(); });   // Host braucht einen Moment, bis der Raum offen ist
  }
  // Der andere hat abgebrochen, bevor die Verbindung stand: das weiß nur der Server
  const peek = async () => {
    if (!open() || mm.state !== "connect") return;
    const x = await server.matchStatus(mm.match).catch(() => null);
    if (!open() || mm.state !== "connect") return;
    if (x && x.status === "void") searchOn(mm); else after(PEEK_MS, peek);
  };
  after(1500, peek);
}

/**
 * Bis zum Anpfiff: Ein Spiel beginnt nur, wenn beide hinschauen. Ist der Tab verdeckt, wartet die Begrüßung (mm.held); wer
 * nach AWAY_MS nicht zurück ist, bricht ab, bevor irgendetwas zählt. Schon begrüßt: der Gast sagt dem Host Bescheid.
 */
function watchTab(mm, open) {
  let away = null;
  const look = () => {
    if (away) away();
    if (!open()) { off(); return; }
    if (mm.said) Net.send({ t: "away", on: hidden() });
    if (hidden()) { flagTitle(t("mm.foundTitle")); away = after(AWAY_MS, () => { if (open() && hidden()) wasAway(); }); }
    else if (mm.held) { const f = mm.held; mm.held = null; f(); }
  };
  const off = onPresence(look);
  if (hidden()) look();
}

/** Paarung beenden, ohne Meldung und ohne Wertung */
function drop() { stop(); Net.close(250); App.mm = null; App.netLost = null; App.mmVoid = null; App.mmBye = null; App.opp = null; unflagTitle(); }
/** Gegner vor dem Anpfiff weg: von selbst weitersuchen. why: Grund für den Server, ohne: Spiel ist dort schon ungültig */
function searchOn(mm, why = null) {
  const sent = why && abortMatch(why);
  toast(t("mm.searchOn"), "i-swap");
  searchAfter(mm, why === "connect" ? sent : null);
}
/**
 * Paarung beenden und neu suchen, erst nach dem Abbruch (sent): das Anmelden macht das alte Spiel ebenfalls ungültig, aber
 * ohne Pause für die zwei, und sie liefen sofort wieder ineinander. Kommt der Abbruch nicht durch, geht es nach 4 s weiter
 */
async function searchAfter(mm, sent) {
  drop();
  // schon wieder „Suche läuft“ mit Abbrechen, statt der alten Gegnerkarte. rejoin: noch nicht angemeldet (zählt nicht in der Statistik)
  const next = App.mm = { mode: mm.mode, state: "search", t0: Date.now(), rejoin: true };
  searchUI(next); $("srOpp").textContent = "";
  const my = gen;
  seek = { gen: my, mode: mm.mode };
  if (sent) await Promise.race([sent, sleep(4000)]);
  if (my !== gen) return;   // inzwischen abgebrochen
  searchAgain(mm.mode);   // meldet nur Fehler der laufenden Suche
}
/** Selbst nicht hingeschaut: abbrechen und nicht weitersuchen (der Nächste wartete wieder umsonst). Bescheid bei der Rückkehr */
function wasAway() {
  abortMatch("away"); Net.send({ t: "bye", reason: "away" });
  drop(); App.stack = []; showScreen("home", true);
  whenVisible(() => toast(t("mm.away"), "i-close"));
}
/** Verbindung oder Anpfiff kam nicht zustande: mit dem Nächsten versuchen, bei Wiederholung aufhören */
function noConnect(mm) {
  if (awayMs() > AWAY_MS / 2) { wasAway(); return; }
  if (++misses >= MISSES) { fail(t("mm.noConnect")); return; }
  if (mm.state === "connect") netFailed(mm.mode);
  searchOn(mm, "connect");
}

// Verbindungs-Check (Host): ein paar Pings, dann entscheiden. Ranked bei schlechter Verbindung: beide suchen neu
// (Server bricht das Spiel ab und paart die zwei eine Weile nicht). Casual: nur ein Hinweis, gespielt wird trotzdem.
async function checkThenStart(mm, open) {
  const until = Date.now() + KICK_MS;
  mm.state = "check"; searchUI(mm);
  let st = null, bad = true;
  // erst bei schlechter Messung eine zweite Runde: kurz ausgelastete Geräte (gerade geladen) schicken sonst Paare weg
  for (let round = 0; round < NET_CHECK.rounds && bad; round++) {
    App.pings = [];
    for (let i = 0; i < NET_CHECK.samples; i++) { Net.send({ t: "ping", c: performance.now() }); await sleep(NET_CHECK.gapMs); }
    await sleep(NET_CHECK.waitMs);
    if (!open()) return;
    st = pingStats(App.pings); bad = netTooBad(st);
  }
  const ms = st ? st.ms : 999;
  if (bad && mm.mode === "ranked") { Net.send({ t: "net", bad: true, ms }); requeue(ms); return; }
  Net.send({ t: "net", bad: false, weak: bad, ms });
  if (bad) toast(t("mm.weakNet", { ms }), "i-globe");
  mm.state = "play"; searchUI(mm);
  await sleep(400);
  // schaut einer gerade nicht hin: kurz warten, sonst abbrechen (vor dem Anpfiff, also ohne Folgen für beide)
  while (open() && (hidden() || mm.oppAway)) {
    if (Date.now() > until) {
      if (hidden()) { wasAway(); return; }
      Net.send({ t: "bye", reason: "late" }); searchOn(mm, "away"); return;
    }
    await sleep(200);
  }
  // abgebrochen oder neue Suche: dann nicht anpfeifen (und den Anpfiff auch nicht beim Server melden)
  if (open()) { started(mm); hostStart(); }
}
// Anpfiff an den Server melden (beide Seiten): danach kann keiner das Spiel mehr per Abbruch ungültig machen
function started(mm) { mm.started = true; misses = 0; if (mm.match && server.matchStarted) insist(() => server.matchStarted(mm.match)); }
const sleep = ms => new Promise(r => { after(ms, r); });

function requeue(ms) {
  const mm = App.mm; if (!mm) return;
  toast(t("mm.badNet", { ms }), "i-globe");
  searchAfter(mm, abortMatch("ping"));   // drop schließt mit etwas Verzug, damit „net“ noch ankommt
}

/**
 * Spiel ungültig (Rechnung weicht ab, der Host gibt einen Stand vor oder schickt mitten im Spiel Unerwartetes): Grund
 * an die Gegenseite (die meldet es dann auch, statt 35 s zu warten), „desync“ an den Server (beide: keine Wertung, keine
 * Aufgabe; meldet die andere Seite etwas anderes, wird das Spiel strittig), Hinweis, zurück ins Menü. Ein endgültig
 * abgepfiffenes Spiel bleibt, wie es ist (gemeldet wird dann das Ergebnis). why: „self“ (hier erkannt) oder „peer“
 * (die Gegenseite hat es gemeldet); der Server rechnet es dem zu, der es ausgelöst hat (Ranked-Pause)
 */
function voidFor(mm) {
  return (why = "self") => {
    if (!App.mm || App.mm.match !== mm.match || mm.voided || netEnded()) return;
    mm.voided = true; App.netLost = null; App.mmVoid = null; App.mmBye = null; clearSession();
    track("abort", { mode: mm.mode, reason: "desync" });
    Net.send({ t: "bye", reason: "desync" });
    if (!mm.reported && server.reportOnline) { mm.reported = true; server.reportOnline(mm.match, { desync: why === "peer" ? "peer" : "self" }, { quiet: true }).catch(resendResults); }
    toast(t("mm.desync"), "i-close");
    quitToMenu();
  };
}

/**
 * Gegenseite geht mit Grund: „away“ und „late“ vor dem Anpfiff, „desync“ (sie hält das Spiel für ungültig: hier genauso), „badstart“ (der Gast hat den
 * Start abgelehnt und beim Server abgebrochen: kein „Gegner weg“, keine Meldung)
 */
function byeFor(mm) {
  const bad = voidFor(mm);
  return reason => {
    if (!App.mm || App.mm.match !== mm.match) return;
    if (reason === "desync") { bad("peer"); return; }
    // vor dem Anpfiff: der andere hat nicht hingeschaut (away) bzw. zu lange auf diese Seite gewartet (late)
    if (!mm.kicked && !mm.started && reason === "away") { searchOn(mm, "gone"); return; }
    if (!mm.kicked && !mm.started && reason === "late") { wasAway(); return; }
    if (reason !== "badstart" || netEnded()) return;
    App.netLost = null; App.mmVoid = null; App.mmBye = null; clearSession();
    track("abort", { mode: mm.mode, reason: "void" });
    toast(t("mm.oppRejected"), "i-close");
    quitToMenu();
  };
}

// Gegenseite endgültig weg (Wartezeit um oder „Verlassen“). self "away" (Tab verdeckt) oder "off" (kein Netz): nicht
// sie, sondern diese Seite war weg
function lostFor(mm) {
  return self => {
    if (!App.mm || App.mm.match !== mm.match) return;
    App.netLost = null; clearSession();
    settlePending();   // schon endgültig abgepfiffen: normal werten statt Aufgabe
    if (!mm.kicked && !mm.started) { searchOn(mm, "gone"); return; }   // noch vor dem Anpfiff
    if ((self === "away" || self === "off") && (inGame() || App.screen === "pause")) {
      // keine Aufgabe des Gegners melden: er hat gewartet und meldet selbst
      track("abort", { mode: mm.mode, reason: "dropped" }); toast(t(self === "off" ? "mm.selfOffline" : "net.resumeFailed"), "i-close"); quitToMenu(); return;
    }
    if (inGame() || App.screen === "pause") { track("abort", { mode: mm.mode, reason: "opp_gone" }); oppLeft(); }
    else if (App.screen !== "end") fail(t("mm.oppGone"));
  };
}

/** Nach einem App-Neustart mitten in einem Spiel der Gegnersuche: zurück ins selbe Spiel (Host mit gespeichertem Stand) */
export function resumeMatch(s) {
  if (!Net.available()) { clearSession(); return false; }
  stop(); Net.close();
  // nach dem Anpfiff (die Sitzung gibt es erst danach); der Gast vergleicht den Stand des Hosts mit seinem gesicherten
  App.mm = { ...s.mm, state: "play", kicked: true, ownSaves: s.role === "guest" && Array.isArray(s.saves) ? s.saves : null };
  const gone = lostFor(App.mm);
  App.mmVoid = voidFor(App.mm); App.mmBye = byeFor(App.mm);
  started(App.mm);   // die Meldung vor dem Neustart kann verloren sein; doppelt schadet nicht
  // Kommt die Verbindung nach dem eigenen Neustart nicht mehr zustande, war man selbst weg: keine Aufgabe des
  // Gegners melden (das tut seine Seite). Erst nach der Rückkehr gilt wieder der normale Abbruch.
  const onClose = (self, quit) => {
    if (!App.resumePending) { gone(self); return; }
    App.resumePending = false; App.netLost = null; clearSession();
    if (netEnded()) return;   // Spiel war schon abgepfiffen und gewertet: auf dem Ergebnis bleiben
    track("abort", { mode: s.mm.mode, reason: "dropped" });
    if (!quit) toast(t("net.resumeFailed"), "i-close");   // selbst „Verlassen“ gedrückt: keine Fehlermeldung
    quitToMenu();
  };
  App.resumePending = true; App.netLost = onClose;
  if (s.role === "host") restoreHostGame(s, { onKnock: knock, onConn: connOpened, onData: hostData, onClose: () => netDropped(onClose), onError: () => {} }, onClose);
  else restoreGuest(s, { onConn: () => Net.send(hello({ lv: 1 })), onData: guestData, onClose: () => netDropped(onClose), onError: () => {} }, onClose);
  return true;
}

function fail(msg) {
  const mm = App.mm;
  // Kein eigener Anpfiff: Spiel beim Server abbrechen, sonst gilt man dort als Schweigender und kann verlieren. Nach dem
  // eigenen Anpfiff nicht mehr (der Server lehnt es dann ohnehin ab).
  if (mm && !mm.kicked && !mm.started) abortMatch("connect");
  stop(); Net.close(); App.mm = null;
  // Statistik: Suche endet mit Fehler, Verbindung kam nicht zustande
  if (mm && mm.state === "search") searchEnd(mm, "error");
  else if (mm && mm.state === "connect") netFailed(mm.mode);
  if (inGame()) quitToMenu();
  App.opp = null;
  App.stack = []; showScreen("home", true); toast(msg, "i-close");   // Suche gestartet wird aus der Modus-Wahl auf der Startseite
}

const NOT_RATED = ["void", "disputed"];
/**
 * Ergebnis melden (beide Seiten). Wartet, bis der Server gewertet hat, und gibt das Ergebnis zurück. Netz weg:
 * { status: "queued" }, die Meldung bleibt im Browser liegen und geht später raus (resendResults). „Gegner weg“ (forfeit)
 * bei eigenem Netzausfall: { status: "offline" }, verworfen. Man war selbst weg, es zählt die Meldung der Gegenseite.
 */
export async function reportResult(score, duration, forfeit = false) {
  const mm = App.mm; if (!mm || !mm.match || mm.reported) return null;
  mm.reported = true;
  let res;
  const from = forfeit ? (App.t0 || 0) + FORFEIT_MS : 0;   // so früh nimmt der Server „Gegner weg“ noch nicht an
  const send = () => server.reportOnline(mm.match, { score, duration: Math.max(10, Math.min(900, Math.round(duration))), ...(forfeit ? { forfeit: true } : {}) }, { mode: mm.mode, role: mm.role, ...(from > Date.now() ? { from } : {}) });
  // zu früh, weil der Anpfiff verspätet beim Server ankam: noch einmal
  try { res = await send().catch(async e => { if (!forfeit || e.code !== "implausible") throw e; await sleep(5000); return send(); }); }
  catch (e) { if (refused(e)) return { status: "error", error: e }; if (forfeit && !(e && e.status)) return { status: "offline" }; resendResults(); return { status: "queued" }; }
  return verdict(mm.match, res, mm, forfeit ? 25 : 15);   // „Gegner weg“ meldet die andere Seite oft erst nach ihrer vollen Wartezeit
}
/** Wartet auf die Wertung (alle 2 s nachfragen), wenn die andere Seite noch nicht gemeldet hat. Danach fragt watchOpen weiter */
async function verdict(match, res, { mode, role, quiet }, tries = 15) {
  if (res.status === "waiting" && !quiet) { asking.add(match); writeOpen([...readOpen().filter(x => x.match !== match), { match, mode, role, t: Date.now() }]); }
  for (let i = 0; res.status === "waiting" && i < tries; i++) {
    await sleep(2000);
    try { res = await server.matchStatus(match); if (res.status === "open") res.status = "waiting"; } catch (_) {}
  }
  asking.delete(match);
  if (res.status === "waiting") watchOpen(); else writeOpen(readOpen().filter(x => x.match !== match));
  try { applyState(await server.state()); } catch (_) { /* kommt mit dem nächsten Stand */ }
  return res;
}

// Gemeldete Spiele, über die der Server noch nicht entschieden hat (die Gegenseite schweigt: nach 3 min, die Wartung läuft alle
// 10 min). Je Konto im Browser gemerkt, auch über ein Neuladen
const OPEN = "headstars-open-results", OPEN_TTL = 30 * 60 * 1000, OPEN_MS = 20000;
const asking = new Set();   // danach fragt gerade verdict
const openBox = () => OPEN + "-" + ((auth.user() || {}).id || "");
const readOpen = () => { try { const l = JSON.parse(localStorage.getItem(openBox()) || "[]"); return Array.isArray(l) ? l.filter(x => x && x.match && Date.now() - x.t < OPEN_TTL) : []; } catch (_) { return []; } };
const writeOpen = l => { try { if (l.length) localStorage.setItem(openBox(), JSON.stringify(l.slice(-10))); else localStorage.removeItem(openBox()); } catch (_) { /* gesperrt: dann ohne Hinweis */ } };
let openT = null;
/** Nach offenen Spielen fragen, bis über alle entschieden ist, und Bescheid sagen */
export function watchOpen(ms = OPEN_MS) {
  if (openT || !has("server") || !readOpen().length) return;
  openT = setTimeout(async () => {
    for (const x of readOpen()) {
      if (asking.has(x.match)) continue;
      const res = await server.matchStatus(x.match).catch(e => (refused(e) ? { status: "gone" } : null));
      if (!res || ["open", "waiting", "review"].includes(res.status) || asking.has(x.match)) continue;
      writeOpen(readOpen().filter(y => y.match !== x.match));
      if (res.status === "gone") continue;
      try { applyState(await server.state()); refreshTop(); } catch (_) { /* kommt mit dem nächsten Stand */ }
      const mm = App.mm;
      if (mm && mm.match === x.match && mm.show && App.screen === "end") mm.show(res); else tellResult(x, res);
    }
    openT = null; watchOpen();
  }, ms);
}
/** Gewertetes Spiel aus eigener Sicht: gewonnen? und als Satz, in Ranked mit der Wertung */
export function decided({ mode, role }, r) {
  const me = role === "host" ? 1 : 2, won = r.winner === me, d = mode === "ranked" && r.mmr ? r.mmr["p" + me] : null;
  return { won, text: [t("mm.decided", { r: t(won ? "end.win" : r.winner ? "end.loss" : "end.draw") }), d === null ? "" : ratingText(r, d)].filter(Boolean).join(" ") };
}
/** Entscheidung über ein früheres Spiel als Hinweis im Menü (mitten im nächsten Spiel erst danach) */
export function tellResult(mm, res) {
  if (res.status === "waiting" || (res.status === "settled" && !res.result)) return;
  const x = res.status === "settled" ? decided(mm, res.result) : null, won = !!x && x.won;
  const text = x ? x.text
    : t(res.status === "offline" ? "mm.selfOffline" : NOT_RATED.includes(res.status) ? "mm.notCounted" : res.status === "queued" ? "mm.queued" : "mm.reportFailed");
  whenVisible(() => whenFree(0, () => toast(text, won ? "i-crown" : "i-ball", won)));
}

let resendT = null, resendN = 0, resending = false;
/**
 * Ergebnisse nachreichen, die wegen Netzausfall nicht ankamen: nach 2 s, 4 s … höchstens jede Minute, und sobald ein
 * Server-Stand ankommt (main.js, also auch nach einem Neuladen)
 */
export async function resendResults() {
  if (resending || !has("server") || !server.pendingOnline || !server.pendingOnline()) return;
  clearTimeout(resendT); resending = true;
  try { (await server.flushOnline()).forEach(late); } finally { resending = false; }
  if (server.pendingOnline()) resendT = setTimeout(resendResults, Math.min(60000, 2000 * 2 ** resendN++)); else resendN = 0;
}
/**
 * Änderung der eigenen Wertung (d) und warum sie kleiner ausfällt: gegen denselben Gegner in 24 h schon gespielt (pairPct,
 * Anteil in Prozent), Gegner noch neu. Ein Server ohne pairPct kennt nur „zu oft“ (dann ist mmrDelta 0)
 */
export function ratingText(r, d) {
  const pct = r.pairPct ?? (r.mmrDelta === 0 ? 0 : 100);
  return [t("mm.rating", { d: (d >= 0 ? "+" : "") + d }), pct === 0 ? t("mm.pairLimit") : pct < 100 ? t("mm.pairPct", { pct }) : "",
    d >= 0 && d < Math.abs(r.mmrDelta) ? t("mm.provisional") : ""].filter(Boolean).join(" ");
}
/** Nachgereicht: auf dem Ergebnis-Bildschirm dieses Spiels dort zeigen, sonst als Hinweis */
async function late({ match, info, t: at, res }) {
  res = await verdict(match, res, info);
  if (info.quiet) return;
  const mm = App.mm;
  if (mm && mm.match === match && mm.show && App.screen === "end") { mm.show(res); return; }
  if (res.status === "error" || NOT_RATED.includes(res.status)) { if (Date.now() - at < LATE_MS) toast(t(res.status === "error" ? "mm.reportFailed" : "mm.notCounted"), "i-close"); return; }
  const d = info.mode === "ranked" && res.result && res.result.mmr ? res.result.mmr[info.role === "host" ? "p1" : "p2"] : null;
  toast(t("mm.late") + (d === null ? "" : " " + ratingText(res.result, d)), "i-crown", d > 0);
}

/** Nach dem Spiel: Verbindung trennen, nochmal suchen oder ins Menü */
// („bye“ und kurz offen lassen: die letzte Nachricht, z. B. „bin abgepfiffen“, kommt sonst nicht sicher an)
export function again() { const mode = App.mm && App.mm.mode; Net.send({ t: "bye" }); Net.close(250); return findMatch(mode); }
export function leave() { stop(); App.mm = null; quitToMenu(); }
