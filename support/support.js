// Support-Formular (support/index.html): prüfen, senden, Ergebnis zeigen. Das Formular ist versteckt, bis dieses Skript
// läuft; ohne Skript bleibt die E-Mail-Adresse.
import { postJson } from "../js/adapters/server/post-json.js";
import { HONEYPOT, validEmail, validMessage } from "./form.js";

const TIMEOUT_MS = 20000;

function setup(form) {
  const section = form.closest("section"), part = name => section.querySelector(`[data-part="${name}"]`);
  const button = form.querySelector("button"), idle = button.textContent;
  const { email, message } = form.elements;
  const checks = [[email, validEmail], [message, validMessage]].map(([f, valid]) => [f, valid, f.getAttribute("aria-describedby")]);
  let busy = false;

  const check = ([field, valid, hint]) => {
    const ok = valid(field.value.trim()), error = field.dataset.error;
    field.setAttribute("aria-invalid", String(!ok));
    field.setAttribute("aria-describedby", ok ? hint : `${error} ${hint}`);
    document.getElementById(error).hidden = ok;
    return ok;
  };
  // Eine Fehlermeldung verschwindet, sobald die Eingabe stimmt
  for (const c of checks) c[0].addEventListener("input", () => { if (c[0].getAttribute("aria-invalid") === "true") check(c); });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (busy) return;
    part("failed").hidden = true;
    const wrong = checks.filter(c => !check(c));
    if (wrong.length) { wrong[0][0].focus(); return; }
    busy = true;
    button.setAttribute("aria-disabled", "true");
    button.textContent = button.dataset.busy;
    const status = await postJson(form.dataset.url, {
      topic: form.elements.topic.value, email: email.value.trim(), message: message.value.trim(), [HONEYPOT]: form.elements[HONEYPOT].value,
    }, TIMEOUT_MS);
    const sent = status >= 200 && status < 300;
    busy = false;
    button.removeAttribute("aria-disabled");
    button.textContent = idle;
    if (sent) { part("sentTo").textContent = email.value.trim(); form.hidden = true; }
    const box = part(sent ? "sent" : "failed");
    box.hidden = false;
    box.focus();
  });
  form.hidden = false;
}

document.querySelectorAll("form[data-url]").forEach(setup);
