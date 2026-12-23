# Aus der Skizze ein Modul machen
Lies zuerst docs/inhalte.md (Abschnitte Regeln, Tor, Ton, Fertig) und skizzen/AUFTRAG.md (/home/user/wt/skizzen/skizzen/AUFTRAG.md, Anspruch und Grenzen gelten weiter). Vorbilder: js/inhalte/tore/tresor, js/inhalte/tore/welle.
Arbeitsordner: der eigene Worktree /home/user/wt/ta-<id>, eigener Branch claude/inhalt-tore-a-<id>. Nur js/inhalte/tore/<id>/ ändern, dazu was `npm run inhalte` erzeugt. Nichts Gemeinsames von Hand ändern (js/ui, tools, tests, docs, andere Inhalte, VERSION, Migrationen); fehlt etwas, im Ergebnis nennen.
- Anlegen: `npm run inhalte -- neu tore <id>`, dann daten.js (status "vorrat", rarity, col, ic), texte.js (Name in de en es pt uk ru, kurz und natürlich), bild.js, ton.js (`{ laut, spiel({ osc, noise }) }`).
- bild.js: Import nur aus "../../zeichnen.js", ein `export default`. Dort heißt `at` jetzt `bei`; G, W, GOAL_W sind da, W nie beim Laden ausrechnen. Prüfe zeichnen.js auf vorhandene Hilfen, bevor du eigene behältst (auge, zungen, glut, hash, streu, rohr, staub …).
- Eigene Kopf-Reaktion: Funktion `(p, r, k, e, s) => ({ mood, rot, dx, dy, sc, face, front, back })` direkt eintragen: `react: { opp: [fn, 0.8], me: fn2 }`; s ist die Szene (bei „Weniger Bewegung“ mit s.t = still). `reducedMotion` gibt es nicht: `a.calm` in start an s merken (s.calm).
- Sauber (verbindlich): kein toter oder auskommentierter Code, keine TODO, keine Skizzenreste, nichts doppelt, sprechende Namen, Szene in klar benannte Funktionen geteilt (Zeitplan oben als benannte Konstanten), Kommentare knapp und nur für das Warum oder als Überschrift, Stil und Zeilenbreite wie die Vorbilder (Zeilen höchstens etwa 200 Zeichen). bild.js so kurz, wie es die Zeichnung zulässt (Richtwert unter 25 KB): Unsichtbares und Überflüssiges streichen, ohne dass es schlechter aussieht.
- Szene ist nur Bild: kein Einfluss auf den Spielstand. Kein Zustand im Modul, nur an s. Kein Math.random für Formen, die beim nächsten Bild gleich sein müssen.

## Prüfen (vier Kerne werden von acht Agenten geteilt: nur eins nach dem anderen)
- `node /home/user/wt/skizzen/skizzen/modul.mjs --root /home/user/wt/ta-<id> <id> <ziel.jpg> [Optionen wie schau.mjs]` Kontaktbogen im echten Tor-Moment, Bilder nach /home/user/wt/skizzen/skizzen/<id>/
- `/home/user/wt/skizzen/skizzen/klang.sh /home/user/wt/ta-<id> <id>`: Lautstärke, Ziel -20 dB (Toleranz 1,5), mit `laut` einstellen
- `KD_INHALT=tore/<id> node --test tests/sim/inhalte.test.mjs` und `… tests/e2e/inhalte.test.mjs` (Vertrag), `npm run lint`
- `npm run labor -- messen tore/<id>` (Ziel höchstens 1,2; Ausreißer durch Last nachmessen)
Zwischenstände: committen und `git push -q -u origin HEAD` (nur dieser Branch), Commit-Text deutsch und sachlich, mit diesen beiden Schlusszeilen:
Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01LAwiQgBbigtt9aetAj51s1
Kein Pull Request, kein anderer Branch, keine verbundenen Dienste.
