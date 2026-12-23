# superrausch: Brause-Rausch
Hinter jedem Tor steht eine riesige Brauseflasche, und wenn deine überschäumt, knallt der Korken und dein nächster Schuss ist ein Super.
Bild: ./skizzen/superrausch/a.png

Andere Skizzen: Wunderautomat ./skizzen/superrausch/b.png; Kometen-Pingpong ./skizzen/superrausch/c.png

## Warum
Brause-Rausch: Das Bild erklärt die Regel. Flasche voll, Korken fliegt, dein Schuss ist ein Super. Hellste und eigenständigste Silhouette, kleinster Eingriff in die Physik, kein neuer Zufall, supers sicher unter der Grenze. Der Wunderautomat ist schön, aber die Lerntiefe leidet am Losglück: Acht Symbole muss man am Handy erst lesen, der eigene Kopf verliert seinen Super, und die Rutschen enden hinter den Spielern. Kometen-Pingpong hat die beste Spieltiefe, bräuchte aber neue Flugregeln für alle Supers (Riesenball, Dreifach, Meteor), eine eigene Bot-Logik und viel Abstimmung; Kinder treffen ein 1300 bis 1900 schnelles Ziel selten mit dem Schuh. Sein bester Gedanke, der Konter, steckt fast gratis in der vorhandenen touch()-Reihenfolge und wird übernommen: erst abwehren, dann zündet der eigene Super.

## Entwurf
NAME: Brause-Rausch (mod "brause")

REGELN: 60 s, Golden Goal, pu "off", supers an, Rest Standard.
- Flasche lädt nur in Phase „play“: 12,5 je s, voll nach 8,0 s. Start 50. addMeter kehrt bei "brause" sofort zurück.
- Voll: Der nächste eigene Schuss (touch, kind "kick") zündet den Super des Kopfs. Kopfball, Körper, Grätsche: nichts. Volle Flasche verfällt nie, auch nicht beim Anstoß.
- Super-Taste zündet früher, wenn der Ball nah ist (pr+b.r+90). Sonst bleibt die Flasche voll, kein Scharfstellen.
- Konter: Wer mit voller Flasche einen Gegner-Super per Schuss abwehrt, zahlt den üblichen Preis und feuert zurück. Riesenball und Flummi laufen beim ersten Kontakt weiter, die Flasche bleibt voll.

SERVER: supers <= (Dauer+4)/8. Jubel erst ab pt <= 2,2 überspringbar (Sperre in skipCelebration, also auch Rollback): mit Zeitlupe und Anstoß mindestens 3,4 s je Tor. Bei 25 Toren einer Seite endet das Spiel nach dem Jubel.

ZUSTAND: nichts Neues. meter 0–100, full ja/nein, armed immer 0. Kein zusätzlicher Zufall.

COMPUTER: Bei full bewertet er Schüsse mit superValue statt normaler Flugbahn. Höchstens 1,5 s auf freie Bahn warten (sonst 8). Ist der Gegner voll und am Ball, deckt er das Tor. Schwache Stufen: Trefferquote unverändert, nach Botspielen nachstellen.

STIMMUNG: Himmel #12B5CB nach #A8E6B0, Zitrone #FFD21F/#FFF3B0, Himbeere #FF4F7B, Rasen #2FBF8A, Schaum #FFFFFF/#FFDDB0, Kontur #0B1437, Teams wie gehabt. Mittagslicht aus der Zitronenscheibe. Flaschen hinter den Toren, Eiswürfel, Strohhalme, Schaumkante. Ab 80 Prozent zittert der Korken, voll schäumen Hals und Schuh. Schuss: Korken fliegt, Pegel fällt in 0,3 s, Schaumspur unter der vorhandenen Super-Spur. Tor: beide Flaschen sprudeln. Anzeige: Standardleiste bleibt, ihr Super-Balken wird zum Brausepegel; Super-Taste zeigt denselben Stand.

TON: 80 Prozent "tick" leise, voll "full", Schuss "pop"+"super", Konter zusätzlich "bump", Tor "goal".

WENIGER BEWEGUNG: kein Zittern, keine fliegenden Korken, stehende Schaumkrone, Pegel gleitet, Korken liegt daneben.

NIEDRIGE GRAFIK: Flaschen als fertiges Bild, nur Pegel und Korken live, höchstens 6 Blasen, Spur ohne Schaumrand. Physik gleich.

## Beim Bau besser
- Korken und Flaschenhals liegen ganz oben im Bild und verschwinden am Handy unter Anzeige und Rand. Flaschen kürzer und dicker bauen, Hals und Korken müssen unter der 56 px hohen Leiste frei sichtbar sein, auch bei 568x320.
- Die Schaumwelle ist zu groß und verdeckt Feld, Flugbahn und den Gegner. Höchstens etwa 1,5 Balldurchmesser hoch, nach hinten schmaler, hinter Ball und Köpfen gezeichnet, in 0,4 s aufgelöst.
- Der Zustand voll muss auch am Spieler ablesbar sein: Der sprudelnde Schuh fehlt in der Skizze. Deutlicher Schaumkranz in Teamfarbe an der Schuhspitze, damit man nicht zur Flasche schauen muss.
- Die drei Stufen halb, fast voll und übersprudelnd brauchen klar verschiedene Silhouetten, nicht nur eine andere Pegelhöhe: Korken fest, Korken hebt sich, Schaumkrone.
- Die Zitronenscheibe ist zu hart und so hell und groß wie die Hauptsache. Hinter dem Spielbereich ruhiger halten: weniger Kontrast, dünnere Kontur, weicher Lichtkranz, damit Ball und Köpfe vorn stehen.
- Die Flaschen brauchen echtes Glas: Lichtkante, dunkler Rand, Lichtbrechung am Pegel, Tropfen außen, leicht schwappender Pegel bei Schüssen und farbiger Lichtfleck auf dem Rasen.
- Die Eiswürfel wirken wie leere Kästen. Weniger, größere Formen mit eingefrorenen Beeren oder Minzblättern, zwei Tiefenebenen, die hintere blasser.
- Die Schaumkante am unteren Rand wirkt wie ein gestanztes Muster. Unregelmäßige Bögen, einzelne platzende Blasen, nur sehr langsame Bewegung.
- Tornetze und Flaschenfuß überlagern sich unruhig. Flaschen leicht zur Mitte versetzen oder hinter dem Netz abdunkeln, damit Torlinie und Latte klar lesbar bleiben.
- Jeder Super behält seine eigene Farbe und Spur. Der Schaum ist nur Beiwerk, sonst sehen Feuer, Eis und Banane gleich aus.
