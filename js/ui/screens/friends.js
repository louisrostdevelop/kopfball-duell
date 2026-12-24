// Freunde in der Oberfläche: Liste auf „Mit Freunden“, Zeile in Lobby und Ergebnis, Einladung über jedem Bildschirm
import { S } from "../../app/profile.js";
import { App } from "../../app/state.js";
import { acceptInvite, askByName, askFriend, dropFriend, F, friendLink, friendOf, friendsOn, invite, isEntering, laterInvite, mate, nameOf, onFriends, peekLink, readyLink, shownInvite, syncFriends, useLink } from "../../app/friends.js";
import { onSyncStatus, syncStatus } from "../../app/account.js";
import { withOnline } from "../../app/online-gate.js";
import { charById } from "../../content/config.js";
import { audio as A, input as I, net as Net, platform } from "../../app/services.js";
import { avatarCanvas } from "../render/art.js";
import { $, $$, closeModal, emptyState, esc, modal, shareOrCopy, svg, toast } from "../dom.js";
import { registerScreen, showScreen } from "../nav.js";
import { confirmWaiting, loadingHtml, onConfirm } from "../captcha.js";
import { t } from "../../content/i18n.js";

const RANK = { on: 0, game: 1, today: 2, week: 3, old: 4 };
const stText = x => (x.st ? t("fr.st." + x.st) : "");
const score = r => (r && r.w + r.l + r.d ? `${r.w} : ${r.l}` : "");
const face = (el, head, px) => { el.textContent = ""; el.append(avatarCanvas(charById(head || "kalle").id, px, { fill: true })); };

// ---------- Liste ----------
function rows() {
  const wants = F.in.map(x => ({ ...x, kind: "in", sub: t("fr.wantsShort") }));
  const list = [...F.friends].sort((a, b) => (RANK[a.st] ?? 5) - (RANK[b.st] ?? 5) || nameOf(a).localeCompare(nameOf(b)))
    .map(x => ({ ...x, kind: "friend", inv: F.inv.some(i => i.id === x.id), sub: F.stale ? "" : stText(x) }));
  return [...wants, ...list, ...F.asked.map(x => ({ ...x, kind: "asked", st: null, sub: t("fr.askedLong") }))];
}
function row(x) {
  const li = document.createElement("li"), name = nameOf(x), rec = score(x.rec), away = x.kind === "friend" && !["on", "game", undefined, null].includes(x.st);
  li.className = "frow"; li.dataset.kind = x.kind; li.dataset.st = F.stale ? "" : x.st || ""; li.dataset.id = x.id;
  li.innerHTML = `<button class="fr-who" data-act="open"><span class="fr-av"></span><span class="fr-txt"><b>${esc(name)}</b><small>${esc(x.sub)}</small></span>${rec ? `<span class="fr-rec" aria-label="${esc(t("fr.record", { a: x.rec.w, b: x.rec.l }))}">${rec}</span>` : ""}</button>` +
    (x.kind === "in" ? `<button class="btn small green" data-act="yes" aria-label="${esc(t("fr.confirm", { name }))}">${t("fr.accept")}</button><button class="btn small ghost" data-act="no" aria-label="${esc(t("fr.declineName", { name }))}">${svg("i-close")}</button>`
      : x.kind === "friend" ? `<button class="btn small ${away || F.stale ? "ghost" : "green"}" data-act="invite" aria-label="${esc(t(x.inv ? "fr.acceptName" : "fr.inviteName", { name }))}">${t(x.inv ? "fr.accept" : "fr.invite")}</button>` : "");
  const av = li.querySelector(".fr-av");
  if (x.kind === "asked") av.innerHTML = svg("i-clock"); else face(av, x.head, 44);
  const on = (act, fn) => { const b = li.querySelector(`[data-act=${act}]`); if (b) b.onclick = () => { A.sfx("click"); fn(b); }; };
  const busy = fn => async b => { b.disabled = true; await fn(); b.disabled = false; };
  on("open", () => friendModal(x));
  on("yes", busy(() => askFriend(x.id, x.name)));
  on("no", busy(() => dropFriend(x.id, "decline")));
  on("invite", () => invite(x.id));
  return li;
}
let drawn = "";
function friendsList() {
  const box = $("frPanel"), grid = $("onlineGrid");
  box.hidden = !friendsOn(); grid.classList.toggle("withfriends", !box.hidden);
  if (box.hidden) return;
  const confirm = !F.loaded && confirmWaiting(), stale = !confirm && (F.stale || (!F.loaded && syncStatus() === "offline"));
  const all = F.loaded ? rows() : [], empty = F.loaded && !all.length;
  grid.classList.toggle("nofriends", empty);
  $("frStale").hidden = !stale; if (stale) $("frStale").textContent = t(F.loaded ? "fr.stale" : "fr.offline");
  const key = JSON.stringify([F.loaded, stale, confirm, all, t("fr.title")]);
  if (key !== drawn) {
    // Fokus behalten: die Liste baut sich beim Abfragen neu auf
    const a = document.activeElement, at = $("frList").contains(a) ? [a.closest("li").dataset.id, a.dataset.act] : null, top = $("frList").scrollTop;
    drawn = key;
    $("frList").replaceChildren(...all.map(row));
    if (empty) $("frList").innerHTML = `<li class="frempty">${emptyState("i-users", t("fr.empty"))}</li>`;
    else if (!F.loaded && !stale) $("frList").innerHTML = `<li class="frempty hint">${loadingHtml()}</li>`;
    $("frList").scrollTop = top;
    if (at) { const li = $$("#frList li").find(x => x.dataset.id === at[0]), b = li && (li.querySelector(`[data-act=${at[1]}]`) || li.querySelector("button")); if (b) b.focus({ preventScroll: true }); }
  }
  $("frOwn").hidden = !!S.name || !F.me || empty;
  if (F.me) $("frOwn").querySelector("span").textContent = t("fr.ownName", { name: nameOf({ id: F.me.id }) });
  $("frBlocked").hidden = !F.blocked.length; $("frBlocked").textContent = t("fr.blockedN", { n: F.blocked.length });
}

// ---------- Ein Freund: Bilanz, letzte Spiele, entfernen, blockieren ----------
/** Knopf, der beim ersten Tippen nachfragt */
function sure(b, question, fn) {
  let armed = false;
  b.onclick = async () => { A.sfx("click"); if (!armed) { armed = true; b.textContent = question; return; } b.disabled = true; if (await fn()) closeModal(); else b.disabled = false; };
}
function friendModal(x) {
  const name = nameOf(x), r = x.rec, can = x.kind === "friend", drop = can ? "remove" : x.kind === "asked" ? "remove" : "decline";
  const body = (x.kind === "asked" ? `<p>${t("fr.askedLong")}</p>` : `<div class="fr-big"></div>`) +
    (can ? (r ? `<div class="fr-score"><small>${t("ui.you")}</small><b>${r.w} : ${r.l}</b><small>${esc(name)}</small></div>${r.d ? `<p class="hint">${t("fr.draws", { n: r.d })}</p>` : ""}<div class="fr-last"><small>${t("fr.last")}</small>${r.last.map(([a, b]) => `<i data-r="${a > b ? "w" : a < b ? "l" : "d"}">${Number(a)}:${Number(b)}</i>`).join("")}</div>`
      : `<p class="hint">${t("fr.recordNew")}</p>`) : x.kind === "in" ? `<p>${esc(t("fr.wants", { name }))}</p>` : "") +
    `<div class="row fr-acts"><button class="btn small ghost" data-act="drop">${t(x.kind === "asked" ? "fr.withdraw" : x.kind === "in" ? "fr.decline" : "fr.remove")}</button>${x.kind === "asked" ? "" : `<button class="btn small ghost danger" data-act="block">${t("fr.block")}</button>`}</div>`;
  modal({ title: name, body, cls: "frmodal", ribbon: "blue", btn: x.kind === "friend" ? t(x.inv ? "fr.accept" : "fr.invite") : x.kind === "in" ? t("fr.accept") : t("ui.back"), cancel: x.kind === "asked" ? "" : t("ui.back"),
    onOk: () => { if (x.kind === "friend") { if (friendOf(x.id)) invite(x.id); } else if (x.kind === "in") askFriend(x.id, x.name); },
    onShow: c => {
      const big = c.querySelector(".fr-big"); if (big) big.append(avatarCanvas(charById(x.head || "kalle").id, 96, { mood: "happy" }));
      const d = c.querySelector("[data-act=drop]"), b = c.querySelector("[data-act=block]");
      if (can) sure(d, t("fr.sureRemove"), () => dropFriend(x.id, drop)); else d.onclick = () => { A.sfx("click"); closeModal(); dropFriend(x.id, drop); };
      if (b) sure(b, t("fr.sureBlock"), () => dropFriend(x.id, "block"));
    } });
}
function blockedModal() {
  modal({ title: t("fr.blocked"), ribbon: "blue", cls: "frmodal", btn: t("ui.back"), body: `<ul class="frlist">${F.blocked.map(x => `<li class="frow"><span class="fr-who"><b>${esc(nameOf(x))}</b></span><button class="btn small ghost" data-id="${esc(x.id)}">${t("fr.unblock")}</button></li>`).join("")}</ul>`,
    onShow: c => $$("[data-id]", c).forEach(b => { b.onclick = async () => { A.sfx("click"); b.disabled = true; if (await dropFriend(b.dataset.id, "unblock")) { b.closest("li").remove(); if (!c.querySelector("[data-id]")) closeModal(); } else b.disabled = false; }; }) });
}

// ---------- Lobby und Ergebnis: merken, bestätigen, Bilanz ----------
function slot(el, m) {
  const key = m ? [m.id, m.rel, m.name, score(m.rec)].join("|") : "";
  el.hidden = !m;
  if (el.dataset.key === key) return;
  const had = el.contains(document.activeElement);
  el.dataset.key = key; el.textContent = "";
  if (!m) return;
  if (m.rel === "friend" || m.rel === "asked") {
    const p = document.createElement("p"), rec = score(m.rec);
    p.className = "fr-line"; p.setAttribute("role", "status");
    p.innerHTML = m.rel === "asked" ? svg("i-clock") + `<span>${esc(t("fr.askedName", { name: m.name }))}</span>`
      : rec ? `<span>${t("fr.recordWith", { name: esc(m.name) })}</span><b>${rec}</b>` : svg("i-check") + `<span>${esc(t("fr.areFriends", { name: m.name }))}</span>`;
    el.append(p); return;
  }
  const b = document.createElement("button");
  b.className = "btn small " + (m.rel === "in" ? "green wants" : "purple");
  b.innerHTML = svg(m.rel === "in" ? "i-check" : "i-plus") + `<span>${esc(m.rel === "in" ? t("fr.confirm", { name: m.name }) : t("fr.mark"))}</span>`;
  b.onclick = async () => { A.sfx("click"); b.disabled = true; if (!(await askFriend(m.id, m.name))) b.disabled = false; };
  el.append(b);
  if (had) b.focus({ preventScroll: true });
}
export function endFriends() { slot($("endFriend"), App.screen === "end" && (App.mode === "host" || App.mode === "guest") ? mate() : null); }

const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
/** Text zum Stand der eigenen Einladung */
function inviteText(o) {
  const name = nameOf(o);
  if (o.st === "later") return t("fr.inviteLater", { name });
  if (o.st === "gone") return t("fr.inviteGone", { name });
  if (o.st === "accepted") return t("fr.inviteComing", { name });
  if (o.st === "failed") return t(o.why || "fr.inviteFailed");
  if (o.st === "sending") return t("fr.inviteSending", { name });
  return ["today", "week", "old"].includes(o.fst) ? t("fr.inviteAway", { name }) : t(o.fst === "game" ? "fr.inviteGame" : "fr.inviteWait", { name, t: mmss(o.until - Date.now()) });
}
let lobbyInv = "";
/** Lobby: Freund-Zeile, solange jemand da ist; davor der Stand der Einladung */
export function lobbyFriends(fresh = false) {
  if (fresh) lobbyInv = "";   // lobbyUI hat die Köpfe neu gezeichnet
  const el = $("lobbyFriend"), o = F.out;
  if (App.opp || !o || (Net.role() !== "host" && o.st !== "sending")) { if (el.dataset.key === "invite") delete el.dataset.key; lobbyInv = ""; $("vsAv1").classList.remove("invited"); slot(el, App.opp ? mate() : null); return; }
  $("lobbyNote").textContent = inviteText(o);
  const again = ["later", "gone", "failed"].includes(o.st), key = o.id + again;
  if (o.st !== "sending") $("vsName1").textContent = nameOf(o);
  if (key === lobbyInv) return;
  lobbyInv = key; el.dataset.key = "invite"; el.textContent = ""; el.hidden = !again;
  const av = $("vsAv1"); av.innerHTML = ""; av.append(avatarCanvas(charById(o.head || "kalle").id, 110, { dir: -1 })); av.classList.add("invited");
  if (again) {
    const b = document.createElement("button"); b.className = "btn small green"; b.innerHTML = svg("i-swap") + `<span>${t("fr.again")}</span>`;
    b.onclick = () => { A.sfx("click"); invite(o.id); };
    el.append(b);
  }
}

// ---------- Einladung ----------
let barFor = "";
function inviteBar() {
  const x = shownInvite(), bar = $("inviteBar"), open = !!x && $("chestOpen").hidden;
  if (bar.hidden === open) bar.hidden = !open;
  document.body.classList.toggle("invited", open);
  if (!open) { barFor = ""; return; }
  $("ivYes").disabled = isEntering();
  if (barFor === x.id) return;
  barFor = x.id;
  face($("ivAv"), x.head, 44); $("ivTxt").textContent = t("fr.invites", { name: nameOf(x) });
  $("ivYes").onclick = () => { A.sfx("click"); acceptInvite(x.id); };
  $("ivNo").onclick = () => { A.sfx("click"); laterInvite(x.id); };
  if (I.usedPad && App.screen) $("ivYes").focus({ preventScroll: true });
}

/** Seite mit Freundes-Link geöffnet: zeigen, von wem er ist, und fragen */
export const friendLinkModal = link => withOnline(() => askLink(link), { onError: () => toast(t("fr.offline"), "i-close"), reload: () => { location.search = "?friend=" + encodeURIComponent(link); } });
async function askLink(link) {
  let r;
  try { r = await peekLink(link); }
  catch (e) { if (e && e.status !== 404) toast(t(e.code === "link_expired" ? "fr.linkBad" : e.status ? "err.tryAgain" : "fr.offline"), "i-close"); return; }
  if (r.status === "own") { toast(t("fr.linkOwn"), "i-share"); return; }
  if (App.mode !== "demo" || App.screen === null) { App.linkLater = () => friendLinkModal(link); return; }   // inzwischen im Spiel: im Menü fragen
  const name = nameOf(r.friend);
  if (r.status === "accepted") { toast(t("fr.areFriends", { name }), "i-users", true); return; }
  modal({ title: t("fr.linkTitle"), sticky: true, cls: "frmodal", ribbon: "blue", body: `<div class="fr-big"></div><p>${esc(t("fr.linkAsk", { name }))}</p><p class="hint">${t("fr.linkWhat")}</p>`, btn: t("fr.linkYes"), cancel: t("fr.linkNo"),
    onShow: c => c.querySelector(".fr-big").append(avatarCanvas(charById(r.friend.head || "kalle").id, 110, { mood: "happy" })),
    onOk: async () => {
      try { await useLink(link); toast(t("fr.nowFriends", { name }), "i-users", true); A.sfx("coin"); App.stack = ["home"]; showScreen("online"); }
      catch (e) { toast(t(e && e.code === "link_expired" ? "fr.linkBad" : e && e.code === "too_many_friends" ? "err.friend.too_many_friends" : "err.tryAgain"), "i-close"); }
    } });
}

function say(text, err) { const m = $("frMsg"); m.hidden = !text; m.textContent = text; m.classList.toggle("err", !!err); }

export function initFriendsUI() {
  registerScreen("online", { show: () => {
    $$("#toasts .fr-wants").forEach(x => x.remove());   // die Anfrage steht in der Liste, der Hinweis läge auf „Annehmen“
    say(""); friendsList(); syncFriends(true);
  } });
  onFriends(() => {
    if (App.screen === "online") friendsList();
    if (App.screen === "lobby") lobbyFriends();
    if (App.screen === "end") endFriends();
    inviteBar();
  });
  onSyncStatus(() => { if (App.screen === "online") friendsList(); });
  onConfirm(() => { if (App.screen === "online") friendsList(); });
  $("frAdd").onsubmit = async e => {
    e.preventDefault();
    const inp = $("frName"), name = inp.value.trim(), b = e.submitter || $("frAdd").querySelector("[type=submit]");
    if (!name) { inp.focus(); return; }
    A.sfx("click");
    await withOnline(async () => {
      b.disabled = true;
      const err = await askByName(name);
      b.disabled = false; say(err || t("fr.sent", { name }), err); if (!err) inp.value = "";
    }, { onError: () => say(t("fr.offline"), true) });
  };
  // Beim zweiten Tippen ist der Link schon da (Safari öffnet das Teilen-Menü nur kurz nach dem Tippen)
  $("frLink").onclick = () => { A.sfx("click"); withOnline(shareLink, { onError: () => say(t("fr.offline"), true) }); };
  const shareLink = async () => {
    const b = $("frLink");
    let link = readyLink();
    if (!link) {
      b.disabled = true;
      try { link = await friendLink(platform.publicUrl()); } catch (_) { say(t("fr.offline"), true); return; } finally { b.disabled = false; }
    }
    shareOrCopy({ title: "Headstars", text: t("fr.linkText", { link }) });   // i18n-ok: Marke
  };
  $("frOwn").querySelector("button").onclick = () => { A.sfx("click"); showScreen("profile"); };
  $("frBlocked").onclick = () => { A.sfx("click"); blockedModal(); };
}
