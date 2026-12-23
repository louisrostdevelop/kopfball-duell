[
 "Meister, alle vier Bilder, aufgeklappter Deckel: Er ist nur eine dünne rote Sichel mit nadelspitzem Ende. Die weiße Außenkontur bricht an der Spitze ab, und man liest eher Feder oder Messer als Schädeldecke. Vorschlag: Deckel als gewölbte Halbschale mit runder Kante und sichtbarer dunkler Innenseite zeichnen, am linken Rand mit klarem Scharnier befestigen, weiße Kontur gleich dick rundum.",
 "Meister, Bilder 2 bis 4, links am Deckelscharnier: Die Schraube ist zu einem unlesbaren dunklen Krakel zusammengefallen (sieht aus wie Buchstaben 'Fb') und klebt ohne Halt am Gehäuse. Vorschlag: Schraube in der normalen Form aus 'froh' neben dem Scharnier sitzen lassen oder sie beim Aufklappen sichtbar wegfliegen lassen und danach weglassen.",
 "Super, 80 % und 96 %, rechter Bildrand: Der Stecker, also die Pointe, ist vom Rand abgeschnitten. Man sieht nur einen roten Stummel, und das gelbe Kabel hängt scheinbar lose am Ball. Vorschlag: Steckdose und Stecker etwa 40 px weiter ins Feld auf die Torlinie holen, größer zeichnen, Kabel sichtbar am Steckergehäuse ansetzen und beim Einstecken einen kurzen Blitz zeigen."
]

Überarbeitet: /home/user/kopfball-duell/skizzen/roboter/final.js. Erneuert: final.jpg sowie das Prüfbild detail.png im selben Ordner. Exporte und Vertrag sind gleich, beide Prüfskripte laufen fehlerfrei, die Spiegelung stimmt. Nach der letzten kleinen Korrektur an den Tränen sind die Bilder neu erzeugt, aber nicht noch einmal angesehen.

**Grobe Punkte, alle behoben**
- **Meister, Deckel:** Er ist jetzt eine gewölbte Halbschale mit dunkler Innenseite und gleich dicker weißer Kontur. Ein gelbes Scharnier hält ihn links am Kasten.
- **Meister, Schraube:** Sie springt beim Aufklappen lesbar im Bogen nach rechts oben weg und bleibt danach weg.
- **Super, Stecker:** Der Ball sitzt auf einem großen roten Stecker, das Kabel hängt sichtbar am Gehäuse. Die Steckdose steht schon in der Planphase im Tor. Beim Einstecken kommt ein Blitz, und nichts Wichtiges ist abgeschnitten.

**Feine Punkte, behoben**
- **Planphase:** Die Bahn ist marineblau mit türkisem Rand, die Pfeile sind größer, ein gelber Lichtimpuls läuft hindurch.
- **Aktive Bahn:** Mittelleiter mit zwei dünnen Randbahnen, eckigen Lötpunkten und 45-Grad-Abzweigen, dazu Funken an jeder Ecke.
- **Ball:** Er trägt den gelben Ring während der ganzen Fahrt.
- **Finale:** Die Leitung verglüht vom Anfang zum Tor, das ganze Tor leuchtet einmal türkis.
- **Traurig:** Die Schraube ist ein gebogener Metallschaft mit Rillen und hängendem Kopf. Drei hellblaue Pixel-Tränen stehen direkt unter dem Auge.
- **Wütend:** Weiße Dampfstöße mit dunkler Kontur steigen über den Ohrkappen auf.
- **24 px:** Antenne und Lampe sind dicker, die Schraube ist vereinfacht, die Pupillen sind getrennt.
- **Silhouette:** Schraube weiter herausgedreht, Ohren auf eigener Achse. Die Kerbe am Ohr bleibt schwarz gefüllt klein, weil der weiße Rand sie zum Teil schließt.
- **Tor:** Der Kopf hebt sichtbar von der Feder ab, dreht sich frei in der Luft und landet wieder.
- **Meister, Aufteilung:** Das Konfetti ist breit gestreut, gemischt groß und hinter der Figur. Der Mini-Roboter ist rund 17 % größer und hält den Pokal höher mit Greifarmen. Die Antenne klappt nach links aus der Mitte.

**Bewusst nicht behoben**
- **Obere Bahn bleibt auf Höhe der Werbebande (y 290).** Laut URTEIL.md muss sie über der Sprunghöhe liegen; tiefer wäre der Ball dort abzufangen. Stattdessen trennen der türkise Rand und die dunkle Kontur sie von der Bande.
- **Die 90-Grad-Pose beim Tor bleibt.** Das Klicken in Viertel-Drehungen ist laut URTEIL.md gewollt.

**Für den Einbau ins Spiel:** Die Bahn endet jetzt 28 statt 52 px hinter der Torlinie, damit der Stecker ins Bild passt. Der Ball ist dort ganz im Tor, und die Torerkennung in `js/core/sim/ball.js` verlangt rechnerisch nur etwa 14 px. Die Flugzeit bleibt bei rund 1,7 s.