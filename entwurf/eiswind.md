# eiswind: Der Schnarchriese
Hinter dem Eis schläft ein Riese, so groß wie ein Berg, und sein Schnarchen spielt mit: Atmet er ein, saugt er den Ball zur Mitte, atmet er aus, pustet er ihn auf die Tore.
Bild: ./skizzen/eiswind/b.png

Andere Skizzen: Waschtag (reitbare Böe) ./skizzen/eiswind/a.png; Schollensegler (das Feld kippt) ./skizzen/eiswind/c.png

## Warum
Der Schnarchriese hat die Idee, die man sofort weitererzählt: Ein Riese schläft, und sein Atem spielt mit. Das Gesicht in der Bildmitte ist zugleich Uhr, Ankündigung und Pointe und bleibt auch auf 568x320 groß genug. Der Wind kommt aus der Mitte, ist also immer für beide gleich. Technisch ist er die kleinste Änderung: eine reine Formel aus Atemzeit und Ballort, nur auf den Ball. Der Fahrtwind des Güterzugs (acc 620 bis 700, obstacles.js) wirkt schon in ähnlicher Stärke im Spiel. Der Rhythmus aus Verteidigen, Vorbereiten und Köpfen trägt viele Runden.

Waschtag: warmes, schönes Bild. Aber die Welle verdeckt das halbe Feld, sieht nach Wasser statt Wind aus und verspricht Reiten auch am Boden, wo nichts passiert. Das Tragen der Köpfe ist auf Eis schwer zu steuern und für den Bot teuer.

Schollensegler: stärkste Silhouette. Aber das gekippte Bild passt nicht zur waagerechten Physik und macht Sprünge schwerer lesbar. Der kleinere Ausschnitt schadet am Handy. Eine Seite ist jeweils 3,5 s im Nachteil, und bei „Weniger Bewegung“ fällt der Kern weg.

Übernommen: die gefrorene Wäsche als Windmesser (Socken an den Latten) aus Skizze 1, das Prinzip „flach ist sicher, hoch ist Wind“ gilt in Skizze 1 und 2.

## Entwurf
NAME: Schnarchriese

REGELN (Startwerte, ungemessen): DEFAULT_RULES, floor "ice", len 90, obs "off"; Physik-Arena "stadion" (grip 1), eigene Kulisse. Neue Regel atem: 1.
Atemzug 8 s:
0–2 Ruhe
2–4 Einatmen: Sog zur Mitte, 350 px/s²
4–5 Luft anhalten: Ankündigung, kein Wind
5–7,5 Ausatmen: von der Mitte weg, 650 px/s²
7,5–8 Ausklang, kein Wind
Kraft steigt und fällt an den Rändern linear über 0,3 s.
Nur auf den Ball: Höhe min(1,(530−y)/80), ab y 530 null; Seite clamp((x−W/2)/40,−1,1). Nicht bei b.fx, b.stick und nach dem Tor; Zeitblase über bdt. Spieler bleiben unberührt. Rückenwind (800) wirkt zusätzlich.

SPIELSTAND: st.atem = Zahl, 0 ≤ atem < 8. Läuft nur in ph "play" je Schritt vor dem Ball, steht beim Torjubel, kickoff setzt 0. Kein Zufall, nur Grundrechenarten. rbfix.js: Bereich prüfen, Abweichung modulo 8 höchstens FIX_DT.

COMPUTER: Eine gemeinsame Funktion atemKraft(atem,x,y) für ball.js und bot/world.js. Die Vorhersage rechnet mit atem + Vorlaufzeit, auch in judge. Kein Extra-Verhalten.

SERVER: Bot gegen Bot, alle Stufen, je 200 Spiele. Über 20 Tore je Seite: Ausatmen auf 500 senken.

STIMMUNG: Nacht #2A1B5E bis #8E4A9E, Riese #8FA3EC, Schatten #5A66C4, Nase #FF8FA3, Tannen #1F8A70, Eis #AEBBFF bis #4B4FB0, Licht #FFD76A, Kontur #1B1440. Mondlicht von links, warmes Hüttenfenster. Flickendecke als Hügel.
Gesicht als Uhr: Ruhe Mund zu; Einatmen Backen wachsen, Flocken zum Mund; Anhalten Backen prall und rot, Tannen starr; Ausatmen runder Mund, Atemstreifen zu den Toren. Je eine gefrorene Socke an beiden Latten zeigt die Richtung. Tor: Niesen, Schnee fällt. Abpfiff: Er blinzelt.
Anzeige: normal, keine zweite Uhr. Vor dem ersten Anpfiff: „Hoch = Wind. Flach = sicher.“

TON: Einatmen "puWind" leise und tief, Anhalten "tick" einmal, Ausatmen "puWind" voll, Niesen "puPuff", Schnee "land". Nur aus Phasenwechseln, beim Zurückrechnen nie doppelt.

WENIGER BEWEGUNG (calm): vier feste Gesichter ohne Zwischenbilder, stehende Pfeile statt Streifen, kein Schneefall, kein Niesruck. Regeln gleich.

NIEDRIGE GRAFIK (lite): Kulisse vorgezeichnet, nur Backen, Mund und Socken beweglich; vier Streifen je Seite, keine Flocken, kein Leuchten.

## Beim Bau besser
- Die Atemwolken sehen aus wie ein weißer Schnurrbart mit dicker Kontur und verdecken Ball und Flugbahn. Im Spiel: offene Streifen ohne Kontur, höchstens 35 % deckend, immer hinter Ball und Köpfen.
- Die Backen wirken wie zwei angeklebte Bälle. Sie müssen aus dem Gesicht herauswachsen: nur außen und unten Kontur, oben weich in die Wange, mit deutlich verschiedener Größe je Phase.
- Die Anzeige schneidet Tannen und Stirn ab. Den Kopf etwa 45 px tiefer setzen oder flacher machen, damit Scheitel und Silhouette frei bleiben; auch bei 568x320 prüfen.
- Der Mund liegt genau dort, wo hohe Bälle fliegen. Hinter der Spielebene Kontrast senken und dem Ball einen hellen Rand geben, damit er vor Mund und Backen nie verschwindet.
- Die Hände sind unter den Wolken kaum zu erkennen. Klar auf den Bandenrand legen, wie an einer Bettkante, dann versteht man: Er liegt im Bett und schläft.
- Alles ist gleich gesättigt und gleich hart umrandet. Der Riese braucht dünnere, hellere Konturen und Nachtdunst, damit Spieler und Tore davor stehen und er riesig statt nah wirkt.
- Der Riese ist fast spiegelgleich und flach beleuchtet. Mondlicht von links, Schattenseite rechts, leicht geneigter Kopf und ein Schneerest auf einer Braue machen ihn lebendig.
- Das Eis sieht aus wie ein lila Hallenboden. Es braucht Spiegelungen von Mond und Riesengesicht, Kratzer in Laufrichtung und eine hellere Kante am Schneewall.
- Die Flocken sind gleichmäßig verstreute Ovale. Sie sollen den Wind zeigen: zum Mund hin ziehen, beim Anhalten schweben, beim Ausatmen als Striche nach außen fliegen.
- Die Flickendecke ist unruhig und konkurriert mit den Köpfen. Größere Flicken, weniger Farben, dunkler, dazu ein langsames Heben und Senken im Atemtakt.
