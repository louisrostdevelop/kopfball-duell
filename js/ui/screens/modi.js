// Spielmodi in den vorhandenen Bildschirmen: Auswahl in Einstellung und Lobby, Karte vor dem Anpfiff, Ergebnis eines
// Minispiels, Zwischenstand der Freunde-Serie. Alles entsteht erst hier; ohne freigegebene Modi bleibt jede Seite, wie sie war
import { dieseWoche, modiVon, modusById, serieAus, siege } from "../../core/modi.js";
import { beendeAuftritt, gastKennt, rekord, serienBuehne, startMini } from "../../app/modi.js";
import { quitToMenu, startDemo, updateBand } from "../../app/game.js";
import { sendNetCfg } from "../../app/online.js";
import { App } from "../../app/state.js";
import { S } from "../../app/profile.js";
import { audio as A } from "../../app/services.js";
import { avatarCanvas } from "../render/art.js";
import { arenaThumb, buehnenBild } from "../render/render.js";
import { reducedMotion } from "../render/powerup-fx.js";
import { $, esc, seg } from "../dom.js";
import { registerScreen, showScreen } from "../nav.js";
import { setupScreen } from "./setup.js";
import { t } from "../../content/i18n.js";

const el = (tag, cls, html = "") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; return d; };
/** Element mit fester id, beim ersten Mal gebaut */
const einmal = (id, bauen) => $(id) || (() => { const e = bauen(); e.id = id; return e; })();

// ---------- Einstellung: Schnelles Spiel, Zu zweit, Training ----------
/** Modi, die zu einer Kachel gehören */
export const modiFuer = mode => (mode === "train" ? modiVon("mini") : mode === "cpu" || mode === "local" ? dieseWoche() : []);

/** Reihe mit Bildern über den Einstellungen; ctx.modus: gewählter Modus ("" = wie bisher) */
export function modusReihe(ctx, neu) {
  const scr = $("scr-setup"), liste = modiFuer(ctx.mode), reihe = einmal("modusReihe", () => { const r = el("div", "modusreihe"); scr.querySelector(".setupgrid").prepend(r); return r; });
  reihe.hidden = !liste.length; reihe.replaceChildren();
  if (!liste.some(m => m.id === ctx.modus)) ctx.modus = "";
  scr.classList.toggle("mit-modus", !!ctx.modus);
  if (!liste.length) return;
  const kachel = (id, bild, name, marke) => {
    const b = el("button", "atile" + (ctx.modus === id ? " on" : ""), `<span class="cap"><b>${esc(name)}</b></span>${marke ? `<span class="lock">${esc(marke)}</span>` : ""}`);
    b.dataset.modus = id; b.setAttribute("aria-pressed", String(ctx.modus === id)); b.prepend(arenaThumb(bild, 240, 150));
    b.onclick = () => { A.sfx("click"); ctx.modus = id; neu(); };
    reihe.append(b);
  };
  kachel("", S.arena, t(ctx.mode === "train" ? "modus.frei" : "modus.normal"));
  liste.forEach((m, i) => kachel(m.id, m.id, m.name, m.typ === "mini" ? rekord(m.id) && t("modus.rekord", { n: rekord(m.id) }) : i === 0 && t("modus.woche")));
  const info = einmal("modusInfo", () => { const p = el("div", "panel modusinfo"); reihe.after(p); return p; }), m = modusById(ctx.modus);
  info.hidden = !m; info.replaceChildren();
  if (m) info.append(arenaThumb(m.id, 480, 270), el("h3", "", esc(m.name)), el("p", "", esc(m.desc)));
}

// ---------- Lobby ----------
/** Modus und Serie in der Lobby; der Gast sieht, was der Gastgeber gewählt hat */
export function lobbyModi(c, host) {
  const box = $("lobbyOpts"), liste = dieseWoche(), serie = serienBuehne();
  const zeile = (id, titel) => einmal(id, () => { const d = el("div", "opt", `<h4>${esc(t(titel))}</h4><div class="seg wrap"></div>`); box.prepend(d); return d; });
  const setze = (k, v) => { App.netCfg = { ...App.netCfg, [k]: v }; sendNetCfg(); };
  if (serie) seg(zeile("optSerie", "serie.titel").querySelector(".seg"), [{ v: false, t: t("serie.einzeln") }, { v: true, t: t("serie.bis"), dis: host && !gastKennt(serie.id) }], !!c.serie, v => setze("serie", v));
  if (liste.length) seg(zeile("optModus", "modus.titel").querySelector(".seg"), [{ v: "", t: t("modus.normal") }, ...liste.map(m => ({ v: m.id, t: m.name, title: m.desc, dis: host && !gastKennt(m.id) }))], (modusById(c.modus) && c.modus) || "", v => setze("modus", v));
  box.classList.toggle("mit-modus", !!modusById(c.modus)); box.classList.toggle("mit-serie", !!(serie && c.serie));
}

// ---------- Karte vor dem Anpfiff ----------
/** Name und Regel in einem Satz; offline mit Auftritt (antippen überspringt), online während des Countdowns */
export function modusKarte(cfg) {
  const m = modusById(cfg.arena), alt = $("modusKarte"); if (alt) alt.remove();
  if (!m || m.typ === "serie" || cfg.mode === "warm") return;
  const k = el("button", "moduskarte", `<b>${esc(m.name)}</b><span>${esc(m.desc)}</span>`); k.id = "modusKarte"; k.type = "button";
  k.style.setProperty("--c1", m.c1); k.style.setProperty("--c2", m.c2);
  const weg = () => { k.remove(); beendeAuftritt(); };
  k.onclick = weg; document.body.append(k);
  if (!App.auftritt) setTimeout(() => k.remove(), 2600);
}
export function karteWeg() { const k = $("modusKarte"); if (k) k.remove(); }

// ---------- Minispiel: Ergebnis ----------
export function zeigeMini(r) {
  const m = modusById(r.id), scr = einmal("scr-mini", () => { const s = el("section", "screen"); $("scr-end").after(s); return s; });
  scr.innerHTML = `<div class="endcard miniend" data-tone="${r.neu ? "gold" : "win"}"><h2 class="ribbon${r.neu ? " gold" : ""}">${esc(r.neu ? t("modus.neuerRekord") : m.name)}</h2><div class="miniav"></div><div class="minipkt">${r.punkte}</div><p>${esc(t("modus.rekord", { n: r.rekord }))}</p><div class="row"><button class="btn ghost" id="miniMenue">${esc(t("end.menu"))}</button><button class="btn ghost" id="miniAndere">${esc(t("modus.andere"))}</button><button class="btn yellow big" id="miniNochmal">${esc(t("end.again"))}</button></div></div>`;
  scr.querySelector(".miniav").append(avatarCanvas(App.st.p[0].ch, 96, { mood: "happy" }));
  $("miniNochmal").onclick = () => { A.sfx("click"); startMini(r.id); };
  $("miniMenue").onclick = () => { A.sfx("click"); quitToMenu(); };
  $("miniAndere").onclick = () => { A.sfx("click"); document.body.classList.remove("ingame"); startDemo(); updateBand(); A.crowdOff(); App.stack = []; setupScreen({ mode: "train", modus: r.id }); App.stack = ["home"]; };
  registerScreen("mini", {}); showScreen("mini");
}

// ---------- Freunde-Serie: Zwischenstand und Siegerbild ----------
const KARTE_MS = 3000, SIEGER_MS = 5000;
/** Karte über dem Ergebnis; antippen schließt sie. Gezeichnet von der Bühne der Serie (karte in bild.js) */
export function zeigeSerie(s) {
  const alt = $("serienKarte"); if (alt) alt.remove();
  const b = buehnenBild(serienBuehne().id), aus = serieAus(s), [x, y] = siege(s), letzte = s.spiele.at(-1);
  const box = el("button", "serienkarte", "<canvas></canvas>"); box.id = "serienKarte"; box.type = "button"; box.setAttribute("aria-label", t("serie.stand", { a: x, b: y }));
  document.body.append(box); A.sfx(`obs-${serienBuehne().id}-${aus ? "sieg" : "karte"}`);
  const cv = box.firstChild, c = cv.getContext("2d"), t0 = performance.now(), dauer = aus ? SIEGER_MS : KARTE_MS;
  const bild = jetzt => {
    if (!box.isConnected) return;
    const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1), zeit = (jetzt - t0) / 1000;
    if (App.screen !== "end" || jetzt - t0 > dauer) { box.remove(); return; }
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    c.setTransform(d, 0, 0, d, 0, 0);
    b.karte(c, w, h, { t: zeit, siege: [x, y], n: s.spiele.length, aus, sieger: x > y ? 0 : 1, letzter: letzte.s[0] > letzte.s[1] ? 0 : 1, tore: letzte.s, koepfe: letzte.ch, namen: [...App.names], calm: reducedMotion() });
    requestAnimationFrame(bild);
  };
  box.onclick = () => box.remove(); requestAnimationFrame(bild);
}
