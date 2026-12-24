// Lautstärke-Regler: dieselben fünf Zeilen in den Einstellungen und im Pausemenü
import { S, save } from "../app/profile.js";
import { audio as A, input as I } from "../app/services.js";
import { App } from "../app/state.js";
import { AREAS, dragVolume, shownVolume, volumeGains } from "../core/volume.js";
import { t } from "../content/i18n.js";
import { $, svg } from "./dom.js";
import { controlKind, controlRows, motionSeg } from "./screens/settings.js";

const ICON = { all: "i-sound", music: "i-music", game: "i-ball", crowd: "i-users", menu: "i-gear" };
const HOLD = 800, SAMPLE = 140;   // ms: so lange zählen Schritte mit Tasten als ein Zug; Beispielton erst nach dem letzten Tastendruck
let sample = 0;

/** Gespeicherte Lautstärke an das Mischpult geben */
export const applyVolume = () => A.setVolumes(volumeGains(S.vol));

function paint(row) {
  const a = row.dataset.area, x = S.vol[a], v = shownVolume(x), r = row.querySelector("input");
  r.value = String(v); r.style.setProperty("--v", String(v / 100));
  r.setAttribute("aria-valuetext", x.off ? t("vol.muted") : v + " %");
  row.querySelector("output").textContent = v + " %";
  row.classList.toggle("off", x.off);
  row.querySelector(".volmute").setAttribute("aria-pressed", String(x.off));
}
function paintAll(host) {
  host.classList.toggle("allmuted", S.vol.all.off);
  host.querySelectorAll(".volrow").forEach(paint);
}

/** Finger auf dem Regler: der Browser springt schon beim Aufsetzen auf die Stelle, also auch beim Scrollen. Darum gilt der
 *  Wert erst, wenn waagerecht gezogen wird oder der Finger ohne Weg wieder hochgeht (Tippen). */
function swipeGuard(r, cur) {
  let x0 = 0, y0 = 0, hold = false, tapped = null;   // hold: noch unklar oder Scrollen; tapped: Wert unter dem Finger
  const revert = () => { r.value = String(shownVolume(cur())); };
  const stop = e => { if (!hold) return; if (e.type === "input") tapped = r.value; e.stopImmediatePropagation(); revert(); };
  r.addEventListener("pointerdown", e => { if (e.pointerType !== "touch") return; x0 = e.clientX; y0 = e.clientY; hold = true; tapped = null; });
  r.addEventListener("pointermove", e => {
    if (!hold) return;
    const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
    if (dy > 10 && dy > dx) x0 = NaN;   // Scrollen: bis zum Loslassen gesperrt
    else if (dx > 8) hold = false;
  });
  r.addEventListener("pointerup", e => {
    if (!hold) return;
    hold = false;
    if (tapped === null || !(Math.hypot(e.clientX - x0, e.clientY - y0) < 10)) return;
    r.value = tapped; for (const n of ["input", "change"]) r.dispatchEvent(new Event(n, { bubbles: true }));
  });
  r.addEventListener("pointercancel", () => { setTimeout(() => { hold = false; revert(); }, 0); });
  r.addEventListener("input", stop); r.addEventListener("change", stop);
}

/** Regler in host aufbauen (id-Vorsatz je Ort, die Zeilen gibt es zweimal auf der Seite) */
export function volumeRows(host) {
  host.classList.add("vol");
  host.innerHTML = AREAS.map(a => {
    const id = `${host.id}-${a}`, name = t("vol." + a);
    return `<div class="volrow" data-area="${a}"><button class="volmute" type="button" aria-label="${t("vol.mute", { name })}">${svg(ICON[a])}</button>` +
      `<label for="${id}">${name}${a === "all" ? "" : `<small>${t("vol.hint." + a)}</small>`}</label><input type="range" id="${id}" min="0" max="100" step="5"><output for="${id}"></output></div>`;
  }).join("");
  host.querySelectorAll(".volrow").forEach(row => {
    const a = row.dataset.area, r = row.querySelector("input");
    let from = S.vol[a].v, last = 0, held = false;   // held: Maus oder Finger liegt auf dem Regler
    const play = () => { clearTimeout(sample); sample = setTimeout(() => { if (shownVolume(S.vol[a])) A.preview(a); }, SAMPLE); };
    const set = x => { S.vol[a] = x; applyVolume(); paintAll(host); };
    swipeGuard(r, () => S.vol[a]);
    r.onpointerdown = () => {
      from = S.vol[a].v; held = true;
      const up = () => { held = false; last = performance.now(); for (const n of ["pointerup", "pointercancel"]) removeEventListener(n, up); };
      for (const n of ["pointerup", "pointercancel"]) addEventListener(n, up);
    };
    r.oninput = () => {
      if (!held && performance.now() - last > HOLD) from = S.vol[a].v;
      last = performance.now();
      set(dragVolume(+r.value, from));
    };
    r.onchange = () => { save(); play(); };
    r.onpointerup = () => save();   // hin und zurück gezogen meldet kein change
    row.querySelector(".volmute").onclick = () => { set({ v: S.vol[a].v, off: !S.vol[a].off }); save(); play(); };
  });
  paintAll(host);
}

/** Pausemenü: Unterseite „Ton“ (sound) oder „Steuerung“ (ctl) öffnen, null = zurück zu den Knöpfen. focus: Fokus mitnehmen
 *  (Tastatur, Controller) */
export function pausePage(page, focus = I.usedPad) {
  const was = $("pauseCtl").hidden ? "btnPauseSound" : "btnPauseCtl";
  $("pauseMain").hidden = !!page; $("pauseSound").hidden = page !== "sound"; $("pauseCtl").hidden = page !== "ctl";
  $("pauseTitle").textContent = t(page === "sound" ? "vol.title" : page === "ctl" ? "html.settings.steuerung" : App.mode === "warm" ? "warm.paused" : App.mode === "host" || App.mode === "guest" ? "end.menu" : "html.pause.pause");
  if (!page) motionSeg($("pauseMotion"));
  if (page === "sound") volumeRows($("pauseVol"));
  if (page === "ctl") $("pauseKeys").innerHTML = controlRows(controlKind(), App.mode === "local");
  if (focus) (page === "sound" ? $("pauseVol").querySelector("input") : page ? $("btnPauseCtlBack") : $(was)).focus();
}
export const pausePageOpen = () => $("pauseMain").hidden;
export function initPausePages() {
  for (const [id, page] of [["btnPauseSound", "sound"], ["btnPauseSoundBack", null], ["btnPauseCtl", "ctl"], ["btnPauseCtlBack", null]]) $(id).onclick = e => { A.sfx("click"); pausePage(page, I.usedPad || e.detail === 0); };
}
