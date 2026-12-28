// Headstars: Einstiegspunkt (Composition Root).
// Hier und nur hier wird entschieden, welche Adapter das Spiel benutzt. Alles andere kennt nur die
// Schnittstellen aus js/ports/. Für einen Server (Konto, Profil-Sync) werden hier andere Adapter eingesteckt.
import { fireSuper } from "./core/physics.js";
import { provide } from "./app/services.js";
import { initProfile, dailyCheck, S } from "./app/profile.js";
import { autoPause, canFullscreen, startDemo, updateBand } from "./app/game.js";
import { loop } from "./app/loop.js";
import { giveUpWaiting, resumeFriends, sessionHide, tryJoin } from "./app/online.js";
import { leaveLate, leaveQueue, resendResults, resumeMatch, watchOpen } from "./app/matchmaking.js";
import { holdWarmup } from "./app/warmup.js";
import { clearSession, sessionRole, takeResumable } from "./app/session.js";
import { App, inGame } from "./app/state.js";
import { initRender, resize, setQuality } from "./ui/render/render.js";
import { onKey, onPad, onStick, onTab } from "./ui/controls.js";
import { playing } from "./ui/emotes.js";
import { $, applyI18n, toast } from "./ui/dom.js";
import { detectLang, displayFont, setLang, setSiteBase, t } from "./content/i18n.js";
import { dailyModal, foreignLinkModal, linkErrorModal } from "./ui/modals.js";
import { canInstall, initInstall, install, installText, standalone } from "./ui/install.js";
import { initNav, showScreen } from "./ui/nav.js";
import { feedbackOpen, initFeedback } from "./ui/feedback.js";
import { initHud } from "./ui/hud.js";
import { askedHere, confirmSpot, confirmWaiting, onConfirm, onConfirmMove, setConfirm } from "./ui/captcha.js";
import { homeScreen, initHome, laterAtHome, refreshTop } from "./ui/screens/home.js";
import { initModes } from "./ui/screens/modes.js";
import { initSelect } from "./ui/screens/select.js";
import { initSetup } from "./ui/screens/setup.js";
import { initRules } from "./ui/screens/rules.js";
import { initRun } from "./ui/screens/run.js";
import { initCareer } from "./ui/screens/career.js";
import { initChests } from "./ui/screens/chests.js";
import { initLocker } from "./ui/screens/locker.js";
import { initOnline, openOnline } from "./ui/screens/online.js";
import { initShop } from "./ui/screens/shop.js";
import { initTasks } from "./ui/screens/tasks.js";
import { initAchievements } from "./ui/screens/achievements.js";
import { initSettings } from "./ui/screens/settings.js";
import { applyVolume, initPausePages } from "./ui/volume.js";
import { setMotion } from "./ui/motion.js";
import { initProfileScreen } from "./ui/screens/profile.js";
import { initEnd } from "./ui/screens/end.js";
import { initSearch, searchEnded } from "./ui/screens/search.js";
import { initPass } from "./ui/screens/pass.js";
import { initBoard } from "./ui/screens/board.js";
import { askFetch, fetchModal, moveModal } from "./ui/screens/move.js";
import { canFetch } from "./app/move.js";
import { friendLinkModal, initFriendsUI } from "./ui/screens/friends.js";
import { initFriends } from "./app/friends.js";
// Adapter
import * as webAudio from "./adapters/audio/webaudio.js";
import * as domInput from "./adapters/input/dom-input.js";
import * as peerjs from "./adapters/net/peerjs.js";
import { localProfileStore } from "./adapters/storage/local.js";
import { guestAuth } from "./adapters/auth/guest.js";
import { createClient } from "./adapters/server/supabase-rest.js";
import { supabaseAuth } from "./adapters/auth/supabase.js";
import { supabaseServer } from "./adapters/server/supabase.js";
import { webPlatform } from "./adapters/platform/web.js";
import { EXTENSION_ORIGINS } from "./bridge/origins.js";
import { extensionPlatform } from "./adapters/platform/extension.js";
import { BACKEND } from "./content/backend.js";
import { TESTFASSUNG } from "./content/bestand.js";
import { backendConfig } from "./adapters/server/config.js";
import { awaitPurchase, claimDaily, initAccount, onSync, online as serverOn, syncOnStart } from "./app/account.js";
import { ensureRelay } from "./app/relay.js";
import { reportOrigin } from "./app/track.js";
import { awaitConsent, consentGiven } from "./app/consent.js";
import { firstDue, firstHide } from "./app/first.js";
import { watchErrors } from "./app/diagnostics.js";
import { feedbackSender } from "./adapters/server/feedback.js";

// bekannte Fehler im Link aus der Mail, sonst Text von Supabase (nur eigene Schlüssel: error_code=constructor o. ä.;
// hasOwnProperty statt Object.hasOwn, das fehlt in Safari vor 15.4)
const LINK_ERR = { otp_expired: "acc.linkExpired" };

// Neu laden (neue Version, Konto in einem anderen Tab geändert) nur auf dem Startbildschirm: nicht in einem (auch
// pausierten) Spiel, nicht in der Gegnersuche oder mit offenem Raum, nicht beim Tippen. Sonst alle 5 s nachsehen.
// apply: wie die neue Version übernommen wird (Plattform). Einfaches Neuladen geht vor: das Update meldet sich danach wieder
const typing = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
const calm = () => App.screen === "home" && !inGame() && !App.mm && !App.netWait && !peerjs.role() && App.mode !== "host" && App.mode !== "guest" && !typing() && !feedbackOpen();
const reload = () => location.reload();
let next = null;   // was im nächsten ruhigen Moment passiert
const reloadWhenCalm = (apply = reload) => {
  const waiting = next;
  if (!waiting || apply === reload) next = apply;
  if (waiting) return;
  const go = () => {
    if (!calm()) { setTimeout(go, 5000); return; }
    const f = next; next = null; f();   // erst leeren: lehnt die Plattform das Update ab, muss der nächste Anlass wieder durchkommen
  };
  go();
};

/** Einladungslink: ?join=CODE (alte Links mit #CODE gehen auch), sonst "" */
function inviteCode() {
  const ok = c => /^[A-Za-z0-9]{4}$/.test(c), qs = new URLSearchParams(location.search).get("join") || "", h = (location.hash || "").slice(1);
  return ok(qs) ? qs : ok(h) ? h : "";
}

async function boot() {
  watchErrors();
  // 1. Dienste einstecken, Spieler und Profil laden. Mit Server (content/backend.js): Konto und Spielstand dort.
  // Plattform: Chrome-Erweiterung oder Webseite (auch als installierte App)
  const platform = location.protocol === "chrome-extension:" ? extensionPlatform() : webPlatform(EXTENSION_ORIGINS);
  setSiteBase(platform.siteBase());
  const be = TESTFASSUNG ? null : backendConfig(location, BACKEND);   // Testfassung: Inhalte, die der Server nicht kennt, also ohne ihn
  // Captcha: Kästchen zum Anklicken nie im Spiel, im Menü an einem freien Platz (ui/captcha.js). Lädt es gar nicht (Werbeblocker), erklärt das
  // erst app/online-gate.js, wenn man etwas antippt, das online braucht
  const captcha = be && be.captchaSiteKey ? platform.captcha(be.captchaSiteKey, { spot: confirmSpot, onMove: onConfirmMove, onAsk: () => askedHere(), onWaiting: on => { if (on) holdWarmup(); setConfirm(on); } }) : null;
  const client = be && createClient({ ...be, captcha, sessionKey: be.sessionKey });
  if (client) {
    // anderer Tab oder die App im selben Browser hat das Konto gewechselt oder sich abgemeldet: neu laden, sobald es nicht stört
    client.onSessionChanged(() => {
      if (!calm()) toast(t("acc.otherTab"), "i-user");
      reloadWhenCalm();
    });
    let warned = false;   // Speicher voll: Anmeldung nur in diesem Tab, einmal Bescheid sagen
    client.onUnsaved(() => { if (!warned) { warned = true; toast(t("acc.unsaved"), "i-close"); } });
  }
  // Plattform fragt vor der ersten Übertragung: bis zum Klick auf „Spielen“ ist kein Server eingesteckt (app/consent.js)
  let asking = !!client && platform.consentBeforeData !== false && !consentGiven();
  // Rückkehr aus der Bestätigungs-Mail (#access_token=...): Sitzung übernehmen, Adresse aufräumen
  let mailBack = null;
  if (/access_token=|error_description=/.test(location.hash)) {
    if (client && !asking) mailBack = await client.takeRedirect(location.hash).catch(e => e.code || "Fehler");
    history.replaceState(null, "", location.pathname + location.search);
  }
  const auth = client ? supabaseAuth(client, { publicUrl: () => platform.publicUrl() }) : guestAuth();
  provide({ audio: webAudio, input: domInput, net: peerjs, auth, platform, feedback: feedbackSender(), ...(client && !asking ? { server: supabaseServer(client) } : {}) });
  if (!asking) await auth.init();
  await initProfile(localProfileStore());
  setLang(S.lang && S.lang !== "auto" ? S.lang : detectLang());   // Sprache vor dem ersten Text
  // ?lang= (Links der Infoseiten) gilt nur für diesen Aufruf: aus der Adresse nehmen, sonst hielte „Auto“ sie fest
  const langQ = new URLSearchParams(location.search);
  if (langQ.has("lang")) { langQ.delete("lang"); history.replaceState(null, "", location.pathname + (langQ.toString() ? "?" + langQ : "") + location.hash); }
  applyI18n();
  onSync(() => refreshTop(true));
  onSync(resendResults); onSync(() => watchOpen(2000)); window.addEventListener("online", () => { resendResults(); });
  const from = location.href;   // Herkunft für die Statistik, vor dem Aufräumen der Adresse
  // Umzug in die Erweiterung (app/move.js): die Einmal-Kennung nicht in der Adresse stehen lassen
  const moveQ = new URLSearchParams(location.search), moving = moveQ.get("umzug");
  if (moving !== null) { moveQ.delete("umzug"); history.replaceState(null, "", location.pathname + (moveQ.toString() ? "?" + moveQ : "") + location.hash); }
  let synced = null, searched = "";   // searched: Modus einer Suche, die das Neuladen beendet hat
  const connect = () => {
    initAccount();
    if (!serverOn()) return;
    searched = leaveLate();
    reportOrigin(from);
    synced = syncOnStart().catch(() => null);
    // Relay-Zugangsdaten für Online-Spiele schon jetzt holen (wer per Einladungslink kommt, verbindet gleich) und
    // ablaufende rechtzeitig erneuern; ensureRelay fragt nur, wenn keine gültigen da sind
    synced.then(() => ensureRelay(15000)); setInterval(() => { ensureRelay(); }, 10 * 60 * 1000);
  };
  const afterConsent = [];
  let joinInvite = null;   // Einladungslink wartet auf die Zustimmung
  if (!asking) connect();
  else awaitConsent(() => {
    asking = false;
    provide({ server: supabaseServer(client) });
    auth.init();
    connect();
    refreshTop();
    afterConsent.forEach(f => f());
    if (joinInvite) joinInvite();
    return !!joinInvite;
  });

  // 2. Oberfläche aufbauen
  initRender($("cv"));
  setQuality(S.quality); setMotion(S.motion);
  applyVolume(); domInput.setVibration(S.vib);
  domInput.initInput({ label: k => t("touch." + k), inGame: () => inGame(), onKey, onTab, grabTab: playing, onPadButton: onPad, onStick, onPadLost: autoPause, onTouch: () => { webAudio.unlock(); updateBand(); } });
  [initNav, initHome, initModes, initSelect, initSetup, initRules, initRun, initCareer, initChests, initLocker, initOnline, initShop, initTasks, initAchievements, initSettings, initProfileScreen, initEnd, initSearch, initPass, initBoard, initHud, initPausePages, initFeedback, initFriendsUI, initFriends].forEach(f => f());

  // 3. Los geht's
  startDemo();
  showScreen("home", true);
  requestAnimationFrame(loop);
  let netClosed = false;
  window.addEventListener("pagehide", () => { firstHide(); leaveQueue(); netClosed = sessionHide(true); });
  // aus dem Zurück-Speicher des Browsers wiederhergestellt: Verbindung ist weg, Neustart setzt das Online-Spiel fort
  // (auch ohne Sitzung, z. B. mitten in der Gegnersuche: sonst hängt die Seite ohne Verbindung)
  window.addEventListener("pageshow", e => { if (e.persisted && (sessionRole() || netClosed)) location.reload(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") sessionHide(false); });
  $("netWaitLeave").onclick = giveUpWaiting;
  const unlockOnce = () => { webAudio.unlock(); window.removeEventListener("pointerdown", unlockOnce); window.removeEventListener("keydown", unlockOnce); };
  window.addEventListener("pointerdown", unlockOnce); window.addEventListener("keydown", unlockOnce);
  const fontsReady = document.fonts ? Promise.all([`400 20px ${displayFont()}`, "800 20px Nunito", "900 20px Nunito"].map(f => document.fonts.load(f).catch(() => {}))) : Promise.resolve();
  Promise.race([fontsReady, new Promise(r => { setTimeout(r, 1500); })]).then(() => {
    $("loading").classList.add("done"); resize(); homeScreen();
    return asking ? null : takeResumable(Date.now(), { again: !inviteCode(), free: () => !inGame() && !App.mm && !peerjs.role(), old: () => toast(t("net.resumeFailed"), "i-close") }).catch(() => null);
  }).then(found => {
    const invite = inviteCode();
    // App mitten im Online-Spiel geschlossen? Dann zurück ins Spiel bzw. in die Lobby (session.js).
    // Ein neuer Einladungslink in einen anderen Raum geht vor.
    let back = found;
    if (back && invite && invite.toLowerCase() !== String(back.code).toLowerCase()) { clearSession(); back = null; }
    // Einladung in den Raum, in dessen Lobby man war: normal beitreten (mit Rückmeldung), als derselbe Gast (Merker)
    if (back && invite && back.role === "guest" && back.phase === "lobby") { App.netTok = back.tok || ""; clearSession(); back = null; }
    if (back && (back.mm ? resumeMatch : resumeFriends)(back)) { if (!App.netWait || !App.netWait.quiet) toast(t("net.resuming"), "i-swap"); }
    else back = null;
    // Tagesbelohnung: nicht mitten ins zurückgeholte Online-Spiel, sondern beim nächsten Weg ins Menü (quitToMenu)
    const daily = () => {
      const d = dailyCheck();
      if (d) setTimeout(() => dailyModal(d), 500);
      return (synced || Promise.resolve()).then(() => { homeScreen(); return serverOn() ? claimDaily() : null; }).then(x => { if (x) { homeScreen(); setTimeout(() => dailyModal(x), 500); } });
    };
    if (moving) { App.linkLater = () => (synced || Promise.resolve()).then(() => moveModal(moving)); laterAtHome(); }   // ohne Tagesbelohnung: der Tab geht gleich wieder zu
    else if (back) { App.dailyLater = daily; if (synced) synced.then(() => homeScreen()); }
    else if (asking) afterConsent.push(() => { App.dailyLater = daily; });   // gibt nur der Server, sonst käme sie doppelt
    else if (firstDue()) { App.dailyLater = daily; if (synced) synced.then(() => { homeScreen(); laterAtHome(); }); }   // nichts vor dem ersten Spiel
    else daily();
    if (searched && !back && !invite) searchEnded(searched);
    // Rückkehr aus der Mail. Was man lesen muss, kommt als Dialog (bei einem zurückgeholten Online-Spiel erst danach):
    // fremder Link (in einem anderen Browser angefordert, z. B. in der installierten App; Link und Code sind verbraucht),
    // abgelaufener Link. Schon mit dem Konto angemeldet: nur kurz Bescheid, nichts zu tun.
    const later = f => { if (back) { const d = App.dailyLater; App.dailyLater = () => { f(); return d && d(); }; } else f(); };
    const linkErr = mailBack && typeof mailBack === "object" ? mailBack : null, me = auth.user();
    if (mailBack === "ok") toast(t("acc.linked"), "i-check", true);
    else if (mailBack === "own" || (linkErr && linkErr.error === "otp_expired" && me && !me.guest)) toast(t("acc.alreadyIn"), "i-check");
    else if (mailBack === "foreign") later(foreignLinkModal);
    else if (mailBack) later(() => linkErrorModal(linkErr && Object.prototype.hasOwnProperty.call(LINK_ERR, linkErr.error) ? t(LINK_ERR[linkErr.error]) : t("acc.linkFailed")));
    // Rückkehr von der Bezahlseite
    const kauf = new URLSearchParams(location.search).get("kauf");
    if (kauf && serverOn()) {
      const q = new URLSearchParams(location.search); q.delete("kauf");
      history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
      if (kauf === "ok") {
        toast(t("shop.thanks"), "i-gem", true);
        (synced || Promise.resolve()).then(() => awaitPurchase(S.gems || 0)).then(n => { homeScreen(); if (n) toast(t("shop.gemsPlus", { n }), "i-gem", true); });
      } else toast(t("shop.cancelled"), "i-close");
    }
    // App installieren: Knopf oben und in den Einstellungen, nur wenn es geht und die App nicht schon läuft
    // Vollbild-Zeile nur, wo es Vollbild gibt (nicht als installierte App, nicht auf dem iPhone); dort Hinweis bei „App installieren“
    const showInstall = () => {
      const ok = canInstall(); $("btnInstall").hidden = !ok; $("rowInstall").hidden = !ok; installText();
      $("rowFull").hidden = !canFullscreen() || standalone(); $("installFsHint").hidden = !ok || canFullscreen();
    };
    $("btnInstall").onclick = install; $("btnInstall2").onclick = install;
    initInstall(showInstall);
    $("rowMove").hidden = !canFetch(); $("btnMove").onclick = () => fetchModal();
    askFetch(asking && firstDue());
    // Freundes-Link: ?friend=… (nach einem zurückgeholten Online-Spiel erst im Menü)
    const pal = new URLSearchParams(location.search).get("friend");
    if (pal && !invite) {
      const q = new URLSearchParams(location.search); q.delete("friend");
      history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
      const ask = () => {
        let open = true;
        // fehlt noch der Klick im Kästchen, kommt die Frage erst danach: sagen und ihm auf der Startseite Platz machen
        const tell = () => { if (open && confirmWaiting()) { App.linkLater = () => { if (confirmWaiting()) { askedHere({ behind: true }); toast(t("confirm.human"), "i-user"); } }; laterAtHome(); } };
        onConfirm(tell); tell();
        return (synced || Promise.resolve()).then(() => { open = false; App.linkLater = () => friendLinkModal(pal); laterAtHome(); });   // wer schon spielt, wird erst im Menü gefragt
      };
      if (asking) afterConsent.push(ask); else ask();
    }
    if (invite) {
      history.replaceState(null, "", location.pathname);
      const join = () => { $("codeIn").value = invite.toUpperCase(); openOnline(); setTimeout(() => tryJoin(invite), 400); };
      if (asking) joinInvite = join; else if (!back) join();
    }
  });
  // neue Version übernommen: außerhalb eines Spiels neu laden, sonst beim nächsten Weg ins Menü
  platform.onUpdate(reloadWhenCalm);
  platform.start();
  // Test-Zugang nur lokal (auf headstars.app nicht offen: sonst ließe sich der Spielstand bequem von Hand ändern)
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) { window.__kd = App; window.__kdFire = fireSuper; window.__kdAudio = webAudio.state; }
}

boot().catch(e => {
  // Start fehlgeschlagen: nicht ewig auf dem Ladebildschirm hängen, sondern sagen, was zu tun ist
  console.error(e);
  const l = document.getElementById("loading");
  if (l) { const m = document.createElement("p"); m.className = "ld-err"; m.textContent = "Headstars konnte nicht starten. Bitte neu laden. / Headstars could not start. Please reload."; l.append(m); }
});
