// Erzeugt die Support-Seite support/index.html (alle Spielsprachen): npm run legal. Stil und Sprachwahl wie die
// Rechtsseiten (tools/gen-legal.mjs), das Formular bedient support/support.js, den Versand macht workers/support/.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { LANGS, LANG_NAMES } from "../js/content/i18n.js";
import { HONEYPOT, LIMITS, TOPICS } from "../support/form.js";
import { LEGAL, langScript } from "./gen-legal.mjs";

export const SUPPORT_URL = "https://headstars.app/support/";
export const SUPPORT_API = "https://support-api.headstars.app/";

export const TEXT = {
  de: { back: "← Zurück zum Spiel", title: "Support", intro: "Problem, Frage oder Idee? Schreib uns.", direct: "Du kannst auch direkt eine E-Mail schicken:",
    topic: "Anliegen", problem: "Problem melden", account: "Konto", idea: "Idee", other: "Sonstiges",
    email: "Deine E-Mail-Adresse", emailHint: "Dorthin schicken wir die Antwort.", emailError: "Bitte gib eine gültige E-Mail-Adresse ein.",
    message: "Nachricht", messageHint: "Hilfreich: dein Spielername und bei Problemen dein Gerät und Browser.", messageError: "Bitte schreib eine Nachricht.",
    privacy: "Wie wir mit deinen Angaben umgehen, steht im {a}Datenschutz{/a}.", send: "Senden", busy: "Wird gesendet …",
    sent: "Danke, deine Nachricht ist gesendet.", sentTo: "Wir antworten an", failed: "Das Senden hat nicht geklappt.", failedHelp: "Dein Text ist noch da. Versuch es später noch einmal oder schreib an" },
  en: { back: "← Back to the game", title: "Support", intro: "Problem, question or idea? Write to us.", direct: "You can also send an email directly:",
    topic: "Topic", problem: "Report a problem", account: "Account", idea: "Idea", other: "Other",
    email: "Your email address", emailHint: "We will send our reply there.", emailError: "Please enter a valid email address.",
    message: "Message", messageHint: "Helpful: your player name and, for problems, your device and browser.", messageError: "Please write a message.",
    privacy: "How we handle your details is explained in our {a}Privacy Policy{/a}.", send: "Send", busy: "Sending …",
    sent: "Thanks, your message has been sent.", sentTo: "We will reply to", failed: "Your message could not be sent.", failedHelp: "Your text is still here. Try again later or write to" },
  es: { back: "← Volver al juego", title: "Soporte", intro: "¿Un problema, una pregunta o una idea? Escríbenos.", direct: "También puedes enviar un correo directamente:",
    topic: "Asunto", problem: "Informar de un problema", account: "Cuenta", idea: "Idea", other: "Otro",
    email: "Tu correo electrónico", emailHint: "Te responderemos a esta dirección.", emailError: "Introduce un correo electrónico válido.",
    message: "Mensaje", messageHint: "Nos ayuda saber tu nombre de jugador y, si hay un problema, tu dispositivo y navegador.", messageError: "Escribe un mensaje.",
    privacy: "En la {a}política de privacidad{/a} explicamos cómo tratamos tus datos.", send: "Enviar", busy: "Enviando…",
    sent: "Gracias, tu mensaje se ha enviado.", sentTo: "Responderemos a", failed: "No se ha podido enviar el mensaje.", failedHelp: "Tu texto sigue aquí. Inténtalo más tarde o escribe a" },
  pt: { back: "← Voltar ao jogo", title: "Suporte", intro: "Problema, dúvida ou ideia? Escreva para nós.", direct: "Você também pode enviar um e-mail diretamente:",
    topic: "Assunto", problem: "Relatar um problema", account: "Conta", idea: "Ideia", other: "Outro",
    email: "Seu e-mail", emailHint: "Vamos responder para este endereço.", emailError: "Digite um e-mail válido.",
    message: "Mensagem", messageHint: "Ajuda saber seu nome de jogador e, em caso de problema, seu aparelho e navegador.", messageError: "Escreva uma mensagem.",
    privacy: "Explicamos como tratamos seus dados na {a}política de privacidade{/a} (em inglês).", send: "Enviar", busy: "Enviando…",
    sent: "Obrigado, sua mensagem foi enviada.", sentTo: "Vamos responder para", failed: "Não foi possível enviar a mensagem.", failedHelp: "Seu texto continua aqui. Tente de novo mais tarde ou escreva para" },
  uk: { back: "← Назад до гри", title: "Підтримка", intro: "Проблема, запитання чи ідея? Напиши нам.", direct: "Можна також написати нам напряму на пошту:",
    topic: "Тема", problem: "Повідомити про проблему", account: "Акаунт", idea: "Ідея", other: "Інше",
    email: "Твоя електронна пошта", emailHint: "Ми відповімо на цю адресу.", emailError: "Введи правильну адресу електронної пошти.",
    message: "Повідомлення", messageHint: "Допоможе твоє ім’я в грі, а якщо є проблема — пристрій і браузер.", messageError: "Напиши повідомлення.",
    privacy: "Як ми обробляємо твої дані, описано в {a}політиці конфіденційності{/a}.", send: "Надіслати", busy: "Надсилаємо…",
    sent: "Дякуємо, повідомлення надіслано.", sentTo: "Ми відповімо на", failed: "Не вдалося надіслати повідомлення.", failedHelp: "Твій текст збережено у формі. Спробуй пізніше або напиши на" },
  ru: { back: "← Назад к игре", title: "Поддержка", intro: "Проблема, вопрос или идея? Напиши нам.", direct: "Можно также написать нам напрямую на почту:",
    topic: "Тема", problem: "Сообщить о проблеме", account: "Аккаунт", idea: "Идея", other: "Другое",
    email: "Твоя электронная почта", emailHint: "Мы ответим на этот адрес.", emailError: "Введи правильный адрес электронной почты.",
    message: "Сообщение", messageHint: "Поможет твоё имя в игре, а если есть проблема — устройство и браузер.", messageError: "Напиши сообщение.",
    privacy: "Как мы обрабатываем твои данные, описано в {a}политике конфиденциальности{/a} (на английском).", send: "Отправить", busy: "Отправляем…",
    sent: "Спасибо, сообщение отправлено.", sentTo: "Мы ответим на", failed: "Не удалось отправить сообщение.", failedHelp: "Твой текст остался в форме. Попробуй позже или напиши на" },
};

export function supportPage() {
  const langs = Object.keys(LANGS), mail = `<a href="mailto:${LEGAL.email}">${LEGAL.email}</a>`;
  const section = l => {
    const t = TEXT[l], id = name => `${name}-${l}`;
    const privacy = t.privacy.replace("{a}", `<a href="../legal/privacy.html?lang=${l}">`).replace("{/a}", "</a>");
    return `<section data-l="${l}" lang="${l}">
<nav><a href="../">${t.back}</a>${langs.filter(x => x !== l).map(x => `<a href="?lang=${x}" lang="${x}">${LANG_NAMES[x]}</a>`).join("")}</nav>
<div class="card">
<h1>${t.title}</h1>
<p>${t.intro}<br>${t.direct} ${mail}</p>
<form class="sform" data-url="${SUPPORT_API}" method="post" novalidate hidden>
<fieldset>
<legend>${t.topic}</legend>
<div class="sform__topics">
${TOPICS.map((x, i) => `<label class="sform__topic"><input type="radio" name="topic" value="${x}"${i ? "" : " checked"}>${t[x]}</label>`).join("\n")}
</div>
</fieldset>
<div>
<label class="sform__label" for="${id("email")}">${t.email}</label>
<input class="sform__input" id="${id("email")}" name="email" type="email" autocomplete="email" maxlength="${LIMITS.email}" required aria-describedby="${id("email-hint")}" data-error="${id("email-error")}">
<p class="sform__error" id="${id("email-error")}" hidden>${t.emailError}</p>
<p class="sform__hint" id="${id("email-hint")}">${t.emailHint}</p>
</div>
<div>
<label class="sform__label" for="${id("message")}">${t.message}</label>
<textarea class="sform__input" id="${id("message")}" name="message" rows="7" maxlength="${LIMITS.message}" required aria-describedby="${id("message-hint")}" data-error="${id("message-error")}"></textarea>
<p class="sform__error" id="${id("message-error")}" hidden>${t.messageError}</p>
<p class="sform__hint" id="${id("message-hint")}">${t.messageHint}</p>
</div>
<div class="sform__trap" aria-hidden="true"><input name="${HONEYPOT}" type="text" tabindex="-1" autocomplete="off"></div>
<div class="sform__result sform__result--failed" data-part="failed" role="alert" tabindex="-1" hidden><p><b>${t.failed}</b></p><p>${t.failedHelp} ${mail}.</p></div>
<button class="sform__button" type="submit" data-busy="${t.busy}">${t.send}</button>
<p class="sform__hint">${privacy}</p>
</form>
<div class="sform__result" data-part="sent" role="status" tabindex="-1" hidden><p><b>${t.sent}</b></p><p>${t.sentTo} <span data-part="sentTo"></span>.</p></div>
</div>
</section>`;
  };
  return `<!doctype html>
<!-- ERZEUGT von tools/gen-support.mjs. Nicht von Hand ändern: dort anpassen, dann npm run legal. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TEXT.en.title} – ${LEGAL.game}</title>
<meta name="description" content="${LEGAL.game}: ${TEXT.en.intro}">
<link rel="canonical" href="${SUPPORT_URL}">
<link rel="icon" href="../icons/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="../icons/apple-touch-icon.png">
<link rel="stylesheet" href="../legal/style.css">
<link rel="stylesheet" href="support.css">
${langScript(langs, Object.fromEntries(langs.map(l => [l, `${TEXT[l].title} – ${LEGAL.game}`])))}
<script type="module" src="support.js"></script>
</head>
<body>
<main>
${langs.map(section).join("\n")}
</main>
</body>
</html>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("../support/index.html", import.meta.url), supportPage());
  console.log("support/index.html geschrieben");
}
