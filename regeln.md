# Regeln für alle Inhalts-Läufe

**Produkt:** Headstars, Kopfball-Fußball 1 gegen 1 im Browser (headstars.app und Chrome-Erweiterung). Vanilla JS, Canvas 2D, Rollback-Netcode (beide Seiten rechnen bitgleich). Spieler sind Kinder und Jugendliche, meist am Handy quer. README.md, package.json und .github/workflows zeigen Befehle; Postgres und Chromium laufen hier, eine Grafikkarte nicht.

**Anspruch:** Es soll umwerfend aussehen. Jeder Inhalt hat eine Idee, die man in einer Sekunde versteht und weitererzählt, eine starke Silhouette, eigene Farben und liebevolle Details, die reagieren. Durchschnitt wird verworfen und neu gemacht. Nimm dir Zeit und setze Unteragenten großzügig ein: je Inhalt einer für Entwurf und Bau, dazu ein frischer kritischer Blick (Art Director), der nur Bilder sieht und Schwächen nennt. Mindestens zwei Überarbeitungsrunden je Inhalt.

**Stil:** gezeichnet wie das neue Stadion, der Strand, Güterzug, Frühstückstisch und Dschungeltempel: dunkle Kontur, kräftige Flächen, klare Lichtstimmung, Tiefe in Ebenen, Leben im Hintergrund. Alles als Code gezeichnet, keine fremden Bilder, Schriften oder Töne.

**Grenzen:** keine echten Personen, Marken, Vereine, fremden Figuren oder Memes mit Rechten; Köpfe sind Archetypen, niemand wird wegen Herkunft, Aussehen, Geschlecht oder Religion zum Witz. Nichts Gewalttätiges oder Gruseliges für Neunjährige. Nichts blitzt schneller als 3-mal je Sekunde. Keine neuen Währungen, Käufe oder Werbung.

**Sauber eingebaut:**
- Inhalte und App sind getrennt. Du änderst nur Inhaltsdateien und das, was der Baukasten dafür vorsieht. Keine Umbauten an Menüs, Abläufen, Netzcode oder Server-Funktionen.
- Grundlage ist der Baukasten auf `claude/inhalt-basis-bereit` (Anleitung dort: `docs/inhalte.md`). Existiert er noch nicht, zeichne in der Zwischenzeit Skizzen und entscheide die Ideen; sieh alle 10 min nach, höchstens 4 Stunden. Danach auf `origin/claude/nacht-basis-bereit` aufsetzen und im Bericht sagen.
- Jeder Inhalt ist ein eigenes Modul mit eigenen Texten (de, en, es, pt, ru, uk), eigenen Tests und Vorschau. Zentrale Listen werden erzeugt, nie von Hand geändert. VERSION, Katalog-SQL und Migrationen fasst nur der Lauf „inhalt-fertig“ an.
- Neues ist zunächst **auf Vorrat** (nicht im Shop, nicht in Kisten, nicht in der Zufallsauswahl), im Labor und in Testfassungen aber voll spielbar. Der Owner schaltet frei.
- Physik und Zufall nur deterministisch (dmath, Zufall aus dem Spielstand), neue Zustände in Kopie, Prüfsumme und Korrektur; Rollback-Zufallsprüfung je Inhalt mit eigener Mechanik.
- Rückfälle: alte Seite oder Erweiterung kennt die id nicht, „Weniger Bewegung“, niedrige Grafik, 568x320, beide Seiten des Felds.
- Bildzeit nicht schlechter als vergleichbare vorhandene Inhalte (Verhältnis messen), Zwischenbilder werden freigegeben.

**Prüfen:** Lint, Unit-Tests, passende Browser-Tests, am Ende die ganze Suite. Danach zwei Spieler ohne Vorwissen (Agenten mit Modell sonnet, nur Produktsatz und Ziel, kein Code, Browser über ein kleines Playwright-Werkzeug mit Bildern): Verstehen sie es ohne Erklärung? Was ist ihr Liebling, was langweilt sie? Funde beheben.

**Abliefern:**
- Code auf den Branch aus dem Auftrag, mindestens alle 15 min committen und hochladen (auch Zwischenstände, jeder Unteragent auf `<branch>-<inhalt>`), am Ende je Inhalt ein sauberer Commit, deutsch und sachlich. Letzter Commit beginnt mit „fertig:“, sobald alles steht.
- Bilder und Videos in den Bilder-Branch aus dem Auftrag, ohne Vorgeschichte (`git checkout --orphan`): `uebersicht.jpg` (Kontaktbogen mit Nummer und Name), je Inhalt Einzelbilder in 1280x720 und 844x390, ein Video (mp4, höchstens 60 s). Alles selbst ansehen, Bewegung als Bildfolge.
- Nie auf main, kein Pull Request, keine Workflows, nichts veröffentlichen, verbundene Dienste (Mail, Datenbank, Ablage) nie benutzen. Das Repo ist öffentlich: keine internen Zahlen, Geschäftsideen oder Schwachstellen.
- Letzter Text (höchstens 40 Zeilen): je Inhalt Nummer, Name, ein Satz zur Idee, Mess- und Testwerte, Rangliste nach Wirkung, was nicht fertig wurde. Niemand beantwortet Rückfragen; triff gute Entscheidungen. Reicht das Limit nicht, rechtzeitig sichern und ehrlich berichten.
