# parcours: Ringelschlange (Entscheidung der Leitung, statt „Lichter an!“)
Eine freundliche Seeschlange kringelt sich zu Ringen, und jedes Mal, wenn du den Ball ganz hindurchköpfst, wird sie länger.
Bild: ./skizzen/parcours/c.png

## Warum
„Lichter an!“ hatte die beste Wertung, sieht aber fast aus wie „Weck das Haus“ (Zielscheiben): beide nachts, beide Fenster mit Köpfen. Ringel bringt Tag, Meer und eine Figur mit starker Silhouette.

## Entwurf
Spielart: Tunnel in fester Reihenfolge, von links nach rechts auf einem Steg am Meer (Breite 1280, Boden 640). Dauer 45 s.

Ablauf: Die Seeschlange Ringel taucht auf und bildet mit ihrem Körper eine Spirale in der Luft. Ihre Windungen sind die Ringe. Der Ball wird mit dem Kopf der Reihe nach durch Ring 1, 2, 3 usw. gebracht. Ein Ring zählt, wenn die Ballmitte im Innern der nächsten offenen Windung ist. Er wird dann von Rot zu Gold und zeigt seine Zahl. Der Körper bremst den Ball nicht. Die vordere Hälfte jeder Windung wird vor, die hintere hinter dem Ball gezeichnet, dadurch fliegt er sichtbar hindurch.

Dreh: Sind alle Ringe golden, schnappt Ringel den Ball, macht einen Purzelbaum ins Wasser und kommt mit einer Windung mehr und neuer Haltung wieder. Start mit 3 Windungen, höchstens 6. Haltungen in fester Folge: Bogen, Treppe, Welle, ab der vierten schaukelt sie langsam. Dann spuckt sie den Ball dem Spieler sanft zu. Der Wechsel dauert 1,5 s, die Uhr steht dabei.

Fehler: Berührt der Ball den Steg, wird nur der zuletzt goldene Ring dieser Runde wieder rot. Der Ball springt normal weiter.

Anzeige und Rekord: Gesamtzahl der Ringe, oben links Stand und Rekord, oben rechts die Restzeit. Ringels Augen folgen immer dem Ball, sie staunt bei Gold und verzieht das Gesicht bei Bodenkontakt. Möwen und Krabbe drehen die Köpfe mit und hüpfen bei voller Schlange.

Bild: 9 Sekunden vor Schluss, 28 Ringe (Rekord war 26), drei Windungen sind golden, der Ball ist gerade in der vierten. Farben: Türkis, Sonnengelb, Korallenrot.

Zustand: Haltungsnummer, Zahl der Windungen, nächster Ring. Die Ringmitten kommen aus einer festen Tabelle je Haltung, das Schaukeln aus dmath.js.

ÄNDERUNGEN gegenüber der Skizze (verbindlich):
- Ringe zählen in BELIEBIGER Reihenfolge, keine Zahlen auf den Ringen. Ein Ring zählt, wenn die Ballmitte durch die Ebene des Rings tritt oder klar in seinem Innern ist; großzügig messen.
- Kopfball setzt das Balltempo mit fester Gipfelhöhe (gemessen: normale gesprungene Kopfbälle steigen weit aus dem Bild): aus dem Stand Gipfel etwa y 230, aus dem Sprung etwa y 80 bis 120; vx = 5·(Ball-x − Kopf-x) + 0,3·Lauftempo, höchstens ±360. Lage der Windungen daran ausrichten, alle Ringe sicher unter y 200 bzw. unter der Anzeige.
- Bodenkontakt: nur der zuletzt goldene Ring wird wieder rot, der Ball hüpft mindestens 260 hoch.
- Kein Server-Bericht mit Münzen, Rekord nur auf dem Gerät. Zustand st.mini: Zahlen und Bits, kein Zufall. Testpilot zum Messen (Landepunkt, nächster offener Ring).

## Beim Bau besser
- Ringe müssen als Ringe lesbar sein: vordere Hälfte vor, hintere Hälfte hinter dem Ball, Innenfläche leicht dunkler, der nächste erreichbare Ring schimmert.
- Schlange lebendig: Schuppenbauch, Glanz, nasser Schimmer, Kopf blickt zum Ball, Welle läuft bei Gold durch den Körper.
- Bei 568x320: Ringöffnung mindestens 3 Balldurchmesser hoch. Möwen und Krabbe klein und am Rand.
- Meer mit Lichtstraße, Wellenkämmen, Spiegelung der Schlange; Steg mit Holzstruktur und Schatten.
