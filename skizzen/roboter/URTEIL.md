# roboter: Wahl a

Blechi ist als einziger in einer Sekunde und auch bei 24 px klar ein Roboter: roter Kasten, dunkler Bildschirm, leuchtende Augen, geknickte Antenne. Kein anderer Kopf der Familie hat ein leuchtendes Gesicht, und einen Kasten gibt es nur annähernd bei Stonehead. Er wirkt neu und passt mit Kontur, Rand und Drehknopf-Ohren trotzdem dazu.

Die vier Stimmungen sind die deutlichsten der drei Blätter, weil Augenform, Farbe und Antenne zusammen wechseln. Antenne und Flugbahn haben dieselbe Form, der Super gehört also wirklich zu diesem Kopf. Die Leiterbahn ist neu, vorher sichtbar, für beide Seiten spiegelbar und rein aus Startpunkt und Zeit rechenbar.

Ähnlichkeit: a ist ein allgemeiner Spielzeugroboter, ich erkenne keine bestimmte Figur oder Marke.

c hat den besten Witz (Schraube locker), aber zwei schwere Mängel:
- Rote obere Hälfte, helle untere Hälfte und dunkler Trennstrich auf einer Kugel erinnern stark an den bekannten Fangball aus einer Monster-Sammelreihe. Wütend erinnert er an das Kugel-Monster aus derselben Reihe. Bei 24 px sieht er eher wie eine Christbaumkugel aus.
- Sein Super läuft unter der Bodenlinie, braucht Sonderregeln für Berührungen und überschneidet sich mit dem Super der Piratin c („Kurs aufs Kreuz“).

b ist lustig, wird aber als Topf mit Brot gelesen, nicht als Roboter. Schwarz ausgefüllt wirkt er wie eine Kochmütze und käme damit der Köchin in die Quere. Die Brillenaugen mit Einzelzahn erinnern leicht an bekannte gelbe Filmhelfer. Sein Super bleibt flach am Boden und verdeckt den Ball, und die einzige Finte ist schnell gelernt.

## Noten
Reihenfolge: Silhouette / 24 px / Ausdruck / Super-Idee / Handwerk.
a (Blechi): 8 / 9 / 9 / 9 / 9.
b (Toastbert): 6 / 6 / 9 / 7 / 8.
c (Schraubert): 8 / 6 / 8 / 8 / 8; dazu deutlicher Abzug für die Ähnlichkeit mit dem rot-weißen Fangball.

## Schwächen beheben
- Der Kopf ist sauber, aber etwas brav. Er braucht eine schräge Eigenheit: eine lockere, wackelnde Schraube an einer Gehäuseecke und zwei leicht verschieden große Bildschirm-Augen.
- Neutral wirkt er durch das flache Lächeln und die gleichen Augen ausdruckslos. Mund schräg und frecher zeichnen, Pupillen deutlich dem Ball folgen lassen, Blinzeln als kurzes Zusammenklappen zu einem Strich.
- Silhouette: Die Antennenstufe verschmilzt schwarz ausgefüllt zu einem Klumpen. Stufe höher und breiter ziehen, Rohr dünner, Lampe freistellen, damit die rechten Winkel auch bei 24 px lesbar sind. Gesamthöhe höchstens 1,8 r.
- Die Kastenecken stehen rund 10 % über den runden Trefferradius hinaus. Ecken stärker runden oder den Kasten auf etwa 0,95 r verkleinern, damit Berührungen ehrlich aussehen.
- Traurig und wütend werden bei 24 px dunkel. Blau und Orange auf dem Bildschirm heller machen und die Augenflächen groß lassen.
- Die obere Bahn liegt vor der bunten Werbebande und geht dort unter. Eine dunkle Kontur (etwa 5 px) um die Bahn zeichnen, den Ball immer ganz oben und ungefärbt. Seitliche Zierleitungen auf der oberen Strecke weglassen.
- Leiterbahn und Knoten dürfen nicht blinken: einmal aufleuchten, danach nur noch füllen.
- Wer vor dem eigenen Tor stehen bleibt, wehrt die bisherige Fassung ohne Mühe ab. Dafür kommen zwei Endhöhen, siehe superUrteil.
- Der Nahschuss fehlt noch: unter 380 px Abstand zur Torlinie die Kurzform bauen, siehe superUrteil.
- Der Preis ist im Bild nicht zu sehen. Er braucht eine eigene Zeichnung am abwehrenden Kopf.

## Aus den anderen übernehmen
- Aus c: die lockere Schraube als kleines Stimmungsdetail an einer Gehäuseecke. Froh hüpft sie auf einer Feder, traurig hängt sie herunter, wütend dreht sie sich fest. Sie bleibt klein, die Antenne bleibt das Hauptmerkmal.
- Aus c: Beim Meister klappt der Deckel auf und ein Mini-Blechi mit eigenem Bildschirmgesicht kommt mit dem Pokal heraus. Er ersetzt die Greifarme, der leuchtende Riesen-Chip dahinter bleibt.
- Aus c: Beim Torjubel den ausfahrenden Hals als Gewinde zeichnen; das Klicken um je 90 Grad aus a bleibt.
- Aus b: Der Stecker mit Kabel kann als kleiner Effekt im Tor dienen: Der Ball steckt sich ins Netz ein und das Netz leuchtet einmal auf. Nicht am Kopf anbringen, sonst wird die Silhouette unruhig.

## Super
Der Super „Leiterbahn“ aus a bleibt, mit zwei Endhöhen und einer Kurzform für die Nähe.

GRÖSSEN BEIM SCHUSS (einmal festlegen, danach unverändert)
- side = Schussrichtung, gl = Torlinie des Gegners, by = Lattenhöhe dort (barY).
- x0 = Ball-x nach dem Vorlegen, D = Abstand von x0 zu gl.
- y0 = Ball-y, begrenzt auf 440 bis 560.
- Ecke 1: x1 = x0 + side * 0,28 * D.
- Ecke 2: x2 = gl - side * clamp(0,18 * D, 150, 230).
- Obere Strecke: y 290.
- Endhöhe yE nach dem Stand des Verteidigers beim Schuss:
  - Steht er zwischen x2 und dem Tor, gilt „oben“: yE = max(by + 56, 460), knapp unter der Latte. Das geht über einen stehenden Kopf, er muss springen.
  - Sonst gilt „unten“: yE = 545. Er muss zurück zum Tor laufen.
- Kein Zufall. Die Wahl steht sofort sichtbar im Plan und ändert sich nicht mehr.

PHASEN
0. Plan, 0,30 s: Die ganze Bahn mit Ecken und Zielring leuchtet auf. Der Ball gleitet nur von seiner Höhe auf y0.
1. Vor auf y0 bis x1, Halt 0,06 s.
2. Hoch auf y 290, Halt 0,06 s.
3. Vor bis x2, Halt 0,10 s. Das ist die Warnung vor dem Herunterkommen: Der Knoten leuchtet einmal.
4. Runter auf yE, Halt 0,06 s.
5. Waagerecht ins Tor.

TEMPO UND DAUER
- Auf allen Strecken 1500 px/s, ohne Schwerkraft.
- Aus der eigenen Hälfte (D etwa 1170) zusammen rund 1,7 s. Sicherheitsende bei 2,4 s.

KURZFORM bei D unter 380
- Plan 0,30 s, vor bis zur halben Strecke, Halt 0,08 s, senkrecht auf yE, Halt 0,06 s, ins Tor. Keine obere Strecke.
- Für die Endhöhe zählt dann, ob der Verteidiger zwischen der Ecke auf halber Strecke und dem Tor steht.

RECHNUNG
- Ort als reine Funktion von fxT aus x0, y0, x2 und yE, wie bei clone/copypaste absolut gesetzt; Tempo daraus ableiten, damit Abpraller stimmen.
- Zusatzzustand: fxBX, fxBY, fxTX, fxTY, dazu fxP für die laufende Strecke (nur für Ton und Zeichnung). Die Kurzform folgt aus D.
- Eigener Schütze: während des ganzen Supers keine Berührung mit dem Ball, weil die Sperre von 0,25 s kürzer ist als der Plan.
- Latte, Torwand, Doppelgänger und Hindernisse beenden ihn wie bei den anderen Supers.
- Für rechts gespiegelt; Bot-Vorausrechnung und Rollback mit Tests prüfen.

ABWEHR
- Jede Berührung des Balls in jeder Phase beendet den Super. Die gezeichnete Bahn selbst stößt niemanden an.
- Die obere Strecke liegt über der Sprunghöhe, dort ist er nicht zu holen.
- Gute Stellen: früh vor Ecke 1, unter Ecke 2 beim Herunterkommen oder auf der letzten Strecke vor dem Tor.

PREIS
- „Roboter-Modus“, 1,1 s: Über den Kopf stülpt sich ein Blechkasten mit Knickantenne.
- Er läuft mit 70 % Tempo und springt nur senkrecht (beim Absprung vx = 0, keine Steuerung in der Luft). Springen und Schießen bleiben erlaubt.
- Neuer Zähler am Spieler, zum Beispiel robT. In HURT eintragen, damit die Schutzblase den Preis einmal abfängt.

IM SPIEL PRÜFEN
- 0,18 * D, die 0,10 s an Ecke 2 und beide Endhöhen, auch mit großem Tor und Riesenkopf. Ziel: Ein aufmerksamer Verteidiger hält etwa die Hälfte.
