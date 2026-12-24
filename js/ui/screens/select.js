// Kopf-Auswahl und Freischalten
import { charById, CHARS, clamp, HEAD_MAX_LEVEL, headBonus, leveledStats, RARITY, rarityOf, SUPERS } from "../../content/config.js";
import { buy, checkAch, headStat, owns, S, shopLevel } from "../../app/profile.js";
import { cosById, MASTERY, masteryReward } from "../../content/cosmetics.js";
import { avatarCanvas } from "../render/art.js";
import { App } from "../../app/state.js";
import { $, $$, esc, modal, RCOL, svg, toast } from "../dom.js";
import { unlockModal } from "../modals.js";
import { registerScreen, showScreen } from "../nav.js";
import { refreshTop } from "./home.js";
import { audio as A } from "../../app/services.js";
import { buyErrText, HEAD_COST, online as serverOn, shardsToHeadXp, upgradeCost, upgradeHead } from "../../app/account.js";
import { headLevel } from "../../app/game.js";
import { lang, t } from "../../content/i18n.js";

/** opts: { title, okText, cur, p2, onDone(id), onPick(id) eigener Kopf angetippt, liefert den Kopf, der jetzt gilt; gilt: dieser Kopf trägt den Haken (sonst der gespeicherte), onBack() Bildschirm verlassen (auch nach onDone) } */
export let selCtx = null;

export function selectScreen(opts) {
  selCtx = { ...opts, pick: opts.cur || S.char };
  $("selTitle").textContent = opts.title;
  const grid = $("charGrid"); grid.innerHTML = "";
  // nach Seltenheit, dann Preis sortiert (mit über 20 Köpfen sonst ein bunter Flickenteppich)
  const RANK = { basis: 0, selten: 1, episch: 2, legend: 3 };
  [...CHARS].sort((p, q) => RANK[rarityOf(p)] - RANK[rarityOf(q)] || p.price - q.price).forEach(c => {
    const b = document.createElement("button"); b.className = "ccard"; b.dataset.id = c.id;
    const locked = !owns("chars", c.id), rar = rarityOf(c);
    b.style.setProperty("--rc", RCOL[rar]);
    b.classList.toggle("locked", locked);
    b.append(avatarCanvas(c.id, 84));
    if (!locked && headLevel(c.id) > 1) b.insertAdjacentHTML("beforeend", `<span class="lvtag">${t("head.lvShort", { n: headLevel(c.id) })}</span>`);
    b.insertAdjacentHTML("beforeend", `<b>${c.name}</b>` + (locked ? `<svg class="lockt"><use href="#i-lock"/></svg><span class="price"><span class="coin"></span>${c.price}</span>` : ""));
    if (opts.p2 && c.id === S.char) b.insertAdjacentHTML("beforeend", '<span class="p2tag">P1</span>');
    b.onclick = () => { A.sfx("click"); selCtx.pick = c.id; if (!locked && opts.onPick) selCtx.gilt = opts.onPick(c.id); selUpdate(); };
    grid.append(b);
  });
  selUpdate();
  showScreen("select");
}

export function selUpdate() {
  const c = charById(selCtx.pick), locked = !owns("chars", c.id), rar = rarityOf(c);
  $$(".ccard").forEach(card => { card.classList.toggle("on", card.dataset.id === c.id); card.querySelector(".check")?.remove(); });
  const cur = $$(".ccard").find(card => card.dataset.id === (selCtx.p2 ? "" : selCtx.gilt || S.char)); if (cur && !selCtx.p2) cur.insertAdjacentHTML("beforeend", `<span class="check">${svg("i-check")}</span>`);
  $("detTop").style.setProperty("--rc", RCOL[rar]);
  $("ciRarity").textContent = RARITY[rar];
  const big = $("bigAv"); big.innerHTML = ""; big.append(avatarCanvas(c.id, innerHeight < 430 ? 86 : innerHeight < 520 ? 120 : 180, { mood: "happy" }));
  $("ciName").textContent = c.name;
  $("ciSuper").textContent = SUPERS[c.super].name; $("ciDesc").textContent = SUPERS[c.super].desc;
  const bar = (l, v) => `<span>${l}</span><span class="bar"><i style="width:${Math.round(clamp((v - 0.8) / 0.45, 0.08, 1) * 100)}%"></i></span>`;
  const lc = leveledStats(c, locked ? 1 : headLevel(c.id));   // Balken mit Kopf-Level
  $("ciStats").innerHTML = bar(t("head.speed"), lc.spd) + bar(t("head.jump"), lc.jmp) + bar(t("head.shot"), lc.pow);
  levelBox(c, locked);
  masteryBox(c, locked);
  const ok = $("btnSelOk");
  const need = shopLevel("chars", c.id);
  if (locked && S.level < need) { ok.className = "btn ghost"; ok.disabled = true; ok.innerHTML = svg("i-lock") + t("shop.fromLevel", { n: need }); }
  else if (locked) { ok.className = "btn yellow"; ok.disabled = S.coins < c.price; ok.innerHTML = S.coins >= c.price ? `<span class="coin"></span>${t("head.unlock", { n: c.price })}` : t("head.coinsMissing", { n: c.price - S.coins }); }
  else if (!selCtx.p2 && !selCtx.okText && c.id === S.char) { ok.className = "btn ghost"; ok.disabled = false; ok.innerHTML = svg("i-check") + t("shop.selected"); }   // wie im Shop, ein Tipp geht zurück
  else { ok.className = "btn green"; ok.disabled = false; ok.textContent = selCtx.okText || t("ui.select"); }
  $$(".coinNum").forEach(e => e.textContent = S.coins);
}

// Meisterschaft: 5 Ziele pro Kopf mit eigener Belohnung; hier das nächste, ein Tipp zeigt alle
function masteryBox(c, locked) {
  const box = $("ciMastery"); box.hidden = locked; if (locked) return;
  const h = headStat(c.id), next = MASTERY[h.mastery], max = MASTERY.length;
  const have = m => Math.min(h[m.stat] || 0, m.n), gift = i => esc(cosById(masteryReward(c.id, i + 1)).name) + (MASTERY[i].chest ? " + " + t("chest." + MASTERY[i].chest) : "");
  box.innerHTML = `<div class="ms-top">${svg("i-trophy")}<b>${t("mastery.title")}</b><em>${h.mastery}/${max}</em></div>` + (next
    ? `<div class="tk-prog"><div class="prog"><i style="width:${have(next) / next.n * 100}%"></i></div><small>${have(next)}/${next.n}</small></div><small>${t("mastery.need." + next.stat, { name: c.name })} → ${gift(h.mastery)}</small>`
    : `<small>${t("mastery.done", { name: c.name })}</small>`);
  box.onclick = () => {
    A.sfx("click");
    modal({ title: t("mastery.title"), ribbon: "blue", cls: "msteps", dismiss: true, btn: t("ui.done"), body: MASTERY.map((m, i) => `<div class="task${i < h.mastery ? " done" : ""}"><div class="tk-main"><b>${t("mastery.need." + m.stat, { name: c.name })}</b><small>${svg("i-gift")}${gift(i)}</small></div><span class="tk-rw">${i < h.mastery ? "✓" : `${have(m)}/${m.n}`}</span></div>`).join("") });
  };
}

// Kopf-Level (nur mit Server): Stufe, Kopf-XP aus Spielen, Aufwerten mit Münzen (fehlende XP mit Juwelen)
const pct = v => new Intl.NumberFormat(lang(), { style: "percent", maximumFractionDigits: 1 }).format(v);
function levelBox(c, locked) {
  const box = $("ciLevel"); box.hidden = !serverOn() || locked || !(S.heads && S.heads[c.id]); if (box.hidden) return;
  const lv = headLevel(c.id), cost = upgradeCost(c.id, HEAD_MAX_LEVEL), b = headBonus(lv);
  const h = S.heads[c.id];
  box.innerHTML = `<div class="hl-top"><b>${t("level.title", { n: lv })}</b><small>${t("head.ofMax", { n: HEAD_MAX_LEVEL })}</small><span class="grow"></span>${b ? `<em>${t("head.bonus", { p: pct(b) })}</em>` : ""}</div>`
    + (cost ? `<span class="hl-bar"><i style="width:${Math.min(100, Math.round(h.xp / cost.need * 100))}%"></i><em>${t("head.xp", { a: Math.min(h.xp, cost.need), b: cost.need })}</em></span>` : `<p class="hint">${t("head.max")}</p>`);
  if (!cost) return;
  const btn = document.createElement("button");
  const gems = cost.missing > 0;
  const price = `<span class="coin"></span>${cost.coins}` + (gems ? ` + <span class="gem"></span>${cost.gems}` : "");
  const noCoins = S.coins < cost.coins, noGems = gems && (S.gems || 0) < cost.gems, can = !noCoins && !noGems;
  btn.className = "btn small upg " + (can ? "yellow" : "ghost");
  btn.innerHTML = `<span>${t("head.upgradeTo", { n: lv + 1 })}</span><small>${price}</small>`;
  const go = async () => {
    btn.disabled = true;
    try { await upgradeHead(c.id, gems); A.sfx("levelup"); toast(t("head.upgraded", { name: c.name, n: headLevel(c.id) }), "i-star", true); refreshTop(); selectScreen({ ...selCtx, cur: c.id }); App.stack.pop(); }
    catch (e) { toast(buyErrText(e, "head.upgradeFailed"), "i-close"); btn.disabled = false; }
  };
  // Immer erst zeigen, was es bringt und kostet; reicht es nicht, was fehlt
  btn.onclick = () => {
    A.sfx("click");
    const line = (ic, n, own, short, why) => `<div class="cost${short ? " short" : ""}">${ic}<b>${n}</b><small>${why}${t("head.have", { n: own })}</small></div>`;
    modal({ title: t("head.askTitle", { name: c.name, n: lv + 1 }), ribbon: "blue", cls: "askcost", dismiss: true,
      body: `<p>${svg("i-bolt")}${t("head.bonus", { p: pct(headBonus(lv + 1)) })}</p><div class="costs">${line('<span class="coin"></span>', cost.coins, S.coins, noCoins, "")}${gems ? line('<span class="gem"></span>', cost.gems, S.gems || 0, noGems, t("head.forXp", { n: cost.missing }) + "<br>") : ""}</div>${gems ? `<p class="hint">${t("head.missingHint", { n: cost.missing, name: c.name })}</p>` : ""}`,
      btn: can ? t("head.upgrade") : t("ui.back"), onOk: can ? go : null, cancel: can ? t("ui.cancel") : "" });
  };
  box.append(btn);
  // Splitter in Kopf-XP: füllt die fehlende XP, so weit die Splitter reichen (1 Splitter = HEAD_COST.shardXp XP)
  if (gems && (S.shards || 0) > 0) {
    const use = Math.min(S.shards, Math.ceil(cost.missing / HEAD_COST.shardXp)), sb = document.createElement("button");
    sb.className = "btn small purple"; sb.id = "btnShardXp";
    sb.innerHTML = `<svg class="ic"><use href="#i-shard"/></svg>${use} → +${Math.min(use * HEAD_COST.shardXp, cost.missing)} ${t("head.xpShort")}`;
    sb.title = t("head.shardTitle", { n: HEAD_COST.shardXp });
    const swap = async () => {
      sb.disabled = true;
      try { const r = await shardsToHeadXp(c.id); A.sfx("shards"); toast(t("head.shardDone", { n: r.xp, name: c.name }), "i-shard"); selectScreen({ ...selCtx, cur: c.id }); App.stack.pop(); }
      catch (e) { toast(buyErrText(e, "head.upgradeFailed"), "i-close"); sb.disabled = false; }
    };
    sb.onclick = () => { A.sfx("click"); modal({ title: t("head.xpTitle"), ribbon: "blue", cls: "askcost", dismiss: true, body: `<p>${t("head.askShards", { n: use, xp: Math.min(use * HEAD_COST.shardXp, cost.missing), name: c.name })}</p>`, btn: t("head.swap"), onOk: swap, cancel: t("ui.cancel") }); };
    box.append(sb);
  }
}

export function selOk() {
  const c = charById(selCtx.pick);
  if (!owns("chars", c.id)) {
    if (buy("chars", c.id, c.price)) { A.sfx("levelup"); unlockModal(c); checkAch({}); refreshTop(); selectScreen({ ...selCtx, cur: c.id }); App.stack.pop(); }
    return;
  }
  A.sfx("click");
  selCtx.onDone(c.id);
}

// Knöpfe verdrahten und bei der Navigation anmelden (einmal beim Start)
export function initSelect() {
  registerScreen("select", { back: () => { if (selCtx.onBack) selCtx.onBack(); } });
  $("btnSelOk").onclick = selOk;
}
