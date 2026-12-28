// Startseite mit Bühne (jonglierender Kopf), Tageskarten und Kopfzeile
import { charById, CHARS, DIFFS, MODES, PAYMENTS, RARITY, rarityOf, SUPERS } from "../../content/config.js";
import { cosById } from "../../content/cosmetics.js";
import { today } from "../../core/economy.js";
import { onSync, onSyncStatus, online as serverOn, passView, retryState, syncStatus } from "../../app/account.js";
import { reducedMotion } from "../motion.js";
import { matchLen } from "../../core/physics.js";
import { deal, owns, S, save, tasks, xpFor } from "../../app/profile.js";
import { avatarCanvas } from "../render/art.js";
import { juggleStage } from "../stage-juggle.js";
import { dailyChallenge, startMode } from "../../app/modes.js";
import { App } from "../../app/state.js";
import { giveConsent } from "../../app/consent.js";
import { $, $$, esc, nextModals, RCOL, svg, toast } from "../dom.js";
import { goBack, registerScreen, showScreen } from "../nav.js";
import { selectScreen } from "./select.js";
import { audio as A, auth, has, platform, server } from "../../app/services.js";
import { dailyBriefing } from "./run.js";
import { setShopTab } from "./shop.js";
import { availableModes, modeInfo } from "./modes.js";
import { accountState } from "./profile.js";
import { friendsOn, onFriends, openCount } from "../../app/friends.js";
import { openFriends } from "./online.js";
import { t as tx } from "../../content/i18n.js";
import { askedKey, canInstall, installAsk } from "../install.js";
import { canFullscreen } from "../../app/game.js";
import { askPin } from "./move.js";
import { firstDue } from "../../app/first.js";
import { confirmWaiting, onConfirm } from "../captcha.js";

export let showcaseT = 0;
/** Jonglieren auf der Bühne (Antippen = Kopfball) */
export const showcase = juggleStage();

const curMode = () => availableModes().find(x => x.id === S.mode) || MODES.find(x => x.id === "quick");
/** Eine Angabe zum gewählten Modus (auch nach neuem Server-Stand: Cup-Bonus, Wertung) */
function modeLine(m = curMode()) {
  const dc = m.id === "daily" && dailyChallenge();
  $("mcSub").textContent = dc ? (dc.done ? tx("mode.daily.done") : tx("home.dailyToday", { name: charById(dc.opp).name, rules: dc.presetName })) : modeInfo(m).info || m.desc;
}

/**
 * Einmal nach ein paar Spielen fragen, ob man die App installieren will (nie über einem anderen Fenster). Kommt sofort mit dem
 * Menü: später läge die Frage unter dem Finger, der gerade etwas anderes antippt. Nicht beim Laden der Seite, da kommt
 * vielleicht noch ein Online-Spiel zurück. Auf dem iPhone gibt es im Browser kein Vollbild: dort schon nach dem ersten Spiel
 */
const free = () => $("modal").hidden && $("chestOpen").hidden && App.screen === "home" && App.mode === "demo";
function askInstall() {
  const askAfter = canFullscreen() ? 3 : 1;
  if (!$("loading").classList.contains("done") || !canInstall() || S[askedKey()] || !((S.stats && S.stats.games) >= askAfter)) return;
  setTimeout(() => {   // nach nextModals: wartende Dialoge gehen vor
    if (!free()) return;
    S[askedKey()] = true; save(); installAsk();
  }, 0);
}

export function homeScreen() {
  refreshTop();
  // Plattform mit Zustimmung: der Klick gilt auch für die Daten, auf der Webseite nur für die Nutzungsbedingungen
  if (platform.consentBeforeData !== false) $("playLegal").textContent = tx("legal.agreePlay", { btn: tx("html.home.spielen") });
  const c = charById(S.char), rar = rarityOf(c);
  $("stName").textContent = c.name; $("stSuper").textContent = SUPERS[c.super].name;
  const rb = $("stRarity"); rb.textContent = RARITY[rar]; rb.style.setProperty("--rc", RCOL[rar]); rb.parentElement.style.setProperty("--rc", RCOL[rar]);
  const m = curMode();
  // Modus-Karte: Online/Offline, Name, dieselbe eine Angabe wie auf der Kachel
  $("mcTitle").textContent = m.name;
  $("mcSide").innerHTML = svg(m.side === "on" ? "i-globe" : "i-play") + `<span>${tx("modes.side." + m.side)}</span>`;
  modeLine(m);
  $("mcIcon").innerHTML = svg(m.icon);
  $("mcIcon").style.background = `linear-gradient(${m.c1}, ${m.c2})`;
  const pf = $("pfAv"), rahmen = cosById(S.equip.frame) ? S.equip.frame : null; pf.classList.toggle("framed", !!rahmen); pf.replaceChildren(avatarCanvas(S.char, rahmen ? 72 : 50, { fill: true, frame: rahmen }));
  $("pfName").textContent = S.name || tx("ui.player");
  $("pfGuest").hidden = accountState().kind !== "guest" && accountState().kind !== "pending";   // Gast mit Server: sichtbar, dass der Spielstand nicht gesichert ist
  // Tages-Challenge
  const ch = dailyChallenge();
  $("hsDaily").classList.toggle("done", ch.done);
  $("hdOpp").textContent = charById(ch.opp).name;
  $("hdRules").textContent = ch.presetName + ", " + (matchLen(ch.rules).win ? tx("home.upTo", { n: matchLen(ch.rules).win }) : tx("career.secs", { n: 60 })) + " · " + DIFFS[ch.diff].name;
  $("hdRw").innerHTML = ch.done ? "✓ " + tx("home.done") : `<span class="coin"></span>+${ch.reward}`;
  const ha = $("hdAv"); ha.innerHTML = ""; ha.append(avatarCanvas(ch.opp, 60, { dir: -1, mood: "angry" }));
  // Aufgaben
  const tl = tasks();
  $("htCount").textContent = tl.filter(x => x.done).length + "/" + tl.length;
  $("htList").innerHTML = tl.map(t => `<span class="ht-row${t.done ? " done" : ""}"><span>${esc(t.text)}</span><span class="rw">${t.done ? "✓" : `<span class="coin"></span>${t.reward}`}</span><span class="pb"><i style="width:${Math.round(t.prog / t.n * 100)}%"></i></span></span>`).join("");
  fitTasks();
  // Nächster Kopf
  const next = CHARS.filter(x => !owns("chars", x.id)).sort((x, y) => x.price - y.price)[0];
  const nu = $("hsNext"); nu.hidden = !next;
  if (next) {
    const nr = rarityOf(next);
    $("nuName").textContent = next.name; $("nuNum").textContent = Math.min(S.coins, next.price) + "/" + next.price;
    $("nuFill").style.width = Math.min(100, Math.round(S.coins / next.price * 100)) + "%";
    const av = $("nuAv"); av.innerHTML = ""; av.style.setProperty("--rc", RCOL[nr]); av.append(avatarCanvas(next.id, 52));
    nu.classList.toggle("ready", S.coins >= next.price);
    nu.querySelector("small").textContent = tx(S.coins >= next.price ? "home.unlockNow" : "home.nextHead");
    nu.onclick = () => { A.sfx("click"); selectScreen({ title: tx("nav.heads"), cur: next.id, onDone: id => { S.char = id; save(); goBack(); } }); };
  }
}

// Karte „Heute“ nur zeigen, wenn sie unter die Tages-Challenge passt, notfalls flacher (hängt von Höhe, Sprache und
// Hinweistext ab)
function fitTasks() {
  const box = $("hsTasks").parentElement;
  const over = () => box.scrollHeight > box.clientHeight + 1;
  box.classList.remove("compact", "tight");
  if (over()) box.classList.add("compact");
  if (over()) { box.classList.remove("compact"); box.classList.add("tight"); }
}

const counting = new WeakMap();
function countTo(el, to, anim) {
  const from = Number(el.textContent) || 0;
  cancelAnimationFrame(counting.get(el) || 0);
  if (!anim || from === to || reducedMotion()) { el.textContent = to; return; }
  const t0 = performance.now();
  const step = now => {
    const k = Math.min(1, (now - t0) / 600);
    el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
    if (k < 1) counting.set(el, requestAnimationFrame(step));
  };
  counting.set(el, requestAnimationFrame(step));
}

let slowSync = 0;
function syncBadge(s = syncStatus()) {
  const el = $("pfSync");
  clearTimeout(slowSync);
  el.hidden = s !== "syncing" && s !== "offline";
  el.dataset.s = s;
  el.setAttribute("aria-label", tx(confirmWaiting() ? "confirm.human" : s === "offline" ? "sync.offline" : "sync.busy"));
  if (s === "syncing") slowSync = setTimeout(() => { if (syncStatus() === "syncing") syncBadge("offline"); }, 15000);
}

/** anim: Münzen und Juwelen zählen zum neuen Wert (nach einem Server-Abgleich) */
export function refreshTop(anim = false) {
  $$(".coinNum").forEach(e => countTo(e, S.coins, anim));
  $$(".gemNum").forEach(e => countTo(e, S.gems || 0, anim));
  $("homeGems").hidden = !serverOn();
  $("lvlNum").textContent = S.level;
  $("xpFill").style.width = Math.round(S.xp / xpFor(S.level) * 100) + "%";
  $("xpTxt").textContent = S.xp + "/" + xpFor(S.level);
  $("starNum").textContent = Object.keys(S.ach).length;
  friendsBtn();
  tasks();   // Tagesaufgaben für heute anlegen, falls neu
  // Zahl = was man wirklich abholen kann (Aufgaben werden automatisch gutgeschrieben, nur Pass-Stufen warten)
  const tb = $("taskBadge"); const pv = serverOn() && passView(); const n = pv ? pv.claimable : 0; tb.hidden = !n; tb.textContent = n;
  const cb = $("chestBadge"); cb.hidden = !S.chests.length; cb.textContent = S.chests.length;
  const dl = deal(); $("shopBadge").hidden = !(dl && S.coins >= dl.price && !owns(dl.kind, dl.id) && S.shopSeen !== today());
}

// Bühne hinter dem Kopf: weicher Schein in der Farbe der Seltenheit, klares Podest mit Lichtringen, wenige weiche Lichtpunkte
const RC = { basis: [63, 139, 255], selten: [47, 199, 96], episch: [166, 92, 255], legend: [255, 179, 0] };
const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function stageFx(x, w, cx, baseY, r, t) {
  const [cr, cg, cb] = RC[rarityOf(charById(S.char))] || RC.basis, col = a => `rgba(${cr},${cg},${cb},${a})`;
  const tint = (q, u) => `rgb(${Math.round(q[0] + (cr - q[0]) * u)},${Math.round(q[1] + (cg - q[1]) * u)},${Math.round(q[2] + (cb - q[2]) * u)})`;
  const headY = baseY - r * 1.02, pw = r * 1.55, ph = r * 0.3, depth = r * 0.26, TAU = Math.PI * 2;
  x.save();
  x.globalCompositeOperation = "lighter";
  // großer, weicher Schein hinter dem Kopf
  const pulse = 0.9 + 0.1 * Math.sin(t * 1.2), AR = Math.min(r * 2.1, w / 2 - 2), ag = x.createRadialGradient(cx, headY, r * 0.3, cx, headY, AR);
  ag.addColorStop(0, col(0.32 * pulse)); ag.addColorStop(0.5, col(0.1 * pulse)); ag.addColorStop(1, col(0));
  x.fillStyle = ag; x.beginPath(); x.arc(cx, headY, AR, 0, TAU); x.fill();
  // wenige große Lichtpunkte (Bokeh), steigen langsam
  for (let i = 0; i < 5; i++) {
    const u = (t * (0.035 + hash(i) * 0.03) + hash(i * 7)) % 1, px = cx + (hash(i * 3) - 0.5) * Math.min(r * 4, w - r * 0.6), py = baseY - u * r * 3.4;
    const z = r * (0.1 + hash(i * 5) * 0.16), al = Math.sin(u * Math.PI) * (0.16 + hash(i * 9) * 0.14);
    const bg = x.createRadialGradient(px, py, 0, px, py, z); bg.addColorStop(0, i % 3 ? col(al) : `rgba(255,255,255,${al})`); bg.addColorStop(0.7, i % 3 ? col(al * 0.6) : `rgba(255,255,255,${al * 0.6})`); bg.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = bg; x.beginPath(); x.arc(px, py, z, 0, TAU); x.fill();
  }
  // Lichtringe auf dem Boden, laufen langsam nach außen
  for (let k = 0; k < 2; k++) {
    const u = (t * 0.32 + k / 2) % 1, s = 1 + u * Math.min(0.75, Math.max(0, (w / 2 - 2) / pw - 1));
    x.beginPath(); x.ellipse(cx, baseY + depth, pw * s, ph * s, 0, 0, TAU);
    x.strokeStyle = col(0.5 * (1 - u)); x.lineWidth = Math.max(1.5, r * 0.025); x.stroke();
  }
  const fg = x.createRadialGradient(cx, baseY + depth, pw * 0.3, cx, baseY + depth, pw * 1.6);
  fg.addColorStop(0, col(0.35)); fg.addColorStop(1, col(0));
  x.fillStyle = fg; x.beginPath(); x.ellipse(cx, baseY + depth, pw * 1.6, ph * 1.7, 0, 0, TAU); x.fill();
  x.globalCompositeOperation = "source-over";
  // Podest: Seite
  const side = x.createLinearGradient(cx - pw, 0, cx + pw, 0);
  side.addColorStop(0, "#0a0f30"); side.addColorStop(0.4, tint([34, 48, 120], 0.25)); side.addColorStop(1, "#070b24");
  x.beginPath(); x.moveTo(cx - pw, baseY); x.lineTo(cx - pw, baseY + depth); x.ellipse(cx, baseY + depth, pw, ph, 0, Math.PI, 0, true); x.lineTo(cx + pw, baseY); x.closePath();
  x.fillStyle = side; x.fill(); x.lineWidth = 3; x.lineJoin = "round"; x.strokeStyle = "#15112e"; x.stroke();
  // feine Lichtkante unten an der Seite
  x.beginPath(); x.ellipse(cx, baseY + depth, pw - 1.5, ph - 1.5, 0, Math.PI * 0.12, Math.PI * 0.88);
  x.strokeStyle = col(0.75); x.lineWidth = 2; x.stroke();
  // Deckel: Farbe der Seltenheit, zur Mitte heller
  const top = x.createRadialGradient(cx, baseY - ph * 0.15, 2, cx, baseY, pw);
  top.addColorStop(0, tint([60, 80, 170], 0.55)); top.addColorStop(0.75, tint([30, 44, 120], 0.45)); top.addColorStop(1, tint([18, 26, 80], 0.35));
  x.beginPath(); x.ellipse(cx, baseY, pw, ph, 0, 0, TAU); x.fillStyle = top; x.fill();
  x.lineWidth = 3; x.strokeStyle = "#15112e"; x.stroke();
  // Innenring + heller Rand vorne
  x.beginPath(); x.ellipse(cx, baseY, pw * 0.82, ph * 0.74, 0, 0, TAU); x.strokeStyle = col(0.85); x.lineWidth = Math.max(1.5, r * 0.03); x.stroke();
  x.beginPath(); x.ellipse(cx, baseY, pw - 3, ph - 2.5, 0, Math.PI * 0.15, Math.PI * 0.85); x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 2; x.stroke();
  // Kontaktschatten unter dem Kopf
  const cs = x.createRadialGradient(cx, baseY, 0, cx, baseY, r * 0.9);
  cs.addColorStop(0, "rgba(4,8,30,.5)"); cs.addColorStop(1, "rgba(4,8,30,0)");
  x.fillStyle = cs; x.beginPath(); x.ellipse(cx, baseY, r * 0.9, ph * 0.6, 0, 0, TAU); x.fill();
  x.restore();
}

export function drawShowcase(dt) {
  const cv = $("showcase"); if (!cv || App.screen !== "home") return;
  const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  if (!reducedMotion()) showcaseT += dt;
  const t = showcaseT;
  // Platz unter dem Kopf für Namensschild freihalten
  const plate = document.querySelector("#scr-home .plate"), nu = $("hsNext");
  const reserve = (plate ? plate.offsetHeight : 90) + (nu && !nu.hidden && nu.offsetParent ? nu.offsetHeight + 12 : 0) + 24;
  const avail = h - reserve;
  const r = Math.max(30, Math.min(w * 0.2, avail * 0.27, 150));   // auf großen Bildschirmen nicht riesig
  const baseY = avail - r * 0.15; // Boden der Bühne
  const cx = w / 2;
  stageFx(x, w, cx, baseY, r, t);
  // Kopf mit Lichtkante in der Farbe der Seltenheit
  showcase.draw(x, dt, { cx, headY: baseY - r * 1.02, r, w, edge: 1.5, char: S.char, ball: S.ball, t, glow: RC[rarityOf(charById(S.char))] || RC.basis });
}

// Knopf zum Admin-Dashboard: nur Bequemlichkeit, den Zugriff prüft der Server bei jedem Abruf der Zahlen.
// Einmal je Konto fragen; Gäste nie (sind nie Admin), ohne Server gar nicht, und nur wo die Seiten der Webseite neben
// dem Spiel liegen (nicht in der Erweiterung). Scheitert die Frage (offline), beim
// nächsten Weg ins Menü nochmal.
let adminFor = null;
function checkAdmin(u = auth.user()) {
  const id = u && !u.guest ? u.id : null, b = $("btnAdmin");
  if (id === adminFor) return;
  adminFor = id; b.hidden = true;
  if (!id || !has("server") || typeof server.amAdmin !== "function" || platform.siteBase()) return;
  server.amAdmin().then(ok => { if (adminFor === id) b.hidden = ok !== true; }, () => { if (adminFor === id) adminFor = null; });
}

// Freunde nur, wenn der Server sie kennt. Der Knopf steht dann an der Stelle der Erfolge (die gibt es auch oben am Stern und im Profil)
function friendsBtn() {
  const n = openCount(), b = $("friendBadge");
  $("navFriends").hidden = !friendsOn(); $("navAch").hidden = friendsOn();
  b.hidden = !n; b.textContent = n;
  if (n) $("navFriends").setAttribute("aria-label", tx("fr.openCount", { n })); else $("navFriends").removeAttribute("aria-label");
}

/** Aufgeschobenes, sobald man wieder im Menü ist: erst der Freundes-Link, dann die Tagesbelohnung (zurückgeholtes Online-Spiel, erstes Spiel) */
export function laterAtHome() {
  if (App.linkLater && App.screen === "home" && App.mode === "demo" && !App.netWait) { const f = App.linkLater; App.linkLater = null; f(); }
  if (!App.dailyLater || App.screen !== "home" || App.mode !== "demo" || App.netWait || firstDue()) return;
  const f = App.dailyLater; App.dailyLater = null; f();
}

// Knöpfe verdrahten und bei der Navigation anmelden (einmal beim Start)
export function initHome() {
  checkAdmin();
  auth.onChange(u => checkAdmin(u));
  registerScreen("home", { show: () => {
    homeScreen();
    checkAdmin();
    laterAtHome(); nextModals(true); askInstall(); setTimeout(() => askPin(free), 0);
    // Meldungen, die nach dem letzten Spiel nicht mehr auf den Endbildschirm passten (Revanche sofort gestartet)
    if (App.afterMatch && App.afterMatch.length && App.mode === "demo") { const l = App.afterMatch; App.afterMatch = null; l.forEach((f, n) => setTimeout(f, 400 + n * 900)); }
  } });
  $("btnPlay").onclick = () => { if (!giveConsent()) startMode(S.mode); };
  new ResizeObserver(fitTasks).observe($("hsTasks").parentElement);
  $("modeCard").onclick = () => { A.sfx("click"); showScreen("modes"); };
  $("navHeads").onclick = () => { A.sfx("click"); selectScreen({ title: tx("nav.heads"), onDone: id => { S.char = id; save(); goBack(); } }); };
  $("showcase").addEventListener("pointerdown", showcase.tap);
  $("hsDaily").onclick = () => { A.sfx("click"); dailyBriefing(); };
  $("hsTasks").onclick = () => { A.sfx("click"); showScreen("tasks"); };
  $("navShop").onclick = () => { A.sfx("click"); showScreen("shop"); };
  $("navTasks").onclick = () => { A.sfx("click"); showScreen("tasks"); };
  onFriends(friendsBtn);
  $("navFriends").onclick = () => { A.sfx("click"); openFriends(); };
  $("navAch").onclick = () => { A.sfx("click"); showScreen("ach"); };
  $("navChests").onclick = () => { A.sfx("click"); showScreen("chests"); };
  $("homeStars").onclick = () => { A.sfx("click"); showScreen("ach"); };
  $("btnProfile").onclick = e => {
    if (e.target.closest("#pfSync") && $("pfSync").dataset.s === "offline") { toast(tx(confirmWaiting() ? "confirm.human" : "sync.offline"), confirmWaiting() ? "i-user" : "i-offline"); retryState(); return; }
    A.sfx("click"); showScreen("profile");
  };
  onSyncStatus(syncBadge); onConfirm(() => syncBadge());
  onSync(() => modeLine()); onSyncStatus(() => modeLine());
  syncBadge();
  $("btnSettings").onclick = () => { A.sfx("click"); showScreen("settings"); };
  $("homeCoins").onclick = () => { A.sfx("click"); showScreen("shop"); };
  if (!PAYMENTS) {   // Juwelen gibt es nicht zu kaufen: nur Anzeige, wie in der Kopfzeile im Shop
    const g = $("homeGems"); g.disabled = true; g.classList.add("static"); g.querySelector(".chip-plus").hidden = true;
    g.removeAttribute("aria-label"); delete g.dataset.i18nAttr;
  }
  $("homeGems").onclick = () => { A.sfx("click"); setShopTab("gems"); showScreen("shop"); };
}
