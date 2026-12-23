# Kurzbrief „inhalt-modi“ (Headstars: Spielmodi, Freunde-Serie, Minispiele, Bosse)
Repo: /home/user/kopfball-duell (nur lesen, solange dein Auftrag nichts anderes sagt). Deutsch schreiben, sachlich.
Produkt: Headstars, Kopfball-Fußball 1 gegen 1 im Browser, Kinder und Jugendliche, meist Handy quer. Vanilla JS, Canvas 2D, Rollback (beide rechnen bitgleich).

## Anspruch
Umwerfend aussehen. Jeder Inhalt hat EINE Idee, die man in einer Sekunde versteht und weitererzählt, starke Silhouette, eigene Farben, liebevolle Details, die reagieren. Durchschnitt wird verworfen. Stil: gezeichnet, dunkle Kontur, kräftige Flächen, klare Lichtstimmung, Tiefe in Ebenen, wie js/ui/render/arena-welten.js. Spielgefühl zählt mehr als Menge.

## Grenzen
Alles als Code gezeichnet. Keine echten Personen, Marken, Vereine, fremden Figuren, Memes mit Rechten. Köpfe sind Archetypen, niemand wird wegen Herkunft, Aussehen, Geschlecht oder Religion zum Witz. Nichts Gewalttätiges oder Gruseliges für Neunjährige. Nichts blitzt schneller als 3-mal je Sekunde. Keine neuen Währungen, Käufe, Werbung.

## Feste Entscheidungen
- Kein Umbau von Menüs. Einstieg über vorhandene Kacheln: „Schnelles Spiel“ (Regelsatz der Woche vorn, die übrigen vier daneben), „Mit Freunden“ (Regelsatz und „Bis 5 Siege“ in der Lobby), „Training“ (drei Minispiele neben dem freien Training), „Karriere“ (Bosse).
- Regelsatz = vorhandene Regeln (js/core/sim/rules.js DEFAULT_RULES, `mod` in js/content/config.js MODS) plus höchstens EIN kleiner deterministischer Dreh (Zustand im Spielstand, Zufall nur aus st.rng, Winkel nur aus js/content/dmath.js). Dazu eine Stimmung: Farben, Licht, Deko, Anzeige.
- Gegen den Computer meldet ein Regelsatz-Spiel als „cpu“ (vorhandener Server-Weg api.report_cpu_match). Der Server lehnt ab: Dauer unter 15 s oder über 900 s (echte Zeit ab Anpfiff inklusive 3 s Countdown und Jubel), mehr als 30 Tore je Seite, Tore > Dauer/3+1, supers > Dauer/8+3, pus > Dauer/3+2, stomps > Dauer/2+2. Die Regeln müssen so gebaut sein, dass ein ehrliches Spiel nie daran scheitert (auch nicht das schnellste und das wildeste).
- Bosse sind die jeweils letzten Spiele der Ligen 2, 3 und 4 der Karriere (regional.4 = Kopf magnus, Stärke 2; national.4 = bolt, Stärke 2; world.4 = kaiser, Stärke 3): gleiche Stufe, gleiche Kennung, gleiche Schwierigkeitszahl, damit die Server-Buchung unverändert bleibt. Kopf-ids, Arena und Regeln dürfen anders sein, Stärke und Kennung nicht. Der Boss muss sich etwa so schwer spielen wie das heutige Spiel.
- Minispiele bringen keine Münzen, nur einen eigenen Rekord auf dem Gerät (der Server kennt Training mit 0 Münzen). Dauer 30 bis 60 s, sofort neu startbar.
- Freunde-Serie: erster mit 5 Siegen, Zwischenstand nach jedem Spiel, großes Finale. Kopfwechsel zwischen Spielen erlaubt. Verbindungsabriss und Neustart dürfen den Stand nicht verlieren.
- Köpfe, Bälle, Figuren im Bild: die echten aus dem Spiel (drawHead, drawBall in js/ui/render/art.js, classic-heads.js, meme-heads.js).
- Feld: Welt 1280 breit bzw. W in config.js, Boden G = 640, Latte etwa 435, Anstoß in der Mitte. Oben und unten liegen am Handy Anzeige und Daumen: Wichtiges in die Mitte.

## Werkzeug
`node ./werkzeug/skizze.mjs seite.html bild.png [breite höhe]` zeichnet eine Seite; darin können Module per `import { drawHead } from "/js/ui/render/art.js"` aus dem Repo geladen werden; am Ende `window.fertig = true`. Eigene Bilder immer mit dem Read-Werkzeug ansehen.
