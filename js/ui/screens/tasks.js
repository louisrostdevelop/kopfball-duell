// Tagesaufgaben und Tages-Challenge
import { arenaById, charById, DIFFS } from "../../content/config.js";
import { matchLen } from "../../core/physics.js";
import { S, save, tasks, weekly } from "../../app/profile.js";
import { chestEl } from "./chests.js";

// Ende der Woche (Montag 00:00 UTC)
const weekEnd = () => { const d = new Date(), day = d.getUTCDay() || 7; return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 8 - day); };
import { avatarCanvas } from "../render/art.js";
import { dailyChallenge } from "../../app/modes.js";
import { $, esc, svg } from "../dom.js";
import { dailyBriefing } from "./run.js";
import { registerScreen } from "../nav.js";
import { passButton } from "./pass.js";
import { t } from "../../content/i18n.js";

/** Balken mit Zahl */
export const progress = ({ prog, n }) => `<div class="tk-prog"><div class="prog"><i style="width:${Math.round(prog / n * 100)}%"></i></div><small>${prog}/${n}</small></div>`;

export function tasksScreen() {
  passButton();
  const c = dailyChallenge(), o = charById(c.opp), card = $("challengeCard");
  card.innerHTML = `<div class="ch-head">${svg("i-cal")}<h3>${t("mode.daily.name")}</h3></div>`;
  const row = document.createElement("div"); row.className = "ch-row";
  row.append(avatarCanvas(c.opp, 76, { dir: -1, mood: "angry" }));
  row.insertAdjacentHTML("beforeend", `<ul><li>${t("ch.opp", { name: o.name, diff: DIFFS[c.diff].name })}</li><li>${t("ch.arena", { name: arenaById(c.arena).name })}</li><li>${t("ch.rules", { name: c.presetName, len: matchLen(c.rules).win ? t("home.upTo", { n: matchLen(c.rules).win }) : t("career.secs", { n: 60 }) })}</li></ul>`);
  card.append(row);
  if (c.done) card.insertAdjacentHTML("beforeend", `<div class="done">${t("mode.daily.done")} ✓</div>`);
  const b = document.createElement("button"); b.className = "btn yellow big"; b.innerHTML = c.done ? t("tasks.playAgain") : `<span class="coin"></span>${t("tasks.get", { n: c.reward })}`;
  b.onclick = () => { S.mode = "daily"; save(); dailyBriefing(); };
  card.append(b);
  const icons = { wins: "i-trophy", goals: "i-ball", headGoals: "i-ball", supers: "i-bolt", pus: "i-gift", stomps: "i-users", online: "i-globe", hard: "i-crown", cupRound: "i-trophy" };
  const wk = weekly(), left = Math.max(1, Math.ceil((weekEnd() - Date.now()) / 864e5)), wicons = { ...icons, heads: "i-swap", career: "i-star", clean: "i-check" };
  $("weekList").innerHTML = wk.list.map(w => `<div class="task${w.done ? " done" : ""}"><span class="tk-ic">${svg(w.done ? "i-check" : wicons[w.id] || "i-star")}</span><div class="tk-main"><b>${esc(w.text)}</b>${progress(w)}</div><span class="tk-rw">${w.done ? "✓" : `<span class="coin"></span>${w.reward}`}</span></div>`).join("");
  const all = wk.list.every(w => w.done), wc = $("weekChest"); wc.innerHTML = "";
  wc.append(chestEl("silver", 44));
  wc.insertAdjacentHTML("beforeend", `<span>${all ? t("week.chestGot") : t("week.chest", { n: wk.list.filter(w => w.done).length })}</span><em>${t("week.left", { n: left })}</em>`);
  $("taskList").innerHTML = tasks().map(tk => `<div class="task${tk.done ? " done" : ""}"><span class="tk-ic">${svg(tk.done ? "i-check" : icons[tk.id] || "i-star")}</span><div class="tk-main"><b>${esc(tk.text)}</b>${progress(tk)}</div><span class="tk-rw">${tk.done ? "✓" : `<span class="coin"></span>${tk.reward}`}</span></div>`).join("");
}

// Knöpfe verdrahten und bei der Navigation anmelden (einmal beim Start)
export function initTasks() {
  registerScreen("tasks", { show: tasksScreen });
  // Kleine Bildschirme: Heute / Woche umschalten
  $("taskTabs").onclick = e => { const b = e.target.closest("button"); if (!b) return; document.querySelector(".taskwrap").dataset.tab = b.dataset.tab; $("taskTabs").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); };
}
