# Inhalt-Baukasten (Code: claude/inhalt-basis, Bilder: claude/bilder-inhalt-basis)
Die anderen Läufe warten darauf: erst schnell eine tragfähige erste Fassung, dann ausbauen.

Warte auf `origin/claude/nacht-basis-bereit` (alle 5 min, höchstens 2 h; bis dahin auf origin/claude/teil-update-3 planen) und zweige davon ab.

**Ziel:** Arenen, Köpfe mit Super, Toranimationen, Schuhe, Bälle, Rahmen, Emotes und Umgebungstöne sind steckbare Module. Zehn Leute können gleichzeitig Inhalte bauen, ohne dieselbe Datei zu ändern.
1. Je Art ein Ordner und ein klarer, kleiner Vertrag (Daten, Zeichnung, Mechanik, Bot-Hinweis, Texte, Ton, Vorschau, Rückfall). Physik-Hooks deterministisch und Teil von Kopie, Prüfsumme und Korrektur.
2. Zentrale Listen, Übersetzungen, `sw.js`, Vorschaubilder und `supabase/catalog.sql` werden aus den Modulen erzeugt (ein Befehl), mit Prüfung im Lint, dass sie aktuell sind.
3. Zustand je Inhalt: aktiv oder auf Vorrat; Testfassung zeigt alles, die normale Seite nur Aktives. Unbekannte ids fallen überall sauber zurück.
4. Vorhandene Inhalte auf die neue Form bringen, ohne Verhalten oder Aussehen zu ändern: Referenzspiele bitgleich, Bilder vorher und nachher gleich. Bestehende ids und Besitz bleiben gültig.
5. Labor-Seite: jeden Inhalt sofort ansehen, spielen, in allen Kombinationen (Kopf, Arena, Seite, Größe, Grafikstufe, Bewegung), Kontaktbogen und Video auf Befehl.
6. Gemeinsame Vertrags-Tests, die automatisch für jedes neue Modul laufen (Texte, Rückfall, Determinismus, Rollback, Größen, Blitz-Grenze, Bildzeit-Verhältnis, Freigabe), dazu Messbefehle für Balance.
7. `docs/inhalte.md`: Anleitung mit je einem vollständigen Beispiel, höchstens drei Seiten.
Sobald Vertrag, Anleitung und je Art ein umgezogenes Beispiel stehen und Tests grün sind: `claude/inhalt-basis-bereit` auf diesen Commit setzen. Der Vertrag bleibt danach stabil, spätere Ausbauten brechen nichts.
Statt der Spieler am Ende: Ein frischer Agent baut nur nach der Anleitung je Art einen Probe-Inhalt; wo er stolpert, Anleitung oder Vertrag verbessern.
