# Sauber übergeben (Vorgabe des Auftraggebers: wartbar, modular, Stück für Stück übernehmbar)
**Für jeden Lauf, vor dem letzten Commit:**
- Aufräumen: kein toter oder auskommentierter Code, keine Skizzen, Probe- oder Debug-Dateien, keine Kopien vorhandener Hilfen, keine TODO-Reste, keine Sonderfälle für einzelne Inhalte in gemeinsamen Dateien. Vorhandene Bausteine nutzen; Gleiches nur einmal.
- Struktur und Stil wie im Repo. Kommentare nur, wo der Grund sonst unklar bliebe. Unterschied zur Grundlage selbst ganz durchlesen: Jede geänderte Datei hat einen Grund, der zum Auftrag gehört.
- Commits nach Themen, jeder für sich verständlich und grün. Zwischenstände vorher auf dem eigenen Branch zusammenfassen; fremde Branches nie umschreiben.
- Ein frischer Agent prüft nur Wartbarkeit (Doppeltes, Verflechtung, zu große Dateien, unklare Namen). Funde beheben.

**Zusätzlich für „nacht-fertig“ (App) und „inhalt-fertig“ (Inhalte):**
1. Aufnahme nur mit bestandener Liste oben. Was sie nicht besteht: aufräumen, sonst draußen lassen und nennen.
2. **Pakete statt eines Bergs:** den fertigen Stand als aufeinander aufbauende Branches `claude/paket-app-01-<name>`, `-02-…` bzw. `claude/paket-inhalt-01-<name>` … ablegen (App je Thema; Baukasten zuerst allein, danach je Inhaltsart ein Paket). Jedes Paket ist für sich grün, in einer Sitzung prüfbar und bringt nur seine eigenen Dateien mit. Das letzte Paket hat genau denselben Dateistand wie der fertige Branch (`git diff` leer).
3. **Probe:** Ein frischer Agent nimmt nur mit der Anleitung einen Inhalt heraus und fügt einen Probe-Inhalt hinzu, ohne gemeinsame Dateien von Hand zu ändern. Danach alles grün. Probe nicht hochladen.
4. **Zahlen:** Zeilen und Dateien neu, geändert, gelöscht je Paket; größte Dateien; ungenutzte Exporte und Dateien (Ziel 0); Paketgröße und Startzeit gegen origin/main.
5. **Übergabe** auf `claude/uebergabe-app` bzw. `claude/uebergabe-inhalt` (ohne Vorgeschichte, nur `UEBERGABE.md`, höchstens zwei Seiten): Tabelle der Pakete in Reihenfolge (Inhalt in einem Satz, Branch, Commit, Tests, Migration, VERSION ja/nein, was zu entscheiden ist), was draußen blieb und warum, bekannte Schwächen, genaue Befehle zum Starten und Prüfen. Dazu die Liste aller Branches der Nacht: übernommen, Variante zur Wahl, unfertig, kann weg. Selbst nichts löschen. Früh anlegen und nach jedem Paket aktualisieren, damit sie auch bei einem Abbruch stimmt. Öffentlich: keine internen Zahlen, Geschäftsideen oder Schwachstellen.
