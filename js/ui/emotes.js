// Emote-Leiste unten im Rasen: Tab, Knopf, Maus, Finger und rechter Stick. Die Elemente entstehen einmal beim Start und
// werden zum Anpfiff nur neu beschriftet; geöffnet wird über eine Klasse (style.css, nur transform und opacity).
import { FOOT, HR, SR } from "../content/config.js";
import { cosById } from "../content/cosmetics.js";
import { displayFont, t } from "../content/i18n.js";
import { coverGate, emoteState } from "../app/emote-state.js";
import { EMOTE_GAP, emoteLock, sendEmote } from "../app/game.js";
import { S, save } from "../app/profile.js";
import { audio as A, input as I } from "../app/services.js";
import { App, inGame, myIdx } from "../app/state.js";
import { $, onTap, toast } from "./dom.js";
import { reducedMotion } from "./motion.js";
import { drawEmojiBild, emoteCanvas } from "./render/art.js";
import { bubbleAt, holdBubble, setMuted, viewInfo, viewStamp } from "./render/render.js";

const ARROWS = ["↑", "→", "↓", "←"], GLYPH = 64, FLY_MS = 180;
const st = emoteState(), gate = coverGate();
const btns = [];
let size = 48, area = { l: 0, r: 0, t: 0 }, slots = [], bar, fly, fill, fillAnim = null, locked = false, view = -1, finger = null, pressed = false, onMute = false;

/** Tab gehört dem Spiel: es läuft, und nichts liegt darüber, das den Fokuswechsel braucht */
export const playing = () => inGame() && !App.netWait && $("modal").hidden && $("chestOpen").hidden && $("rotate").hidden;
const allowed = () => playing() && App.mode !== "local" && !App.paused && App.st.ph !== "end";
export const emotesOpen = () => st.open;

/** Bild eines Platzes, einmal zum Anpfiff: Figur-Emotes wie auf ihrer Karte, mit dem eigenen Kopf ch */
function draw(cv, e, ch) {
  const c = cosById(e), txt = c ? (c.kind === "emoji" ? c.glyph : c.ic) : e, px = Math.round(GLYPH * Math.min(3, Math.max(1.5, window.devicePixelRatio || 1)));
  cv.width = cv.height = px;
  const x = cv.getContext("2d"), figur = c?.kind === "emote" && emoteCanvas(c, GLYPH, ch); if (figur) { x.drawImage(figur, 0, 0, px, px); return; }
  x.save(); x.translate(px / 2, px / 2); const gemalt = drawEmojiBild(x, c, px * 0.42); x.restore(); if (gemalt) return;
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#15112e";
  const font = n => { x.font = /^[\w-]+$/.test(txt) ? `${n}px ${displayFont()}` : `${n}px system-ui, "Apple Color Emoji", "Segoe UI Emoji"`; };
  font(px * 0.66); const w = x.measureText(txt).width;
  if (w > px * 0.94) font(px * 0.66 * px * 0.94 / w);
  x.fillText(txt, px / 2, px * 0.54);
}

/** Zum Anpfiff: die vier Plätze beschriften */
export function setEmotes(list, ch) {
  hideEmotes(); slots = list; view = -1;
  btns.forEach((b, n) => {
    const e = list[n], c = cosById(e);
    b.hidden = !e; if (!e) return;
    draw(b.firstChild, e, ch);
    b.setAttribute("aria-label", `${c ? c.name : e}, ${t("hud.emoteKey", { n: n + 1 })}`);
  });
  bar.setAttribute("aria-label", t("ctl.emotes"));
  paintMute();
}

/** Größe nach der Fensterhöhe (Handy: fest, der Streifen unter dem Feld ist gleich hoch) und Lage in Feldkoordinaten */
function place() {
  const v = viewInfo();
  size = I.isTouch ? 48 : Math.round(Math.max(48, Math.min(96, v.ch * 56 / 720)));
  $("gameBtns").style.setProperty("--eb", size + "px");
  const x = bar.offsetLeft, y = bar.offsetTop;
  area = { l: (x - v.ox) / v.s, r: (x + bar.offsetWidth - v.ox) / v.s, t: (y - v.oy) / v.s };
}

/** Ball oder Figur unter der Leiste (pad: Rand in Feldeinheiten)? */
function covers(pad) {
  const hit = (x, r, bottom) => x + r > area.l - pad && x - r < area.r + pad && bottom > area.t - pad;
  const b = App.st.b;
  return hit(b.x, b.r, b.y + b.r) || App.st.p.some(p => { return hit(p.x, HR * p.sc, p.y + (FOOT + SR) * p.sc); });
}

function setLock(left) {
  const on = left > 0;
  if (on !== locked) { locked = on; bar.classList.toggle("locked", on); btns.forEach(b => b.setAttribute("aria-disabled", String(on))); }
  if (fillAnim) { fillAnim.cancel(); fillAnim = null; }
  if (on) fillAnim = fill.animate({ scale: [`${Math.min(1, left / (EMOTE_GAP * 1000))} 1`, "0 1"] }, { duration: left, fill: "forwards" });
}

function show(pad = false) {
  st.show(performance.now()); pressed = false;
  btns.forEach((b, n) => { b.classList.remove("pick"); b.classList.toggle("last", slots[n] === st.last); });
  bar.classList.remove("sent"); bar.classList.toggle("pad", pad); bar.classList.add("open");
  $("btnEmote").setAttribute("aria-expanded", "true");
  $("touch").classList.add("emotes");   // der Lauf-Hinweis läge darunter
  bar.classList.toggle("under", gate(covers(0), covers(0), performance.now(), true));
  setLock(emoteLock());
}
export function hideEmotes() {
  if (!st.open) return;
  st.hide(); bar.classList.remove("open"); $("touch").classList.remove("emotes");
  $("btnEmote").setAttribute("aria-expanded", "false");
}

/** Das gewählte Emote fliegt von seinem Platz dorthin, wo die Sprechblase aufgeht; sie wartet so lange (nur gezeichnet) */
function flyFrom(b) {
  const i = myIdx(), p = App.st.p[i];
  if (reducedMotion() || !p) return;
  const r = b.getBoundingClientRect(), v = viewInfo(), x = r.left + (r.width - size) / 2, y = r.top + (r.height - size) / 2;
  const at = bubbleAt(p), tx = v.ox + (at.x + p.vx * FLY_MS / 1000) * v.s - size / 2, ty = v.oy + at.y * v.s - size / 2;
  const c = fly.getContext("2d"), src = b.firstChild;
  if (fly.width !== src.width) fly.width = fly.height = src.width; else c.clearRect(0, 0, fly.width, fly.height);
  c.drawImage(src, 0, 0);
  holdBubble(i, FLY_MS);
  fly.animate([
    { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1 },
    { transform: `translate(${tx}px, ${ty}px) scale(${58 * at.k * v.s / size})`, opacity: 1 },
  ], { duration: FLY_MS, easing: "cubic-bezier(.3, 0, .5, 1)" });
}

/** Platz n senden. Gesperrt: nichts vormerken, eine offene Leiste bleibt offen */
export function pickEmote(n) {
  const e = slots[n];
  if (!e || !allowed() || !sendEmote(e)) return false;
  if (st.open) { flyFrom(btns[n]); btns[n].classList.add("pick"); bar.classList.add("sent"); hideEmotes(); }
  return true;
}
/** Nach jedem gesendeten Emote (game.js) */
export function emoteSent(e) { st.sent(e); }

export function tabEmotes() {
  if (!allowed()) return;
  if (!st.open) { show(); return; }
  const e = st.tab(performance.now(), slots);
  if (e) pickEmote(slots.indexOf(e));
}

/** Rechter Stick: sendet sofort. Beim allerersten Mal zeigt die Leiste kurz, welche Richtung welches Emote ist */
export function flickEmote(n) {
  if (!allowed()) return;
  pickEmote(n);
  if (!S.emotePad) { S.emotePad = true; save(); show(true); }
}

/** Jedes Bild (loop.js): Frist, Spielende, Verbindungswarten, Bildschirmwechsel; Leiste neu einpassen nach Größenänderung */
export function tickEmotes() {
  if (view !== viewStamp()) { view = viewStamp(); place(); }
  if (!st.open) return;
  if (!allowed() || st.expired(performance.now())) { hideEmotes(); return; }
  bar.classList.toggle("under", gate(covers(0), covers(24), performance.now()));
  if (locked !== emoteLock() > 0) setLock(emoteLock());
}

/** Erstes eigenes Tor: einmal sagen, wie man Emotes sendet; solange die Hinweise zur Steuerung laufen, noch nicht. say: zeigt ihn */
export function emoteTip(say = text => toast(text, "i-smile")) {
  if (S.emoteTip || !S.tutorial) return;
  S.emoteTip = true; save();
  say(t({ pad: "hud.emoteTipPad", touch: "hud.emoteTipTouch", keys: "hud.emoteTip" }[I.lastInput]));
}

function paintMute() {
  const off = !!S.muteOpp;
  bar.querySelector(".mute").setAttribute("aria-pressed", String(off)); bar.querySelector(".mute").setAttribute("aria-label", t("hud.muteOpp"));
  $("btnPauseMute").setAttribute("aria-pressed", String(off));
  $("btnPauseMute").querySelector("span").textContent = t(off ? "pause.oppOff" : "pause.oppOn");
}
function toggleMute() {
  S.muteOpp = !S.muteOpp; save(); paintMute();
  setMuted([0, 1].map(i => i !== myIdx() && App.mode !== "local" && !!S.muteOpp));
}

export function initEmotes() {
  bar = $("emoteBar"); fly = $("emoteFly"); fill = bar.querySelector(".lockbar i");
  const mute = bar.querySelector(".mute");
  const act = b => {
    if (!st.open) return;
    const n = btns.indexOf(b);
    if (n >= 0) { pickEmote(n); return; }
    toggleMute(); st.show(performance.now());
    toast(t(S.muteOpp ? "hud.muted" : "hud.unmuted"), "i-chat");
  };
  for (let n = 0; n < 4; n++) {
    const b = document.createElement("button"); b.type = "button"; b.tabIndex = -1;
    const key = document.createElement("i"), dir = document.createElement("i"), cv = document.createElement("canvas");
    key.className = "key"; key.textContent = String(n + 1); dir.className = "dir"; dir.textContent = ARROWS[n];
    b.append(cv, key, dir); bar.insertBefore(b, mute); btns.push(b);
  }
  // Bei Emotes zählt schon das Aufsetzen, bei „Gegner stumm“ erst das Loslassen auf dem Knopf; ein zweiter Finger gilt
  // erst, wenn der erste weg ist. Der Klick danach zählt nicht noch einmal, ein Klick ohne Zeiger (Screenreader) schon.
  bar.addEventListener("pointerdown", e => {
    if (finger !== null || e.button > 0) return;
    finger = e.pointerId;
    const b = e.target.closest("button"); if (!b) return;
    pressed = true; onMute = b === mute && st.open;
    if (onMute) st.show(performance.now()); else act(b);   // die Frist beginnt neu, damit die Leiste vor dem Loslassen nicht zugeht
  });
  const up = e => {
    if (e.pointerId !== finger) return;
    const r = mute.getBoundingClientRect(), hit = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (onMute && hit && e.type === "pointerup") act(mute);
    finger = null; onMute = false;
  };
  window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  bar.addEventListener("mousedown", e => e.preventDefault());   // Fokus bleibt beim Spiel
  bar.addEventListener("click", e => { const b = e.target.closest("button"); if (pressed || !b) { pressed = false; return; } act(b); });
  window.addEventListener("blur", () => { finger = null; onMute = false; hideEmotes(); });
  onTap($("btnEmote"), () => { if (st.open) hideEmotes(); else if (allowed()) show(); });
  $("btnPauseMute").onclick = () => { A.sfx("click"); toggleMute(); };
}
