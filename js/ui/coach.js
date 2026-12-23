// Hinweis zur Steuerung (app/first.js): Taste, Knopf oder Geste des zuletzt benutzten Geräts und ein kurzer Satz. Liegt im
// Rasenstreifen unter dem Feld, dorthin kommen Ball und Spieler nie; am Handy im Streifen zwischen den Daumen
import { G, GOAL_H, GOAL_W, H, W } from "../content/config.js";
import { t } from "../content/i18n.js";
import { input as I } from "../app/services.js";
import { $, svg } from "./dom.js";
import { fx, viewInfo, viewStamp } from "./render/render.js";
import { announce } from "./warmhud.js";

const KEYS = { run: ["A", "D"], jump: ["W"], super: ["E"] };   // i18n-ok: Tasten
// Controller: die vier Knöpfe rechts als Raute, der gemeinte ist gefüllt (heißt je nach Hersteller anders); Laufen: Stick
const PAD = { kick: [5, 12], jump: [12, 19], super: [12, 5] }, DOTS = [[12, 5], [19, 12], [12, 19], [5, 12]];
const pad = step => `<svg viewBox="0 0 24 24" class="padic">${step === "run"
  ? '<circle cx="12" cy="12" r="6"/><path d="M4 8 0.5 12 4 16ZM20 8l3.5 4L20 16Z"/>'
  : DOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"${PAD[step][0] === x && PAD[step][1] === y ? "" : ' class="off"'}/>`).join("")}</svg>`;
const ARROWS = { run: "M9 5 2 12l7 7ZM15 5l7 7-7 7Z", jump: "M12 3 4 13h5v8h6v-8h5Z" };   // i18n-ok: Pfade
const touch = step => (ARROWS[step] ? `<svg viewBox="0 0 24 24"><path d="${ARROWS[step]}"/></svg>` : svg(step === "kick" ? "i-ball" : "i-bolt"));
const keys = step => (KEYS[step] || [t("coach.space")]).map(k => `<kbd>${k}</kbd>`).join("");

const NEWS = { fire: "i-ball", clock: "i-clock", orb: "i-bolt" };   // ohne Taste
/** Für Screenreader: mit der Taste bzw. dem Knopf in Worten, je Schritt einmal */
const words = (step, kind) => [NEWS[step] || kind === "touch" ? "" : kind === "pad" ? t("coach.pad." + step) : KEYS[step] ? t("coach.key", { k: KEYS[step].join(" / ") }) : t("coach.space"), text(step, kind)].filter(Boolean).join(": ");
const text = (step, kind) => t("coach." + step + (kind === "touch" && !NEWS[step] ? "Touch" : ""));   // i18n-ok: Schlüssel

let key = "";
export function showCoach(step, ok) {
  const kind = I.lastInput, k = [step, ok, kind, viewStamp()].join(":");
  if (k === key) return;
  const fresh = !key.startsWith(step + ":"), el = $("coach"), v = viewInfo();
  key = k;
  el.innerHTML = `<span class="cic">${ok ? svg("i-check") : NEWS[step] ? svg(NEWS[step]) : { keys, pad, touch }[kind](step)}</span><span></span>`;
  el.lastChild.textContent = text(step, kind);
  el.classList.toggle("ok", ok); el.hidden = false;
  if (fresh) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; if (!ok) announce(words(step, kind)); }
  // Höhe des Rasenstreifens: danach richtet sich die Schriftgröße
  el.style.setProperty("--ch", (H - G) * v.s + "px");
  document.body.dataset.coach = ok ? "ok" : step;   // style.css: passender Knopf am Handy
}
export function hideCoach() {
  if (!key) return;
  key = ""; $("coach").hidden = true; delete document.body.dataset.coach;
}

/** Pfeil im Feld: über dem Tor des Gegners ("goal") oder unter der ersten Kugel ("orb", at: ihr Platz); "" = keiner */
let markKey = "";
export function pointAt(what, at) {
  const el = $("coachGoal"), k = what ? [what, viewStamp(), at && at.id].join(":") : "";
  if (k === markKey) return;
  markKey = k; el.hidden = !what; if (!what) { fx.keepFree(null); return; }
  const v = viewInfo(), x = at ? at.x : W - GOAL_W / 2, y = at ? at.y + 56 : G - GOAL_H - 14;
  el.innerHTML = `<b></b><svg viewBox="0 0 24 24"><path d="M12 21 3 11h5V3h8v8h5Z"/></svg>`;   // i18n-ok: Pfeil
  el.firstChild.textContent = t(at ? "coach.here" : "coach.goal"); el.classList.toggle("up", !!at);
  el.style.left = Math.min(v.ox + x * v.s, innerWidth - el.offsetWidth / 2 - 8) + "px"; el.style.top = v.oy + y * v.s + "px";
  const r = el.getBoundingClientRect(), edge = 12 / v.s;   // 12 px: Kontur der Schrift und Hüpfen des Pfeils
  fx.keepFree({ x0: (r.left - v.ox) / v.s - edge, y0: (r.top - v.oy) / v.s - edge, x1: (r.right - v.ox) / v.s + edge, y1: (r.bottom - v.oy) / v.s + edge });
}
