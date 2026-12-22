// Hinweis zur Steuerung (app/first.js): Taste, Knopf oder Geste des zuletzt benutzten Geräts und ein kurzer Satz. Liegt im
// Rasenstreifen unter dem Feld, dorthin kommen Ball und Spieler nie; am Handy im Streifen zwischen den Daumen
import { G, H } from "../content/config.js";
import { t } from "../content/i18n.js";
import { input as I } from "../app/services.js";
import { $, svg } from "./dom.js";
import { viewInfo, viewStamp } from "./render/render.js";

const KEYS = { run: ["A", "D"], jump: ["W"], super: ["E"] };   // i18n-ok: Tasten
// Controller: die vier Knöpfe rechts als Raute, der gemeinte ist gefüllt (heißt je nach Hersteller anders); Laufen: Stick
const PAD = { kick: [5, 12], jump: [12, 19], super: [12, 5] }, DOTS = [[12, 5], [19, 12], [12, 19], [5, 12]];
const pad = step => `<svg viewBox="0 0 24 24" class="padic">${step === "run"
  ? '<circle cx="12" cy="12" r="6"/><path d="M4 8 0.5 12 4 16ZM20 8l3.5 4L20 16Z"/>'
  : DOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"${PAD[step][0] === x && PAD[step][1] === y ? "" : ' class="off"'}/>`).join("")}</svg>`;
const ARROWS = { run: "M9 5 2 12l7 7ZM15 5l7 7-7 7Z", jump: "M12 3 4 13h5v8h6v-8h5Z" };   // i18n-ok: Pfade
const touch = step => (ARROWS[step] ? `<svg viewBox="0 0 24 24"><path d="${ARROWS[step]}"/></svg>` : svg(step === "kick" ? "i-ball" : "i-bolt"));
const keys = step => (KEYS[step] || [t("coach.space")]).map(k => `<kbd>${k}</kbd>`).join("");

let key = "";
export function showCoach(step, ok) {
  const kind = I.lastInput, k = [step, ok, kind, viewStamp()].join(":");
  if (k === key) return;
  const fresh = !key.startsWith(step + ":"), el = $("coach"), v = viewInfo();
  key = k;
  el.innerHTML = `<span class="cic">${ok ? svg("i-check") : { keys, pad, touch }[kind](step)}</span><span></span>`;
  el.lastChild.textContent = t("coach." + step + (kind === "touch" ? "Touch" : ""));   // i18n-ok: Schlüssel
  el.classList.toggle("ok", ok); el.hidden = false;
  if (fresh) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
  // Höhe des Rasenstreifens: danach richtet sich die Schriftgröße
  el.style.setProperty("--ch", (H - G) * v.s + "px");
  document.body.dataset.coach = ok ? "ok" : step;   // style.css: passender Knopf am Handy
}
export function hideCoach() {
  if (!key) return;
  key = ""; $("coach").hidden = true; delete document.body.dataset.coach;
}
