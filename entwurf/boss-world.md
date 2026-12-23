# boss-world: Der rote Teppich
Der König spielt nur auf seinem roten Teppich, und wenn du am Ende ziehst, rollt er sich darin ein wie ein Döner.
Bild: ./skizzen/boss-world/a.png

Andere Skizzen: Schach dem König ./skizzen/boss-world/b.png; Der König macht die Regeln ./skizzen/boss-world/c.png

## Warum
Der Teppich ist sofort klar: Fransen wegziehen, der König wird zum Döner. Das ist der beste Witz und die stärkste Silhouette der drei. Das Gegenmittel nutzt die vorhandene Grätsche, das Einwickeln die vorhandene Bewegungssperre (stun). Der Spieler wird nie bestraft.
Schach sieht prächtig aus. Bis zu 200 px hohe Figuren verstellen aber auf kleinen Handys das Feld, lassen Bälle hängen und verlangen den größten Umbau beim Computer-Gegner.
Die Gesetze lassen sich am leichtesten bauen. Man muss aber Zeichen und Pfeile deuten, und wer die Rolle verfehlt, wird 7 s benachteiligt.
Schwäche von A: Die Phasen unterscheiden sich in der Skizze fast nur in der Länge. Deshalb kommt die Teppichwelle als echte zweite Taktik dazu. Übernommen sind aus B die rollende Krone am Ende und aus C die Krone, die über die Augen rutscht.

## Entwurf
NAME: Der rote Teppich

GRUNDLAGE: world.4, kaiser, diff 3, len w5, Arena stadion; pu normal statt set chaos. Startwerte, mit botlab ans heutige Spiel angleichen.

AUFTRITT 3,5 s, Tippen überspringt: Vorhang auf, leerer Thron, Teppich rollt aus, König stolpert, richtet die Krone. „DER KÖNIG“.

ABLAUF: Erster Teppich nach 6 s, danach 6 s Pause. Vorwarnung 1,5 s: Rolle wackelt bei W-150, Goldlinie zeigt die Reichweite. Ausrollen 900 px/s, liegt 7 s. Nur der König läuft darauf 1,2-fach.
Phase nach Spielertoren:
1 (0-1): Reichweite 45 % von W.
2 (2-3): 60 %, dazu eine Welle: König stampft, 0,8 s Vorwarnung, Goldbuckel läuft mit 500 px/s zu den Fransen und lupft einen liegenden Ball Richtung Spielertor (vx -450, vy -700).
3 (4): 75 %, liegt 9 s, zwei Wellen.

GEGENMITTEL: Grätsche, Schuh höchstens 45 px neben den Fransen. Teppich rollt mit 1400 px/s zurück und stoppt jede Welle. König am Boden darauf: eingewickelt, stun 1,2 s, Kopf bleibt Abpraller. Liegender Ball auf dem Teppich fliegt mit 780 px/s, 45°, zum Königstor. Tor räumt den Teppich weg.

SERVERGRENZE: Ab st.el 600 gilt win = min(5, höchster Stand+1), beide Tore groß.

ZUSTAND st.boss: ph 0-4 (Pause, Warnung, Ausrollen, liegt, Einrollen), t 0-9, len 0-0,75·W, wt 0-0,8, wx -1 oder 0-W, wn 0-2, wrap 0-1,2.

COMPUTER: Kennt len, ph, wx. Grätscht nie an eigenen Fransen. Überspringt das Einrollen zu 20/30/45 % je Phase (Zufall des Bots). Ballvorhersage kennt Welle und Rückschnipp.

STIMMUNG: Opernhaus. Nacht #2A0A2E, Purpur #7A1638, Teppich #E3203F, Gold #FFCF33, Thron #6A2FD6, Rasen #178A5A, Kontur #0E1230. Warmer Lichtkegel auf dem Thron, Ränder dunkel. Logenleute verlieren beim Einwickeln ihre Krönchen, dem König rutscht seine über die Augen. Anzeige: fünf Edelsteine je Seite. Sieg: Krone kullert zu dir, Teppich rollt für dich aus, dein Kopf sitzt auf dem Thron.

TON: Vorwarnung arm, Ausrollen slide, Stampfen stomp, Welle puWind, Ziehen swing, Einwickeln puBoing und ohh, Auftritt levelup, Sieg win.

WENIGER BEWEGUNG: Auftritt als Standbild 1,5 s, kein Wackeln, Konfetti oder Kamerastoß; Warnlinie steht, Teppich glatt. Regeln und Zeiten gleich.

NIEDRIGE GRAFIK: Oper als ein Standbild, keine Funken, Teppich mit 6 statt 24 Stützpunkten. Fransen, Linie, Buckel bleiben.

## Beim Bau besser
- Der Hintergrund ist zu laut: 18 Logen mit Goldrändern und roten Punkten liegen gleich hell hinter Ball und Köpfen. Logen abdunkeln, höchstens zwei Reihen zeigen, hinter den Toren ruhige Flächen.
- Teppich, Vorhang und Logen haben fast dasselbe Rot. Das hellste Rot gehört allein dem Teppich, der Vorhang wird dunkles Weinrot.
- Die Fransen sind das Ziel der Grätsche und gehen fast unter. Sie brauchen mindestens 40 px Breite, helles Gold, dunkle Kontur und einen ruhigen Pfeil bei y 560, über den Daumen.
- Der Teppich muss bei 568x320 mindestens 12 Bildpunkte dick sein, also rund 28 px in der Welt, mit klarer Ober- und Seitenkante. In der Skizze wirkt er wie ein dünnes Band ohne Bodenkontakt.
- Der flach liegende Teppich, die Vorwarnung und die Welle fehlen in der Skizze. Alle drei Zustände müssen auf einem Standbild unterscheidbar sein.
- Der eingewickelte König ist fast gut. Es fehlen eine sichtbare Teppichspirale oben am Rand, ein kippelnder Stand und die Krone über einem Auge. Die Wickel dürfen den Kopf nicht verdecken, weil er Abpraller bleibt.
- Der Thron steht genau hinter dem Anstoßpunkt. Er muss kontrastärmer und leicht unscharf wirken, damit der Ball davor immer lesbar bleibt; die Riesenkrone darüber darf kleiner werden.
- Der Schriftzug überdeckt den Vorhangsaum und klebt an der Anzeige. Kürzer, zum Beispiel „EINGEWICKELT!“, mit freier Fläche dahinter und höchstens 1 s sichtbar.
- Der Rasen wirkt wie ein fremder Einsatz in der Oper. Warmes Licht vom Thron, Schatten zu den Rändern und die Rampenlichter am Bühnenrand sollen beides verbinden.
- Die Edelsteine der Anzeige sind auf dem Handy zu klein: größer zeichnen, leere Plätze deutlicher absetzen, jeder neue Stein springt einmal kurz auf.
