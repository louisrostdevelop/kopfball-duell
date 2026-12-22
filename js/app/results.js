// Spielende: Belohnungen, Serien, Revanche, Teilen
import { charById, COL, DIFFS, W } from "../content/config.js";
import { addCoins, addXP, challenge, challengeDone, checkAch, grantChest, masteryProgress, S, save, taskProgress, weeklyProgress } from "./profile.js";
import { cosById } from "../content/cosmetics.js";

import { fx } from "../ui/render/render.js";
import { beginMatch, quitToMenu } from "./game.js";
import { endlessOpp } from "./modes.js";
import { backToLobby, hostStart, netEnded } from "./online.js";
import { afterRemote, stopRb } from "./rbnet.js";
import { sessionRole, touchSession } from "./session.js";
import { App, myIdx, vsCpu } from "./state.js";
import { cleanStats } from "./netcode.js";
import { $, copyText, shareOrCopy, toast } from "../ui/dom.js";
import { shareCard } from "../ui/sharecard.js";
import { trophyModal } from "../ui/modals.js";
import { cupLine, showEnd } from "../ui/screens/end.js";
import { runScreen } from "../ui/screens/run.js";
import { careerScreen } from "../ui/screens/career.js";
import { careerKey, recordResult } from "../core/career.js";
import { CUP_BONUS, today } from "../core/economy.js";
import { CAREER } from "../content/career.js";
import { audio as A, net as Net, platform } from "./services.js";
import { careerNotice, cupBonusOpen, online as serverOn, reportMatch, serverMode, submitEndless } from "./account.js";
import { refreshTop } from "../ui/screens/home.js";
import { again as mmAgain, leave as mmLeave, reportResult } from "./matchmaking.js";
import { t } from "../content/i18n.js";
import { matchEnded } from "./track.js";

// Meisterschaft: neue Stufe melden
function masteryToast(m, n = 0) {
  const c = charById(m.head.replace(/^head:/, "")), it = m.item && cosById(m.item);
  setTimeout(() => { toast(t("mastery.reached", { name: c.name, n: m.stage, item: it ? it.name : t("chest." + m.chest) }), "i-crown", true); A.sfx("levelup"); }, 1600 + n * 1300);
}

export function seriesKey() {
  if (App.mode === "local") return "local";
  if (App.mode === "host" || App.mode === "guest") return "net:" + (App.opp ? App.opp.name : "");
  if (App.mode === "cpu") return "cpu:" + App.st.p[1].ch;
  return null;
}

export function seriesText() {
  const k = seriesKey(); if (!k || !App.series[k]) return "";
  const s = App.series[k]; if (s[0] + s[1] === 0) return "";
  return t("end.series", { a: s[0], b: s[1] });
}

/**
 * Spiel ist abgepfiffen (online: endgültig), die Wertung aber noch nicht gelaufen (loop.js wartet 900 ms aufs Ergebnis):
 * jetzt werten, bevor das Spiel verlassen wird (Gegenseite weg, Lobby, Revanche, Neustart, Menü). Sonst ginge das
 * Ergebnis verloren oder würde in der Gegnersuche als Aufgabe gemeldet.
 */
export function settlePending() {
  const p = App.endPend;
  if (!p || p.mode !== App.mode || (App.rb || App.st) !== p.s0) return;
  if ((App.mode === "host" || App.mode === "guest") && !netEnded()) return;
  App.endPend = null;
  matchEnd(p.key);
}

/** key: Kennung des Spiels, das gewertet wird (online; vom Planen festgehalten, App.matchKey kann schon neu sein) */
export function matchEnd(key = App.matchKey) {
  // online je Spiel nur einmal werten (nach einer Wiederaufnahme kann der Abpfiff ein zweites Mal kommen)
  // (Kennung je Spiel vom Host; die Spiel-Nr. allein kann nach einem Host-Neustart wiederkommen)
  // Schon gewertet: nur das Ergebnis zeigen, nichts ein zweites Mal buchen
  const st = App.st, me = myIdx(), op = me >= 0 ? 1 - me : -1;
  if (App.mode === "host" || App.mode === "guest") {
    key = key || "";
    if (key && App.endedKey === key) { showEnd({ win: me >= 0 && st.s[me] > st.s[op], me, lines: [], ups: [], achs: [], runInfo: null, career: null }); if (App.mm) $("endNote").textContent = ""; return; }
    App.endedKey = key;
    if (key && sessionRole()) touchSession({ endedKey: key });   // auch über einen Neustart: nie doppelt buchen
  }
  matchEnded(true);
  const [a, b] = st.s, k = seriesKey();
  if (k) { App.series[k] = App.series[k] || [0, 0]; if (a > b) App.series[k][0]++; else if (b > a) App.series[k][1]++; }
  const win = me >= 0 && st.s[me] > st.s[op];
  const myS = me >= 0 ? cleanStats(st.stats)[me] : null;   // online kam der Startzustand (mit Statistik) vom Gegner: nur Zahlen
  const lines = [];
  let coins = 0;
  const add = (label, c) => { if (c) { coins += c; lines.push([label, c]); } };
  const m = DIFFS[(App.cfg && App.cfg.diff) ?? 1].coins;
  switch (App.mode) {
    case "cpu": add(t(win ? "rw.win" : "rw.played"), win ? Math.round(24 * m) : 7); break;
    case "cup": add(t(win ? "rw.cupWin" : "rw.out"), win ? Math.round(24 * m) : 7); break;
    case "career": add(t(win ? "rw.win" : "rw.played"), win ? Math.round(24 * m) : 7); break;
    case "endless": add(t(win ? "rw.win" : "rw.played"), win ? Math.round(21 * m) : 6); break;
    case "daily": { const c = challenge(App.cfg.day); add(t(win ? "rw.win" : "rw.played"), win ? 24 : 7); if (win && !c.done) { add(t("rw.daily"), c.reward); challengeDone(c.date); } break; }
    case "host": case "guest": add(t(win ? "rw.onlineWin" : "rw.online"), win ? 42 : 15); break;
    case "local": add(t("rw.local"), 12); break;
  }
  // Wie api.report_cpu_match: Tore zählen gegen den Computer und zu zweit, online gibt es nur Sieg/Niederlage (game.settle)
  // Münzen für jedes Tor auf der Anzeige; Eigentore des Gegners zählen sonst nirgends als eigene (myS.goals ist ohne sie)
  if (me >= 0 && st.s[me] && !["host", "guest"].includes(App.mode)) add(t("rw.goals", { n: st.s[me] }), st.s[me] * 5);
  if (win && st.s[op] === 0 && !["host", "guest"].includes(App.mode)) add(t("rw.cleanSheet"), 12);
  // Läufe
  let runInfo = null, bonus = 0;
  const runWins = App.run && App.run.kind === "endless" ? App.run.streak : 0;   // vor diesem Spiel
  if (App.run && App.run.kind === "cup" && App.mode === "cup") {
    const r = App.run; r.res[r.round] = { s: [a, b], win };
    if (win) { r.round++; if (r.round >= r.ops.length) { r.done = true; runInfo = "cup"; S.cupBest = 3; if (cupBonusOpen()) { bonus = CUP_BONUS; S.cupDay = today(); } } } else r.done = true;
  }
  if (App.run && App.run.kind === "endless" && App.mode === "endless") {
    const r = App.run;
    if (win) { r.streak++; r.next = endlessOpp(r.streak); S.endlessBest = Math.max(S.endlessBest, r.streak); } else { r.done = true; if (r.streak > r.best0) runInfo = "record"; }
  }
  // Karriere: Sterne eintragen (nie weniger als vorher)
  let career = null;
  if (App.mode === "career" && App.career && me >= 0) {
    career = recordResult(S.career, App.career.li, App.career.gi, st.s[me], st.s[op]);
    S.career = career.prog;
    // Liga-Bonus: mit Server bucht ihn der Server (Meldung kommt mit der Antwort), sonst gleich hier
    if (career.leagueDone && !serverOn()) { add(t("career.bonusLine", { name: CAREER[App.career.li].name }), CAREER[App.career.li].bonus.coins); grantChest(CAREER[App.career.li].chest, "career", CAREER[App.career.li].id); }
  }
  addCoins(coins + bonus);
  // XP (ohne Pokal-Bonus) doppelt so viel wie Münzen (plus fester Sockel je Spiel): Level kommen unabhängig vom Münzertrag zügig
  const ups = addXP(Math.round(coins * 2) + 15);
  S.stats.games++;
  if (win) S.stats.wins++;
  if (myS) ["goals", "headGoals", "pus", "stomps", "supers"].forEach(f => S.stats[f] += myS[f]);
  const online = App.mode === "guest" || App.mode === "host";
  const inc = myS ? { wins: win ? 1 : 0, goals: myS.goals, headGoals: myS.headGoals, supers: myS.supers, pus: myS.pus, stomps: myS.stomps, online: online ? 1 : 0, hard: win && vsCpu() && (App.cfg.diff ?? 1) >= 2 ? 1 : 0, cupRound: win && App.mode === "cup" ? 1 : 0 } : { pus: st.stats[0].pus + st.stats[1].pus, stomps: st.stats[0].stomps + st.stats[1].stomps };
  if (myS) masteryProgress(st.p[me].ch, win, myS.goals, myS.supers).forEach(masteryToast);
  if (myS) weeklyProgress({ wins: win ? 1 : 0, goals: myS.goals, supers: myS.supers, headGoals: myS.headGoals, career: App.mode === "career" ? 1 : 0, clean: win && st.s[op] === 0 ? 1 : 0, online: online ? 1 : 0 }, "head:" + st.p[me].ch)
    .forEach((w, n) => setTimeout(() => { toast(t("week.done", { text: w.text, n: w.reward }), "i-cal", true); A.sfx("coin"); }, 900 + n * 1300));
  taskProgress(inc).forEach((task, n) => setTimeout(() => { toast(t("task.done", { text: task.text, n: task.reward }), "i-tasks", true); A.sfx("coin"); }, 600 + n * 1300));
  const achs = me >= 0 ? checkAch({ win, myGoals: myS.goals, conceded: st.s[op], superGoals: myS.superGoals, lastSec: myS.lastSecGoals, longGoals: myS.longGoals, maxDeficit: App.maxDef, cupWon: runInfo === "cup", diff: App.cfg.diff, mode: online ? "online" : ["cup", "career", "endless", "daily"].includes(App.mode) ? "cpu" : App.mode }) : checkAch({});
  save();
  showEnd({ win, me, lines, ups, achs, runInfo, career });
  if (bonus) cupLine(bonus);
  if (App.mm && online) {
    const mm = App.mm;
    reportResult([a, b], (Date.now() - (App.t0 || Date.now())) / 1000).then(mm.show = res => {   // mm.show: auch für ein nachgereichtes Ergebnis
      if (App.mm !== mm || App.screen !== "end") { if (res && res.status === "settled") refreshTop(); return; }
      const note = $("endNote"), r = res && res.result;
      if (res && res.status === "settled" && r) {
        const side = mm.role === "host" ? "p1" : "p2", d = r.mmr ? r.mmr[side] : side === "p1" ? r.mmrDelta : -r.mmrDelta;
        const why = r.mmrDelta === 0 ? " " + t("mm.pairLimit") : d >= 0 && d < Math.abs(r.mmrDelta) ? " " + t("mm.provisional") : "";
        note.textContent = mm.mode === "ranked" ? t("mm.rating", { d: (d >= 0 ? "+" : "") + d }) + why : t("mm.booked");
        if (mm.mode === "ranked" && d) toast(t("mm.rating", { d: (d > 0 ? "+" : "") + d }), "i-crown", d > 0);
      } else if (res && res.status === "disputed") note.textContent = t("mm.disputed");
      else if (res && res.status === "waiting") note.textContent = t("mm.waiting");
      else if (res && res.status === "queued") note.textContent = t("mm.queued");
      else if (res && res.status === "void") note.textContent = t("mm.notCounted");
      else note.textContent = t("mm.reportFailed");
      refreshTop();
    });
  }
  const endlessFinal = App.run && App.run.kind === "endless" && App.mode === "endless" && App.run.done ? App.run.streak : 0;
  if (serverOn() && serverMode(App.mode)) {
    const mode = serverMode(App.mode);
    const facts = myS ? [myS.goals >= 3 && "hattrick", myS.superGoals > 0 && "supergoal", myS.lastSecGoals > 0 && "lastsec", myS.longGoals > 0 && "longshot", win && App.maxDef >= 2 && "comeback", runInfo === "cup" && "cup"].filter(Boolean) : [];
    reportMatch({
      mode, won: win, ...(App.mode === "career" && App.career ? { stage: careerKey(App.career.li, App.career.gi) } : {}), ...(App.mode === "endless" ? { run: runWins } : {}), ...(App.mode === "daily" ? { day: App.cfg.day } : {}), goals: me >= 0 ? st.s[me] : 0, conceded: me >= 0 ? st.s[op] : 0,
      duration: Math.round(Math.min(900, (Date.now() - (App.t0 || Date.now())) / 1000)), head: "head:" + (me >= 0 ? st.p[me].ch : S.char), diff: App.cfg.diff ?? 1,
      stats: myS ? { headGoals: myS.headGoals, pus: myS.pus, stomps: myS.stomps, supers: myS.supers, gifted: Math.max(0, st.s[me] - myS.goals) } : {}, facts, cup: App.mode === "cup",
    }).then(res => {
      if (endlessFinal) submitEndless(endlessFinal);   // nach der Meldung: der Server zählt die Siege
      if (!res) return;
      careerNotice(res);
      if (runInfo === "cup" && App.st === st && App.screen === "end") cupLine(res.cupBonus || 0);   // der Server entscheidet
      (res.mastery || []).forEach(masteryToast);
      // Training bringt auf dem Server nie etwas (dort capReached): kein Hinweis aufs Tageslimit
      if (mode !== "train") {
        if (res.capReached) toast(t("cap.reached"), "i-lock");
        else if (res.coinsBeforeCap > res.coins) toast(t("cap.soft"), "i-clock");
      }
      refreshTop();
    });
  }
  A.sfx(me < 0 || win ? "win" : "lose");
  if (win || me < 0) fx.burst("goal", W / 2, 300, { col: COL.gold });
}

export function endAgain() {
  A.sfx("click");
  if (App.mm) { afterRemote(() => { stopRb(); mmAgain().catch(() => mmLeave()); }); return; }   // altes Spiel ist abgeschlossen
  if (App.mode === "career") { careerScreen(); return; }
  if (App.mode === "cup" || App.mode === "endless") { if (App.run && App.run.done && App.run.kind === "cup" && App.run.round >= 3) trophyModal(); runScreen(); return; }
  if (App.mode === "guest") { Net.send({ t: "rematch" }); $("endNote").textContent = t("end.rematchSent"); $("btnEndAgain").disabled = true; return; }
  if (App.mode === "host") { afterRemote(hostStart); return; }
  beginMatch({ ...App.lastCfg, chars: [...App.lastCfg.chars] });
}

// Rollback: erst gehen, wenn die Gegenseite auch abpfeifen kann (afterRemote, höchstens 3 s), sonst bliebe sie ohne Ergebnis
export function endMenu() { A.sfx("click"); afterRemote(() => { if (App.mm) { mmLeave(); return; } if (App.mode === "host") { Net.send({ t: "lobby" }); backToLobby(); return; } quitToMenu(); }); }

function shareText() {
  const st = App.st, me = myIdx(), url = platform.publicUrl();
  if (me >= 0) { const w = st.s[me] > st.s[1 - me]; return t(w ? "share.won" : "share.lost", { a: st.s[me], b: st.s[1 - me], opp: App.names[1 - me], url }); }
  return t("share.local", { p1: App.names[0], a: st.s[0], b: st.s[1], p2: App.names[1], url });
}

// Bild schon beim Öffnen des Ergebnis-Bildschirms zeichnen: Safari erlaubt das Teilen-Menü nur direkt nach dem Antippen
let shareImg = null;
export function prepareShare() {
  shareImg = null;
  const st = App.st, cfg = App.cfg || {};
  if (!st || !cfg.chars) return;
  const job = { file: null };
  shareImg = job;
  shareCard({ chars: cfg.chars, names: App.names, score: [...st.s], me: myIdx(), frames: (cfg.cos || []).map(c => c && c.frame), url: new URL(platform.publicUrl(), "https://headstars.app").host || "headstars.app" })   // i18n-ok: Adresse
    .then(blob => { if (blob) job.file = new File([blob], "headstars.png", { type: "image/png" }); })   // i18n-ok: Dateiname
    .catch(() => {});
}

export function shareResult() {
  const text = shareText(), file = shareImg && shareImg.file;
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text, title: "Headstars" }).catch(() => {}); return; }   // i18n-ok: Marke
  if (file && !navigator.share) {
    // Rechner ohne Teilen-Menü: Bild herunterladen, Text kopieren
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    copyText(text); toast(t("share.saved"), "i-check");
    return;
  }
  shareOrCopy({ title: "Headstars", text });   // i18n-ok: Marke
}
