// Ausrüstung: Schuhe, Bälle, Torexplosion, Titel, Rahmen, 4 Emote-Plätze. Besessenes antippen = tragen, Fehlendes mit Splittern herstellen.
// Die Auswahl der Torexplosion je Kopf steht in locker-fx.js.
import { COSMETICS, cosById, COS_PRICE, FRAMES, MASTERY, MASTERY_ITEMS, masteryReward, SHARDS } from "../../content/cosmetics.js";
import { BALLS, charById, RARITY } from "../../content/config.js";
import { headStat, owns, S, shopLevel } from "../../app/profile.js";
import { buyCos, cosOfferNow, craft, onSync } from "../../app/account.js";
import { App } from "../../app/state.js";
import { emoteSlots, equip, isEquipped } from "../../app/cosmetics.js";
import { avatarCanvas } from "../render/art.js";
import { cosIcon } from "./chests.js";
import { fxCards, fxPicked, fxPreview, fxScope, fxShow, pickFx, startFx } from "./locker-fx.js";
import { selCtx } from "./select.js";
import { askItem, ballCanvas, isPicked, lockedWhy, pickItem } from "./shop.js";
import { $, $$, emptyState, esc, toast } from "../dom.js";
import { askCost } from "../modals.js";
import { refreshTop } from "./home.js";
import { registerScreen, showScreen } from "../nav.js";
import { audio as A } from "../../app/services.js";
import { num, t } from "../../content/i18n.js";

const TABS = [["shoes", ["shoes"]], ["balls", []], ["goalfx", ["goalfx"]], ["emotes", ["emote", "emoji"]], ["title", ["title"]], ["frame", ["frame"]]];
let tab = "shoes", slot = 0, busy = false;
let hint = null;   // letzter Hinweis zu Gesperrtem: der nächste ersetzt ihn, gestapelt deckten sie quer Bühne und Namen zu
let tapped = null;   // in der Kopf-Auswahl angetippter Kopf: mit ihm geht die Ausrüstung auf

function slotLabel(e) {
  return cosById(e) ? cosIcon(e, 34) : Object.assign(document.createElement("span"), { className: "stdemo", textContent: e });
}

const COIN = '<span class="coin"></span>', SHARD = '<svg class="ic"><use href="#i-shard"/></svg>';
/** Münzpreis im Shop: Schuhe gibt es dort immer, anderes nur im Wochenangebot. null = gerade nicht zu kaufen */
const coinPrice = c => (c.kind === "shoes" || cosOfferNow().includes(c.id) ? COS_PRICE[c.rarity].coins : null);
/** Was ein fehlender Gegenstand kostet: Münzen (Shop) und Splitter (herstellen) */
function price(c) {
  const coins = coinPrice(c), need = shopLevel("cos", c.id);
  return `<em class="craft">${coins ? `<span>${COIN}${coins}</span>` : ""}<span>${SHARD}${SHARDS.craft[c.rarity]}</span></em>` + (coins && S.level < need ? `<small class="lcl">${COIN}${t("shop.fromLevel", { n: need })}</small>` : "");
}

/** Fehlenden Gegenstand holen: erst fragen, dann ausgeben */
function askGet(c) {
  const shards = SHARDS.craft[c.rarity], offer = coinPrice(c), need = shopLevel("cos", c.id), coins = S.level >= need ? offer : null;
  const canBuy = coins && S.coins >= coins, canCraft = (S.shards || 0) >= shards;
  if (!canBuy && !canCraft && c.kind === "goalfx") fxShow(c.id);   // sonst zeigt sie die Rückfrage
  if (!canBuy && !canCraft) { hint?.remove(); hint = toast(coins ? t("locker.needBoth", { coins, shards }) : offer ? t("locker.needLevel", { n: need, shards }) : t("locker.needShards", { n: shards }), "i-lock"); return; }
  const get = async (fn, done, failed) => {
    if (busy) return;   // zweiter Tipp während der Anfrage: sonst „hat nicht geklappt“, obwohl es geklappt hat
    busy = true;
    try { if (!(await fn(c.id))) throw new Error("locker"); A.sfx("levelup"); toast(t(done, { name: c.name }), "i-star", true); if (c.kind === "goalfx") pickFx(c.id); else if (!isEquipped(c.id)) equip(c.id, slot); refreshTop(); render(); }
    catch (e) { toast(t(e && e.code === "offline" ? "sync.buyOffline" : failed), "i-lock"); }
    finally { busy = false; }
  };
  const buyIt = { text: `${t("locker.buy")} · ${COIN}${coins}`, go: () => get(buyCos, "shop.bought", "shop.buyFailed") }, craftIt = { text: `${t("locker.make")} · ${SHARD}${shards}`, go: () => get(craft, "locker.crafted", "locker.craftFailed") };
  const first = canBuy ? buyIt : craftIt, second = canBuy && canCraft ? craftIt : null;
  askCost({ title: c.name, have: `${COIN}${num(S.coins)} &nbsp; ${SHARD}${num(S.shards || 0)}`, first, second, preview: () => (c.kind === "goalfx" ? fxPreview(c.id) : cosIcon(c.id, 84)) });
}

/** Noch kein Titel oder Rahmen: wie man den ersten bekommt, mit Stand für den gewählten Kopf */
function firstOne(grid, kind) {
  const i = MASTERY.findIndex(m => m.item.startsWith(kind)), m = MASTERY[i], name = charById(S.char).name, prog = Math.min(headStat(S.char)[m.stat] || 0, m.n);
  grid.innerHTML = `<div class="lockerfirst">${emptyState(kind === "title" ? "i-star" : "i-user", kind === "title" ? t("locker.firstTitle", { item: cosById(masteryReward(S.char, i + 1)).name }) : t("locker.firstFrame"))}
    <div class="task"><div class="tk-main"><b>${t("mastery.need." + m.stat, { name })}</b><div class="tk-prog"><div class="prog"><i style="width:${prog / m.n * 100}%"></i></div><small>${prog}/${m.n}</small></div></div></div></div>`;
}

/** Karte im Raster. foot: Zeile darunter (Zustand oder Preis), go: Tipp darauf */
function card(grid, { id, rarity, name, own, on, pic, foot }, go) {
  const d = document.createElement("button"); d.className = `lcard r-${rarity}` + (own ? "" : " locked") + (on ? " on" : ""); d.dataset.id = id;
  const box = document.createElement("span"); box.className = "lprev"; box.append(pic);
  if (!own) box.insertAdjacentHTML("beforeend", `<svg class="lk"><use href="#i-lock"/></svg>`);
  d.append(box); d.insertAdjacentHTML("beforeend", `<b>${esc(name)}</b><small>${RARITY[rarity]}</small>${foot}`);
  d.onclick = () => { A.sfx("click"); go(); };
  grid.append(d);
}

/** Bälle: gewählt und gekauft wird wie im Shop */
function ballCards(grid) {
  for (const b of BALLS) {
    const own = owns("balls", b.id), on = isPicked("balls", b.id), why = own ? "" : lockedWhy("balls", b);
    const foot = own ? `<em>${t(on ? "shop.selected" : "ui.select")}</em>` : `<em class="craft"><span>${COIN}${b.price}</span></em>` + (why ? `<small class="lcl">${why}</small>` : "");
    card(grid, { id: "ball:" + b.id, rarity: b.rarity, name: b.name, own, on, pic: ballCanvas(b.id, 60), foot }, () => {
      if (own) { pickItem("balls", b.id); render(); } else if (why || S.coins < b.price) toast(why || t("setup.needCoins", { n: b.price }), "i-lock"); else askItem("balls", b, render);
    });
  }
}

let ballsShown = "";
const ballState = () => [S.ball, S.level, ...[...S.balls].sort()].join();

/** Neu zeichnen; der Fokus bleibt auf demselben Reiter oder derselben Karte (Tastatur, Controller) */
function render() {
  const f = document.activeElement?.closest("#lockerTabs [data-tab], #lockerGrid [data-id]");
  draw();
  if (f) $$("#lockerTabs [data-tab], #lockerGrid [data-id]").find(e => (f.dataset.tab ? e.dataset.tab === f.dataset.tab : e.dataset.id === f.dataset.id))?.focus({ preventScroll: true });
}
function draw() {
  $("lockerShards").textContent = num(S.shards || 0);
  if (tab === "balls") $("lockerPreview").replaceChildren(ballCanvas(S.ball, 120)); else if (tab !== "goalfx") $("lockerPreview").replaceChildren(avatarCanvas(S.char, 120, { mood: "happy", frame: S.equip.frame, live: true }));
  const ti = tab === "balls" ? BALLS.find(b => isPicked("balls", b.id)) : cosById(S.equip.title); $("lockerTitle").textContent = ti ? ti.name : "";
  const tabs = $("lockerTabs"); tabs.innerHTML = "";
  for (const [id] of TABS) {
    const b = document.createElement("button"); b.className = id === tab ? "on" : ""; b.textContent = t(id === "balls" ? "html.shop.baelle" : "locker.tab." + id); b.dataset.tab = id;
    b.onclick = () => { A.sfx("click"); tab = id; render(); $("lockerGrid").scrollTop = 0; };
    tabs.append(b);
  }
  fxScope(tab === "goalfx", render);
  // Emote-Plätze
  const sl = $("lockerSlots"); sl.innerHTML = ""; sl.hidden = tab !== "emotes";
  emoteSlots().forEach((e, n) => {
    const b = document.createElement("button"); b.className = "eslot" + (n === slot ? " on" : ""); b.append(slotLabel(e));
    b.title = t("locker.slot", { n: n + 1 }); b.onclick = () => { A.sfx("click"); slot = n; render(); };
    sl.append(b);
  });
  const kinds = TABS.find(x => x[0] === tab)[1], grid = $("lockerGrid"); grid.innerHTML = "";
  ballsShown = ballState();
  if (tab === "balls") { $("lockerHint").textContent = ""; ballCards(grid); return; }
  // Aus Kisten: alle (Fehlendes herstellbar); aus der Meisterschaft: nur Besessenes
  const list = [...COSMETICS.filter(x => kinds.includes(x.kind)), ...[...MASTERY_ITEMS, ...FRAMES].filter(x => kinds.includes(x.kind) && S.cos.includes(x.id))];
  $("lockerHint").textContent = list.length && ["title", "frame"].includes(tab) ? t("locker.masteryHint") : "";
  if (!list.length) firstOne(grid, tab);
  if (tab === "goalfx") { fxCards(grid, render); list.sort((a, b) => S.cos.includes(b.id) - S.cos.includes(a.id)); }   // Eigenes zuerst
  for (const c of list) {
    const own = S.cos.includes(c.id), on = own && (c.kind === "goalfx" ? fxPicked(c.id) : isEquipped(c.id));
    const pic = c.kind === "title" ? Object.assign(document.createElement("span"), { className: "titletag", textContent: c.name })
      : c.kind === "frame" ? avatarCanvas(c.head || S.char, 64, { frame: c.id }) : cosIcon(c.id, 52);
    card(grid, { id: c.id, rarity: c.rarity, name: c.name, own, on, pic, foot: own ? `<em>${on ? t("locker.worn") : t("locker.wear")}</em>` : price(c) }, () => {
      if (!own) { askGet(c); return; }
      if (c.kind === "goalfx") pickFx(on ? null : c.id); else equip(c.id, slot);
      render();
    });
  }
}

/** Aus dem Shop: Emote auf den ersten Platz mit einem Standard-Gesicht legen, sonst auf den gewählten, und ihn zeigen;
 *  einen anderen Platz wählt man dort */
export function wearEmote(id) {
  const frei = emoteSlots().findIndex(e => !cosById(e)); if (frei >= 0) slot = frei;
  equip(id, slot); tab = "emotes"; showScreen("locker");
  const c = $$("#lockerGrid [data-id]").find(e => e.dataset.id === id); if (c) { c.scrollIntoView({ block: "center" }); c.focus({ preventScroll: true }); }
}

export function initLocker() {
  registerScreen("locker", { show: () => { startFx(tapped || S.char); tapped = null; render(); } });
  onSync(() => { if (App.screen === "locker" && tab === "balls" && ballsShown !== ballState()) render(); });   // z. B. Kauf vom Server abgelehnt
  $("btnSelLocker").onclick = () => { A.sfx("click"); tapped = owns("chars", selCtx.pick) ? selCtx.pick : null; showScreen("locker"); };
}
