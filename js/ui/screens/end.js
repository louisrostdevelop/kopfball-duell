// Endbildschirm
import { S, xpFor } from "../../app/profile.js";
import { avatarCanvas } from "../render/art.js";
import { App } from "../../app/state.js";
import { $, esc, longTitle, toast } from "../dom.js";
import { levelModal } from "../modals.js";
import { showScreen } from "../nav.js";
import { audio as A } from "../../app/services.js";
import { endAgain, endMenu, prepareShare, shareResult } from "../../app/results.js";
import { t } from "../../content/i18n.js";
import { CAREER } from "../../content/career.js";
import { ARENAS } from "../../content/config.js";
import { rematchHint } from "../../app/online.js";
import { endFriends } from "./friends.js";
import { toNextHead } from "../../core/first.js";

function rewardLine(label, coins, delay) {
  const d = document.createElement("div");
  d.className = "rw-line"; d.style.animationDelay = delay + "s";
  d.innerHTML = `<span class="coin"></span><b>+${coins}</b><span>${esc(label)}</span>`;
  setTimeout(() => A.sfx("coin"), delay * 1000);
  return d;
}

/** Zeile „Pokal“ zeigen oder wegnehmen (0) */
export function cupLine(coins) {
  const rw = $("endRewards"), old = rw.querySelector("[data-cup]");
  if (!coins) { if (old) old.remove(); return; }
  if (old) return;
  const d = rewardLine(t("rw.trophy"), coins, 0.2 + rw.querySelectorAll(".rw-line:not(.xpwrap)").length * 0.22);
  d.dataset.cup = "";
  rw.insertBefore(d, rw.querySelector(".xpwrap"));
}

/** Münzen des Spiels und Level-Balken. pending: noch nicht gebucht (Gegnersuche), blass bis bookRewards() */
export function setRewards(lines, pending = false) {
  const rw = $("endRewards"); rw.innerHTML = ""; rw.classList.toggle("pending", pending);
  lines.forEach(([l, c], n) => rw.append(rewardLine(l, c, 0.2 + n * 0.22)));
  if (!lines.length) return;
  const xp = document.createElement("div"); xp.className = "xpwrap rw-line"; xp.style.animationDelay = (0.3 + lines.length * 0.22) + "s";
  xp.innerHTML = '<span></span><span class="xpbar"><i style="width:0%"></i></span>'; rw.append(xp);
  xp.firstChild.textContent = t("level.title", { n: S.level });
  setTimeout(xpBar, 50);
}
function xpBar() {
  const xp = $("endRewards").querySelector(".xpwrap"); if (!xp) return;
  xp.firstChild.textContent = t("level.title", { n: S.level });
  xp.querySelector("i").style.width = Math.round(S.xp / xpFor(S.level) * 100) + "%";
}
/** Der Server hat gebucht: Münzen gelten, Balken auf dem neuen Stand */
export function bookRewards() { $("endRewards").classList.remove("pending"); xpBar(); }

/** Meldungen nach dem Spiel gleich zeigen (Endbildschirm oder schon im Menü); ist man schon im nächsten Spiel (Revanche,
 *  auch pausiert), kommen sie danach im Menü */
export const whenFree = (ms, fn) => setTimeout(() => { if (App.screen !== null && App.screen !== "pause") fn(); else (App.afterMatch ||= []).push(fn); }, ms);
/** Neue Level: Dialog und freigeschaltete Arenen */
export function levelNews(ups) {
  whenFree(1500, () => levelModal(ups[ups.length - 1]));
  ARENAS.filter(x => x.level && ups.includes(x.level)).forEach((ar, n) => whenFree(2600 + n * 1200, () => toast(t("arena.unlocked", { name: ar.name }), "i-stadium", true)));
}

export function showEnd(r) {
  const st = App.st, [a, b] = st.s, me = r.me;
  prepareShare();
  const ttl = $("endTitle");
  if (me < 0) { ttl.textContent = a === b ? t("end.draw") : t("end.wins", { name: App.names[a > b ? 0 : 1] }); ttl.className = "ribbon gold"; }
  else if (r.win) { ttl.textContent = r.runInfo === "cup" ? t("trophy.title") : t("end.win"); ttl.className = "ribbon" + (r.runInfo === "cup" ? " gold" : ""); }
  else { ttl.textContent = a === b ? t("end.draw") : t("end.loss"); ttl.className = "ribbon " + (a === b ? "draw" : "lose"); }
  if (r.left) { ttl.textContent = t("end.oppLeft"); ttl.className = "ribbon draw"; }   // noch nicht entschieden
  ttl.closest(".endcard").dataset.tone = /gold/.test(ttl.className) ? "gold" : /lose/.test(ttl.className) ? "lose" : /draw/.test(ttl.className) ? "draw" : "win";
  ttl.className += longTitle(ttl.textContent);
  [0, 1].forEach(i => { const av = $("endAv" + i); av.innerHTML = ""; const won = st.s[i] > st.s[1 - i]; av.append(avatarCanvas(st.p[i].ch, 84, { dir: i ? -1 : 1, mood: won ? "happy" : st.s[i] < st.s[1 - i] ? "sad" : "" })); $("endN" + i).textContent = App.names[i]; });
  $("endS0").textContent = a; $("endS1").textContent = b;
  const s0 = st.stats[0], s1 = st.stats[1];
  const rows = [[t("stat.shots"), s0.shots, s1.shots], [t("stat.headers"), s0.heads, s1.heads], [t("stat.supers"), s0.supers, s1.supers], [t("stat.pus"), s0.pus, s1.pus], [t("stat.stomps"), s0.stomps, s1.stomps]].filter(row => row[1] + row[2] > 0);
  $("endStats").innerHTML = rows.map(([l, x, y]) => `<span class="st"><span class="v">${esc(x)}</span><span class="lbl">${esc(l)}</span><span class="v r">${esc(y)}</span></span>`).join("");
  setRewards(r.lines, r.pending);
  r.achs.forEach((ac, n) => setTimeout(() => { toast(t("ach.toast", { name: ac.name, n: ac.reward }), "i-star", true); A.sfx("levelup"); }, 900 + n * 1200));
  if (r.ups.length) levelNews(r.ups);
  if (r.runInfo === "record") whenFree(700, () => toast(t("end.newRecord"), "i-inf", true));
  if (r.career && r.career.gained) whenFree(700, () => toast(t("career.newStars", { n: r.career.gained }), "i-star", true));
  if (r.career && r.career.leagueDone) whenFree(1900, () => toast(r.career.unlocked >= 0 ? t("career.unlocked", { name: CAREER[r.career.unlocked].name }) : t("career.allDone"), "i-trophy", true));
  const again = $("btnEndAgain"), note = $("endNote"), menu = $("btnEndMenu");
  note.textContent = ""; again.hidden = false; again.disabled = false; again.className = "btn yellow big";
  menu.textContent = t("end.menu");
  switch (App.mode) {
    case "cup": case "endless": again.textContent = t(App.run && !App.run.done ? "ui.next" : "ui.done"); break;
    case "guest": again.textContent = t("end.rematchAsk"); note.textContent = t("end.hostStarts"); menu.textContent = t("end.leave"); break;
    case "host": again.textContent = t("end.rematch"); menu.textContent = t("end.lobby"); break;
    case "daily": again.textContent = t("end.again"); break;
    case "career": again.textContent = t("ui.next"); break;
    default: again.textContent = t(App.cfg.first && r.win ? "end.nextMatch" : "end.rematch");
  }
  const goal = App.mode === "cpu" && toNextHead(S.level, S.xp);   // auf Level 1: was als Nächstes kommt
  if (goal) note.textContent = t(goal.any ? "end.headGame" : goal.n > 1 ? "end.headWins" : "end.headWin", { n: goal.n });
  if (App.mm) { again.textContent = t("end.nextOpp"); menu.textContent = t("end.menu"); note.textContent = t(App.mm.mode === "ranked" ? "end.bookingRating" : "end.bookingResult"); }
  if (r.left) note.textContent = t(App.mm.mode === "ranked" ? "end.leftRanked" : "end.leftCasual");
  $("btnEndShare").hidden = !!r.left;   // noch kein Ergebnis zum Teilen
  showScreen("end");
  endFriends();
  rematchHint();
}

// Knöpfe verdrahten und bei der Navigation anmelden (einmal beim Start)
export function initEnd() {
  $("btnEndAgain").onclick = endAgain;
  $("btnEndMenu").onclick = endMenu;
  $("btnEndShare").onclick = shareResult;
}
