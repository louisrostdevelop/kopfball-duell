// Shop: Köpfe, Bälle, Schuhe, Arenen, Kosmetik-Wochenangebot, Angebot des Tages
import { ARENAS, BALLS, charById, CHARS, gemPrice, gemsInEuro, PAYMENTS, RARITY, rarityOf, SUPERS } from "../../content/config.js";
import { arenaInShop, buy, buyDeal, checkAch, deal, owns, S, save, seasonNow, shopLevel } from "../../app/profile.js";
import { COSMETICS, cosById, COS_PRICE } from "../../content/cosmetics.js";
import { cosIcon } from "./chests.js";
import { avatarCanvas, drawBall, einpassen, shoeShowcase } from "../render/art.js";
import { bild } from "../render/inhalt-bilder.js";
import { arenaThumb } from "../render/render.js";
import { $, $$, RCOL, svg, toast } from "../dom.js";
import { askCost, unlockModal } from "../modals.js";
import { openEmote } from "./locker.js";
import { fxPreview } from "./locker-fx.js";
import { refreshTop } from "./home.js";
import { audio as A } from "../../app/services.js";
import { registerScreen, showScreen } from "../nav.js";
import { equip as wear, isEquipped } from "../../app/cosmetics.js";
import { buyCos, buyWithGems, cosOfferNow, online as serverOn, retryState, shopProducts, startCheckout } from "../../app/account.js";
import { legalHref, money, num, t } from "../../content/i18n.js";
import { today } from "../../core/economy.js";

export let shopTab = "chars";

const COIN = '<span class="coin"></span>', GEM = '<span class="gem"></span>';
/** Vor jedem Kauf fragen, wie in der Ausrüstung. cur: "coins", "gems" oder ein Preis in Euro als Text */
function askBuy(name, preview, price, cur, go) {
  const have = cur === "coins" ? COIN + num(S.coins) : GEM + num(S.gems || 0), cost = cur === "coins" ? COIN + price : cur === "gems" ? GEM + price : cur;
  A.sfx("click"); askCost({ title: name, preview, have, first: { text: `${t("locker.buy")} · ${cost}`, go } });
}

const SEL = { chars: "char", balls: "ball", arenas: "arena" };
/** Kopf, Ball und Arena: gewählt? wählen, Bild, warum gerade nicht zu kaufen, kaufen (danach gleich gewählt). Auch für die Ausrüstung */
export const isPicked = (kind, id) => S[SEL[kind]] === id;
export function pickItem(kind, id) { S[SEL[kind]] = id; save(); }
export const itemPic = (kind, id) => (kind === "chars" ? avatarCanvas(id, 90) : kind === "balls" ? ballCanvas(id, 90) : arenaThumb(id, 170, 91));
export function lockedWhy(kind, it) {
  if (kind === "arenas" && !arenaInShop(it)) return seasonNow() === it.season ? t("shop.inPass") : t("shop.fromSeason", { n: it.season });
  const need = shopLevel(kind, it.id); return S.level < need ? t("shop.fromLevel", { n: need }) : "";
}
export function askItem(kind, it, done) {
  askBuy(it.name, () => itemPic(kind, it.id), it.price, "coins", () => {
    if (!buy(kind, it.id, it.price)) return;
    A.sfx("levelup"); pickItem(kind, it.id);
    if (kind === "chars") unlockModal(it); else toast(t("shop.bought", { name: it.name }), kind === "balls" ? "i-ball" : "i-stadium", true);
    checkAch({}); refreshTop(); done();
  });
}

export function setShopTab(tab) {
  if (tab !== shopTab) $("shopGrid").scrollLeft = 0;   // quer wischt man seitlich: neuer Reiter beginnt vorn
  shopTab = tab; shopScreen();
}

export function shopScreen() {
  $$(".gemOnly").forEach(e => e.hidden = !serverOn());
  $$(".payOnly").forEach(e => e.hidden = !serverOn() || !PAYMENTS);   // Juwelen-Tab: nur mit Echtgeld
  if (shopTab === "gems" && (!serverOn() || !PAYMENTS)) shopTab = "chars";
  $$("#shopTabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === shopTab));
  $$(".gemNum").forEach(e => e.textContent = S.gems || 0);
  if (S.shopSeen !== today()) { S.shopSeen = today(); save(); refreshTop(); }
  // Tagesangebot steht auf jedem Tab gleich: so springen Tabs und Raster beim Wechsel nicht
  renderDeal();
  if (shopTab === "gems") { gemShop(); return; }
  if (shopTab === "cos") { cosShop(); return; }
  if (shopTab === "shoes") { shoeShop(); return; }
  shopGrid();
}

function renderDeal() {
  const dl = deal(), db = $("dealBox"); db.innerHTML = "";
  if (dl) {
    const c = document.createElement("div"); c.className = "dealcard";
    const av = document.createElement("div"); av.className = "dav"; const pic = () => (dl.kind === "chars" ? avatarCanvas : ballCanvas)(dl.id, 90); av.append(pic());
    c.append(av);
    c.insertAdjacentHTML("beforeend", `<div class="dtxt"><small>${t("shop.deal")}</small><b>${dl.name}</b><em><s>${dl.old}</s>${t("shop.coins", { n: dl.price })}</em></div><span class="off">-30%</span>`);
    const bb = document.createElement("button"); bb.className = "btn yellow"; bb.innerHTML = `<span class="coin"></span>${dl.price}`; bb.disabled = S.coins < dl.price;
    bb.onclick = () => askBuy(dl.name, pic, dl.price, "coins", () => { if (buyDeal(dl)) { A.sfx("levelup"); if (dl.kind === "chars") { S.char = dl.id; unlockModal(charById(dl.id)); } else { S.ball = dl.id; toast(t("shop.bought", { name: dl.name }), "i-ball", true); } save(); checkAch({}); refreshTop(); shopScreen(); } });
    c.append(bb); db.append(c);
  }
}

function shopGrid() {
  const g = $("shopGrid"); g.innerHTML = "";
  const RANK = { basis: 0, selten: 1, episch: 2, legend: 3 };
  const kind = shopTab, items = kind === "chars" ? [...CHARS].sort((p, q) => RANK[rarityOf(p)] - RANK[rarityOf(q)] || p.price - q.price) : kind === "balls" ? BALLS : ARENAS;
  items.forEach(it => {
    const d = document.createElement("div"); d.className = "sitem";
    const own = owns(kind, it.id), eq = isPicked(kind, it.id);
    const rar = rarityOf(it); d.style.setProperty("--rc", RCOL[rar]);
    d.classList.toggle("eq", eq);
    const prev = document.createElement("div"); prev.className = "prev";
    if (kind === "chars") prev.append(avatarCanvas(it.id, 108));
    else if (kind === "balls") prev.append(ballCanvas(it.id, 84));
    else { const c = arenaThumb(it.id, 220, 118); c.className = "wide"; prev.append(c); }
    d.append(prev);
    d.insertAdjacentHTML("beforeend", `<span class="rarity" style="--rc:${RCOL[rar]}">${RARITY[rar]}</span>`);
    const desc = kind === "chars" ? t("unlock.super", { name: SUPERS[it.super].name }) : kind === "arenas" ? it.desc : t("shop.ballPattern");
    d.insertAdjacentHTML("beforeend", `<b>${it.name}</b><small>${desc}</small>`);
    const btn = document.createElement("button");
    const why = own ? "" : lockedWhy(kind, it);
    if (eq) { btn.className = "btn ghost small"; btn.innerHTML = svg("i-check") + t("shop.selected"); btn.disabled = true; }
    else if (why) { btn.className = "btn ghost small"; btn.innerHTML = svg("i-lock") + why; btn.disabled = true; }
    else if (own) { btn.className = "btn green small"; btn.textContent = t("ui.select"); btn.onclick = () => { A.sfx("click"); pickItem(kind, it.id); shopScreen(); }; }
    else if (kind === "chars" && serverOn() && gemPrice(it)) {
      // Seltene Köpfe auch für Juwelen (Euro-Wert daneben)
      const gp = gemPrice(it), row = document.createElement("div"); row.className = "buy2";
      const bc = document.createElement("button"); bc.className = "btn yellow small"; bc.innerHTML = `<span class="coin"></span>${it.price}`; bc.disabled = S.coins < it.price;
      bc.onclick = () => askItem(kind, it, shopScreen);
      const bg = document.createElement("button"); bg.className = "btn pink small"; bg.innerHTML = `<span class="gem"></span>${gp}`; if (PAYMENTS) bg.title = "≈ " + gemsInEuro(gp);
      bg.disabled = (S.gems || 0) < gp;
      bg.onclick = () => askBuy(it.name, () => itemPic(kind, it.id), gp, "gems", async () => {
        bg.disabled = true; bc.disabled = true;   // während der Anfrage beide Knöpfe sperren
        try { await buyWithGems(kind, it.id); A.sfx("levelup"); pickItem(kind, it.id); unlockModal(it); refreshTop(); shopScreen(); }
        catch (_) { toast(t("shop.buyFailed"), "i-close"); bg.disabled = false; bc.disabled = S.coins < it.price; }
      });
      row.append(bc, bg); d.append(row);
      if (PAYMENTS) d.insertAdjacentHTML("beforeend", `<small class="euro">≈ ${gemsInEuro(gp)}</small>`);
      g.append(d); return;
    }
    else { btn.className = "btn yellow small"; btn.innerHTML = `<span class="coin"></span>${it.price}`; btn.disabled = S.coins < it.price; btn.onclick = () => askItem(kind, it, shopScreen); }
    d.append(btn); g.append(d);
  });
  $$(".coinNum").forEach(e => e.textContent = S.coins);
}

// Juwelen-Pakete und Starterpaket (Echtgeld, Preise vom Server)
const euro = c => money(c);
const PNAME = { premium_pass: "shop.pack.premium", starter: "shop.pack.starter" };
async function gemShop() {
  const g = $("shopGrid"); g.innerHTML = `<p class="hint center wide">${t("ui.loading")}</p>`;
  let list;
  try { list = await shopProducts(); } catch (_) { g.innerHTML = `<p class="hint center wide">${t("shop.unreachable")}</p>`; return; }
  if (shopTab !== "gems") return;
  g.innerHTML = "";
  const guest = S.guest !== false;
  $("dealBox").innerHTML = guest
    ? `<div class="shopnote">${t("shop.needAccount")} <button class="btn small green" id="shopAcc">${t("shop.createAccount")}</button></div>`
    : `<div class="shopnote">${t("shop.stripeNote")} <a href="${legalHref("terms")}" target="_blank" rel="noopener">${t("legal.terms")}</a></div>`;
  list.filter(p => p.id !== "premium_pass").forEach(p => {
    const d = document.createElement("div"); d.className = "sitem gempack" + (p.id === "starter" ? " starter" : "");
    // Mehr Juwelen pro Euro als im kleinsten Paket?
    const base = list.find(x => x.id === "gems_100"), extra = base ? Math.round((p.gems / p.priceCents) / (base.gems / base.priceCents) * 100 - 100) : 0;
    const off = p.id === "starter" ? t("shop.once") : extra >= 5 ? `+${extra} %` : "";
    d.innerHTML = `<div class="prev"><span class="gem big"></span>${off ? `<span class="off">${off}</span>` : ""}</div><b>${PNAME[p.id] ? t(PNAME[p.id]) : t("shop.gems", { n: p.gems })}</b><small>${p.id === "starter" ? t("shop.starterSub", { n: p.gems }) : extra >= 5 ? t("shop.morePerEuro", { n: extra }) : t("shop.entry")}</small>`;
    const btn = document.createElement("button"); btn.className = "btn green small";
    btn.textContent = p.buyable || guest ? euro(p.priceCents) : t("shop.owned");
    btn.disabled = !p.buyable && !guest;
    const pay = async () => {
      btn.disabled = true; btn.textContent = "…";
      try { await startCheckout(p.id); } catch (_) { toast(t("shop.checkoutDown"), "i-close"); btn.disabled = false; btn.textContent = euro(p.priceCents); }
    };
    btn.onclick = () => {
      if (guest) { A.sfx("click"); showScreen("profile"); return; }
      askBuy(d.querySelector("b").textContent, () => Object.assign(document.createElement("span"), { className: "gem big" }), 0, euro(p.priceCents), pay);
    };
    d.append(btn); g.append(d);
  });
  const acc = $("shopAcc"); if (acc) acc.onclick = () => { A.sfx("click"); showScreen("profile"); };
}

export function ballCanvas(id, px) {
  const c = document.createElement("canvas"), r = Math.min(2, devicePixelRatio || 1);
  c.width = c.height = px * r; c.style.width = c.style.height = px + "px";
  const x = c.getContext("2d"); x.scale(r, r); drawBall(x, id, ...einpassen(bild("baelle", id)?.umfang, px, px, px / 2, px / 2, px * 0.36), 0.4, 1, null, { t: 4.28 }); return c; // t: Mond hinter dem Ball, Orakel-Auge offen
}

// Knöpfe verdrahten und bei der Navigation anmelden (einmal beim Start)
export function initShop() {
  registerScreen("shop", { show: () => { shopScreen(); retryState(); } });   // Server beim Start nicht erreicht: im Shop nochmal
  $$("#shopTabs button").forEach(b => b.onclick = () => { A.sfx("click"); setShopTab(b.dataset.tab); });
}

// Kosmetik kaufen: Münzen, mit Server auch Juwelen. done() nach dem Kauf (z. B. gleich tragen)
function cosBuyRow(c, done) {
  const pr = COS_PRICE[c.rarity], row = document.createElement("div"); row.className = "buy2";
  const pic = () => (c.kind === "goalfx" ? fxPreview(c.id, S.char) : cosIcon(c.id, 84));
  const go = async cur => {
    // während der Anfrage alle Knöpfe der Karte sperren (sonst zweimal gekauft: Münzen und Juwelen)
    const btns = [...row.querySelectorAll("button")], was = btns.map(x => x.disabled);
    btns.forEach(x => { x.disabled = true; });
    try { await buyCos(c.id, cur); A.sfx("levelup"); if (done) done(); toast(t("shop.bought", { name: c.name }), "i-star", true); refreshTop(); shopScreen(); }
    catch (e) {
      const code = e && e.code;
      toast(t(code === "offline" ? "sync.buyOffline" : code === "not_in_offer" ? (c.kind === "shoes" ? "shop.notYet" : "shop.offerChanged") : "shop.buyFailed"), "i-close");
      if (code === "not_in_offer") shopScreen(); else btns.forEach((x, i) => { x.disabled = was[i]; });
    }
  };
  const bc = document.createElement("button"); bc.className = "btn yellow small"; bc.innerHTML = `<span class="coin"></span>${pr.coins}`; bc.disabled = S.coins < pr.coins; bc.onclick = () => askBuy(c.name, pic, pr.coins, "coins", () => go("coins"));
  row.append(bc);
  if (serverOn()) { const bg = document.createElement("button"); bg.className = "btn pink small"; bg.innerHTML = `<span class="gem"></span>${pr.gems}`; if (PAYMENTS) bg.title = "≈ " + gemsInEuro(pr.gems); bg.disabled = (S.gems || 0) < pr.gems; bg.onclick = () => askBuy(c.name, pic, pr.gems, "gems", () => go("gems")); row.append(bg); }
  return row;
}
const lockedBtn = html => { const b = document.createElement("button"); b.className = "btn ghost small"; b.innerHTML = html; b.disabled = true; return b; };
/** Knopf für Eigenes: „Getragen“ oder „Tragen“. Emotes und Emojis brauchen einen Platz, den wählt man in der Ausrüstung */
function wearBtn(c) {
  if (isEquipped(c.id)) return lockedBtn(svg("i-check") + t("locker.worn"));
  const b = document.createElement("button"); b.className = "btn green small"; b.textContent = t("locker.wear");
  b.onclick = () => { A.sfx("click"); if (c.kind === "emote" || c.kind === "emoji") openEmote(c.id); else { wear(c.id); shopScreen(); } };
  return b;
}

// Schuhe: immer alle im Shop (nicht im Wochenangebot), gekauft gleich getragen
function shoeShop() {
  const g = $("shopGrid"); g.innerHTML = "";
  for (const c of COSMETICS.filter(x => x.kind === "shoes")) {
    const d = document.createElement("div"); d.className = "sitem shoe"; d.style.setProperty("--rc", RCOL[c.rarity]); d.dataset.id = c.id;
    const own = S.cos.includes(c.id), need = shopLevel("cos", c.id);
    d.classList.toggle("eq", own && isEquipped(c.id));
    const prev = document.createElement("div"); prev.className = "prev"; prev.append(shoeShowcase(c.skin, 160, 100)); d.append(prev);
    d.insertAdjacentHTML("beforeend", `<span class="rarity" style="--rc:${RCOL[c.rarity]}">${RARITY[c.rarity]}</span><b>${c.name}</b><small>${t("shop.shoeSub")}</small>`);
    if (own) d.append(wearBtn(c));
    else if (S.level < need) d.append(lockedBtn(svg("i-lock") + t("shop.fromLevel", { n: need })));
    else d.append(cosBuyRow(c, () => { if (!isEquipped(c.id)) wear(c.id); }));
    g.append(d);
  }
  $$(".coinNum").forEach(e => e.textContent = S.coins);
}

// Kosmetik: 6 Angebote pro Woche, für Münzen oder Juwelen, eine Torexplosion ist gekauft gleich getragen (Kisten gibt es hier nie; Schuhe haben ihren eigenen Reiter)
function cosShop() {
  const g = $("shopGrid"); g.innerHTML = "";
  g.insertAdjacentHTML("beforeend", `<div class="sitem sinfo">${svg("i-cal")}<b>${t("shop.cosWeek")}</b></div>`);
  for (const id of cosOfferNow()) {
    const c = cosById(id); if (!c || c.kind === "shoes") continue;   // alter Server: Schuhe stehen im eigenen Reiter
    const d = document.createElement("div"); d.className = "sitem"; d.style.setProperty("--rc", RCOL[c.rarity]); d.dataset.id = id;
    const prev = document.createElement("div"); prev.className = "prev"; prev.append(cosIcon(id, 84)); d.append(prev);
    d.insertAdjacentHTML("beforeend", `<span class="rarity" style="--rc:${RCOL[c.rarity]}">${RARITY[c.rarity]}</span><b>${c.name}</b><small>${t("cos.kind." + c.kind)}</small>`);
    const own = S.cos.includes(id), need = shopLevel("cos", id); d.classList.toggle("eq", own && isEquipped(id));
    if (own) d.append(wearBtn(c));
    else if (S.level < need) d.append(lockedBtn(svg("i-lock") + t("shop.fromLevel", { n: need })));
    else d.append(cosBuyRow(c, () => { if (c.kind === "goalfx" && !isEquipped(id)) wear(id); }));
    g.append(d);
  }
  $$(".coinNum").forEach(e => e.textContent = S.coins);
}
