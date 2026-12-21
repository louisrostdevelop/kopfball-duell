// Captcha-Brücke (captcha.html): Erweiterungsseiten dürfen keinen fremden Code laden, darum betten sie diese Seite als
// iframe ein und holen das Turnstile-Token per postMessage.
//   Eltern-Rahmen -> Brücke: { t: "captcha", nonce }   (nonce: String oder Zahl, kommt in der Antwort zurück)
//   Brücke -> Eltern-Rahmen: { t: "captcha-token", token, nonce } oder { t: "captcha-error", code, nonce }
//                            { t: "captcha-show" } / { t: "captcha-hide" }: Turnstile braucht einen Klick, iframe zeigen
//                            bzw. wieder ausblenden (hide kommt vor dem Ergebnis)
//   Fehlercodes: captcha (Turnstile lehnt ab), captcha_timeout (Prüfung oder Klick zu lange), captcha_load_timeout
//   (Skript lädt nicht in 20 s), captcha_blocked (Skript gesperrt: Werbeblocker, kein Netz), captcha_no_key (kein
//   Site-Key). Keine Pause nach Fehlern: die nächste Anfrage versucht es sofort neu.
// Anfragen erst nach dem load-Ereignis des iframes schicken: vorher hört die Brücke noch nicht zu, die Anfrage geht
// verloren. Antwort spätestens nach ca. 140 s (20 s Skript laden + 120 s Prüfung mit Klick); Anfragen laufen
// nacheinander, jede bekommt ein eigenes Token. iframe mindestens ca. 332×80 px, sonst passt das Kästchen nicht.
// Nur Anfragen des einbettenden Rahmens von einer erlaubten Herkunft (bridge/config.js); alles andere bleibt unbeantwortet.
// Antworten gehen nur an genau diese Herkunft.
import { turnstileToken } from "../adapters/server/turnstile.js";
import { bridgeConfig } from "./config.js";

const { siteKey, origins } = bridgeConfig(location);
let asker = null, shown = false, queue = Promise.resolve();

const send = (msg, origin) => { if (origin) window.parent.postMessage(msg, origin); };
const token = siteKey && turnstileToken(siteKey, {
  // Klick nötig: Eltern-Rahmen blendet das iframe ein
  onInteractive: () => { if (!shown) { shown = true; send({ t: "captcha-show" }, asker); } },
});

async function answer(origin, nonce) {
  asker = origin;
  let reply;
  try {
    if (!token) throw new Error("captcha_no_key");
    // user: jede Anfrage kommt von einer Handlung in der Erweiterung, also Kästchen zeigen und keine Pause nach Fehlern
    reply = { t: "captcha-token", token: await token({ user: true }), nonce };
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
  queue = queue.then(() => answer(e.origin, d.nonce)).catch(() => {});
});
