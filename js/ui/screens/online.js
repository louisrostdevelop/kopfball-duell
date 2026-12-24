// Online-Seite und Lobby
import { ARENAS, charById, SUPERS } from "../../content/config.js";
import { myCos } from "../../app/cosmetics.js";
import { S, save } from "../../app/profile.js";
import { avatarCanvas } from "../render/art.js";
import { sendNetCfg, hostGame, tryJoin, hostStart } from "../../app/online.js";
import { headLevel } from "../../app/game.js";
import { withOnline } from "../../app/online-gate.js";
import { clearSession } from "../../app/session.js";
import { App } from "../../app/state.js";
import { $, $$, segReihe, shareOrCopy, copyText } from "../dom.js";
import { showScreen, registerScreen, goBack } from "../nav.js";
import { rulesSummary, rulesScreen } from "./rules.js";
import { arenaLock, obsChoices, obsPicked } from "./setup.js";
import { selectScreen } from "./select.js";
import { audio as A, auth, net as Net } from "../../app/services.js";
import { t } from "../../content/i18n.js";
import { lobbyFriends } from "./friends.js";
import { lobbyModi } from "./modi.js";

// Mit Freunden spielen: nur Raum erstellen oder per Code beitreten (Casual/Ranked starten direkt aus der Modus-Wahl)
export function openOnline() { netNote(""); showScreen("online"); }

/** „Mit Freunden“ angetippt: gleich zeigen (ein Raum per Code geht auch ohne Server), Zugang nebenbei prüfen */
export function openFriends() { openOnline(); if (!auth.user()) withOnline(() => {}, { onError: () => {} }); }

export function lobbyUI(role) {
  const host = role === "host";
  $("inviteBox").hidden = !host;
  $("btnLobbyStart").hidden = !host;
  $("btnLobbyStart").disabled = !App.opp;
  $("lobbyOpts").classList.toggle("locked", !host);
  $("scr-lobby").classList.toggle("full", host && !!App.opp);
  const me = { name: S.name ? S.name + " " + t("lobby.youTag") : t("ui.you"), ch: (!host && App.pick) || S.char, cos: myCos() };
  const left = host ? me : App.opp, right = host ? App.opp : me;
  const put = (n, p) => {
    const av = $("vsAv" + n); av.innerHTML = "";
    if (p) { av.append(avatarCanvas(p.ch, 110, { dir: n ? -1 : 1 })); $("vsName" + n).textContent = p.name; $("vsCh" + n).textContent = charById(p.ch).name + " · " + SUPERS[charById(p.ch).super].name; }
    else { av.innerHTML = '<span class="wait">?</span>'; $("vsName" + n).textContent = t("lobby.waiting"); $("vsCh" + n).textContent = ""; }
  };
  put(0, left); put(1, right);
  if (!host) $("lobbyNote").textContent = App.opp ? t("lobby.waitFor", { name: App.opp.name }) : t("lobby.connecting");
  else if (App.opp) $("lobbyNote").textContent = t("lobby.ready", { name: App.opp.name });
  const c = App.netCfg || { arena: S.arena, rules: {} };
  segReihe($("segLobbyArena"), ARENAS.map(a => ({ v: a.id, t: a.name, lock: host && arenaLock(a) })), c.arena, v => { App.netCfg.arena = v; sendNetCfg(); });
  segReihe($("segLobbyObs"), obsChoices(c.arena), obsPicked(c.arena, c.rules && c.rules.obs), v => { App.netCfg.rules = App.netCfg.rules || {}; if (v === "off") delete App.netCfg.rules.obs; else App.netCfg.rules.obs = v; sendNetCfg(); });
  $("lobbyRulesSum").textContent = rulesSummary(c.rules);
  lobbyModi(c, host);
  // Gast, noch nicht verbunden: was er jetzt einstellt, käme nie an
  const early = !host && !App.opp;
  $("btnLobbyHead").disabled = early; $$("button", $("lobbyOpts")).forEach(b => { b.disabled = early || (b.disabled && b.id !== "btnLobbyRules"); });
  lobbyFriends(true);
}

export function makeQR(link) {
  const box = $("qrBox"); box.innerHTML = "";
  if (!window.qrcode) return;
  try { const q = window.qrcode(0, "M"); q.addData(link); q.make(); const img = new Image(); img.src = q.createDataURL(5, 2); img.alt = t("lobby.qrAlt"); box.append(img); } catch (_) {}
}

export function netNote(text, err) { const n = $("netNote"); n.textContent = text || t("net.hint"); n.classList.toggle("err", !!err); }

const melde = id => Net.send({ t: "pick", ch: id, lv: headLevel(id), cos: myCos(id) });
/** Gast: Schon das Antippen gilt für den Anpfiff, denn der Gastgeber kann jederzeit starten. Gespeichert wird erst mit „Übernehmen“ */
const probiere = id => { if (Net.role() !== "guest") return ""; if (id !== (App.pick || S.char)) { App.pick = id; melde(id); } return id; };

/** Beitritt geklappt oder abgebrochen: Code und „Verbinde mit …“ gelten nicht mehr */
export function joinDone() { $("codeIn").value = ""; netNote(""); }

export function saveName(v) { v = String(v || "").trim().slice(0, 12); if (v) { S.name = v; save(); } }

// Knöpfe verdrahten und bei der Navigation anmelden (einmal beim Start)
export function initOnline() {
  registerScreen("lobby", {
    back: () => { Net.send({ t: "bye" }); Net.close(250); App.pick = null; clearSession(); joinDone(); showScreen("online", true); App.stack = ["home"]; return true; },   // bewusst raus: die andere Seite wartet nicht, kein Zurückverbinden
    resume: () => lobbyUI(Net.role() === "host" ? "host" : "guest"),
  });
  $("btnHost").onclick = () => { A.sfx("click"); hostGame(); };
  $("btnJoin").onclick = () => { A.sfx("click"); tryJoin(); };
  $("codeIn").addEventListener("keydown", e => { if (e.key === "Enter") tryJoin(); });
  $("btnLobbyLeave").onclick = goBack;
  $("btnLobbyStart").onclick = () => { A.sfx("click"); hostStart(); };
  $("btnLobbyRules").onclick = () => { A.sfx("click"); App.netCfg.rules = App.netCfg.rules || {}; rulesScreen(App.netCfg.rules, () => { S.rules = { ...App.netCfg.rules }; save(); sendNetCfg(); }); };
  $("btnLobbyHead").onclick = () => { A.sfx("click"); selectScreen({ title: t("lobby.changeHead"), okText: t(Net.role() === "guest" ? "ui.done" : "ui.apply"), cur: App.pick, gilt: App.pick, onPick: probiere, onBack: () => { App.pick = null; melde(S.char); }, onDone: id => { S.char = id; save(); goBack(); } }); };
  $("btnShare").onclick = () => { A.sfx("click"); const link = $("lobbyLink").textContent; if (link) shareOrCopy({ title: "Headstars", text: t("lobby.shareText", { link }) }); };   // i18n-ok: Marke
  $("btnCopyLink").onclick = () => { A.sfx("click"); const link = $("lobbyLink").textContent; if (link) copyText(link); };
  // Raumcode antippen: kopiert ihn (zum Weitersagen oder Eintippen auf einem anderen Gerät)
  $("lobbyCode").onclick = () => { const c = $("lobbyCode").textContent.trim(); if (/^[A-Za-z0-9]{4}$/.test(c)) { A.sfx("click"); copyText(c); } };
}
