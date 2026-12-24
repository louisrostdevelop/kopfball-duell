// Ausrüstung, Reiter „Torexplosion“: eine für alle Köpfe oder nur für einen, mit Vorschau in Bewegung
import { charById, CHARS } from "../../content/config.js";
import { cosById, GOALFX_NONE, GOALFX_RANDOM } from "../../content/cosmetics.js";
import { goalfxOf, headGoalfx, myGoalfx, pickedGoalfx, setGoalfx } from "../../app/cosmetics.js";
import { owns, S } from "../../app/profile.js";
import { audio as A } from "../../app/services.js";
import { avatarCanvas } from "../render/art.js";
import { goalPreview } from "../render/goalfx-preview.js";
import { $, closeModal, esc, modal, seg, svg } from "../dom.js";
import { t } from "../../content/i18n.js";

let head = null;        // Kopf, der neben „Für alle Köpfe“ angeboten wird
let onlyHead = false;   // gewählt wird gerade nur für ihn
let stage = null;       // Bühne der Vorschau
const target = () => (onlyHead ? head : null);
/** Wer in der Vorschau jubelt: bei „Für alle Köpfe“ einer, für den die gemeinsame Wahl auch gilt */
const actor = () => (onlyHead || !headGoalfx(head) ? head : CHARS.find(c => owns("chars", c.id) && !headGoalfx(c.id))?.id || head);
const small = () => innerHeight <= 520 && innerWidth > innerHeight;   // wie style.css: Handy quer
const name = id => (id === GOALFX_RANDOM ? t("locker.shuffle") : id ? cosById(id).name : t("locker.noFx"));

/** Mit diesem Kopf anfangen; hat er eine eigene Wahl, gleich dort */
export function startFx(id) { head = id; onlyHead = !!headGoalfx(id); stage = null; }
/** Ist diese Torexplosion hier gewählt? */
export const fxPicked = id => pickedGoalfx(target()) === id;
/** Hier wählen: für alle oder für den Kopf; null: keine bzw. wieder wie alle */
export const pickFx = id => setGoalfx(id, target());
/** Bewegtes Bild einer einzelnen (vor dem Kaufen) */
export function fxPreview(id, who = actor()) {
  const p = goalPreview(...(innerHeight < 360 ? [150, 96] : innerHeight < 430 ? [200, 128] : [240, 154]));
  p.zeige([id], who, S.equip.shoes);
  return p.cv;
}
/** Eine gesperrte auf der Bühne zeigen, bis neu gezeichnet wird; gewählt bleibt, was gewählt war */
export function fxShow(id) { stage.zeige([id], actor(), S.equip.shoes); $("lockerTitle").textContent = name(id); }

/** Kopf antippen: „Nur für …“ */
function askHead(render) {
  modal({ title: t("locker.pickHead"), ribbon: "blue", cls: "wide", dismiss: true, btn: t("ui.cancel"), body: '<div class="fxheads"></div>', onShow: m => {
    m.querySelector(".fxheads").append(...CHARS.filter(c => owns("chars", c.id)).map(c => {
      const b = headButton(c, 56, () => { closeModal(); render(); }); b.append(Object.assign(document.createElement("small"), { textContent: c.name }));
      return b;
    }));
  } });
}
function headButton(c, px, done) {
  const b = document.createElement("button"); b.className = onlyHead && c.id === head ? "on" : ""; b.dataset.head = c.id; b.title = c.name; b.setAttribute("aria-label", t("locker.forHead", { name: c.name }));
  b.append(avatarCanvas(c.id, px, { fill: true })); b.onclick = () => { A.sfx("click"); head = c.id; onlyHead = true; done(); };
  return b;
}

/** Für wen, wer eine eigene Wahl hat, Vorschau. on: der Reiter ist offen */
export function fxScope(on, render) {
  const own = CHARS.filter(c => owns("chars", c.id) && headGoalfx(c.id));
  $("scr-locker").classList.toggle("fx", on); $("lockerScope").hidden = !on; $("lockerOwn").hidden = !on || !own.length; $("btnLockerHead").hidden = !on;
  if (!on) return;
  const who = charById(head).name, fx = goalfxOf(target());
  seg($("lockerScope"), [{ v: false, t: t("locker.forAll") }, { v: true, t: t("locker.forHead", { name: who }) }], onlyHead, v => { onlyHead = v; render(); });
  $("lockerOwn").replaceChildren(Object.assign(document.createElement("small"), { textContent: t("locker.ownChoice") }), ...own.map(c => headButton(c, 34, render)));
  $("btnLockerHead").onclick = () => { A.sfx("click"); askHead(render); };
  stage ||= goalPreview(...(small() ? [170, 110] : [260, 168]));
  $("lockerPreview").replaceChildren(stage.cv);
  stage.zeige(fx === GOALFX_RANDOM ? myGoalfx() : fx ? [fx] : [], actor(), S.equip.shoes);
  $("lockerTitle").textContent = (onlyHead ? who + ": " : "") + name(fx);
}

/** Karten vor den Torexplosionen: wie alle Köpfe, normales Tor, jedes Tor eine andere */
export function fxCards(grid, render) {
  const pick = pickedGoalfx(target()) || (onlyHead ? null : GOALFX_NONE);
  const card = (id, icon, title, sub) => {
    const d = document.createElement("button"), on = pick === id; d.className = "lcard r-basis" + (on ? " on" : ""); d.dataset.id = id || "same";
    d.innerHTML = `<span class="lprev">${svg(icon)}</span><b>${title}</b><small>${esc(sub)}</small><em>${t(on ? "locker.worn" : "locker.wear")}</em>`;
    d.onclick = () => { A.sfx("click"); pickFx(id); render(); };
    grid.append(d);
  };
  if (onlyHead) card(null, "i-users", t("locker.sameAll"), name(goalfxOf(null)));
  card(GOALFX_NONE, "i-ball", t("locker.noFx"), "");
  if (myGoalfx().length > 1) card(GOALFX_RANDOM, "i-swap", t("locker.shuffle"), t("locker.shuffleHint"));
}
