// Spielmodi in den vorhandenen Bildschirmen: Auswahl in Einstellung und Lobby, Karte vor dem Anpfiff, Ergebnis eines
// Minispiels, Zwischenstand der Freunde-Serie. Alles entsteht erst hier; ohne freigegebene Modi bleibt jede Seite, wie sie war
import { charById } from "../../content/config.js";
import { dieseWoche, modiVon, modusById, SERIE_SIEGE, serieAus, siege } from "../../core/modi.js";
import { beendeAuftritt, gastKennt, lobbyWahl, rekord, serienBuehne } from "../../app/modi.js";
import { offPitch, playAgain, quitToMenu } from "../../app/game.js";
import { sendNetCfg } from "../../app/online.js";
import { App } from "../../app/state.js";
import { S } from "../../app/profile.js";
import { audio as A, input as I } from "../../app/services.js";
import { avatarCanvas } from "../render/art.js";
import { arenaThumb, buehnenBild } from "../render/render.js";
import { reducedMotion } from "../motion.js";
import { $, esc, segReihe, zurWahl } from "../dom.js";
import { registerScreen, showScreen } from "../nav.js";
import { setupScreen } from "./setup.js";
import { t } from "../../content/i18n.js";

const el = (tag, cls, html = "") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; return d; };
/** Element mit fester id, beim ersten Mal gebaut */
const einmal = (id, bauen) => $(id) || (() => { const e = bauen(); e.id = id; return e; })();

// ---------- Einstellung: Schnelles Spiel, Zu zweit, Training ----------
/** Modi, die zu einer Kachel gehören */
const modiFuer = mode => (mode === "train" ? modiVon("mini") : mode === "cpu" || mode === "local" ? dieseWoche() : []);

/** Reihe mit Bildern über den Einstellungen; ctx.modus: gewählter Modus ("" = wie bisher) */
export function modusReihe(ctx) {
  const scr = $("scr-setup"), liste = modiFuer(ctx.mode), reihe = einmal("modusReihe", () => { const r = el("div", "modusreihe"); r.setAttribute("role", "group"); scr.querySelector(".setupgrid").prepend(r); return r; });
  reihe.hidden = !liste.length; reihe.replaceChildren(); reihe.setAttribute("aria-label", t("modus.titel"));
  if (!liste.some(m => m.id === ctx.modus)) ctx.modus = "";
  scr.classList.toggle("mit-modus", !!ctx.modus);
  if (!liste.length) return;
  const info = einmal("modusInfo", () => { const p = el("div", "panel modusinfo"); reihe.after(p); return p; });
  const waehle = id => {
    ctx.modus = id; scr.classList.toggle("mit-modus", !!id);
    for (const b of reihe.children) { const an = b.dataset.modus === id; b.classList.toggle("on", an); b.setAttribute("aria-pressed", String(an)); }
    const m = modusById(id); info.hidden = !m; info.replaceChildren();
    if (m) info.append(arenaThumb(m.id, 480, 270), el("h3", "", esc(m.name)), el("p", "", esc(m.desc)));
  };
  const kachel = (id, bild, name, marke) => {
    const b = el("button", "atile", `<span class="cap"><b>${esc(name)}</b></span>${marke ? `<span class="lock">${esc(marke)}</span>` : ""}`);
    b.dataset.modus = id; b.prepend(arenaThumb(bild, 240, 150));
    b.onclick = () => { A.sfx("click"); waehle(id); };
    reihe.append(b);
  };
  kachel("", S.arena, t(ctx.mode === "train" ? "modus.frei" : "modus.normal"));
  liste.forEach((m, i) => kachel(m.id, m.id, m.name, m.typ === "mini" ? rekord(m.id) && t("modus.rekord", { n: rekord(m.id) }) : i === 0 && t("modus.woche")));
  waehle(ctx.modus);
  zurWahl(reihe);
}

// ---------- Lobby ----------
/** Modus und Serie in der Lobby. Gewählt ist, was wirklich gespielt wird: Was der Gast nicht kennt, ist grau, ein Hinweis sagt warum */
export function lobbyModi(c, host) {
  const box = $("lobbyOpts"), liste = dieseWoche(), serie = serienBuehne(), wahl = lobbyWahl(c);
  const zeile = (id, titel) => { const z = einmal(id, () => { const d = el("div", "opt", `<h4></h4><div class="seg wrap"></div>`); box.prepend(d); return d; }); z.firstChild.textContent = t(titel); return z; };
  const setze = (k, v) => { App.netCfg = { ...App.netCfg, [k]: v }; sendNetCfg(); };
  if (serie) segReihe(zeile("optSerie", "serie.titel").querySelector(".seg"), [{ v: false, t: t("serie.einzeln") }, { v: true, t: t("serie.bis"), dis: host && !gastKennt(serie.id) }], wahl.serie, v => setze("serie", v));
  if (liste.length) segReihe(zeile("optModus", "modus.titel").querySelector(".seg"), [{ v: "", t: t("modus.normal") }, ...liste.map(m => ({ v: m.id, t: m.name, title: m.desc, dis: host && !gastKennt(m.id) }))], wahl.modus, v => setze("modus", v));
  // Arena, Hindernisse und Regeln verschwinden: Was stattdessen gilt, steht in einem Satz da, auch beim Gast
  const satz = [wahl.modus && modusById(wahl.modus).desc, wahl.serie && `${serie.name}: ${serie.desc}`].filter(Boolean).join(" ");
  if (serie || liste.length) { const p = einmal("lobbyModusText", () => { const d = document.createElement("p"); $(serie ? "optSerie" : "optModus").after(d); return d; }); p.hidden = !satz; p.textContent = satz; }
  box.classList.toggle("mit-modus", !!wahl.modus); box.classList.toggle("mit-serie", wahl.serie);
  if (host && App.opp && wahl.fehlt) $("lobbyNote").textContent = t("modus.gastFehlt", { name: App.opp.name });
}

// ---------- Karte vor dem Anpfiff ----------
/** Name und Regel in einem Satz; offline mit Auftritt, online während des Countdowns */
export function modusKarte(cfg) {
  const m = modusById(cfg.arena); karteWeg();
  if (!m || m.typ === "serie" || cfg.mode === "warm") return;
  const k = el("button", "moduskarte", `<b>${esc(m.name)}</b><span>${esc(m.desc)}</span>`); k.id = "modusKarte"; k.type = "button";
  k.style.setProperty("--c1", m.c1); k.style.setProperty("--c2", m.c2);
  k.onclick = () => { if (!App.auftritt) k.remove(); else ueberspringeAuftritt(); };
  document.body.append(k);
  if (!App.auftritt) setTimeout(() => k.remove(), 2600);
}
export function karteWeg() { const k = $("modusKarte"); if (k) k.remove(); }
/** Pause: Die Karte läge auf ihren Knöpfen */
export function karteRuht(an) { const k = $("modusKarte"); if (k) k.hidden = an; }
/** Tippen (Karte, Feld), Leertaste, Enter, A am Controller. true: Es lief ein Auftritt */
export function ueberspringeAuftritt() {
  if (!App.auftritt || App.screen !== null || App.auftritt.t < 0.3) return false;   // der Druck, der das Spiel gestartet hat, zählt nicht
  karteWeg(); beendeAuftritt(); return true;
}

// ---------- Minispiel: Ergebnis ----------
/** r: { id, punkte, alt bisheriger Rekord, neu } */
export function zeigeMini(r) {
  const m = modusById(r.id), scr = einmal("scr-mini", () => { const s = el("section", "screen"); $("scr-end").after(s); return s; });
  const zeile = r.neu ? `<b>${esc(t("modus.neuerRekord"))}</b>` + ` ${esc(t("modus.bisher", { n: r.alt }))}` : r.alt ? esc(t("modus.rekord", { n: r.alt })) : "";
  scr.innerHTML = `<div class="endcard miniend" data-tone="${r.neu ? "gold" : "win"}" tabindex="-1">
    <h2 class="ribbon${r.neu ? " gold" : ""}">${esc(m.name)}</h2>
    <div class="miniwert"><div class="miniav"></div><div class="minizahl"><div class="minipkt">${r.punkte}</div><div class="miniwas">${esc(t(`modus.${r.id}.wert`))}</div></div></div>
    <p>${zeile}</p>
    <div class="row">
      <button class="btn ghost" id="miniMenue" data-back>${esc(t("end.menu"))}</button>
      <button class="btn ghost" id="miniAndere">${esc(t("modus.andere"))}</button>
      <button class="btn yellow big" id="miniNochmal">${esc(t("end.again"))}</button>
    </div>
  </div>`;
  scr.querySelector(".miniav").append(avatarCanvas(App.st.p[0].ch, 96, { mood: r.punkte ? "happy" : "" }));
  $("miniNochmal").onclick = () => { A.sfx("click"); playAgain(); };
  $("miniMenue").onclick = () => { A.sfx("click"); quitToMenu(); };
  $("miniAndere").onclick = () => { A.sfx("click"); offPitch(); App.stack = []; setupScreen({ mode: "train", modus: r.id }); App.stack = ["home"]; };
  registerScreen("mini", { back: () => { quitToMenu(); return true; } });
  showScreen("mini");
  // Tastatur: Fokus auf die Karte, nicht auf „Nochmal“, sonst startet ein letzter Sprung mit der Leertaste gleich neu
  (I.usedPad ? $("miniNochmal") : scr.firstElementChild).focus({ preventScroll: true });
}

// ---------- Freunde-Serie: Zwischenstand und Siegerbild ----------
const KARTE_MS = 3000, SIEGER_MS = 5000, HALT_MS = 600;
let karteSeit = 0;
/** Karte über dem Ergebnis; antippen schließt sie. Gezeichnet von der Bühne der Serie (karte in bild.js) */
export function zeigeSerie(s) {
  const alt = $("serienKarte"); if (alt) alt.remove();
  const b = buehnenBild(serienBuehne().id), aus = serieAus(s), [x, y] = siege(s), letzte = s.spiele.at(-1), koepfe = letzte.ch.map(id => charById(id).id);
  const box = el("button", "serienkarte", "<canvas></canvas>"); box.id = "serienKarte"; box.type = "button"; box.setAttribute("aria-label", t("serie.stand", { a: x, b: y, n: SERIE_SIEGE }));
  document.body.append(box); A.sfx(`obs-${serienBuehne().id}-${aus ? "sieg" : "karte"}`);
  if (document.activeElement) document.activeElement.blur();   // Enter und A gelten der Karte, nicht dem Knopf darunter
  const cv = box.firstChild, c = cv.getContext("2d"), t0 = karteSeit = performance.now(), dauer = aus ? SIEGER_MS : KARTE_MS;
  const bild = jetzt => {
    if (!box.isConnected) return;
    const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1), zeit = (jetzt - t0) / 1000;
    if (App.screen !== "end" || jetzt - t0 > dauer) { karteZu(box); return; }
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    c.setTransform(d, 0, 0, d, 0, 0);
    b.karte(c, w, h, { t: zeit, siege: [x, y], n: s.spiele.length, aus, sieger: x > y ? 0 : 1, letzter: letzte.s[0] > letzte.s[1] ? 0 : 1, tore: letzte.s, koepfe, namen: [...App.names], calm: reducedMotion() });
    requestAnimationFrame(bild);
  };
  box.onclick = schliesseSerie; requestAnimationFrame(bild);
}
function karteZu(box) { box.remove(); if (I.usedPad && App.screen === "end") $("btnEndAgain").focus({ preventScroll: true }); }
/** Antippen, Leertaste, Enter, Controller. true: Die Karte war offen (kurz nach dem Aufgehen bleibt sie: das war noch das Spiel) */
export function schliesseSerie() {
  const box = $("serienKarte"); if (!box) return false;
  if (performance.now() - karteSeit > HALT_MS) karteZu(box);
  return true;
}
