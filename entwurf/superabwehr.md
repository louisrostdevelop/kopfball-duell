# superabwehr: Drache mit Schnupfen
Ein kleiner Drache hat Schnupfen und niest Feuerbälle aufs Burgtor: Zähl die „HA“, dann weißt du, wie viele kommen.
Bild: ./skizzen/superabwehr/c.png

Andere Skizzen: Knoten-Krake ./skizzen/superabwehr/a.png; Schleudergang ./skizzen/superabwehr/b.png

## Warum
Der Drache gewinnt, weil Figur, Witz und Ansage eins sind: Er holt Luft, also kommt gleich etwas. Das versteht jedes Kind ohne Text und ahmt es nach. Nase, Schal und Nieswolke bleiben auch bei 568x320 lesbar.

Der Krake ist das prächtigste Bild. Seine acht Arme verdecken aber die Ansage, und verknotete Arme machen gegen Ende weniger statt mehr los. Die Waschmaschine bestraft Schwächere doppelt (näher und schneller) und verkürzt ihre Runde.

Eine Schwäche des Drachen behebe ich: Feder, Pfeffer und Flocke sind ein zweiter Code, den man lernen müsste. Stattdessen ist jedes HA eine Atemwolke, die zum Ball wird. Ihre Höhe zeigt sofort „springen“ oder „stehen bleiben“.

Vom Kraken kommt der gehaltene Ball, der zur Figur zurückfliegt, von der Waschmaschine die Steigerung in benannten Stufen.

Ein Sprungtest mit fünf Köpfen in der Spielphysik: Kurz getippt landet jeder nach höchstens 0,53 s. Darauf beruht der Mindestabstand von 0,65 s. Die übrigen Zahlen sind noch nicht gespielt.

## Entwurf
**HATSCHI!** Ein HA, ein Ball: Wolke oben = springen, unten = stehen.

**Regeln**
- 45 s, danach zählen fliegende Bälle noch. Punkte = gehaltene Bälle.
- Feld 0,73 (W 1287), Stadion-Physik, Supers und Power-ups aus. Spieler x 130 bis 480.
- Pro HA eine Wolke ab x 700, je 80 weiter rechts; y 330 oder 540. HATSCHI schießt sie von links nach rechts ab.
- Ziel x 112, y 455 oder 605. Bahn: x linear, y linear minus Bogen 4·h·u·(1−u). Feuer unten h 0, Flugzeit ×0,85; Eis oben h 110, ×1,15; normal h 40.
- `touchesBall` = gehalten, u ≥ 1 = Gegentor (keine Strafe).
- Start bis Ende linear: HA 0,6→0,35 s; Flug 1,3→0,9 s; Ankunftsabstand 0,8→0,5 s, nach „oben“ mindestens 0,65; Pause 1,1→0,5 s ab letztem Abschuss.
- Wellen: 1, 1, 2, dann 1 bis 3. Ab 20 s höchstens zwei Fehlalarme: Wolken verpuffen, „…“.
- Erste Welle ab 38 s: Riesennieser, 5 Bälle.
- Stufen 0/15/30 s: Schnupfen, Niesanfall, Riesenschnupfen.

**Zustand `st.sa`**
t 0–50; ph 0–4 (Pause, HA, Niesen, Fehlalarm, Ende); pt 0–2; n 0–5; k 0–5; w 0–40; fa 0–2; big 0/1; held, miss 0–99; balls höchstens 8: {hoch 0/1, art 0–2, x0, y0, u 0–1, d 0,7–1,5, wait 0–4}. Zufall nur `st.rng`. Eigener Schritt mit movePlayer und shoeLeg; `st.b` und Spieler 2 ruhen. Kein Serverbericht, Rekord lokal.

**Computer**
Kein Gegner. Testspieler: x 200, tippt Sprung 0,2 s vor hoher Ankunft.

**Stimmung**
Nacht #0B1A4A, #2456B8; Polarlicht #3FE0B0; Schnee #EAF4FF; Drache #2FC48D, Bauch #FFE9B0, Schal #E23B57, Nase #FF5A5F; Wolke oben #7FE3ff, unten #FF9A3D, Kontur #0A1230. Kaltes Mondlicht, Nieser leuchtet warm. Burg mit Volk, das sich duckt; Schnee fällt von Zinnen. Gehaltene Bälle fliegen zum Drachen zurück. Ende: Er schläft ein. Anzeige: Zeit, gehalten, Rekord.

**Ton**
HA: `puPuff`, Tonhöhe steigend; HATSCHI: `hammer` plus `launch`; gehalten `head`/`kick`; Gegentor `ohh`; Fehlalarm `piep`; Riesennieser `quake`; Rekord `win`.

**Weniger Bewegung**
Kein Wackeln, Blitz, Rückstoß; Haltungen wechseln, Wolken und Schrift stehen still.

**Niedrige Grafik**
Hintergrund als Standbild, 12 Flocken, kurze Spuren, keine Verläufe. Wolken bleiben.

## Beim Bau besser
- Die HA-Schriften schweben klein und beliebig über den Bällen. Sie müssen in dicken Atemwolken stehen, mindestens 100 px breit, auf zwei klar getrennten Höhen, oben eisblau und unten orange, dazu ein Pfeil nach oben oder ein Strich am Boden, damit nicht nur die Farbe unterscheidet.
- Drei Feuerschweife und die Nieswolke ballen sich zu einem Klumpen. Schweife auf höchstens 2,5 Balldurchmesser kürzen, die Bälle nacheinander zeigen und zwischen ihnen freie Luft lassen.
- Der Drache steht steif wie ein Aufkleber. Ausholen und Niesen brauchen echte Körperspannung: Brust und Backen blähen sich, der Kopf geht weit nach hinten, dann schnellt der ganze Körper nach vorn, Hals und Schal folgen verzögert.
- Der Kopf hat mit Kinn, Hals und Schal unklare Übergänge, der Flügel wirkt angeklebt. Eine einzige klare Silhouette mit großem Kopf, kleinem Körper und dicker roter Nase zeichnen, die auch als schwarze Fläche erkennbar ist.
- Feder an der Nase und Taschentuch weglassen, solange er niest: Sie lenken von den Wolken ab. Das Taschentuch erst am Ende zeigen.
- Feuer aus dem Maul und Gebiss dürfen nicht bedrohlich wirken: runde Zähnchen, verlegener Blick nach dem Nieser, Tränchen bleiben.
- Burg und Tor passen nicht zusammen, das Tor steht verloren vor einem dunklen Bogen. Das Fußballtor in den Burgbogen einbauen, warmes Fackellicht dahinter, damit klar ist, was man schützt.
- Der Schneeboden ist leer und fast weiß, Ball und Spieler verlieren den Halt. Bläuliche Schatten, Fußspuren, Schleifspur des Drachen und ein warmer Lichtschein beim Nieser geben Tiefe.
- Der Spieler wird vom untersten Feuerball halb verdeckt. Er muss vor allen Spuren liegen, mit heller Außenkontur, und beim Halten braucht es einen deutlichen Aufprallstern.
- HATSCHI steht am oberen Rand und wird am Handy von Anzeige und Rand bedrängt. Nach etwa y 200 setzen, nur 0,5 s zeigen, nie über einer Wolke oder einem Ball.
- Die Zuschauer auf der Mauer stecken unter der Anzeige. Mauer tiefer setzen, damit man sieht, wie sie sich ducken und Schnee auf die Köpfe bekommen.
- Bei 568x320 prüfen: Drache mindestens ein Drittel der Bildbreite, beide Wolkenhöhen sofort unterscheidbar, Daumentasten verdecken weder untere Bälle noch Spieler.
