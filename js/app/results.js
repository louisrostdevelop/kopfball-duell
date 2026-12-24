// Spielende: Belohnungen, Serien, Revanche, Teilen
import { ACHIEVEMENTS, charById, COL, DIFFS, W } from "../content/config.js";
import { addCoins, addXP, challenge, challengeDone, checkAch, grantChest, masteryProgress, S, save, taskProgress, weeklyProgress } from "./profile.js";
import { cosById, levelCoins } from "../content/cosmetics.js";
import { gainedSince, snapshot } from "./receipt.js";

import { fx } from "../ui/render/render.js";
import { playAgain, quitToMenu } from "./game.js";
import { endlessOpp, goesOn, quickMatch } from "./modes.js";
import { coachOver } from "./first.js";
import { backToLobby, hostStart, netEnded } from "./online.js";
import { afterRemote, netState, rbBestState, stopRb } from "./rbnet.js";
import { sessionRole, touchSession } from "./session.js";
import { App, myIdx } from "./state.js";
import { cleanStats } from "./netcode.js";
import { $, copyText, shareOrCopy, toast } from "../ui/dom.js";
import { shareCard } from "../ui/sharecard.js";
import { trophyModal } from "../ui/modals.js";
import { levelNews, setRewards, showEnd, whenFree } from "../ui/screens/end.js";
import { runScreen } from "../ui/screens/run.js";
import { careerScreen } from "../ui/screens/career.js";
import { careerKey, recordResult } from "../core/career.js";
import { CUP_BONUS, matchXP, taskText, today, weeklyText } from "../core/economy.js";
import { CAREER } from "../content/career.js";
import { audio as A, net as Net, platform } from "./services.js";
import { careerNotice, coinsToday, countCoins, cupBonusOpen, friendGames, onNews, online as serverOn, reportMatch, serverMode, submitEndless, unsent } from "./account.js";
import { refreshTop } from "../ui/screens/home.js";
import { again as mmAgain, decided, leave as mmLeave, ratingText, reportResult, tellResult } from "./matchmaking.js";
import { t } from "../content/i18n.js";
import { matchEnded } from "./track.js";
import { friendGameOver } from "./friends.js";
import { confirmWaiting, onConfirm } from "../ui/captcha.js";
import { miniErgebnis, serieWerten } from "./modi.js";
import { SERIE_SIEGE, siege } from "../core/modi.js";
import { zeigeMini, zeigeSerie } from "../ui/screens/modi.js";

// Meisterschaft: neue Stufe melden
function masteryToast(m, n = 0) {
  const c = charById(m.head.replace(/^head:/, "")), it = m.item && cosById(m.item);
  setTimeout(() => { toast(t("mastery.reached", { name: c.name, n: m.stage, item: it ? it.name : t("chest." + m.chest) }), "i-crown", true); A.sfx("levelup"); }, 1600 + n * 1300);
}

// ---------- Abrechnung auf der Ergebniskarte ----------
// { was: Stand vor dem Spiel, lines: [[Text, Münzen]], cup, extra: Texte ohne Münzen, news: gebuchte Aufgaben und Erfolge,
//   pending: noch nicht gebucht, done: fertig abgerechnet }
let bill = null;
const newBill = (was, lines, pending) => ({ was, lines, cup: 0, extra: [], news: { tasks: [], weekly: [], achs: [] }, pending, done: false });
const onCard = b => !!b && b === bill && App.screen === "end";

/** Was die Karte zeigt. Solange nichts gebucht ist, nur die Münzen des Spiels (blass) und der Weg zum nächsten Level */
function billView(b) {
  if (b.void) return null;
  const g = gainedSince(b.was), { tasks, weekly, achs } = b.news, lines = b.lines.map(([text, coins]) => ({ text, coins }));
  if (b.cup) lines.push({ text: t("rw.trophy"), coins: b.cup, cup: true });
  tasks.forEach(x => lines.push({ text: taskText(x), coins: x.reward, icon: "i-tasks" }));
  weekly.forEach(x => lines.push({ text: weeklyText(x), coins: x.reward, icon: "i-cal" }));
  const got = ACHIEVEMENTS.filter(a => achs.includes(a.id));
  if (got.length > 2) lines.push({ text: t("rw.achs", { n: got.length, list: got.map(a => a.name).join(", ") }), coins: got.reduce((n, a) => n + a.reward, 0), icon: "i-star", wide: true });
  else got.forEach(a => lines.push({ text: a.name, coins: a.reward, icon: "i-star" }));
  g.levels.forEach(n => lines.push({ text: t("level.title", { n }), coins: levelCoins(n), icon: "i-crown" }));
  const items = [...b.extra, ...g.items, ...got.filter(a => a.item).map(a => cosById(a.item).name)];
  return { ...g, lines, items, pending: b.pending };
}
const addNote = text => { const n = $("endNote"); n.textContent = [n.textContent, text].filter(Boolean).join(" "); };
const paint = b => { if (onCard(b)) setRewards(billView(b)); };
/** Die Meldung wartet auf die Bestätigung im Kästchen (ui/captcha.js): sagen, solange es so ist */
function askConfirm(b) {
  const on = confirmWaiting() && !b.done;
  if (!onCard(b) || b.asked === on) return;
  b.asked = on; b.pending = on;
  if (on) addNote(t("rw.confirm")); else $("endNote").textContent = $("endNote").textContent.replace(t("rw.confirm"), "").trim();
  paint(b);
}
onConfirm(() => { if (bill && bill.report) askConfirm(bill); });

/** Aufgaben und Erfolge als Hinweise (nicht mehr auf der Ergebniskarte; mitten im Spiel erst danach) */
function sayNews({ tasks, weekly, achs }) {
  const say = [
    ...tasks.map(x => ["task.done", { text: taskText(x), n: x.reward }, "i-tasks", "coin"]),
    ...weekly.map(x => ["week.done", { text: weeklyText(x), n: x.reward }, "i-cal", "coin"]),
    ...ACHIEVEMENTS.filter(a => achs.includes(a.id)).map(a => ["ach.toast", { name: a.name, n: a.reward }, "i-star", "levelup"]),
  ];
  say.forEach(([key, p, icon, sfx], n) => whenFree(600 + n * 1300, () => { toast(t(key, p), icon, true); A.sfx(sfx); }));
}
// Vom Server gebucht: gehört auf die Karte, solange sie auf die Buchung wartet
onNews(n => {
  if (!onCard(bill) || bill.done) { sayNews(n); return; }
  for (const k of Object.keys(bill.news)) bill.news[k].push(...n[k]);
});
/** Wer die Karte schon verlassen hat, bekommt das Gesammelte als Hinweise */
function flush(b) { if (!b.told) { b.told = true; sayNews(b.news); } }

export function seriesKey() {
  if (App.mode === "local") return "local";
  if (App.mode === "host" || App.mode === "guest") return "net:" + (App.opp ? App.opp.name : "");
  if (App.mode === "cpu") return "cpu:" + App.st.p[1].ch;
  return null;
}

export function seriesText() {
  if (App.cfg?.serie && App.serie) { const [a, b] = siege(App.serie.stand); return t("serie.stand", { a, b, n: SERIE_SIEGE }); }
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
    if (key && App.endedKey === key) { bill = null; showEnd({ win: me >= 0 && st.s[me] > st.s[op], me, rewards: null, runInfo: null }); if (App.mm) $("endNote").textContent = ""; return; }
    App.endedKey = key;
    if (key && sessionRole()) touchSession({ endedKey: key });   // auch über einen Neustart: nie doppelt buchen
  }
  coachOver(true);
  matchEnded(true);
  if (App.mode === "host" || App.mode === "guest") friendGameOver(key, st.s[me], st.s[op]);
  if (App.cfg.mini && App.mode === "train") { zeigeMini(miniErgebnis()); return; }
  const serie = (App.mode === "host" || App.mode === "guest") && serieWerten(key);
  const [a, b] = st.s, k = seriesKey();
  if (k) { App.series[k] = App.series[k] || [0, 0]; if (a > b) App.series[k][0]++; else if (b > a) App.series[k][1]++; }
  const win = me >= 0 && st.s[me] > st.s[op];
  const myS = me >= 0 ? cleanStats(st.stats)[me] : null;   // online kam der Startzustand (mit Statistik) vom Gegner: nur Zahlen
  // Gegnersuche: der Server bucht erst, wenn beide gemeldet haben. Bis dahin zeigt das Ergebnis die Münzen als ausstehend
  const online = App.mode === "guest" || App.mode === "host", srv = serverOn(), wait = srv && online && !!App.mm, friend = online && !App.mm;
  const report = srv && !wait && !(friend && !friendGames()) ? serverMode(App.mode) : null;
  const was = snapshot(me >= 0 ? st.p[me].ch : null);
  let lines = [];
  let coins = 0, chal = 0;
  const add = (label, c) => { if (c) { coins += c; lines.push([label, c]); } };
  const m = DIFFS[(App.cfg && App.cfg.diff) ?? 1].coins;
  switch (App.mode) {
    case "cpu": add(t(win ? "rw.win" : "rw.played"), win ? Math.round(24 * m) : Math.round(7 * m)); break;
    case "cup": add(t(win ? "rw.cupWin" : "rw.out"), win ? Math.round(24 * m) : Math.round(7 * m)); break;
    case "career": add(t(win ? "rw.win" : "rw.played"), win ? Math.round(24 * m) : Math.round(7 * m)); break;
    case "endless": add(t(win ? "rw.win" : "rw.played"), win ? Math.round(21 * m) : Math.round(6 * m)); break;
    case "daily": { const c = challenge(App.cfg.day); add(t(win ? "rw.win" : "rw.played"), win ? 24 : 7); if (win && !c.done) { chal = c.reward; challengeDone(c.date); } break; }
    case "host": case "guest": add(t(win ? "rw.onlineWin" : "rw.online"), win ? 42 : 15); break;
    case "local": add(t("rw.local"), 12); break;
  }
  // Wie api.report_cpu_match: Tore zählen gegen den Computer und zu zweit, online gibt es nur Sieg/Niederlage (game.settle)
  // Münzen für jedes Tor auf der Anzeige; Eigentore des Gegners zählen sonst nirgends als eigene (myS.goals ist ohne sie),
  // deshalb stehen sie in einer eigenen Zeile
  if (me >= 0 && !["host", "guest"].includes(App.mode)) {
    const gifted = Math.min(st.s[me], cleanStats(st.stats)[op].ownGoals), own = st.s[me] - gifted;
    add(t("rw.goals", { n: own }), own * 5); add(t("rw.ownGoals", { n: gifted }), gifted * 5);
  }
  if (win && st.s[op] === 0 && !["host", "guest"].includes(App.mode)) add(t("rw.cleanSheet"), 12);
  // Tagesdeckel: nur zeigen, was der Server heute noch bucht. Alter Server ohne Freunde-Spiele: nichts versprechen
  const full = coins;
  if (srv && !wait) {
    coins = report ? coinsToday(full) : 0;
    if (coins < full) lines = coins ? [[lines[0][0], coins]] : [];
    if (report) countCoins(coins);
  }
  const xp = (full && !coins) || App.mode === "train" ? 0 : matchXP({ friend: online, full, coins, bonus: chal });
  if (chal) add(t("rw.daily"), chal);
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
  if (!wait) addCoins(coins + bonus);
  const ups = wait ? [] : addXP(xp);
  S.stats.games++;
  if (win) S.stats.wins++;
  if (myS) ["goals", "headGoals", "pus", "stomps", "supers"].forEach(f => S.stats[f] += myS[f]);
  if (myS && report && S.srvStats) for (const [f, v] of Object.entries({ games: 1, wins: win ? 1 : 0, goals: myS.goals, headGoals: myS.headGoals, pus: myS.pus, stomps: myS.stomps, supers: myS.supers })) S.srvStats[f] = (S.srvStats[f] || 0) + v;
  const inc = myS ? { wins: win ? 1 : 0, goals: myS.goals, headGoals: myS.headGoals, supers: myS.supers, pus: myS.pus, stomps: myS.stomps, online: online ? 1 : 0, hard: win && ["cpu", "cup", "career"].includes(App.mode) && (App.cfg.diff ?? 1) >= 2 ? 1 : 0, cupRound: win && App.mode === "cup" ? 1 : 0 } : { pus: st.stats[0].pus + st.stats[1].pus, stomps: st.stats[0].stomps + st.stats[1].stomps };
  const b0 = bill = newBill(was, lines, wait);
  b0.cup = bonus;
  const stages = myS ? masteryProgress(st.p[me].ch, win, myS.goals, myS.supers) : [];
  if (myS) b0.news.weekly = weeklyProgress({ wins: win ? 1 : 0, goals: myS.goals, supers: myS.supers, headGoals: myS.headGoals, career: App.mode === "career" ? 1 : 0, clean: win && st.s[op] === 0 ? 1 : 0, online: online ? 1 : 0 }, "head:" + st.p[me].ch);
  if (!srv || (report && myS)) b0.news.tasks = taskProgress(inc);
  b0.news.achs = (me >= 0 ? checkAch({ win, myGoals: myS.goals, conceded: st.s[op], superGoals: myS.superGoals, lastSec: myS.lastSecGoals, longGoals: myS.longGoals, maxDeficit: App.maxDef, cupWon: runInfo === "cup", diff: App.cfg.diff, mode: online ? "online" : ["cup", "career", "endless", "daily"].includes(App.mode) ? "cpu" : App.mode }) : checkAch({})).map(x => x.id);
  if (runInfo === "record") b0.extra.push(t("end.newRecord"));
  if (career && career.gained) b0.extra.push(t("career.newStars", { n: career.gained }));
  if (career && career.leagueDone) b0.extra.push(career.unlocked >= 0 ? t("career.unlocked", { name: CAREER[career.unlocked].name }) : t("career.allDone"));
  b0.report = !!report; b0.asked = false;
  b0.done = !wait && !report;   // sonst kommt noch die Antwort des Servers
  save();
  showEnd({ win, me, rewards: billView(b0), runInfo });
  if (report) askConfirm(b0);
  if (serie && !serie.zaehlt) addNote(t("serie.remis"));
  else if (serie) zeigeSerie(serie.stand);
  // Beim Verlassen gewertet (settlePending): die Karte war nie zu sehen
  setTimeout(() => { if (!onCard(b0)) { flush(b0); stages.forEach(masteryToast); if (ups.length) levelNews(ups); } }, 0);
  if (App.mm && online) {
    reportResult([a, b], (Date.now() - (App.t0 || Date.now())) / 1000).then(showVerdict(App.mm));
  }
  const endlessFinal = App.run && App.run.kind === "endless" && App.mode === "endless" && App.run.done ? App.run.streak : 0;
  if (report) {
    const mode = report;
    const facts = myS ? [myS.goals >= 3 && "hattrick", myS.superGoals > 0 && "supergoal", myS.lastSecGoals > 0 && "lastsec", myS.longGoals > 0 && "longshot", win && App.maxDef >= 2 && "comeback", runInfo === "cup" && "cup"].filter(Boolean) : [];
    reportMatch({
      mode, won: win, ...(App.mode === "career" && App.career ? { stage: careerKey(App.career.li, App.career.gi) } : {}), ...(App.mode === "endless" ? { run: runWins } : {}), ...(App.mode === "daily" ? { day: App.cfg.day } : {}), goals: me >= 0 ? st.s[me] : 0, conceded: me >= 0 ? st.s[op] : 0,
      duration: Math.round(Math.min(900, Math.max(App.cfg.first ? 15 : 0, (Date.now() - (App.t0 || Date.now())) / 1000))), head: "head:" + (me >= 0 ? st.p[me].ch : S.char), diff: friend ? 1 : App.cfg.diff ?? 1,
      stats: myS ? { headGoals: myS.headGoals, pus: myS.pus, stomps: myS.stomps, supers: myS.supers, gifted: Math.max(0, st.s[me] - myS.goals) } : {}, facts, cup: App.mode === "cup",
    }).then(res => {
      if (endlessFinal) submitEndless(endlessFinal);   // nach der Meldung: der Server zählt die Siege
      const shown = onCard(b0);
      if (!res) {   // Netz weg: wird nachgereicht. Abgelehnt: nichts gebucht
        if (unsent()) { b0.pending = true; if (shown) addNote(t("rw.later")); } else b0.void = true;
        b0.done = true; paint(b0);
        return;
      }
      const got = res.coins - (res.cupBonus || 0), league = res.career && res.career.bonus;
      if (got >= 0 && got !== coins) b0.lines = got > 0 ? [[(lines[0] || [t("rw.played")])[0], got]] : [];
      b0.cup = res.cupBonus || 0;   // der Server entscheidet
      if (league) b0.lines.push([t("career.bonusLine", { name: (CAREER.find(l => l.id === league.league) || { name: league.league }).name }), league.coins]);
      b0.done = true;
      if (shown) paint(b0); else { flush(b0); careerNotice(res); (res.mastery || []).forEach(masteryToast); }
      // Training bringt auf dem Server nie etwas (dort capReached): kein Hinweis aufs Tageslimit
      if (mode !== "train") {
        const cap = res.capReached ? "cap.reached" : res.coinsBeforeCap > res.coins ? "cap.soft" : "";
        if (cap && shown) addNote(t(cap)); else if (cap) toast(t(cap), "i-clock");
      }
      refreshTop();
    });
  }
  A.sfx(me < 0 || win ? "win" : "lose");
  if (win || me < 0) fx.burst("goal", W / 2, 300, { col: COL.gold });
}

/**
 * Gegnersuche: was der Server entschieden hat, auf die Ergebniskarte dieses Spiels. Bleibt als mm.show für ein Ergebnis, das
 * erst später kommt
 */
function showVerdict(mm) {
  const lv0 = S.level, b = bill;
  return (mm.show = res => {
    const rise = Array.from({ length: Math.max(0, S.level - lv0) }, (_, n) => lv0 + 1 + n);
    if (App.mm !== mm || !onCard(b)) {
      if (res && res.status === "settled" && rise.length) levelNews(rise);
      flush(b);
      if (res && res.status === "settled") refreshTop();
      if (res && mm.left) tellResult(mm, res);   // schon im Menü: die Karte hat es nur angekündigt
      return;
    }
    const note = $("endNote"), r = res && res.result, paid = r && r.rewarded ? r.rewarded[mm.role === "host" ? "p1" : "p2"] !== false : true;
    if (res && res.status === "settled" && paid) {
      if (mm.left && r && !decided(mm, r).won) b.lines = [[t("rw.online"), 15]];   // die Karte hatte den Sieg erwartet
      b.pending = false; b.done = true; paint(b);
    } else if (!res || !["waiting", "queued", "open"].includes(res.status)) { b.void = true; b.done = true; paint(b); }
    if (res && res.status === "settled" && r) {
      const side = mm.role === "host" ? "p1" : "p2", d = r.mmr ? r.mmr[side] : side === "p1" ? r.mmrDelta : -r.mmrDelta;
      note.textContent = mm.mode === "ranked" ? [ratingText(r, d), paid ? "" : t("mm.noReward")].filter(Boolean).join(" ") : t(paid ? "mm.booked" : "mm.noReward");
      if (mm.left) {   // die Karte ließ den Ausgang offen
        const x = decided(mm, r);
        note.textContent = [x.text, paid ? "" : t("mm.noReward")].filter(Boolean).join(" ");
        if (x.won) { $("endTitle").className = $("endTitle").className.replace(" draw", ""); $("endTitle").closest(".endcard").dataset.tone = "win"; }
      }
      if (mm.mode === "ranked" && d) toast(t("mm.rating", { d: (d > 0 ? "+" : "") + d }), "i-crown", d > 0);
    } else if (res && res.status === "disputed") note.textContent = t("mm.disputed");
    else if (res && res.status === "waiting") { if (!mm.left) note.textContent = t("mm.waiting"); }
    else if (res && res.status === "queued") note.textContent = t("mm.queued");
    else if (res && res.status === "void") note.textContent = t("mm.notCounted");
    else if (res && res.status === "offline") note.textContent = t("mm.selfOffline");
    else note.textContent = t("mm.reportFailed");
    refreshTop();
  });
}

/**
 * Gegnersuche: der Gegner ist mitten im Spiel weg. Als Aufgabe melden und die Ergebniskarte mit dem Stand zeigen. Ob es ein
 * Sieg wird, entscheidet der Server: meldet der Gegner nichts, nach ein paar Minuten; meldet er dasselbe, ist es ungültig
 */
export function oppLeft() {
  const mm = App.mm;
  App.st = netState(rbBestState()); App.st.ev = []; App.over = App.st;   // endgültiger Stand, das Spiel ist vorbei
  matchEnded(false); stopRb(); Net.close();
  App.endShown = true; App.endPend = null; App.lastRx = 0; App.replay = null; A.crowd(0);
  mm.left = true;
  bill = newBill(snapshot(App.st.p[myIdx()].ch), [[t("rw.onlineWin"), 42]], true);
  showEnd({ win: false, me: myIdx(), rewards: billView(bill), runInfo: null, left: true });
  reportResult([...App.st.s], (Date.now() - (App.t0 || Date.now())) / 1000, true).then(showVerdict(mm));
}

export function endAgain() {
  A.sfx("click");
  if (App.mm) { afterRemote(() => { stopRb(); mmAgain().catch(() => mmLeave()); }); return; }   // altes Spiel ist abgeschlossen
  if (App.mode === "career") { careerScreen(); return; }
  if (App.mode === "cup" || App.mode === "endless") { if (App.run && App.run.done && App.run.kind === "cup" && App.run.round >= 3) trophyModal(); runScreen(); return; }
  if (App.mode === "guest") { Net.send({ t: "rematch" }); $("endNote").textContent = t("end.rematchSent"); $("btnEndAgain").disabled = true; return; }
  if (App.mode === "host") { afterRemote(hostStart); return; }
  if (goesOn(App.lastCfg) && App.st.s[0] > App.st.s[1]) { quickMatch(); return; }   // auf den ersten Leveln gewonnen: ohne Umweg weiter
  playAgain();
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
