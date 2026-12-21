// Captcha-Brücke (captcha.html): Erweiterungsseiten dürfen keinen fremden Code laden, darum betten sie diese Seite als
// iframe ein und holen das Turnstile-Token per postMessage.
//   Eltern-Rahmen -> Brücke: { t: "captcha", nonce }
//   Brücke -> Eltern-Rahmen: { t: "captcha-token", token, nonce } oder { t: "captcha-error", code, nonce }
//                            { t: "captcha-show" } / { t: "captcha-hide" }: Turnstile braucht einen Klick, iframe zeigen
// Nur Anfragen des einbettenden Rahmens von einer erlaubten Herkunft (bridge/config.js); alles andere bleibt unbeantwortet.
// Antworten gehen nur an genau diese Herkunft. Anfragen laufen nacheinander, jede bekommt ein eigenes Token.
import { turnstileToken } from "../adapters/server/turnstile.js";
import { bridgeConfig } from "./config.js";

const { siteKey, origins } = bridgeConfig(location);
let asker = null, shown = false, queue = Promise.resolve();

const send = (msg, origin) => { if (origin) window.parent.postMessage(msg, origin); };
const token = siteKey && turnstileToken(siteKey, {
  // Klick nötig: Eltern-Rahmen blendet das iframe ein
  allowInteraction: () => { if (!shown) { shown = true; send({ t: "captcha-show" }, asker); } return true; },
});

async function answer(origin, nonce) {
  asker = origin;
  let reply;
  try {
    if (!token) throw new Error("captcha_no_key");
    reply = { t: "captcha-token", token: await token(), nonce };
  } catch (e) {
    reply = { t: "captcha-error", code: String((e && e.message) || "captcha"), nonce };
  }
  if (shown) { shown = false; send({ t: "captcha-hide" }, origin); }
  asker = null;
  send(reply, origin);
}

window.addEventListener("message", e => {
  if (window.parent === window || e.source !== window.parent || !origins.includes(e.origin)) return;
  const d = e.data;
  if (!d || d.t !== "captcha" || !["string", "number"].includes(typeof d.nonce)) return;
  queue = queue.then(() => answer(e.origin, d.nonce));
});
