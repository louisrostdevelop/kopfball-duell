// Spiel einstellen: Arena, Hindernisse, Gegner, Regeln
import { ARENAS, CHARS, DIFFS } from "../../content/config.js";
import { baseLayout, buildObstacles, layoutsFor, moveObstacles } from "../../content/layouts.js";
import { matchLen } from "../../core/physics.js";
import { easeIn } from "../../core/first.js";
import { arenaInShop, buy, owns, S, save, seasonNow, shopLevel } from "../../app/profile.js";
import { arenaThumb, layoutPreview } from "../render/render.js";
import { beginMatch } from "../../app/game.js";
import { quickMatch } from "../../app/modes.js";
import { App } from "../../app/state.js";
import { $, seg, svg, toast } from "../dom.js";
import { showScreen, registerScreen } from "../nav.js";
import { refreshTop } from "./home.js";
import { rulesSummary, rulesScreen } from "./rules.js";
import { audio as A } from "../../app/services.js";
import { t } from "../../content/i18n.js";
import { modusReihe } from "./modi.js";
import { startMini, startRegelsatz } from "../../app/modi.js";
import { modusSpiel } from "../../core/modi.js";

export let setupCtx = null;

export function setupScreen(ctx) {
  setupCtx = ctx;
  $("setupTitle").textContent = t(ctx.mode === "train" ? "mode.train.name" : ctx.mode === "local" ? "mode.local.name" : "mode.quick.name");
  $("optDiff").hidden = ctx.mode !== "cpu";
  refreshSetup();
  showScreen("setup");
}

export function obsChoices(arena) {
  const base = baseLayout(arena), list = layoutsFor(arena).map((l, i) => ({ v: i === base ? "off" : i, t: l.name }));
  return [...(base < 0 ? [{ v: "off", t: t("obs.off") }] : []), ...list, { v: "rnd", t: t("obs.random") }];
}
/** Gewählter Eintrag in obsChoices zur Regel obs */
export const obsPicked = (arena, v) => (v === undefined || v === baseLayout(arena) ? "off" : v);

export function obsInfo(arena, v) {
  if ((v === "off" || v === undefined) && baseLayout(arena) >= 0) v = baseLayout(arena);
  if (v === "off" || v === undefined) return { desc: t("obs.offDesc"), list: [] };
  if (v === "rnd") return { desc: t("obs.randomDesc"), list: [] };
  const l = layoutsFor(arena)[v]; if (!l) return { desc: "", list: [] };
  const list = buildObstacles(arena, v); moveObstacles(list, 0, 0);
  return { desc: l.desc, list };
}

export function renderObs() {
  const cur = obsPicked(S.arena, S.rules.obs);
  seg($("segObs"), obsChoices(S.arena), cur, v => { if (v === "off") delete S.rules.obs; else S.rules.obs = v; save(); renderObs(); });
  const info = obsInfo(S.arena, cur);
  const pv = $("obsPrev"); pv.innerHTML = ""; if (info.list.length) pv.append(layoutPreview(S.arena, info.list, 190, 84));
  $("obsDesc").textContent = info.desc;
}

export function refreshSetup() {
  if (!setupCtx) return;
  modusReihe(setupCtx);
  renderArenas();
  renderObs();
  seg($("segDiff"), DIFFS.map(d => ({ v: d.id, t: d.name })), S.diff, v => { S.diff = v; save(); });
  $("rulesSum").textContent = rulesSummary(setupCtx.mode === "cpu" ? easeIn(S.level, S.diff, S.rules).rules : S.rules);
}

/** Warum es eine gesperrte Arena noch nicht zu kaufen gibt (Saison, Level), wie im Shop; "": Sie kostet ihren Preis (Level-Arenen kosten nichts, sie werden frei) */
function arenaWhy(a) {
  const need = shopLevel("arenas", a.id);
  return a.season && !arenaInShop(a) ? (seasonNow() === a.season ? t("shop.inPass") : t("shop.fromSeason", { n: a.season })) : S.level < need ? t("shop.fromLevel", { n: need }) : "";
}
/** Hinweis zu einer gesperrten Arena; "": Sie gehört einem */
export const arenaLock = a => (owns("arenas", a.id) ? "" : arenaWhy(a) || t("setup.needCoins", { n: a.price }));

export function renderArenas() {
  const list = $("arenaList"); list.innerHTML = "";
  if (!owns("arenas", S.arena)) S.arena = "stadion";
  ARENAS.forEach(a => {
    const b = document.createElement("button"); b.className = "atile"; const locked = !owns("arenas", a.id);
    b.classList.toggle("locked", locked); b.classList.toggle("on", S.arena === a.id);
    b.append(arenaThumb(a.id, 240, 150));
    const why = locked ? arenaWhy(a) : "";
    b.insertAdjacentHTML("beforeend", `<span class="cap"><b>${a.name}</b><small>${a.desc}</small></span>` + (!locked ? "" : why ? `<span class="lock">${svg("i-lock")}${why}</span>` : `<span class="lock"><span class="coin"></span>${a.price}</span>`));
    b.onclick = () => {
      if (locked && why) { A.sfx("click"); toast(why, "i-lock"); return; }
      if (locked) { if (buy("arenas", a.id, a.price)) { A.sfx("coin"); toast(t("setup.unlocked", { name: a.name }), "i-stadium", true); refreshTop(); } else { if (S.coins < a.price) toast(t("setup.needCoins", { n: a.price }), "i-lock"); return; } }
      A.sfx("click"); S.arena = a.id; save(); renderArenas(); renderObs();
    };
    list.append(b);
  });
}

export function kickoffFromSetup() {
  A.sfx("click");
  const { modus } = setupCtx;
  if (setupCtx.mode === "cpu") { if (modus) startRegelsatz(modus); else quickMatch(); return; }
  if (setupCtx.mode === "train" && modus) { startMini(modus); return; }
  const base = { arena: S.arena, dur: matchLen(S.rules).dur, rules: { ...S.rules }, golden: true, ...(modus && { ...modusSpiel(modus), auftritt: true }), ball: S.ball };
  if (setupCtx.mode === "local") {
    beginMatch({ ...base, mode: "local", chars: [App.local2[0], App.local2[1]], diff: 1, names: [t("local.p1"), t("local.p2")], labels: ["P1", "P2"] });
  } else if (setupCtx.mode === "train") {
    const pool = CHARS.filter(c => c.id !== S.char);
    const opp = pool[Math.floor(Math.random() * pool.length)].id;
    beginMatch({ ...base, mode: "train", train: true, keeper: true, mod: "superfast", rules: { ...S.rules, len: 90, win: 0 }, chars: [S.char, opp], diff: 1, golden: false, names: [S.name || t("ui.you"), t("train.keeper")], labels: [t("hud.you"), null] });
  }
}

// Knöpfe verdrahten und bei der Navigation anmelden (einmal beim Start)
export function initSetup() {
  registerScreen("setup", { resume: refreshSetup });
  $("btnKickoff").onclick = kickoffFromSetup;
  $("btnRules").onclick = () => { A.sfx("click"); S.rules = S.rules || {}; rulesScreen(S.rules, () => save()); };
}
