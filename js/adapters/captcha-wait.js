// Warten und Pausen beim Captcha, gemeinsam für server/turnstile.js (Webseite) und platform/extension.js (Erweiterung)
const BACKOFF_MS = 60000, BACKOFF_MAX = 15 * 60000;

/** Ergebnis von p, nach ms aber Error(msg); p selbst läuft weiter */
export const within = (p, ms, msg) => {
  let t;
  return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error(msg)), ms); })]).finally(() => clearTimeout(t));
};

/**
 * Im Hintergrund gescheitert: erst nach einer Pause wieder (60 s, jedes Mal doppelt, höchstens 15 min).
 * Auf Knopfdruck (user) gilt keine Pause, und ein Fehler dort löst keine aus.
 */
export function backoff(now = () => Date.now()) {
  let wait = BACKOFF_MS, notBefore = 0;
  return {
    check(user) { if (!user && now() < notBefore) throw new Error("captcha_backoff"); },
    failed(user) { if (!user) { notBefore = now() + wait; wait = Math.min(wait * 2, BACKOFF_MAX); } },
    ok() { wait = BACKOFF_MS; notBefore = 0; },
  };
}
