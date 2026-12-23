# ritter: Wahl b

B liest sich am schnellsten als Ritter. Das steile Visier mit Sehschlitz und Luftlöchern und der hohe rote Busch bleiben auch bei 24 px getrennt erkennbar. A wirkt mit dem flachen Visier klein und schwarz gefüllt wie eine Schirmmütze mit Feder. Bei C wird der Drache klein zum unruhigen roten Fleck, und der runde Helm mit Goldrand rückt nahe an Max, den Astronauten.

B hat auch den stärksten Charakter: Zahnlücke, Pflaster auf der Beule und ein Helmbusch, der in Wahrheit seine Frisur ist. Das ist ein Witz zum Weitererzählen, und er zahlt sich in Torreaktion (Helm fliegt hoch, landet verkehrt herum) und Meister (Pokal als Helm, Frisur wächst durch) aus. Die vier Stimmungen sind klar verschieden.

Der Super ist sofort verständlich und lustig: Der Ball reitet auf einem Steckenpferd und galoppiert immer schneller. Diesen Rhythmus gibt es noch nicht. Bouncy springt mit festem Tempo flach und hoch, Bass-Drop stoppt nur einmal. Die Bahn ist eine reine Funktion der Zeit, passt also gut zu supers.js.
- Super A ist sauber gerechnet, ähnelt aber dem Bogen der Stachelkugel und dem Meteor von oben. Er fliegt außerdem lange vor der unruhigen Tribüne.
- Super C hat die klügste Risiko-Idee, aber vier Stufen mit wechselndem Trefferradius sind für Kinder schwer zu lesen, und der Ball ist kaum als Ball zu erkennen.

Ähnlichkeit: Ich sehe bei B keine direkte Nähe zu einer geschützten Figur, das Rittermotiv ist allgemein. Das ist meine Einschätzung ohne Bildrecherche. Rote Haare, Sommersprossen und einzelne mittige Zahnlücke zusammen erinnern entfernt an das Titelgesicht eines bekannten Satiremagazins; das lässt sich leicht entschärfen. Der kleine rote Drache von C käme einer bekannten Trickfilmfigur näher.

## Noten
a: Silhouette 6, 24 px 7, Ausdruck 8, Super-Idee 6, Handwerk 8 (Summe 35). b: Silhouette 7, 24 px 8, Ausdruck 8, Super-Idee 9, Handwerk 9 (Summe 41). c: Silhouette 6, 24 px 5, Ausdruck 9, Super-Idee 7, Handwerk 8 (Summe 35).

## Schwächen beheben
- Silhouette neutral: Das offene Visier ist schwarz gefüllt nur ein kantiger Block. Die Schnabelspitze deutlicher nach vorn oben ziehen und eine klare Kerbe zwischen Visier und Busch lassen, ohne in die Mützenform von A zu geraten.
- Größe: Der Busch ragt etwa 1,9 Radien über die Kopfmitte und stößt oben an. Auf höchstens etwa 1,6 Radien kürzen oder steiler nach hinten legen und in Auswahlkachel, Anzeigetafel und Super-Banner prüfen.
- 24 px: Das Gesicht ist dunkel und eng, das Visier hängt tief über den Augen. Neutral das Visier etwas höher stellen, Gesichtsöffnung und Augen etwas größer, den Goldrand kräftiger, die Luftlöcher in kleinen Größen weglassen.
- Wütend: Die Augen im Schlitz schauen eher gelangweilt als wütend. Schlitz höher machen, Lider schräg nach innen stellen, Visier in kleinem Ausschlag klappern lassen. Der Dampf sieht wie Seifenblasen aus und muss eine Wolke werden.
- Ähnlichkeit entschärfen: Den Zahn seitlich versetzen und keine Sommersprossen zeichnen. Pflaster, Busch und Visier sollen die Figur tragen.
- Das Klappern ist das Thema des Kopfes und muss im Spiel sichtbar sein: Visier rutscht in 2 bis 3 Rucken herunter und schnappt hoch, etwa alle 5 s, und es wippt bei Landung und Schuss. Nur Optik, nie so schnell, dass es flackert.
- Super-Bild: Das Steckenpferd ist viel breiter als der Ball und täuscht über die Trefferfläche. Pferd um etwa ein Viertel verkleinern, den Maulvorsprung vor dem Ball auf höchstens etwa 45 px begrenzen, und den Ball groß, hell und mit klarer Kontur im Vordergrund lassen. Der Mini-Helm darf ihn nicht verdecken.
- Der Preis ist nur beschrieben. Das Hoppeln des Verteidigers auf dem Steckenpferd muss gezeichnet werden und braucht einen Klang.
- Tor und Meister: Beim steigenden Pferd und beim Pokal wird der Bildrand knapp, etwas kleiner setzen.

## Aus den anderen übernehmen
- Aus A: der gestaffelte Ausdruck über die Visierstellung. Traurig hängt es schwer halb über den Augen, froh steht es ganz offen. Das ist bei A klarer als bei B.
- Aus A: die goldenen Klapper-Bögen neben dem Helm beim Zuschlagen, als Vorwarnung kurz vor dem Super und in der Torreaktion.
- Aus A: Ansage durch das Visier. Es knallt beim Auslösen zu und klappt nach dem Abritt wieder auf.
- Aus C: der Grundgedanke, dass der Zeitpunkt der Abwehr den Preis bestimmt. Bei B umgekehrt: Früh entgegengehen ist billig, auf der Linie warten ist teuer. Das belohnt Mut und gleicht aus, dass man sonst einfach stehen bleiben könnte.
- Aus C: Beim Abwehren fällt der Mini-Helm des Balls scheppernd ab und kullert kurz weg. Nur Optik, ohne Wirkung auf das Spiel.
- Nicht übernehmen: Zielscheibe und Bogen aus A, Drache und wechselnder Trefferradius aus C.

## Super
Super von B, „Hü-Hott-Ritt“, vorgeschlagener Schlüssel „gallop“.

START: Kein eigener Ladezustand; es gelten die üblichen 0,12 s Halt und die kurze Zeitlupe beim Auslösen. side = b.fxO ? -1 : 1. Startpunkt merken: fxBX = b.x, fxBY = b.y. fxK = Nummer des letzten Sprungs, für die Ereignisse. Schwerkraft in fxGravity = 0.

BAHN als reine Funktion von T = fxT:
- Sprunglängen 130 / 180 / 230 / 280 / 330 px.
- Sprungdauern 0,36 / 0,32 / 0,28 / 0,24 / 0,20 s. Ab Sprung 6 gilt Sprung 5 weiter.
- Mit u = Anteil im Sprung: für u < 0,22 stockt der Ball und legt nur 6 % der Länge zurück (0,06 * u / 0,22). Danach v = (u - 0,22) / 0,78 und Anteil = 0,06 + 0,94 * v.
- Höhe der Ballmitte: 610 - 40 * 4 * v * (1 - v), also y 570 bis 610.
- Startet der Ball höher oder tiefer, wird im ersten Sprung linear von fxBY auf diese Höhe übergeblendet: y = fxBY + (Bahn - fxBY) * min(1, T / 0,36).
- x = fxBX + side * Strecke.

TEMPO: im Mittel je Sprung etwa 360, 560, 820, 1170, 1650 px/s; in der Bewegungsphase des letzten Sprungs knapp 2000 px/s. Von x = 504 bis zur Torlinie (1150 px) dauert der Flug 1,4 s, vom eigenen Tor (etwa 1500 px) rund 1,6 s. Aus nächster Nähe beginnt er ebenfalls mit Sprung 1 (250 px dauern etwa 0,65 s), damit der Gegner reagieren kann. Kein Sonderfall nötig, die Bahn bleibt weit unter der Latte.

RECHNUNG: Je Schritt die Geschwindigkeit aus dem Unterschied zweier Bahnpunkte setzen: b.vx = side * (d(T) - d(T - dt)) / dt, b.vy entsprechend. Die Position nicht fest setzen, damit Wände, Hindernisse und Spieler normal wirken. Trifft der Ball Pfosten, Mauer oder Hindernis, endet der Super; ebenso spätestens bei fxT > 2,4. Bei jedem neuen Sprung ein Ereignis „hoof“ mit Sprungnummer für Klang, Hufeisen und Staub. Nur Grundrechenarten, kein Zufall, für beide Seiten spiegelbildlich.

TREFFERFLÄCHE: nur der Ball mit Radius 24, nie Pferd oder Stab.

SPUR: goldene Hufeisen an jedem Absprung mit wachsendem Abstand, Staubwolken, rotes Band entlang der Sprungbögen. Der hörbar schneller werdende Galopp ist die Warnung.

ABWEHR: Die erste Berührung durch den Gegner stoppt den Super immer (endFx und Parade). Am Boden bleiben oder entgegenlaufen; wer zu früh hochspringt, wird unterritten.

PREIS (neu, „hoppeln“): Der Blocker sitzt kurz selbst auf dem Steckenpferd. Dauer hopT = 0,25 s * Nummer des laufenden Sprungs (1 bis 5), höchstens 1,25 s. Solange hopT läuft, macht er alle 0,25 s automatisch einen etwa 25 px hohen Hopser, Laufen geht mit 70 % Tempo, der eigene Sprung ist gesperrt, Schießen bleibt möglich. Keine Betäubung und kein Wegdrücken. Früh und weit vorn abfangen kostet 0,25 bis 0,5 s, auf der Linie 1,25 s. Der Preis gehört in die Liste HURT, die Schutzblase fängt ihn also ab. hopT ist ein neuer Spielerwert und muss in state.js angelegt und in player.js wie yarnT heruntergezählt werden.

IM SPIEL PRÜFEN: ob ein stehender Verteidiger zu sicher hält. Falls ja, zuerst die Dauer der Sprünge 4 und 5 auf 0,22 und 0,18 s senken. Die Sprunghöhe nicht vergrößern, sonst ähnelt der Super Bouncy und Flex.
