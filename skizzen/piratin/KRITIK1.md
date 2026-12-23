[
 "Stimmungen traurig und wütend, Rumpf des Schiffs: Haar und eine dunkle Haarkuppe verdecken die Rumpfmitte. Übrig bleiben zwei getrennte Hörner und ein schwebendes Segel, das Schiff wirkt zerbrochen (falsche Ebene). Vorschlag: Rumpf immer vollständig vor der Haarkuppe zeichnen, höchstens das untere Viertel hinter dem Schaum eintauchen lassen. Die Goldreling muss in allen vier Stimmungen durchgehend sichtbar sein.",
 "Torreaktion, Bild 1 und 3: Vom Schiff, das um den Kopf fährt, ragen nur Splitter hervor (Bild 1 ein winziger Strich rechts oben am Haar, Bild 3 ein Bugrest und ein Segelfetzen links oben). Das sieht wie ein Zeichenfehler aus. Vorschlag: Die Bahn hinter dem Kopf höher und weiter legen, sodass Segel und Mast immer über dem Haar sichtbar bleiben, oder das Schiff ganz ausblenden, sobald weniger als ein Drittel zu sehen ist."
]

Beide groben und alle feinen Punkte sind bearbeitet, zwei davon mit bewussten Abstrichen. `/home/user/kopfball-duell/skizzen/piratin/final.js` und `final.jpg` sind erneuert. Die Exportnamen und der Vertrag sind gleich, Flugbahn und Abwehrregel unverändert. Links und rechts laufen rechnerisch spiegelgleich.

**Behoben, grob**
- **Rumpf traurig und wütend:** Die Haarkuppe liegt jetzt flach hinter dem Rumpf. Das Schiff ist in allen vier Stimmungen ganz, die Goldreling läuft durch, nur der Kiel taucht ein.
- **Torreaktion:** Die Bahn liegt hinten höher und weiter, das Schiff wechselt früher nach vorn und dreht an den Seiten. In 16 Zwischenbildern geprüft: keine Splitter mehr, Segel und Rumpf sind auf der ganzen Fahrt zu sehen.

**Behoben, fein**
- **Silhouette:** Das Segel ist höher und oben breiter, dazu Mast mit Wimpel, kantiges Heck und spitzer Bug.
- **24 px:** Das X ist dicker, das Auge größer. Perlen, Strähnenschaum und Glanz entfallen.
- **Haarfarbe:** Haar und Locke laufen nach unten in kräftiges Meerblau, hell ist es nur oben.
- **Haarknoten:** Er ist jetzt eine eingerollte Wellenlocke mit Schaumkante.
- **Froh:** Ein durchgehendes violettes Band führt über Stirn und Haar, die schwarzen Zacken sind weg.
- **Traurig:** Der Strich unter dem Mund ist entfernt.
- **Super 20 bis 60 %:** Der Mast ist nach hinten gerückt, der Ball liegt frei im Bug, sein unterer Rand hinter der Reling.
- **Super 4 %:** Die Welle beginnt vor dem Ball und ist schon eingerollt. Das Wasser schießt als Strahl aus dem Haar.
- **Super 80 %:** Große Schaumwalze mit Spritzern, der Wellenrücken läuft weich in den Wasserstreifen aus.
- **Super 96 %:** Der Streifen hat runde Schaumenden und beginnt unter der Piratin. Das Wasser füllt das Tor räumlich, liegt hinter Pfosten und Netz und schwappt über die Linie.
- **Meister:** Das Wasser steht ab Bild 1 sichtbar blau. Der Mast ist seitlich zu sehen, das Segel rund 13 % kleiner, der Kopf 25 % größer.

**Bewusst nicht ganz**
- **Segel auf dem Kopf nur rund 22 % statt 25 % höher:** Die Figur reicht jetzt bis 1,85 Radien über die Mitte (vorher 1,67; bei Wut 1,87). Das URTEIL nennt höchstens 1,7. Mehr Höhe würde das Gesicht in Kacheln verkleinern.
- **Torreaktion, vorderer Teil der Fahrt:** Das Schiff verdeckt kurz einen Teil von Gesicht und Mund. Das gehört zur Umrundung.

**Für den Einbau**
- `spur(...)` kennt zusätzlich `teil = 4`. Nach dem Ball aufgerufen, zeichnet es die Bordwand davor. Ohne diesen Aufruf liegt der Ball ganz vor dem Schiff.
- `torVoll` muss vor dem vorderen Torrahmen gezeichnet werden. Im Blatt übernimmt das eine kleine Hilfsfunktion.

Zur Kontrolle habe ich im selben Ordner auch `detail.html` (mehr Bilder der Torreaktion) und `detail.png` aktualisiert.