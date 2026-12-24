// „Schreib uns“: Art wählen, schreiben, senden, Danke. Liegt über allem (wie das Kisten-Öffnen), danach steht man wieder
// genau da, wo man war: im Menü, in den Einstellungen oder in der Pause. Geht nie von selbst auf.
import { details } from "../app/diagnostics.js";
import { draft, saveDraft, startFeedback, submit } from "../app/feedback.js";
import { canPicture, fieldPicture } from "../app/field-picture.js";
import { audio as A, input as I } from "../app/services.js";
import { LIMITS, validEmail } from "../content/feedback.js";
import { t } from "../content/i18n.js";
import { $, $$, lockBehind, nextModals, svg, toggle } from "./dom.js";

const SHOW_LEFT = 100;   // Zeichen: so spät erscheint, wie viel noch passt
const DONE = { sent: "i-check", offline: "i-offline", later: "i-clock" };
let kind = "", busy = false, step = "", withDetails = true, picture = "", reply = false;

export const feedbackOpen = () => !$("feedback").hidden;

/** Sichtbarer Bereich über der Bildschirmtastatur: Kopfzeile mit „Senden“ und Textfeld bleiben darin */
function fit() {
  const v = window.visualViewport, el = $("feedback");
  if (!v || el.hidden) return;
  el.style.setProperty("--fb-h", v.height + "px"); el.style.setProperty("--fb-y", v.offsetTop + "px");
}

/** Meldung unter dem Textfeld, ohne Meldung steht dort der Hinweis */
function say(text = "") { $("fbMsg").textContent = text; $("fbPrivate").hidden = !!text; }

function count() {
  const left = LIMITS.message - $("fbText").value.length;
  $("fbLeft").textContent = left <= SHOW_LEFT ? t("fb.left", { n: left }) : "";
}

function show(to) {
  step = to;
  $("fbKinds").hidden = to !== "kind"; $("fbForm").hidden = $("fbSend").hidden = to !== "text"; $("fbDone").hidden = to !== "done";
  $("fbBar").hidden = to === "done";
  $("fbTitle").textContent = t(to === "kind" ? "fb.title" : to === "text" ? `fb.ask.${kind}` : "fb.thanks");
  if (to === "text") {
    $("fbText").placeholder = t(`fb.example.${kind}`);
    $("fbDetailsRow").hidden = kind !== "broken"; $("fbPicRow").hidden = kind !== "broken" || !canPicture();
    say(); count();
  }
  // Am Handy nicht ins Textfeld: die Tastatur verdeckte sonst gleich, was mitgeht
  if (to === "done") $("fbOk").focus(); else if (I.usedPad) $("feedback").querySelector(to === "kind" ? "#fbKinds button" : "#fbText").focus();
  else if (to === "text" && !I.isTouch) $("fbText").focus(); else $("fbTitle").focus();
}

function setPicture(on) {
  picture = on ? fieldPicture(LIMITS.picture) : "";
  $("fbPicOn").setAttribute("aria-pressed", String(!!picture));   // bleibt aus, wenn es gerade kein Bild gibt
  $("fbPic").hidden = !picture;
  if (picture) $("fbPic").src = "data:image/jpeg;base64," + picture; else $("fbPic").removeAttribute("src");
}
function setReply(on) { reply = on; $("fbMailRow").hidden = !on; if (on) $("fbMail").focus(); else say(); }

/** Schalter auf Anfang: Angaben zum Gerät an, Bild und Antwort aus */
function resetForm() {
  withDetails = true; setPicture(false); reply = false;
  $("fbMailRow").hidden = true; $("fbMail").value = "";
  toggle($("fbDetails"), true, v => { withDetails = v; });
  toggle($("fbPicOn"), false, setPicture);
  toggle($("fbReply"), false, setReply);
}

export function openFeedback() {
  A.sfx("click");
  const d = draft();
  kind = d ? d.kind : ""; $("fbText").value = d ? d.text : "";
  $("feedback").hidden = false; lockBehind(); fit(); resetForm();
  show(d ? "text" : "kind");
}

/** Schließen; der Text bleibt als Entwurf auf dem Gerät */
export function closeFeedback() {
  if (!feedbackOpen()) return;
  $("feedback").hidden = true; setPicture(false); lockBehind(); nextModals();
}

/** Zurück-Pfeil, Escape, B am Controller: ein Schritt zurück */
export function feedbackBack() {
  if (busy) return;
  A.sfx("click");
  if (step === "text") show("kind"); else closeFeedback();
}

async function send() {
  if (busy) return;
  const message = $("fbText").value.trim(), email = $("fbMail").value.trim();
  if (!message) { say(t("fb.empty")); $("fbText").focus(); return; }
  if (reply && !validEmail(email)) { say(t("fb.mailBad")); $("fbMail").focus(); return; }
  const label = $("fbSend").querySelector("span"), broken = kind === "broken";
  busy = true; say(); label.textContent = t("fb.sending"); $("fbSend").setAttribute("aria-disabled", "true"); $("fbText").readOnly = true;
  const r = await submit({ kind, message, ...(reply ? { email } : {}), ...(broken && withDetails ? { details: details() } : {}), ...(broken && picture ? { picture } : {}) });
  busy = false; label.textContent = t("fb.send"); $("fbSend").removeAttribute("aria-disabled"); $("fbText").readOnly = false;
  if (!DONE[r]) { say(t("fb." + r)); return; }
  $("fbText").value = "";
  $("fbDoneIcon").innerHTML = svg(DONE[r]);
  $("fbDoneText").textContent = t("fb." + r) + (r === "sent" && reply ? " " + t("fb.replyTo", { mail: email }) : "");
  if (r === "sent") A.sfx("coin");
  if (feedbackOpen()) show("done");
}

export function initFeedback() {
  for (const id of ["btnFeedback", "btnSetFeedback", "btnPauseFeedback", "btnSoundFeedback"]) $(id).onclick = openFeedback;
  $$("#fbKinds button").forEach(b => { b.onclick = () => { A.sfx("click"); kind = b.dataset.kind; saveDraft($("fbText").value.trim() ? { kind, text: $("fbText").value } : null); show("text"); }; });
  $("fbBack").onclick = feedbackBack;
  $("fbSend").onclick = () => { A.sfx("click"); send(); };
  $("fbOk").onclick = () => { A.sfx("click"); closeFeedback(); };
  $("fbText").maxLength = LIMITS.message; $("fbMail").maxLength = LIMITS.email;
  $("fbText").oninput = () => { const text = $("fbText").value; saveDraft(text.trim() ? { kind, text } : null); say(); count(); };
  $("fbMail").onkeydown = e => { if (e.key === "Enter") send(); };
  // In Feldern gehören die Tasten dem Feld (adapters/input), Escape geht trotzdem zurück
  $("fbForm").addEventListener("keydown", e => { if (e.key === "Escape" && !e.isComposing && e.target.matches("input, textarea")) feedbackBack(); });
  if (window.visualViewport) for (const n of ["resize", "scroll"]) window.visualViewport.addEventListener(n, fit);
  startFeedback();
}
