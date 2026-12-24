// Endbildschirm
import { avatarCanvas } from "../render/art.js";
import { App } from "../../app/state.js";
import { $, esc, longTitle, svg, toast } from "../dom.js";
import { levelModal, openLevelChest } from "../modals.js";
import { chestEl } from "./chests.js";
import { showScreen } from "../nav.js";
import { audio as A } from "../../app/services.js";
import { S } from "../../app/profile.js";
import { endAgain, endMenu, prepareShare, shareResult } from "../../app/results.js";
import { t } from "../../content/i18n.js";
import { ARENAS, DIFFS } from "../../content/config.js";
import { rematchHint } from "../../app/online.js";
import { goesOn } from "../../app/modes.js";
import { serienEnde } from "../../app/modi.js";
import { endFriends } from "./friends.js";
import { toNextHead } from "../../core/first.js";

const el = (cls, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; return d; };
const bar = (a, b) => `<span class="xpbar"><i style="width:${Math.round(Math.min(1, a / b) * 100)}%"></i></span>`;
/** Fortschritt: Text, Balken, Zahl (a/b) */
const progRow = (cls, icon, text, a, b) => el("rw-prog " + cls, `${icon ? svg(icon) : ""}<span>${text}</span>${bar(a, b)}<em>${a >= b ? "✓" : `${a}/${b}`}</em>`);

const LATE_MS = 900;   // erst das Ergebnis, dann Level und Belohnungen
let sounds = [], seen = new Set(), lateTo = 0;
/**
 * Abrechnung zeichnen (results.js billView): Summe mit Kisten und Juwelen, woher die Münzen kommen, dann Level, Pass und
 * Aufgaben. Kommt mehrmals: nach dem Abpfiff und wenn der Server gebucht hat; schon Gezeigtes erscheint dann ohne Bewegung
 */
export function setRewards(v) {
  const rw = $("endRewards"); rw.innerHTML = ""; rw.className = "rewards";
  sounds.forEach(clearTimeout); sounds = [];
  if (!v || !(v.lines.length || v.items.length)) return;
  rw.classList.toggle("pending", !!v.pending);
  const late = Math.max(0, lateTo - performance.now()) / 1000; rw.classList.toggle("late", late > 0); rw.style.setProperty("--late", late + "s");
  const sum = v.lines.reduce((n, l) => n + l.coins, 0), top = el("rw-sum", sum ? `<span class="coin"></span><strong>+${sum}</strong>` : "");
  if (v.gems) top.insertAdjacentHTML("beforeend", `<span class="gem"></span><strong>+${v.gems}</strong>`);
  for (const tier of new Set(v.chests)) {
    const n = v.chests.filter(x => x === tier).length, c = el("rw-chest"); c.title = t("chest." + tier);
    c.append(chestEl(tier, 30)); if (n > 1) c.insertAdjacentHTML("beforeend", `<strong>×${n}</strong>`);
    top.append(c);
  }
  const src = el("rw-src"); let n = 0;
  const show = d => { const key = d.textContent; if (!seen.has(key)) { const s = late + 0.1 + n++ * 0.12; d.style.animationDelay = s + "s"; sounds.push(setTimeout(() => A.sfx("coin"), s * 1000)); } else d.classList.add("still"); seen.add(key); src.append(d); };
  for (const l of v.lines) { const d = el("rw-line" + (l.wide || l.text.length > 16 ? " wide" : ""), `<b>+${l.coins}</b><span>${l.icon ? svg(l.icon) : ""}${esc(l.text)}</span>`); if (l.cup) d.dataset.cup = ""; show(d); }
  if (v.headXp) show(el("rw-line", `<span>${svg("i-user")}${t("rw.headXp", { n: v.headXp })}</span>`));
  if (v.items.length) show(el("rw-line wide new", `<span>${svg("i-gift")}${esc(t("rw.new", { list: v.items.join(", ") }))}</span>`));
  const up = v.levels.length > 0 && !v.pending, lv = progRow("xpwrap" + (up ? " up" : ""), "", t("level.title", { n: v.level.n }), v.level.xp, v.level.need);
  if (up && v.levelChest) {
    const b = document.createElement("button"); b.className = "btn small yellow"; b.id = "btnEndChest"; b.innerHTML = svg("i-chest") + t("level.openChest");
    b.onclick = () => { A.sfx("click"); b.remove(); openLevelChest(v.level.n); };
    lv.append(b);
  } else { const c = chestEl(v.level.chest, 26); c.title = t("chest." + v.level.chest); lv.append(c); }
  rw.append(top, src, lv);
  if (v.pass) rw.append(progRow("passrow", "i-crown", t("html.pass.saisonPass") + (v.pass.gain ? ` <b>+${v.pass.gain}</b>` : ""), v.pass.points, v.pass.next));
  for (const x of v.tasks) rw.append(progRow("taskrow" + (x.done ? " done" : ""), "i-tasks", esc(x.text), x.prog, x.n));
  if (up && !seen.has("up")) { seen.add("up"); sounds.push(setTimeout(() => A.sfx("levelup"), late * 1000)); }
}

/** Meldungen nach dem Spiel gleich zeigen (Endbildschirm oder schon im Menü); ist man schon im nächsten Spiel (Revanche,
 *  auch pausiert), kommen sie danach im Menü */
export const whenFree = (ms, fn) => setTimeout(() => { if (App.screen !== null && App.screen !== "pause") fn(); else (App.afterMatch ||= []).push(fn); }, ms);
/** Neue Level, wenn die Ergebniskarte sie nicht mehr zeigt: Dialog und freigeschaltete Arenen */
export function levelNews(ups) {
  whenFree(1500, () => levelModal(ups[ups.length - 1]));
  ARENAS.filter(x => x.level && ups.includes(x.level)).forEach((ar, n) => whenFree(2600 + n * 1200, () => toast(t("arena.unlocked", { name: ar.name }), "i-stadium", true)));
}

export function showEnd(r) {
  const st = App.st, [a, b] = st.s, me = r.me, serie = serienEnde();   // Serie entschieden: Überschrift und großer Stand gelten ihr, das letzte Spiel steht klein darunter
  prepareShare();
  const ttl = $("endTitle");
  if (me < 0) { ttl.textContent = a === b ? t("end.draw") : t("end.wins", { name: App.names[a > b ? 0 : 1] }); ttl.className = "ribbon gold"; }
  else if (r.win) { ttl.textContent = r.runInfo === "cup" ? t("trophy.title") : t("end.win"); ttl.className = "ribbon" + (r.runInfo === "cup" ? " gold" : ""); }
  else { ttl.textContent = a === b ? t("end.draw") : t("end.loss"); ttl.className = "ribbon " + (a === b ? "draw" : "lose"); }
  if (serie) { ttl.textContent = t(r.win ? "serie.gewonnen" : "serie.verloren"); ttl.className = "ribbon " + (r.win ? "gold" : "lose"); }
  if (r.left) { ttl.textContent = t("end.oppLeft"); ttl.className = "ribbon draw"; }   // noch nicht entschieden
  ttl.closest(".endcard").dataset.tone = /gold/.test(ttl.className) ? "gold" : /lose/.test(ttl.className) ? "lose" : /draw/.test(ttl.className) ? "draw" : "win";
  ttl.className += longTitle(ttl.textContent);
  [0, 1].forEach(i => { const av = $("endAv" + i); av.innerHTML = ""; const won = st.s[i] > st.s[1 - i]; av.append(avatarCanvas(st.p[i].ch, 84, { dir: i ? -1 : 1, mood: won ? "happy" : st.s[i] < st.s[1 - i] ? "sad" : "" })); $("endN" + i).textContent = App.names[i]; });
  [$("endS0").textContent, $("endS1").textContent] = serie || [a, b];
  const s0 = st.stats[0], s1 = st.stats[1];
  const rows = [[t("stat.shots"), s0.shots, s1.shots], [t("stat.headers"), s0.heads, s1.heads], [t("stat.supers"), s0.supers, s1.supers], [t("stat.pus"), s0.pus, s1.pus], [t("stat.stomps"), s0.stomps, s1.stomps]].filter(row => row[1] + row[2] > 0);
  if (serie) rows.unshift([t("serie.letztes"), a, b]);
  $("endStats").classList.toggle("serie", !!serie);
  $("endStats").innerHTML = rows.map(([l, x, y]) => `<span class="st"><span class="v">${esc(x)}</span><span class="lbl">${esc(l)}</span><span class="v r">${esc(y)}</span></span>`).join("");
  seen = new Set(); lateTo = performance.now() + LATE_MS; setRewards(r.rewards);
  const again = $("btnEndAgain"), note = $("endNote"), menu = $("btnEndMenu");
  note.textContent = ""; again.hidden = false; again.disabled = false; again.className = "btn yellow big";
  menu.textContent = t("end.menu");
  switch (App.mode) {
    case "cup": case "endless": again.textContent = t(App.run && !App.run.done ? "ui.next" : "ui.done"); break;
    case "guest": again.textContent = t(serie ? "serie.neu" : "end.rematchAsk"); note.textContent = t("end.hostStarts", { knopf: t(serie ? "serie.neu" : "end.rematch") }); menu.textContent = t("end.leave"); break;
    case "host": again.textContent = t(serie ? "serie.neu" : "end.rematch"); menu.textContent = t("end.lobby"); break;
    case "daily": again.textContent = t("end.again"); break;
    case "career": again.textContent = t("ui.next"); break;
    default: again.textContent = t(goesOn(App.cfg) && r.win ? "end.nextMatch" : "end.rematch");
  }
  const goal = App.mode === "cpu" && toNextHead(S.level, S.xp);   // auf Level 1: was als Nächstes kommt
  if (goal) note.textContent = t(goal.any ? "end.headGame" : goal.n > 1 ? "end.headWins" : "end.headWin", { n: goal.n });
  else if (App.mode === "cpu" && b - a >= 3 && App.cfg.diff > 0) note.textContent = t("end.tryEasy", { name: DIFFS[0].name });   // hoch verloren: wie es leichter geht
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
