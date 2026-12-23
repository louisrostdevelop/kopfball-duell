// Austauschbare Dienste. main.js steckt beim Start die Adapter ein (provide), alle anderen Module sprechen
// nur über diese Stellvertreter mit ihnen. So lässt sich z. B. PeerJS durch einen eigenen Server ersetzen,
// ohne dass Spielablauf oder Bildschirme sich ändern. Schnittstellen: siehe js/ports/.
const impl = {};
const port = name => new Proxy({}, {
  get(_, key) {
    const o = impl[name];
    if (!o) throw new Error(`Dienst "${name}" ist nicht eingesteckt`);   // i18n-ok: Entwicklerfehler
    const v = o[key];
    return typeof v === "function" ? v.bind(o) : v;
  },
});
/** @type {import("../ports/devices.js").AudioOut} */
export const audio = port("audio");
/** @type {import("../ports/devices.js").InputSource} */
export const input = port("input");
/** @type {import("../ports/transport.js").Transport} */
export const net = port("net");
/** @type {import("../ports/auth.js").AuthProvider} */
export const auth = port("auth");
/** @type {import("../ports/platform.js").Platform} */
export const platform = port("platform");

/** @type {import("../ports/server.js").GameServer} optional: ohne Server läuft alles lokal */
export const server = port("server");

/** @type {import("../ports/feedback.js").FeedbackSender} */
export const feedback = port("feedback");

/** @param {{ audio?: object, input?: object, net?: object, auth?: object, platform?: object, feedback?: object, server?: object }} services */
export function provide(services) { Object.assign(impl, services); }
/** Ist ein Dienst eingesteckt? (für optionale Dienste wie server) */
export const has = name => !!impl[name];
