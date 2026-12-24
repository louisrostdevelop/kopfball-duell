# Auswahl

Zum Anspielen: Branch `claude/nacht2-vorschau`, `npm run serve`, `http://localhost:8765`; mit `/?inhalte=alle` gehört dir alles.
Freigeben auf `claude/nacht2-fertig`: Befehl unter jeder Tabelle, ids nach Wunsch weglassen; der weitere Weg steht in `docs/inhalte.md`, „Freigeben“.

Noten: 1 am besten, 5 am schlechtesten. Arenen, Köpfe und Modi haben die Prüfer gespielt. Bei Toranimationen, Bällen, Schuhen, Emotes,
Gesichtern und Rahmen beruhen Note und Eindruck fast nur auf den Bildern, von einem einzigen Prüfer in der Rolle eines dreizehnjährigen Kinds.
Alle Prüfer sind KI-Agenten in einer Rolle, keine echten Kinder. „nein“ heißt: nicht in die erste Runde, es bleibt auf Vorrat.

## 1. Arenen

Bild: `1-arenen.jpg`

| Nr. | Name | Idee | Eindruck der Spieler (Note) | Empfehlung | id |
|---|---|---|---|---|---|
| 1 | Winterdorf | Eisbahn im Schneefall, ein riesiger Schneemann fängt den Ball und wirft ihn zurück. | am schönsten, Tiere am Zaun; Ball vor dem Eis etwas schwächer (2) | ja | `winterdorf` |
| 2 | Kinderzimmer | Licht aus, Anpfiff: Murmelbahn, Holzeisenbahn und Plüschelefant spielen mit. | der Elefant schläft und guckt, sehr gemütlich (2) | ja | `kinderzimmer` |
| 3 | Wolkenreich | Fußball auf dem Regenbogen, Schäfchen mit Trampolin federn Spieler und Ball nach oben. | wunderschön, Schaf-Trampolin toll; einem Zwölfjährigen eher für Kleine (2) | ja | `wolkenreich` |
| 4 | Piratenschiff | Ein Krake schaukelt das Schiff: Wo sein Arm drückt, dorthin rollt der Ball. | hell, gut zu sehen; ohne Hindernisse passiert wenig (3) | ja | `schiff` |
| 5 | Naschfabrik | Die Blubbermaschine pustet Kaugummi, in dem der Ball kurz kleben bleibt. | bunt, lustige Maschine, Boden etwas dunkel (3) | ja | `fabrik` |
| 6 | Spukschloss | Die Geister steigen aus ihren Bildern und tragen den Ball ein Stück. | mit Geisterkönig richtig cool; ohne Hindernisse eher eine 3 (1) | ja | `schloss` |
| 7 | Raumstation | Der Putzroboter zieht aus Versehen den Stecker der Schwerkraft, dann schwebt alles. | viel zu gucken; Pfeile am Boden nicht verstanden (3) | ja | `station` |
| 8 | Zauberlabor | Ball rein in den Kessel, aus dem anderen wieder raus: mal riesig, mal winzig. | schön, Riesenfrosch toll, lenkt etwas vom Ball ab; Kessel gut zu erkennen (2) | ja | `zauberlabor` |

Alles Empfohlene freigeben: `npm run inhalte -- aktiv arenen winterdorf kinderzimmer wolkenreich schiff fabrik schloss station zauberlabor`

## 2. Köpfe

Bild: `2-koepfe.jpg`

| Nr. | Name | Idee | Eindruck der Spieler (Note) | Empfehlung | id |
|---|---|---|---|---|---|
| 1 | Herr Tropf | Freundlicher Schneemann: Der Ball rutscht im Eimer aufs Tor, wer nicht zurücktritt, steckt mit dem Fuß darin. | Favorit, den Eimer sieht man sofort und lacht (1) | ja | `schneemann` |
| 2 | Graf Schlürf | Vampir, der nur Tomatensaft trinkt: Der Ball saust durch einen Riesenhalm und schießt vor dem Tor heraus. | witzig, Tomate und Strohhalm auch klein zu sehen (2) | ja | `vampir` |
| 3 | Opa Zwirbel | Opa mit Riesenschnurrbart, der den Ball wie eine Schleuder spannt. | großartig, der Schnurrbart ist sofort zu erkennen (1) | ja | `opa` |
| 4 | Happs | Kleiner Drache in der Eierschale: frisst den Ball und rülpst ihn ins Tor. | frisst den Ball und rülpst, witzig; klein sofort zu erkennen (2) | ja | `drache` |
| 5 | Frida Fährte | Detektivin mit Riesenlupe: Drei Nadeln, ein roter Faden, daran saust der Ball um den Gegner herum. | roter Faden spannend, aber schnell weg; Wirkung nur halb verstanden (3) | ja | `detektivin` |
| 6 | Königin Summ | Bienenkönigin: zieht dem Gegner einen Honigteppich unter den Füßen weg. | Bienen tröten, Honig rollt aus, sehr lustig (2) | ja | `biene` |

Alles Empfohlene freigeben: `npm run inhalte -- aktiv koepfe schneemann vampir opa drache detektivin biene`

## 3. Spielmodi, Minispiele, Bosse, Serie

Bild: `3-modi.jpg`

| Nr. | Name | Idee | Eindruck der Spieler (Note) | Empfehlung | id |
|---|---|---|---|---|---|
| 1 | Brause-Rausch | Die eigene Brauseflasche füllt sich; schäumt sie über, wird der nächste Schuss ein Super. | überschäumende Flasche zeigt ohne Worte: jetzt Super (2) | ja | `brauserausch` |
| 2 | Kerzenknall | Jede Berührung zündet eine Kerze an und macht den Ball dicker, bei der achten knallt es. | spannendster Modus, ohne Erklärung verständlich (1) | ja | `kerzenknall` |
| 3 | Tresorknacker | Nach 15 Sekunden sinken die Tresortüren vor den Toren, das erste Tor gewinnt. | kurz und spannend, will gleich Revanche (1) | ja | `tresorknacker` |
| 4 | Schnarchriese | Der schlafende Riese atmet ein und aus, das zieht und schiebt den Ball. | sieht super aus, Wind sofort verstanden (1) | ja | `schnarchriese` |
| 5 | Kopfüber | Dreimal tickt es, dann spielen alle an der Decke weiter. | Liebling, alles kippt, die Pfeile warnen gut (1) | ja | `kopfueber` |
| 6 | Hatschi! | Bälle halten, die ein erkälteter Drache niest. | Liebling der ersten Zehnjährigen; Nichtstun lohnt nicht mehr (2) | ja | `hatschi` |
| 7 | Ringelschlange | Den Ball der Reihe nach durch die Ringe der Seeschlange köpfen. | nach dem Umbau sofort klar, Schlange wird länger (vorher zu schwer) (2) | ja | `ringelschlange` |
| 8 | Weck das Haus | Fensterläden abschießen, bis das ganze Haus wach ist. | gemütlich und lustig, will es besser machen (2) | ja | `weckdashaus` |
| 9 | Bis die Laterne angeht | Bis fünf Siege gegen dieselbe Freundin, denselben Freund, von Nachmittag bis die Laterne angeht. | Serie und Wiederbeitritt klappten, nur bis 2:0 gespielt (2) | ja | `hof` |
| 10 | Der Schrottkran | Boss Magnus: Sein Magnet klaut den Ball, hochspringen und losköpfen. | Magnet mit Augen, Katze im Kran super; rosa Kreis unklar (2) | ja | `schrottkran` |
| 11 | Das Gewitterschaf | Boss Bolt: Das geladene Schaf wird zur Stachelkugel, über die Funken springen. | Lieblingsboss, warnt gut, fair (1) | ja | `gewitterschaf` |
| 12 | Der rote Teppich | Boss King: An den Fransen grätschen, der Teppich wickelt ihn ein. | dank großem „GRÄTSCHE“ verstanden (2) | ja | `teppich` |

Alles Empfohlene freigeben: `npm run inhalte -- aktiv modi brauserausch kerzenknall tresorknacker schnarchriese kopfueber hatschi ringelschlange weckdashaus hof schrottkran gewitterschaf teppich`

## 4. Toranimationen

Bild: `4-toranimationen.jpg`

| Nr. | Name | Idee | Eindruck der Spieler (Note) | Empfehlung | id |
|---|---|---|---|---|---|
| 1 | Rex-Kopfball | Ein T-Rex schleckt den Gegner ab, der Schütze reitet auf ihm. | Dino schleckt, mega (1) | ja | `dino` |
| 2 | Domino | Dominosteine fallen, bis ein goldenes Denkmal steht. | Steine zu klein (3) | nein | `domino` |
| 3 | Einkaufswagen | Der Gegner landet im Einkaufswagen, der Kassenzettel wird lang. | Kassenzettel, wen juckt's (4) | nein | `einkaufswagen` |
| 4 | Mammut im Eisberg | Aus dem Eisberg taut ein Mammut, der Gegner friert ein. | großes Mammut, Gegner eingefroren (2) | ja | `eisberg` |
| 5 | Himmelskopfball | Der eigene Kopf leuchtet als Feuerwerk am Nachthimmel. | mein Kopf als Feuerwerk (2) | ja | `feuerwerk` |
| 6 | Hamster-Kraftwerk | Ein Hamster im Rad bringt eine Glühbirne zum Leuchten. | lustig, verstehe ich kaum (3) | nein | `hamster` |
| 7 | Hungriges Tor | Das Tor wird lebendig, frisst den Ball und rülpst. | Tor rülpst, eklig gut (2) | ja | `hungertor` |
| 8 | Kanonenkugel | Der Schütze fliegt aus der Kanone mitten durch die Zielscheibe. | Zielscheibe, richtig Wumms (2) | ja | `kanone` |
| 9 | Klo-Tröte | Ein Klo trötet Luftschlangen. | Klo ist immer lustig (2) | ja | `klo` |
| 10 | Kaugummi-Krake | Ein Krake macht eine riesige Kaugummiblase, die platzt. | viel Rosa, unübersichtlich (3) | ja | `krake` |
| 11 | Kuh kapiert nichts | Eine Kuh drückt sich an die Kamera und versteht nichts. | Kuhgesicht, lache jetzt schon (1) | ja | `kuh` |
| 12 | Legehenne | Eine Aufziehhenne legt ein Ei, aus dem der Schütze schlüpft. | wirr, zu viel Zeug (3) | nein | `maschine` |
| 13 | Maulwurf will schlafen | Der Jubel weckt einen Maulwurf, der nur schlafen will. | süß, wenig Jubel (3) | nein | `maulwurf` |
| 14 | Meteor-Pokal | Ein Meteor schlägt ein, darin steckt ein goldener Pokal. | Gold, sieht nach Sieg aus (2) | ja | `meteor` |
| 15 | Omas Pulli | Oma strickt beiden einen gemeinsamen Pulli. | Stricken? Nicht als Torjubel (4) | nein | `oma` |
| 16 | Phönix-Ritt | Der Schütze reitet auf einem Phönix über das Feld. | riesig, das will jeder (1) | ja | `phoenix` |
| 17 | Pinguin-Pyramide | Drei Pinguine bauen eine Pyramide. | niedlich, eher für Kleine (3) | ja | `pinguine` |
| 18 | Popcorn-Ball | Der Ball platzt zu Popcorn auf. | fröhlich, passiert wohl wenig (3) | nein | `popcorn` |
| 19 | Schlepptau | Die Rakete des Schützen zieht den Gegner am Seil davon. | Rakete zieht Gegner weg (1) | ja | `rakete` |
| 20 | Tauben-Abschleppdienst | Tauben in Warnweste schleppen den Gegner ab. | Gegner abgeschleppt, schön gemein (2) | ja | `tauben` |
| 21 | Zuckerwatte-Karussell | Beide fahren Karussell auf Einhorn und Schnecke. | Babykram mit Einhorn (4) | nein | `tornado` |
| 22 | Tortenkatapult | Eine Torte vom Katapult landet im Gesicht. | Torte ins Gesicht, immer (2) | ja | `torte` |
| 23 | Vulkan | Ein lachender Vulkan spuckt den Ball aus. | nett, etwas klein (3) | nein | `vulkan` |
| 24 | Schleudergang | Eine Waschmaschine schleudert, alle kommen flauschig heraus. | was ist das Ding? (4) | nein | `waschmaschine` |

Dazu je ein Meister-Tor der neuen Köpfe, nicht im Bogen: `schneemann-meister`, `vampir-meister`, `opa-meister`, `drache-meister`, `detektivin-meister`, `biene-meister` (nehmen ihren Kopf mit).

Alles Empfohlene freigeben: `npm run inhalte -- aktiv tore dino eisberg feuerwerk hungertor kanone klo krake kuh meteor phoenix pinguine rakete tauben torte`

## 5. Bälle

Bild: `5-baelle.jpg`

| Nr. | Name | Idee | Eindruck der Spieler (Note) | Empfehlung | id |
|---|---|---|---|---|---|
| 1 | Wassermelone | Lacht mit Melonenmund, beim Treffer spritzen die Kerne. | lustig, klein eher roter Fleck (2) | ja | `melone` |
| 2 | Schneekugel | Schneemann im Glas, der bei jedem Schuss durchgeschüttelt wird. | hübsch, klein nur Gewusel (3) | ja | `schneekugel` |
| 3 | Wollknäuel | Eine Katze im Wollknäuel, der Faden zieht Schleifen hinter dem Ball her. | Katze und Faden, will ich (1) | ja | `wolle` |
| 4 | Kokosnuss | Kokosnuss mit Strohhalm und Schirmchen, die beim Treffer überschwappt. | Schirmchen cool, gut erkennbar (2) | ja | `kokos` |
| 5 | Kugelfisch | Pustet sich beim Treffer auf und stellt die Stacheln. | witzig, Stacheln sieht man (1) | ja | `kugelfisch` |
| 6 | Ringplanet | Rosa Planet, dessen kleiner Mond um ihn kreist. | klare Form, etwas brav (2) | ja | `saturn` |
| 7 | Donutkatze | Donut mit Katzenohren, verliert bunte Streusel. | süß, klein bloß rosa (2) | ja | `donut` |
| 8 | Drachenei | Ein kleiner Drache schaut aus der Schale, die Flugspur ist Feuer. | Feuerspur, sieht mächtig aus (1) | ja | `drachenei` |
| 9 | Zaubertrank | Der Stern in der Flasche wechselt mit jedem Treffer die Farbe seines Tranks. | eher Flasche als Ball (3) | ja | `trank` |
| 10 | Hamsterkugel | Ein Hamster rennt in seiner Kugel mit und purzelt beim Treffer. | süß, klein etwas voll (2) | ja | `hamster` |
| 11 | Igel | Rollt sich durchs Laub und verliert Blätter. | niedlich, klein braunes Gekrümel (3) | nein | `igel` |
| 12 | Schlafmütze | Ein schlafender Wecker, der beim Treffer hochschreckt. | Wecker als Ball, komisch (4) | nein | `wecker` |
| 13 | Kürbislaterne | Kürbis mit Flämmchen im Mund, der Deckel hüpft. | gut, aber nur für Halloween (3) | nein, für Halloween aufheben | `kuerbis` |
| 14 | Roboterkugel | Ein Roboterauge, das beim Treffer zum goldenen Stern wird. | sehr klar, auch klein (2) | ja | `robo` |

Alles Empfohlene freigeben: `npm run inhalte -- aktiv baelle melone schneekugel wolle kokos kugelfisch saturn donut drachenei trank hamster robo`

## 6. Schuhe

Bild: `6-schuhe.jpg`

| Nr. | Name | Idee | Eindruck der Spieler (Note) | Empfehlung | id |
|---|---|---|---|---|---|
| 1 | Plansch-Flosse | Taucherflosse mit Brille und Schnorchel, hinterlässt Pfützen. | lustig, gelbe Flosse erkennbar (2) | ja | `flossen` |
| 2 | Ritterstiefel | Kleiner Ritter mit rotem Helmbusch. | Gesicht komisch, klein unklar (3) | nein | `ritter` |
| 3 | Disco-Rollschuh | Regenbogen-Rollschuh mit rollenden Rädern und Funkeln. | bunt, Rollen sofort erkannt (1) | ja | `rollschuh` |
| 4 | Kuschel-Dino | Dinofuß mit Krallen in einer Eierschale, hinterlässt Fußabdrücke. | Krallen und Spuren, haben wollen (1) | ja | `dino` |
| 5 | Marienkäfer-Stiefel | Gummistiefel als Marienkäfer mit Pfützenspur. | süß, klein roter Stiefel (2) | ja | `gummi` |
| 6 | Schlafwolke | Schlafende Wolke mit Zipfelmütze. | niedlich, etwas für Kleine (3) | nein | `wolke` |
| 7 | Piratenstiefel | Piratenstiefel mit Papagei auf dem Rand. | viel dran, klein Gewimmel (2) | ja | `pirat` |
| 8 | Raketenschuh | Rakete am Fuß, zündet beim Laufen. | schnell und cool (1) | ja | `rakete` |
| 9 | Törtchenschuh | Cupcake mit Kirsche und Streuseln. | sieht kaum wie Schuh aus (4) | nein | `torte` |
| 10 | Hasenpuschel | Rosa Hase, die Ohren wippen beim Laufen, Karotten als Spur. | süß, mir zu babyhaft (3) | ja | `hase` |
| 11 | Schlittschuh | Schlittschuh mit Fellrand, ritzt eine Eisspur. | schöne Spur, klein blass (3) | ja, passt zum Winterdorf | `kufe` |
| 12 | Zauberschuh | Schnabelschuh mit Zauberhut. | klein nur lila Klumpen (3) | nein | `zauber` |
| 13 | Quietscheente | Badeente als Schuh, mit Seifenblasen. | gelb, sofort erkannt, lustig (1) | ja | `ente` |
| 14 | Vulkanstiefel | Der Schuh ist ein Vulkan, oben spritzt Lava. | Lava, das coolste Stück (1) | ja | `lava` |
| 15 | Bulldozer | Bulldozer mit Kette und Schaufel vorn. | Schaufel klasse, klein okay (2) | ja | `raupe` |
| 16 | Roboterfuß | Roboterfuß mit Auge und Antenne. | ordentlich, nichts Besonderes (3) | nein | `robo` |

Alles Empfohlene freigeben: `npm run inhalte -- aktiv schuhe flossen rollschuh dino gummi pirat rakete hase kufe ente lava raupe`

## 7. Emotes

Bild: `7-emotes.jpg`

| Nr. | Name | Idee | Eindruck der Spieler (Note) | Empfehlung | id |
|---|---|---|---|---|---|
| 1 | Popcorn | Setzt sich in den Kinosessel und isst Popcorn. | Kinosessel, perfekt zum Ärgern (2) | ja | `popcorn` |
| 2 | Nickerchen | Schläft ein, bis ein Vogel auf der Mütze landet. | frech, wenn Gegner lahmt (2) | ja | `schlaf` |
| 3 | Trampolin | Holt ein Trampolin heraus und springt einen Salto. | hüpft schön hoch (2) | ja | `trampolin` |
| 4 | Rockgitarre | Spielt ein Gitarrensolo, bis die Blitze zucken. | laut und cool, im Spiel sofort klar (1) | ja | `gitarre` |
| 5 | Hungrige Truhe | Eine Schatztruhe verschluckt die Figur und spuckt sie wieder aus. | frisst mich, sehr lustig (1) | ja | `kiste` |
| 6 | Lupe | Schaut durch die Lupe, bis ein Käfer auf der Nase sitzt. | Käfer viel zu klein (4) | nein | `lupe` |
| 7 | High Five | Klatscht mit sich selbst ab. | nett, immer gleiches Bild (3) | nein | `highfive` |
| 8 | Geistesblitz | Aus dem Fragezeichen wird eine Glühbirne mit Gesicht. | Glühbirne klar, passiert wenig (3) | nein | `idee` |
| 9 | Pokalsprung | Springt in den eigenen Pokal und winkt. | gut zum Angeben (2) | ja | `pokal` |
| 10 | Schaumbad | Sitzt mit Badeente in einer Seifenblase. | Ente süß, eher babyhaft (3) | ja | `blase` |
| 11 | Discofieber | Tanzt mit Sternbrille unter der Discokugel. | Kugel und Sternbrille (2) | ja | `tanz` |
| 12 | Vorhang auf! | Der Vorhang geht auf, Verbeugung, Rosen fliegen. | toller Auftritt (2) | ja | `vorhang` |

Alles Empfohlene freigeben: `npm run inhalte -- aktiv emotes popcorn schlaf trampolin gitarre kiste pokal blase tanz vorhang`

## 8. Gesichter (Emojis)

Bild: `8-gesichter.jpg`

| Nr. | Name | Idee | Eindruck der Spieler (Note) | Empfehlung | id |
|---|---|---|---|---|---|
| 1 | Lachmuschel | Eine Muschel lacht Tränen. | klein nur rosa Knubbel (4) | nein | `lachen` |
| 2 | Glotzfrosch | Dem Frosch springen die Augen aus dem Kopf. | Glubschaugen, klar erkennbar (1) | ja | `staunen` |
| 3 | Heultropfen | Ein Tropfen heult Sturzbäche, die Ente schwimmt mit. | Heulen versteht jeder (2) | ja | `weinen` |
| 4 | Wutvulkan | Der Vulkan geht vor Wut hoch. | richtig sauer, klein dunkel (2) | ja | `wut` |
| 5 | Coolwürfel | Eiswürfel mit Sonnenbrille. | Sonnenbrille geht immer (2) | ja | `cool` |
| 6 | Gähnmond | Der Mond gähnt. | schön, klein undeutlich (3) | nein | `muede` |
| 7 | Schmelzeis | Eine Kugel Eis schmilzt dahin. | traurig süß, klein Matsch (3) | ja | `schmelzen` |
| 8 | Wirbelkreisel | Ein Kreisel, dem schwindlig ist. | was soll der sagen? (4) | nein | `schwindel` |
| 9 | Faire Freunde | Zwei Hälften eines Herzens klatschen ab: gutes Spiel. | nett, würde ich selten nehmen (3) | ja, einziges Zeichen für Fairness | `fair` |
| 10 | Frecher Kobold | Der Kobold streckt die Zunge heraus. | Zunge raus, will ich (1) | ja | `frech` |
| 11 | Zitterpudding | Ein Pudding zittert vor Aufregung. | lustig, klein lila Fleck (3) | nein | `nervoes` |
| 12 | Sternschnuppe | Ein Stern mit Sternchenaugen. | fröhlich, leuchtet gut (2) | ja | `sterne` |

Alles Empfohlene freigeben: `npm run inhalte -- aktiv emojis staunen weinen wut cool schmelzen fair frech sterne`

## 9. Rahmen

Bild: `9-rahmen.jpg`

| Nr. | Name | Idee | Eindruck der Spieler (Note) | Empfehlung | id |
|---|---|---|---|---|---|
| 1 | Donut | Angebissener Donut mit tropfender Glasur. | lecker, rosa fällt auf (2) | ja | `donut` |
| 2 | Umlaufbahn | Eine Rakete fliegt um den Kopf. | Rakete, sieht klasse aus (1) | ja | `orbit` |
| 3 | Steuerrad | Schiffssteuer über Wellen. | okay, wenig spannend (3) | nein | `steuerrad` |
| 4 | Holzeisenbahn | Eine Holzeisenbahn fährt im Kreis. | kleinkindmäßig und überladen (4) | nein | `bauklotz` |
| 5 | Lichterkranz | Winterkranz mit Lichtern und Rotkehlchen. | Weihnachten, sonst unpassend (3) | ja, nur für den Winter | `lichter` |
| 6 | Regenbogen | Regenbogen mit Wolken und Sonne. | hübsch, aber brav (3) | ja | `regenbogen` |
| 7 | Drachenburg | Burg mit kleinem Drachen, der Feuer spuckt. | Burg und Drache, angeberisch (1) | ja | `burg` |
| 8 | Krake | Rettungsring, den ein Krake festhält. | lustige Arme, gut erkennbar (2) | ja | `krake` |
| 9 | Zauberbuch | Schlafender Mond über einem Zauberbuch. | klein nur Gekrümel (3) | nein | `zauber` |
| 10 | Guckguck-Gespenst | Ein Gespenst hält den Kopf wie ein Bild. | witzig, Form sofort anders (2) | ja | `gespenst` |
| 11 | Chamäleon | Ein Chamäleon klettert um den Rahmen. | grün und deutlich (2) | ja | `liane` |
| 12 | Dampfmaschine | Zahnrad mit Dampfpfeife und Druckmesser. | Zahnrad, langweilt mich (5) | nein | `zahnrad` |

Rahmen bekommt man erst, wenn sie in einer Stufe des Saison-Passes stehen; das Freigeben allein reicht nicht.

Alles Empfohlene freigeben: `npm run inhalte -- aktiv rahmen donut orbit lichter regenbogen burg krake gespenst liane`
