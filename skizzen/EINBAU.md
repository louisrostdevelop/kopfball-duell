# Einbau der zwölf Tore als Inhaltsmodule (ergänzt AUFTRAG.md; bei Widerspruch gilt dies)

- Du arbeitest nur in deinem Worktree `/home/user/tb-<id>` (Branch `claude/inhalt-tore-b-<id>`) und änderst dort nur `js/inhalte/tore/<id>/bild.js` und `ton.js`. `daten.js` und `texte.js` sind fertig. Quelle ist `/home/user/tore-b-skizzen/skizzen/<id>/final.js`, Pflichtlektüre `docs/inhalte.md` (Tor, Ton, Regeln für alle) und als Vorbild `js/inhalte/tore/drache/bild.js`, `ton.js` von katze.
- `bild.js`: genau ein `export default`, eine Importzeile nur aus `../../zeichnen.js` (kein `as`; `at` heißt dort `bei`; feld, welt, frei, aus, einmal, mix, staub, rohr, strich, auge gibt es dort, nicht nachbauen). Schuhe, charById und reducedMotion gibt es dort nicht: Den echten Spieler samt seinen Schuhen bewegst du über die Reaktion (dx, dy, rot, sc, mood, feet), statt ihn nachzubauen, wo es geht.
- Eigene Reaktion: `react: { opp: [fn, verzögerung], me: … }` mit `fn(p, r, k, e, s)` → `{ dx, dy, rot, sc, dir, mood, feet, back(c), face(c), front(c) }`. `s` ist dieselbe Szene; bei „Weniger Bewegung“ ruht sie bei `s.t = still`. `a.calm`/`a.hi` gibt es in start, back und front.
- `a.P` und `rand` nur für Teilchen in einmaligen Ereignissen; alles, was je Bild gezeichnet wird, aus `s.t` oder `rng`. Canvas-Zustand sauber zurücklassen. `layer`-Namen beginnen mit der id, Farben, von denen die Ebene abhängt, gehören in den Namen; keine veränderlichen Variablen im Modul.
- **Größe:** Ziel höchstens 13 KB, Obergrenze 16 KB für bild.js. Vereinfache: Was auf dem Handy niemand sieht oder den Gag überlädt, fällt weg; Gleiches einmal; Teile, die sich nicht bewegen, in Ebenen. Lesbar bleiben: sprechende kurze deutsche Namen, kurzer Kommentar je Abschnitt, Zeilen höchstens etwa 180 Zeichen, Funktionen je Figur.
- **Klarer Zeitplan:** höchstens drei Schritte plus ein kurzer Abgang. Die Pointe steht mindestens 0,4 s. Lieber eine Idee weniger als Gedränge.
- `ton.js` nach Vertrag: `{ laut, spiel(K) { K.osc(type, f0, f1, dauer, vol, wann); K.noise(dauer, vol, type, freq, q, wann, f1); … } }`, Zeiten wie im Bild, Pointe hörbar, Kommentar in einer Zeile.
- Prüfen im Worktree: `npx eslint js/inhalte/tore/<id>`, `node tools/inhalte.mjs --pruefen`, `KD_INHALT=tore/<id> node --test tests/sim/inhalte.test.mjs`, `KD_INHALT=tore/<id> node --test tests/e2e/inhalte.test.mjs`, `node tools/labor.mjs messen tore/<id>` (Ziel höchstens 1,2; der Rechner ist geteilt, Ausreißer nachmessen).
- Bildersatz: im Worktree `bash /home/user/tore-b-skizzen/skizzen/satz.sh <id>`, einzelne Folgen `node /home/user/tore-b-skizzen/skizzen/bild.mjs <id> <ziel.jpg> …`. Alle Bilder mit Read selbst ansehen.
- Am Ende committen (nur deine zwei Dateien, deutsch, sachlich, Nachricht endet mit den Zeilen
  `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>` und `Claude-Session: https://claude.ai/code/session_01LAwiQdaG9MjABDwn2wDmym`) und `git push -q -u origin claude/inhalt-tore-b-<id>`. Kein Pull Request, kein anderer Branch, keine verbundenen Dienste.

# Letzte Runde (gilt zusätzlich)
- **Feste Regel für alle zwölf:** Der Gegner darf kurz staunen oder sich erschrecken, lacht aber spätestens ab etwa 1,2 s mit und steht am Ende heil auf seinem Platz. Niemand wird eingesperrt, verkauft, verschleppt oder ausgelacht.
- **Gemeinsames Werkzeug:** `linie`, `form`, `gefuellt`, `schatten`, `bogen`, `feder`, `torlinie`, `abstand` gibt es jetzt in zeichnen.js (Definition in js/ui/render/tor-werkzeug.js). Eigene Nachbauten durch diese ersetzen; Namen aus zeichnen.js nicht für etwas anderes benutzen; `dur: ENDE`.
- Bilder nach der Umstellung mit den vorherigen vergleichen: gewollte Änderungen ja, versehentliche nein.
- Das eingesparte Gewicht nicht wieder auffüllen; bild.js wird möglichst kleiner.
