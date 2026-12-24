// Gegnersuche (Casual / Ranked): Wartezeit, Gegner gefunden, Verbindungsaufbau
import { avatarCanvas } from "../render/art.js";
import { $, modal, onTap } from "../dom.js";
import { goBack, registerScreen } from "../nav.js";
import { S } from "../../app/profile.js";
import { tutorialLines } from "../../app/game.js";
import { App } from "../../app/state.js";
import { cancelSearch, findMatch, league } from "../../app/matchmaking.js";
import { withOnline } from "../../app/online-gate.js";
import { endWarmup, QUIET_MS, quietTip } from "../../app/warmup.js";
import { serverState } from "../../app/account.js";
import { cleanCos } from "../../app/cosmetics.js";
import { cosById } from "../../content/cosmetics.js";
import { t } from "../../content/i18n.js";
import { juggleStage } from "../stage-juggle.js";
import { announce, softCut, warmStatus } from "../warmhud.js";

let clock = null;
// Beim Warten jongliert der eigene Kopf (Antippen = Kopfball)
export const searchStage = juggleStage();
let cv = null, stageT = 0;
function juggleCanvas() {
  if (!cv) { cv = document.createElement("canvas"); cv.className = "sr-juggle"; cv.addEventListener("pointerdown", searchStage.tap); }
  cv.setAttribute("aria-label", t("html.attr.deinKopfAntippenZum"));
  return cv;
}
const mmss = s => {
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
};

// Nach 10 s ohne Abfrage paart der Server niemanden mehr: vorher sagen, dass gerade nicht gesucht wird
const LOST_MS = 7000;
export const searchLost = mm => navigator.onLine === false || (!!mm.askedAt && Date.now() - mm.askedAt > LOST_MS);

/** Suchzeit im Suchbildschirm und in der Tafel beim Aufwärmen; ohne Verbindung steht das da statt einer laufenden Suche */
function tickClock() {
  const mm = App.mm, time = mmss((Date.now() - mm.t0) / 1000), lost = searchLost(mm);
  $("srTime").textContent = time;
  $("srState").textContent = t(lost ? "warm.lost" : "search.searching");
  // nach einer Minute ehrlich: gerade ist wenig los (außer es sucht nachweislich noch jemand)
  warmStatus(time, lost, Date.now() - mm.t0 >= QUIET_MS && !mm.others);
}

export function searchUI(mm) {
  if (!mm) return;
  $("srTitle").textContent = t(mm.mode === "ranked" ? "mode.ranked.name" : "mode.casual.name");
  const av = $("srAv");
  if (mm.state === "search") { if (av.firstChild !== juggleCanvas()) { av.innerHTML = ""; av.append(cv); } }
  else if (!av.firstChild || av.firstChild === cv) { av.innerHTML = ""; av.append(avatarCanvas(S.char, 120)); }
  const rating = serverState() && serverState().season && serverState().season.rating;
  $("srMe").textContent = (S.name || t("ui.you")) + (mm.mode === "ranked" ? " · " + league(rating ? rating.mmr : 1000) + " " + (rating ? rating.mmr : 1000) : "");
  const st = $("srState"), opp = $("srOpp");
  if (mm.state === "search") {
    $("scr-search").classList.remove("found");
    clearInterval(clock); clock = setInterval(() => { if (App.mm && App.mm.state === "search") tickClock(); else clearInterval(clock); }, 250);
    tickClock();
  } else {
    clearInterval(clock);
    $("scr-search").classList.add("found");
    const o = mm.opp || {};
    st.textContent = t(mm.state === "connect" ? "search.found" : mm.state === "check" ? "search.checking" : "lobby.connected");
    // statt der Suchzeit, die hier wie ein Countdown aussähe
    $("srTime").textContent = "VS";   // i18n-ok: Zeichen wie im Spiel
    opp.textContent = !S.tutorial ? controlsShort() : mm.warmed ? t("warm.now") : "";
    // Spieler-Karte des Gegners: Kopf, Rahmen und Titel (vom Server geprüft), Name, Level, Kopf-Level, Liga
    const h = (mm.heads && mm.heads[mm.role === "host" ? "p2" : "p1"]) || {}, card = $("srThem");
    const oav = $("srOppAv"); oav.innerHTML = "";
    const oc = cleanCos(h.cos);
    oav.append(avatarCanvas((h.head || "head:kalle").replace(/^head:/, ""), 120, { dir: -1, frame: oc.frame, live: true }));
    $("srOppName").textContent = (o.name || t("search.opponent")) + (oc.title ? " · " + cosById(oc.title).name : "");
    $("srOppInfo").textContent = [t("level.title", { n: o.level || 1 }), t("search.headLevel", { n: h.level || 1 }), mm.mode === "ranked" && o.mmr ? league(o.mmr) + " " + o.mmr : ""].filter(Boolean).join(" · ");
    card.hidden = false;
    if (mm.state === "connect") announce(t("warm.found") + " " + $("srOppName").textContent);
  }
  if (mm.state === "search") $("srThem").hidden = true;
  $("srCancel").hidden = mm.state !== "search";
}

/** Noch nie gespielt und sofort gepaart: das Nötigste zur Steuerung vor dem Anpfiff */
const controlsShort = () => { const l = tutorialLines(); return l[0] + " · " + l[2]; };

/** Jedes Bild, solange gesucht wird */
export function drawSearchJuggle(dt) {
  if (!cv || !cv.isConnected || !App.mm || App.mm.state !== "search") return;
  const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  stageT += dt;
  const r = Math.min(w * 0.3, h * 0.2);
  searchStage.draw(x, dt, { cx: w / 2, headY: h - r * 1.2, r, w, char: S.char, ball: S.ball, t: stageT });
}

/** Aktivität während der Suche: wie viele außer mir suchen. */
export function searchActivity(a) {
  const mm = App.mm; if (!a || !mm || mm.state !== "search") return;
  const others = mm.others = Math.max(0, (a[mm.mode] || 0) - 1);
  quietTip(a);
  $("srOpp").textContent = others ? t(others === 1 ? "act.others1" : "act.others", { n: others })
    : a.playing > 0 ? t("act.aloneBusy", { n: a.playing }) : t("act.alone");
}

/** Suche aus dem Aufwärmen heraus abbrechen (Leiste, Pause) */
export function leaveWarmup() { endWarmup(); goBack(); softCut(true); }   // ein Doppeltipp träfe sonst den Shop dahinter

/** Neu geladen während der Suche: Bescheid sagen, mit einem Tipp geht es weiter */
export function searchEnded(mode) {
  modal({ title: t("search.ended"), icon: "i-clock", ribbon: "blue", cls: "searchended", body: `<p>${t("search.endedText")}</p>`, btn: t("search.resume"), cancel: t("end.menu"), sticky: true, dismiss: true,
    onOk: () => { withOnline(() => findMatch(mode)); } });
}

export function initSearch() {
  registerScreen("search", { back: () => { if (App.mm && App.mm.state !== "search") return true; cancelSearch(); return false; } });
  $("srCancel").onclick = goBack;
  onTap($("warmCancel"), leaveWarmup);
}
