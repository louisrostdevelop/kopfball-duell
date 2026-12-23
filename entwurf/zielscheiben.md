# zielscheiben: Weck das Haus
Nachts schläft das ganze Haus, und jeder Treffer auf einen Fensterladen weckt einen Kopf auf, bis alle zusammen am Fenster feiern.
Bild: ./skizzen/zielscheiben/a.png

Andere Skizzen: Raupe Kringel ./skizzen/zielscheiben/b.png; Bumm-Bude ./skizzen/zielscheiben/c.png

## Warum
„Weck das Haus“ erklärt sich selbst: Scheibe treffen, Laden auf, Kopf wacht auf. Der Fortschritt ist das Bild selbst, die echten Köpfe werden zum Star, und das letzte schlafende Fenster erzeugt von allein Spannung. Zielkreise stehen still, der Zustand sind Bits und Zähler, das ist leicht bitgleich zu bauen.
Eigene Probe mit der echten Physik (Wegwerf-Skript, Feld 1280, einfacher Testspieler, 8 Einstellungen mit je 60 Läufen zu 45 s): Alle drei Reihen werden gleich oft getroffen, etwa 9 je Lauf. Das erste Haus ist im Mittel nach 14 bis 19 s wach, im Schnitt 1,5 bis 1,75 Häuser je Lauf, höchstens 4. Die offene Frage zur oberen Reihe ist damit für den Testspieler beantwortet; Menschen am Handy müssen es noch bestätigen. Weil die Reihen gleich schwer sind, entfallen die Punktestufen je Reihe. Häufig fallen Treffer in schneller Folge (Median 0,4 s), deshalb steigt die Serie höchstens einmal je Ballberührung. Das Wiedereindösen entfällt, es nimmt Kindern Erreichtes weg. Gold, Rückprall, fehlende zweite Figur im Bild und das Fest waren nicht vollständig Teil der Probe.
„Raupe Kringel“ hat das prächtigste Einzelbild, braucht aber zwei Phasen, bewegte Ziele und mehr Erklärung. „Bumm-Bude“ hat den besten Klang, doch die Trommeln füllen die Mitte, der Ball prallt dort viel von selbst, und Zufall schlägt Zielen. Übernommen: das goldene Ziel mit dreifachen Punkten und die wachsende Musik.

## Entwurf
WECK DAS HAUS

REGELN: 45 s, Feldbreite 1280, Arena-Werte „stadion“, ohne Tore und Latten, Supers, Power-ups. Zweite Figur geparkt, unsichtbar. Start: Kopf x 220, Ball 300/300.
12 Läden: x 466/614/762/910, y 270/390/510, Radius 54. Treffer = Ballkreis berührt geschlossenen Laden; Abprall collideCircle, Rückprall 0,55. Offene Fenster sind Kulisse.
Laden 100, goldener Laden 300, jeweils mal Serie. Genau ein geschlossener Laden ist gold; Wechsel nach 5 s oder Treffer. Der letzte bleibt gold.
Serie x1 bis x5: Treffer binnen 4 s, höchstens +1 je eigener Ballberührung; danach x1.
Etage wach +200, Haus wach +1000. Dann 1,5 s Fest: Spielzeit und Serie stehen, Ball läuft weiter. Neues Haus, neue Köpfe. Laden schließt erst, wenn der Ball über 90 entfernt ist. Ruht der Ball 3 s, hüpft er zur Mitte.

ZUSTAND st.mini: t 0–45; pts ab 0; ser 1–5; serT 0–4; frei 0/1; offen 0–4095 (Bits); zu 0–4095 (wartet aufs Schließen); gold −1–11; goldT 0–5; fest 0–1,5; haus ab 1; ruh 0–3; koepfe: 12 verschiedene Kopfnummern aus st.rng. Rekord nur auf dem Gerät, keine Servermeldung.

COMPUTER: kein Gegner. Nur Testbot: Mitte des goldenen Ladens als Ziel.

STIMMUNG: Nacht #1B1147, Häuser #4A2F86, Wand #6B3F8F, Dach #2F5FC4, Laden #FF3B56/#FFFFFF, Gold #FFC928, Fensterlicht #FFD36B, Kontur #0A1230. Je Fenster fällt mehr warmes Licht auf die Straße. Köpfe schauen dem Ball nach; Etage wippt, Haus hüpft beim Fest, Mond (1130/330) wacht auf. Katze auf der Gartenmauer rechts folgt dem Ball. Anzeige: links Zeit, Punkte, Rekord; rechts Serie mit Balken. Alles Wichtige unter y 200, Dach darf am Handy abgeschnitten sein.

TON: Laden „wallhit“ plus „pop“, Tonhöhe steigt je Fenster; Gold „pu-gold“; Etage „full“; Haus „levelup“ plus „roar“; letzte 5 s „tick“; Ende „whistle“, Rekord „win“. Musik wird je Etage lauter.

WENIGER BEWEGUNG: kein Wippen, Hüpfen, Wackeln; Läden wechseln sofort, Licht blendet weich.
NIEDRIGE GRAFIK: Haus und Köpfe vorgezeichnet, nur geänderte Fenster neu; keine Lichtkegel, halbe Teilchen. Regeln gleich.

## Beim Bau besser
- Die offenen Fenster sind zu bunt und gleich laut wie das Ziel. Offene Fenster ruhiger halten (eine warme Lichtfamilie, etwas dunkler), damit geschlossene Läden und vor allem der goldene sofort herausstechen.
- Am Handy (568x320, mit Daumenband) fällt nach der Kamerarechnung alles oberhalb von etwa y 154 weg: Katze, Schornstein und Dachspitze der Skizze wären unsichtbar. Katze auf die Gartenmauer rechts, Mond tiefer, obere Fensterreihe auf y 270.
- Die roten Klappläden neben den offenen Fenstern machen die Wand voll und unruhig. Schmaler und dunkler zeichnen, oder ganz hinter den Fensterrahmen klappen lassen.
- Das Haus wirkt wie eine flache Tafel: Es braucht Tiefe durch Seitenwand, Dachschatten, Fensterlaibung und Lichtkegel aus den Fenstern.
- Das schiefe Haus passt nicht zu exakten Trefferkreisen. Wand gerade zeichnen und das Wippen nur optisch um wenige Pixel, damit Bild und Treffer immer übereinstimmen.
- Die Straße ist leer und kaum beleuchtet. Farbige Lichtflecken pro wachem Fenster, Laternen und Pflaster mit Glanz zeigen den Fortschritt auch am Boden.
- Köpfe in den Fenstern sind am Handy klein. Größer anschneiden (Gesicht füllt das Fenster), Blumen auf der Fensterbank kleiner, damit sie das Kinn nicht verdecken.
- Der Moment des Aufwachens fehlt: Laden springt auf, Licht schießt heraus, der Kopf ploppt mit Überschwung hoch und blinzelt, dazu Punktezahl am Fenster.
- Ball und Spieler brauchen vor der bunten Wand durchgehend eine helle Außenlinie und eine deutliche, kurze Flugspur.
