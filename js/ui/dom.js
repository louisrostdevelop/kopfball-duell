// Kleine DOM-Helfer: Elemente, Umschalter, Hinweise, Dialoge, Teilen, Fokus für Controller
import { audio as A, input as I } from "../app/services.js";
import { legalHref, t } from "../content/i18n.js";

export const $ = id => document.getElementById(id);

export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const RCOL = { basis: "var(--r-basis)", selten: "var(--r-selten)", episch: "var(--r-episch)", legend: "var(--r-legend)" };

export const svg = id => `<svg><use href="#${id}"/></svg>`;
/** Leerer Zustand: großes Symbol + Satz, mittig (statt einer kleinen Textzeile auf leerer Fläche) */
export const emptyState = (icon, text) => `<div class="emptystate">${svg(icon)}<p>${esc(text)}</p></div>`;

export function shareOrCopy(d) {
  if (navigator.share) { navigator.share(d).catch(() => {}); return; }
  copyText([d.text, d.url].filter(Boolean).join(" "));
}

// Erst der alte Weg (verstecktes Textfeld + execCommand): läuft synchron im Klick, das verlangt Safari. Die moderne
// Zwischenablage antwortet erst später und wird von Safari ohne Fokus oder in der installierten App oft abgelehnt.
function copyLegacy(s) {
  const ta = document.createElement("textarea");
  ta.value = s; ta.setAttribute("readonly", "");   // readonly: am Handy keine Tastatur
  ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;user-select:text;-webkit-user-select:text";
  document.body.append(ta);
  try { ta.focus({ preventScroll: true }); ta.select(); ta.setSelectionRange(0, s.length); return document.execCommand("copy"); }
  catch (_) { return false; }
  finally { ta.remove(); }
}
export function copyText(s) {
  const ok = () => toast(t("ui.copied"), "i-check");
  if (copyLegacy(s)) { ok(); return; }
  try { navigator.clipboard.writeText(s).then(ok, () => toast(s)); } catch (_) { toast(s); }
}

/** opts: { v, t, title, dis nicht wählbar, lock gesperrt: Schloss, ein Tipp schreibt diesen Text gleich auf den Knopf } */
export function seg(el, opts, cur, on) {
  el.innerHTML = "";
  opts.forEach(o => {
    const b = document.createElement("button"); b.textContent = o.t; b.classList.toggle("on", o.v === cur); b.setAttribute("aria-pressed", String(o.v === cur)); b.disabled = !!o.dis; if (o.title) b.title = o.title;
    if (o.lock) { b.setAttribute("aria-disabled", "true"); b.insertAdjacentHTML("afterbegin", svg("i-lock")); }
    b.onclick = () => { A.sfx("click"); if (o.lock) { b.lastChild.textContent = `${o.t} · ${o.lock}`; b.scrollIntoView({ block: "nearest", inline: "nearest" }); return; } $$("button", el).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); on(o.v); };
    el.append(b);
  });
}

/** Wischreihe: den gewählten Eintrag in die Mitte holen (erst im nächsten Bild hat ein neuer Bildschirm Maße) */
export function zurWahl(el) {
  requestAnimationFrame(() => { const b = el.querySelector(".on"), r = el.getBoundingClientRect(), k = b && b.getBoundingClientRect(); if (k) el.scrollLeft += k.left + k.width / 2 - r.left - r.width / 2; });
}
/** seg als Wischreihe, die oft neu gebaut wird: Sie bleibt, wo der Finger sie hatte; ist etwas anderes gewählt oder geht die Seite erst auf, zeigt sie die Wahl */
export function segReihe(el, opts, cur, on) {
  const wahl = () => el.querySelector(".on")?.textContent, x = el.scrollLeft, alt = el.offsetParent && wahl();
  seg(el, opts, cur, on);
  if (alt && alt === wahl()) el.scrollLeft = x; else zurWahl(el);
}

/** Knopf während des Spiels: reagiert auch auf einen zweiten Finger (dafür erzeugt der Browser keinen Klick) und behält
 *  den Fokus nicht, sonst löst Enter (Schuss) ihn erneut aus */
export function onTap(el, fn) {
  el.onclick = () => { fn(); el.blur(); };
  el.addEventListener("touchend", e => {
    const f = e.changedTouches[0], r = el.getBoundingClientRect();
    if (e.cancelable) e.preventDefault();   // kein zusätzlicher Klick
    if (f.clientX >= r.left && f.clientX <= r.right && f.clientY >= r.top && f.clientY <= r.bottom) el.click();
  });
}

export function toggle(el, v, on) {
  el.setAttribute("aria-pressed", v ? "true" : "false");
  el.onclick = () => { const nv = el.getAttribute("aria-pressed") !== "true"; el.setAttribute("aria-pressed", nv ? "true" : "false"); A.sfx("click"); on(nv); };
}

export function toast(text, icon, gold) {
  const el = document.createElement("div"); el.className = "toast" + (gold ? " gold" : "");
  el.innerHTML = (icon ? svg(icon) : "") + `<span>${esc(text)}</span>`;
  $("toasts").append(el); setTimeout(() => el.remove(), 3300);
  while ($("toasts").children.length > 3) $("toasts").firstChild.remove();
  return el;
}

/** Lange Titel im Band schreibt style.css auf schmalen Bildschirmen kleiner */
export const longTitle = s => (String(s).length > 11 ? " long" : "");

/** Solange ein Dialog, das Kisten-Öffnen oder „Schreib uns“ offen ist, ist alles dahinter gesperrt (inert): Tab und Enter
 *  erreichen es nicht. Danach geht der Fokus dorthin zurück, wo er war. */
let backTo = null;
export function lockBehind() {
  const busy = !$("modal").hidden || !$("chestOpen").hidden || !$("feedback").hidden, ui = $("ui");
  if (busy === ui.inert) return;
  if (busy) { const a = document.activeElement; backTo = a && ui.contains(a) ? a : null; }
  ui.inert = busy;
  if (!busy) { if (backTo && backTo.offsetParent) backTo.focus({ preventScroll: true }); backTo = null; }
}

// Immer nur ein Dialog: kommt einer, während ein anderer, das Kisten-Öffnen oder „Schreib uns“ zu sehen ist,
// wartet er dahinter. Mit sticky geht er vor, der verdrängte normale Dialog kommt danach wieder. Von selbst folgen höchstens
// MAX_ROW aufeinander, der Rest kommt beim nächsten Weg ins Menü (nextModals).
// dismiss: ein Tipp daneben schließt ihn. calm: der zweite Tipp eines Doppeltipps auf den Knopf davor zählt hier nicht.
// onCancel: zweiter Knopf (nicht beim Schließen per Taste oder Tipp daneben).
// Nacharbeit am Inhalt (Bilder einsetzen, Fokus) gehört in onShow: läuft erst, wenn der Dialog wirklich zu sehen ist.
const MAX_ROW = 2, DOUBLE_TAP = 350;   // ms
let held = false, shownOpts = null, row = 0; const waiting = [], home = [];   // home: erst wieder im Menü
export function modal(o) {
  const { title, icon, body, btn = t("ui.next"), onOk, onShow, cancel, onCancel, danger = false, ribbon = "gold", cls = "", sticky = false, dismiss = false, calm = false } = o;
  const m = $("modal"), c = $("modalCard");
  if (!$("chestOpen").hidden || !$("feedback").hidden || (!m.hidden && (held || !sticky))) { waiting.push(o); return; }
  if (!m.hidden && shownOpts) waiting.unshift({ ...shownOpts, again: true });
  held = sticky; shownOpts = o; if (!o.again) row++;
  c.className = "modalcard" + (cls ? " " + cls : "");
  c.innerHTML = `<div class="ribbon ${ribbon}${longTitle(title)}">${esc(title)}</div>` + (icon ? `<svg class="bigic"><use href="#${icon}"/></svg>` : "") + body + `<button class="btn yellow big" id="modalOk">${btn}</button>` + (cancel ? `<button class="btn ghost small${danger ? " danger" : ""}" id="modalCancel">${cancel}</button>` : "");
  m.hidden = false; lockBehind();
  const t0 = performance.now(), early = e => calm && e.detail > 0 && performance.now() - t0 < DOUBLE_TAP;   // detail 0: Taste oder Controller
  $("modalOk").onclick = e => { if (early(e)) return; A.sfx("click"); closeModal(); onOk && onOk(); };
  if (cancel) $("modalCancel").onclick = e => { if (early(e)) return; A.sfx("click"); closeModal(); if (onCancel) onCancel(); };
  m.onclick = e => { if (dismiss && e.target === m && !early(e)) closeModal(); };
  if (I.usedPad) $("modalOk").focus();
  if (onShow) onShow(c);
}
/** Dialog schließen (auch per Taste/Controller); ein wartender Dialog kommt danach */
export function closeModal() {
  $("modal").hidden = true; held = false; shownOpts = null; lockBehind();
  if (row >= MAX_ROW && !(waiting[0] && waiting[0].again)) home.push(...waiting.splice(0));   // nicht mitten im nächsten Spiel nachholen
  if (!waiting.length) { row = 0; return; }
  pump();
}
const pump = () => setTimeout(() => { if (waiting.length && $("modal").hidden && $("chestOpen").hidden && $("feedback").hidden) modal(waiting.shift()); else if (!waiting.length) row = 0; }, 0);
/** Wartende Dialoge zeigen: auf dem Weg ins Menü (menu) und nach dem Kisten-Öffnen */
export function nextModals(menu = false) { if (menu) waiting.push(...home.splice(0)); if (waiting.length) pump(); }

/** Nur diesen Dialog (cls) schließen, falls er offen ist: seine Frage hat sich erledigt */
export function dropModal(cls) { if (!$("modal").hidden && $("modalCard").classList.contains(cls)) closeModal(); }

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function focusFirst(scr) { const f = scr.querySelector(".btn-play, .btn:not(:disabled), button:not(:disabled)"); if (f) f.focus(); }

/** over: Leiste über dem Bildschirm, deren Knöpfe mit dazugehören */
export function moveFocus(scr, [dx, dy], over = null) {
  const items = [scr, over].flatMap(e => (e && !e.hidden ? $$("button:not(:disabled), input, textarea", e) : [])).filter(e => e.offsetParent !== null);
  const cur = document.activeElement;
  if (!cur || !(scr.contains(cur) || (over && over.contains(cur)))) { focusFirst(over && !over.hidden ? over : scr); return; }
  if (cur.type === "range" && dx) {   // Regler: links und rechts verstellen
    const v = cur.value; if (dx > 0) cur.stepUp(); else cur.stepDown();
    if (cur.value !== v) for (const e of ["input", "change"]) cur.dispatchEvent(new Event(e, { bubbles: true }));
    return;
  }
  const slider = dx > 0 && cur.closest(".volrow")?.querySelector("input");
  if (slider) { slider.focus(); A.sfx("focus"); return; }   // Stummknopf: rechts liegt immer der eigene Regler
  const r0 = cur.getBoundingClientRect(), c0 = [r0.left + r0.width / 2, r0.top + r0.height / 2];
  let best = null, bd = 1e9;
  for (const e of items) {
    if (e === cur) continue;
    const r = e.getBoundingClientRect(), c = [r.left + r.width / 2, r.top + r.height / 2];
    const vx = c[0] - c0[0], vy = c[1] - c0[1], along = vx * dx + vy * dy;
    if (along <= 4) continue;
    const d = along + Math.abs(vx * dy - vy * dx) * 2.2;
    if (d < bd) { bd = d; best = e; }
  }
  if (best) { best.focus(); best.scrollIntoView({ block: "nearest" }); A.sfx("focus"); }
}

/** Feste Texte im HTML übersetzen: data-i18n="schlüssel" (Text) und data-i18n-attr="attr:schlüssel;attr2:schlüssel2";
 *  Links mit data-legal="terms" zeigen auf die Rechtsseite in der Spielsprache */
export function applyI18n(root = document) {
  root.querySelectorAll("a[data-legal]").forEach(a => a.setAttribute("href", legalHref(a.dataset.legal)));
  root.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-attr]").forEach(el => {
    for (const pair of el.dataset.i18nAttr.split(";")) { const [a, k] = pair.split(":"); if (a && k) el.setAttribute(a, t(k)); }
  });
}
