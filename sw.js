// Offline-Unterstützung: erst Netz, dann Cache (so kommen Updates sofort an)
// Vorab speichern mit „no-cache“: jede Datei am Server nachfragen, aber nur laden, was der Browser nicht schon genau so
// hat. Sonst käme beim ersten Start das ganze Spiel ein zweites Mal und bei jeder neuen Version auch das Unveränderte.
const CACHE = "kopfball-v32";
const CORE = [
  "./", "css/style.css", "fonts/lilita.woff2", "fonts/nunito-700.woff2", "fonts/nunito-800.woff2",
  "fonts/nunito-900.woff2", "icons/icon-192.png", "icons/wordmark.webp", "index.html",
  "js/adapters/audio/synth.js", "js/adapters/audio/webaudio.js", "js/adapters/auth/guest.js",
  "js/adapters/auth/supabase.js", "js/adapters/captcha-wait.js", "js/adapters/input/dom-input.js",
  "js/adapters/input/flick.js", "js/adapters/net/peerjs.js", "js/adapters/platform/extension-update.js",
  "js/adapters/platform/extension.js", "js/adapters/platform/ticker-worker.js", "js/adapters/platform/web.js",
  "js/adapters/server/config.js", "js/adapters/server/supabase-rest.js", "js/adapters/server/supabase.js",
  "js/adapters/server/turnstile.js", "js/adapters/storage/local.js", "js/adapters/storage/safe.js",
  "js/adapters/storage/synced.js", "js/app/account.js", "js/app/activity.js", "js/app/consent.js",
  "js/app/cosmetics.js", "js/app/effects.js", "js/app/emote-state.js", "js/app/first.js", "js/app/friends.js",
  "js/app/game.js", "js/app/loop.js", "js/app/matchmaking.js", "js/app/modes.js", "js/app/netcode.js",
  "js/app/online-gate.js", "js/app/online.js", "js/app/perfhud.js", "js/app/presence.js", "js/app/profile.js",
  "js/app/rbnet.js", "js/app/receipt.js", "js/app/recorder.js", "js/app/relay.js", "js/app/results.js",
  "js/app/services.js", "js/app/session.js", "js/app/state.js", "js/app/ticker.js", "js/app/track.js",
  "js/app/warmup.js", "js/content/backend.js", "js/content/bestand.js", "js/content/career.js",
  "js/content/config.js", "js/content/cosmetics.js", "js/content/dmath.js", "js/content/i18n.js",
  "js/content/i18n/de.js", "js/content/i18n/en.js", "js/content/i18n/es.js", "js/content/i18n/plural.js",
  "js/content/i18n/pt.js", "js/content/i18n/ru.js", "js/content/i18n/uk.js", "js/content/info-pages.js",
  "js/content/layouts.js", "js/core/bot/brain.js", "js/core/bot/levels.js", "js/core/bot/world.js",
  "js/core/career.js", "js/core/chests.js", "js/core/economy.js", "js/core/first.js", "js/core/physics.js",
  "js/core/rbfix.js", "js/core/rbgame.js", "js/core/rbpeer.js", "js/core/rbstart.js", "js/core/rollback.js",
  "js/core/sim/ball.js", "js/core/sim/base.js", "js/core/sim/eigen.js", "js/core/sim/flug.js",
  "js/core/sim/goal.js", "js/core/sim/match.js", "js/core/sim/obstacles.js", "js/core/sim/player.js",
  "js/core/sim/powerups.js", "js/core/sim/rules.js", "js/core/sim/shoe.js", "js/core/sim/state.js",
  "js/core/sim/supers.js", "js/core/sim/tricks.js", "js/core/sim/tuning.js", "js/core/volume.js",
  "js/inhalte/_erzeugt/bilder.js", "js/inhalte/_erzeugt/daten.js", "js/inhalte/_erzeugt/mechanik.js",
  "js/inhalte/_erzeugt/texte.js", "js/inhalte/_erzeugt/toene.js", "js/inhalte/arenen/backrooms/bild.js",
  "js/inhalte/arenen/eis/bild.js", "js/inhalte/arenen/mond/bild.js", "js/inhalte/arenen/neon/bild.js",
  "js/inhalte/arenen/skate/bild.js", "js/inhalte/arenen/stadion/bild.js", "js/inhalte/arenen/strand/bild.js",
  "js/inhalte/arenen/tempel/bild.js", "js/inhalte/arenen/tiefsee/bild.js", "js/inhalte/arenen/tisch/bild.js",
  "js/inhalte/arenen/vulkan/bild.js", "js/inhalte/arenen/zug/bild.js", "js/inhalte/baelle/auge/bild.js",
  "js/inhalte/baelle/beach/bild.js", "js/inhalte/baelle/blase/bild.js", "js/inhalte/baelle/candy/bild.js",
  "js/inhalte/baelle/chrom/bild.js", "js/inhalte/baelle/disco/bild.js", "js/inhalte/baelle/galaxie/bild.js",
  "js/inhalte/baelle/glitch/bild.js", "js/inhalte/baelle/gold/bild.js", "js/inhalte/baelle/graffiti/bild.js",
  "js/inhalte/baelle/iceout/bild.js", "js/inhalte/baelle/klassik/bild.js", "js/inhalte/baelle/neon/bild.js",
  "js/inhalte/baelle/orakel/bild.js", "js/inhalte/baelle/pixel/bild.js", "js/inhalte/baelle/planet/bild.js",
  "js/inhalte/baelle/retro/bild.js", "js/inhalte/baelle/rgb/bild.js", "js/inhalte/baelle/slime/bild.js",
  "js/inhalte/baelle/vapor/bild.js", "js/inhalte/emotes/67/bild.js", "js/inhalte/emotes/aura/bild.js",
  "js/inhalte/emotes/bait/bild.js", "js/inhalte/emotes/crash/bild.js", "js/inhalte/emotes/lockin/bild.js",
  "js/inhalte/emotes/mog/bild.js", "js/inhalte/emotes/peak/bild.js", "js/inhalte/emotes/unbothered/bild.js",
  "js/inhalte/koepfe/bolt/bild.js", "js/inhalte/koepfe/bolt/mechanik.js", "js/inhalte/koepfe/brezel/bild.js",
  "js/inhalte/koepfe/brezel/mechanik.js", "js/inhalte/koepfe/chad/bild.js",
  "js/inhalte/koepfe/chad/mechanik.js", "js/inhalte/koepfe/crypto/bild.js",
  "js/inhalte/koepfe/crypto/mechanik.js", "js/inhalte/koepfe/emo/bild.js", "js/inhalte/koepfe/emo/mechanik.js",
  "js/inhalte/koepfe/flummi/bild.js", "js/inhalte/koepfe/flummi/mechanik.js",
  "js/inhalte/koepfe/gamer/bild.js", "js/inhalte/koepfe/gamer/mechanik.js", "js/inhalte/koepfe/kaiser/bild.js",
  "js/inhalte/koepfe/kaiser/mechanik.js", "js/inhalte/koepfe/kaktus/bild.js",
  "js/inhalte/koepfe/kaktus/mechanik.js", "js/inhalte/koepfe/kalle/bild.js",
  "js/inhalte/koepfe/kalle/mechanik.js", "js/inhalte/koepfe/magnus/bild.js",
  "js/inhalte/koepfe/magnus/mechanik.js", "js/inhalte/koepfe/max/bild.js", "js/inhalte/koepfe/max/mechanik.js",
  "js/inhalte/koepfe/moai/bild.js", "js/inhalte/koepfe/moai/mechanik.js", "js/inhalte/koepfe/nala/bild.js",
  "js/inhalte/koepfe/nala/mechanik.js", "js/inhalte/koepfe/npc/bild.js", "js/inhalte/koepfe/npc/mechanik.js",
  "js/inhalte/koepfe/oma/bild.js", "js/inhalte/koepfe/oma/mechanik.js", "js/inhalte/koepfe/phantom/bild.js",
  "js/inhalte/koepfe/phantom/mechanik.js", "js/inhalte/koepfe/rapper/bild.js",
  "js/inhalte/koepfe/rapper/mechanik.js", "js/inhalte/koepfe/raver/bild.js",
  "js/inhalte/koepfe/raver/mechanik.js", "js/inhalte/koepfe/rocco/bild.js",
  "js/inhalte/koepfe/rocco/mechanik.js", "js/inhalte/koepfe/sigma/bild.js",
  "js/inhalte/koepfe/sigma/mechanik.js", "js/inhalte/koepfe/tank/bild.js",
  "js/inhalte/koepfe/tank/mechanik.js", "js/inhalte/koepfe/tina/bild.js", "js/inhalte/koepfe/tina/mechanik.js",
  "js/inhalte/koepfe/yuki/bild.js", "js/inhalte/koepfe/yuki/mechanik.js",
  "js/inhalte/rahmen/league-bronze/bild.js", "js/inhalte/rahmen/medal-bronze/bild.js",
  "js/inhalte/rahmen/pass-flame/bild.js", "js/inhalte/rahmen/pass-flood/bild.js",
  "js/inhalte/rahmen/pass-neon/bild.js", "js/inhalte/rahmen/pass-net/bild.js",
  "js/inhalte/rahmen/pass-pixel/bild.js", "js/inhalte/rahmen/pass-turf/bild.js",
  "js/inhalte/schuhe/blink/bild.js", "js/inhalte/schuhe/canvas/bild.js", "js/inhalte/schuhe/chunky/bild.js",
  "js/inhalte/schuhe/clog/bild.js", "js/inhalte/schuhe/gold/bild.js", "js/inhalte/schuhe/klassiker/bild.js",
  "js/inhalte/schuhe/latschen/bild.js", "js/inhalte/schuhe/neon/bild.js", "js/inhalte/schuhe/stollen/bild.js",
  "js/inhalte/schuhe/zehen/bild.js", "js/inhalte/toene/stadion/ton.js", "js/inhalte/tore/67/bild.js",
  "js/inhalte/tore/67/ton.js", "js/inhalte/tore/achterbahn/bild.js", "js/inhalte/tore/achterbahn/ton.js",
  "js/inhalte/tore/aura/bild.js", "js/inhalte/tore/aura/ton.js", "js/inhalte/tore/brainrot/bild.js",
  "js/inhalte/tore/brainrot/ton.js", "js/inhalte/tore/crash/bild.js", "js/inhalte/tore/crash/ton.js",
  "js/inhalte/tore/dank/bild.js", "js/inhalte/tore/dank/ton.js", "js/inhalte/tore/drache/bild.js",
  "js/inhalte/tore/drache/ton.js", "js/inhalte/tore/ente/bild.js", "js/inhalte/tore/ente/ton.js",
  "js/inhalte/tore/glitch/bild.js", "js/inhalte/tore/glitch/ton.js", "js/inhalte/tore/katze/bild.js",
  "js/inhalte/tore/katze/ton.js", "js/inhalte/tore/ko/bild.js", "js/inhalte/tore/ko/ton.js",
  "js/inhalte/tore/netz/bild.js", "js/inhalte/tore/netz/ton.js", "js/inhalte/tore/peak/bild.js",
  "js/inhalte/tore/peak/ton.js", "js/inhalte/tore/welle/bild.js", "js/inhalte/tore/welle/ton.js",
  "js/inhalte/werkzeug.js", "js/inhalte/zeichnen.js", "js/landing-src.js", "js/main.js", "js/ports/auth.js",
  "js/ports/devices.js", "js/ports/platform.js", "js/ports/server.js", "js/ports/storage.js",
  "js/ports/transport.js", "js/ui/brand.js", "js/ui/coach.js", "js/ui/controls.js", "js/ui/dom.js",
  "js/ui/emotes.js", "js/ui/hud.js", "js/ui/install.js", "js/ui/juggle.js", "js/ui/modals.js", "js/ui/nav.js",
  "js/ui/render/arena-werkzeug.js", "js/ui/render/art.js", "js/ui/render/ball-werkzeug.js",
  "js/ui/render/balls.js", "js/ui/render/chest-art.js", "js/ui/render/emote-werkzeug.js",
  "js/ui/render/figuren.js", "js/ui/render/frames.js", "js/ui/render/goalfx.js",
  "js/ui/render/inhalt-bilder.js", "js/ui/render/juggle-art.js", "js/ui/render/kopf-werkzeug.js",
  "js/ui/render/layers.js", "js/ui/render/modeart.js", "js/ui/render/moments.js", "js/ui/render/paint.js",
  "js/ui/render/powerup-art.js", "js/ui/render/powerup-fx.js", "js/ui/render/rahmen-werkzeug.js",
  "js/ui/render/render.js", "js/ui/render/schuh-werkzeug.js", "js/ui/render/shoes.js",
  "js/ui/render/spur-werkzeug.js", "js/ui/render/super-trails.js", "js/ui/render/tor-werkzeug.js",
  "js/ui/screens/account.js", "js/ui/screens/achievements.js", "js/ui/screens/board.js",
  "js/ui/screens/career.js", "js/ui/screens/chests.js", "js/ui/screens/end.js", "js/ui/screens/friends.js",
  "js/ui/screens/home.js", "js/ui/screens/locker.js", "js/ui/screens/modes.js", "js/ui/screens/online.js",
  "js/ui/screens/pass.js", "js/ui/screens/profile.js", "js/ui/screens/rules.js", "js/ui/screens/run.js",
  "js/ui/screens/search.js", "js/ui/screens/select.js", "js/ui/screens/settings.js", "js/ui/screens/setup.js",
  "js/ui/screens/shop.js", "js/ui/screens/tasks.js", "js/ui/sharecard.js", "js/ui/stage-juggle.js",
  "js/ui/volume.js", "js/ui/warmhud.js", "manifest.webmanifest", "vendor/peerjs.min.js", "vendor/qrcode.js"
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "no-cache" })))).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // nur gute, eigene Antworten speichern; Seitenaufrufe mit Zusätzen (?join=, ?kauf=) nicht: sonst wächst der Speicher und offline kämen Fehlerseiten
  // Seitenaufrufe: Weiterleitungen dem Browser überlassen (redirect manual), sonst lehnt er die Antwort ab
  // am Server nachfragen statt den HTTP-Cache (GitHub Pages: 10 min) zu nehmen: sonst kommt eine neue Version erst spät an
  const req = e.request.mode === "navigate" ? new Request(e.request.url, { cache: "no-cache", credentials: "same-origin", redirect: "manual" }) : new Request(e.request, { cache: "no-cache" });
  e.respondWith(fetch(req).then(r => { if (r.ok && r.type === "basic" && !(e.request.mode === "navigate" && u.search)) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});
// Push fürs Admin-Dashboard (Server: supabase/functions/admin-push). Gleiches tag ersetzt die vorige Nachricht,
// renotify meldet sich trotzdem neu.
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(String(d.title || "Headstars"), {
    body: String(d.body || ""), tag: String(d.tag || "admin"), renotify: true,
    icon: "icons/icon-192.png", data: { url: typeof d.url === "string" ? d.url : "admin.html" },
  }));
});
// Antippen: offenes Dashboard nach vorne holen, sonst öffnen. Nur eigene Adressen (fremde Links aus der Nachricht nie)
self.addEventListener("notificationclick", e => {
  e.notification.close();
  let u;
  try { u = new URL((e.notification.data && e.notification.data.url) || "admin.html", self.registration.scope); } catch (_) { return; }
  if (u.origin !== location.origin) return;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const open = list.find(c => new URL(c.url).pathname === u.pathname);
    if (open) return open.focus();
    return self.clients.openWindow(u.href);
  }));
});
